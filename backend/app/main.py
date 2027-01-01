from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.routes import auth, conversations, reminders
from app.db.base import Base
from app.db.session import engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    yield


app = FastAPI(title="ALICE API", lifespan=lifespan)
app.include_router(auth.router)
app.include_router(conversations.router)
app.include_router(reminders.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}