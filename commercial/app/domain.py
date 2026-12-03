"""The prospect's submission. Deterministic validation and normalization only: empty stays empty, nothing is inferred."""
import re
from datetime import datetime

from pydantic import BaseModel, Field, field_validator

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
FIELD_LABELS = {
    "full_name": "Nombre", "business_name": "Nombre del negocio", "industry": "Giro",
    "main_problem": "Problema principal", "email": "Correo", "website": "Sitio web",
}


class Lead(BaseModel):
    wa_id: str                      # WhatsApp number as Meta sends it: digits, country code included
    full_name: str
    business_name: str
    industry: str
    main_problem: str
    email: str = ""
    role: str = ""
    website: str = ""
    city: str = ""
    service_interest: str = ""
    context: str = ""

    @field_validator("*", mode="before")
    @classmethod
    def _clean(cls, v):
        return " ".join(str(v).split()) if v is not None else ""

    @field_validator("wa_id")
    @classmethod
    def _digits(cls, v: str) -> str:
        v = re.sub(r"\D", "", v)
        if not 8 <= len(v) <= 15:
            raise ValueError("wa_id")
        return v

    @field_validator("full_name", "business_name", "industry", "main_problem")
    @classmethod
    def _required(cls, v: str, info) -> str:
        if len(v) < 2:
            raise ValueError(info.field_name)
        return v[:200] if info.field_name != "main_problem" else v[:600]

    @field_validator("role", "city", "service_interest")
    @classmethod
    def _short(cls, v: str) -> str:
        return v[:120]

    @field_validator("context")
    @classmethod
    def _long(cls, v: str) -> str:
        return v[:600]

    @field_validator("email")
    @classmethod
    def _email(cls, v: str) -> str:
        v = v.lower()
        if v and not EMAIL_RE.match(v):
            raise ValueError("email")
        return v

    @field_validator("website")
    @classmethod
    def _website(cls, v: str) -> str:
        v = v.lower()
        if not v:
            return v
        if not v.startswith(("http://", "https://")):
            v = "https://" + v
        if "." not in v.split("://", 1)[1] or " " in v:
            raise ValueError("website")
        return v[:200]


def lead_error_message(exc: Exception) -> str:
    """User-facing (Spanish) message naming the first invalid field. Never echoes input."""
    errors = getattr(exc, "errors", lambda: [])()
    field = errors[0]["loc"][0] if errors and errors[0].get("loc") else ""
    return f"Revisa el campo: {FIELD_LABELS.get(field, 'datos del formulario')}."


# Stored statuses. "reschedule_requested" is not stored separately: it is reschedule_pending whose WhatsApp
# notification is still outstanding (wa_rev < rev). "completed" is derived (end < now). "cancelled" is terminal: the
# event stays in the calendar as the durable record, marked transparent so it no longer blocks availability.
CONFIRMED, RESCHEDULE_PENDING, RESCHEDULED, CANCELLED = "confirmed", "reschedule_pending", "rescheduled", "cancelled"
ACTIVE_STATUSES = {CONFIRMED, RESCHEDULE_PENDING, RESCHEDULED}


class Booking(BaseModel):
    """A booking as read from its Google Calendar event (the durable record)."""
    key: str                  # idempotency key of the original booking request (sha256 of its flow_token)
    event_id: str
    start: datetime
    end: datetime
    meet_url: str | None
    lead: Lead
    created: datetime | None = None
    status: str = CONFIRMED
    rev: int = 1              # bumped on every state change; history[rev-1] describes it
    crm_rev: int = 0          # last rev synced to Twenty
    wa_rev: int = 0           # last rev handled on WhatsApp (prospect)
    adm_rev: int = 0          # last rev handled for the VERK admin WhatsApp notification
    invite: str = ""          # "" (no email) | pending | sent | rejected
    history: list[dict] = []
    request: dict | None = None  # open reschedule request {id, reason, by, at, expires, prev}
    raw: dict = Field(default_factory=dict, exclude=True, repr=False)  # the event as Google returned it (+etag)

    @property
    def active(self) -> bool:
        return self.status in ACTIVE_STATUSES

    @property
    def needs_follow_up(self) -> bool:
        return (self.invite == "pending" and self.active) or min(self.crm_rev, self.wa_rev, self.adm_rev) < self.rev
