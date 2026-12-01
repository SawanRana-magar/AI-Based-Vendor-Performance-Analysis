"""Small regression checks for dataset validation and saved-model reuse."""
import tempfile
import unittest
from pathlib import Path

import pandas as pd

from model import DATA_PATH, MODEL_NAMES, load_artifact, load_dataset, train_models
from predict import predict_performance


class VendorModelTests(unittest.TestCase):
    def test_current_dataset_is_valid(self):
        data, report = load_dataset(DATA_PATH)
        self.assertEqual(len(data), 1100)
        self.assertEqual(report["rowsDropped"], 0)
        self.assertEqual(report["target"], "vendor_score")

    def test_missing_required_column_is_reported(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "bad.csv"
            pd.DataFrame({"vendor_id": ["V1"], "vendor_name": ["Vendor"]}).to_csv(path, index=False)
            with self.assertRaisesRegex(ValueError, "missing required columns"):
                load_dataset(path)

    def test_saved_pipelines_and_metrics(self):
        with tempfile.TemporaryDirectory() as folder:
            artifact_path = Path(folder) / "vendor_models.joblib"
            artifact = train_models(DATA_PATH, artifact_path)
            loaded = load_artifact(artifact_path)
            self.assertEqual(set(loaded["models"]), set(MODEL_NAMES))
            for name in MODEL_NAMES:
                self.assertTrue({"mae", "rmse", "r2", "testRows"}.issubset(loaded["metrics"][name]))
            sample = load_dataset()[0].iloc[0]
            prediction = {
                "reliability": sample.reliability,
                "quality": sample.quality,
                "leadTime": sample.leadTime,
                "costEfficiency": sample.costEfficiency,
                "pastPerformance": sample.pastPerformance,
                "scalability": sample.scalability,
                "customerSatisfaction": sample.customerSatisfaction,
                "defectRate": sample.defectRate,
                "onTimeDelivery": sample.onTimeDelivery,
                "location": sample.location,
            }
            # Exercise the same saved artifact through the inference pipeline.
            from unittest.mock import patch
            with patch("predict.load_artifact", return_value=loaded):
                result = predict_performance(prediction)
            self.assertTrue(artifact["trainedAt"])
            self.assertEqual(set(result["predictions"]), set(MODEL_NAMES))
            self.assertTrue(all(0 <= item["score"] <= 100 for item in result["predictions"].values()))


if __name__ == "__main__":
    unittest.main()
