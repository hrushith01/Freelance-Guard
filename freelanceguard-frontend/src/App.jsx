// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import RoleLogin from "./pages/RoleLogin.jsx";
import DashboardClient from "./pages/DashboardClient.jsx";
import DashboardFreelancer from "./pages/DashboardFreelancer.jsx";
import CreateContract from "./pages/CreateContract.jsx";
import ContractPreview from "./pages/ContractPreview.jsx";
import ContractSignOtp from "./pages/ContractSignOtp.jsx";
import PaymentLock from "./pages/PaymentLock.jsx";
import SubmitWork from "./pages/SubmitWork.jsx";
import ReviewWork from "./pages/ReviewWork.jsx";
import Receipt from "./pages/Receipt.jsx";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, err: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, err: error };
  }
  componentDidCatch(error, info) {
    console.error("App crashed:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 20, fontFamily: "system-ui" }}>
          <h2 style={{ margin: 0 }}>❌ App crashed</h2>
          <p style={{ color: "#444" }}>Copy this error and send it to me:</p>
          <pre
            style={{
              background: "#111",
              color: "#fff",
              padding: 12,
              borderRadius: 10,
              overflow: "auto"
            }}
          >
            {String(this.state.err)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RoleLogin />} />

          {/* Client */}
          <Route path="/client" element={<DashboardClient />} />
          <Route path="/client/create" element={<CreateContract />} />
          <Route path="/client/contract/:id" element={<ContractPreview />} />
          <Route path="/client/sign/:id" element={<ContractSignOtp />} />
          <Route path="/client/pay/:id" element={<PaymentLock />} />
          <Route path="/client/review/:id" element={<ReviewWork />} />
          <Route path="/client/receipt/:id" element={<Receipt />} />

          {/* Freelancer */}
          <Route path="/freelancer" element={<DashboardFreelancer />} />
          <Route path="/freelancer/sign/:id" element={<ContractSignOtp />} />
          <Route path="/freelancer/submit/:id" element={<SubmitWork />} />
          <Route path="/freelancer/receipt/:id" element={<Receipt />} />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

