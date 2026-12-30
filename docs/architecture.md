# Architecture Overview

Single-domain Next.js 16 (App Router) portfolio and path-based Admin CMS backed by Supabase PostgreSQL, Auth, Row-Level Security (RLS), and Storage.

## Route Structure

- **Public portfolio**: `/`, `/about`, `/projects`, `/projects/[slug]`, `/skills`, `/experience`, `/achievements`, `/resume`, `/contact`
- **Admin CMS**: `/admin/login`, `/admin/reset-password`, `/admin/dashboard`, `/admin/profile`, `/admin/projects`, `/admin/skills`, `/admin/experience`, `/admin/education`, `/admin/achievements`, `/admin/resume`, `/admin/messages`, `/admin/social-links`, `/admin/website-settings`, `/admin/activity-logs`
- **API & Health**:
  - `GET /api/health` — liveness probe (`200 ok`)
  - `GET /api/health/ready` — env + minimal Supabase `GET` probe (`200 ready` or `503 not_ready`)
  - `GET /api/auth/callback` — PKCE / OTP recovery callback with open-redirect guard and `admin_users` check
  - `POST /api/storage/signed-upload`, `GET /api/storage/signed-url`, `DELETE /api/storage/object` — admin-only direct signed Storage handlers

## Key Modules

- `proxy.ts` — Next.js 16 request proxy refreshing SSR sessions, applying security headers, and redirecting unauthenticated `/admin/*` requests
- `lib/env.ts` — strict env validation (rejects placeholders and accidental secret/service-role keys in `NEXT_PUBLIC_`), origin resolution, redirect/URL sanitizers
- `lib/supabase/` — `client.ts`, `server.ts`, `proxy.ts`, and `admin.ts` (`requireAdmin()`, `requireAdminOrRedirect()`, `logAdminActivity()`)
- `lib/db/` — `types.ts`, `queries.ts` (public read-only), `admin-queries.ts` (strict admin-only), `defaults.ts` (unconfigured public preview only)
- `lib/actions/` — validated Server Actions calling `requireAdmin()` before every mutation
- `lib/storage/upload.ts` — browser direct upload via signed URL with XHR progress reporting
- `lib/motion.ts` & `components/motion/` — unified Framer Motion 12 tokens and reduced-motion-safe primitives
