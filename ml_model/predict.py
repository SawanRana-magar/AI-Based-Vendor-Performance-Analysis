"""CLI used by the Express API to inspect the dataset and predict scores."""
import json
import sys

import pandas as pd

from model import (
    ARTIFACT_PATH,
    CATEGORICAL_FEATURES,
    FEATURES,
    MODEL_NAMES,
    dataset_digest,
    dataset_status,
    load_dataset,
    load_artifact,
)


def predict_performance(data):
    artifact = load_artifact()
    values = {}
    for feature in FEATURES:
        try:
            value = float(data[feature])
        except (KeyError, TypeError, ValueError):
            raise ValueError(f"{feature} must be numeric")
        low, high = (2, 12) if feature == "leadTime" else (0, 100)
        if not low <= value <= high:
            unit = "days" if feature == "leadTime" else "0 to 100"
            raise ValueError(f"{feature} must be between {low} and {high} ({unit})")
        values[feature] = value
    values["location"] = str(data.get("location") or "Unknown").strip() or "Unknown"

    frame = pd.DataFrame([values], columns=FEATURES + CATEGORICAL_FEATURES)
    predictions = {}
    for name in MODEL_NAMES:
        score = float(artifact["models"][name].predict(frame)[0])
        score = round(max(0.0, min(100.0, score)), 2)
        predictions[name] = {
            "score": score,
            "rating": "Excellent" if score >= 80 else "Good" if score >= 60 else "Average" if score >= 40 else "Poor",
        }
    return {
        "predictions": predictions,
        "modelMetrics": artifact["metrics"],
        "target": artifact["target"],
        "trainedAt": artifact["trainedAt"],
        "datasetMatchesTraining": artifact["datasetSha256"] == dataset_digest(),
        "breakdown": values,
    }


if __name__ == "__main__":
    try:
        if len(sys.argv) == 2 and sys.argv[1] == "--status":
            print(json.dumps(dataset_status()))
        elif len(sys.argv) == 2 and sys.argv[1] == "--records":
            data, report = load_dataset()
            for feature in FEATURES:
                data[feature] = data[feature].fillna(data[feature].median())
            if "price" in data:
                data["price"] = pd.to_numeric(data["price"], errors="coerce")
            records = []
            for row in data.to_dict(orient="records"):
                records.append({
                    "sourceId": str(row["vendor_id"]),
                    "name": str(row["vendor_name"]),
                    "location": str(row["location"]),
                    "price": float(row["price"]) if pd.notna(row.get("price")) else None,
                    "category": "General",
                    "reliability": float(row["reliability"]),
                    "quality": float(row["quality"]),
                    "leadTime": float(row["leadTime"]),
                    "costEfficiency": float(row["costEfficiency"]),
                    "pastPerformance": float(row["pastPerformance"]),
                    "scalability": float(row["scalability"]),
                    "customerSatisfaction": float(row["customerSatisfaction"]),
                    "defectRate": float(row["defectRate"]),
                    "onTimeDelivery": float(row["onTimeDelivery"]),
                    "performanceScore": float(row["vendor_score"]),
                })
            print(json.dumps({"dataset": report, "records": records}, allow_nan=False))
        elif len(sys.argv) == 2 and sys.argv[1] == "--predict":
            print(json.dumps(predict_performance(json.load(sys.stdin))))
        else:
            raise ValueError("Usage: predict.py --status | --predict (JSON on stdin)")
    except Exception as error:
        print(json.dumps({"error": str(error)}))
        raise SystemExit(1)
