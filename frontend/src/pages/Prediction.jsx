import React, { useState } from "react";
import { predictionAPI } from "../services/api";
import RiskBadge from "../components/RiskBadge";

const FIELD_GROUPS = [
  {
    title: "Meteorological factors",
    fields: [
      { name: "Tem", label: "Daily average temperature", unit: "°C", placeholder: "e.g. 26.5" },
      { name: "RH", label: "Daily average relative humidity", unit: "%", placeholder: "e.g. 45" },
      { name: "Pre", label: "Daily accumulated precipitation", unit: "mm", placeholder: "e.g. 3.2" },
      { name: "WS", label: "Daily average wind speed", unit: "m/s", placeholder: "e.g. 4.1" },
    ],
  },
  {
    title: "Vegetation",
    fields: [
      { name: "NDVI", label: "Monthly NDVI", unit: "0–1", placeholder: "e.g. 0.45" },
    ],
  },
  {
    title: "Socioeconomic",
    fields: [
      { name: "Pop", label: "Population density", unit: "per km²", placeholder: "e.g. 850" },
      { name: "GDP", label: "Gross domestic product", unit: "10,000 yuan", placeholder: "e.g. 620" },
    ],
  },
  {
    title: "Anthropogenic distances",
    fields: [
      { name: "DS", label: "Distance from settlements", unit: "km", placeholder: "e.g. 1.5" },
      { name: "DCS", label: "Distance from county seats", unit: "km", placeholder: "e.g. 18" },
      { name: "DNH", label: "Distance from national highways", unit: "km", placeholder: "e.g. 12" },
      { name: "DPR", label: "Distance from provincial roads", unit: "km", placeholder: "e.g. 9" },
    ],
  },
  {
    title: "Topographic & calendar",
    fields: [
      { name: "Elevation", label: "Elevation", unit: "m", placeholder: "e.g. 1100" },
      { name: "SF", label: "Special festival day", unit: "1=weekday, 2=weekend, 3=holiday", placeholder: "1, 2, or 3" },
    ],
  },
];

const ALL_FIELDS = FIELD_GROUPS.flatMap((g) => g.fields.map((f) => f.name));

export default function Prediction() {
  const [form, setForm] = useState(Object.fromEntries(ALL_FIELDS.map((f) => [f, ""])));
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const { data } = await predictionAPI.predict(form);
      setResult(data.result);
    } catch (err) {
      setError(err.response?.data?.message || "Prediction failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="main-content">
      <h2>Run a fire-risk prediction</h2>
      <p>
        Enter conditions for a location and date. Values are scored by the
        currently deployed best-performing model.
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid" style={{ gridTemplateColumns: "1.3fr 1fr", alignItems: "start" }}>
        <form className="card" onSubmit={handleSubmit}>
          {FIELD_GROUPS.map((group) => (
            <div key={group.title} style={{ marginBottom: 20 }}>
              <h4 style={{ fontSize: 14, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-faint)", marginBottom: 12 }}>
                {group.title}
              </h4>
              <div className="grid grid-2">
                {group.fields.map((f) => (
                  <div className="field" key={f.name}>
                    <label>{f.label} <span className="faint">({f.unit})</span></label>
                    <input
                      type="number"
                      step="any"
                      name={f.name}
                      required
                      value={form[f.name]}
                      onChange={handleChange}
                      placeholder={f.placeholder}
                      className="mono-input"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Scoring..." : "Predict fire risk"}
          </button>
        </form>

        <div className="card" style={{ position: "sticky", top: 100 }}>
          <h3 style={{ marginTop: 0 }}>Result</h3>
          {!result && !loading && (
            <div className="empty-state" style={{ padding: "40px 10px" }}>
              <p>Submit the form to see a prediction here.</p>
            </div>
          )}
          {loading && (
            <div className="empty-state" style={{ padding: "40px 10px" }}>
              <div className="spinner" style={{ margin: "0 auto 12px" }} />
              <p>Running inference...</p>
            </div>
          )}
          {result && (
            <>
              <div style={{ marginBottom: 16 }}>
                <div className="stat-label">Prediction</div>
                <div className="stat-value" style={{ color: result.prediction === 1 ? "var(--ember)" : "var(--safe)" }}>
                  {result.label}
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <div className="stat-label">Probability</div>
                <div className="stat-value">{(result.probability * 100).toFixed(1)}%</div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <div className="stat-label">Risk level</div>
                <RiskBadge riskLevel={result.riskLevel} />
              </div>
              <div>
                <div className="stat-label">Model used</div>
                <p className="mono" style={{ color: "var(--text-primary)" }}>{result.modelUsed}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
