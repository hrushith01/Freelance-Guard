// src/pages/SubmitWork.jsx
import "./pages.css";
import { useParams, useNavigate } from "react-router-dom";
import { useMemo, useState, useEffect } from "react";
import Navbar from "../components/Navbar.jsx";
import Card from "../components/Card.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import Input from "../components/Input.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { api } from "../lib/api.js";
import { isDeadlineCrossed, milestoneStats } from "../lib/store.js";

export default function SubmitWork() {
  const { id } = useParams();
  const nav = useNavigate();
  const [c, setContract] = useState(null);
  const [loading, setLoading] = useState(true);

  const [msIndex, setMsIndex] = useState("1");
  const [link, setLink] = useState("");
  const [notes, setNotes] = useState("");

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

  const stats = useMemo(() => (c ? milestoneStats(c) : null), [c]);

  if (loading) {
    return (
      <div className="page">
        <Navbar title="Submit Milestone" backTo="/freelancer" />
        <div className="container-narrow">
          <div className="muted" style={{ textAlign: "center", marginTop: 20 }}>Loading...</div>
        </div>
      </div>
    );
  }

  if (!c) {
    return (
      <div className="page">
        <Navbar title="Submit Milestone" backTo="/freelancer" />
        <div className="container-narrow">
          <div className="muted">Contract not found.</div>
        </div>
      </div>
    );
  }

  const deadlineCrossed = isDeadlineCrossed(c.deadline);

  async function submit(e) {
    e.preventDefault();

    if (c.paymentStatus !== "LOCKED") {
      return alert("Payment is not locked yet. Client must lock escrow first.");
    }
    if (deadlineCrossed) {
      return alert("Deadline crossed. Unpaid milestones expired (strict policy).");
    }
    if (!link.trim()) return alert("Please paste a work link.");

    const idx = Number(msIndex);
    const ms = Array.isArray(c.milestones) ? c.milestones : [];
    const m = ms.find((x) => x.index === idx);
    if (!m) return alert("Invalid milestone.");

    if (m.payoutStatus === "PAID") return alert("This milestone is already PAID.");
    if (m.status === "SUBMITTED") return alert("Already submitted. Wait for client review.");
    if (m.status === "EXPIRED") return alert("This milestone expired after deadline.");

    try {
      // Submit milestone via API
      await api.submitMilestone(m.id, {
        submissionLink: link.trim(),
        submissionNotes: notes.trim()
      });

      alert(`Milestone ${idx} submitted successfully!`);
      nav("/freelancer");
    } catch (error) {
      console.error('Failed to submit milestone:', error);
      alert('Failed to submit milestone. Please try again.');
    }
  }

  return (
    <div className="page">
      <Navbar title="Submit Milestone Work" backTo="/freelancer" />

      <div className="container-narrow">
        <div className="stack" style={{ marginTop: 12 }}>
          <Card title="Submission Status" right={<StatusBadge status={c.paymentStatus} />}>
            <div className="kpi">
              <div className="kpi-item">Total: ₹{c.totalAmount}</div>
              <div className="kpi-item">Paid: ₹{stats?.paidAmount ?? 0}</div>
              <div className="kpi-item">Deadline: {c.deadline}</div>
            </div>

            <div className="small" style={{ marginTop: 10 }}>
              Submit milestone-by-milestone. If client stops, you still keep already paid milestones.
            </div>
          </Card>

          <Card title="Step 6 — Submit Milestone">
            <form className="stack" onSubmit={submit}>
              <div className="field">
                <label className="field-label">Choose Milestone</label>
                <select
                  className="field-input"
                  value={msIndex}
                  onChange={(e) => setMsIndex(e.target.value)}
                >
                  {(c.milestones || []).map((m) => (
                    <option key={m.index} value={m.index}>
                      {m.index}. {m.title} (₹{m.amount}) — {m.status}/{m.payoutStatus}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Work Link (Drive/GitHub/Deployed)"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://..."
              />

              <div className="stack">
                <label className="field-label">Notes</label>
                <textarea
                  className="field-input"
                  rows="3"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Details for client..."
                />
              </div>

              <PrimaryButton type="submit">Submit Milestone</PrimaryButton>

              <div className="small">
                Strict rule: you can submit only before deadline. Unpaid milestones expire after deadline.
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
