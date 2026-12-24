"""GiftLedger coach endpoint (Vercel Python serverless function).

POST /api/coach with {"kind": ..., "gift": {...}, "note": ...}
returns {"message", "tips", "source": "live" | "demo", "deadline",
"daysLeft", "urgency"}. GET /api/coach returns a health payload.

Live answers come from Google Gemini (gemini-3.5-flash-lite) called
server side only, with the key in the GEMINI_API_KEY environment
variable. Without a key, or if the call fails, the endpoint answers
with the labelled demo coach (source "demo"). The key never reaches
app code or the repo.
"""
import json
import os
import sys
import urllib.request
from http.server import BaseHTTPRequestHandler

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _giftlogic import TIPS, assess, demo_message, normalize  # noqa: E402

GEMINI_MODEL = "gemini-3.5-flash-lite"
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"


def live_message(data, report):
    """Call Gemini server side. Returns None on any failure."""
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key:
        return None
    gift = data["gift"]
    prompt = (
        "Write one warm, polite %s draft for a gift tracker app. Gift: %s from %s, "
        "person: %s, price $%s, receipt: %s, return deadline %s (%s days left, %s). "
        "User note: %s. Plain words, no placeholders, under 140 words. "
        "Never promise store policy outcomes."
        % (
            data["kind"], gift["item"], gift["store"], gift["person"],
            int(round(gift["price"])), "yes" if gift["hasReceipt"] else "no",
            report["deadline"], report["daysLeft"], report["urgency"],
            data["note"] or "none",
        )
    )
    body = json.dumps({
        "model": GEMINI_MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.6,
    }).encode("utf-8")
    request = urllib.request.Request(
        GEMINI_URL, data=body, method="POST",
        headers={"Content-Type": "application/json", "Authorization": "Bearer " + key},
    )
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            payload = json.loads(response.read().decode("utf-8"))
        text = payload["choices"][0]["message"]["content"].strip()
        return text or None
    except Exception:
        return None


def coach_response(payload):
    data = normalize(payload)
    report = assess(data["gift"])
    live = live_message(data, report)
    return {
        "message": live if live else demo_message(data),
        "tips": TIPS,
        "source": "live" if live else "demo",
        "deadline": report["deadline"],
        "daysLeft": report["daysLeft"],
        "urgency": report["urgency"],
    }


class handler(BaseHTTPRequestHandler):
    def _send(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        self._send(200, {"ok": True, "app": "GiftLedger", "endpoint": "coach"})

    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length") or 0)
            raw = self.rfile.read(min(length, 65536)) if length > 0 else b"{}"
            payload = json.loads(raw.decode("utf-8") or "{}")
        except Exception:
            payload = {}
        self._send(200, coach_response(payload))

    def log_message(self, *args):
        pass
