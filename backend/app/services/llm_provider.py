import logging

import httpx

from app.core.config import LLM_MODELS, OPENROUTER_API_KEY

logger = logging.getLogger("uvicorn.error")

SYSTEM_PROMPT = (
    "You are ALICE (Automatic Listening and Interactive Chatting Engine), a helpful assistant. "
    "Answer briefly in plain text, because replies may be read aloud. "
    "You cannot perform actions on the computer, so never claim that you did."
)


def ask_llm(history: list[dict]) -> str | None:
    if not OPENROUTER_API_KEY:
        return None
    messages = [{"role": "system", "content": SYSTEM_PROMPT}, *history]
    for model in LLM_MODELS:
        try:
            response = httpx.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers={"Authorization": f"Bearer {OPENROUTER_API_KEY}"},
                json={"model": model, "messages": messages, "max_tokens": 1000},
                timeout=20,
            )
            response.raise_for_status()
            text = response.json()["choices"][0]["message"]["content"]
            if text and text.strip():
                return text.strip()
            logger.warning("LLM %s returned an empty reply", model)
        except (httpx.HTTPError, KeyError, IndexError, TypeError, ValueError) as error:
            logger.warning("LLM %s failed: %s", model, error)
    return None