#!/usr/bin/env python3
"""Local preview. Serves the site and stubs the lead endpoint.

    python3 scripts/dev_server.py

Then open http://127.0.0.1:4173/
"""

import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LEADS = Path("/tmp/mfm-leads.jsonl")


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length else b"{}"
        try:
            data = json.loads(raw.decode() or "{}")
        except json.JSONDecodeError:
            self._json(400, {"ok": False, "error": "Please complete the form."})
            return
        path = self.path.split("?", 1)[0]
        if path == "/api/lead":
            self._lead(data)
            return
        if path == "/api/unsubscribe":
            self._json(200, {"ok": True})
            return
        self._json(404, {"ok": False, "error": "Not found."})

    def _lead(self, data):
        if data.get("website"):
            self._json(200, {"ok": True, "redirect": "/class-ready"})
            return
        kind = data.get("form")
        if kind not in ("class-optin", "book-reader", "calculator"):
            self._json(400, {"ok": False, "error": "Unknown form."})
            return
        if not str(data.get("first_name") or "").strip():
            self._json(400, {"ok": False, "error": "Please enter your first name."})
            return
        if kind != "calculator" and not str(data.get("last_name") or "").strip():
            self._json(400, {"ok": False, "error": "Please enter your last name."})
            return
        email = str(data.get("email") or "").strip()
        if "@" not in email or "." not in email.split("@")[-1]:
            self._json(400, {"ok": False, "error": "Please enter a valid email."})
            return
        if kind != "calculator" and not data.get("consent"):
            self._json(400, {"ok": False, "error": "Please check the box to agree to emails."})
            return
        with LEADS.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps({k: v for k, v in data.items() if k != "website"}) + "\n")
        redirect = "/calculator?ready=1" if kind == "calculator" else "/class-ready"
        self._json(200, {"ok": True, "redirect": redirect})

    def _json(self, code, obj):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_error(self, code, message=None, explain=None):
        if code == 404:
            page = (ROOT / "404.html").read_bytes()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(page)))
            self.end_headers()
            self.wfile.write(page)
            return
        super().send_error(code, message, explain)


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 4173), Handler)
    print("http://127.0.0.1:4173/")
    server.serve_forever()


if __name__ == "__main__":
    main()
