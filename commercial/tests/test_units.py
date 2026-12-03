"""Pure logic: signatures, Flow crypto, flow tokens, lead validation, slot generation and buffer rules."""
import base64
import hashlib
import hmac
import json
import os
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

import pytest
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from pydantic import ValidationError

from app.domain import Lead, lead_error_message
from app.security.crypto import (
    FlowDecryptError,
    decrypt_flow_request,
    issue_flow_token,
    read_flow_token,
    valid_signature,
)
from app.services.availability import bookable_dates, slot_is_offerable, slots_for_day, without
from tests.conftest import RSA_KEY, make_settings

TZ = ZoneInfo("America/Mexico_City")
MON = date(2027, 1, 4)  # a Monday
NOW = datetime(2027, 1, 4, 8, 0, tzinfo=TZ)


def at(h, m=0, d=MON):
    return datetime.combine(d, time(h, m), TZ)


# ── signatures ──
def test_signature():
    body = b'{"a":1}'
    sig = "sha256=" + hmac.new(b"s3cret", body, hashlib.sha256).hexdigest()
    assert valid_signature(body, sig, "s3cret")
    assert not valid_signature(body + b" ", sig, "s3cret")
    assert not valid_signature(body, None, "s3cret")
    assert not valid_signature(body, "sha256=short", "s3cret")
    assert not valid_signature(body, sig, "")  # unset secret never passes


# ── Flow encryption, simulated from Meta's side ──
def meta_encrypt(payload: dict):
    key, iv = AESGCM.generate_key(128), os.urandom(16)
    enc_key = RSA_KEY.public_key().encrypt(
        key, padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=None))
    body = {"encrypted_flow_data": base64.b64encode(AESGCM(key).encrypt(iv, json.dumps(payload).encode(), None)).decode(),
            "encrypted_aes_key": base64.b64encode(enc_key).decode(),
            "initial_vector": base64.b64encode(iv).decode()}
    return body, key, iv


def meta_decrypt_response(text: str, key: bytes, iv: bytes) -> dict:
    flipped = bytes(b ^ 0xFF for b in iv)
    return json.loads(AESGCM(key).decrypt(flipped, base64.b64decode(text), None))


def test_flow_roundtrip():
    body, key, iv = meta_encrypt({"version": "3.0", "action": "ping"})
    fr = decrypt_flow_request(body, RSA_KEY)
    assert fr.payload["action"] == "ping"
    assert meta_decrypt_response(fr.encrypt_response({"data": {"status": "active"}}), key, iv) == \
        {"data": {"status": "active"}}


def test_flow_decrypt_rejects_tampering():
    body, *_ = meta_encrypt({"action": "ping"})
    data = bytearray(base64.b64decode(body["encrypted_flow_data"]))
    data[0] ^= 1
    with pytest.raises(FlowDecryptError):
        decrypt_flow_request({**body, "encrypted_flow_data": base64.b64encode(data).decode()}, RSA_KEY)
    with pytest.raises(FlowDecryptError):
        decrypt_flow_request({"encrypted_flow_data": "x"}, RSA_KEY)


def test_flow_token():
    t = issue_flow_token("5215512345678", "k")
    assert read_flow_token(t, "k") == ("b", "5215512345678")
    assert read_flow_token(t, "other") is None
    kind, nonce, _, mac = t.split(".")
    assert read_flow_token(f"{kind}.{nonce}.5215500000000.{mac}", "k") is None  # number swapped
    assert read_flow_token(f"r.{nonce}.5215512345678.{mac}", "k") is None      # kind swapped
    assert read_flow_token("unused", "k") is None
    assert read_flow_token(issue_flow_token("ev1~ab12", "k", kind="r"), "k") == ("r", "ev1~ab12")


# ── lead validation ──
def lead(**over):
    return dict(wa_id="+52 1 55 1234 5678", full_name="  Ana   López ", business_name="Taller Sur",
                industry="Manufactura", main_problem="No tenemos sistema de cotizaciones") | over


def test_lead_normalizes_and_keeps_empty_optional():
    lead_ = Lead.model_validate(lead(website="TallerSur.mx", email="Ana@TallerSur.MX"))
    assert lead_.wa_id == "5215512345678" and lead_.full_name == "Ana López"
    assert lead_.website == "https://tallersur.mx" and lead_.email == "ana@tallersur.mx"
    assert lead_.city == "" and lead_.role == ""  # nothing invented


@pytest.mark.parametrize("bad,field", [({"full_name": ""}, "Nombre"), ({"email": "nope"}, "Correo"),
                                       ({"website": "no dot"}, "Sitio web"), ({"main_problem": " "}, "Problema")])
def test_lead_rejects(bad, field):
    with pytest.raises(ValidationError) as e:
        Lead.model_validate(lead(**bad))
    assert field in lead_error_message(e.value)


# ── availability (confirmed windows, 30-minute grid) ──
WEEKDAY = [(7, 0), (7, 30), (8, 0), (18, 0), (18, 30), (19, 0), (19, 30), (20, 0), (20, 30)]
WEEKEND = [(11, 30), (12, 0), (12, 30), (13, 0), (17, 0), (17, 30), (18, 0), (18, 30)]
SAT = date(2027, 1, 9)
EARLY = datetime(2027, 1, 3, 12, 0, tzinfo=TZ)  # Sunday noon: Mon–Sat fully beyond the 4 h notice


def times(day, s=None, busy=(), now=EARLY):
    return [(t.hour, t.minute) for t in slots_for_day(day, list(busy), now, s or make_settings())]


def mins(h, m):
    return h * 60 + m


def test_confirmed_defaults():
    s = make_settings()
    assert s.booking_timezone == "America/Mexico_City" and s.meeting_minutes == 20 and s.slot_step_minutes == 30
    assert s.buffer_after_minutes == 15 and s.booking_min_notice_minutes == 240 and s.booking_horizon_days == 30
    assert s.booking_blackout_dates == "" and s.reschedule_expiry_hours == 24
    assert s.prospect_reschedule_cutoff_minutes == 60
    assert s.windows[1] == [(time(7), time(8, 30)), (time(18), time(21))] == s.windows[5]
    assert s.windows[6] == [(time(11, 30), time(13, 30)), (time(17), time(19))] == s.windows[7]


@pytest.mark.parametrize("spec", ["1-5@08:00-07:00", "0@07:00-08:00", "1@07:00-09:00,08:00-10:00", "1-5"])
def test_invalid_windows_fail_at_startup(spec):
    with pytest.raises(ValidationError):
        make_settings(booking_windows=spec)


@pytest.mark.parametrize("field", ["slot_step_minutes", "reschedule_expiry_hours",
                                   "prospect_reschedule_cutoff_minutes"])
def test_non_positive_settings_fail_at_startup(field):
    with pytest.raises(ValidationError):
        make_settings(**{field: 0})


def test_every_weekday_window():
    for offset in range(5):  # Mon 4 … Fri 8 Jan 2027
        got = times(MON + timedelta(days=offset))
        assert got == WEEKDAY and len(got) == 9


def test_weekend_windows():
    assert times(SAT) == WEEKEND == times(SAT + timedelta(days=1)) and len(WEEKEND) == 8


def test_grid_is_every_30_minutes_from_each_window_start():
    for day, windows in ((MON, [(7, 0, 8, 30), (18, 0, 21, 0)]), (SAT, [(11, 30, 13, 30), (17, 0, 19, 0)])):
        got = [mins(*t) for t in times(day)]
        for h0, m0, h1, m1 in windows:
            inside = [t for t in got if mins(h0, m0) <= t < mins(h1, m1)]
            assert inside[0] == mins(h0, m0)                                    # starts at the window start
            assert all(b - a == 30 for a, b in zip(inside, inside[1:], strict=False))         # 30-minute progression
            assert inside[-1] + 20 <= mins(h1, m1) < inside[-1] + 30 + 20       # last one ends inside, next wouldn't


def test_window_boundaries_meeting_must_end_inside():
    # 5-min grid shows the exact edges: last morning start 08:10 (ends 08:30), last evening 20:40 (ends 21:00)
    s = make_settings(slot_step_minutes=5)
    got = times(MON, s)
    assert (8, 10) in got and (8, 15) not in got and (7, 0) in got and (6, 55) not in got
    assert (20, 40) in got and (20, 45) not in got and (18, 0) in got and (17, 55) not in got
    assert not any((9, 0) <= t < (18, 0) for t in got)  # nothing between windows
    weekend = times(SAT, s)
    assert (13, 10) in weekend and (13, 15) not in weekend and (18, 40) in weekend and (18, 45) not in weekend


def test_buffer_makes_adjacent_30_minute_slots_conflict():
    # 07:00 booked → occupied 07:00–07:35 → 07:30 is NOT offered (would start inside the buffer), 08:00 is.
    assert times(MON, busy=[(at(7), at(7, 20))]) == [(8, 0)] + WEEKDAY[3:]
    # 08:00 booked → 07:30 would end 07:50 + buffer 08:05 > 08:00 → not offered either; 07:00 is.
    assert times(MON, busy=[(at(8), at(8, 20))])[:2] == [(7, 0), (18, 0)]
    # so a weekday evening fits at most 3 meetings (18:00, 19:00, 20:00), never two 30 min apart
    taken = []
    for _ in range(9):
        free = [t for t in times(MON, busy=taken) if t >= (18, 0)]
        if not free:
            break
        taken.append((at(*free[0]), at(*free[0]) + timedelta(minutes=20)))
    assert [(t[0].hour, t[0].minute) for t in taken] == [(18, 0), (19, 0), (20, 0)]


def test_buffer_after_existing_meeting():
    # 18:40–19:00 meeting (e.g. a manual event) blocks until 19:15: 18:30 (its buffer to 19:05 overlaps 18:40)
    # and 19:00 are out; 19:30 is in.
    got = times(MON, busy=[(at(18, 40), at(19))])
    assert (18, 30) not in got and (19, 0) not in got and (19, 30) in got and (18, 0) in got
    # a meeting ending 18:15 frees 18:30 exactly (its buffer ends 18:30)
    assert (18, 30) in times(MON, busy=[(at(17, 55), at(18, 15))])


def test_buffer_on_a_flexible_grid():
    s = make_settings(slot_step_minutes=5)
    got = times(MON, s, busy=[(at(18, 30), at(18, 50))])  # blocks [18:30, 19:05)
    assert (18, 0) not in got           # 18:00–18:20 + buffer to 18:35 overlaps 18:30
    assert (17, 55) not in got and (19, 0) not in got and (19, 5) in got


def test_buffer_may_run_past_window_end():
    # 08:00–08:20 meeting; its buffer to 08:35 is outside the window: allowed. Same for 20:30–20:50 (+ to 21:05).
    assert (8, 0) in times(MON) and (20, 30) in times(MON)


def test_calendar_conflicts_any_overlap():
    assert (19, 0) not in times(MON, busy=[(at(19, 10), at(19, 12))])  # a 2-minute event inside the meeting
    assert (19, 0) not in times(MON, busy=[(at(17), at(23))])          # an all-evening block
    assert (19, 0) in times(MON, busy=[(at(19, 35), at(19, 40))])      # starts exactly when 19:00's buffer ends


def test_minimum_notice_four_hours():
    s = make_settings()
    assert (18, 0) in times(MON, s, now=at(14, 0))    # exactly 4 h
    assert (18, 0) not in times(MON, s, now=at(14, 1)) and (18, 30) in times(MON, s, now=at(14, 1))
    assert times(MON, s, now=at(16, 31)) == []        # earliest start 20:31 is after the last slot (20:30)


def test_thirty_day_horizon():
    s = make_settings()
    days = bookable_dates(EARLY, s)  # today = Sun 3 Jan 2027
    assert days[0] == date(2027, 1, 3) and days[-1] == date(2027, 2, 2) and len(days) == 31
    assert slots_for_day(date(2027, 2, 3), [], EARLY, s) == []
    assert slots_for_day(date(2027, 2, 2), [], EARLY, s)


def test_no_automatic_holiday_exclusion():
    s = make_settings()
    for holiday in (date(2027, 1, 1), date(2027, 2, 1)):  # Año Nuevo; Día de la Constitución (1st Mon of Feb)
        now = datetime.combine(holiday - timedelta(days=2), time(8), TZ)
        assert holiday in bookable_dates(now, s) and times(holiday, s, now=now)


def test_blackout_dates_still_work_when_set_manually():
    s = make_settings(booking_blackout_dates="2027-01-05")
    assert date(2027, 1, 5) not in bookable_dates(EARLY, s) and times(date(2027, 1, 5), s) == []


def test_timezone_local_windows_any_input_zone():
    utc_now = EARLY.astimezone(ZoneInfo("UTC"))
    first = slots_for_day(MON, [], utc_now, make_settings())[0]
    assert first.isoformat() == "2027-01-04T07:00:00-06:00"
    assert first.astimezone(ZoneInfo("UTC")).hour == 13
    # Mexico City has had no DST since 2022: July is still UTC−6
    july = slots_for_day(date(2027, 7, 5), [], datetime(2027, 7, 1, tzinfo=TZ), make_settings())[0]
    assert july.utcoffset() == timedelta(hours=-6)
    # "today" is the LOCAL date: 23:30 local on Sunday is already Monday in UTC
    late_sun = datetime(2027, 1, 3, 23, 30, tzinfo=TZ).astimezone(ZoneInfo("UTC"))
    assert bookable_dates(late_sun, make_settings())[0] == date(2027, 1, 3)


def test_dst_zone_is_handled_by_zoneinfo():
    # Not a VERK setting; proves local windows survive a DST change if a DST timezone is ever configured.
    s = make_settings(booking_timezone="America/New_York")
    ny = ZoneInfo("America/New_York")
    before = slots_for_day(date(2027, 3, 12), [], datetime(2027, 3, 11, tzinfo=ny), s)[0]
    after = slots_for_day(date(2027, 3, 15), [], datetime(2027, 3, 11, tzinfo=ny), s)[0]
    assert (before.hour, after.hour) == (7, 7) and before.utcoffset() != after.utcoffset()


def test_revalidation():
    s = make_settings()
    assert slot_is_offerable(at(18, 30), [], EARLY, s)
    assert not slot_is_offerable(at(18, 35), [], EARLY, s)  # not on the grid
    taken = [(at(17, 55), at(18, 15))]
    assert slot_is_offerable(at(18, 30), taken, EARLY, s)
    assert not slot_is_offerable(at(18), taken, EARLY, s)


def test_a_booking_being_moved_does_not_block_itself():
    own = (at(18), at(18, 20))
    assert not slot_is_offerable(at(18, 30), [own], EARLY, make_settings())     # blocked by its own buffer
    assert slot_is_offerable(at(18, 30), without([own], own), EARLY, make_settings())
    # freeBusy merges adjacent events into one block: only our part is cut out
    merged = [(at(17, 40), at(18, 20))]
    assert without(merged, own) == [(at(17, 40), at(18))]
