"""
preprocess.py
--------------
Shared data loading / cleaning / feature-engineering logic reused by
train_model.py, predict.py and evaluate.py.

This mirrors the cleaning steps from the original research notebook:
- strip column names
- drop rows with missing values
- parse TIME into YEAR / month
- expose the fixed feature list (main drivers) and target column

Kept deliberately dependency-light (pandas/numpy only) so it can be
imported by every other script in this folder without side effects.
"""

import os
import sys
import pandas as pd
import numpy as np

# ---------------------------------------------------------------------------
# Feature configuration
# ---------------------------------------------------------------------------
# Full set of 18 driving factors used in the original study (Table 1).
ALL_FEATURE_COLS = [
    "SF", "Elevation", "Slope", "Aspect",
    "Tem", "RH", "Pre", "WS",
    "NDVI",
    "Pop", "GDP",
    "DS", "DCS", "DMR", "DR", "DNH", "DPR", "DCR"
]

# Main drivers identified in the paper as consistently significant across
# Pearson Correlation, Logistic Regression and Random Forest Variable
# Importance screening (Section 3.2 / Table S4). We train the production
# model on the union of both periods' main drivers so a single model can
# serve predictions regardless of date.
MAIN_DRIVER_COLS = [
    "Tem", "RH", "Pre", "WS", "NDVI", "Pop", "GDP",
    "DS", "DCS", "DNH", "DPR",   # 2001-2008 specific
    "SF", "Elevation"            # 2009-2020 specific
]
# De-duplicate while preserving order
MAIN_DRIVER_COLS = list(dict.fromkeys(MAIN_DRIVER_COLS))

TARGET_COL = "Y"

REQUIRED_COLS = MAIN_DRIVER_COLS + [TARGET_COL]


def load_dataset(path):
    """Load an .xlsx or .csv fire dataset from disk into a DataFrame."""
    if not os.path.exists(path):
        raise FileNotFoundError(f"Dataset not found at: {path}")

    ext = os.path.splitext(path)[1].lower()
    if ext in (".xlsx", ".xls"):
        df = pd.read_excel(path)
    elif ext == ".csv":
        df = pd.read_csv(path)
    else:
        raise ValueError(f"Unsupported dataset format: {ext}")

    df.columns = df.columns.str.strip()
    return df


def clean_dataset(df):
    """Apply the same cleaning steps used in the research notebook."""
    df = df.copy()
    df.columns = df.columns.str.strip()

    if "TIME" in df.columns:
        df["TIME"] = pd.to_datetime(df["TIME"], errors="coerce")
        df["YEAR"] = df["TIME"].dt.year
        if "month" not in df.columns:
            df["month"] = df["TIME"].dt.month

    missing = [c for c in REQUIRED_COLS if c not in df.columns]
    if missing:
        raise ValueError(
            f"Dataset is missing required columns: {missing}. "
            f"Expected at least: {REQUIRED_COLS}"
        )

    df = df.dropna(subset=REQUIRED_COLS)
    return df


def normalize_features(df, feature_cols=MAIN_DRIVER_COLS, stats=None):
    """
    Min-max normalize numeric features to [0,1], matching Eq. (3) in the
    paper. Slope (if present) uses sin(alpha) per Eq. (2); Aspect is
    circular and left as-is if present, consistent with the paper noting
    both were frequently statistically insignificant.

    If `stats` (a dict of {col: (min, max)}) is provided, those bounds are
    reused (this is how predict.py normalizes a single new sample using
    the training-time min/max saved alongside the model).

    Returns (normalized_df, stats_dict)
    """
    df = df.copy()
    computed_stats = {}

    for col in feature_cols:
        if col == "Slope" and col in df.columns:
            df[col] = np.sin(np.radians(df[col]))
            computed_stats[col] = ("sin_transform", None)
            continue

        col_min, col_max = (stats[col] if stats and col in stats
                             else (df[col].min(), df[col].max()))
        computed_stats[col] = (col_min, col_max)

        denom = (col_max - col_min)
        if denom == 0:
            df[col] = 0.0
        else:
            df[col] = (df[col] - col_min) / denom

    return df, computed_stats


def split_periods(df):
    """Split the cleaned dataset into the two policy periods used in the
    paper: 2001-2008 (pre New Regulations) and 2009-2020 (post)."""
    if "YEAR" not in df.columns:
        raise ValueError("Dataset must contain a TIME/YEAR column to split by period")

    df_2001_2008 = df[(df["YEAR"] >= 2001) & (df["YEAR"] <= 2008)].copy()
    df_2009_2020 = df[(df["YEAR"] >= 2009) & (df["YEAR"] <= 2020)].copy()
    return df_2001_2008, df_2009_2020


def print_json_error(message):
    """Emit a single-line JSON error object to stdout (stdout is the only
    channel the Node backend reads) and exit non-zero."""
    import json
    print(json.dumps({"success": False, "error": message}))
    sys.exit(1)
