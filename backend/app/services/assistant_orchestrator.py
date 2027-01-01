from app.services.knowledge_fallback import find_answer
from app.services.llm_provider import ask_llm
from app.services.tools import use_tool


def get_reply(history: list[dict]) -> tuple[str, str, str | None]:
    """Return (reply, source, app). Exact tools first, then the LLM, then local knowledge."""
    message = history[-1]["content"]
    if result := use_tool(message):
        return result
    if reply := ask_llm(history):
        return reply, "llm", None
    if reply := find_answer(message):
        return reply, "local", None
    return "I can't reach the AI service and have no saved answer. Please try again.", "error", None