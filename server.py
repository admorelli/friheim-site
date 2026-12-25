#!/usr/bin/env python3
"""Friheim site server: static Astro output + /api reverse proxy.

Production has no Node here: Astro builds to plain HTML/CSS/JS at
image build time, this stdlib server only serves files and proxies
/api/* to the intermediate API container. It holds no database
credentials and cannot reach the database network.
"""
import base64
import hashlib
import http.client
import re
import mimetypes
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, unquote

ROOT = Path(os.environ.get("FRIHEIM_SITE_ROOT", "/srv/friheim-site")).resolve()
API = urlparse(os.environ.get("FRIHEIM_API_UPSTREAM", "http://api:8081"))
# One site, three realms (Allan, 2026-12-25): /api/<realm>/* proxies to
# that realm's API; legacy /api/* stays Pure (status/news islands).
# Pure is the global account API (login/logout/me only there, one
# friheim_panel cookie); Swift/Storm serve status/news only.
# FRIHEIM_API_UPSTREAMS="pure=http://api-pure:8081,swift=...,storm=..."
UPSTREAMS = {"pure": API}
for _pair in os.environ.get("FRIHEIM_API_UPSTREAMS", "").split(","):
    if "=" in _pair:
        _k, _v = _pair.split("=", 1)
        UPSTREAMS[_k.strip()] = urlparse(_v.strip())
PORT = int(os.environ.get("FRIHEIM_SITE_PORT", "8080"))

def _inline_script_hashes():
    """SHA-256 hashes of Astro's inline scripts in the built site,
    so the CSP can allow exactly those and nothing else (no
    'unsafe-inline'). Computed once at startup from our own files."""
    hashes = set()
    for page in ROOT.rglob("*.html"):
        try:
            text = page.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        for match in re.finditer(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>",
                                 text, re.DOTALL):
            digest = hashlib.sha256(match.group(1).encode()).digest()
            hashes.add("'sha256-" + base64.b64encode(digest).decode() + "'")
    return " ".join(sorted(hashes))


SECURITY = {
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "no-referrer",
    "content-security-policy": (
        "default-src 'self'; img-src 'self' data:; "
        "style-src 'self' 'unsafe-inline'; script-src 'self' "
        + _inline_script_hashes()
        + "; connect-src 'self'; base-uri 'self'; form-action 'self'"
    ),
}


class Handler(BaseHTTPRequestHandler):
    server_version = "friheim-site"

    def log_message(self, fmt, *args):  # path only, no headers/secrets
        print(f"{self.command} {self.path.split('?')[0]}", flush=True)

    def _headers(self, code, content_type, length, cache="public, max-age=300", extra=()):
        self.send_response(code)
        self.send_header("content-type", content_type)
        self.send_header("content-length", str(length))
        self.send_header("cache-control", cache)
        for k, v in SECURITY.items():
            self.send_header(k, v)
        for k, v in extra:
            self.send_header(k, v)
        self.end_headers()

    def _proxy_api(self):
        # Resolve the realm prefix. There is one global account and
        # one session cookie (friheim_panel, set by the Pure API):
        # the cookie name is never rewritten per realm.
        parsed = urlparse(self.path)
        parts = parsed.path.split("/", 3)  # ['', 'api', realm?, rest?]
        realm = parts[2] if len(parts) > 2 and parts[2] in UPSTREAMS else "pure"
        upstream = UPSTREAMS[realm]
        if len(parts) > 2 and parts[2] in UPSTREAMS:
            rest = parts[3] if len(parts) > 3 else ""
            forward = "/api/" + rest
            if parsed.query:
                forward += "?" + parsed.query
        else:
            forward = self.path
        # Accounts exist only on Pure: never proxy auth/me to the
        # Swift/Storm APIs, so no per-server sign-in can exist (or
        # overwrite the single global session cookie) via this site.
        rest_path = (parts[3] if len(parts) > 3 else "") if realm != "pure" else ""
        if realm != "pure" and (rest_path == "me" or rest_path.startswith(("me/", "auth/"))):
            body = b'{"error":"not_found","message":"Endpoint does not exist."}'
            self._headers(404, "application/json", len(body), "no-store")
            self.wfile.write(body)
            return
        length = int(self.headers.get("content-length") or 0)
        if length > 16 * 1024:
            body = b'{"error":"too_large","message":"Request too large."}'
            self._headers(413, "application/json", len(body), "no-store")
            self.wfile.write(body)
            return
        payload = self.rfile.read(length) if length else None
        headers = {
            k: v
            for k, v in self.headers.items()
            if k.lower() in ("content-type", "accept", "cf-connecting-ip", "x-friheim-panel", "user-agent")
        }
        # Forward only the single global session cookie, and only to
        # Pure: stale per-realm cookies from the old model are dropped
        # here, and Swift/Storm (status/news) never see the session.
        if realm == "pure":
            match = re.search(r"(?:^|;\s*)(friheim_panel=[^;]*)",
                              self.headers.get("cookie") or "")
            if match:
                headers["cookie"] = match.group(1)
        headers["x-forwarded-for"] = self.client_address[0]
        conn = http.client.HTTPConnection(upstream.hostname, upstream.port or 80, timeout=5)
        try:
            conn.request(self.command, forward, body=payload, headers=headers)
            resp = conn.getresponse()
            body = resp.read()
            # The single panel session cookie must reach the browser
            # unchanged (httpOnly, set by the Pure API; the site never
            # reads it). Set-Cookie from Swift/Storm is dropped so a
            # status/news upstream can never replace the session.
            cookies = ([("set-cookie", v)
                        for v in resp.headers.get_all("set-cookie") or []]
                       if realm == "pure" else [])
            self._headers(
                resp.status,
                resp.getheader("content-type") or "application/json",
                len(body),
                "no-store",
                extra=cookies,
            )
            self.wfile.write(body)
        except OSError:
            body = (
                b'{"error":"api_unavailable","message":'
                b'"Status API unavailable right now."}'
            )
            self._headers(502, "application/json", len(body), "no-store")
            self.wfile.write(body)
        finally:
            conn.close()

    def _static(self):
        path = unquote(urlparse(self.path).path)
        if path.endswith("/"):
            path += "index.html"
        target = (ROOT / path.lstrip("/")).resolve()
        if ROOT not in target.parents and target != ROOT:
            target = ROOT / "index.html"
        if not target.is_file():
            # SPA-style fallback is wrong for a multi-page site: 404 page
            # is the home page with a 404 status, honest and simple.
            body = (ROOT / "index.html").read_bytes()
            self._headers(404, "text/html; charset=utf-8", len(body), "no-store")
            if self.command != "HEAD":
                self.wfile.write(body)
            return
        body = target.read_bytes()
        ctype = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype == "application/javascript":
            ctype += "; charset=utf-8"
        cache = (
            "public, max-age=31536000, immutable"
            if "/_astro/" in path
            else "public, max-age=300"
        )
        self._headers(200, ctype, len(body), cache)
        if self.command != "HEAD":
            self.wfile.write(body)

    def do_GET(self):
        self._proxy_api() if self.path.startswith("/api/") else self._static()

    def do_POST(self):
        if self.path.startswith("/api/"):
            self._proxy_api()
        else:
            self._headers(405, "text/plain; charset=utf-8", 0, "no-store")

    def do_HEAD(self):
        self._static()


if __name__ == "__main__":
    print(f"friheim-site: listening on 0.0.0.0:{PORT}, upstreams=" + ",".join(f"{k}={v.geturl()}" for k, v in sorted(UPSTREAMS.items())), flush=True)
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
