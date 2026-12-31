import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import create_token, password_hash, read_token
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import Credentials, TokenOut, UserOut, RegisterIn

router = APIRouter(prefix="/api/auth", tags=["auth"])
bearer = HTTPBearer()


@router.post("/register", response_model=UserOut, status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    user = User(
        full_name=data.full_name,
        email=data.email.lower(),
        username=data.username.lower(),
        password_hash=password_hash.hash(data.password),
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        raise HTTPException(409, "Username or email already taken")
    return user


@router.post("/login", response_model=TokenOut)
def login(data: Credentials, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.username == data.username.lower()))
    if not user or not password_hash.verify(data.password, user.password_hash):
        raise HTTPException(401, "Wrong username or password")
    return TokenOut(access_token=create_token(user.id))


def current_user(
    auth: HTTPAuthorizationCredentials = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    try:
        user = db.get(User, read_token(auth.credentials))
    except jwt.InvalidTokenError:
        user = None
    if not user:
        raise HTTPException(401, "Please log in again")
    return user


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return user