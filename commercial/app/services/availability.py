"""Slot generation. Pure functions: no I/O, no clock — `now` and busy intervals are passed in.

Rules (confirmed 2026-12-03):
- Weekly local-time windows (Settings.booking_windows). A meeting starts AND ends inside one window; the buffer after
  it may run past the window's end (nothing can be booked there anyway).
- Every meeting blocks [start, end + buffer). A candidate is offered when its own blocked interval does not overlap
  any busy interval extended the same way. FreeBusy cannot tell VERK meetings from other events on the dedicated
  calendar, so the buffer is applied after every busy block (conservative).
- start ≥ now + minimum notice; local date ≤ today + horizon days; blackout dates excluded.
- Grid: from each window's start every SLOT_STEP_MINUTES (30). The step is shorter than meeting + buffer (35), so
  consecutive grid slots conflict with each other: once 07:00 is booked, 07:30 is not offered (07:00–07:35 occupied)
  and 08:00 is. Default grid: weekdays 07:00 07:30 08:00 · 18:00 … 20:30 (9); weekends 11:30 … 13:00 ·
  17:00 … 18:30 (8). tests/test_units.py derives these from the algorithm.
- Local times are built with zoneinfo, so a timezone with DST would be handled; America/Mexico_City has had none
  since 2022 (UTC−6 all year).
"""
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

from app.config import Settings

Interval = tuple[datetime, datetime]


def blocked(start: datetime, end: datetime, buffer: timedelta) -> Interval:
    return start, end + buffer


def overlaps(a: Interval, b: Interval) -> bool:
    return a[0] < b[1] and b[0] < a[1]


def without(busy: list[Interval], own: Interval | None) -> list[Interval]:
    """busy minus `own` (a booking being moved must not block its own new time). FreeBusy merges adjacent blocks,
    so the interval is cut out of whatever block contains it rather than matched exactly."""
    if own is None:
        return busy
    out = []
    for b0, b1 in busy:
        if not overlaps((b0, b1), own):
            out.append((b0, b1))
            continue
        if b0 < own[0]:
            out.append((b0, own[0]))
        if own[1] < b1:
            out.append((own[1], b1))
    return out


def is_free(start: datetime, busy: list[Interval], s: Settings) -> bool:
    buf = timedelta(minutes=s.buffer_after_minutes)
    cand = blocked(start, start + timedelta(minutes=s.meeting_minutes), buf)
    return not any(overlaps(cand, blocked(b0, b1, buf)) for b0, b1 in busy)


def bookable_dates(now: datetime, s: Settings) -> list[date]:
    """Dates inside the horizon with at least one window and not blacked out."""
    windows = s.windows
    today = now.astimezone(ZoneInfo(s.booking_timezone)).date()
    days = (today + timedelta(days=i) for i in range(s.booking_horizon_days + 1))
    return [d for d in days if d.isoweekday() in windows and d not in s.blackout_dates]


def slots_for_day(day: date, busy: list[Interval], now: datetime, s: Settings) -> list[datetime]:
    if day not in bookable_dates(now, s):
        return []
    tz = ZoneInfo(s.booking_timezone)
    meeting = timedelta(minutes=s.meeting_minutes)
    step = timedelta(minutes=s.slot_step_minutes)
    earliest = now + timedelta(minutes=s.booking_min_notice_minutes)
    out = []
    for open_t, close_t in s.windows[day.isoweekday()]:
        t, close = datetime.combine(day, open_t, tz), datetime.combine(day, close_t, tz)
        while t + meeting <= close:
            if t >= earliest and is_free(t, busy, s):
                out.append(t)
            t += step
    return out


def slot_is_offerable(start: datetime, busy: list[Interval], now: datetime, s: Settings) -> bool:
    """Revalidation right before writing the calendar: still a generated slot and still free."""
    return start in slots_for_day(start.astimezone(ZoneInfo(s.booking_timezone)).date(), busy, now, s)
