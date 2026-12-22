# MediNexus

MediNexus is a hospital operations prototype for exploring how a single application can support administrator, clinician, staff, and patient workflows. The React dashboard and Node.js API share a same-origin deployment for authenticated workflows.

[![License: MIT](https://img.shields.io/badge/license-MIT-146c5b)](LICENSE)
[![React](https://img.shields.io/badge/frontend-React%20%2B%20Vite-2469a0)](package.json)
[![API](https://img.shields.io/badge/API-Node.js%20%2B%20SQLite-2d5d42)](server/index.ts)

[Open the GitHub Pages preview](https://deepnayan832.github.io/MediNexus/) · [Read the security policy](SECURITY.md)

## Website preview

![Redesign hospital workspaces around booking and an interactive DNA helix](docs/workspace.jpg)

This local capture shows the static preview with fictional records. Run npm ci and npm run dev for the interface. Run npm run server:start in a second terminal for sign-in and persistent records. Pause the DNA animation independently or open the WebGL viewer to inspect the models.

## Explore the prototype

- Switch between Admin, Doctor, Staff, and Patient previews. **Find a workspace tool** filters shortcuts for the current role; search inputs filter records inside modules.
- GitHub Pages serves a static preview with no API, sign-in, or persistence. Use fictional examples only; appointment and triage forms demonstrate validation without saving or requesting care.
- Select **Explore 3D models** to load Three.js. Switch between Network, Cardio, and Genomic illustrations, hover department nodes in Network mode to inspect them, drag or use arrow keys to rotate, toggle Pause/Resume, and press `R` to reset. Without WebGL 2 the viewer shows a static illustration, and `prefers-reduced-motion` pauses continuous orbit motion.
- The ECG simulator displays a synthetic waveform with rate presets and Pause/Resume; it does not read a live device or represent actual patient vitals.
- Keyboard users can skip to `#main-content`, use `Ctrl/⌘+K` to search, and press `Escape` to dismiss overlays. Sound and haptics start disabled; theme choice is stored in `localStorage`.

## Architecture

```mermaid
flowchart LR
    Browser["React dashboard"] -->|"Same-origin requests and session cookie"| API["Node.js HTTP API"]
    API -->|"Session checks and role permissions"| Routes["Workflow handlers"]
    Routes -->|"Prepared SQL statements"| Data[("SQLite")]
    Proxy["Caddy on self-hosted deployments"] --> API
```

| Path | Responsibility |
| --- | --- |
| `src/` | Dashboard views, Three.js components, API client, and responsive styles |
| `server/` | HTTP routes, session authentication, validation, and SQLite persistence |
| `tests/` | API integration tests with isolated databases |
| `deploy/`, `compose.yaml` | Self-hosted application and HTTPS reverse proxy |

## Architecture and boundaries

- **Interactive 3D Clinical Telemetry (`Three.js`):** Real-time WebGL viewport with switchable **Network** (hospital department topology), **Cardio** (biometric pulse core), and **Genomic** (double-helix) modes, drag/keyboard rotation, camera reset, `IntersectionObserver` + `visibilitychange` idle pauses, `prefers-reduced-motion` support, and a CSS 3D fallback.
- **Real-time ECG Waveform Monitor:** Canvas P-Q-R-S-T telemetry trace with Resting/Nominal/Stress presets, Pause/Resume control, HiDPI rendering, and automatic loop suspension when paused, hidden, or off-screen.
- **Role-aware workspaces:** Admin, Doctor, Staff, and Patient views with server-side role-based access control (RBAC) plus interactive offline/demo fallback on static hosts.
- **Clinical & operational workflows:** Patient demographics, scheduling, beds & inpatient admissions, five-level ESI triage, pharmacy & prescriptions, diagnostic lab ordering, billing & claims, SOAP clinical notes, patient health tracker, and formula-injection-safe CSV exports.
- **Account-scoped notification inbox:** Per-user read state preserved across repeated acknowledgements.
- **Security & build boundary:** Strict CSP (`script-src 'self'`), HTTP-only session cookies, RBAC enforcement, security headers, origin checks, authentication/registration rate limits, same-origin API by default (`VITE_API_URL` only for trusted separate origins), and `GITHUB_ACTIONS=true` static base-path builds for `/MediNexus/`.

## Automated Verification

The test suite covers server API security and workflows (`tests/server.test.ts`), CSV formula-injection neutralization, public static asset serving, and frontend entry/CSP/3D lifecycle invariants (`tests/entry.test.ts`).

Run all tests:

```bash
npm test
```

Run server tests or entry checks individually:

```bash
npm run test:server
npm run test:entry
```

Run TypeScript checks and the production frontend build:

```bash
npm run build
```

## Run Locally

Use Node.js 22.13 or newer with support for `node:sqlite`. Install from the committed lockfile and start the frontend.

```bash
npm ci
npm run dev
```

In a second terminal, start the API:

```bash
npm run server:start
```

The API listens at `http://127.0.0.1:8787` by default and creates its SQLite database at `data/medinexus.sqlite`. Copy `.env.example` to `.env` to configure the port, database path, CORS origin, and optional provisioned staff accounts. The `server:dev` and `server:start` scripts load `.env` before initializing the API and database.

Never commit `.env`, production credentials, or real patient data. In production, `MEDINEXUS_DB_PATH` must be an absolute path on persistent storage; production mode does not seed synthetic patient records, sample appointments, or baseline health metrics.

## Self-hosted Deployment

The repository includes a Dockerfile and Docker Compose setup that host the frontend and API on one origin. Caddy provisions and renews HTTPS certificates after the domain's DNS points to the server. SQLite data is stored in a named Docker volume, so rebuilding the application image does not replace the database.

### Before you start

- Point an A/AAAA DNS record for your domain at the server.
- Allow inbound TCP ports 80 and 443 (and optionally UDP 443) through the server firewall.
- Install Docker Engine and the Docker Compose plugin.

### Configure and start

1. Copy `.env.example` to `.env`.
2. Set `DOMAIN` to the real DNS name and `MEDINEXUS_PUBLIC_ORIGIN` to its matching HTTPS origin, for example `https://hospital.example.com`. Replace all example values before starting.
3. If you want an initial administrator, set the administrator email/name and a strong `MEDINEXUS_ADMIN_PASSWORD` of at least 16 characters. Keep secrets in `.env`; never commit that file.
4. Build and start the services:

```sh
docker compose up -d --build
docker compose ps
docker compose logs -f app
```

Open `https://your-domain.example.com`. Check `https://your-domain.example.com/api/health` for the API health response. The app container is not published directly to the internet; Caddy exposes ports 80 and 443.

Production mode requires `MEDINEXUS_PUBLIC_ORIGIN` to be an HTTPS origin, enables Secure session cookies, and rejects API writes without an allowed Origin. If you intentionally use a separate frontend origin, add it to `MEDINEXUS_CORS_ORIGINS`; production accepts only HTTPS origins without paths or credentials.

### Maintenance and backups

Useful commands:

```sh
docker compose logs --tail=200 app
docker compose pull caddy
docker compose up -d --build
docker compose down
```

The named `medinexus_data` volume persists the SQLite database across container recreation. Back it up regularly and test restoring a backup before updating the app. Do not run `docker compose down -v` unless you intentionally want to delete persistent volumes.

### Authentication and security guardrails

The API limits login attempts (10 per client per minute by default) and registrations (5 per client per hour by default). Compose enables `MEDINEXUS_TRUST_PROXY=true` only behind Caddy, which overwrites `X-Forwarded-For` with the connecting client address. Do not enable trusted-proxy mode unless your reverse proxy does the same. These in-memory limits are for a single instance and do not replace account-lockout policy, monitoring, multi-factor authentication, or a managed identity service.

**Data and clinical-safety boundary:** MediNexus is a portfolio/demo project, not a validated hospital information system. Its authorization and workflows have not been validated for real patient records, clinical decisions, or regulated healthcare use. Use synthetic data only until the application has undergone comprehensive security, privacy, operational, and clinical-safety review.


## Contributing

Create a focused branch. Run `npm test` and `npm run build` before submitting a pull request. Check both static and signed-in workflows when changing shared UI. Use fictional fixtures in tests and screenshots. Follow [SECURITY.md](SECURITY.md) for security reports.

## License

[MIT](LICENSE)
