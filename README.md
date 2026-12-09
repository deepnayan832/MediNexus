<div align="center">

# 🏥 MediNexus

### Unified Hospital Operations, Role-Based Clinical Workflows & 3D Telemetry Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white)](tsconfig.json)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=000)](package.json)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=node.js&logoColor=white)](package.json)
[![CI](https://github.com/deepnayan832/MediNexus/actions/workflows/ci.yml/badge.svg)](https://github.com/deepnayan832/MediNexus/actions/workflows/ci.yml)

[**Live Preview (GitHub Pages)**](https://deepnayan832.github.io/MediNexus/) · [**Contributing**](CONTRIBUTING.md) · [**Security Policy**](SECURITY.md) · [**Issues**](https://github.com/deepnayan832/MediNexus/issues)

</div>

---

## Overview

**MediNexus** is a full-stack hospital operations and connected care prototype built around a React 19 + TypeScript + Three.js frontend and a zero-framework Node.js HTTP + built-in SQLite (`node:sqlite`) backend. It connects Admin, Doctor, Staff, and Patient workflows under server-enforced role-based access control (RBAC), HTTP-only session cookies, and interactive clinical dashboards.

> **Live Preview Note:** [GitHub Pages](https://deepnayan832.github.io/MediNexus/) hosts the static frontend preview (with interactive demo workspaces when the backend is offline). For full persistence, authentication, and RBAC enforcement, run locally or deploy via the bundled Docker Compose + Caddy stack.

## Key Features

- **Role-Aware Workspaces & RBAC:** Distinct views and strict server-side authorization for **Admin**, **Doctor**, **Staff**, and **Patient** accounts.
- **3D Clinical Telemetry & ECG Monitor:** Interactive Three.js WebGL hub (`Network`, `Cardio`, `Genomic` modes) plus real-time P-Q-R-S-T ECG canvas waveform with reduced-motion support.
- **Patient & Appointment Lifecycle:** Patient intake, search/status filtering, clinician scheduling, SOAP clinical notes, and patient self-cancellation.
- **Inpatient Beds & Emergency Triage:** Ward/bed occupancy tracking with double-booking guards, admission/discharge transitions, and 5-level ESI emergency triage queues.
- **Pharmacy, Labs & Billing:** Medication inventory, prescribing and dispensing, diagnostic lab ordering/results, invoicing, insurance claims, and payment settlement.
- **Security Hardening:** `scrypt` password hashing with `timingSafeEqual`, `HttpOnly; SameSite=Lax` sessions rotated on password change, sliding-window rate limiting, same-origin CSRF checks, strict CSP (`script-src 'self'`), and CSV formula-injection neutralization.
- **Dark & Light Themes + Accessibility:** Responsive desktop/tablet/mobile layouts, keyboard focus rings, `Ctrl/⌘+K` search shortcut, Escape-to-close dialogs, and `prefers-reduced-motion` support.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, Three.js, custom CSS design system |
| Backend API | Node.js 22+ (`node:http`, `node:crypto`, `node:sqlite`), `tsx` |
| Deployment | Docker, Docker Compose, Caddy 2 (automatic HTTPS), GitHub Pages |
| Testing & CI | `node --test` integration suite, `tsc --noEmit`, `npm audit`, CodeQL |

## System Architecture

```mermaid
flowchart LR
    UI["React 19 + Vite + Three.js UI (src/)"] <-->|"Same-Origin REST + HttpOnly Cookie"| API["Node.js HTTP Server (server/index.ts)"]
    API --> AUTH["auth.ts (Session Tokens + RBAC)"]
    API --> RL["rate-limit.ts (SlidingWindowLimiter)"]
    API --> DB["db.ts (Prepared Queries + CSV Export)"]
    DB <--> SQL[("SQLite (node:sqlite)")]
    CADDY["Caddy 2 Reverse Proxy (TLS)"] --> API
```

## API Surface

<details>
<summary>Expand implemented REST API endpoints (server/index.ts)</summary>

| Area | Endpoints |
|---|---|
| Health & Auth | `GET /api/health`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET /api/auth/session`, `PATCH /api/auth/profile`, `POST /api/auth/change-password` |
| Dashboard & Patients | `GET /api/dashboard`, `GET / POST /api/patients`, `GET / PATCH /api/patients/:id` |
| Appointments & Notes | `GET / POST /api/appointments`, `GET / PATCH /api/appointments/:id`, `GET / POST /api/clinical-notes` |
| Beds & Admissions | `GET / POST /api/beds`, `PATCH /api/beds/:id`, `GET / POST /api/admissions`, `POST /api/admissions/:id/discharge` |
| Emergency | `GET / POST /api/emergency`, `PATCH /api/emergency/:id` |
| Pharmacy & Labs | `GET / POST /api/medications`, `PATCH /api/medications/:id`, `GET / POST /api/prescriptions`, `PATCH /api/prescriptions/:id/dispense`, `GET / POST /api/labs`, `PATCH /api/labs/:id` |
| Billing & Exports | `GET / POST /api/billing`, `POST /api/billing/:id/pay`, `GET / POST /api/insurance`, `GET /api/export/:table` |
| Patient Metrics & Alerts | `GET / POST /api/health-metrics`, `GET /api/notifications`, `POST /api/notifications/read-all`, `POST /api/notifications/:id/read` |

</details>

## Getting Started

### Prerequisites

- **Node.js 22+** (required for built-in `node:sqlite`) and `npm`

### Local Development

1. **Install dependencies and configure environment:**
   ```bash
   npm install
   cp .env.example .env
   ```
2. **Start the backend API (`http://127.0.0.1:8787`):**
   ```bash
   npm run server:start
   ```
3. **Start the Vite development server (`http://127.0.0.1:5173`):**
   ```bash
   npm run dev
   ```

> Never commit `.env` or production credentials. In `NODE_ENV=production`, `MEDINEXUS_DB_PATH` must be an absolute path, `MEDINEXUS_PUBLIC_ORIGIN` must be an HTTPS origin, and demo seeding is disabled.

## Automated Tests & Production Build

```bash
npm run build        # Type-checks app, node, and server configs + Vite production bundle
npm run test:server  # Runs integration tests against isolated SQLite databases
```

## Self-Hosted Docker + Caddy Deployment

1. Copy `.env.example` to `.env` and set `DOMAIN`, `MEDINEXUS_PUBLIC_ORIGIN`, and strong (≥16 char) provisioned credentials if desired.
2. Start the stack:
   ```sh
   docker compose up -d --build
   docker compose ps
   ```
3. Verify `https://<your-domain>/api/health`. Persistent SQLite data is stored in the `medinexus_data` Docker volume.

## Clinical-Safety Boundary

> MediNexus is a portfolio and engineering prototype, **not** a validated or HIPAA-certified hospital information system. Use synthetic data only.

## License

Released under the [MIT License](LICENSE).
