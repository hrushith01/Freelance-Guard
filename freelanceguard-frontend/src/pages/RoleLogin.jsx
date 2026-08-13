// src/pages/RoleLogin.jsx - Simple Clean Login
import "./pages.css";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Card from "../components/Card.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";

export default function RoleLogin() {
  const nav = useNavigate();

  return (
    <div className="page">
      <Navbar title="Welcome" />

      <div className="container">
        <div style={{ textAlign: 'center', marginTop: 40, marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#1e293b', marginBottom: 8 }}>
            🛡️ FreelanceGuard
          </h1>
          <p style={{ color: '#64748b', fontSize: 15 }}>
            Secure contracts and protected payments for freelancers and clients
          </p>
        </div>

        <div className="grid2">
          <Card title="💼 Client">
            <p className="muted" style={{ marginBottom: 16 }}>
              Create contracts → Sign with OTP → Lock escrow payments → Review milestones → Approve & release funds
            </p>
            <PrimaryButton onClick={() => nav("/client")}>
              Continue as Client
            </PrimaryButton>
          </Card>

          <Card title="🎨 Freelancer">
            <p className="muted" style={{ marginBottom: 16 }}>
              Sign contracts → Payment secured → Submit milestone work → Get paid upon approval
            </p>
            <PrimaryButton onClick={() => nav("/freelancer")}>
              Continue as Freelancer
            </PrimaryButton>
          </Card>
        </div>
      </div>
    </div>
  );
}