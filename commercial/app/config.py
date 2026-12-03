"""Typed configuration from environment variables. Nothing here has a secret default."""
from datetime import date, time
from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    port: int = 8000
    log_level: str = "INFO"

    # ── Meta / WhatsApp Cloud API ──
    meta_app_secret: str = ""            # signs webhooks (X-Hub-Signature-256) and Flow endpoint requests
    meta_graph_api_version: str = ""     # e.g. v27.0, the version in Meta's send-messages docs (2026-12)
    whatsapp_verify_token: str = ""      # our own random string, typed into the Meta webhook config
    whatsapp_access_token: str = ""      # System User token, whatsapp_business_messaging
    whatsapp_phone_number_id: str = ""
    whatsapp_flow_id: str = ""
    whatsapp_flow_cta: str = "Agendar auditoría"
    whatsapp_manage_flow_id: str = ""    # flow/manage_flow.json: the prospect reschedules or cancels (empty = off)
    flow_private_key: str = ""           # PEM; literal "\n" sequences are accepted
    flow_private_key_passphrase: str = ""
    flow_token_secret: str = ""          # HMAC key for the flow_token we issue

    # ── Google Calendar ──
    google_oauth_client_id: str = ""
    google_oauth_client_secret: str = ""
    google_oauth_refresh_token: str = ""
    google_calendar_id: str = ""         # the dedicated «VERK — Reuniones comerciales» calendar

    # ── Twenty CRM ──
    twenty_api_url: str = ""             # e.g. http://<server>.railway.internal:8080 (private network)
    twenty_api_key: str = ""
    twenty_stage_new: str = "NUEVO"
    twenty_stage_booked: str = "REUNION_AGENDADA"
    twenty_closed_stages: str = "GANADO,PERDIDO"
    twenty_source: str = "WHATSAPP"

    # ── Booking rules: confirmed (Phase 2, 2026-12-03) ──
    booking_timezone: str = "America/Mexico_City"
    meeting_minutes: int = 20
    buffer_after_minutes: int = 15
    # "<isoday>[-<isoday>]@HH:MM-HH:MM[,HH:MM-HH:MM];…"  1=Mon … 7=Sun, local time
    booking_windows: str = "1-5@07:00-08:30,18:00-21:00;6-7@11:30-13:30,17:00-19:00"
    booking_min_notice_minutes: int = 240
    booking_horizon_days: int = 30       # last bookable date = today (local) + 30
    booking_blackout_dates: str = ""     # automatic holiday blocking: disabled (confirmed). Manual: "2026-12-25,…"
    # Slot starts every N minutes from each window's start. Any N > 0 is safe: a candidate is only offered when its
    # whole occupied period (meeting + buffer) clears every other booking's occupied period (availability.py).
    slot_step_minutes: int = 30

    # ── Rescheduling and cancellation ──
    admin_api_token: str = ""            # Bearer token for /admin/*; empty = admin endpoints disabled (404)
    whatsapp_reschedule_template: str = ""  # approved template with a FLOW button → reschedule flow
    whatsapp_cancel_template: str = ""   # approved template {{1}} name {{2}} date; empty = plain text (24 h window)
    whatsapp_template_language: str = "es_MX"
    reschedule_expiry_hours: int = 24    # a VERK request expires this long before the original start
    prospect_reschedule_cutoff_minutes: int = 60  # the prospect can change/cancel-by-move until start − this

    # ── Administrative notifications (new / rescheduled / cancelled only) ──
    admin_whatsapp_number: str = ""      # digits with country code; empty = no admin notifications
    whatsapp_admin_template: str = ""    # approved template, 4 body params; empty = plain text (24 h window)

    reconcile_interval_seconds: int = 600

    @field_validator("slot_step_minutes", "reschedule_expiry_hours", "prospect_reschedule_cutoff_minutes")
    @classmethod
    def _positive(cls, v: int, info) -> int:
        if v <= 0:
            raise ValueError(f"{info.field_name} must be > 0")
        return v

    @field_validator("admin_whatsapp_number")
    @classmethod
    def _digits(cls, v: str) -> str:
        v = "".join(c for c in v if c.isdigit())
        if v and not 8 <= len(v) <= 15:
            raise ValueError("admin_whatsapp_number")
        return v

    @field_validator("booking_windows")
    @classmethod
    def _valid_windows(cls, v: str) -> str:
        parse_windows(v)  # fail at startup, not at the first prospect
        return v

    @property
    def windows(self) -> dict[int, list[tuple[time, time]]]:
        return parse_windows(self.booking_windows)

    @property
    def blackout_dates(self) -> set[date]:
        return {date.fromisoformat(d.strip()) for d in self.booking_blackout_dates.split(",") if d.strip()}

    @property
    def booking_rules_configured(self) -> bool:
        return bool(self.windows)

    @property
    def private_key_pem(self) -> bytes:
        return self.flow_private_key.replace("\\n", "\n").encode()


def parse_windows(spec: str) -> dict[int, list[tuple[time, time]]]:
    out: dict[int, list[tuple[time, time]]] = {}
    for group in filter(None, (g.strip() for g in spec.split(";"))):
        days, sep, spans = group.partition("@")
        lo, _, hi = days.partition("-")
        lo_d, hi_d = int(lo), int(hi or lo)
        if not sep or not 1 <= lo_d <= hi_d <= 7:
            raise ValueError(f"bad window group {group!r}")
        for span in spans.split(","):
            a, _, b = span.strip().partition("-")
            start, end = time.fromisoformat(a), time.fromisoformat(b)
            if start >= end:
                raise ValueError(f"bad window {span!r}")
            for d in range(lo_d, hi_d + 1):
                out.setdefault(d, []).append((start, end))
    for spans in out.values():
        spans.sort()
        if any(a[1] > b[0] for a, b in zip(spans, spans[1:])):
            raise ValueError("overlapping windows")
    return out


@lru_cache
def get_settings() -> Settings:
    return Settings()
