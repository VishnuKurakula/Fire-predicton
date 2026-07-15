import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <main className="main-content">
      <section className="hero">
        <div className="eyebrow">● Random Forest &middot; AUC 0.953 &middot; 88.3% accuracy</div>
        <h1>Know where the next forest fire ignites, before it does.</h1>
        <p className="lede">
          Ember turns meteorological, topographic, vegetation, and
          socioeconomic signals into a single fire-risk probability —
          powered by the same Random Forest architecture that outperformed
          XGBoost, SVM, and ANN in peer-reviewed research on two decades of
          MODIS fire-point data.
        </p>
        <div className="hero-actions">
          <Link to={user ? "/predict" : "/register"} className="btn btn-primary">
            Run a prediction
          </Link>
          <Link to={user ? "/dashboard" : "/login"} className="btn btn-ghost">
            {user ? "Go to dashboard" : "Log in"}
          </Link>
        </div>

        <div className="feature-row">
          <div className="feature-cell">
            <div className="num">01 — Input</div>
            <h3 style={{ fontSize: 18 }}>13 driving factors</h3>
            <p>
              Temperature, humidity, wind, precipitation, NDVI, population,
              GDP, distance to settlements and roads, elevation, and holiday
              calendar — the drivers proven significant across Pearson,
              logistic regression, and Random Forest screening.
            </p>
          </div>
          <div className="feature-cell">
            <div className="num">02 — Model</div>
            <h3 style={{ fontSize: 18 }}>Best-of-four selection</h3>
            <p>
              Random Forest, XGBoost, SVM, and ANN are trained and
              benchmarked on every upload. The model with the highest AUC is
              promoted automatically for prediction.
            </p>
          </div>
          <div className="feature-cell">
            <div className="num">03 — Output</div>
            <h3 style={{ fontSize: 18 }}>Actionable risk grade</h3>
            <p>
              Every prediction returns a fire/no-fire call, a calibrated
              probability, and a five-level risk grade — from Very Low to
              Very High — ready for zoning and patrol decisions.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
