# Deployment Guide (Vercel)

## Environments

Keep Development, Preview, and Production environment variables separate. Never replace Production URLs with `http://localhost:3000`.

| Variable | Development | Preview | Production |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Preview URL (or leave unset to fall back to `VERCEL_URL`) | `https://<your-production-domain>` |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<dev-or-project>.supabase.co` | Preview project URL | Production project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Matching `anon` / `sb_publishable_` key | Matching Preview key | Matching Production key |

## Vercel Import Steps

1. Import `https://github.com/thirukailashdevil-cloud/portfolio.git` (branch `main`).
2. Framework Preset: **Next.js** (Install: `npm ci`, Build: `npm run build`).
3. Configure the three environment variables above per environment.
4. Deploy Preview and test `/api/health`, `/api/health/ready`, public pages, `/admin/login`, contact form, and uploads.
5. Configure **Supabase Dashboard → Authentication → URL Configuration**:
   - Site URL: `https://<your-production-domain>`
   - Redirect URLs:
     - `http://localhost:3000/api/auth/callback`
     - `http://localhost:3000/api/auth/callback**`
     - `https://<your-production-domain>/api/auth/callback`
     - `https://<your-production-domain>/api/auth/callback**`
     - `https://*-<your-vercel-scope>.vercel.app/api/auth/callback**`
6. Promote to Production and re-run `VERIFY_BASE_URL=https://<your-production-domain> npm run verify:health`.

> Legacy `render.yaml` remains in the repository for history only; Vercel is the target hosting platform. Do not create paid services or change DNS without explicit approval.
