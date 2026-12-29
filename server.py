#!/usr/bin/env python3
"""
FuelLog India — Lightweight local Wi-Fi server with:
1. Shared JSON persistence (data.json) across all devices on Wi-Fi
2. Handwritten register page scanning via Gemini Vision API (no pip packages required)

Usage:
    python3 server.py
    # Optional: set GEMINI_API_KEY in environment before running,
    # or enter it in the app's Settings dialog.
"""
import base64
import json
import os
import sys
import threading
import time
import urllib.error
import urllib.request
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

# Support both normal Python execution and PyInstaller .exe bundle
if getattr(sys, "frozen", False):
    BASE_DIR = Path(sys._MEIPASS)
    APP_DIR = Path(sys.executable).resolve().parent
else:
    BASE_DIR = Path(__file__).resolve().parent
    APP_DIR = BASE_DIR

DATA_FILE = APP_DIR / "data.json"
HOST = "0.0.0.0"
PORT = int(os.environ.get("PORT", "8000"))

VEHICLE_NO_MAP = {
    "6342": "CG06HD6342",
    "0714": "CG07CB0714",
    "0906": "CG09B0906",
    "9729": "CG07C9729",
    "1816": "CG06HA1816",
    "2621": "CG06HA2621",
    "1933": "CG06GY1933",
    "5039": "CG06HA5039",
    "8246": "CG04JC8246",
    "0129": "CG04JE0129",
    "2856": "CG08L2856",
    "0127": "CG04JE0127",
    "0681": "CG08L0681",
    "2657": "CG08B2657",
    "9665": "CG04HT9665",
    "9707": "CG04JC9707",
}

REGISTER_PROMPT = """You are reading a handwritten Indian diesel/petrol logbook page (often a Classmate notebook).
Understand the exact column structure and shorthand:
- Top header often contains the petrol pump name in Hindi/English (e.g. "नमन PP" -> "Naman PP").
- Columns left-to-right are usually:
  1. Amt (Amount in INR; often has a trailing slash or closing parenthesis like "14900)" or "13215/" — ignore those marks and extract the number only)
  2. GNO (Gadi No. / Vehicle No. like "6342", "2621", "5508", "5310 (8)", "JB/9728", "NL/3547", "NS-5", "Picup", "0714", "0681", "7537").
     KNOWN FULL VEHICLE NUMBER MAPPINGS (expand when the exact 4-digit shorthand appears):
     - 6342 -> CG06HD6342
     - 0714 -> CG07CB0714
     - 0906 -> CG09B0906
     - 9729 -> CG07C9729
     - 1816 -> CG06HA1816
     - 2621 -> CG06HA2621
     - 1933 -> CG06GY1933
     - 5039 -> CG06HA5039
     - 8246 -> CG04JC8246
     - 0129 -> CG04JE0129
     - 2856 -> CG08L2856
     - 0127 -> CG04JE0127
     - 0681 -> CG08L0681
     - 2657 -> CG08B2657
     - 9665 -> CG04HT9665
     - 9707 -> CG04JC9707
     IMPORTANT RULE: If "Petrol", "Petl", "Diesel", "Dsl", "Box", or "Can" is written in the GNO column, this entry is FUEL IN BOX (category: "box"), NOT a vehicle fill.
  3. Ltr (Litres; sometimes the writer uses "=" instead of "." as the decimal point, e.g. "171=81" means 171.81, "112=28" means 112.28, "183=47" means 183.47).
  4. Date (DD/MM/YY or DD/MM; ditto marks like "—||—", "''", "||-", or "-||-" mean COPY the date from the row above).
  5. KM (Odometer reading in km; if Hindi/text like "मील बदला" (meter changed) or "इकालू" appears here, set odometer to null and put that text in notes).
  6. Avg (Hand-written mileage km/L if present; otherwise null).

CRITICAL RULES:
- SKIP carry-forward/opening balance rows labeled "Bal", "Balce", or "Balance".
- SKIP total / grand-total summary rows (rows where GNO is blank and Amt/Ltr are large column sums, e.g. at the bottom of a page).
- Default fuelType to "Diesel" unless "Petrol"/"Petl"/"MS" is written or implied (e.g. rounded ₹1000 / 10L petrol box).
- Convert dates to ISO format YYYY-MM-DD (assume 20xx for 2-digit years like 26 -> 2026; if year is omitted use the year from surrounding rows or 2026).
- Preserve any Hindi/English notes (like "मील बदला", "इकालू", "बंद था", circled wheel count like "(8)").

Return ONLY valid JSON with this exact shape:
{
  "station": "string (e.g. Naman PP, or empty string)",
  "rows": [
    {
      "date": "YYYY-MM-DD",
      "category": "vehicle" | "box",
      "fuelType": "Diesel" | "Petrol",
      "vehicleNo": "string (empty if box)",
      "boxLabel": "string (e.g. Petrol Box, empty if vehicle)",
      "boxCount": 1,
      "amount": 14900.0,
      "litres": 146.44,
      "odometer": 562031,
      "writtenAvg": 4.2,
      "notes": "string"
    }
  ]
}"""


def load_data():
    if DATA_FILE.exists():
        try:
            data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
            if not isinstance(data, dict):
                return {"entries": [], "payments": []}
            if not isinstance(data.get("entries"), list):
                data["entries"] = []
            if not isinstance(data.get("payments"), list):
                data["payments"] = []
            return data
        except Exception:
            pass
    return {"entries": [], "payments": []}


def save_data(payload):
    DATA_FILE.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


def call_gemini_vision(api_key: str, mime_type: str, image_b64: str, model: str = "gemini-3.5-flash-lite"):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    body = {
        "contents": [
            {
                "parts": [
                    {"text": REGISTER_PROMPT},
                    {
                        "inline_data": {
                            "mime_type": mime_type,
                            "data": image_b64,
                        }
                    },
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.1,
            "responseMimeType": "application/json",
            "maxOutputTokens": 8192,
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    last_err = None
    data = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            break
        except urllib.error.HTTPError as e:
            last_err = e
            if e.code in (429, 500, 502, 503, 504) and attempt < 2:
                print(f"[Gemini] HTTP {e.code} on attempt {attempt + 1}; retrying in {2 * (attempt + 1)}s...")
                time.sleep(2 * (attempt + 1))
                continue
            raise
    if data is None and last_err is not None:
        raise last_err

    candidates = data.get("candidates") or []
    if not candidates:
        block = data.get("promptFeedback") or {}
        raise RuntimeError(f"Gemini returned no candidates. Feedback: {block}")

    cand = candidates[0]
    finish_reason = cand.get("finishReason", "UNKNOWN")
    parts = cand.get("content", {}).get("parts") or []

    # Concatenate all non-thought text parts (gemini-2.5 models may include thought parts)
    text_chunks = [p.get("text", "") for p in parts if not p.get("thought") and p.get("text")]
    text = "\n".join(text_chunks).strip()
    print(f"[Gemini] model={model} finishReason={finish_reason} parts={len(parts)} textLen={len(text)}")

    if not text:
        raise RuntimeError(f"Gemini returned empty text (finishReason={finish_reason}).")

    # Strip markdown fences if present
    if text.startswith("```"):
        text = text.split("\n", 1)[-1]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        # Fallback: extract first complete JSON object from text
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end > start:
            return json.loads(text[start : end + 1])
        raise RuntimeError(f"Could not parse JSON from Gemini response: {text[:240]}")


class FuelLogHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def end_headers(self):
        # Prevent browsers/phones from caching stale app.js / index.html / styles.css
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        super().end_headers()

    def _send_json(self, code, obj):
        raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        clean_path = self.path.split("?", 1)[0]
        if clean_path == "/api/entries":
            return self._send_json(200, load_data())
        if clean_path == "/api/status":
            return self._send_json(
                200,
                {
                    "ok": True,
                    "sharedStorage": True,
                    "hasEnvKey": bool(os.environ.get("GEMINI_API_KEY")),
                },
            )
        return super().do_GET()

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(length) if length > 0 else b"{}"
        try:
            payload = json.loads(raw_body.decode("utf-8"))
        except Exception:
            return self._send_json(400, {"error": "Invalid JSON body"})

        if self.path == "/api/entries":
            entries = payload.get("entries")
            if not isinstance(entries, list):
                return self._send_json(400, {"error": "entries must be a list"})
            current = load_data()
            payments = payload.get("payments") if isinstance(payload.get("payments"), list) else current.get("payments", [])
            save_data({"entries": entries, "payments": payments})
            return self._send_json(200, {"ok": True, "count": len(entries), "paymentsCount": len(payments)})

        if self.path == "/api/payments":
            payments = payload.get("payments")
            if not isinstance(payments, list):
                return self._send_json(400, {"error": "payments must be a list"})
            current = load_data()
            save_data({"entries": current.get("entries", []), "payments": payments})
            return self._send_json(200, {"ok": True, "count": len(payments)})

        if self.path == "/api/scan-register":
            # Prefer server GEMINI_API_KEY env var so a stale browser key never breaks scanning
            api_key = (os.environ.get("GEMINI_API_KEY") or payload.get("apiKey") or "").strip()
            if not api_key:
                return self._send_json(
                    400,
                    {"error": "Missing Gemini API key. Open AI Settings to add your key or set GEMINI_API_KEY."},
                )
            data_url = payload.get("image") or ""
            if "," not in data_url:
                return self._send_json(400, {"error": "Invalid image data URL."})
            header, b64 = data_url.split(",", 1)
            mime_type = "image/jpeg"
            header_l = header.lower()
            if "image/png" in header_l:
                mime_type = "image/png"
            elif "image/webp" in header_l:
                mime_type = "image/webp"
            elif "image/heic" in header_l:
                mime_type = "image/heic"
            elif "image/heif" in header_l:
                mime_type = "image/heif"
            try:
                raw_bytes = base64.b64decode(b64, validate=True)
                print(f"[Scan] received mime={mime_type} bytes={len(raw_bytes)} source={'env' if os.environ.get('GEMINI_API_KEY') else 'ui'}")
                parsed = call_gemini_vision(api_key, mime_type, b64)
                print(f"[Scan] success rows={len(parsed.get('rows', []))} station={parsed.get('station', '')!r}")
                return self._send_json(200, parsed)
            except urllib.error.HTTPError as e:
                detail = e.read().decode("utf-8", errors="ignore")
                print(f"[Scan] HTTP error {e.code}: {detail[:300]}")
                return self._send_json(e.code, {"error": f"Gemini API error ({e.code}): {detail[:300]}"})
            except Exception as e:
                print(f"[Scan] error: {e}")
                return self._send_json(500, {"error": str(e)})

        return self._send_json(404, {"error": "Unknown API endpoint"})

    def log_message(self, format, *args):
        # Keep terminal output readable
        print(f"[{self.address_string()}] {format % args}")


if __name__ == "__main__":
    print(f"FuelLog India running at http://localhost:{PORT}  (and on your Wi-Fi via http://<your-ip>:{PORT})")
    print(f"Shared database: {DATA_FILE}")
    print(f"GEMINI_API_KEY env var: {'set' if os.environ.get('GEMINI_API_KEY') else 'not set (enter in UI Settings)'}")
    # Auto-open browser when launched as packaged executable or double-clicked
    if getattr(sys, "frozen", False) or os.environ.get("OPEN_BROWSER") == "1":
        threading.Timer(1.0, lambda: webbrowser.open(f"http://localhost:{PORT}")).start()
    ThreadingHTTPServer((HOST, PORT), FuelLogHandler).serve_forever()
