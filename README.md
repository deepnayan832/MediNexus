# MediNexus

[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Unified Hospital Operations & Connected Care Management Platform** — [Live Preview](https://deepnayan832.github.io/MediNexus/)

MediNexus is a full-stack hospital workflow platform built with **React 19**, **TypeScript**, **Three.js**, **Node.js**, and **SQLite** (`node:sqlite`). It connects Admin, Doctor, Staff, and Patient workspaces behind session-based authentication, role-based access control (RBAC), rate limiting, and audit logging.

## System Architecture

```mermaid
flowchart LR
  UI["React 19 + Three.js SPA<br/>src/App.tsx, src/components/3d/"] -->|HTTP + HttpOnly Session Cookie| API["Node.js HTTP Server<br/>server/index.ts, server/auth.ts"]
  API --> RL["Sliding-Window Rate Limiter<br/>server/rate-limit.ts"]
  API --> DB["SQLite Data Layer<br/>server/db.ts (RBAC, Audit Logs, Clinical Records)"]
  API --> CSV["Authorized CSV Export<br/>/api/export/:entity"]
```

## Core Modules

- **Role-Based Workspaces:** Separate permissions and views for `admin`, `doctor`, `staff`, and `patient` accounts.
- **Clinical & Operations Workflows:** Patient directory, appointment scheduling, clinical notes, inpatient bed management, emergency triage queue, pharmacy prescriptions, lab diagnostics, and billing/insurance claims.
- **Personal Health & Notifications:** Patient-scoped health metric tracking and per-user notification read state.
- **Security Controls:** `scrypt` password hashing, `HttpOnly` `SameSite=Lax` session cookies, same-origin CSRF protection, login rate limiting, security headers, and audit logging (see [`SECURITY.md`](SECURITY.md)).

## Local Development & Verification

```bash
git clone https://github.com/deepnayan832/MediNexus.git
cd MediNexus
cp .env.example .env
npm ci
npm test
npm run build
```

Run the backend and frontend locally:
```bash
npm run server:dev
npm run dev
```

## Docker Deployment

```bash
docker compose up --build
```

## Contributing & License

See [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`SECURITY.md`](SECURITY.md). Released under the [MIT License](LICENSE).
