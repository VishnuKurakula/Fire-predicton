"""
evaluate.py
-----------
Re-evaluates the currently saved model.pkl against a held-out dataset and
prints metrics as JSON. Useful for the admin "Model Details" page to
refresh accuracy on demand without retraining.

Usage:
    python evaluate.py <path_to_dataset.xlsx|csv>
"""

import sys
import os
import json
import pickle
import warnings

from sklearn.metrics import roc_auc_score, accuracy_score, precision_score, recall_score
from sklearn.model_selection import train_test_split

warnings.filterwarnings("ignore")

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SCRIPT_DIR)
from preprocess import load_dataset, clean_dataset, MAIN_DRIVER_COLS, TARGET_COL, print_json_error

MODEL_PATH = os.path.join(SCRIPT_DIR, "model.pkl")
SCALER_PATH = os.path.join(SCRIPT_DIR, "scaler.pkl")


def main():
    if len(sys.argv) < 2:
        print_json_error("Usage: python evaluate.py <dataset_path>")

    if not os.path.exists(MODEL_PATH) or not os.path.exists(SCALER_PATH):
        print_json_error("No trained model found. Train a model first.")

    df = clean_dataset(load_dataset(sys.argv[1]))
    X_raw = df[MAIN_DRIVER_COLS]
    y = df[TARGET_COL].astype(int)

    with open(MODEL_PATH, "rb") as f:
        model = pickle.load(f)
    with open(SCALER_PATH, "rb") as f:
        scaler = pickle.load(f)

    X = scaler.transform(X_raw)
    _, X_test, _, y_test = train_test_split(X, y, test_size=0.3, random_state=42, stratify=y)

    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]

    print(json.dumps({
        "success": True,
        "accuracy": round(accuracy_score(y_test, y_pred) * 100, 2),
        "precision": round(precision_score(y_test, y_pred, zero_division=0), 4),
        "recall": round(recall_score(y_test, y_pred, zero_division=0), 4),
        "auc": round(roc_auc_score(y_test, y_prob), 4),
        "rowsEvaluated": int(len(y_test)),
    }))


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print_json_error(str(e))
