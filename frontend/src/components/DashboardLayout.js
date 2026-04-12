// ========================================
// DashboardLayout - Wraps all protected pages
// Includes sidebar + main content area
// ========================================

import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import "./DashboardLayout.css";

function DashboardLayout() {
  return (
    <div className="dashboard-layout">
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
