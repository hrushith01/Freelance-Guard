import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Card from "../components/Card.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import { getContract, upsertContract, isDeadlineCrossed } from "../lib/store.js";

export default function ReviewWork() {
  const { id } = useParams();
  const nav = useNavigate();
  const c = getContract(id);

  if (!c) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar title="Review Work" backTo="/client" />
        <div className="max-w-3xl mx-auto p-4 mt-6 text-sm text-gray-700">Contract not found.</div>
      </div>
    );
  }

  function approve() {
    if (c.status !== "SUBMITTED") return alert("No submission to approve.");
    if (c.paymentStatus !== "LOCKED") return alert("Escrow is not locked.");

    upsertContract({
      ...c,
      status: "COMPLETED",
      paymentStatus: "RELEASED",
      reviewAction: "APPROVED",
      reviewedAt: new Date().toISOString(),
      receiptType: "PAID",
    });

    alert("Approved (demo). Payment RELEASED. Contract COMPLETED.");
    nav(`/client/receipt/${id}`);
  }

  function requestChanges() {
    if (c.status !== "SUBMITTED") return alert("No submission to review.");

    // YOUR STRICT RULE:
    // If deadline met/crossed -> refund, no extension
    if (isDeadlineCrossed(c.deadline)) {
      upsertContract({
        ...c,
        status: "EXPIRED",
        paymentStatus: "REFUNDED",
        reviewAction: "REQUEST_CHANGES",
        reviewedAt: new Date().toISOString(),
        receiptType: "REFUNDED",
      });
      alert("Deadline crossed. Refund done (demo). No extension allowed.");
      nav(`/client/receipt/${id}`);
      return;
    }

    // before deadline -> revision requested
    upsertContract({
      ...c,
      status: "REVISION_REQUESTED",
      reviewAction: "REQUEST_CHANGES",
      reviewedAt: new Date().toISOString(),
    });

    alert("Changes requested (demo). Freelancer can resubmit only before deadline.");
    nav("/client");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="Review Submission" backTo="/client" />
      <div className="max-w-3xl mx-auto p-4 mt-4 space-y-4">
        <Card title="Step 7 — Client Review">
          <div className="text-sm text-gray-700 space-y-2">
            <div><b>Submitted Link:</b> {c.submissionLink || "—"}</div>
            <div><b>Notes:</b> {c.submissionNotes || "—"}</div>
            <div><b>Deadline:</b> {c.deadline}</div>
          </div>

          <div className="mt-4 grid md:grid-cols-2 gap-2">
            <PrimaryButton onClick={approve}>✅ Approve Work</PrimaryButton>
            <button onClick={requestChanges} className="w-full border rounded-xl py-2.5 font-medium">
              ❌ Request Changes
            </button>
          </div>

          <div className="mt-3 text-xs text-gray-500">
            Strict rule: if changes requested and deadline met/crossed → refund, no extension.
          </div>
        </Card>

        <Card title="Step 8 — Payment Release Rule">
          <p className="text-sm text-gray-700">
            Payment is released <b>only</b> on client approval.
          </p>
        </Card>
      </div>
    </div>
  );
}
