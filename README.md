# R.N. Thirukailash — Personal Portfolio & Admin CMS

> **"Discipline Beyond Code"** — Next.js 16 App Router portfolio and integrated path-based Admin CMS backed by Supabase PostgreSQL, Auth, Row-Level Security (RLS), and Storage, deployed on Vercel.

---

## 1. Tech Stack

- **Framework**: Next.js 16 (`proxy.ts`, App Router, Server Components, Server Actions, Route Handlers)
- **UI**: React 19, TypeScript (strict), Tailwind CSS, Lucide React
- **Motion**: Framer Motion 12 (unified motion tokens in `lib/motion.ts`, `prefers-reduced-motion` aware)
- **Backend**: Supabase PostgreSQL (RLS), Supabase Auth (`@supabase/ssr`), Supabase Storage (direct signed uploads)
- **Hosting**: Vercel (`thiru-portfolio` single project with hostname-based isolation: `thirukailash.vercel.app` for public portfolio, `thiru-admin.vercel.app` for admin CMS)

---

## 2. Route Structure & Hostname Isolation

In production, a single Next.js application serves two independent Vercel domains via `proxy.ts`:

| Portal | Production Domain | Routes |
| :--- | :--- | :--- |
| **Public Portfolio** | `https://thirukailash.vercel.app` | `/`, `/about`, `/projects`, `/projects/[slug]`, `/skills`, `/experience`, `/achievements`, `/resume`, `/contact` (`/admin/*`, `/api/auth/*`, and `/api/storage/*` return `404`) |
| **Admin CMS** | `https://thiru-admin.vercel.app` | `/` (login or dashboard), `/login`, `/reset-password`, `/dashboard`, `/profile`, `/projects`, `/skills`, `/experience`, `/education`, `/achievements`, `/resume`, `/messages`, `/social-links`, `/website-settings`, `/activity-logs` (canonical `/admin/*` paths) — always served with `X-Robots-Tag: noindex, nofollow` and `Disallow: /` |
| **API / Health** | Both domains | `/api/health` (liveness), `/api/health/ready` (env + Supabase readiness) |
| **Auth / Storage API** | Admin domain (and localhost/preview) | `/api/auth/callback`, `/api/storage/signed-upload`, `/api/storage/signed-url`, `/api/storage/object` |

Locally (`http://localhost:3000`) and on Vercel Preview URLs, both the public portfolio and `/admin/*` routes are served from the same host.

---

## 3. Environment Variables

Copy `.env.example` to `.env.local` for local development and configure the same variables in Vercel (**Development**, **Preview**, **Production**):

```ini
NEXT_PUBLIC_SITE_URL=http://localhost:3000
PUBLIC_SITE_URL=http://localhost:3000
ADMIN_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key-here
```

For Vercel Production:

```ini
NEXT_PUBLIC_SITE_URL=https://thirukailash.vercel.app
PUBLIC_SITE_URL=https://thirukailash.vercel.app
ADMIN_SITE_URL=https://thiru-admin.vercel.app
```

> **Security**: Never place a `service_role` or `sb_secret_*` key in any `NEXT_PUBLIC_` variable, and never commit `.env.local`.

---

## 4. Supabase Database Setup

1. Open **Supabase Dashboard → SQL Editor**.
2. Check migration status first:
   ```sql
   SELECT version, name FROM supabase_migrations.schema_migrations ORDER BY version;
   ```
3. Run `supabase/migrations/20261108000000_init_schema.sql` **only if not already applied**.
4. Run the idempotent forward repair migration:
   `supabase/migrations/20261230000000_repair_rls_grants_and_storage.sql`
   (Hardens `public.is_admin()`, applies explicit least-privilege `GRANT`s, rebuilds RLS policies with `(select ...)` initplans, enforces `status = 'unread'` on public contact inserts, adds CHECK constraints and `updated_at` triggers, adds indexes, and hardens storage buckets with 10 MB limits and MIME allowlists.)
5. Run `supabase/seed.sql` (idempotent) to populate initial content, then review flagged items via the Admin CMS (social links, internship dates, real resume PDF, project URLs).
6. Run `supabase/verification.sql` to verify RLS, grants, policies, triggers, functions, and buckets.
7. Create your admin user in **Authentication → Users** (disable public signups in Auth settings), then register their UID:
   ```sql
   INSERT INTO public.admin_users (id, email, role)
   VALUES ('<AUTH_USER_UUID>', '<ADMIN_EMAIL>', 'admin')
   ON CONFLICT (id) DO NOTHING;
   ```

---

## 5. Supabase Auth Redirect URL Configuration

In **Supabase Dashboard → Authentication → URL Configuration**:

- **Site URL**: `https://thirukailash.vercel.app`
- **Redirect URLs**:
  - `http://localhost:3000/api/auth/callback`
  - `http://localhost:3000/api/auth/callback**`
  - `https://thiru-admin.vercel.app/api/auth/callback`
  - `https://thiru-admin.vercel.app/api/auth/callback**`
  - `https://*-thiru-4b68.vercel.app/api/auth/callback**` (scoped strictly to your Vercel team preview pattern)

Disable **Allow new users to sign up** if only the portfolio owner should have an Auth account.

---

## 6. Local Commands

```bash
npm ci
npm run lint
npm run typecheck
npm run build
npm run start
```

Development server:

```bash
npm run dev
```

- Public site: `http://localhost:3000`
- Admin CMS: `http://localhost:3000/admin/login`
- Liveness: `http://localhost:3000/api/health`
- Readiness: `http://localhost:3000/api/health/ready`

---

## 7. Vercel Deployment

1. Import `https://github.com/thirukailashdevil-cloud/portfolio.git` (branch `main`) in Vercel.
2. Framework Preset: **Next.js** (Build: `npm run build`, Install: `npm ci`).
3. Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `PUBLIC_SITE_URL`, and `ADMIN_SITE_URL` per environment.
4. Assign both production domains (`thirukailash.vercel.app` and `thiru-admin.vercel.app`) to the `thiru-portfolio` project.
5. Deploy Preview, verify `/api/health/ready`, auth, CRUD, contact form, and uploads.
6. Promote/deploy Production and update Supabase Auth Redirect URLs with `https://thiru-admin.vercel.app/api/auth/callback**`.
