"""
model.py — Isolation Forest Training Script

Generates synthetic behavioral data, trains an Isolation Forest anomaly
detector, then saves the model and scaler to the ml_model/ directory.

Usage:
    python model.py

Run this ONCE before starting the Flask server.
"""

import os
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import joblib

# ─── Paths ────────────────────────────────────────────────────────────────────
BASE_DIR   = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR  = os.path.join(BASE_DIR, "ml_model")
MODEL_PATH = os.path.join(MODEL_DIR, "isolation_forest_model.pkl")
SCALER_PATH = os.path.join(MODEL_DIR, "scaler.pkl")

# ─── Feature Schema ───────────────────────────────────────────────────────────
FEATURE_COLUMNS = [
    "login_attempts",      # number of login attempts in last 24 h
    "failed_logins",       # number of failed attempts in last 24 h
    "session_duration",    # minutes
    "data_transfer_size",  # KB transferred
    "request_rate",        # requests per minute
    "location_change",     # 0 = same location, 1 = new location
]


# ─── Synthetic Data Generation ────────────────────────────────────────────────
def generate_training_data(n_samples: int = 6000) -> pd.DataFrame:
    """
    Build a labelled synthetic dataset.

    80 % of records represent normal user behaviour; the remaining 20 %
    simulate four distinct attack patterns:
      - Brute Force    : many login attempts and failures
      - Bot Attack     : extremely high request rate
      - Data Exfiltration : huge data transfer, long session
      - Suspicious Login  : new geographic location
    """
    np.random.seed(42)
    n_normal  = int(n_samples * 0.80)
    n_anomaly = n_samples - n_normal
    n_each    = n_anomaly // 4

    # ── Normal behaviour ──────────────────────────────────────────────────────
    normal = pd.DataFrame({
        "login_attempts":     np.random.randint(1, 4, n_normal),
        "failed_logins":      np.random.randint(0, 2, n_normal),
        "session_duration":   np.random.normal(30, 10, n_normal).clip(5, 90),
        "data_transfer_size": np.random.normal(500, 150, n_normal).clip(20, 1800),
        "request_rate":       np.random.normal(20, 7, n_normal).clip(2, 60),
        "location_change":    np.random.choice([0, 1], n_normal, p=[0.96, 0.04]),
        "label": "normal",
    })

    # ── Brute Force ───────────────────────────────────────────────────────────
    brute = pd.DataFrame({
        "login_attempts":     np.random.randint(15, 50, n_each),
        "failed_logins":      np.random.randint(10, 40, n_each),
        "session_duration":   np.random.normal(3, 1, n_each).clip(0.5, 10),
        "data_transfer_size": np.random.normal(120, 40, n_each).clip(20, 400),
        "request_rate":       np.random.normal(90, 20, n_each).clip(50, 200),
        "location_change":    np.zeros(n_each),
        "label": "brute_force",
    })

    # ── Bot Attack ────────────────────────────────────────────────────────────
    bot = pd.DataFrame({
        "login_attempts":     np.random.randint(40, 100, n_each),
        "failed_logins":      np.random.randint(2, 10, n_each),
        "session_duration":   np.random.normal(1.5, 0.5, n_each).clip(0.1, 5),
        "data_transfer_size": np.random.normal(80, 20, n_each).clip(10, 200),
        "request_rate":       np.random.normal(600, 150, n_each).clip(200, 1200),
        "location_change":    np.zeros(n_each),
        "label": "bot_attack",
    })

    # ── Data Exfiltration ─────────────────────────────────────────────────────
    exfil = pd.DataFrame({
        "login_attempts":     np.random.randint(1, 3, n_each),
        "failed_logins":      np.zeros(n_each),
        "session_duration":   np.random.normal(280, 40, n_each).clip(120, 480),
        "data_transfer_size": np.random.normal(12000, 2000, n_each).clip(5000, 20000),
        "request_rate":       np.random.normal(35, 8, n_each).clip(10, 80),
        "location_change":    np.zeros(n_each),
        "label": "data_exfiltration",
    })

    # ── Suspicious Login (geo anomaly) ────────────────────────────────────────
    geo = pd.DataFrame({
        "login_attempts":     np.random.randint(1, 3, n_each),
        "failed_logins":      np.random.randint(0, 2, n_each),
        "session_duration":   np.random.normal(25, 10, n_each).clip(5, 90),
        "data_transfer_size": np.random.normal(450, 100, n_each).clip(50, 1200),
        "request_rate":       np.random.normal(18, 5, n_each).clip(2, 50),
        "location_change":    np.ones(n_each),
        "label": "suspicious_login",
    })

    data = pd.concat([normal, brute, bot, exfil, geo], ignore_index=True)
    data = data.sample(frac=1, random_state=42).reset_index(drop=True)
    return data


# ─── Training ─────────────────────────────────────────────────────────────────
def train_model() -> tuple:
    """Train the Isolation Forest and persist both model and scaler."""
    print("[*] Generating synthetic training data …")
    data = generate_training_data(6000)
    X = data[FEATURE_COLUMNS]

    print("[*] Scaling features …")
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    print("[*] Training Isolation Forest (200 estimators, contamination=0.10) …")
    model = IsolationForest(
        n_estimators=200,
        contamination=0.10,
        max_samples="auto",
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X_scaled)

    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(model,  MODEL_PATH)
    joblib.dump(scaler, SCALER_PATH)
    print(f"[✓] Model  → {MODEL_PATH}")
    print(f"[✓] Scaler → {SCALER_PATH}")

    # Quick sanity check
    preds = model.predict(X_scaled)
    anomaly_rate = (preds == -1).mean()
    print(f"[i] Anomaly rate on training data: {anomaly_rate:.2%}")

    return model, scaler


if __name__ == "__main__":
    train_model()
    print("\n[✓] Training complete — you can now start the Flask server.")
