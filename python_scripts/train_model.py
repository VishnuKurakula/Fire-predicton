"""
train_model.py
---------------
Trains and benchmarks the four classifiers used in the base research paper
(Random Forest, XGBoost, SVM, ANN) on the uploaded fire dataset, then
persists the best-performing model (highest AUC, matching the paper's own
conclusion that Random Forest wins) to model.pkl + scaler.pkl.

Usage (called by the Node backend via child_process):
    python train_model.py <path_to_dataset.xlsx|csv>

Prints ONE line of JSON to stdout on success:
{
  "success": true,
  "bestModel": "Random Forest",
  "modelPath": "...",
  "metrics": { "Random Forest": {...}, "XGBoost": {...}, ... },
  "trainedDate": "...",
  "datasetName": "...",
  "rowsUsed": 1234
}

All human-readable progress logs go to stderr so they never pollute the
JSON contract on stdout.
"""

import sys
import os
import json
import pickle
import warnings
from datetime import datetime, timezone

import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.neural_network import MLPClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import (
    roc_auc_score, accuracy_score, precision_score, recall_score
)

try:
    from xgboost import XGBClassifier
    HAS_XGB = True
except ImportError:
    HAS_XGB = False

warnings.filterwarnings("ignore")

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SCRIPT_DIR)
from preprocess import (
    load_dataset, clean_dataset, MAIN_DRIVER_COLS, TARGET_COL, print_json_error
)

MODEL_PATH = os.path.join(SCRIPT_DIR, "model.pkl")
SCALER_PATH = os.path.join(SCRIPT_DIR, "scaler.pkl")
META_PATH = os.path.join(SCRIPT_DIR, "model_meta.json")

N_REPEATS = 5  # matches the paper's 5-repetition train/test protocol


def log(msg):
    print(msg, file=sys.stderr, flush=True)


def build_models(run_seed):
    models = {
        "Random Forest": RandomForestClassifier(n_estimators=300, random_state=run_seed),
        "SVM": SVC(probability=True, random_state=run_seed, gamma="scale"),
        "ANN": MLPClassifier(hidden_layer_sizes=(50,), max_iter=1000, random_state=run_seed),
    }
    if HAS_XGB:
        models["XGBoost"] = XGBClassifier(eval_metric="logloss", verbosity=0)
    return models


def main():
    if len(sys.argv) < 2:
        print_json_error("Usage: python train_model.py <dataset_path>")

    dataset_path = sys.argv[1]

    log(f"Loading dataset from {dataset_path} ...")
    raw_df = load_dataset(dataset_path)
    df = clean_dataset(raw_df)
    log(f"Rows after cleaning: {len(df)}")

    X_raw = df[MAIN_DRIVER_COLS]
    y = df[TARGET_COL].astype(int)

    scaler = MinMaxScaler()
    X = scaler.fit_transform(X_raw)

    overall = {name: {"Accuracy": [], "Precision": [], "Recall": [], "AUC": []}
               for name in ["Random Forest", "XGBoost", "SVM", "ANN"] if name != "XGBoost" or HAS_XGB}

    final_models = {}

    for run in range(N_REPEATS):
        log(f"--- Repetition {run + 1}/{N_REPEATS} ---")
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.3, random_state=run, stratify=y
        )

        models = build_models(run)
        for name, model in models.items():
            model.fit(X_train, y_train)
            final_models[name] = model

            y_pred = model.predict(X_test)
            y_prob = model.predict_proba(X_test)[:, 1]

            acc = accuracy_score(y_test, y_pred)
            prec = precision_score(y_test, y_pred, zero_division=0)
            rec = recall_score(y_test, y_pred, zero_division=0)
            auc = roc_auc_score(y_test, y_prob)

            overall[name]["Accuracy"].append(acc)
            overall[name]["Precision"].append(prec)
            overall[name]["Recall"].append(rec)
            overall[name]["AUC"].append(auc)

            log(f"{name}: Acc={acc:.4f} Prec={prec:.4f} Rec={rec:.4f} AUC={auc:.4f}")

    avg_results = {}
    for name, vals in overall.items():
        avg_results[name] = {
            "accuracy": round(float(np.mean(vals["Accuracy"])) * 100, 2),
            "precision": round(float(np.mean(vals["Precision"])), 4),
            "recall": round(float(np.mean(vals["Recall"])), 4),
            "auc": round(float(np.mean(vals["AUC"])), 4),
        }

    # Best model = highest average AUC (the same criterion used in the paper,
    # which found Random Forest optimal in both study periods).
    best_model_name = max(avg_results, key=lambda k: avg_results[k]["auc"])
    best_model = final_models[best_model_name]

    log(f"Best model selected: {best_model_name}")

    # Refit best model on the FULL dataset for production use, as the paper
    # does when generating the final risk maps ("built the RF model using
    # the entire dataset").
    best_model.fit(X, y)

    with open(MODEL_PATH, "wb") as f:
        pickle.dump(best_model, f)
    with open(SCALER_PATH, "wb") as f:
        pickle.dump(scaler, f)

    meta = {
        "modelName": best_model_name,
        "featureOrder": MAIN_DRIVER_COLS,
        "accuracy": avg_results[best_model_name]["accuracy"],
        "auc": avg_results[best_model_name]["auc"],
        "precision": avg_results[best_model_name]["precision"],
        "recall": avg_results[best_model_name]["recall"],
        "allResults": avg_results,
        "trainedDate": datetime.now(timezone.utc).isoformat(),
        "datasetName": os.path.basename(dataset_path),
        "rowsUsed": int(len(df)),
    }
    with open(META_PATH, "w") as f:
        json.dump(meta, f, indent=2)

    print(json.dumps({
        "success": True,
        "bestModel": best_model_name,
        "modelPath": MODEL_PATH,
        "metrics": avg_results,
        "trainedDate": meta["trainedDate"],
        "datasetName": meta["datasetName"],
        "rowsUsed": meta["rowsUsed"],
    }))


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print_json_error(str(e))
