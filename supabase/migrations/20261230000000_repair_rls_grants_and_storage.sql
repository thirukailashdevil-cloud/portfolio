-- ==============================================================================
-- THIRUKAILASH PORTFOLIO & ADMIN CMS — FORWARD REPAIR MIGRATION
-- Migration: 20261230000000_repair_rls_grants_and_storage.sql
--
-- Purpose:
--   Safely hardens an already-initialized database without dropping data:
--   1. Hardens public.is_admin() (empty search_path, null check, revoked from anon)
--   2. Adds updated_at trigger helper & triggers
--   3. Adds data integrity CHECK constraints (contact_messages, projects, etc.)
--   4. Applies explicit least-privilege GRANTs for anon and authenticated
--   5. Rebuilds RLS policies using (select ...) initplan pattern & WITH CHECK
--   6. Adds missing indexes for FK and filtered public queries
--   7. Sets file_size_limit & allowed_mime_types on storage buckets + splits policies
--
-- IMPORTANT:
--   Check whether 20261108000000_init_schema.sql has already been applied before
--   running this migration. This migration is designed to be idempotent.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. HARDEN public.is_admin()
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    (SELECT auth.uid()) IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.admin_users
      WHERE id = (SELECT auth.uid())
    );
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ------------------------------------------------------------------------------
-- 2. UPDATED_AT TRIGGER FUNCTION (SECURITY INVOKER)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'admin_users',
    'profiles',
    'skills',
    'projects',
    'experiences',
    'education',
    'achievements',
    'resumes',
    'site_settings'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_set_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_set_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl,
      tbl
    );
  END LOOP;
END $$;

-- ------------------------------------------------------------------------------
-- 3. DATA INTEGRITY CHECK CONSTRAINTS (NOT VALID so legacy rows don't block)
-- ------------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_contact_full_name_len') THEN
    ALTER TABLE public.contact_messages
      ADD CONSTRAINT chk_contact_full_name_len CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_contact_email_len') THEN
    ALTER TABLE public.contact_messages
      ADD CONSTRAINT chk_contact_email_len CHECK (char_length(trim(email)) BETWEEN 5 AND 254) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_contact_subject_len') THEN
    ALTER TABLE public.contact_messages
      ADD CONSTRAINT chk_contact_subject_len CHECK (char_length(trim(subject)) BETWEEN 3 AND 200) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_contact_message_len') THEN
    ALTER TABLE public.contact_messages
      ADD CONSTRAINT chk_contact_message_len CHECK (char_length(trim(message)) BETWEEN 10 AND 5000) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_contact_status') THEN
    ALTER TABLE public.contact_messages
      ADD CONSTRAINT chk_contact_status CHECK (status IN ('unread', 'read', 'replied', 'archived')) NOT VALID;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_projects_status') THEN
    ALTER TABLE public.projects
      ADD CONSTRAINT chk_projects_status CHECK (status IN ('draft', 'published', 'archived')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_projects_category') THEN
    ALTER TABLE public.projects
      ADD CONSTRAINT chk_projects_category CHECK (category IN ('Professional', 'Personal')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_projects_dev_status') THEN
    ALTER TABLE public.projects
      ADD CONSTRAINT chk_projects_dev_status CHECK (dev_status IN ('Completed', 'In Progress', 'Beta')) NOT VALID;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_profiles_availability') THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT chk_profiles_availability CHECK (availability_status IN ('available', 'busy', 'open')) NOT VALID;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_experiences_type') THEN
    ALTER TABLE public.experiences
      ADD CONSTRAINT chk_experiences_type CHECK (employment_type IN ('Internship', 'Leadership', 'Full-time', 'Contract')) NOT VALID;
  END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 4. MISSING PERFORMANCE INDEXES
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_activity_logs_admin_id
  ON public.admin_activity_logs(admin_id);

CREATE INDEX IF NOT EXISTS idx_projects_featured_published
  ON public.projects(display_order)
  WHERE status = 'published' AND is_featured = true;

-- ------------------------------------------------------------------------------
-- 5. EXPLICIT LEAST-PRIVILEGE GRANTS FOR DATA API ROLES
-- ------------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Revoke broad defaults first
REVOKE ALL ON TABLE
  public.admin_users,
  public.profiles,
  public.skill_categories,
  public.skills,
  public.projects,
  public.project_images,
  public.experiences,
  public.education,
  public.achievements,
  public.resumes,
  public.contact_messages,
  public.social_links,
  public.site_settings,
  public.admin_activity_logs
FROM anon, authenticated;

-- Public read-only tables
GRANT SELECT ON TABLE
  public.profiles,
  public.skill_categories,
  public.skills,
  public.projects,
  public.project_images,
  public.experiences,
  public.education,
  public.achievements,
  public.resumes,
  public.social_links,
  public.site_settings
TO anon, authenticated;

-- Public contact form submission: INSERT ONLY for anon (no SELECT/UPDATE/DELETE)
GRANT INSERT ON TABLE public.contact_messages TO anon, authenticated;

-- Admin-managed tables: grant DML to authenticated; RLS enforces is_admin()
GRANT INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.skill_categories,
  public.skills,
  public.projects,
  public.project_images,
  public.experiences,
  public.education,
  public.achievements,
  public.resumes,
  public.social_links,
  public.site_settings
TO authenticated;

GRANT SELECT, UPDATE, DELETE ON TABLE public.contact_messages TO authenticated;

-- admin_users: authenticated can SELECT own membership row (or admins all); DML via is_admin()
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.admin_users TO authenticated;

-- admin_activity_logs: append-only (no UPDATE or DELETE granted)
GRANT SELECT, INSERT ON TABLE public.admin_activity_logs TO authenticated;

-- ------------------------------------------------------------------------------
-- 6. ENSURE RLS ENABLED + REBUILD HARDENED POLICIES
-- ------------------------------------------------------------------------------
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- Drop previous policies safely
DROP POLICY IF EXISTS "Admins can view admin_users" ON public.admin_users;
DROP POLICY IF EXISTS "Admins can manage admin_users" ON public.admin_users;
DROP POLICY IF EXISTS "Users can check own admin membership" ON public.admin_users;
DROP POLICY IF EXISTS "Admins can insert admin_users" ON public.admin_users;
DROP POLICY IF EXISTS "Admins can update admin_users" ON public.admin_users;
DROP POLICY IF EXISTS "Admins can delete admin_users" ON public.admin_users;

CREATE POLICY "Users can check own admin membership"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

CREATE POLICY "Admins can insert admin_users"
  ON public.admin_users FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admins can update admin_users"
  ON public.admin_users FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admins can delete admin_users"
  ON public.admin_users FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- profiles
DROP POLICY IF EXISTS "Public can view profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can manage profiles" ON public.profiles;

CREATE POLICY "Public can view profiles"
  ON public.profiles FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage profiles"
  ON public.profiles FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- skill_categories
DROP POLICY IF EXISTS "Public can view skill_categories" ON public.skill_categories;
DROP POLICY IF EXISTS "Admins can manage skill_categories" ON public.skill_categories;

CREATE POLICY "Public can view skill_categories"
  ON public.skill_categories FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage skill_categories"
  ON public.skill_categories FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- skills
DROP POLICY IF EXISTS "Public can view enabled skills" ON public.skills;
DROP POLICY IF EXISTS "Admins can manage skills" ON public.skills;

CREATE POLICY "Public can view enabled skills"
  ON public.skills FOR SELECT
  TO anon, authenticated
  USING (is_enabled = true OR (SELECT public.is_admin()));

CREATE POLICY "Admins can manage skills"
  ON public.skills FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- projects
DROP POLICY IF EXISTS "Public can view published projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can manage projects" ON public.projects;

CREATE POLICY "Public can view published projects"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR (SELECT public.is_admin()));

CREATE POLICY "Admins can manage projects"
  ON public.projects FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- project_images
DROP POLICY IF EXISTS "Public can view project_images" ON public.project_images;
DROP POLICY IF EXISTS "Admins can manage project_images" ON public.project_images;

CREATE POLICY "Public can view project_images"
  ON public.project_images FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = project_images.project_id
        AND (projects.status = 'published' OR (SELECT public.is_admin()))
    )
  );

CREATE POLICY "Admins can manage project_images"
  ON public.project_images FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- experiences
DROP POLICY IF EXISTS "Public can view visible experiences" ON public.experiences;
DROP POLICY IF EXISTS "Admins can manage experiences" ON public.experiences;

CREATE POLICY "Public can view visible experiences"
  ON public.experiences FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR (SELECT public.is_admin()));

CREATE POLICY "Admins can manage experiences"
  ON public.experiences FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- education
DROP POLICY IF EXISTS "Public can view visible education" ON public.education;
DROP POLICY IF EXISTS "Admins can manage education" ON public.education;

CREATE POLICY "Public can view visible education"
  ON public.education FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR (SELECT public.is_admin()));

CREATE POLICY "Admins can manage education"
  ON public.education FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- achievements
DROP POLICY IF EXISTS "Public can view visible achievements" ON public.achievements;
DROP POLICY IF EXISTS "Admins can manage achievements" ON public.achievements;

CREATE POLICY "Public can view visible achievements"
  ON public.achievements FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR (SELECT public.is_admin()));

CREATE POLICY "Admins can manage achievements"
  ON public.achievements FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- resumes
DROP POLICY IF EXISTS "Public can view active visible resumes" ON public.resumes;
DROP POLICY IF EXISTS "Admins can manage resumes" ON public.resumes;

CREATE POLICY "Public can view active visible resumes"
  ON public.resumes FOR SELECT
  TO anon, authenticated
  USING ((is_active = true AND is_visible = true) OR (SELECT public.is_admin()));

CREATE POLICY "Admins can manage resumes"
  ON public.resumes FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- contact_messages (strict: public can only insert unread; only admins read/update/delete)
DROP POLICY IF EXISTS "Public can submit contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Admins can view and manage contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Admins can view contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Admins can update contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Admins can delete contact messages" ON public.contact_messages;

CREATE POLICY "Public can submit contact messages"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'unread');

CREATE POLICY "Admins can view contact messages"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY "Admins can update contact messages"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admins can delete contact messages"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- social_links
DROP POLICY IF EXISTS "Public can view visible social links" ON public.social_links;
DROP POLICY IF EXISTS "Admins can manage social links" ON public.social_links;

CREATE POLICY "Public can view visible social links"
  ON public.social_links FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR (SELECT public.is_admin()));

CREATE POLICY "Admins can manage social links"
  ON public.social_links FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- site_settings
DROP POLICY IF EXISTS "Public can view site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admins can manage site settings" ON public.site_settings;

CREATE POLICY "Public can view site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage site settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- admin_activity_logs (append-only for admins)
DROP POLICY IF EXISTS "Admins can view activity logs" ON public.admin_activity_logs;
DROP POLICY IF EXISTS "Admins can insert activity logs" ON public.admin_activity_logs;

CREATE POLICY "Admins can view activity logs"
  ON public.admin_activity_logs FOR SELECT
  TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY "Admins can insert activity logs"
  ON public.admin_activity_logs FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()) AND admin_id = (SELECT auth.uid()));

-- ------------------------------------------------------------------------------
-- 7. HARDEN STORAGE BUCKETS & POLICIES
-- ------------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'portfolio-public',
    'portfolio-public',
    true,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
  ),
  (
    'portfolio-private',
    'portfolio-private',
    false,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public Bucket Read Access" ON storage.objects;
DROP POLICY IF EXISTS "Admin Public Bucket Insert" ON storage.objects;
DROP POLICY IF EXISTS "Admin Public Bucket Update" ON storage.objects;
DROP POLICY IF EXISTS "Admin Public Bucket Delete" ON storage.objects;
DROP POLICY IF EXISTS "Admin Private Bucket Access" ON storage.objects;
DROP POLICY IF EXISTS "Admin Private Bucket Select" ON storage.objects;
DROP POLICY IF EXISTS "Admin Private Bucket Insert" ON storage.objects;
DROP POLICY IF EXISTS "Admin Private Bucket Update" ON storage.objects;
DROP POLICY IF EXISTS "Admin Private Bucket Delete" ON storage.objects;

CREATE POLICY "Public Bucket Read Access"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'portfolio-public');

CREATE POLICY "Admin Public Bucket Insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'portfolio-public' AND (SELECT public.is_admin()));

CREATE POLICY "Admin Public Bucket Update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'portfolio-public' AND (SELECT public.is_admin()))
  WITH CHECK (bucket_id = 'portfolio-public' AND (SELECT public.is_admin()));

CREATE POLICY "Admin Public Bucket Delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'portfolio-public' AND (SELECT public.is_admin()));

CREATE POLICY "Admin Private Bucket Select"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'portfolio-private' AND (SELECT public.is_admin()));

CREATE POLICY "Admin Private Bucket Insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'portfolio-private' AND (SELECT public.is_admin()));

CREATE POLICY "Admin Private Bucket Update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'portfolio-private' AND (SELECT public.is_admin()))
  WITH CHECK (bucket_id = 'portfolio-private' AND (SELECT public.is_admin()));

CREATE POLICY "Admin Private Bucket Delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'portfolio-private' AND (SELECT public.is_admin()));
