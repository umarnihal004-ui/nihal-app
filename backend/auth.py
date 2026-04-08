"""
auth.py — Authentication helpers

Provides:
  - bcrypt password hashing / verification
  - JWT token generation / decoding (HS256, 8-hour expiry)
  - token_required route decorator for Flask protected endpoints
"""

import os
import bcrypt
import jwt
from datetime import datetime, timedelta, timezone
from functools import wraps
from flask import request, jsonify

# ─── Configuration ────────────────────────────────────────────────────────────
JWT_SECRET: str = os.environ.get(
    "JWT_SECRET", "cyb3r-s3cur1ty-s3cr3t-k3y-ch4ng3-1n-pr0d"
)
JWT_ALGORITHM: str = "HS256"
JWT_EXPIRY_HOURS: int = 8


# ─── Password Utilities ───────────────────────────────────────────────────────
def hash_password(plain: str) -> str:
    """Return a bcrypt-hashed version of *plain*."""
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(plain.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    """Return True if *plain* matches *hashed*."""
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


# ─── JWT Utilities ────────────────────────────────────────────────────────────
def generate_token(user_id: str, username: str) -> str:
    """Sign and return a JWT token encoding *user_id* and *username*."""
    now = datetime.now(tz=timezone.utc)
    payload = {
        "user_id": user_id,
        "username": username,
        "iat": now,
        "exp": now + timedelta(hours=JWT_EXPIRY_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_token(token: str) -> dict:
    """Decode and validate a JWT token; raises jwt.PyJWTError on failure."""
    return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])


# ─── Route Decorator ─────────────────────────────────────────────────────────
def token_required(f):
    """Flask route decorator that enforces JWT authentication.

    Attaches the decoded payload to ``request.current_user``.
    Returns 401 if the token is missing, expired, or invalid.
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header.split(" ", 1)[1]

        if not token:
            return jsonify({"error": "Authentication token is missing"}), 401

        try:
            request.current_user = decode_token(token)
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token has expired — please log in again"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid authentication token"}), 401

        return f(*args, **kwargs)

    return decorated
