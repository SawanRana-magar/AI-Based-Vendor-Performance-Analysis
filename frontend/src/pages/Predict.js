import React, { useCallback, useEffect, useState } from "react";
import {
  getHealth, getModelStatus, importDataset, predictVendor, retrainModels,
} from "../services/api";
import "./AddVendor.css";

const initialForm = {
  reliability: 75, quality: 75, leadTime: 7, costEfficiency: 70,
  pastPerformance: 75, scalability: 75, customerSatisfaction: 75,
  defectRate: 15, onTimeDelivery: 80, location: "India",
};
const labels = {
  random_forest: "Random Forest",
  hist_gradient_boosting: "Histogram Gradient Boosting",
};

function Predict() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [health, setHealth] = useState(null);
  const [modelStatus, setModelStatus] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refreshStatus = useCallback(async () => {
    const healthRequest = getHealth().then((response) => setHealth(response.data)).catch((err) => {
      setHealth(err.response?.data || { status: "unavailable" });
    });
    const modelRequest = getModelStatus().then((response) => setModelStatus(response.data)).catch((err) => {
      setModelStatus({ statusError: err.response?.data?.message || "Could not read dataset status." });
    });
    await Promise.all([healthRequest, modelRequest]);
  }, []);

  useEffect(() => { refreshStatus(); }, [refreshStatus]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: name === "location" ? value : Number(value) }));
    setResult(null);
  };

  const handlePredict = async () => {
    setBusy("predict");
    setError("");
    setNotice("");
    try {
      const response = await predictVendor(form);
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Prediction failed. Train the models and check the backend.");
    } finally {
      setBusy("");
    }
  };

  const handleAction = async (action) => {
    setBusy(action);
    setError("");
    setNotice("");
    try {
      const response = action === "train" ? await retrainModels() : await importDataset();
      setNotice(response.data.message || (action === "train" ? "Models trained and saved." : "Dataset imported."));
      if (action === "import") setNotice(`${response.data.message} ${response.data.inserted} inserted, ${response.data.updated} updated.`);
      await refreshStatus();
    } catch (err) {
      setError(err.response?.data?.message || "The requested operation failed.");
    } finally {
      setBusy("");
    }
  };

  const fields = [
    ["reliability", "Reliability", 0, 100], ["quality", "Quality", 0, 100],
    ["leadTime", "Delivery time (days, lower is better)", 2, 12],
    ["costEfficiency", "Cost efficiency", 0, 100],
    ["pastPerformance", "Past performance", 0, 100], ["scalability", "Scalability", 0, 100],
    ["customerSatisfaction", "Customer satisfaction", 0, 100],
    ["defectRate", "Defect rate (lower is better)", 0, 100],
    ["onTimeDelivery", "On-time delivery", 0, 100],
  ];
  const training = modelStatus?.training;
  const dataset = modelStatus?.dataset;

  return (
    <div className="vendor-container" style={{ minHeight: "calc(100vh - 2px)" }}>
      <div className="vendor-box" style={{ maxWidth: 1050 }}>
        <div className="vendor-header">
          <h2>Vendor Performance Models</h2>
          <span className="subtitle">Two trained regressors predict the dataset's vendor_score target.</span>
        </div>

        <section className="metrics-section" aria-label="System status">
          <h3>System and dataset status</h3>
          <p>MongoDB: <strong>{health?.database?.connected ? "Connected" : "Disconnected"}</strong>
            {health?.database?.database ? ` (${health.database.database})` : ""}</p>
          {dataset && <p>CSV: {dataset.rowsValid} valid of {dataset.rowsLoaded} rows; {dataset.rowsDropped} invalid; {dataset.duplicateRows} duplicates; {dataset.missingFeatureValues} feature values will be imputed.</p>}
          {modelStatus?.statusError && <p>{modelStatus.statusError}</p>}
          <p>Saved models: <strong>{modelStatus?.modelsReady ? "Ready for current dataset" : "Not trained for current dataset"}</strong></p>
          {training?.trainedAt && <p>Last trained: {new Date(training.trainedAt).toLocaleString()}</p>}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button type="button" className="predict-btn" disabled={!!busy} onClick={() => handleAction("train")}>
              {busy === "train" ? "Training…" : "Train / retrain models"}
            </button>
            <button type="button" className="predict-btn" disabled={!!busy || !health?.database?.connected} onClick={() => handleAction("import")}>
              {busy === "import" ? "Importing…" : "Import CSV vendors to MongoDB"}
            </button>
          </div>
          <p className="subtitle">Import uses stable CSV vendor IDs, so repeating it updates matching records instead of duplicating them. This dataset has no product category or vendor email fields.</p>
        </section>

        <div className="metrics-section">
          <h3>Vendor inputs</h3>
          <div className="form-group">
            <label htmlFor="vendor-location">Location</label>
            <input id="vendor-location" name="location" value={form.location} onChange={handleChange} />
          </div>
          <div className="sliders-grid">
            {fields.map(([name, label, min, max]) => (
              <div className="slider-group" key={name}>
                <div className="slider-header"><label htmlFor={name}>{label}</label><span className="slider-val">{form[name]}</span></div>
                <input id={name} type="range" min={min} max={max} step="1" name={name} value={form[name]} onChange={handleChange} className="slider" />
                <div className="slider-labels"><span>{min}</span><span>{max}</span></div>
              </div>
            ))}
          </div>
          <button type="button" className="predict-btn" disabled={!!busy || !modelStatus?.modelsReady} onClick={handlePredict} style={{ marginTop: 20, width: "100%" }}>
            {busy === "predict" ? "Predicting…" : "Compare both models"}
          </button>
          {!modelStatus?.modelsReady && <p className="subtitle">Train the models above before requesting predictions.</p>}
        </div>

        {result && <section className="metrics-section" aria-label="Model comparison">
          <h3>Prediction comparison</h3>
          <div className="stats-grid">
            {Object.entries(result.predictions || {}).map(([key, prediction]) => {
              const metrics = result.modelMetrics?.[key] || {};
              return <article className="stat-card" key={key} style={{ display: "block" }}>
                <h4>{labels[key] || key}</h4>
                <p style={{ fontSize: 28, fontWeight: 700 }}>{prediction.score} / 100</p>
                <p>{prediction.rating}</p>
                <p>Holdout MAE: {metrics.mae} · RMSE: {metrics.rmse} · R²: {metrics.r2}</p>
                <p>Test records: {metrics.testRows}</p>
              </article>;
            })}
          </div>
          <p className="subtitle">Scores are predictions of vendor_score. Evaluation metrics use a held-out split of the supplied CSV and do not establish performance on future real-world vendors.</p>
        </section>}

        {notice && <p role="status" className="subtitle">{notice}</p>}
        {error && <p role="alert" className="form-error">{error}</p>}
      </div>
    </div>
  );
}

export default Predict;
