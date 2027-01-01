# """Runs on the user's own PC and opens apps for the ALICE web page."""
# import os
# from pathlib import Path

# import uvicorn
# from fastapi import FastAPI, HTTPException, Request
# from fastapi.middleware.cors import CORSMiddleware
# from fastapi.middleware.trustedhost import TrustedHostMiddleware
# from pydantic import BaseModel, Field

# ORIGINS = ["http://localhost:5173"]
# if extra := os.getenv("ALICE_ORIGIN"):
#     ORIGINS.append(extra.rstrip("/"))

# APPS = {
#     "notepad": "notepad.exe",
#     "calculator": "calc.exe",
#     "camera": "microsoft.windows.camera:",
#     "calendar": "outlookcal:",
# }
# BLOCKED = ("powershell", "command prompt", "terminal", "registry", "uninstall")
# START_MENUS = [
#     Path(os.getenv(name, "")) / "Microsoft/Windows/Start Menu/Programs"
#     for name in ("PROGRAMDATA", "APPDATA")
# ]

# app = FastAPI()
# app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_methods=["POST"], allow_headers=["Content-Type"])
# app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost"])


# class OpenIn(BaseModel):
#     app: str = Field(min_length=1, max_length=40)


# def find_target(name: str) -> str | None:
#     if name in APPS:
#         return APPS[name]
#     if any(word in name for word in BLOCKED):
#         return None
#     shortcuts = {p.stem.lower(): str(p) for menu in START_MENUS for p in menu.rglob("*.lnk")}
#     matches = [n for n in shortcuts if n == name] or [n for n in shortcuts if name in n.split()]
#     matches = [n for n in matches if not any(word in n for word in BLOCKED)]
#     return shortcuts[min(matches, key=len)] if matches else None


# @app.post("/open")
# def open_app(data: OpenIn, request: Request):
#     if request.headers.get("origin") not in ORIGINS:
#         raise HTTPException(403, "This website is not allowed")
#     target = find_target(data.app.lower().strip())
#     if not target:
#         raise HTTPException(404, f"I couldn't find an app called {data.app}")
#     try:
#         os.startfile(target)
#     except OSError:
#         raise HTTPException(500, f"Windows could not open {data.app}")
#     return {"opened": data.app}


# if __name__ == "__main__":
#     uvicorn.run(app, host="127.0.0.1", port=8765)


"""Runs on the user's own PC and opens apps for the ALICE web page."""
import os
from pathlib import Path

import uvicorn
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from pydantic import BaseModel, Field

ORIGINS = ["http://localhost:5173"]
if extra := os.getenv("ALICE_ORIGIN"):
    ORIGINS.append(extra.rstrip("/"))

APPS = {
    "notepad": "notepad.exe",
    "calculator": "calc.exe",
    "camera": "microsoft.windows.camera:",
    "calendar": "outlookcal:",
    "paint": "mspaint.exe",
    "file explorer": "explorer.exe",
    "settings": "ms-settings:",
    "clock": "ms-clock:",
    "snipping tool": "SnippingTool.exe",
}
BLOCKED = ("powershell", "command prompt", "terminal", "registry", "uninstall")
START_MENUS = [
    Path(os.getenv(name, "")) / "Microsoft/Windows/Start Menu/Programs"
    for name in ("PROGRAMDATA", "APPDATA")
]

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_methods=["POST"], allow_headers=["Content-Type"])
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost"])


class OpenIn(BaseModel):
    app: str = Field(min_length=1, max_length=40)


def find_target(name: str) -> str | None:
    if name in APPS:
        return APPS[name]
    if any(word in name for word in BLOCKED):
        return None
    shortcuts = {p.stem.lower(): str(p) for menu in START_MENUS for p in menu.rglob("*.lnk")}
    matches = [n for n in shortcuts if n == name] or [n for n in shortcuts if name in n.split()]
    matches = [n for n in matches if not any(word in n for word in BLOCKED)]
    return shortcuts[min(matches, key=len)] if matches else None


@app.post("/open")
def open_app(data: OpenIn, request: Request):
    if request.headers.get("origin") not in ORIGINS:
        raise HTTPException(403, "This website is not allowed")
    target = find_target(data.app.lower().strip())
    if not target:
        raise HTTPException(404, f"I couldn't find an app called {data.app}")
    try:
        os.startfile(target)
    except OSError:
        raise HTTPException(500, f"Windows could not open {data.app}")
    return {"opened": data.app}


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8765)