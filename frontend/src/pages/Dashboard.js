import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllVendors, getDashboardStats } from "../services/api";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, PointElement,
  LineElement, ArcElement, RadialLinearScale, RadarController, Title, Tooltip, Legend, Filler
} from "chart.js";
import { Bar, Doughnut, Radar } from "react-chartjs-2";
import "./Dashboard.css";

ChartJS.register(
  CategoryScale, LinearScale, BarElement, PointElement,
  LineElement, ArcElement, RadialLinearScale, RadarController, Title, Tooltip, Legend, Filler
);

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, vendorsRes] = await Promise.all([
          getDashboardStats(),
          getAllVendors()
        ]);
        setStats(statsRes.data);
        setVendors(vendorsRes.data);
      } catch (err) {
        console.error("Dashboard data error:", err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const getScoreColor = (score) => {
    if (score >= 80) return "#00ff9f";
    if (score >= 60) return "#00eaff";
    if (score >= 40) return "#ffaa00";
    return "#ff4d4d";
  };

  // Chart data
  const topVendors = vendors.slice(0, 8);

  const barData = {
    labels: topVendors.map(v => v.name.length > 10 ? v.name.slice(0, 10) + "…" : v.name),
    datasets: [{
      label: "AI Performance Score",
      data: topVendors.map(v => v.performanceScore),
      backgroundColor: topVendors.map(v => getScoreColor(v.performanceScore) + "88"),
      borderColor: topVendors.map(v => getScoreColor(v.performanceScore)),
      borderWidth: 2,
      borderRadius: 8,
    }]
  };

  const pieData = {
    labels: stats?.categories?.map(c => c.name) || [],
    datasets: [{
      data: stats?.categories?.map(c => c.count) || [],
      backgroundColor: ["#00eaff88", "#5b86e588", "#00ff9f88", "#ffaa0088", "#ff4d4d88", "#a855f788", "#f97316aa"],
      borderColor: ["#00eaff", "#5b86e5", "#00ff9f", "#ffaa00", "#ff4d4d", "#a855f7", "#f97316"],
      borderWidth: 2,
    }]
  };

  const topThree = topVendors.slice(0, 3);
  const radarData = {
    labels: [
      "Reliability", "Quality", "Cost Eff.", "Delivery Time (-)",
      "Past Perf.", "Scalability", "Cust. Sat.", "Defect Rate (-)", "On-Time Del."
    ],
    datasets: topThree.map((v, idx) => {
      const colors = ["#00eaff", "#00ff9f", "#f97316"];
      const bgColors = ["#00eaff44", "#00ff9f44", "#f9731644"];
      return {
        label: v.name,
        data: [
          v.reliability, v.quality, v.costEfficiency, 100 - (v.leadTime||0),
          v.pastPerformance||0, v.scalability||0, v.customerSatisfaction||0, 100 - (v.defectRate||0), v.onTimeDelivery||0
        ],
        borderColor: colors[idx],
        backgroundColor: bgColors[idx],
        borderWidth: 2,
      };
    })
  };

  const stackedBarData = {
    labels: topVendors.map(v => v.name.length > 10 ? v.name.slice(0, 10) + "…" : v.name),
    datasets: [
      { label: "Reliability", data: topVendors.map(v => v.reliability), backgroundColor: "#5b86e5" },
      { label: "Quality", data: topVendors.map(v => v.quality), backgroundColor: "#00ff9f" },
      { label: "Cost Eff.", data: topVendors.map(v => v.costEfficiency), backgroundColor: "#f97316" },
      { label: "Cust. Sat.", data: topVendors.map(v => v.customerSatisfaction || 0), backgroundColor: "#a855f7" }
    ]
  };

  const stackedOptions = {
    responsive: true,
    plugins: {
      legend: { labels: { color: "rgba(255,255,255,0.7)" } },
    },
    scales: {
      x: { stacked: true, ticks: { color: "rgba(255,255,255,0.5)" }, grid: { display: false } },
      y: { stacked: true, ticks: { color: "rgba(255,255,255,0.5)" }, grid: { color: "rgba(255,255,255,0.05)" } }
    }
  };

  const radarOptions = {
    responsive: true,
    scales: {
      r: {
        angleLines: { color: "rgba(255,255,255,0.1)" },
        grid: { color: "rgba(255,255,255,0.1)" },
        pointLabels: { color: "rgba(255,255,255,0.7)", font: { size: 11 } },
        ticks: { display: false, min: 0, max: 100 }
      }
    },
    plugins: { legend: { labels: { color: "rgba(255,255,255,0.7)" } } }
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { labels: { color: "rgba(255,255,255,0.7)", font: { size: 12 } } },
      tooltip: { backgroundColor: "rgba(0,0,0,0.8)" }
    },
    scales: {
      x: { ticks: { color: "rgba(255,255,255,0.5)" }, grid: { color: "rgba(255,255,255,0.05)" } },
      y: { ticks: { color: "rgba(255,255,255,0.5)" }, grid: { color: "rgba(255,255,255,0.05)" }, min: 0, max: 100 }
    }
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: { position: "bottom", labels: { color: "rgba(255,255,255,0.7)", font: { size: 12 }, padding: 16 } },
    }
  };

  if (loading) {
    return (
      <div className="dash-container" style={{ minHeight: 'calc(100vh - 2px)' }}>
        <div className="dash-loading">Loading Dashboard... 🔄</div>
      </div>
    );
  }

  return (
    <div className="dash-container" style={{ minHeight: 'calc(100vh - 2px)' }}>
      <div className="dash-content">
        <div className="dash-title">
          <h1>Performance Dashboard</h1>
          <span>AI-powered vendor analytics & insights</span>
        </div>

        {/* STAT CARDS */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🏢</div>
            <div className="stat-info">
              <div className="stat-val">{stats?.total ?? 0}</div>
              <div className="stat-label">Total Vendors</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <div className="stat-val avg-score-value" style={{ color: getScoreColor(stats?.avgScore ?? 0) }}>
                {stats?.avgScore ?? 0}<span>/100</span>
              </div>
              <div className="stat-label">Avg AI Score</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏆</div>
            <div className="stat-info">
              <div className="stat-val" style={{ fontSize: "16px" }}>
                {stats?.topVendor?.name ?? "—"}
              </div>
              <div className="stat-label">Top Vendor</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📁</div>
            <div className="stat-info">
              <div className="stat-val">{stats?.categories?.length ?? 0}</div>
              <div className="stat-label">Categories</div>
            </div>
          </div>
        </div>

        {vendors.length === 0 ? (
          <div className="empty-dash">
            <div className="empty-icon">🏭</div>
            <h3>No vendors yet</h3>
            <p>Add your first vendor to see analytics and AI-powered performance scores.</p>
            <button className="add-btn-dash" onClick={() => navigate("/add-vendor")}>+ Add First Vendor</button>
          </div>
        ) : (
          <>
            {/* CHARTS ROW 1 */}
            <div className="charts-grid">
              <div className="chart-card">
                <h3>Top Vendor Scores</h3>
                <Bar data={barData} options={chartOptions} />
              </div>
              <div className="chart-card">
                <h3>Vendor by Category</h3>
                <Doughnut data={pieData} options={pieOptions} />
              </div>
            </div>

            {/* CHARTS ROW 2 */}
            <div className="charts-grid">
              <div className="chart-card">
                <h3>Multi-Dimensional Comparison</h3>
                <Radar data={radarData} options={radarOptions} />
              </div>
              <div className="chart-card">
                <h3>Component Metrics (Stacked)</h3>
                <Bar data={stackedBarData} options={stackedOptions} />
              </div>
            </div>

            {/* TOP 5 TABLE */}
            <div className="top-table-card">
              <h3>🏅 Top Performing Vendors</h3>
              <table className="mini-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>AI Score</th>
                    <th>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.slice(0, 5).map((v, i) => {
                    const color = getScoreColor(v.performanceScore);
                    const rating = v.performanceScore >= 80 ? "Excellent" : v.performanceScore >= 60 ? "Good" : v.performanceScore >= 40 ? "Average" : "Poor";
                    return (
                      <tr key={v._id}>
                        <td style={{ color: "rgba(255,255,255,0.4)" }}>#{i + 1}</td>
                        <td>{v.name}</td>
                        <td><span className="mini-cat">{v.category}</span></td>
                        <td className="mini-score-cell">
                          <span className="mini-score prominent-mini-score" style={{ color, borderColor: color, backgroundColor: color + "22" }}>
                            {v.performanceScore}
                          </span>
                          <span className="mini-score-scale">/ 100</span>
                        </td>
                        <td style={{ color }}>{rating}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
