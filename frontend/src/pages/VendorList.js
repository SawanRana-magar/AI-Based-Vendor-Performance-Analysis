import React, { useEffect, useState } from "react";
import { deleteVendor, getAllVendors } from "../services/api";
import "./AddVendor.css";

function VendorList() {
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const fetchVendors = async () => {
    try {
      const res = await getAllVendors();
      setVendors(res.data);
    } catch {
      console.error("Failed to fetch vendors");
    }
    setLoading(false);
  };

  useEffect(() => { fetchVendors(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this vendor?")) return;
    try {
      await deleteVendor(id);
      fetchVendors();
    } catch {
      alert("Failed to delete vendor.");
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "#00ff9f";
    if (score >= 60) return "#00eaff";
    if (score >= 40) return "#ffaa00";
    return "#ff4d4d";
  };

  const filtered = vendors.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.category.toLowerCase().includes(search.toLowerCase()) ||
    v.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="vendor-list-container">
      <div className="vendor-list-header">
        <div>
          <h2>🏢 Vendor List</h2>
          <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px" }}>
            {vendors.length} vendor{vendors.length !== 1 ? "s" : ""} found
          </span>
        </div>
        <div className="header-actions">
          <input
            className="search-input"
            type="text"
            placeholder="Search vendors..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="vendor-table-wrap">
        {loading ? (
          <div className="empty-state"><p>Loading...</p></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <span style={{ fontSize: "40px" }}>🏭</span>
            <p>No vendors found. Add one to get started!</p>
          </div>
        ) : (
          <table className="vendor-table">
            <thead>
              <tr>
                <th>Vendor Name</th>
                <th className="ai-score-heading">AI Score <span>/ 100</span></th>
                <th>Category</th>
                <th>Reliability</th>
                <th>Quality</th>
                <th>Cost Eff.</th>
                <th>Past Perf.</th>
                <th>Scalability</th>
                <th>Cust. Sat.</th>
                <th>Defect Rate</th>
                <th>On-Time Del.</th>
                <th>Delivery Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(v => (
                <tr key={v._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{v.name}</div>
                    <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>{v.email}</div>
                  </td>
                  <td className="ai-score-cell">
                    <span className="score-pill ai-score-pill" style={{
                      backgroundColor: getScoreColor(v.performanceScore) + "22",
                      color: getScoreColor(v.performanceScore),
                      border: `1px solid ${getScoreColor(v.performanceScore)}`
                    }}>
                      {v.performanceScore}
                    </span>
                    <span className="ai-score-scale">/ 100</span>
                  </td>
                  <td><span className="cat-badge">{v.category}</span></td>
                  <td>{v.reliability}%</td>
                  <td>{v.quality}%</td>
                  <td>{v.costEfficiency}%</td>
                  <td>{v.pastPerformance}%</td>
                  <td>{v.scalability}%</td>
                  <td>{v.customerSatisfaction}%</td>
                  <td>{v.defectRate}%</td>
                  <td>{v.onTimeDelivery}%</td>
                  <td>{v.leadTime} days</td>
                  <td>
                    <div className="action-btns">
                      <button className="del-btn" onClick={() => handleDelete(v._id)}>🗑 Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default VendorList;
