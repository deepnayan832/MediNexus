# MediNexus

**Unified Hospital Management Platform — Role-Aware Connected Care Workspace**

MediNexus is a role-aware hospital management platform prototype that unifies clinical and operational workflows in a single connected care workspace. It pairs a responsive React + Vite frontend with a hardened Node.js + SQLite API, enforcing server-side role-based access control (RBAC) across Admin, Doctor, Staff, and Patient workspaces.

<p align="center">
  <a href="https://deepnayan832.github.io/MediNexus/" target="_blank">
    <img src="https://img.shields.io/badge/Live_Demo-GitHub_Pages-10b981?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Live Demo" />
  </a>
  <a href="https://github.com/deepnayan832/MediNexus/actions/workflows/ci.yml" target="_blank">
    <img src="https://img.shields.io/badge/CI-Passing-22c55e?style=for-the-badge&logo=githubactions&logoColor=white" alt="CI Status" />
  </a>
  <a href="LICENSE" target="_blank">
    <img src="https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge" alt="License" />
  </a>
  <a href="SECURITY.md" target="_blank">
    <img src="https://img.shields.io/badge/Security-Policy-ff3e00?style=for-the-badge&logo=shield" alt="Security Policy" />
  </a>
</p>

---

## What MediNexus does

MediNexus brings together the major hospital workflows — patient management, appointments, inpatient beds and admissions, emergency triage, pharmacy and prescriptions, diagnostic labs, billing and insurance, clinical notes, and personal health tracking — behind a single authentication layer with role-scoped access.

> **Clinical-safety boundary:** MediNexus is a portfolio/demo project, not a validated hospital information system. Its authorization and workflows have not been validated for real patient records, clinical decisions, or regulated healthcare use. Use synthetic data only until the application has undergone comprehensive security, privacy, operational, and clinical-safety review.

## Key features & capabilities

| Domain | Capabilities |
|---|---|
| **Role-aware workspaces** | Admin, Doctor, Staff, and Patient views with server-side RBAC on every endpoint |
| **Patient management** | Demographics, medical history, allergies, emergency contacts, search, status filtering |
| **Appointment lifecycle** | Scheduling, confirmation, completion, cancellation; clinician and room assignment |
| **Beds & admissions** | Ward/bed inventory, availability and occupancy, admission and discharge workflows |
| **Emergency triage** | Five-level Emergency Severity Index (ESI), vitals, acuity prioritization, team assignment |
| **Pharmacy & prescriptions** | Medication stock, prescribing, dispensing, stock-status tracking |
| **Diagnostic labs** | Test ordering, priority tracking, result recording and interpretation |
| **Billing & insurance** | Invoices, insurance coverage and patient-due calculations, claims, settlement |
| **Clinical notes** | Structured SOAP notes linked to patients and providers |
| **Health tracker** | Steps, heart rate, sleep, hydration, blood oxygen, weight — with trend visualizations |
| **Reports & exports** | Authorized server-side CSV exports for supported database tables |
| **Accessibility** | Responsive navigation, keyboard-visible focus, Escape-to-close, Ctrl/⌘+K search, reduced-motion support |
| **Security** | HttpOnly session cookies, RBAC enforcement, security headers, origin checks, auth/registration rate limits |

## Automated verification

The server test suite covers health and session endpoints, registration and login, privileged-account provisioning, patient and appointment workflows, admissions, emergency triage, pharmacy, diagnostics, billing, exports, and access-control boundaries.

```bash
npm run test:server
```

Run TypeScript checks and the production frontend build:

```bash
npm run build
```

## Run locally

Install dependencies and start the frontend:

```bash
npm install
npm run dev
```

In a second terminal, start the API:

```bash
npm run server:start
```

The API listens at `http://127.0.0.1:8787` by default and creates its SQLite database at `data/medinexus.sqlite`. Copy `.env.example` to `.env` to configure the port, database path, CORS origin, and optional provisioned staff accounts. The `server:dev` and `server:start` scripts load `.env` before initializing the API and database.

Never commit `.env`, production credentials, or real patient data. In production, `MEDINEXUS_DB_PATH` must be an absolute path on persistent storage; production mode does not seed synthetic patient records, sample appointments, or baseline health metrics.

## Self-hosted deployment

The repository includes a `Dockerfile` and `docker compose` setup that host the frontend and API on one origin. Caddy provisions and renews HTTPS certificates after your domain's DNS points to the server. SQLite data is stored in a named Docker volume, so rebuilding the application image does not replace the database.

### Before you start

- Point an A/AAAA DNS record for your domain at the server.
- Allow inbound TCP ports 80 and 443 (and optionally UDP 443) through the server firewall.
- Install Docker Engine and the Docker Compose plugin.

### Configure and start

1. Copy `.env.example` to `.env`.
2. Set `DOMAIN` to the real DNS name and `MEDINEXUS_PUBLIC_ORIGIN` to its matching HTTPS origin, e.g. `https://hospital.example.com`. Replace all example values before starting.
3. For an initial administrator, set the administrator email/name and a strong `MEDINEXUS_ADMIN_PASSWORD` of at least 16 characters. Keep secrets in `.env`; never commit that file.
4. Build and start:

```sh
docker compose up -d --build
docker compose ps
docker compose logs -f app
```

Open `https://your-domain.example.com`. Check `https://your-domain.example.com/api/health` for the API health response. The app container is not published directly to the internet; Caddy exposes ports 80 and 443.

### Maintenance and backups

```sh
docker compose logs --tail=200 app
docker compose pull caddy
docker compose up -d --build
docker compose down
```

The named `medinexus_data` volume persists the SQLite database across container recreation. Back it up regularly and test restoring a backup before updating the app. Do not run `docker compose down -v` unless you intentionally want to delete persistent volumes.

### Authentication and security guardrails

The API limits login attempts (10 per client per minute by default) and registrations (5 per client per hour by default). Compose enables `MEDINEXUS_TRUST_PROXY=true` only behind Caddy, which overwrites `X-Forwarded-For` with the connecting client address. Do not enable trusted-proxy mode unless your reverse proxy does the same. These in-memory limits are for a single instance and do not replace account-lockout policy, monitoring, multi-factor authentication, or a managed identity service.

## Project structure

```text
MediNexus/
├── src/                 # React + Vite frontend
│   ├── App.tsx          # App shell, routing, role-based navigation
│   ├── api.ts           # Typed API client with credentials mode
│   ├── main.tsx         # Entry point
│   ├── styles.css       # Design tokens, dark/light themes
│   ├── components/      # UI, 3D, and data-visualization components
│   └── vite-env.d.ts
├── server/              # Node.js + SQLite API
│   ├── index.ts         # HTTP router, CORS, security headers, rate limiting
│   ├── auth.ts          # Session management (HttpOnly, SameSite cookies)
│   ├── db.ts            # SQLite schema, queries, password hashing (scrypt), audit log
│   ├── http.ts          # JSON helpers, cookie parsing, input coercion
│   ├── bootstrap.ts     # Dotenv loading before server import
│   └── rate-limit.ts    # Sliding-window rate limiter
├── public/              # Static assets (favicon, dashboard concept)
├── deploy/              # Caddyfile for reverse proxy / HTTPS
├── .github/             # CI, deploy, Dependabot workflows
├── .env.example         # Environment variable template (no secrets)
├── Dockerfile           # Production container image
├── compose.yaml         # Multi-service Docker Compose
├── SECURITY.md          # Vulnerability reporting policy
├── tsconfig.*.json      # TypeScript configuration
└── vite.config.ts       # Vite build configuration
```

## API overview

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/api/health` | Service and database status | Public |
| POST | `/api/auth/register` | Account creation | Rate-limited |
| POST | `/api/auth/login` | Session creation | Rate-limited |
| POST | `/api/auth/logout` | Session destruction | Session |
| GET | `/api/auth/session` | Current user from session | Session |
| GET/PATCH | `/api/auth/profile` | Read/update user profile | Session |
| POST | `/api/auth/change-password` | Password rotation | Session |
| GET | `/api/dashboard` | KPI summary + recent appointments | Session + RBAC |
| GET/POST/PATCH | `/api/patients` | Patient directory | Session + RBAC |
| GET/POST/PATCH | `/api/appointments` | Appointment scheduling | Session + RBAC |
| GET/POST/PATCH | `/api/beds` | Bed inventory and status | Session + RBAC |
| GET/POST | `/api/admissions` | Inpatient admissions/discharge | Session + RBAC |
| GET/POST/PATCH | `/api/emergency` | Emergency triage cases | Session + RBAC |
| GET/POST/PATCH | `/api/medications` | Pharmacy stock | Session + RBAC |
| GET/POST/PATCH | `/api/prescriptions` | Prescribing and dispensing | Session + RBAC |
| GET/POST/PATCH | `/api/labs` | Diagnostic lab orders | Session + RBAC |
| GET/POST | `/api/billing` | Invoices and payment | Session + RBAC |
| GET/POST | `/api/insurance` | Insurance claims | Session + RBAC |
| GET/POST | `/api/clinical-notes` | SOAP clinical notes | Session + RBAC |
| GET | `/api/export/:table` | Authorized CSV export | Session + RBAC |
| GET/POST | `/api/health-metrics` | Personal health metrics | Session (Patient) |
| GET/POST | `/api/notifications` | User notifications | Session |

Write endpoints require a same-origin `HttpOnly` session and reject requests with a missing or mismatched `Origin` header.

## Security highlights

- **Passwords:** hashed with `scrypt` (64-byte key, random 16-byte salt), compared with `timingSafeEqual`
- **Sessions:** `randomBytes(32)` tokens, SHA-256 hashed storage, `HttpOnly` `SameSite=Lax` cookies, 8-hour expiry
- **Access control:** server-side RBAC enforced on every mutating endpoint; patient-scoped data isolation
- **Request validation:** typed input coercion, length limits, email pattern, numeric range checks
- **Rate limiting:** sliding-window limiters for login and registration, per client address
- **CORS:** explicit origin allow-list; cross-origin writes rejected; `Vary: Origin`
- **Security headers:** `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy`, `Permissions-Policy`, `Content-Security-Policy`, `Strict-Transport-Security` (production)
- **Audit logging:** create/update/delete actions recorded with user, action, entity type, and entity ID
- **Dependency scanning:** `npm audit` in CI, Dependabot weekly, CodeQL on push/PR/schedule

## Technology stack

- **Frontend:** React 19, Vite, TypeScript, Three.js (3D visualizations)
- **Backend:** Node.js, `node:sqlite` (built-in), TypeScript (`tsx`)
- **Styling:** Custom CSS with design tokens, dark/light themes, responsive layout
- **Deployment:** Docker, Docker Compose, Caddy (HTTPS/TLS), GitHub Pages (static preview)
- **CI/CD:** GitHub Actions, `npm audit`, CodeQL, Dependabot

## License

Released under the [MIT License](LICENSE).

## Security

Please review [SECURITY.md](SECURITY.md) for the vulnerability reporting policy.
