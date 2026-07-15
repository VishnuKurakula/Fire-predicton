import React, { useState } from "react";
import { Link } from "react-router-dom";
import { adminAPI } from "../../services/api";

export default function UploadDataset() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!file) {
      setError("Please choose a .csv or .xlsx file first");
      return;
    }

    const formData = new FormData();
    formData.append("dataset", file);

    setLoading(true);
    try {
      const { data } = await adminAPI.uploadDataset(formData);
      setMessage(`"${data.originalName}" uploaded successfully. You can now train the model.`);
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="main-content narrow">
      <h2>Upload dataset</h2>
      <p>
        Upload a fire-point dataset (.csv or .xlsx) containing the 13 main
        driver columns (Tem, RH, Pre, WS, NDVI, Pop, GDP, DS, DCS, DNH, DPR,
        SF, Elevation) plus the target column <code className="mono">Y</code>.
      </p>

      {message && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="alert alert-success">{message}</div>
          <Link to="/admin/train" className="btn btn-primary">
            Go to Train Model
          </Link>
        </div>
      )}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Dataset file</label>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={(e) => setFile(e.target.files[0])}
            />
            <div className="hint">Max size 50MB. Stored inside python_scripts/ per the project architecture.</div>
          </div>
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Uploading..." : "Upload dataset"}
          </button>
        </form>
      </div>
    </main>
  );
}
