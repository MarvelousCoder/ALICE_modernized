from typing import Annotated

from pydantic import BaseModel, Field, EmailStr, Field, StringConstraints


class Credentials(BaseModel):
    username: str = Field(min_length=3, max_length=30, pattern=r"^[A-Za-z0-9_]+$")
    password: str = Field(min_length=8, max_length=128)


class RegisterIn(Credentials):
    full_name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=80)]
    email: EmailStr

class UserOut(BaseModel):
    id: int
    full_name: str
    username: str
    email: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"