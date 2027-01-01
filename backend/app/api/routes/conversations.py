from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.api.routes.auth import current_user
from app.db.session import get_db
from app.models.chat import Conversation, Message
from app.models.user import User
from app.schemas.chat import ChatIn, ChatOut, ConversationOut, MessageOut, RenameIn
from app.services.assistant_orchestrator import get_reply
from app.services.notes import handle_note
from app.services.reminders import handle_reminder

router = APIRouter(prefix="/api", tags=["chat"])


def own_conversation(db: Session, conversation_id: int, user: User) -> Conversation:
    conversation = db.get(Conversation, conversation_id)
    if not conversation or conversation.user_id != user.id:
        raise HTTPException(404, "Conversation not found")
    return conversation


def messages_of(db: Session, conversation_id: int) -> list[Message]:
    query = select(Message).where(Message.conversation_id == conversation_id).order_by(Message.id)
    return list(db.scalars(query))


@router.post("/chat", response_model=ChatOut)
def chat(data: ChatIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if data.conversation_id is None:
        conversation = Conversation(user_id=user.id, title=data.message[:80])
        db.add(conversation)
        db.flush()
    else:
        conversation = own_conversation(db, data.conversation_id, user)

    history = [{"role": m.role, "content": m.content} for m in messages_of(db, conversation.id)[-10:]]
    history.append({"role": "user", "content": data.message})
    reply, source, action = (
        handle_note(db, user.id, data.message)
        or handle_reminder(db, user.id, data.message)
        or get_reply(history)
    )

    db.add(Message(conversation_id=conversation.id, role="user", content=data.message))
    db.add(Message(conversation_id=conversation.id, role="assistant", content=reply, source=source))
    db.commit()
    return ChatOut(conversation_id=conversation.id, reply=reply, source=source, action=action)


@router.get("/conversations", response_model=list[ConversationOut])
def list_conversations(user: User = Depends(current_user), db: Session = Depends(get_db)):
    query = select(Conversation).where(Conversation.user_id == user.id).order_by(Conversation.id.desc())
    return list(db.scalars(query))


@router.get("/conversations/{conversation_id}/messages", response_model=list[MessageOut])
def list_messages(conversation_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    own_conversation(db, conversation_id, user)
    return messages_of(db, conversation_id)


@router.patch("/conversations/{conversation_id}", response_model=ConversationOut)
def rename_conversation(
    conversation_id: int, data: RenameIn, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    conversation = own_conversation(db, conversation_id, user)
    conversation.title = data.title
    db.commit()
    return conversation


@router.delete("/conversations/{conversation_id}", status_code=204)
def delete_conversation(conversation_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    conversation = own_conversation(db, conversation_id, user)
    db.execute(delete(Message).where(Message.conversation_id == conversation_id))
    db.delete(conversation)
    db.commit()