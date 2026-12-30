# Deployment Guide (Vercel)

## Environments

Keep Development, Preview, and Production environment variables separate. Never replace Production URLs with `http://localhost:3000`.

| Variable | Development | Preview | Production |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Leave unset to fall back to `VERCEL_URL` | `https://thirukailash.vercel.app` |
| `PUBLIC_SITE_URL` | `http://localhost:3000` | Leave unset to fall back to `VERCEL_URL` | `https://thirukailash.vercel.app` |
| `ADMIN_SITE_URL` | `http://localhost:3000` | Leave unset (keeps `/admin/*` on Preview host) | `https://thiru-admin.vercel.app` |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<dev-or-project>.supabase.co` | Preview project URL | Production project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Matching `anon` / `sb_publishable_` key | Matching Preview key | Matching Production key |

## Vercel Import & Domain Steps

1. Import `https://github.com/thirukailashdevil-cloud/portfolio.git` (branch `main`) as project **`thiru-portfolio`**.
2. Framework Preset: **Next.js / Services** (`vercel.json` builds with `npm run build`).
3. Configure the environment variables above per environment.
4. Attach both production domains to `thiru-portfolio`:
   - Public: `https://thirukailash.vercel.app`
   - Admin: `https://thiru-admin.vercel.app`
5. Deploy Preview and test `/api/health`, `/api/health/ready`, public pages, `/admin/login`, contact form, and uploads.
6. Configure **Supabase Dashboard → Authentication → URL Configuration**:
   - Site URL: `https://thirukailash.vercel.app`
   - Redirect URLs:
     - `http://localhost:3000/api/auth/callback`
     - `http://localhost:3000/api/auth/callback**`
     - `https://thiru-admin.vercel.app/api/auth/callback`
     - `https://thiru-admin.vercel.app/api/auth/callback**`
     - `https://*-thiru-4b68.vercel.app/api/auth/callback**`
7. Promote to Production and re-run `VERIFY_BASE_URL=https://thirukailash.vercel.app npm run verify:health`.

> Legacy `render.yaml` remains in the repository for history only; Vercel is the target hosting platform. Do not create paid services or change DNS without explicit approval.
