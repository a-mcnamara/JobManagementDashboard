import { useState, useEffect, useCallback } from "react";
import { api, Job, StatusType, FetchJobsParams } from "./api/jobs";
import { CreateJobForm } from "./components/CreateJobForm";
import { JobRow } from "./components/JobRow";
import { StatusHistoryModal } from "./components/StatusHistoryModal";
import { STATUS_OPTIONS } from "./components/StatusBadge";

const PAGE_SIZE = 20;

export default function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const [sort, setSort] = useState("-created_at");
  const [historyJob, setHistoryJob] = useState<Job | null>(null);

  const fetchJobs = useCallback(async (params: FetchJobsParams = {}) => {
    setLoading(true);
    setFetchError("");
    try {
      const data = await api.getJobs({ page_size: PAGE_SIZE, ...params });
      setJobs(data.results);
      setTotalPages(data.total_pages);
      setTotal(data.total);
    } catch (err: unknown) {
      setFetchError(err instanceof Error ? err.message : "Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs({ page, status: statusFilter || undefined, sort });
  }, [fetchJobs, page, statusFilter, sort]);

  async function handleCreate(name: string) {
    const job = await api.createJob(name);
    setJobs((prev) => [job, ...prev]);
    setTotal((t) => t + 1);
  }

  async function handleUpdateStatus(id: number, status: StatusType) {
    const updated = await api.updateJobStatus(id, status);
    setJobs((prev) => prev.map((j) => (j.id === id ? updated : j)));
    if (historyJob?.id === id) setHistoryJob(updated);
  }

  async function handleDelete(id: number) {
    await api.deleteJob(id);
    setJobs((prev) => prev.filter((j) => j.id !== id));
    setTotal((t) => t - 1);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f7f8fc", fontFamily: "system-ui, sans-serif" }}>
      {/* Header */}
      <header style={{ background: "#4f46e5", color: "#fff", padding: "18px 32px", boxShadow: "0 2px 8px rgba(79,70,229,0.3)" }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>
          ⚙️ Job Management Dashboard
        </h1>
      </header>

      <main style={{ maxWidth: 1000, margin: "0 auto", padding: "28px 20px" }}>
        {/* Create Job */}
        <section style={{ background: "#fff", borderRadius: 10, padding: "20px 24px", marginBottom: 20, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 15, color: "#333" }}>Create New Job</h2>
          <CreateJobForm onSubmit={handleCreate} />
        </section>

        {/* Filters & Controls */}
        <section style={{ background: "#fff", borderRadius: 10, padding: "14px 24px", marginBottom: 20, boxShadow: "0 1px 4px rgba(0,0,0,0.07)", display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <label style={{ fontSize: 13, color: "#555", fontWeight: 500 }}>Filter:</label>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              data-testid="status-filter"
              style={{ padding: "5px 10px", borderRadius: 5, border: "1.5px solid #ddd", fontSize: 13 }}
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <label style={{ fontSize: 13, color: "#555", fontWeight: 500 }}>Sort:</label>
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
              style={{ padding: "5px 10px", borderRadius: 5, border: "1.5px solid #ddd", fontSize: 13 }}
            >
              <option value="-created_at">Newest first</option>
              <option value="created_at">Oldest first</option>
              <option value="name">Name A–Z</option>
              <option value="-name">Name Z–A</option>
            </select>
          </div>
          <span style={{ marginLeft: "auto", fontSize: 13, color: "#888" }}>{total} job{total !== 1 ? "s" : ""}</span>
        </section>

        {/* Jobs Table */}
        <section style={{ background: "#fff", borderRadius: 10, boxShadow: "0 1px 4px rgba(0,0,0,0.07)", overflow: "hidden" }}>
          {fetchError && (
            <div style={{ background: "#fee2e2", color: "#dc2626", padding: "12px 20px", fontSize: 14 }} data-testid="fetch-error">
              ⚠ {fetchError}
            </div>
          )}

          {loading ? (
            <div style={{ padding: 40, textAlign: "center", color: "#aaa" }}>Loading jobs…</div>
          ) : jobs.length === 0 ? (
            <div style={{ padding: 40, textAlign: "center", color: "#aaa" }} data-testid="empty-state">
              No jobs found. Create one above!
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f7f8fc", borderBottom: "2px solid #eee" }}>
                  {["Name", "Status", "Created", "Update Status", "Actions"].map((h) => (
                    <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody data-testid="jobs-table">
                {jobs.map((job) => (
                  <JobRow
                    key={job.id}
                    job={job}
                    onUpdateStatus={handleUpdateStatus}
                    onDelete={handleDelete}
                    onViewHistory={setHistoryJob}
                  />
                ))}
              </tbody>
            </table>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", gap: 8, padding: "16px", borderTop: "1px solid #f0f0f0" }}>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                style={{ padding: "5px 14px", borderRadius: 5, border: "1.5px solid #ddd", background: "#fff", cursor: page === 1 ? "not-allowed" : "pointer", color: page === 1 ? "#ccc" : "#333" }}
              >
                ← Prev
              </button>
              <span style={{ lineHeight: "30px", fontSize: 13, color: "#666" }}>Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                style={{ padding: "5px 14px", borderRadius: 5, border: "1.5px solid #ddd", background: "#fff", cursor: page === totalPages ? "not-allowed" : "pointer", color: page === totalPages ? "#ccc" : "#333" }}
              >
                Next →
              </button>
            </div>
          )}
        </section>
      </main>

      {historyJob && (
        <StatusHistoryModal job={historyJob} onClose={() => setHistoryJob(null)} />
      )}
    </div>
  );
}
