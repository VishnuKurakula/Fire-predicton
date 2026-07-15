"""
predict.py
----------
Loads the persisted best model (model.pkl, chosen by train_model.py based
on highest AUC - Random Forest per the base paper) plus its MinMaxScaler,
and returns a fire-occurrence prediction for a single input sample.

Usage (called by the Node backend via child_process):
    python predict.py '<json string of feature values>'

Example input JSON:
{
  "Tem": 28.5, "RH": 40, "Pre": 2.1, "WS": 5.4, "NDVI": 0.45,
  "Pop": 800, "GDP": 500, "DS": 1.2, "DCS": 15, "DNH": 10,
  "DPR": 8, "SF": 1, "Elevation": 1100
}

Prints ONE line of JSON to stdout:
{
  "success": true,
  "prediction": 1,
  "label": "Fire risk",
  "probability": 0.8421,
  "modelUsed": "Random Forest"
}
"""

import sys
import os
import json
import pickle
import warnings

import numpy as np

warnings.filterwarnings("ignore")

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SCRIPT_DIR)
from preprocess import MAIN_DRIVER_COLS, print_json_error

MODEL_PATH = os.path.join(SCRIPT_DIR, "model.pkl")
SCALER_PATH = os.path.join(SCRIPT_DIR, "scaler.pkl")
META_PATH = os.path.join(SCRIPT_DIR, "model_meta.json")


def main():
    if len(sys.argv) < 2:
        print_json_error("Usage: python predict.py '<json input>'")

    if not os.path.exists(MODEL_PATH) or not os.path.exists(SCALER_PATH):
        print_json_error(
            "No trained model found. Please ask an admin to train the model first."
        )

    try:
        input_data = json.loads(sys.argv[1])
    except json.JSONDecodeError as e:
        print_json_error(f"Invalid JSON input: {e}")

    missing = [c for c in MAIN_DRIVER_COLS if c not in input_data]
    if missing:
        print_json_error(f"Missing required input fields: {missing}")

    with open(MODEL_PATH, "rb") as f:
        model = pickle.load(f)
    with open(SCALER_PATH, "rb") as f:
        scaler = pickle.load(f)

    model_name = "Random Forest"
    if os.path.exists(META_PATH):
        with open(META_PATH) as f:
            model_name = json.load(f).get("modelName", model_name)

    row = [[float(input_data[c]) for c in MAIN_DRIVER_COLS]]
    row_scaled = scaler.transform(row)

    pred = int(model.predict(row_scaled)[0])
    prob = float(model.predict_proba(row_scaled)[0][1])

    if prob < 0.2:
        risk_level = "Very Low"
    elif prob < 0.4:
        risk_level = "Low"
    elif prob < 0.6:
        risk_level = "Moderate"
    elif prob < 0.8:
        risk_level = "High"
    else:
        risk_level = "Very High"

    print(json.dumps({
        "success": True,
        "prediction": pred,
        "label": "Fire risk" if pred == 1 else "No fire risk",
        "probability": round(prob, 4),
        "riskLevel": risk_level,
        "modelUsed": model_name,
    }))


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print_json_error(str(e))
