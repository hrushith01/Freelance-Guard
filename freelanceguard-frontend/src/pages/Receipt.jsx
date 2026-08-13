// src/pages/Receipt.jsx
import "./pages.css";
import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar.jsx";
import Card from "../components/Card.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { api } from "../lib/api.js";
import { milestoneStats } from "../lib/store.js";

export default function Receipt() {
  const { id } = useParams();
  const [c, setContract] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadContract() {
      try {
        const contract = await api.getContract(id);
        setContract(contract);
      } catch (error) {
        console.error('Failed to load contract:', error);
      } finally {
        setLoading(false);
      }
    }
    loadContract();
  }, [id]);

  if (loading) {
    return (
      <div className="page">
        <Navbar title="Receipt" backTo="/client" />
        <div className="container-narrow">
          <div className="muted" style={{ textAlign: "center", marginTop: 20 }}>Loading...</div>
        </div>
      </div>
    );
  }

  if (!c) {
    return (
      <div className="page">
        <Navbar title="Receipt" backTo="/client" />
        <div className="container-narrow">
          <div className="muted">Contract not found.</div>
        </div>
      </div>
    );
  }

  const stats = milestoneStats(c);

  const receiptType =
    c.paymentStatus === "REFUNDED"
      ? "REFUNDED"
      : stats.paidAmount > 0
        ? "PARTIAL/PAID"
        : "—";

  return (
    <div className="page">
      <Navbar title="Receipt & Record" backTo="/client" />

      <div className="container-narrow">
        <div className="stack" style={{ marginTop: 12 }}>
          <Card
            title="Step 9 — Final Record"
            right={<StatusBadge status={c.paymentStatus === "REFUNDED" ? "REFUNDED" : c.status} />}
          >
            <div className="stack">
              <div className="muted">
                <div><b>Contract ID:</b> {c.id}</div>
                <div><b>Project:</b> {c.title}</div>
                <div><b>Total:</b> ₹{c.totalAmount}</div>
                <div><b>Paid:</b> ₹{stats.paidAmount}</div>
                <div><b>Status:</b> {c.status}</div>
                <div><b>Payment:</b> {c.paymentStatus}</div>
                <div><b>Receipt:</b> {receiptType}</div>
              </div>

              <div className="hr" />

              <h4 style={{ margin: 0 }}>Milestone Breakdown</h4>
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Title</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Payout</th>
                  </tr>
                </thead>
                <tbody>
                  {(c.milestones || []).map((m) => (
                    <tr key={m.index}>
                      <td>{m.index}</td>
                      <td>{m.title}</td>
                      <td>₹{m.amount}</td>
                      <td>{m.status}</td>
                      <td>{m.payoutStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="h-row">
                <button className="btn-secondary">Download Receipt (later)</button>
                <button className="btn-secondary">Download Contract (later)</button>
              </div>

              <Link to="/client" className="link">
                Back to Dashboard
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
