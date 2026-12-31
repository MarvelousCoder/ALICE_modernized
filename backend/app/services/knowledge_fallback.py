import json
import re
from difflib import get_close_matches
from pathlib import Path

KNOWLEDGE_FILE = Path(__file__).resolve().parents[3] / "knowledge_base.json"


def normalize(text: str) -> str:
    return " ".join(re.sub(r"[^\w\s]", " ", text.lower()).split())


def load_answers() -> dict[str, str]:
    entries = json.loads(KNOWLEDGE_FILE.read_text(encoding="utf-8"))["questions"]
    answers = {}
    for entry in entries:
        questions = entry["question"]
        for question in questions if isinstance(questions, list) else [questions]:
            answers.setdefault(normalize(question), entry["answer"])
    return answers


ANSWERS = load_answers()


def find_answer(message: str) -> str | None:
    match = get_close_matches(normalize(message), ANSWERS, n=1, cutoff=0.85)
    return ANSWERS[match[0]] if match else None