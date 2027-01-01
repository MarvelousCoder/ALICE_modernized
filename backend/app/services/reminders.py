import re
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.reminder import Reminder
from app.services.tools import IST

NUMBERS = {"a": 1, "an": 1, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "ten": 10}
UNITS = {"second": "seconds", "sec": "seconds", "minute": "minutes", "min": "minutes", "hour": "hours"}
AMOUNT = r"(\d{1,4}|a|an|one|two|three|four|five|ten)"
WHEN = rf"(?:in {AMOUNT} (second|sec|minute|min|hour)s?|at (\d{{1,2}})(?:[:.](\d\d))? ?(am|pm)?)"
HELP = "Try: remind me to drink water in 5 minutes, or remind me to call Ravi at 6 pm."


def due_time(amount, unit, hour, minute, half) -> datetime | None:
    now = datetime.now(timezone.utc)
    if amount:
        value = NUMBERS.get(amount) or int(amount)
        return now + timedelta(**{UNITS[unit]: value})
    hour, minute = int(hour), int(minute or 0)
    if minute > 59 or hour > 23 or (half and not 1 <= hour <= 12):
        return None
    if half:
        hours = [hour % 12 + (12 if half == "pm" else 0)]
    else:  # "at 6" means whichever 6 o'clock comes next
        hours = [hour, hour + 12] if 1 <= hour <= 12 else [hour]
    local = now.astimezone(IST)
    times = [local.replace(hour=h % 24, minute=minute, second=0, microsecond=0) for h in hours]
    return min(t if t > local else t + timedelta(days=1) for t in times).astimezone(timezone.utc)


def handle_reminder(db: Session, user_id: int, message: str) -> tuple[str, str, None] | None:
    """Return (reply, source, None) for a reminder command, or None for anything else."""
    text = message.strip().rstrip("?.! ")
    text = re.sub(r"\b([ap])\.m\b\.?", r"\1m", text, flags=re.IGNORECASE)
    text = re.sub(r"^(?:(?:please|can you) )+", "", text, flags=re.IGNORECASE)
    text = re.sub(r"^set (?:a )?reminder", "remind me", text, flags=re.IGNORECASE)
    command = text.lower()
    query = select(Reminder).where(Reminder.user_id == user_id).order_by(Reminder.due_at)

    if re.fullmatch(r"(?:show|list|read)(?: me)?(?: all)?(?: my)? reminders", command):
        items = db.scalars(query).all()
        if not items:
            return "You have no upcoming reminders.", "tool", None
        lines = "\n".join(
            f"{n}. {r.task} ({r.due_at.astimezone(IST):%d %b, %I:%M %p} IST)" for n, r in enumerate(items, 1)
        )
        return f"Your reminders:\n{lines}", "tool", None

    if match := re.fullmatch(r"(?:delete|remove|cancel) reminder (?:number )?(\d+|one|two|three|four|five)", command):
        number = NUMBERS.get(match[1]) or int(match[1])
        items = db.scalars(query).all()
        if not 1 <= number <= len(items):
            return f"There is no reminder {number}.", "tool", None
        task = items[number - 1].task
        db.delete(items[number - 1])
        return f"Deleted reminder: {task}", "tool", None

    if not command.startswith("remind me"):
        return None
    if "tomorrow" in command:
        return "I can't set reminders by date yet. " + HELP, "tool", None

    flags = re.IGNORECASE
    if match := re.fullmatch(rf"remind me (?:to |about )?(.+?) {WHEN}", text, flags):
        task, *when = match.groups()
    elif match := re.fullmatch(rf"remind me {WHEN} (?:to |about )?(.+)", text, flags):
        *when, task = match.groups()
    else:
        return HELP, "tool", None

    due = due_time(*(value.lower() if value else None for value in when))
    if not due:
        return HELP, "tool", None
    db.add(Reminder(user_id=user_id, task=task[:200], due_at=due))
    return f"Okay, I will remind you to {task[:200]} at {due.astimezone(IST):%I:%M %p} IST.", "tool", None