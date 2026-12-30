-- ==============================================================================
-- THIRUKAILASH PORTFOLIO — SUPABASE VERIFICATION QUERIES (READ-ONLY)
-- Run in Supabase Dashboard -> SQL Editor after applying migrations.
-- ==============================================================================

-- 1. Check migration history (verify whether init_schema & repair migrations ran)
SELECT version, name
FROM supabase_migrations.schema_migrations
ORDER BY version;

-- 2. Verify all 14 public tables exist and have RLS ENABLED
SELECT
  tablename,
  rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 3. Inspect row counts across all portfolio tables
SELECT 'admin_users' AS table_name, COUNT(*) AS row_count FROM public.admin_users
UNION ALL SELECT 'profiles', COUNT(*) FROM public.profiles
UNION ALL SELECT 'skill_categories', COUNT(*) FROM public.skill_categories
UNION ALL SELECT 'skills', COUNT(*) FROM public.skills
UNION ALL SELECT 'projects', COUNT(*) FROM public.projects
UNION ALL SELECT 'project_images', COUNT(*) FROM public.project_images
UNION ALL SELECT 'experiences', COUNT(*) FROM public.experiences
UNION ALL SELECT 'education', COUNT(*) FROM public.education
UNION ALL SELECT 'achievements', COUNT(*) FROM public.achievements
UNION ALL SELECT 'resumes', COUNT(*) FROM public.resumes
UNION ALL SELECT 'contact_messages', COUNT(*) FROM public.contact_messages
UNION ALL SELECT 'social_links', COUNT(*) FROM public.social_links
UNION ALL SELECT 'site_settings', COUNT(*) FROM public.site_settings
UNION ALL SELECT 'admin_activity_logs', COUNT(*) FROM public.admin_activity_logs
ORDER BY table_name;

-- 4. Verify least-privilege table GRANTs for anon and authenticated
SELECT
  table_name,
  grantee,
  string_agg(privilege_type, ', ' ORDER BY privilege_type) AS privileges
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND grantee IN ('anon', 'authenticated')
GROUP BY table_name, grantee
ORDER BY table_name, grantee;

-- 5. Verify RLS policies across all public tables
SELECT
  tablename,
  policyname,
  cmd,
  roles,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- 6. Verify is_admin() security attributes and execute privileges
SELECT
  p.proname AS function_name,
  p.prosecdef AS security_definer,
  p.proconfig AS config,
  has_function_privilege('anon', p.oid, 'EXECUTE') AS anon_can_execute,
  has_function_privilege('authenticated', p.oid, 'EXECUTE') AS authenticated_can_execute
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname IN ('is_admin', 'set_updated_at');

-- 7. Verify updated_at triggers exist
SELECT
  event_object_table AS table_name,
  trigger_name,
  event_manipulation,
  action_timing
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- 8. Verify storage buckets and limits
SELECT
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets
WHERE id IN ('portfolio-public', 'portfolio-private')
ORDER BY id;

-- 9. Verify storage.objects RLS policies
SELECT
  policyname,
  cmd,
  roles,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
ORDER BY policyname;

-- 10. Verify anon CANNOT select private contact messages (run with role check)
SELECT
  has_table_privilege('anon', 'public.contact_messages', 'SELECT') AS anon_can_select_messages,
  has_table_privilege('anon', 'public.contact_messages', 'INSERT') AS anon_can_insert_messages,
  has_table_privilege('anon', 'public.admin_users', 'SELECT') AS anon_can_select_admins,
  has_table_privilege('anon', 'public.admin_activity_logs', 'SELECT') AS anon_can_select_logs;
