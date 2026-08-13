// src/components/Input.jsx
import "./Input.css";

export default function Input({ label, type = "text", value, onChange, placeholder }) {
  return (
    <div className="field">
      {label ? <label className="field-label">{label}</label> : null}
      <input
        className="field-input"
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder || ""}
      />
    </div>
  );
}
