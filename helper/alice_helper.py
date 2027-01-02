

"""Runs on the user's own PC and opens apps for the ALICE web page."""
import ctypes
import logging
import os
import socket
import sys
import threading
import webbrowser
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


LOG_FILE = Path(os.getenv("LOCALAPPDATA", str(Path.home()))) / "ALICE" / "helper.log"


def draw_icon():
    """The ALICE logo: an orange speech bubble with voice bars."""
    from PIL import Image, ImageDraw

    image = Image.new("RGBA", (256, 256))
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((10, 22, 246, 214), radius=54, fill="#f97316")
    draw.polygon([(58, 200), (58, 252), (120, 210)], fill="#f97316")
    for x, half in ((72, 20), (110, 46), (148, 32), (186, 20)):
        draw.rounded_rectangle((x - 11, 118 - half, x + 11, 118 + half), radius=11, fill="#1c1917")
    return image


def message_box(text: str):
    ctypes.windll.user32.MessageBoxW(None, text, "ALICE Helper", 0x40)


def main():
    import pystray

    LOG_FILE.parent.mkdir(parents=True, exist_ok=True)
    logging.basicConfig(filename=LOG_FILE, level=logging.WARNING, format="%(asctime)s %(levelname)s %(message)s")

    connection = socket.socket()
    try:
        connection.bind(("127.0.0.1", 8765))
    except OSError:
        message_box("ALICE Helper is already running. Look for its icon near the clock.")
        return

    # log_config=None: without a terminal, uvicorn's default logging would crash
    server = uvicorn.Server(uvicorn.Config(app, log_config=None))
    thread = threading.Thread(target=server.run, kwargs={"sockets": [connection]}, daemon=True)

    def open_alice():
        webbrowser.open(DEPLOYED_ORIGIN or "http://localhost:5173")

    def quit_helper(icon):
        server.should_exit = True
        icon.stop()

    def start(icon):
        icon.visible = True
        thread.start()
        icon.notify("ALICE Helper is running.", "ALICE")

    menu = pystray.Menu(
        pystray.MenuItem("Open ALICE", open_alice, default=True),
        pystray.MenuItem("Quit", quit_helper),
    )
    pystray.Icon("alice", draw_icon(), "ALICE Helper", menu).run(setup=start)
    thread.join(timeout=5)


if __name__ == "__main__":
    if "--make-icon" in sys.argv:
        Path("build").mkdir(exist_ok=True)
        draw_icon().save("build/alice.ico")
    else:
        try:
            main()
        except Exception:
            logging.exception("ALICE Helper stopped")
            message_box(f"ALICE Helper could not start. Details are in {LOG_FILE}")