import React, { useState } from "react";
import { adminAPI } from "../../services/api";

export default function TrainModel() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTrain = async () => {
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const { data } = await adminAPI.trainModel();
      setResult(data.modelInfo);
    } catch (err) {
      setError(err.response?.data?.message || "Training failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="main-content">
      <h2>Train model</h2>
      <p>
        Train the model once for your dataset. After training, the best model is
        saved and used for all future predictions. Retraining is only needed if
        you upload a new dataset or want to improve the model.
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <button className="btn btn-primary" onClick={handleTrain} disabled={loading}>
          {loading ? "Training... this can take a minute" : "Start training"}
        </button>
        {loading && (
          <p className="faint" style={{ marginTop: 12, fontSize: 13 }}>
            Running 5 repetitions across 4 candidate models. Please keep this tab open.
          </p>
        )}
      </div>

      {result && (
        <div className="card">
          <div className="flex-between" style={{ marginBottom: 16 }}>
            <h3 style={{ margin: 0 }}>Training complete</h3>
            <span className="badge badge-role-admin">Best model: {result.modelName}</span>
          </div>

          <div className="grid grid-4" style={{ marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-label">Accuracy</div>
              <div className="stat-value">{result.accuracy}%</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">AUC</div>
              <div className="stat-value">{result.auc}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Precision</div>
              <div className="stat-value">{result.precision}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Recall</div>
              <div className="stat-value">{result.recall}</div>
            </div>
          </div>

          <h4 style={{ marginBottom: 10 }}>All candidate models</h4>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Accuracy</th>
                  <th>Precision</th>
                  <th>Recall</th>
                  <th>AUC</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(result.allResults || {}).map(([name, m]) => (
                  <tr key={name}>
                    <td>{name === result.modelName ? `${name} ★` : name}</td>
                    <td className="mono">{m.accuracy}%</td>
                    <td className="mono">{m.precision}</td>
                    <td className="mono">{m.recall}</td>
                    <td className="mono">{m.auc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
