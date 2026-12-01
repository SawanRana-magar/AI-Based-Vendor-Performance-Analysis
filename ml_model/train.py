"""Train, evaluate, and save the production vendor regression pipelines."""
import json

from model import train_models


if __name__ == "__main__":
    try:
        artifact = train_models()
        print(json.dumps({
            "ok": True,
            "dataset": artifact["validation"],
            "target": artifact["target"],
            "features": artifact["features"],
            "trainedAt": artifact["trainedAt"],
            "metrics": artifact["metrics"],
        }))
    except Exception as error:
        print(json.dumps({"error": str(error)}))
        raise SystemExit(1)
