// src/pages/PaymentLock.jsx
import "./pages.css";
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar.jsx";
import Card from "../components/Card.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { api } from "../lib/api.js";

export default function PaymentLock() {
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
        <Navbar title="Lock Payment" backTo="/client" />
        <div className="container-narrow">
          <div className="muted" style={{ textAlign: "center", marginTop: 20 }}>Loading...</div>
        </div>
      </div>
    );
  }

  if (!c) {
    return (
      <div className="page">
        <Navbar title="Lock Payment" backTo="/client" />
        <div className="container-narrow">
          <div className="muted">Contract not found.</div>
        </div>
      </div>
    );
  }

  async function lockPayment() {
    if (!(c.clientAccepted && c.freelancerAccepted)) {
      return alert("Both parties must sign (OTP) before payment is allowed.");
    }

    try {
      const pay = await api.createPayment({ contractId: id, amount: c.totalAmount });
      setContract(prev => ({
        ...prev,
        paymentStatus: "LOCKED",
        paymentRef: pay.paymentRef,
        status: "LOCKED"
      }));
      alert(`Payment locked in escrow!\nRef: ${pay.paymentRef}`);
      nav("/client");
    } catch (error) {
      console.error('Failed to lock payment:', error);
      alert('Failed to lock payment. Please try again.');
    }
  }

  return (
    <div className="page">
      <Navbar title="Escrow Payment" backTo={`/client/contract/${id}`} />

      <div className="container-narrow">
        <div className="stack" style={{ marginTop: 12 }}>
          <Card title="Step 4 — Client Pays Upfront" right={<StatusBadge status={c.paymentStatus} />}>
            <div className="stack">
              <div className="muted">
                <div><b>Amount to Lock:</b> ₹{c.totalAmount}</div>
                <div><b>Rule:</b> Milestone payouts happen only on approval.</div>
              </div>

              <PrimaryButton onClick={lockPayment}>
                Pay & Lock Escrow
              </PrimaryButton>

              <div className="small">
                Payment is securely locked in escrow. Freelancer gets paid per approved milestone.
              </div>
            </div>
          </Card>

          <Card title="Step 5 — Locked State Rules">
            <ul className="muted" style={{ margin: 0, paddingLeft: 18 }}>
              <li>Client cannot cancel payment unilaterally once locked.</li>
              <li>Freelancer sees "Payment Secured ✅".</li>
              <li>Only approved milestones are paid.</li>
              <li>Unpaid milestones expire after deadline (strict, no extension).</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
