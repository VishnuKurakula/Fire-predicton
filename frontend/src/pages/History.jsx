import React, { useEffect, useState } from "react";
import { predictionAPI } from "../services/api";
import RiskBadge from "../components/RiskBadge";

export default function History() {
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  const loadPage = (page) => {
    setLoading(true);
    predictionAPI
      .getHistory(page, 10)
      .then(({ data }) => {
        setRecords(data.records);
        setPagination(data.pagination);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPage(1);
  }, []);

  return (
    <main className="main-content">
      <h2>Prediction history</h2>
      <p>Every prediction you&apos;ve run, most recent first.</p>

      {loading ? (
        <p>Loading...</p>
      ) : records.length === 0 ? (
        <div className="empty-state">
          <p>No predictions yet.</p>
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Result</th>
                  <th>Probability</th>
                  <th>Risk level</th>
                  <th>Model</th>
                  <th>Key inputs</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r._id}>
                    <td className="mono">{new Date(r.createdAt).toLocaleString()}</td>
                    <td>{r.label}</td>
                    <td className="mono">{(r.probability * 100).toFixed(1)}%</td>
                    <td><RiskBadge riskLevel={r.riskLevel} /></td>
                    <td>{r.modelUsed}</td>
                    <td className="mono faint" style={{ fontSize: 12 }}>
                      Tem {r.inputData.Tem}° &middot; RH {r.inputData.RH}% &middot; WS {r.inputData.WS}m/s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex-between" style={{ marginTop: 16 }}>
            <span className="faint" style={{ fontSize: 13 }}>
              Page {pagination.page} of {pagination.pages} &middot; {pagination.total} total
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="btn btn-ghost btn-sm"
                disabled={pagination.page <= 1}
                onClick={() => loadPage(pagination.page - 1)}
              >
                Previous
              </button>
              <button
                className="btn btn-ghost btn-sm"
                disabled={pagination.page >= pagination.pages}
                onClick={() => loadPage(pagination.page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
