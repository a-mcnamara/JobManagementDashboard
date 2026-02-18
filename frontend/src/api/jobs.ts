export type StatusType = "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";

export interface JobStatus {
  id: number;
  status_type: StatusType;
  timestamp: string;
}

export interface Job {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
  current_status: StatusType | null;
  status_history: JobStatus[];
}

export interface JobsResponse {
  results: Job[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface FetchJobsParams {
  page?: number;
  page_size?: number;
  status?: string;
  sort?: string;
}

const BASE_URL = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  getJobs: (params: FetchJobsParams = {}): Promise<JobsResponse> => {
    const qs = new URLSearchParams();
    if (params.page) qs.set("page", String(params.page));
    if (params.page_size) qs.set("page_size", String(params.page_size));
    if (params.status) qs.set("status", params.status);
    if (params.sort) qs.set("sort", params.sort);
    return request<JobsResponse>(`/jobs/?${qs}`);
  },

  createJob: (name: string): Promise<Job> =>
    request<Job>("/jobs/", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),

  updateJobStatus: (id: number, status_type: StatusType): Promise<Job> =>
    request<Job>(`/jobs/${id}/`, {
      method: "PATCH",
      body: JSON.stringify({ status_type }),
    }),

  deleteJob: (id: number): Promise<void> =>
    request<void>(`/jobs/${id}/`, { method: "DELETE" }),
};
