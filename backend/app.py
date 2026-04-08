"""
app.py — AI Technology Misuse Detection System
Flask REST API + Socket.IO real-time event server

Endpoints:
  GET  /health           — system health check
  POST /register         — create new user account
  POST /login            — authenticate + anomaly-score + return JWT
  GET  /dashboard        — aggregated dashboard stats  (protected)
  GET  /alerts           — recent security alerts      (protected)
  POST /simulate-attack  — trigger a cyber-attack demo (protected)
  GET  /logs             — paginated login-activity log (protected)

Run:
  python model.py        # train model first (one-time)
  python app.py          # then start server
"""

import os
import random
import logging
from datetime import datetime, timedelta, timezone
from bson import ObjectId

from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO

import database as db
from auth import hash_password, verify_password, generate_token, token_required
from anomaly_detector import predict as detect_anomaly
from notification import init_notifications, send_alert

# ─── Logging ─────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("app")

# ─── Flask + Socket.IO Setup ─────────────────────────────────────────────────
app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("FLASK_SECRET", "dev-secret-change-in-prod")

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
]

CORS(app, resources={r"/*": {"origins": ALLOWED_ORIGINS}})

socketio = SocketIO(
    app,
    cors_allowed_origins=ALLOWED_ORIGINS,
    async_mode="threading",
    logger=False,
    engineio_logger=False,
)

init_notifications(socketio)


# ─── Utilities ───────────────────────────────────────────────────────────────
def _serialize(doc):
    """Recursively convert MongoDB document into a JSON-safe dict."""
    if doc is None:
        return None
    if isinstance(doc, list):
        return [_serialize(d) for d in doc]
    result = {}
    for k, v in doc.items():
        if isinstance(v, ObjectId):
            result[k] = str(v)
        elif isinstance(v, datetime):
            result[k] = v.isoformat()
        elif isinstance(v, dict):
            result[k] = _serialize(v)
        else:
            result[k] = v
    return result


def _parse_device(ua: str) -> str:
    ua = ua.lower()
    if "mobile" in ua or "android" in ua:
        return "Mobile"
    if "tablet" in ua or "ipad" in ua:
        return "Tablet"
    return "Desktop"


def _parse_browser(ua: str) -> str:
    ua = ua.lower()
    if "edg" in ua:
        return "Edge"
    if "chrome" in ua:
        return "Chrome"
    if "firefox" in ua:
        return "Firefox"
    if "safari" in ua:
        return "Safari"
    return "Unknown"


def _login_trend(days: int = 7) -> list:
    """Return daily login counts for the last *days* days."""
    trend = []
    for i in range(days - 1, -1, -1):
        day   = datetime.now(tz=timezone.utc) - timedelta(days=i)
        start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        end   = start + timedelta(days=1)
        count = db.login_logs().count_documents(
            {"timestamp": {"$gte": start, "$lt": end}}
        )
        trend.append({"date": start.strftime("%b %d"), "count": count})
    return trend


# ─── Socket.IO Events ────────────────────────────────────────────────────────
@socketio.on("connect")
def on_connect():
    logger.info(f"[socket] client connected  sid={request.sid}")


@socketio.on("disconnect")
def on_disconnect():
    logger.info(f"[socket] client disconnected sid={request.sid}")


# ─── Routes ──────────────────────────────────────────────────────────────────

# ── Health Check ──────────────────────────────────────────────────────────────
@app.route("/health", methods=["GET"])
def health_check():
    return jsonify({
        "status":    "operational",
        "database":  "connected" if db.ping() else "disconnected",
        "timestamp": datetime.now(tz=timezone.utc).isoformat(),
    })


# ── Register ──────────────────────────────────────────────────────────────────
@app.route("/register", methods=["POST"])
def register():
    """Create a new user account with a bcrypt-hashed password."""
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip().lower()
    password = data.get("password") or ""
    email    = (data.get("email") or "").strip().lower()

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400
    if db.users().find_one({"username": username}):
        return jsonify({"error": "Username already exists"}), 409

    doc = {
        "username":   username,
        "email":      email,
        "password":   hash_password(password),
        "role":       "user",
        "created_at": datetime.now(tz=timezone.utc),
        "is_active":  True,
    }
    result = db.users().insert_one(doc)
    logger.info(f"[register] New user: {username}")
    return jsonify({"message": "Registration successful", "user_id": str(result.inserted_id)}), 201


# ── Login ─────────────────────────────────────────────────────────────────────
@app.route("/login", methods=["POST"])
def login():
    """Authenticate a user, score behaviour, log activity, return JWT."""
    data     = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip().lower()
    password = data.get("password") or ""

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400

    ip       = request.remote_addr or request.headers.get("X-Forwarded-For", "127.0.0.1")
    ua       = request.headers.get("User-Agent", "Unknown")
    user     = db.users().find_one({"username": username})
    success  = bool(user) and verify_password(password, user["password"])
    status   = "success" if success else "failed"

    # ── Count failed logins in last 24 h ──────────────────────────────────────
    cutoff = datetime.now(tz=timezone.utc) - timedelta(hours=24)
    prior_fails = db.login_logs().count_documents({
        "username": username,
        "status":   "failed",
        "timestamp": {"$gte": cutoff},
    })

    # ── Behavioral feature vector ──────────────────────────────────────────────
    features = {
        "login_attempts":     prior_fails + 1,
        "failed_logins":      prior_fails if success else prior_fails + 1,
        "session_duration":   round(random.uniform(5, 60), 2),
        "data_transfer_size": round(random.uniform(100, 500), 2),
        "request_rate":       round(random.uniform(5, 30), 2),
        "location_change":    0,
    }

    # ── Persist login log ─────────────────────────────────────────────────────
    db.login_logs().insert_one({
        "username":   username,
        "ip_address": ip,
        "user_agent": ua,
        "status":     status,
        "timestamp":  datetime.now(tz=timezone.utc),
        "features":   features,
    })

    # ── Persist enriched activity ─────────────────────────────────────────────
    db.login_activity().insert_one({
        "user_id":            str(user["_id"]) if user else None,
        "username":           username,
        "timestamp":          datetime.now(tz=timezone.utc),
        "ip_address":         ip,
        "location":           data.get("location", "Unknown"),
        "device":             _parse_device(ua),
        "browser":            _parse_browser(ua),
        "login_attempts":     features["login_attempts"],
        "data_transfer_size": features["data_transfer_size"],
        "request_rate":       features["request_rate"],
        "status":             status,
    })

    # ── Anomaly detection ─────────────────────────────────────────────────────
    anomaly = detect_anomaly(features)

    # ── Alert if suspicious or brute-force threshold hit ──────────────────────
    if anomaly["label"] == "Suspicious" or prior_fails >= 5:
        severity = "CRITICAL" if prior_fails >= 5 else "HIGH"
        alert_doc = send_alert({
            "type":         "ANOMALY_DETECTED",
            "severity":     severity,
            "message":      f"⚠ ALERT: {anomaly['attack_type']} detected for user '{username}'",
            "username":     username,
            "ip_address":   ip,
            "attack_type":  anomaly["attack_type"],
            "anomaly_score": anomaly["anomaly_score"],
        })
        db.alerts().insert_one({**alert_doc, "timestamp": datetime.now(tz=timezone.utc)})

    if not success:
        return jsonify({"error": "Invalid username or password"}), 401

    token = generate_token(str(user["_id"]), username)
    return jsonify({
        "message":        "Login successful",
        "token":          token,
        "username":       username,
        "anomaly_status": anomaly["label"],
    }), 200


# ── Dashboard ─────────────────────────────────────────────────────────────────
@app.route("/dashboard", methods=["GET"])
@token_required
def dashboard():
    """Return aggregated statistics for the monitoring dashboard."""
    cutoff_1h = datetime.now(tz=timezone.utc) - timedelta(hours=1)

    total_users    = db.users().count_documents({})
    total_logs     = db.login_logs().count_documents({})
    failed_logins  = db.login_logs().count_documents({"status": "failed"})
    total_alerts   = db.alerts().count_documents({})
    active_sessions = db.login_logs().count_documents({
        "status": "success",
        "timestamp": {"$gte": cutoff_1h},
    })

    # Recent logs (last 15)
    recent_logs = list(
        db.login_logs()
        .find({}, {"_id": 1, "username": 1, "ip_address": 1, "status": 1, "timestamp": 1})
        .sort("timestamp", -1)
        .limit(15)
    )

    # Attack distribution
    attack_dist = list(db.alerts().aggregate([
        {"$group": {"_id": "$attack_type", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
    ]))

    return jsonify({
        "stats": {
            "total_users":          total_users,
            "active_sessions":      active_sessions,
            "suspicious_activities": failed_logins,
            "detected_attacks":     total_alerts,
            "total_logs":           total_logs,
        },
        "recent_logs":       _serialize(recent_logs),
        "attack_distribution": _serialize(attack_dist),
        "login_trend":       _login_trend(),
    }), 200


# ── Alerts ────────────────────────────────────────────────────────────────────
@app.route("/alerts", methods=["GET"])
@token_required
def get_alerts():
    """Return recent security alerts."""
    limit = min(int(request.args.get("limit", 20)), 100)
    data  = list(db.alerts().find({}).sort("timestamp", -1).limit(limit))
    return jsonify({"alerts": _serialize(data)}), 200


# ── Logs ──────────────────────────────────────────────────────────────────────
@app.route("/logs", methods=["GET"])
@token_required
def get_logs():
    """Return paginated login-activity records."""
    page     = max(int(request.args.get("page", 1)), 1)
    per_page = min(int(request.args.get("per_page", 20)), 100)
    skip     = (page - 1) * per_page
    total    = db.login_activity().count_documents({})
    logs     = list(
        db.login_activity().find({}).sort("timestamp", -1).skip(skip).limit(per_page)
    )
    return jsonify({
        "logs":     _serialize(logs),
        "total":    total,
        "page":     page,
        "per_page": per_page,
        "pages":    max((total + per_page - 1) // per_page, 1),
    }), 200


# ── Simulate Attack ───────────────────────────────────────────────────────────
ATTACK_SCENARIOS = {
    "brute_force": {
        "features": {
            "login_attempts": 28, "failed_logins": 22,
            "session_duration": 2.0, "data_transfer_size": 130.0,
            "request_rate": 98.0, "location_change": 0,
        },
        "attack_type": "Brute Force Attack",
        "message": "⚠ ALERT: Brute Force Attack — Repeated failed login attempts detected",
        "severity": "CRITICAL",
    },
    "bot_attack": {
        "features": {
            "login_attempts": 60, "failed_logins": 4,
            "session_duration": 1.2, "data_transfer_size": 75.0,
            "request_rate": 800.0, "location_change": 0,
        },
        "attack_type": "Bot Attack",
        "message": "⚠ ALERT: Bot Attack — Abnormally high automated request frequency",
        "severity": "CRITICAL",
    },
    "data_exfiltration": {
        "features": {
            "login_attempts": 1, "failed_logins": 0,
            "session_duration": 310.0, "data_transfer_size": 14500.0,
            "request_rate": 28.0, "location_change": 0,
        },
        "attack_type": "Data Exfiltration",
        "message": "⚠ ALERT: Data Exfiltration — Unusually large volume of data transfer",
        "severity": "CRITICAL",
    },
    "suspicious_login": {
        "features": {
            "login_attempts": 1, "failed_logins": 0,
            "session_duration": 40.0, "data_transfer_size": 380.0,
            "request_rate": 16.0, "location_change": 1,
        },
        "attack_type": "Suspicious Login",
        "message": "⚠ ALERT: Suspicious Login — Access from unrecognized geographic location",
        "severity": "HIGH",
    },
}


@app.route("/simulate-attack", methods=["POST"])
@token_required
def simulate_attack():
    """Trigger a simulated cyber-attack scenario and broadcast an alert."""
    data        = request.get_json(silent=True) or {}
    attack_type = data.get("attack_type", "brute_force")

    if attack_type not in ATTACK_SCENARIOS:
        return jsonify({"error": f"Unknown attack type: {attack_type}. "
                                 f"Valid: {list(ATTACK_SCENARIOS)}"}), 400

    scenario = ATTACK_SCENARIOS[attack_type]
    anomaly  = detect_anomaly(scenario["features"])

    alert_doc = send_alert({
        "type":         "SIMULATION",
        "severity":     scenario["severity"],
        "message":      scenario["message"],
        "username":     request.current_user.get("username", "simulator"),
        "ip_address":   request.remote_addr,
        "attack_type":  scenario["attack_type"],
        "anomaly_score": anomaly["anomaly_score"],
        "simulated":    True,
    })

    db.alerts().insert_one({
        **alert_doc,
        "timestamp": datetime.now(tz=timezone.utc),
        "simulated": True,
        "features":  scenario["features"],
    })

    return jsonify({
        "message":       f"Simulation complete: {scenario['attack_type']}",
        "attack_type":   scenario["attack_type"],
        "anomaly_result": anomaly,
        "alert_sent":    True,
    }), 200


# ─── Entry Point ─────────────────────────────────────────────────────────────
if __name__ == "__main__":
    logger.info("=" * 60)
    logger.info("  AI Misuse Detection System — Flask + Socket.IO")
    logger.info("  http://localhost:5000")
    logger.info("=" * 60)
    socketio.run(app, host="0.0.0.0", port=5000, debug=True, allow_unsafe_werkzeug=True)
