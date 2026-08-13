// src/pages/ContractSignOtp.jsx
import "./pages.css";
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar.jsx";
import Card from "../components/Card.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import Input from "../components/Input.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { api } from "../lib/api.js";

export default function ContractSignOtp() {
  const { id } = useParams();
  const nav = useNavigate();
  const [c, setContract] = useState(null);
  const [loading, setLoading] = useState(true);

  const [agree, setAgree] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState("");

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
        <Navbar title="Agree & OTP" backTo="/" />
        <div className="container-narrow">
          <div className="muted" style={{ textAlign: "center", marginTop: 20 }}>Loading...</div>
        </div>
      </div>
    );
  }

  if (!c) {
    return (
      <div className="page">
        <Navbar title="Agree & OTP" backTo="/" />
        <div className="container-narrow">
          <div className="muted">Contract not found.</div>
        </div>
      </div>
    );
  }

  const isClient = window.location.pathname.includes("/client/");

  async function sendOtp() {
    if (!agree) return alert("Please tick 'I Agree' first.");
    try {
      const email = isClient ? c.clientEmail : c.freelancerEmail;
      const r = await api.sendOtp({ email });
      setOtpSent(true);
      if (r.demoOtp) {
        setDemoOtp(r.demoOtp);
        alert(`OTP sent (demo): ${r.demoOtp}`);
      } else {
        alert("OTP sent to your email/phone.");
      }
    } catch (error) {
      console.error('Failed to send OTP:', error);
      alert('Failed to send OTP. Please try again.');
    }
  }

  async function verifyOtp(e) {
    e.preventDefault();
    if (!otpSent) return alert("Send OTP first.");

    try {
      const email = isClient ? c.clientEmail : c.freelancerEmail;
      const ok = await api.verifyOtp({ otp: otp.trim(), email });
      if (!ok) return alert(`Invalid OTP. ${demoOtp ? `Demo OTP is ${demoOtp}` : ''}`);

      // Sign the contract via API
      const role = isClient ? 'client' : 'freelancer';
      const updated = await api.signContract(id, role);
      setContract(updated);

      alert(`Contract signed successfully as ${role}!`);

      if (isClient) nav(`/client/pay/${id}`);
      else nav("/freelancer");
    } catch (error) {
      console.error('Failed to verify OTP:', error);
      alert('Failed to verify OTP. Please try again.');
    }
  }

  return (
    <div className="page">
      <Navbar title="Agree & OTP Consent" backTo="/" />

      <div className="container-narrow">
        <div className="stack" style={{ marginTop: 12 }}>
          <Card
            title="Step 3 — I Agree + OTP"
            right={<StatusBadge status={c.status} />}
          >
            <div className="stack">
              <div className="muted">
                <div><b>Contract:</b> {c.title}</div>
                <div><b>Client Signed:</b> {c.clientAccepted ? "Yes" : "No"}</div>
                <div><b>Freelancer Signed:</b> {c.freelancerAccepted ? "Yes" : "No"}</div>
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                />
                <span className="muted" style={{ margin: 0 }}>
                  I Agree to the Contract Terms
                </span>
              </label>

              <button className="btn-secondary" onClick={sendOtp}>
                Send OTP
              </button>

              <form className="stack" onSubmit={verifyOtp}>
                <Input
                  label={`Enter OTP${demoOtp ? ` (demo: ${demoOtp})` : ''}`}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                />
                <PrimaryButton type="submit">Verify OTP & Continue</PrimaryButton>
              </form>

              <div className="small">
                Consent proof stored: checkbox + OTP + timestamp in database.
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
