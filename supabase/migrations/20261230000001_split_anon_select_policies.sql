-- ==============================================================================
-- THIRUKAILASH PORTFOLIO — FORWARD FIX: SPLIT ANON & AUTHENTICATED SELECT POLICIES
-- Migration: 20261230000001_split_anon_select_policies.sql
--
-- Why:
--   20261230000000_repair_rls_grants_and_storage.sql revoked EXECUTE on
--   public.is_admin() from anon (correct least privilege), while combined
--   SELECT policies targeted `TO anon, authenticated` and referenced
--   public.is_admin(). Postgres checks EXECUTE privileges on referenced
--   functions even inside an OR branch, causing HTTP 401 / 42501 for anon.
--
-- Fix:
--   Keep public.is_admin() revoked from PUBLIC & anon, and split SELECT policies:
--   - `TO anon`: pure published/visible column filter (no is_admin() call)
--   - `TO authenticated`: published/visible OR (SELECT public.is_admin())
-- ==============================================================================

-- skills
DROP POLICY IF EXISTS "Public can view enabled skills" ON public.skills;
DROP POLICY IF EXISTS "Anon can view enabled skills" ON public.skills;
DROP POLICY IF EXISTS "Authenticated can view enabled or admin skills" ON public.skills;

CREATE POLICY "Anon can view enabled skills"
  ON public.skills FOR SELECT
  TO anon
  USING (is_enabled = true);

CREATE POLICY "Authenticated can view enabled or admin skills"
  ON public.skills FOR SELECT
  TO authenticated
  USING (is_enabled = true OR (SELECT public.is_admin()));

-- projects
DROP POLICY IF EXISTS "Public can view published projects" ON public.projects;
DROP POLICY IF EXISTS "Anon can view published projects" ON public.projects;
DROP POLICY IF EXISTS "Authenticated can view published or admin projects" ON public.projects;

CREATE POLICY "Anon can view published projects"
  ON public.projects FOR SELECT
  TO anon
  USING (status = 'published');

CREATE POLICY "Authenticated can view published or admin projects"
  ON public.projects FOR SELECT
  TO authenticated
  USING (status = 'published' OR (SELECT public.is_admin()));

-- project_images
DROP POLICY IF EXISTS "Public can view project_images" ON public.project_images;
DROP POLICY IF EXISTS "Anon can view published project_images" ON public.project_images;
DROP POLICY IF EXISTS "Authenticated can view published or admin project_images" ON public.project_images;

CREATE POLICY "Anon can view published project_images"
  ON public.project_images FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = project_images.project_id
        AND projects.status = 'published'
    )
  );

CREATE POLICY "Authenticated can view published or admin project_images"
  ON public.project_images FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = project_images.project_id
        AND (projects.status = 'published' OR (SELECT public.is_admin()))
    )
  );

-- experiences
DROP POLICY IF EXISTS "Public can view visible experiences" ON public.experiences;
DROP POLICY IF EXISTS "Anon can view visible experiences" ON public.experiences;
DROP POLICY IF EXISTS "Authenticated can view visible or admin experiences" ON public.experiences;

CREATE POLICY "Anon can view visible experiences"
  ON public.experiences FOR SELECT
  TO anon
  USING (is_visible = true);

CREATE POLICY "Authenticated can view visible or admin experiences"
  ON public.experiences FOR SELECT
  TO authenticated
  USING (is_visible = true OR (SELECT public.is_admin()));

-- education
DROP POLICY IF EXISTS "Public can view visible education" ON public.education;
DROP POLICY IF EXISTS "Anon can view visible education" ON public.education;
DROP POLICY IF EXISTS "Authenticated can view visible or admin education" ON public.education;

CREATE POLICY "Anon can view visible education"
  ON public.education FOR SELECT
  TO anon
  USING (is_visible = true);

CREATE POLICY "Authenticated can view visible or admin education"
  ON public.education FOR SELECT
  TO authenticated
  USING (is_visible = true OR (SELECT public.is_admin()));

-- achievements
DROP POLICY IF EXISTS "Public can view visible achievements" ON public.achievements;
DROP POLICY IF EXISTS "Anon can view visible achievements" ON public.achievements;
DROP POLICY IF EXISTS "Authenticated can view visible or admin achievements" ON public.achievements;

CREATE POLICY "Anon can view visible achievements"
  ON public.achievements FOR SELECT
  TO anon
  USING (is_visible = true);

CREATE POLICY "Authenticated can view visible or admin achievements"
  ON public.achievements FOR SELECT
  TO authenticated
  USING (is_visible = true OR (SELECT public.is_admin()));

-- resumes
DROP POLICY IF EXISTS "Public can view active visible resumes" ON public.resumes;
DROP POLICY IF EXISTS "Anon can view active visible resumes" ON public.resumes;
DROP POLICY IF EXISTS "Authenticated can view active or admin resumes" ON public.resumes;

CREATE POLICY "Anon can view active visible resumes"
  ON public.resumes FOR SELECT
  TO anon
  USING (is_active = true AND is_visible = true);

CREATE POLICY "Authenticated can view active or admin resumes"
  ON public.resumes FOR SELECT
  TO authenticated
  USING ((is_active = true AND is_visible = true) OR (SELECT public.is_admin()));

-- social_links
DROP POLICY IF EXISTS "Public can view visible social links" ON public.social_links;
DROP POLICY IF EXISTS "Anon can view visible social links" ON public.social_links;
DROP POLICY IF EXISTS "Authenticated can view visible or admin social links" ON public.social_links;

CREATE POLICY "Anon can view visible social links"
  ON public.social_links FOR SELECT
  TO anon
  USING (is_visible = true);

CREATE POLICY "Authenticated can view visible or admin social links"
  ON public.social_links FOR SELECT
  TO authenticated
  USING (is_visible = true OR (SELECT public.is_admin()));
