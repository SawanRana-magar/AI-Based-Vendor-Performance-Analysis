import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addVendor, predictVendor } from "../services/api";
import "./AddVendor.css";

const CATEGORIES = ["Technology", "Manufacturing", "Logistics", "Healthcare", "Retail", "Finance", "General"];

function AddVendor() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", category: "General", location: "India",
    reliability: 50, quality: 50, leadTime: 7, costEfficiency: 50,
    pastPerformance: 50, scalability: 50, customerSatisfaction: 50,
    defectRate: 5, onTimeDelivery: 90
  });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setPrediction(null);
  };

  const handlePredict = async () => {
    try {
      const values = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, key === "name" || key === "email" || key === "category" || key === "location" ? value : Number(value)]));
      const res = await predictVendor(values);
      setPrediction(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Prediction failed. Train the models and check the server.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name || !form.email) { setError("Name and email are required."); return; }
    setLoading(true);
    try {
      await addVendor({
        ...form,
        reliability: Number(form.reliability),
        quality: Number(form.quality),
        leadTime: Number(form.leadTime),
        costEfficiency: Number(form.costEfficiency),
        pastPerformance: Number(form.pastPerformance),
        scalability: Number(form.scalability),
        customerSatisfaction: Number(form.customerSatisfaction),
        defectRate: Number(form.defectRate),
        onTimeDelivery: Number(form.onTimeDelivery)
      });
      navigate("/vendors");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add vendor. Check server and model status.");
    }
    setLoading(false);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "#00ff9f";
    if (score >= 60) return "#00eaff";
    if (score >= 40) return "#ffaa00";
    return "#ff4d4d";
  };

  const Slider = ({ label, name, value, min = 0, max = 100 }) => (
    <div className="slider-group">
      <div className="slider-header">
        <span>{label}</span>
        <span className="slider-val">{value}</span>
      </div>
      <input
        type="range" min={min} max={max} name={name}
        value={value} onChange={handleChange}
        className="slider"
      />
      <div className="slider-labels"><span>{min}</span><span>{max}</span></div>
    </div>
  );

  return (
    <div className="vendor-container">
      <div className="vendor-box">
        <div className="vendor-header">
          <h2>Add New Vendor</h2>
          <span className="subtitle">Enter vendor details and performance metrics</span>
        </div>

        <form onSubmit={handleSubmit} className="vendor-form">
          <div className="form-row">
            <div className="form-group">
              <label>Vendor Name</label>
              <input type="text" name="name" placeholder="e.g. Acme Corp" value={form.name} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" placeholder="vendor@company.com" value={form.email} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label>Location (country)</label>
            <input type="text" name="location" placeholder="e.g. India" value={form.location} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select name="category" value={form.category} onChange={handleChange} className="select-input">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="metrics-section">
            <h3>📊 Performance Metrics</h3>
            <div className="sliders-grid">
              <Slider label="Reliability" name="reliability" value={form.reliability} />
              <Slider label="Quality" name="quality" value={form.quality} />
              <Slider label="Delivery Time in days (lower = better)" name="leadTime" value={form.leadTime} min={2} max={12} />
              <Slider label="Cost Efficiency" name="costEfficiency" value={form.costEfficiency} />
              <Slider label="Past Performance" name="pastPerformance" value={form.pastPerformance} />
              <Slider label="Scalability" name="scalability" value={form.scalability} />
              <Slider label="Customer Satisfaction" name="customerSatisfaction" value={form.customerSatisfaction} />
              <Slider label="Defect Rate % (lower = better)" name="defectRate" value={form.defectRate} />
              <Slider label="On-Time Delivery %" name="onTimeDelivery" value={form.onTimeDelivery} />
            </div>
          </div>

          <button type="button" className="predict-btn" onClick={handlePredict}>
            🤖 Preview AI Score
          </button>

          {prediction && <div className="stats-grid">
            {Object.entries(prediction.predictions || {}).map(([key, value]) => (
              <div className="stat-card" key={key}>
                <strong>{key === "random_forest" ? "Random Forest" : "Histogram Gradient Boosting"}</strong>
                <div className="score-number" style={{ color: getScoreColor(value.score) }}>{value.score} / 100</div>
                <span>{value.rating}</span>
              </div>
            ))}
          </div>}

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? "Adding..." : "✅ Add Vendor"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddVendor;
