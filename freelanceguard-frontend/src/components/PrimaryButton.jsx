// src/components/PrimaryButton.jsx
import "./PrimaryButton.css";

export default function PrimaryButton({ children, className = "", ...props }) {
  return (
    <button className={`btn ${className}`} {...props}>
      {children}
    </button>
  );
}

