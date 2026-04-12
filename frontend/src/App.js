import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import VendorList from "./pages/VendorList";
import AddVendor from "./pages/AddVendor";
import DashboardLayout from "./components/DashboardLayout";
import Predict from "./pages/Predict";
import Recommend from "./pages/Recommend";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected Routes inside Layout */}
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/vendors" element={<VendorList />} />
          <Route path="/add-vendor" element={<AddVendor />} />
          <Route path="/predict" element={<Predict />} />
          <Route path="/recommend" element={<Recommend />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;