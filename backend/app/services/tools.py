import ast
import operator
import re
from datetime import datetime, timedelta, timezone
from urllib.parse import quote_plus

from app.services.knowledge_fallback import find_answer

IST = timezone(timedelta(hours=5, minutes=30))
OPERATORS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv}
WORDS = {"% of": "/100*", "percent of": "/100*", "multiplied by": "*", "divided by": "/",
         "times": "*", "plus": "+", "minus": "-", "x": "*", "×": "*", "÷": "/"}

SITES = {"youtube": "https://www.youtube.com", "gmail": "https://mail.google.com",
         "github": "https://github.com", "google": "https://www.google.com",
         "maps": "https://www.google.com/maps", "google maps": "https://www.google.com/maps"}
SEARCHES = {"google": ("Google", "https://www.google.com/search?q="),
            "youtube": ("YouTube", "https://www.youtube.com/results?search_query="),
            "maps": ("Maps", "https://www.google.com/maps/search/?api=1&query=")}
ALIASES = {"calc": "calculator", "files": "file explorer", "explorer": "file explorer",
           "windows settings": "settings", "snip": "snipping tool", "alarms": "clock",
           "vs code": "visual studio code", "vscode": "visual studio code"}


def web_action(command: str) -> tuple[str, str, str] | None:
    site = query = None
    if m := re.fullmatch(r"(?:search )(google maps|google|youtube|maps) for (.+)", command):
        site, query = m[1], m[2]
    elif m := re.fullmatch(r"search (?:for )?(.+) on (google maps|google|youtube|maps)", command):
        query, site = m[1], m[2]
    elif m := re.fullmatch(r"play (.+) on youtube", command):
        site, query = "youtube", m[1]
    elif m := re.fullmatch(r"(?:show|find) (?:me )?(.+) (?:on|in) (?:google )?maps", command):
        site, query = "maps", m[1]
    if not query:
        return None
    name, url = SEARCHES[site.removeprefix("google ")]
    return f"Press Open to see {name} results for {query}.", "action", url + quote_plus(query)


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

    command = re.sub(r"^(?:(?:please|can you) )+", "", text).removesuffix(" please")
    command = command.replace("you tube", "youtube")
    if re.fullmatch(r"(?:take|click|capture) (?:a |an |my )?(?:ss|s s|photo|picture|pic|selfie|snapshot)", command):
        return "Opening the camera. Get ready.", "action", "capture"

    if result := web_action(command):
        return result

    if match := re.fullmatch(r"(?:open|launch) (?:the |my )?(.+?)(?: app)?", command):
        app = ALIASES.get(match[1], match[1])
        if app in SITES:
            return f"Press Open to visit {app}.", "action", SITES[app]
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