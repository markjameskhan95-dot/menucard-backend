# menucard-backend

Node.js + Express + MongoDB REST API for the MenuCard SaaS (Phase 0).

## Requirements

- Node.js 20+
- pnpm 9+
- MongoDB Atlas (or local MongoDB)
- Cloudinary account (free tier)

## Getting started

```bash
pnpm install
cp .env.example .env
# edit .env with your MongoDB URI and Cloudinary keys

# seed the FREE plan and the initial super admin user
pnpm seed

# run in dev mode with auto-reload
pnpm dev
```

The API is served at `http://localhost:4000` with base path `/api/v1`.

## Architecture

```
src/
  server.js            Entry point
  app.js               Express app, middleware, routes
  config/env.js        Typed env loader
  lib/                 Low-level helpers (jwt, cloudinary, whatsapp, asyncHandler)
  middleware/          auth, role, validate, upload, error handlers
  models/              Mongoose schemas
  services/            Business logic (no Express concerns)
  controllers/         HTTP handlers (call services)
  routes/              Route files (register controllers)
scripts/seed.js        Idempotent seed: FREE plan + super admin
```

## Auth

- JWT access token (15 min) + refresh token (7 days) — both in `httpOnly` cookies.
- Refresh-token rotation on every `/auth/refresh`.
- Sessions collection stores hashed refresh tokens so they can be revoked.

See the spec for full endpoint list (`/api/v1/auth/*`, `/admin/*`, `/store`,
`/products`, `/categories`, `/orders`, `/uploads/*`, `/analytics/*`, `/public/*`).
