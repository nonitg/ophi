"""Staff sign-in: each person has their own login, and their role comes from the account, not from a picker.

A deployment serves one clinic, so signing in never crosses clinics. OPHI_USERS_FILE is JSON:
{"username": {"password": "scrypt$salt$hash", "name": "...", "role": "dentist|coordinator", "licence": "..."}}
Make a hash with `python -m ophi.web.auth`.
"""

from __future__ import annotations

import base64
import getpass
import hashlib
import json
import os
import secrets
from pathlib import Path
from urllib.parse import urlsplit

from fastapi import FastAPI, Request
from fastapi.responses import Response

from ophi.web.present import ACTORS, Actor


def hash_password(password: str, salt: bytes | None = None) -> str:
    salt = salt or os.urandom(16)
    return f"scrypt${salt.hex()}${hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1).hex()}"


def load_users(path: Path) -> dict[str, tuple[str, Actor]]:
    """username -> (password hash, who they are). Raises on a bad file: a broken list must not open the app."""
    users = {}
    for username, u in json.loads(path.read_text()).items():
        if u["role"] not in ACTORS:
            raise ValueError(f"{username}: role must be one of {', '.join(ACTORS)}")
        users[username] = (u["password"], Actor(u["role"], u["name"], u["role"], u.get("licence")))
    if not users:
        raise ValueError(f"{path} lists no users")
    return users


def _signed_in(header: str, users: dict[str, tuple[str, Actor]]) -> Actor | None:
    scheme, _, token = header.partition(" ")
    try:
        username, _, password = base64.b64decode(token).decode().partition(":")
        stored, actor = users[username]
        salt = bytes.fromhex(stored.split("$")[1])
    except (ValueError, KeyError, IndexError):
        return None
    ok = secrets.compare_digest(hash_password(password, salt), stored)
    return actor if ok and scheme.lower() == "basic" else None


def _cross_site(request: Request) -> bool:
    """Browsers resend Basic credentials on their own, so a change must come from our own pages."""
    if request.method in ("GET", "HEAD", "OPTIONS"):
        return False
    origin = request.headers.get("origin")
    if origin:
        return urlsplit(origin).netloc.lower() != request.headers.get("host", "").lower()
    return request.headers.get("sec-fetch-site") == "cross-site"


def require_sign_in(app: FastAPI, users: dict[str, tuple[str, Actor]]) -> None:
    @app.middleware("http")
    async def sign_in(request: Request, call_next):
        actor = _signed_in(request.headers.get("authorization", ""), users)
        if actor is None:
            return Response("Sign in", status_code=401, headers={"WWW-Authenticate": 'Basic realm="Ophi"'})
        if _cross_site(request):
            return Response("Cross-site request denied", status_code=403)
        request.state.user = actor
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        return response


if __name__ == "__main__":
    print(hash_password(getpass.getpass()))
