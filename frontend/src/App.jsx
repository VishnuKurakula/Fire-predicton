import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Prediction from "./pages/Prediction";
import History from "./pages/History";
import Profile from "./pages/Profile";

import AdminDashboard from "./pages/admin/AdminDashboard";
import UploadDataset from "./pages/admin/UploadDataset";
import TrainModel from "./pages/admin/TrainModel";
import ModelDetails from "./pages/admin/ModelDetails";
import Users from "./pages/admin/Users";
import PredictionLogs from "./pages/admin/PredictionLogs";

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/predict" element={<ProtectedRoute><Prediction /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/upload" element={<AdminRoute><UploadDataset /></AdminRoute>} />
        <Route path="/admin/train" element={<AdminRoute><TrainModel /></AdminRoute>} />
        <Route path="/admin/models" element={<AdminRoute><ModelDetails /></AdminRoute>} />
        <Route path="/admin/users" element={<AdminRoute><Users /></AdminRoute>} />
        <Route path="/admin/predictions" element={<AdminRoute><PredictionLogs /></AdminRoute>} />

        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  );
}
