"""Meta request signatures, the WhatsApp Flows endpoint encryption protocol, and our flow tokens.

Flow protocol (developers.facebook.com/docs/whatsapp/flows/guides/implementingyourflowendpoint, ported from
WhatsApp-Flows-Tools/examples/endpoint/nodejs/book-appointment/src/encryption.js):
  request  = {encrypted_flow_data, encrypted_aes_key, initial_vector}, all base64
  aes_key  = RSA-OAEP(SHA-256, MGF1-SHA-256) decrypt of encrypted_aes_key   → 128-bit key
  payload  = AES-GCM(aes_key, iv) decrypt; last 16 bytes of encrypted_flow_data are the tag
  response = base64(AES-GCM(aes_key, iv XOR 0xFF) encrypt of the JSON) as text/plain
"""
import base64
import hashlib
import hmac
import json
import secrets
from dataclasses import dataclass

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def valid_signature(raw_body: bytes, header: str | None, app_secret: str) -> bool:
    """X-Hub-Signature-256: 'sha256=<hex HMAC-SHA256 of the raw body, keyed with the app secret>'."""
    if not app_secret or not header or not header.startswith("sha256="):
        return False
    expected = hmac.new(app_secret.encode(), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, header.removeprefix("sha256="))


class FlowDecryptError(Exception):
    """Maps to HTTP 421: the client re-fetches our public key and retries."""


@dataclass
class FlowRequest:
    payload: dict
    aes_key: bytes
    iv: bytes

    def encrypt_response(self, response: dict) -> str:
        flipped = bytes(b ^ 0xFF for b in self.iv)
        sealed = AESGCM(self.aes_key).encrypt(flipped, json.dumps(response).encode(), None)
        return base64.b64encode(sealed).decode()


def load_private_key(pem: bytes, passphrase: str = ""):
    return serialization.load_pem_private_key(pem, passphrase.encode() or None)


def decrypt_flow_request(body: dict, private_key) -> FlowRequest:
    try:
        aes_key = private_key.decrypt(
            base64.b64decode(body["encrypted_aes_key"]),
            padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=None),
        )
        iv = base64.b64decode(body["initial_vector"])
        plain = AESGCM(aes_key).decrypt(iv, base64.b64decode(body["encrypted_flow_data"]), None)
        return FlowRequest(json.loads(plain), aes_key, iv)
    except Exception as exc:  # any malformed field, wrong key or bad tag is the same answer: 421
        raise FlowDecryptError from exc


# ── flow_token: "<kind>.<nonce>.<subject>.<hmac>". The Flow endpoint never receives the prospect's number, so the
#    token carries what the request is about, without server-side state, and proves we issued it (else HTTP 427).
#    kind "b" (booking): subject = wa_id.   kind "r" (reschedule): subject = "<event_id>~<request_id>".

def issue_flow_token(subject: str, secret: str, kind: str = "b") -> str:
    nonce = secrets.token_urlsafe(12)
    return f"{kind}.{nonce}.{subject}.{_token_mac(kind, nonce, subject, secret)}"


def read_flow_token(token: str, secret: str) -> tuple[str, str] | None:
    """(kind, subject) if the token is ours, else None."""
    parts = (token or "").split(".")
    if len(parts) != 4 or not secret:
        return None
    kind, nonce, subject, mac = parts
    return (kind, subject) if hmac.compare_digest(mac, _token_mac(kind, nonce, subject, secret)) else None


def _token_mac(kind: str, nonce: str, subject: str, secret: str) -> str:
    return hmac.new(secret.encode(), f"{kind}.{nonce}.{subject}".encode(), hashlib.sha256).hexdigest()[:32]
