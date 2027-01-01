from typing import Annotated

from pydantic import BaseModel, StringConstraints


class ChatIn(BaseModel):
    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]
    conversation_id: int | None = None


class ChatOut(BaseModel):
    conversation_id: int
    reply: str
    source: str
    action: str | None = None


class ConversationOut(BaseModel):
    id: int
    title: str


class MessageOut(BaseModel):
    role: str
    content: str
    source: str | None