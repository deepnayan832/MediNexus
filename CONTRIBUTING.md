# Contributing to MediNexus

## Local Setup

1. Requires **Node.js 24+** and **npm**.
2. Install dependencies:
   ```bash
   npm ci
   ```
3. Run tests and verify TypeScript + Vite builds before submitting a PR:
   ```bash
   npm test
   npm run build
   ```

## Engineering & Security Standards

- Preserve strict role-based access control (RBAC) across `admin`, `doctor`, `staff`, and `patient` routes.
- Never commit real patient data, credentials, or `.env` files.
- Keep `index.html` wired to `/src/main.tsx` and avoid unpinned external CDN scripts.
