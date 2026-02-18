import { StatusType } from "../api/jobs";

const CONFIG: Record<StatusType, { label: string; bg: string; color: string }> = {
  PENDING:   { label: "Pending",   bg: "#fff3cd", color: "#856404" },
  RUNNING:   { label: "Running",   bg: "#cce5ff", color: "#004085" },
  COMPLETED: { label: "Completed", bg: "#d4edda", color: "#155724" },
  FAILED:    { label: "Failed",    bg: "#f8d7da", color: "#721c24" },
};

export function StatusBadge({ status }: { status: StatusType | null }) {
  if (!status) return <span style={{ color: "#999" }}>—</span>;
  const cfg = CONFIG[status];
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 10px",
        borderRadius: 12,
        fontSize: 12,
        fontWeight: 600,
        background: cfg.bg,
        color: cfg.color,
        letterSpacing: "0.03em",
      }}
    >
      {cfg.label}
    </span>
  );
}

export const STATUS_OPTIONS: StatusType[] = ["PENDING", "RUNNING", "COMPLETED", "FAILED"];
