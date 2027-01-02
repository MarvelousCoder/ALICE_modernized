"""Runs on the user's own PC and opens apps for the ALICE web page."""
import os
from datetime import datetime
from pathlib import Path

import uvicorn
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from pydantic import BaseModel, Field

DEPLOYED_ORIGIN = "https://alicemodernized.vercel.app/"  # set to the live website address before the final build
ORIGINS = ["http://localhost:5173"]
if DEPLOYED_ORIGIN:
    ORIGINS.append(DEPLOYED_ORIGIN.rstrip("/"))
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
CAPTURES = Path.home() / "Pictures" / "ALICE" / "Captures"

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])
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


@app.get("/health")
def health():
    return {"status": "ok"}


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


@app.post("/capture")
async def save_capture(request: Request):
    if request.headers.get("origin") not in ORIGINS:
        raise HTTPException(403, "This website is not allowed")
    photo = await request.body()
    if not photo.startswith(b"\xff\xd8") or len(photo) > 8_000_000:
        raise HTTPException(400, "That is not a valid photo")
    CAPTURES.mkdir(parents=True, exist_ok=True)
    path = CAPTURES / f"alice-{datetime.now():%Y%m%d-%H%M%S-%f}.jpg"
    path.write_bytes(photo)
    return {"saved": str(path)}


if __name__ == "__main__":
    print("ALICE Helper is running. Keep this window open; close it to stop.")
    uvicorn.run(app, host="127.0.0.1", port=8765)