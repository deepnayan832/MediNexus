# Contributing to MediNexus

Thank you for contributing to MediNexus!

## Development Setup

```bash
npm install
cp .env.example .env
npm run dev          # Frontend (Vite on 127.0.0.1:5173)
npm run server:start # Backend API (Node.js + SQLite on 127.0.0.1:8787)
```

## Verification Before Opening a PR

```bash
npm run build        # TypeScript check across app, node, server + Vite bundle
npm run test:server  # Full API, RBAC, and workflow integration suite
```

## Coding & Security Guidelines

- Never commit `.env`, real patient records, or credentials.
- Enforce server-side role checks and ownership validation on every endpoint.
- Keep `index.html` free of inline `<script>` tags so strict CSP (`script-src 'self'`) holds.
