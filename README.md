# Job Management Dashboard

A full-stack application for creating and tracking computational jobs with real-time status management.

**Stack:** Django 4.2 + PostgreSQL (backend) · React 18 + TypeScript (frontend) · Playwright (E2E tests) · Docker

---

## Quick Start

```bash
# Build images
make build

# Start everything (http://localhost:80)
make up

# Run E2E tests
make test

# Stop containers
make stop

# Wipe all data and containers
make clean
```

> **Requirements:** `make`, `docker`, `docker compose v2`, `bash`

---

## Architecture

```
┌─────────────┐     HTTP      ┌──────────────┐     SQL     ┌──────────────┐
│   Browser   │ ─────────── ▶ │   Frontend   │             │  PostgreSQL  │
│             │               │  (nginx:80)  │             │   (db:5432)  │
└─────────────┘               │  React/TS    │             └──────┬───────┘
                               └──────┬───────┘                    │
                                      │ /api/* proxy               │
                               ┌──────▼───────┐                    │
                               │   Backend    │ ──────────────────▶│
                               │ Django:8000  │
                               └──────────────┘
```

**Services:**
- `db` — PostgreSQL 16 with a named volume for persistence
- `backend` — Django + Gunicorn, auto-runs migrations on startup
- `frontend` — React app built with Vite, served by nginx; `/api/*` requests are proxied to backend
- `e2e` — Playwright test runner (only activated with `make test`)

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/jobs/` | List jobs (paginated, filterable, sortable) |
| POST | `/api/jobs/` | Create a job (auto-creates PENDING status) |
| PATCH | `/api/jobs/<id>/` | Update job status (creates new JobStatus entry) |
| DELETE | `/api/jobs/<id>/` | Delete job + all its status history |

**Query params for GET `/api/jobs/`:**
- `page` (default: 1)
- `page_size` (default: 20)
- `status` — filter by `PENDING`, `RUNNING`, `COMPLETED`, or `FAILED`
- `sort` — one of `name`, `-name`, `created_at`, `-created_at`

---

## Data Models

### Job
| Field | Type | Notes |
|-------|------|-------|
| id | BigAutoField | Primary key |
| name | CharField(255) | Job name |
| created_at | DateTimeField | Auto-set on create |
| updated_at | DateTimeField | Auto-set on update |

### JobStatus
| Field | Type | Notes |
|-------|------|-------|
| id | BigAutoField | Primary key |
| job | ForeignKey(Job) | CASCADE delete |
| status_type | CharField | PENDING / RUNNING / COMPLETED / FAILED |
| timestamp | DateTimeField | Auto-set on create |

---

## Features

- **Create jobs** with client-side validation
- **View all jobs** with current status badges
- **Update status** via inline dropdown (creates new history entry)
- **Delete jobs** (with confirmation dialog)
- **Status history modal** — full change log per job
- **Filter by status** and **sort** by name or date
- **Pagination** — 20 jobs per page, handles large datasets

---

## Performance Considerations

The dashboard is built to handle large job datasets efficiently:

1. **Server-side pagination** — only fetches 20 jobs at a time, so the frontend never loads an unbounded list. Users navigate pages; the API uses `OFFSET/LIMIT`.

2. **`prefetch_related("statuses")`** — avoids N+1 queries. When listing jobs, Django fetches all related `JobStatus` rows in one extra query rather than one query per job.

3. **Subquery for status filtering** — when filtering by current status, we use a Django `Subquery` that references only the _latest_ `JobStatus` per job by `timestamp DESC`, avoiding a full join across the entire `JobStatus` table.

4. **Database index recommendation** — for production at scale, add a composite index on `(job_id, timestamp DESC)` on the `JobStatus` table. This makes "latest status per job" lookups O(log n) instead of a full table scan.

5. **Sorting** — only allows indexed fields (`created_at`, `name`) to avoid expensive sorts on un-indexed columns.

6. **For millions of records (beyond pagination):** consider cursor-based pagination instead of offset pagination to avoid the `OFFSET n` performance cliff, and add a denormalized `current_status` column on the `Job` table updated via a trigger or `post_save` signal to eliminate the subquery entirely.

---

## Time Spent

Approximately **3.5 hours** total:
- ~1h backend (models, views, serializers, settings)
- ~1.5h frontend (components, API client, styling)
- ~45m Docker/Makefile/compose wiring
- ~15m E2E tests

---

## AI Usage

This project was built with Claude (Anthropic) as a coding assistant.

**Prompts used:**
1. Initial prompt: "Based on the take-home spec, create the full project structure with Django backend, React/TS frontend, Playwright E2E tests, Docker setup, and Makefile."
2. Refinements: "Add server-side pagination and filtering by current status using a subquery approach."
3. "Add a status history modal as a stretch goal, keeping it simple."

**What the AI got right:** Overall structure, Django REST serializer patterns, TypeScript types, Docker multi-stage build.

**What needed fixing:**
- The initial `Subquery` filter used `annotate` incorrectly — the `filter()` after `annotate()` needed to reference `latest_status` not `statuses__status_type`.
- The nginx proxy config initially used `proxy_pass http://backend:8000/;` with a trailing slash, which broke path forwarding for `/api/jobs/` — removed the trailing slash.
- The `entrypoint.sh` originally used `pg_isready` directly but it's not available in the Python container — switched to a Python-based DB readiness check using `psycopg2`.
