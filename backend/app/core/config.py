import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import URL

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

if hosted := os.getenv("DATABASE_URL"):
    DATABASE_URL = hosted.replace("postgresql://", "postgresql+psycopg://", 1)

else:
    DATABASE_URL = URL.create(
        "postgresql+psycopg",
        username=os.getenv("DB_USER", "postgres"),
        password=os.environ["DB_PASSWORD"],
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "5432")),
        database=os.getenv("DB_NAME", "alice"),
    )
SECRET_KEY = os.environ["SECRET_KEY"]
TOKEN_MINUTES = 60 * 8
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
LLM_MODELS = os.getenv("LLM_MODELS", "z-ai/glm-5.3:free,google/gemma-4-31b-it:free,openrouter/free").split(",")