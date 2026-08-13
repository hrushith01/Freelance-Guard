// src/pages/CreateContract.jsx
import "./pages.css";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import Navbar from "../components/Navbar.jsx";
import Card from "../components/Card.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import Input from "../components/Input.jsx";
import { api } from "../lib/api.js";

function splitInto5(total) {
  const t = Number(total || 0);
  const per = Math.floor(t / 5);
  const rem = t - per * 5;
  return Array.from({ length: 5 }).map((_, i) => ({
    index: i + 1,
    title: `Milestone ${i + 1}`,
    description: `Part ${i + 1} delivery`,
    amount: per + (i === 4 ? rem : 0),
    status: "PENDING",
    submissionLink: "",
    submissionNotes: "",
    submittedAt: null,
    reviewedAt: null,
    payoutStatus: "UNPAID",
    feedback: ""
  }));
}

export default function CreateContract() {
  const nav = useNavigate();

  // Required client inputs
  const [title, setTitle] = useState("");
  const [scope, setScope] = useState("");
  const [deliverables, setDeliverables] = useState("");
  const [deadline, setDeadline] = useState("");
  const [totalAmount, setTotalAmount] = useState("");

  const [freelancerEmail, setFreelancerEmail] = useState("");
  const [revisionCount, setRevisionCount] = useState("2");
  const [ipOwnership, setIpOwnership] = useState("Client owns IP after full payment");

  // user details
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");

  const [freelancerName, setFreelancerName] = useState("");
  const [freelancerPhone, setFreelancerPhone] = useState("");

  async function onSubmit(e) {
    e.preventDefault();

    const milestones = splitInto5(totalAmount);

    const payload = {
      title,
      scope,
      deliverables,
      deadline,
      totalAmount: Number(totalAmount || 0),
      revisionCount: Number(revisionCount || 0),
      ipOwnership,
      clientName,
      clientEmail,
      clientPhone,
      freelancerName,
      freelancerEmail,
      freelancerPhone,
      milestones
    };

    try {
      // API creates contract in PostgreSQL and returns full contract with database ID
      const contract = await api.generateContract(payload);

      // Navigate to the contract preview using the database ID
      nav(`/client/contract/${contract.id}`);
    } catch (error) {
      console.error('Failed to create contract:', error);
      alert('Failed to create contract. Please try again.');
    }
  }

  return (
    <div className="page">
      <Navbar title="Create Contract" backTo="/client" />

      <div className="container-narrow">
        <Card title="Step 1 — Project + Parties">
          <form className="stack" onSubmit={onSubmit}>
            <Input
              label="Project Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="E-commerce Website Development"
            />

            <div className="stack">
              <label className="field-label">Project Description / Scope</label>
              <textarea
                className="field-input"
                rows="4"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                placeholder="Design and develop a fully responsive e-commerce website with product catalog, shopping cart, payment integration, and admin dashboard. The website should support 1000+ products and handle 500+ daily visitors."
              />
            </div>

            <div className="stack">
              <label className="field-label">Deliverables</label>
              <textarea
                className="field-input"
                rows="3"
                value={deliverables}
                onChange={(e) => setDeliverables(e.target.value)}
                placeholder="1. Homepage & Product Pages Design (Figma)
2. Frontend Development (React/Next.js)
3. Backend API & Database (Node.js/PostgreSQL)
4. Payment Gateway Integration (Razorpay)
5. Admin Dashboard with Analytics"
              />
            </div>

            <div className="grid2">
              <Input
                label="Deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
              <Input
                label="Payment Amount (₹)"
                type="number"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                placeholder="50000"
              />
            </div>

            <div className="grid2">
              <Input
                label="Freelancer Email"
                value={freelancerEmail}
                onChange={(e) => setFreelancerEmail(e.target.value)}
                placeholder="developer@gmail.com"
              />
              <Input
                label="Revision Count"
                type="number"
                value={revisionCount}
                onChange={(e) => setRevisionCount(e.target.value)}
                placeholder="3"
              />
            </div>

            <Input
              label="IP Ownership Preference"
              value={ipOwnership}
              onChange={(e) => setIpOwnership(e.target.value)}
              placeholder="Client owns all IP rights after full payment"
            />

            <div className="hr" />

            <h4 style={{ margin: 0 }}>Client Details</h4>
            <div className="grid2">
              <Input
                label="Client Name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Rahul Sharma"
              />
              <Input
                label="Client Email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="rahul@company.com"
              />
            </div>
            <Input
              label="Client Phone"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              placeholder="+91 98765 43210"
            />

            <div className="hr" />

            <h4 style={{ margin: 0 }}>Freelancer Details</h4>
            <div className="grid2">
              <Input
                label="Freelancer Name"
                value={freelancerName}
                onChange={(e) => setFreelancerName(e.target.value)}
                placeholder="Priya Patel"
              />
              <Input
                label="Freelancer Phone"
                value={freelancerPhone}
                onChange={(e) => setFreelancerPhone(e.target.value)}
                placeholder="+91 87654 32109"
              />
            </div>

            <PrimaryButton type="submit">Generate Contract (Step 2)</PrimaryButton>

            <div className="small">
              Note: Payment is split into <b>5 milestones</b>. Only approved milestones get paid.
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
