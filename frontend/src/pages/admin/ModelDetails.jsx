import React, { useEffect, useState } from "react";
import { adminAPI } from "../../services/api";

export default function ModelDetails() {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI
      .getModels()
      .then(({ data }) => setModels(data.models))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="main-content">
      <h2>Model details</h2>
      <p>Full history of training runs, most recent first.</p>

      {loading ? (
        <p>Loading...</p>
      ) : models.length === 0 ? (
        <div className="empty-state">
          <p>No models trained yet. Upload a dataset and train a model to see history here.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Trained on</th>
                <th>Best model</th>
                <th>Dataset</th>
                <th>Rows used</th>
                <th>Accuracy</th>
                <th>AUC</th>
                <th>Precision</th>
                <th>Recall</th>
              </tr>
            </thead>
            <tbody>
              {models.map((m) => (
                <tr key={m._id}>
                  <td className="mono">{new Date(m.trainedDate).toLocaleString()}</td>
                  <td>{m.modelName}</td>
                  <td>{m.datasetName}</td>
                  <td className="mono">{m.rowsUsed}</td>
                  <td className="mono">{m.accuracy}%</td>
                  <td className="mono">{m.auc}</td>
                  <td className="mono">{m.precision}</td>
                  <td className="mono">{m.recall}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
