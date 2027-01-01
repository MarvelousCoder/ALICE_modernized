import re

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.note import Note

ADD = r"(?:(?:take|make|add|save|create) (?:a )?note(?: that| to| saying)?[:,]?|note down|note:) +(.+)"
SHOW = r"(?:show|list|read)(?: me)?(?: all)?(?: my)? notes"
DELETE = r"(?:delete|remove) note (?:number )?(\d+|one|two|three|four|five)"
NUMBERS = {"one": 1, "two": 2, "three": 3, "four": 4, "five": 5}


def handle_note(db: Session, user_id: int, message: str) -> tuple[str, str, None] | None:
    """Return (reply, source, None) for a note command, or None for anything else."""
    text = re.sub(r"^(?:(?:please|can you) )+", "", message.strip(), flags=re.IGNORECASE)
    command = text.rstrip("?.! ").lower()
    query = select(Note).where(Note.user_id == user_id).order_by(Note.id)

    if match := re.fullmatch(ADD, text, flags=re.IGNORECASE | re.DOTALL):
        db.add(Note(user_id=user_id, content=match[1].strip()))
        return f"Saved your note: {match[1].strip()}", "tool", None

    if re.fullmatch(SHOW, command):
        notes = db.scalars(query).all()
        if not notes:
            return "You have no notes yet. Say: take a note, then your text.", "tool", None
        lines = "\n".join(f"{number}. {note.content}" for number, note in enumerate(notes, 1))
        return f"Your notes:\n{lines}", "tool", None

    if match := re.fullmatch(DELETE, command):
        number = NUMBERS.get(match[1]) or int(match[1])
        notes = db.scalars(query).all()
        if not 1 <= number <= len(notes):
            return f"There is no note {number}.", "tool", None
        content = notes[number - 1].content
        db.delete(notes[number - 1])
        return f"Deleted note {number}: {content}", "tool", None

    return None