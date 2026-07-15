import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { predictionAPI } from "../services/api";
import RiskBadge from "../components/RiskBadge";

export default function Dashboard() {
  const { user } = useAuth();
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    predictionAPI
      .getHistory(1, 5)
      .then(({ data }) => setRecent(data.records))
      .catch(() => setRecent([]))
      .finally(() => setLoading(false));
  }, []);

  const fireCount = recent.filter((r) => r.prediction === 1).length;

  return (
    <main className="main-content">
      <h2>Welcome back, {user?.name?.split(" ")[0]}</h2>
      <p>Here&apos;s a quick look at your recent fire-risk predictions.</p>

      <div className="grid grid-3" style={{ marginTop: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Recent predictions</div>
          <div className="stat-value">{recent.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Fire risk flagged</div>
          <div className="stat-value" style={{ color: "var(--ember)" }}>{fireCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Account role</div>
          <div className="stat-value" style={{ fontSize: 18, textTransform: "capitalize" }}>{user?.role}</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <div className="flex-between">
          <h3 style={{ margin: 0 }}>Recent activity</h3>
          <Link to="/predict" className="btn btn-primary btn-sm">New prediction</Link>
        </div>

        {loading ? (
          <p style={{ marginTop: 16 }}>Loading...</p>
        ) : recent.length === 0 ? (
          <div className="empty-state">
            <p>No predictions yet. Run your first fire-risk prediction to see it here.</p>
            <Link to="/predict" className="btn btn-primary" style={{ marginTop: 12 }}>Run a prediction</Link>
          </div>
        ) : (
          <div className="table-wrap" style={{ marginTop: 16 }}>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Result</th>
                  <th>Probability</th>
                  <th>Risk level</th>
                  <th>Model</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={r._id}>
                    <td className="mono">{new Date(r.createdAt).toLocaleString()}</td>
                    <td>{r.label}</td>
                    <td className="mono">{(r.probability * 100).toFixed(1)}%</td>
                    <td><RiskBadge riskLevel={r.riskLevel} /></td>
                    <td>{r.modelUsed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
