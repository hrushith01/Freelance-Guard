// src/components/StatusBadge.jsx
import "./StatusBadge.css";

export default function StatusBadge({ status = "DRAFT" }) {
  const statusClass = statusMap[status] || "draft";
  return <span className={`status-badge ${statusClass}`}>{formatStatus(status)}</span>;
}

// Format status for display
function formatStatus(status) {
  return status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

const statusMap = {
  DRAFT: "draft",
  ACTIVE: "active",
  LOCKED: "locked",
  SUBMITTED: "submitted",
  REVISION_REQUESTED: "changes-requested",
  APPROVED: "approved",
  COMPLETED: "completed",
  EXPIRED: "error",
  REFUNDED: "cancelled",
  NONE: "draft",
  RELEASED: "completed",
  PAID: "paid",
  UNPAID: "pending",
  IN_PROGRESS: "in-progress",
  REVIEW: "review",
  PENDING: "pending"
};
