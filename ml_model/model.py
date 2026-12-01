"""Dataset validation and reusable vendor performance model pipelines."""
from __future__ import annotations

import hashlib
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingRegressor, RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "vendor_dataset.csv"
ARTIFACT_PATH = Path(__file__).resolve().parent / "artifacts" / "vendor_models.joblib"
FEATURES = [
    "reliability", "quality", "leadTime", "costEfficiency", "pastPerformance",
    "scalability", "customerSatisfaction", "defectRate", "onTimeDelivery",
]
CATEGORICAL_FEATURES = ["location"]
TARGET = "vendor_score"
MODEL_NAMES = ("random_forest", "hist_gradient_boosting")
COLUMN_MAP = {
    "delivery_time": "leadTime",
    "cost_efficiency": "costEfficiency",
    "past_performance": "pastPerformance",
    "customer_satisfaction": "customerSatisfaction",
    "defect_rate": "defectRate",
    "on_time_delivery": "onTimeDelivery",
}
NUMERIC_LIMITS = {column: (0, 100) for column in FEATURES if column != "leadTime"}
NUMERIC_LIMITS["leadTime"] = (2, 12)  # Dataset delivery time is expressed in days.


def dataset_digest(path: Path = DATA_PATH) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_dataset(path: Path = DATA_PATH):
    """Load, normalize, and validate records; report malformed row counts."""
    if not path.exists():
        raise FileNotFoundError(f"Vendor dataset not found: {path}")
    data = pd.read_csv(path)
    required = {"vendor_id", "vendor_name", "location", TARGET, *COLUMN_MAP.keys()}
    missing_columns = sorted(required - set(data.columns))
    if missing_columns:
        raise ValueError(f"Dataset is missing required columns: {', '.join(missing_columns)}")

    row_count = len(data)
    duplicate_count = int(data.duplicated().sum())
    data = data.drop_duplicates().copy()
    data = data.rename(columns=COLUMN_MAP)
    numeric_columns = FEATURES + [TARGET]
    for column in numeric_columns:
        data[column] = pd.to_numeric(data[column], errors="coerce")

    # A missing feature can be imputed by the model's training pipeline. A row
    # without a target cannot train, and values outside documented units are invalid.
    valid = data[TARGET].notna() & np.isfinite(data[TARGET])
    valid &= data[TARGET].between(0, 100)
    for column, (low, high) in NUMERIC_LIMITS.items():
        valid &= data[column].isna() | (np.isfinite(data[column]) & data[column].between(low, high))
    valid &= data["vendor_id"].notna() & data["vendor_name"].notna()
    valid &= data["location"].notna()
    cleaned = data.loc[valid].copy()
    cleaned["location"] = cleaned["location"].astype(str).str.strip().replace("", np.nan)
    cleaned = cleaned.dropna(subset=["location"])
    cleaned["vendor_name"] = cleaned["vendor_name"].astype(str).str.strip()
    cleaned = cleaned[cleaned["vendor_name"] != ""]
    cleaned["vendor_id"] = cleaned["vendor_id"].astype(str).str.strip()
    cleaned = cleaned[cleaned["vendor_id"] != ""]

    report = {
        "rowsLoaded": row_count,
        "rowsValid": len(cleaned),
        "rowsDropped": row_count - len(cleaned),
        "duplicateRows": duplicate_count,
        "missingFeatureValues": int(cleaned[FEATURES].isna().sum().sum()),
        "target": TARGET,
        "features": FEATURES + CATEGORICAL_FEATURES,
    }
    if len(cleaned) < 10:
        raise ValueError(f"Only {len(cleaned)} valid vendor rows remain; at least 10 are required.")
    return cleaned, report


def make_pipeline(estimator):
    numeric = Pipeline([("impute", SimpleImputer(strategy="median", add_indicator=True))])
    categorical = Pipeline([
        ("impute", SimpleImputer(strategy="most_frequent")),
        ("onehot", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
    ])
    preprocessing = ColumnTransformer([
        ("numeric", numeric, FEATURES),
        ("categorical", categorical, CATEGORICAL_FEATURES),
    ])
    return Pipeline([("preprocessing", preprocessing), ("model", estimator)])


def build_estimators():
    return {
        "random_forest": RandomForestRegressor(
            n_estimators=300, min_samples_leaf=2, max_features=0.8,
            random_state=42, n_jobs=-1,
        ),
        "hist_gradient_boosting": HistGradientBoostingRegressor(
            max_iter=200, learning_rate=0.06, max_leaf_nodes=15,
            l2_regularization=1.0, random_state=42,
        ),
    }


def train_models(path: Path = DATA_PATH, artifact_path: Path = ARTIFACT_PATH):
    data, validation = load_dataset(path)
    x = data[FEATURES + CATEGORICAL_FEATURES]
    y = data[TARGET]
    x_train, x_test, y_train, y_test = train_test_split(
        x, y, test_size=0.2, random_state=42,
    )
    estimators = build_estimators()
    metrics = {}
    for name, estimator in estimators.items():
        evaluation_pipeline = make_pipeline(estimator)
        evaluation_pipeline.fit(x_train, y_train)
        predicted = evaluation_pipeline.predict(x_test)
        metrics[name] = {
            "mae": round(float(mean_absolute_error(y_test, predicted)), 3),
            "rmse": round(float(np.sqrt(mean_squared_error(y_test, predicted))), 3),
            "r2": round(float(r2_score(y_test, predicted)), 4),
            "testRows": int(len(y_test)),
        }

    # Refit preprocessing and estimators on all valid rows only after holdout
    # evaluation, then persist the inference pipelines for later API calls.
    production_models = {}
    for name, estimator in build_estimators().items():
        pipeline = make_pipeline(estimator)
        pipeline.fit(x, y)
        production_models[name] = pipeline

    artifact = {
        "models": production_models,
        "metrics": metrics,
        "validation": validation,
        "datasetSha256": dataset_digest(path),
        "trainedAt": pd.Timestamp.now(tz="UTC").isoformat(),
        "target": TARGET,
        "features": FEATURES + CATEGORICAL_FEATURES,
    }
    artifact_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(artifact, artifact_path)
    return artifact


def load_artifact(artifact_path: Path = ARTIFACT_PATH):
    if not artifact_path.exists():
        raise FileNotFoundError("Trained model files are missing. Run: python ml_model/train.py")
    return joblib.load(artifact_path)


def dataset_status(path: Path = DATA_PATH, artifact_path: Path = ARTIFACT_PATH):
    _, validation = load_dataset(path)
    trained = False
    artifact_info = None
    if artifact_path.exists():
        artifact = load_artifact(artifact_path)
        trained = artifact.get("datasetSha256") == dataset_digest(path)
        artifact_info = {
            "trainedAt": artifact.get("trainedAt"),
            "metrics": artifact.get("metrics", {}),
            "matchesCurrentDataset": trained,
        }
    return {"dataset": validation, "modelsReady": bool(trained), "training": artifact_info}
