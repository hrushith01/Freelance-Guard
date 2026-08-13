// src/pages/DashboardClient.jsx
import "./pages.css";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar.jsx";
import Card from "../components/Card.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { api } from "../lib/api.js";
import { milestoneStats } from "../lib/store.js";

export default function DashboardClient() {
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
      <Navbar title="Client Dashboard" backTo="/" />

      <div className="container">
        <div className="h-row" style={{ marginTop: 10 }}>
          <h2 style={{ margin: 0 }}>Contracts</h2>
          <Link to="/client/create" className="link">+ Create</Link>
        </div>

        {loading ? (
          <div className="muted" style={{ marginTop: 20, textAlign: "center" }}>
            Loading contracts...
          </div>
        ) : contracts.length === 0 ? (
          <div className="muted" style={{ marginTop: 20, textAlign: "center" }}>
            No contracts yet. <Link to="/client/create" className="link">Create your first contract</Link>
          </div>
        ) : (
          <div className="grid2" style={{ marginTop: 14 }}>
            {contracts.map((c) => {
              const s = milestoneStats(c);
              return (
                <Card key={c.id} title={c.title} right={<StatusBadge status={c.status} />}>
                  <div className="stack">
                    <div className="muted">
                      <div><b>Amount:</b> ₹{c.totalAmount}</div>
                      <div><b>Deadline:</b> {c.deadline}</div>
                      <div><b>Paid so far:</b> ₹{s.paidAmount} / ₹{s.total}</div>
                    </div>

                    <div className="h-row">
                      <Link className="btn-secondary" to={`/client/contract/${c.id}`}>View</Link>

                      {s.nextToReview ? (
                        <Link className="btn-secondary" to={`/client/review/${c.id}`}>Review Milestone</Link>
                      ) : (
                        <Link className="btn-secondary" to={`/client/sign/${c.id}`}>Sign</Link>
                      )}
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
