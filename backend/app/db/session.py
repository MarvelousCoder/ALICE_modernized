from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.core.config import DATABASE_URL

engine = create_engine(DATABASE_URL, pool_pre_ping=True)


def get_db():
    with Session(engine) as db:
        yield db