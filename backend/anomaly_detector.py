"""
anomaly_detector.py — Live Anomaly Scoring

Loads the pre-trained Isolation Forest model and scaler from disk (once),
then scores incoming feature dictionaries in real time.

Usage:
    from anomaly_detector import predict
    result = predict({"login_attempts": 1, "failed_logins": 0, ...})
    # → {"label": "Normal", "anomaly_score": 0.12, "attack_type": "None"}
"""

import os
import logging
import numpy as np
import joblib

logger = logging.getLogger(__name__)

# ─── Paths ────────────────────────────────────────────────────────────────────
BASE_DIR    = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH  = os.path.join(BASE_DIR, "ml_model", "isolation_forest_model.pkl")
SCALER_PATH = os.path.join(BASE_DIR, "ml_model", "scaler.pkl")

FEATURE_COLUMNS = [
    "login_attempts",
    "failed_logins",
    "session_duration",
    "data_transfer_size",
    "request_rate",
    "location_change",
]

# ─── Lazy Singleton ───────────────────────────────────────────────────────────
_model  = None
_scaler = None


def _load():
    """Load model and scaler from disk on first call."""
    global _model, _scaler
    if _model is not None:
        return

    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"Model not found at {MODEL_PATH}.\n"
            "Please run  'python model.py'  to train the model first."
        )
    _model  = joblib.load(MODEL_PATH)
    _scaler = joblib.load(SCALER_PATH)
    logger.info("[anomaly_detector] Isolation Forest loaded successfully.")


# ─── Public API ───────────────────────────────────────────────────────────────
def predict(features: dict) -> dict:
    """
    Score a single user-behaviour observation.

    Args:
        features: dict whose keys must include FEATURE_COLUMNS.
                  Missing keys default to 0.

    Returns:
        {
            "label":         "Normal" | "Suspicious",
            "anomaly_score": float   (higher → more normal),
            "attack_type":  str
        }
    """
    _load()

    X = np.array([[features.get(col, 0) for col in FEATURE_COLUMNS]])
    X_scaled = _scaler.transform(X)

    prediction = _model.predict(X_scaled)[0]           # 1 = normal, -1 = anomaly
    score      = float(_model.decision_function(X_scaled)[0])  # ↑ = more normal

    label       = "Normal" if prediction == 1 else "Suspicious"
    attack_type = _classify(features) if prediction == -1 else "None"

    return {
        "label":        label,
        "anomaly_score": round(score, 4),
        "attack_type":  attack_type,
    }


def _classify(features: dict) -> str:
    """Heuristically classify the attack type from raw feature values."""
    fl  = features.get("failed_logins", 0)
    la  = features.get("login_attempts", 0)
    rr  = features.get("request_rate", 0)
    dt  = features.get("data_transfer_size", 0)
    lc  = features.get("location_change", 0)

    if fl > 5 and la > 8:
        return "Brute Force Attack"
    if rr > 100:
        return "Bot Attack"
    if dt > 3000:
        return "Data Exfiltration"
    if lc == 1:
        return "Suspicious Login"
    return "Unknown Anomaly"
