// src/pages/ReviewWork.jsx
import "./pages.css";
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar.jsx";
import Card from "../components/Card.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { api } from "../lib/api.js";
import { isDeadlineCrossed, milestoneStats } from "../lib/store.js";

export default function ReviewWork() {
  const { id } = useParams();
  const nav = useNavigate();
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
        <Navbar title="Review Milestone" backTo="/client" />
        <div className="container-narrow">
          <div className="muted" style={{ textAlign: "center", marginTop: 20 }}>Loading...</div>
        </div>
      </div>
    );
  }

  if (!c) {
    return (
      <div className="page">
        <Navbar title="Review Milestone" backTo="/client" />
        <div className="container-narrow">
          <div className="muted">Contract not found.</div>
        </div>
      </div>
    );
  }

  const stats = milestoneStats(c);
  const deadlineCrossed = isDeadlineCrossed(c.deadline);
  const next = (c.milestones || []).find((m) => m.status === "SUBMITTED") || null;

  async function approveMilestone() {
    if (!next) return alert("No submitted milestone to approve.");
    if (c.paymentStatus !== "LOCKED") return alert("Escrow is not locked.");

    try {
      await api.approveMilestone(next.id, "Approved");
      alert(`Approved milestone ${next.index}. Paid ₹${next.amount}.`);
      nav(`/client/contract/${id}`);
    } catch (error) {
      console.error('Failed to approve milestone:', error);
      alert('Failed to approve milestone. Please try again.');
    }
  }

  async function requestChanges() {
    if (!next) return alert("No submitted milestone to review.");

    try {
      const result = await api.requestChanges(next.id, "Please revise this milestone and resubmit.");

      if (result.refunded) {
        alert("Deadline crossed. Unpaid milestones expired. Refund initiated.");
        nav(`/client/receipt/${id}`);
      } else {
        alert(`Changes requested for milestone ${next.index}.`);
        nav(`/client/contract/${id}`);
      }
    } catch (error) {
      console.error('Failed to request changes:', error);
      alert('Failed to request changes. Please try again.');
    }
  }

  return (
    <div className="page">
      <Navbar title="Review Milestone Submission" backTo="/client" />

      <div className="container-narrow">
        <div className="stack" style={{ marginTop: 12 }}>
          <Card title="Step 7 — Review Submitted Milestone" right={<StatusBadge status={c.status} />}>
            {!next ? (
              <div className="muted">No milestone is currently submitted.</div>
            ) : (
              <div className="stack">
                <div className="muted">
                  <div><b>Milestone:</b> {next.index}. {next.title}</div>
                  <div><b>Amount:</b> ₹{next.amount}</div>
                  <div><b>Link:</b> {next.submissionLink || "—"}</div>
                  <div><b>Notes:</b> {next.submissionNotes || "—"}</div>
                  <div><b>Deadline:</b> {c.deadline}</div>
                </div>

                <div className="h-row">
                  <PrimaryButton onClick={approveMilestone}>✅ Approve & Pay</PrimaryButton>
                  <button className="btn-secondary" onClick={requestChanges}>
                    ❌ Request Changes
                  </button>
                </div>

                <div className="small">
                  Strict: If changes requested after deadline → unpaid milestones expire (no extension).
                </div>
              </div>
            )}
          </Card>

          <Card title="Step 8 — Payment Summary">
            <div className="kpi">
              <div className="kpi-item">Total: ₹{stats.total}</div>
              <div className="kpi-item">Paid: ₹{stats.paidAmount}</div>
              <div className="kpi-item">Approved: {stats.approvedCount} / 5</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
