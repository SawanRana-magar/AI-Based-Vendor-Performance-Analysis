// ========================================
// Navbar Component
// Top navigation bar with sidebar for the dashboard
// ========================================

import React, { useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: "📊" },
    { path: "/vendors", label: "Vendors", icon: "🏢" },
    { path: "/add-vendor", label: "Add Vendor", icon: "➕" },
    { path: "/predict", label: "AI Predict", icon: "🤖" },
    { path: "/recommend", label: "Recommend", icon: "🏆" },
  ];

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* Logo / Brand */}
      <div className="sidebar-brand">
        <div className="brand-icon">⚡</div>
        {!collapsed && (
          <div className="brand-text">
            <span className="brand-name">VendorAI</span>
            <span className="brand-tagline">Performance System</span>
          </div>
        )}
        <button
          className="collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand" : "Collapse"}
        >
          {collapsed ? "›" : "‹"}
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
            title={collapsed ? item.label : ""}
          >
            <span className="nav-icon">{item.icon}</span>
            {!collapsed && <span className="nav-label">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          <span>🚪</span>
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}

export default Navbar;
