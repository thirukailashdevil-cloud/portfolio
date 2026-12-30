# Security Checklist

- [ ] `.env`, `.env.local`, and private keys ignored by `.gitignore` and absent from Git history
- [ ] `.env.example` contains placeholders only
- [ ] No `service_role` or `sb_secret_*` key used in browser code, `NEXT_PUBLIC_*` env vars, or committed files
- [ ] RLS enabled on all 14 `public` tables
- [ ] Explicit least-privilege `GRANT`s applied (`anon` has `SELECT` on 11 public tables and `INSERT` only on `contact_messages`)
- [ ] `public.is_admin()` has `SET search_path = ''` and `EXECUTE` revoked from `PUBLIC` and `anon`
- [ ] `contact_messages`, `admin_users`, and `admin_activity_logs` unreadable by `anon` and non-admin `authenticated` users
- [ ] Every `app/admin/*/page.tsx` calls `requireAdminOrRedirect()` and every admin Server Action / Storage API calls `requireAdmin()`
- [ ] Auth callbacks validate redirect paths via `sanitizeRedirectPath()` (no open redirects)
- [ ] Direct signed uploads enforce bucket allowlist, folder allowlist, 10 MB cap, MIME + extension match, and sanitized paths
- [ ] `portfolio-private` stays private; signed read URLs expire in 300s and require admin auth
- [ ] Security headers active (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, plus `X-Robots-Tag: noindex, nofollow` and `no-store` on `/admin/*`)
- [ ] Public signups disabled in Supabase Auth settings when only the portfolio owner holds an account
- [ ] Content from database rows treated strictly as untrusted data (no `dangerouslySetInnerHTML`)
