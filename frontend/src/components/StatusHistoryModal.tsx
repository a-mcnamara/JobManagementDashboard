import { Job } from "../api/jobs";
import { StatusBadge } from "./StatusBadge";

interface Props {
  job: Job;
  onClose: () => void;
}

export function StatusHistoryModal({ job, onClose }: Props) {
  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#fff", borderRadius: 10, padding: 28, minWidth: 360,
          maxWidth: 480, width: "90%", boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h3 style={{ margin: 0, fontSize: 16 }}>Status History — {job.name}</h3>
          <button
            onClick={onClose}
            style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer", color: "#666" }}
          >
            ×
          </button>
        </div>

        {job.status_history.length === 0 ? (
          <p style={{ color: "#888", fontSize: 14 }}>No history yet.</p>
        ) : (
          <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {job.status_history.map((s, i) => (
              <li
                key={s.id}
                style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "8px 0",
                  borderBottom: i < job.status_history.length - 1 ? "1px solid #f0f0f0" : "none",
                }}
              >
                <StatusBadge status={s.status_type} />
                <span style={{ fontSize: 12, color: "#888" }}>
                  {new Date(s.timestamp).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
