// src/pages/DashboardFreelancer.jsx
import "./pages.css";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar.jsx";
import Card from "../components/Card.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { api } from "../lib/api.js";
import { milestoneStats } from "../lib/store.js";

export default function DashboardFreelancer() {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadContracts() {
      try {
        const data = await api.listContracts();
        setContracts(data);
      } catch (error) {
        console.error('Failed to load contracts:', error);
      } finally {
        setLoading(false);
      }
    }
    loadContracts();
  }, []);

  return (
    <div className="page">
      <Navbar title="Freelancer Dashboard" backTo="/" />

      <div className="container">
        <h2 style={{ marginTop: 12, marginBottom: 0 }}>Assigned Contracts</h2>

        {loading ? (
          <div className="muted" style={{ marginTop: 20, textAlign: "center" }}>
            Loading contracts...
          </div>
        ) : contracts.length === 0 ? (
          <div className="muted" style={{ marginTop: 20, textAlign: "center" }}>
            No contracts assigned yet.
          </div>
        ) : (
          <div className="grid2" style={{ marginTop: 14 }}>
            {contracts.map((c) => {
              const s = milestoneStats(c);
              return (
                <Card key={c.id} title={c.title} right={<StatusBadge status={c.status} />}>
                  <div className="stack">
                    <div className="muted">
                      <div><b>Payment:</b> {c.paymentStatus}</div>
                      <div><b>Paid:</b> ₹{s.paidAmount} / ₹{s.total}</div>
                      <div>{c.paymentStatus === "LOCKED" ? "Payment Secured ✅" : "Waiting for client to lock payment"}</div>
                    </div>

                    <div className="h-row">
                      <Link className="btn-secondary" to={`/freelancer/sign/${c.id}`}>Sign</Link>
                      <Link className="btn-secondary" to={`/freelancer/submit/${c.id}`}>Submit Milestone</Link>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
