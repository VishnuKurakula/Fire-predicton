import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminAPI } from "../../services/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, predictions: 0, models: 0 });

  useEffect(() => {
    Promise.all([adminAPI.getUsers(), adminAPI.getAllPredictions(1, 1), adminAPI.getModels()])
      .then(([u, p, m]) => {
        setStats({
          users: u.data.users.length,
          predictions: p.data.pagination.total,
          models: m.data.models.length,
        });
      })
      .catch(() => {});
  }, []);

  const links = [
    { to: "/admin/upload", title: "Upload dataset", desc: "Add a new fire-point dataset for training" },
    { to: "/admin/train", title: "Train model", desc: "Benchmark RF, XGBoost, SVM, and ANN and promote the best" },
    { to: "/admin/models", title: "Model details", desc: "Review accuracy, precision, recall, and AUC history" },
    { to: "/admin/users", title: "Users", desc: "View all registered accounts" },
    { to: "/admin/predictions", title: "Prediction logs", desc: "Every prediction run by every user" },
  ];

  return (
    <main className="main-content">
      <h2>Admin console</h2>
      <p>Upload a dataset once, train the model once, and use the saved model for all future predictions.</p>

      <div className="grid grid-3" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-label">Total users</div>
          <div className="stat-value">{stats.users}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total predictions</div>
          <div className="stat-value">{stats.predictions}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Training runs</div>
          <div className="stat-value">{stats.models}</div>
        </div>
      </div>

      <div className="grid grid-2">
        {links.map((l) => (
          <Link to={l.to} key={l.to} className="card" style={{ display: "block" }}>
            <h3 style={{ marginBottom: 6 }}>{l.title}</h3>
            <p style={{ marginBottom: 0 }}>{l.desc}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
