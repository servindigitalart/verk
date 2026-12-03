"""Shared fixtures: settings with test-only secrets, and one stateful fake for Google, Twenty and Meta Graph."""
import json
import uuid
from datetime import datetime, timedelta, timezone
from urllib.parse import unquote

import httpx
import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa

from app.config import Settings

RSA_KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)
PEM = RSA_KEY.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8,
                            serialization.NoEncryption()).decode()
CAL = "verk@group.calendar.google.com"
ADMIN = "5215500009999"  # test-only admin recipient


def make_settings(**over) -> Settings:
    """Booking rules are left at their confirmed defaults unless a test overrides them."""
    base = dict(
        meta_app_secret="test-app-secret", meta_graph_api_version="v27.0", whatsapp_verify_token="verify-me",
        whatsapp_access_token="wa-token", whatsapp_phone_number_id="111", whatsapp_flow_id="222",
        flow_private_key=PEM.replace("\n", "\\n"), flow_token_secret="token-secret",
        google_oauth_client_id="cid", google_oauth_client_secret="csecret", google_oauth_refresh_token="rt",
        google_calendar_id=CAL, twenty_api_url="http://twenty.internal", twenty_api_key="tw-key",
        admin_api_token="admin-token", whatsapp_reschedule_template="verk_reprogramar",
        whatsapp_manage_flow_id="333", admin_whatsapp_number=ADMIN)
    return Settings(_env_file=None, **(base | over))


@pytest.fixture
def settings() -> Settings:
    return make_settings()


def dt(s: str) -> datetime:
    return datetime.fromisoformat(s)


class Fake:
    """In-memory Google Calendar + Twenty + Graph.
    fail:            service name → HTTP status to return for every call to it
    stale_freebusy:  freeBusy ignores stored events (simulates another process's view before it sees our insert)
    reject_emails:   attendee addresses Google answers 400 for
    """

    def __init__(self):
        self.events: dict[str, dict] = {}
        self.extra_busy: list[dict] = []
        self.twenty: dict[str, list[dict]] = {"people": [], "companies": [], "opportunities": [],
                                              "notes": [], "noteTargets": []}
        self.sent: list[dict] = []
        self.fail: dict[str, int] = {}
        self.stale_freebusy = False
        self.reject_emails: set[str] = set()
        self.writes: list[dict] = []    # {"params", "body", "headers"} of every event update (PUT)
        self.inserts: list[dict] = []
        # each hook(req) may return an httpx.Response to answer instead (crash/outage/concurrent-edit injection)
        self.hooks: list = []
        self._clock = datetime(2026, 1, 1, tzinfo=timezone.utc)

    def transport(self) -> httpx.MockTransport:
        return httpx.MockTransport(self.handle)

    def handle(self, req: httpx.Request) -> httpx.Response:
        for hook in list(self.hooks):
            r = hook(req)
            if r is not None:
                return r
        host, path = req.url.host, req.url.path
        body = json.loads(req.content) if req.content and req.headers.get("content-type", "").startswith(
            "application/json") else None
        if host == "oauth2.googleapis.com":
            return httpx.Response(200, json={"access_token": "g-at", "expires_in": 3600})
        for svc, h in (("google", "www.googleapis.com"), ("twenty", "twenty.internal"),
                       ("whatsapp", "graph.facebook.com")):
            if host == h and svc in self.fail:
                return httpx.Response(self.fail[svc])
        if host == "www.googleapis.com":
            return self.google(req, path, body)
        if host == "twenty.internal":
            return self.crm(req, path, body)
        if host == "graph.facebook.com":
            self.sent.append(body)
            return httpx.Response(200, json={"messages": [{"id": "wamid.x"}]})
        return httpx.Response(404)

    # ── Google ──
    def google(self, req, path, body):
        if path.endswith("/freeBusy"):
            assert body["items"] == [{"id": CAL}]  # only the dedicated calendar is ever queried
            busy = [] if self.stale_freebusy else [
                {"start": e["start"]["dateTime"], "end": e["end"]["dateTime"]} for e in self.events.values()
                if e.get("transparency") != "transparent"]  # transparent = "does not block time"
            return httpx.Response(200, json={"calendars": {CAL: {"busy": busy + self.extra_busy}}})
        tail = path.split("/events", 1)[1].strip("/")
        if req.method == "POST" and not tail:
            assert req.url.params["conferenceDataVersion"] == "1"
            assert "attendees" not in body  # invitations are a separate step
            self.inserts.append(body)
            self._clock += timedelta(seconds=1)
            eid = uuid.uuid4().hex
            link = f"https://meet.google.com/{eid[:3]}-{eid[3:7]}-{eid[7:10]}"
            ev = {**body, "id": eid, "status": "confirmed", "created": self._clock.isoformat().replace("+00:00", "Z"),
                  "hangoutLink": link, "conferenceData": {
                      "conferenceId": eid[:10], "entryPoints": [{"entryPointType": "video", "uri": link}]}}
            ev.pop("guestsCanInviteOthers", None)
            ev["etag"] = f'"{uuid.uuid4().hex}"'
            self.events[eid] = ev
            return httpx.Response(200, json=ev)
        if req.method == "GET" and not tail:
            k, _, v = unquote(req.url.params["privateExtendedProperty"]).partition("=")
            tmin, tmax = req.url.params.get("timeMin"), req.url.params.get("timeMax")
            items = [e for e in self.events.values()
                     if e["extendedProperties"]["private"].get(k) == v
                     and (not tmin or dt(e["end"]["dateTime"]) > dt(tmin))
                     and (not tmax or dt(e["start"]["dateTime"]) < dt(tmax))]
            return httpx.Response(200, json={"items": items})
        ev = self.events.get(unquote(tail))
        if ev is None:
            return httpx.Response(404)
        if req.method == "GET":
            return httpx.Response(200, json=ev)
        if req.method == "DELETE":
            del self.events[ev["id"]]
            return httpx.Response(204)
        if req.method == "PUT":  # events.update: full replacement, conditional on If-Match
            assert req.url.params["conferenceDataVersion"] == "1"
            if req.headers.get("if-match") not in ("*", ev["etag"]):
                return httpx.Response(412, json={"error": {"message": "Precondition Failed"}})
            self.writes.append({"params": dict(req.url.params), "body": body, "headers": dict(req.headers)})
            if any(a["email"] in self.reject_emails for a in body.get("attendees", [])):
                return httpx.Response(400, json={"error": {"message": "Invalid attendee email."}})
            assert "createRequest" not in body.get("conferenceData", {})  # never a new Meet on update
            keep = {k: ev[k] for k in ("id", "created", "hangoutLink") if k in ev}
            new = {**body, **keep, "etag": f'"{uuid.uuid4().hex}"'}
            new["attendees"] = [{**a, "responseStatus": "needsAction"} for a in body.get("attendees", [])]
            if not new["attendees"]:
                del new["attendees"]
            ev.clear()
            ev.update(new)  # in place: tests may hold a reference
            return httpx.Response(200, json=ev)
        return httpx.Response(405)

    def touch(self, event_id: str) -> None:
        """Simulate another process writing the event: its etag changes."""
        self.events[event_id]["etag"] = f'"{uuid.uuid4().hex}"'

    def to(self, number: str) -> list[dict]:
        """Messages sent to one recipient (prospect and admin are tracked separately)."""
        return [m for m in self.sent if m.get("to") == number]

    def prop(self, event_id: str, key: str):
        return self.events[event_id]["extendedProperties"]["private"].get(key)

    # ── Twenty ──
    def crm(self, req, path, body):
        assert req.headers["authorization"] == "Bearer tw-key"
        parts = path.removeprefix("/rest/").split("/")
        objects = parts[0]
        rows = self.twenty[objects]
        if req.method == "GET" and len(parts) > 1:  # find one by id
            row = next((r for r in rows if r["id"] == parts[1]), None)
            return httpx.Response(200, json={"data": {objects[:-1]: row}}) if row else \
                httpx.Response(404, json={"messages": ["Record not found"]})
        if req.method == "GET":
            f = req.url.params.get("filter", "")
            return httpx.Response(200, json={"data": {objects: [r for r in rows if self.match(r, f)]}})
        if req.method == "POST":
            if any(r["id"] == body.get("id") for r in rows):
                return httpx.Response(500)  # duplicate primary key (source: not mapped to a friendly error)
            row = {"id": uuid.uuid4().hex, **body}
            rows.append(row)
            return httpx.Response(201, json={"data": {f"create{objects}": row}})
        if req.method == "PATCH":
            row = next(r for r in rows if r["id"] == parts[1])
            row.update(body)
            return httpx.Response(200, json={"data": {f"update{objects}": row}})
        return httpx.Response(404)

    @staticmethod
    def match(row: dict, f: str) -> bool:
        """Just enough of Twenty's filter grammar for the queries the client sends."""
        field, _, value = f.partition("[")
        op, _, value = value.partition("]:")
        value = json.loads(value)
        cur = row
        for p in field.split("."):
            cur = (cur or {}).get(p) if isinstance(cur, dict) else None
        if op == "ilike":
            return isinstance(cur, str) and cur.lower() == value.lower()
        return cur == value


@pytest.fixture
def fake() -> Fake:
    return Fake()


@pytest.fixture
def app_client(settings, fake):
    from fastapi.testclient import TestClient

    from app.main import create_app
    app = create_app(settings, httpx.AsyncClient(transport=fake.transport()), run_reconciler=False)
    with TestClient(app) as c:
        yield c
