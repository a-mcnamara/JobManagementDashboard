import { useState, FormEvent } from "react";

interface Props {
  onSubmit: (name: string) => Promise<void>;
}

export function CreateJobForm({ onSubmit }: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Job name cannot be empty.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await onSubmit(trimmed);
      setName("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create job.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, alignItems: "flex-start", flexWrap: "wrap" }}>
      <div style={{ flex: 1, minWidth: 200 }}>
        <input
          type="text"
          placeholder="New job name…"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={loading}
          data-testid="job-name-input"
          style={{
            width: "100%",
            padding: "8px 12px",
            borderRadius: 6,
            border: error ? "1.5px solid #e74c3c" : "1.5px solid #ddd",
            fontSize: 14,
            outline: "none",
            boxSizing: "border-box",
          }}
        />
        {error && <p style={{ color: "#e74c3c", fontSize: 12, margin: "4px 0 0" }}>{error}</p>}
      </div>
      <button
        type="submit"
        disabled={loading}
        data-testid="create-job-btn"
        style={{
          padding: "8px 20px",
          borderRadius: 6,
          border: "none",
          background: "#4f46e5",
          color: "#fff",
          fontWeight: 600,
          fontSize: 14,
          cursor: loading ? "not-allowed" : "pointer",
          opacity: loading ? 0.7 : 1,
        }}
      >
        {loading ? "Creating…" : "Create Job"}
      </button>
    </form>
  );
}
