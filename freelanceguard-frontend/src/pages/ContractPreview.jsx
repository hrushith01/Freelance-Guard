// src/pages/ContractPreview.jsx
import "./pages.css";
import { Link, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar.jsx";
import Card from "../components/Card.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { api } from "../lib/api.js";
import { milestoneStats } from "../lib/store.js";

export default function ContractPreview() {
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
        <Navbar title="Contract Preview" backTo="/client" />
        <div className="container-narrow">
          <div className="muted" style={{ textAlign: "center", marginTop: 20 }}>Loading contract...</div>
        </div>
      </div>
    );
  }

  if (!c) {
    return (
      <div className="page">
        <Navbar title="Contract Preview" backTo="/client" />
        <div className="container-narrow">
          <div className="muted">Contract not found.</div>
        </div>
      </div>
    );
  }

  const stats = milestoneStats(c);

  return (
    <div className="page">
      <Navbar title="Contract Preview" backTo="/client" />

      <div className="container-narrow">
        <div className="stack" style={{ marginTop: 12 }}>
          <Card
            title="Step 2 — Generated Contract"
            right={<StatusBadge status={c.status} />}
          >
            <div className="stack">
              <div className="muted">
                <div><b>Project:</b> {c.title}</div>
                <div><b>Total Amount:</b> ₹{c.totalAmount}</div>
                <div><b>Deadline:</b> {c.deadline}</div>
                <div><b>Revisions:</b> {c.revisionCount}</div>
                <div><b>IP Ownership:</b> {c.ipOwnership}</div>
                <div><b>Freelancer:</b> {c.freelancerEmail}</div>
              </div>

              <div className="kpi">
                <div className="kpi-item">Paid: ₹{stats.paidAmount} / ₹{stats.total}</div>
                <div className="kpi-item">Approved Milestones: {stats.approvedCount} / 5</div>
                <div className="kpi-item">Payment: {c.paymentStatus}</div>
              </div>

              <div className="hr" />

              <div className="stack">
                <h4 style={{ margin: 0 }}>Key Clauses</h4>
                <ul className="muted" style={{ margin: 0, paddingLeft: 18 }}>
                  {(c.keyClauses || []).map((k, idx) => (
                    <li key={idx}>{k}</li>
                  ))}
                </ul>
              </div>

              <div className="hr" />

              <div className="stack">
                <h4 style={{ margin: 0 }}>Milestones (5)</h4>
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

                <div className="small">
                  Only <b>approved</b> milestones are paid. Unpaid milestones expire after deadline.
                </div>
              </div>

              <div className="h-row">
                <Link className="btn-secondary" to={`/client/sign/${id}`}>
                  Client Sign (Step 3)
                </Link>
                <Link className="btn-secondary" to={`/freelancer/sign/${id}`}>
                  Freelancer Sign (Demo)
                </Link>
              </div>
            </div>
          </Card>

          <Card title="Contract Text (AI-ready demo)">
            <pre style={{ whiteSpace: "pre-wrap", margin: 0, fontSize: 12, color: "#374151" }}>
              {c.contractText || "—"}
            </pre>
          </Card>
        </div>
      </div>
    </div>
  );
}
