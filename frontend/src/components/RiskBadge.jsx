import React from "react";

const RISK_TO_CLASS = {
  "Very Low": 1,
  Low: 2,
  Moderate: 3,
  High: 4,
  "Very High": 5,
};

export default function RiskBadge({ riskLevel }) {
  const cls = RISK_TO_CLASS[riskLevel] || 3;
  return (
    <span className={`badge risk-badge-${cls}`}>
      <span className={`badge-dot risk-badge-${cls}`} style={{ background: "currentColor" }} />
      {riskLevel || "Unknown"}
    </span>
  );
}
