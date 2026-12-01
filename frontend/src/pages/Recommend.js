import React, { useEffect, useState } from "react";
import { getRecommendation } from "../services/api";
import "./Dashboard.css"; // Reuse dashboard styles for cards

function Recommend() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const res = await getRecommendation();
        setVendors(res.data);
      } catch (err) {
        console.error("Fetch error:", err);
      }
      setLoading(false);
    };
    fetchVendors();
  }, []);

  const getScoreColor = (score) => {
    if (score >= 80) return "#00ff9f";
    if (score >= 60) return "#00eaff";
    if (score >= 40) return "#ffaa00";
    return "#ff4d4d";
  };

  // Group vendors by category and pick the top one for each
  const recommendations = vendors.reduce((acc, current) => {
    if (!acc[current.category] || current.performanceScore > acc[current.category].performanceScore) {
      acc[current.category] = current;
    }
    return acc;
  }, {});

  if (loading) {
    return <div className="dash-loading">Loading Recommendations...</div>;
  }

  return (
    <div className="dash-container" style={{ minHeight: 'calc(100vh - 2px)' }}>
      <div className="dash-content">
        <div className="dash-title">
          <h1>🏆 Vendor Recommendations</h1>
          <span>AI-curated top performers per category</span>
        </div>

        {Object.keys(recommendations).length === 0 ? (
          <div className="empty-dash">
            <div className="empty-icon">🤷‍♂️</div>
            <h3>No data available</h3>
            <p>Add some vendors to get smart AI recommendations.</p>
          </div>
        ) : (
          <div className="stats-grid">
            {Object.entries(recommendations).map(([category, vendor]) => (
              <div key={category} className="stat-card" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Best in {category}
                </div>
                <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{vendor.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px' }}>
                  <span className="mini-score" style={{ color: getScoreColor(vendor.performanceScore), borderColor: getScoreColor(vendor.performanceScore), backgroundColor: getScoreColor(vendor.performanceScore) + "22" }}>
                    Score: {vendor.performanceScore}
                  </span>
                </div>
                <div style={{ fontSize: '13px', marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ color: '#00eaff' }}>Reliability: {vendor.reliability}%</span>
                  <span style={{ color: '#00ff9f' }}>Quality: {vendor.quality}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Recommend;
