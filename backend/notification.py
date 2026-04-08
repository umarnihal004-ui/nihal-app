"""
notification.py — Real-Time Alert Dispatcher

Broadcasts security alerts to all connected Socket.IO clients.
Call init_notifications(socketio) once during app startup, then
send_alert(payload) from anywhere in the backend.
"""

import logging
from datetime import datetime, timezone

logger = logging.getLogger(__name__)

# ─── Singleton SocketIO reference ─────────────────────────────────────────────
_socketio = None


def init_notifications(socketio_instance) -> None:
    """Register the Flask-SocketIO instance used for emitting events."""
    global _socketio
    _socketio = socketio_instance
    logger.info("[notification] Socket.IO notification system ready.")


def send_alert(alert_data: dict) -> dict:
    """
    Emit an 'alert' event to every connected client.

    Args:
        alert_data: dict with optional keys:
            type, severity, message, username, ip_address,
            attack_type, anomaly_score

    Returns:
        The full structured payload that was broadcast.
    """
    if _socketio is None:
        logger.warning("[notification] Socket.IO not initialized — alert dropped.")
        return alert_data

    now = datetime.now(tz=timezone.utc)

    payload = {
        "id":            str(now.timestamp()),
        "timestamp":     now.isoformat(),
        "type":          alert_data.get("type",          "ANOMALY_DETECTED"),
        "severity":      alert_data.get("severity",      "HIGH"),
        "message":       alert_data.get("message",       "⚠ Suspicious Activity Detected"),
        "username":      alert_data.get("username",      "Unknown"),
        "ip_address":    alert_data.get("ip_address",    "0.0.0.0"),
        "attack_type":   alert_data.get("attack_type",   "Unknown"),
        "anomaly_score": alert_data.get("anomaly_score", 0),
        "simulated":     alert_data.get("simulated",     False),
    }

    _socketio.emit("alert", payload, namespace="/")
    logger.info(
        f"[notification] ALERT dispatched — {payload['attack_type']} "
        f"({payload['severity']}) for '{payload['username']}'"
    )
    return payload
