# Database Migrations Workflow

Git push does **not** automatically apply SQL migrations, and executing SQL remotely does **not** update this repository. Keep both independently verified.

## Current Migration Files

1. `supabase/migrations/20261108000000_init_schema.sql` — initial 14 tables, `is_admin()`, RLS, and storage buckets.
2. `supabase/migrations/20261230000000_repair_rls_grants_and_storage.sql` — idempotent forward hardening migration:
   - Hardens `public.is_admin()` (`SET search_path = ''`, null guard, revokes `EXECUTE` from `PUBLIC` and `anon`, grants to `authenticated`)
   - Adds `public.set_updated_at()` (`SECURITY INVOKER`) triggers
   - Adds CHECK constraints (`NOT VALID`) on `contact_messages`, `projects`, `profiles`, `experiences`
   - Applies explicit least-privilege `GRANT`s after `REVOKE ALL`
   - Rebuilds RLS policies using `(SELECT ...)` initplans and enforces `status = 'unread'` on public contact inserts
   - Adds `idx_activity_logs_admin_id` and `idx_projects_featured_published`
   - Sets 10 MB `file_size_limit` and `allowed_mime_types` on `portfolio-public` and `portfolio-private`, splitting storage policies cleanly

## Supporting SQL Files

- `supabase/seed.sql` — idempotent initial portfolio content (UUIDs corrected to valid hex in commit `78afaac`)
- `supabase/verification.sql` — read-only checks for migration ledger, RLS, row counts, grants, policies, functions, triggers, and storage buckets

## Safe Application Procedure

1. Query `supabase_migrations.schema_migrations` first to verify exact applied versions.
2. Never re-run a non-idempotent initialization migration if tables already exist.
3. Apply only verified missing forward migrations in chronological order.
4. Run `supabase/verification.sql` and `npm run verify:supabase`.
5. Run `npm run verify:health` against the running app (`GET /api/health/ready` must return `200`).
