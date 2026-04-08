"""
database.py — MongoDB Connection Module

Connects to MongoDB at mongodb://localhost:27017
Database: ai_misuse_db

Collections exposed:
  users()           — registered user accounts
  login_logs()      — raw login attempt records
  login_activity()  — enriched activity with device/browser info
  alerts()          — security alerts from anomaly detection
"""

import os
import logging
from pymongo import MongoClient

logger = logging.getLogger(__name__)

# ─── Configuration ────────────────────────────────────────────────
MONGO_URI = "mongodb://localhost:27017/"
DB_NAME   = "ai_misuse_db"

# ─── Singleton Client ─────────────────────────────────────────────
_client: MongoClient | None = None


def get_client() -> MongoClient:
    """Return (or create) the shared MongoClient instance."""
    global _client
    if _client is None:
        _client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        logger.info("[database] Connected to MongoDB → %s / %s", MONGO_URI, DB_NAME)
    return _client


def get_db():
    """Return the application database."""
    return get_client()[DB_NAME]


# ─── Collection Accessors ─────────────────────────────────────────
def users():
    return get_db()["users"]


def login_logs():
    return get_db()["login_logs"]


def login_activity():
    return get_db()["login_activity"]


def alerts():
    return get_db()["alerts"]


def ping() -> bool:
    """Return True if MongoDB is reachable."""
    try:
        get_client().admin.command("ping")
        return True
    except Exception as e:
        logger.error("[database] Ping failed: %s", e)
        return False
