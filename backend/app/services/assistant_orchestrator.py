from app.services.knowledge_fallback import find_answer
from app.services.llm_provider import ask_llm


def get_reply(history: list[dict]) -> tuple[str, str]:
    """Return (reply, source). The LLM comes first, local knowledge second."""
    if reply := ask_llm(history):
        return reply, "llm"
    if reply := find_answer(history[-1]["content"]):
        return reply, "local"
    return "I can't reach the AI service and have no saved answer. Please try again.", "error"