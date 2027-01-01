from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import delete
from sqlalchemy.orm import Session

from app.api.routes.auth import current_user
from app.db.session import get_db
from app.models.reminder import Reminder
from app.models.user import User

router = APIRouter(prefix="/api/reminders", tags=["reminders"])


@router.post("/due")
def take_due(user: User = Depends(current_user), db: Session = Depends(get_db)) -> list[str]:
    """Return the tasks that are due and remove them, so each alerts only once."""
    query = (
        delete(Reminder)
        .where(Reminder.user_id == user.id, Reminder.due_at <= datetime.now(timezone.utc))
        .returning(Reminder.task)
    )
    tasks = list(db.scalars(query))
    db.commit()
    return tasks