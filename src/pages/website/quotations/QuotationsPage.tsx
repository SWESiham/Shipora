import { useState } from "react";
import { AirFreightForm } from './AirFreightForm'
import "./RequestQuotation.css";

type FreightMode = "air" | "sea" | "land";

export const QuotationsPage = () => {
  const [activeMode, setActiveMode] = useState<FreightMode>("air");

  return (
    <div className="quotation-page">
      <div className="quotation-hero">
        <h1>Shipora Pricing</h1>
        <p>All Modes in one Platform</p>

        <div className="mode-tabs">
          <button
            type="button"
            className={`mode-tab ${activeMode === "air" ? "active" : ""}`}
            onClick={() => setActiveMode("air")}
          >
            Air
          </button>
          <button
            type="button"
            className={`mode-tab ${activeMode === "sea" ? "active" : ""}`}
            onClick={() => setActiveMode("sea")}
          >
            Sea
          </button>
          <button
            type="button"
            className={`mode-tab ${activeMode === "land" ? "active" : ""}`}
            onClick={() => setActiveMode("land")}
          >
            Land
          </button>
        </div>
      </div>

      <div className="quotation-card">
        <div className="quotation-card-header">
          <h2>Request Quotation</h2>
          <span>Let&apos;s talk! Get in touch today.</span>
        </div>

        {activeMode === "air" && <AirFreightForm />}

        {activeMode === "sea" && (
          <div style={{ textAlign: "center", padding: "3rem 1rem", color: "#64748b" }}>
            <h3>Sea Freight Form</h3>
            <p>Coming next...</p>
          </div>
        )}

        {activeMode === "land" && (
          <div style={{ textAlign: "center", padding: "3rem 1rem", color: "#64748b" }}>
            <h3>Land Freight Form</h3>
            <p>Coming next...</p>
          </div>
        )}

        <p className="quotation-footer-note">A Shipping expert will get back to you shortly</p>
      </div>
    </div>
  );
};