import React, { useState } from "react";
import axios from "axios";
import "./AddVendor.css";

function Predict() {
  const [form, setForm] = useState({
    reliability: 50, quality: 50, leadTime: 50, costEfficiency: 50,
    pastPerformance: 50, scalability: 50, customerSatisfaction: 50,
    defectRate: 5, onTimeDelivery: 90
  });
  const [prediction, setPrediction] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setPrediction(null);
  };

  const handlePredict = async () => {
    try {
      const { reliability, quality, leadTime, costEfficiency, pastPerformance, scalability, customerSatisfaction, defectRate, onTimeDelivery } = form;
      const res = await axios.post("http://localhost:5000/ml/predict", {
        reliability: Number(reliability), 
        quality: Number(quality),
        leadTime: Number(leadTime), 
        costEfficiency: Number(costEfficiency),
        pastPerformance: Number(pastPerformance),
        scalability: Number(scalability),
        customerSatisfaction: Number(customerSatisfaction),
        defectRate: Number(defectRate),
        onTimeDelivery: Number(onTimeDelivery)
      });
      setPrediction(res.data);
    } catch {
      alert("Prediction failed. Make sure the server is running.");
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "#00ff9f";
    if (score >= 60) return "#00eaff";
    if (score >= 40) return "#ffaa00";
    return "#ff4d4d";
  };

  const Slider = ({ label, name, value }) => (
    <div className="slider-group">
      <div className="slider-header">
        <span>{label}</span>
        <span className="slider-val">{value}</span>
      </div>
      <input
        type="range" min="0" max="100" name={name}
        value={value} onChange={handleChange}
        className="slider"
      />
      <div className="slider-labels"><span>0</span><span>100</span></div>
    </div>
  );

  return (
    <div className="vendor-container" style={{ minHeight: 'calc(100vh - 2px)' }}>
      <div className="vendor-box">
        <div className="vendor-header">
          <h2>AI Performance Prediction</h2>
          <span className="subtitle">Simulate AI vendor scoring without saving to the database.</span>
        </div>

        <div className="metrics-section">
          <h3>📊 Adjust Parameters</h3>
          <div className="sliders-grid">
            <Slider label="Reliability" name="reliability" value={form.reliability} />
            <Slider label="Quality" name="quality" value={form.quality} />
            <Slider label="Delivery Time (lower = better)" name="leadTime" value={form.leadTime} />
            <Slider label="Cost Efficiency" name="costEfficiency" value={form.costEfficiency} />
            <Slider label="Past Performance" name="pastPerformance" value={form.pastPerformance} />
            <Slider label="Scalability" name="scalability" value={form.scalability} />
            <Slider label="Customer Satisfaction" name="customerSatisfaction" value={form.customerSatisfaction} />
            <Slider label="Defect Rate % (lower = better)" name="defectRate" value={form.defectRate} />
            <Slider label="On-Time Delivery %" name="onTimeDelivery" value={form.onTimeDelivery} />
          </div>
        </div>

        <button type="button" className="predict-btn" onClick={handlePredict} style={{ marginTop: '20px', width: '100%' }}>
          🤖 Run AI Model
        </button>

        {prediction && (
          <div className="prediction-card" style={{ marginTop: '20px' }}>
            <div className="score-circle" style={{ borderColor: getScoreColor(prediction.score) }}>
              <span className="score-number" style={{ color: getScoreColor(prediction.score) }}>{prediction.score}</span>
              <span className="score-label">/ 100</span>
            </div>
            <div className="prediction-details">
              <div className="rating-badge" style={{ backgroundColor: getScoreColor(prediction.score) + "22", color: getScoreColor(prediction.score), border: `1px solid ${getScoreColor(prediction.score)}` }}>
                {prediction.rating}
              </div>
              {prediction.breakdown && (
                <div className="breakdown-grid">
                  {Object.entries(prediction.breakdown).map(([key, val]) => (
                    <div key={key} className="breakdown-item">
                      <span>{key.replace("_", " ").replace(/\b\w/g, char => char.toUpperCase())}</span>
                      <span>{val}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Predict;
