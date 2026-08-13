// src/components/Navbar.jsx
import { Link } from "react-router-dom";
import "./Navbar.css";

export default function Navbar({ title, backTo }) {
  return (
    <div className="nav">
      <div className="nav-inner">
        <div className="nav-left">
          {backTo ? (
            <Link to={backTo} className="nav-back">
              ← Back
            </Link>
          ) : (
            <span className="nav-spacer" />
          )}
          <div className="nav-title">{title}</div>
        </div>

        <div className="nav-right">
          <span className="nav-brand">FreelanceGuard</span>
          <span className="nav-chip">CSS Only</span>
        </div>
      </div>
    </div>
  );
}
