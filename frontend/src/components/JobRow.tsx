import { useState } from "react";
import { Job, StatusType } from "../api/jobs";
import { StatusBadge, STATUS_OPTIONS } from "./StatusBadge";

interface Props {
  job: Job;
  onUpdateStatus: (id: number, status: StatusType) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onViewHistory: (job: Job) => void;
}

export function JobRow({ job, onUpdateStatus, onDelete, onViewHistory }: Props) {
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleStatusChange(status: StatusType) {
    setUpdating(true);
    setError("");
    try {
      await onUpdateStatus(job.id, status);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setUpdating(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete job "${job.name}"?`)) return;
    setDeleting(true);
    setError("");
    try {
      await onDelete(job.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Delete failed.");
      setDeleting(false);
    }
  }

  return (
    <tr style={{ borderBottom: "1px solid #f0f0f0", opacity: deleting ? 0.5 : 1 }}>
      <td style={{ padding: "12px 16px", fontWeight: 500 }} data-testid={`job-name-${job.id}`}>
        {job.name}
      </td>
      <td style={{ padding: "12px 16px" }}>
        <StatusBadge status={job.current_status} />
        {error && <p style={{ color: "#e74c3c", fontSize: 11, margin: "4px 0 0" }}>{error}</p>}
      </td>
      <td style={{ padding: "12px 16px", color: "#888", fontSize: 13 }}>
        {new Date(job.created_at).toLocaleDateString()}
      </td>
      <td style={{ padding: "12px 16px" }}>
        <select
          value=""
          disabled={updating || deleting}
          onChange={(e) => handleStatusChange(e.target.value as StatusType)}
          data-testid={`status-select-${job.id}`}
          style={{
            padding: "5px 8px",
            borderRadius: 5,
            border: "1.5px solid #ddd",
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          <option value="" disabled>Change status…</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </td>
      <td style={{ padding: "12px 16px" }}>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => onViewHistory(job)}
            style={{
              padding: "5px 10px",
              borderRadius: 5,
              border: "1.5px solid #4f46e5",
              background: "transparent",
              color: "#4f46e5",
              fontSize: 12,
              cursor: "pointer",
              fontWeight: 500,
            }}
            data-testid={`history-btn-${job.id}`}
          >
            History
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            style={{
              padding: "5px 10px",
              borderRadius: 5,
              border: "none",
              background: "#fee2e2",
              color: "#dc2626",
              fontSize: 12,
              cursor: deleting ? "not-allowed" : "pointer",
              fontWeight: 500,
            }}
            data-testid={`delete-btn-${job.id}`}
          >
            {deleting ? "…" : "Delete"}
          </button>
        </div>
      </td>
    </tr>
  );
}
