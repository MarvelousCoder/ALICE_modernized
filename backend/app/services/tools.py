import ast
import operator
import re
from datetime import datetime, timedelta, timezone

from app.services.knowledge_fallback import find_answer

IST = timezone(timedelta(hours=5, minutes=30))
OPERATORS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv}
WORDS = {"% of": "/100*", "percent of": "/100*", "multiplied by": "*", "divided by": "/",
         "times": "*", "plus": "+", "minus": "-", "x": "*", "×": "*", "÷": "/"}


def evaluate(node):
    if isinstance(node, ast.Constant) and type(node.value) in (int, float):
        return node.value
    if isinstance(node, ast.BinOp) and type(node.op) in OPERATORS:
        return OPERATORS[type(node.op)](evaluate(node.left), evaluate(node.right))
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
        return -evaluate(node.operand)
    raise ValueError("unsupported")


def calculate(text: str) -> str | None:
    expression = re.sub(r"^(what is|what's|calculate)\s+", "", text).replace(",", "")
    for word, symbol in WORDS.items():
        expression = expression.replace(word, symbol)
    if len(expression) > 100 or not re.fullmatch(r"[\d\s.+\-*/()]+", expression):
        return None
    if not re.search(r"\d\s*\)?\s*[+\-*/]", expression):
        return None
    try:
        return f"The answer is {evaluate(ast.parse(expression.strip(), mode='eval').body):.10g}."
    except ZeroDivisionError:
        return "I can't divide by zero."
    except (SyntaxError, ValueError, OverflowError):
        return None


def use_tool(message: str) -> tuple[str, str, str | None] | None:
    """Return (reply, source, app to open), or None if no tool applies."""
    text = message.lower().strip().rstrip("?.! ")

    if re.search(r"\bwho (made|created|built|developed) (you|alice)\b", text):
        if reply := find_answer("who made you"):
            return reply, "local", None

    if match := re.fullmatch(r"(?:please |can you )?(?:open|launch) (?:the |my )?(.+?)(?: app)?(?: please)?", text):
        app = match[1]
        if len(app) <= 40 and len(app.split()) <= 4:
            return f"Press Open to launch {app}.", "action", app

    now = datetime.now(IST)
    if re.fullmatch(r"(what is |what's )?(the )?(current )?time( now)?|what time is it( now)?", text):
        return f"It is {now:%I:%M %p} IST.", "tool", None
    if re.fullmatch(r"(what is |what's )?(the |today's )?(current )?date( today)?|what day is it( today)?", text):
        return f"Today is {now:%A, %d %B %Y}.", "tool", None

    if reply := calculate(text):
        return reply, "tool", None
    return None