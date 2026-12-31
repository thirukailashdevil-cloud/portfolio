-- ==============================================================================
-- THIRUKAILASH.R.N. PORTFOLIO & ADMIN CMS — FORWARD MIGRATION
-- Migration: 20261231000000_add_branding_logo_and_about_settings.sql
--
-- Purpose (non-destructive & idempotent):
--   1. Allow sanitized SVG uploads ('image/svg+xml') in the 'portfolio-public'
--      storage bucket so the Admin Home "Edit Logo" control supports SVG logos
--      (SVG payloads are strictly sanitized server-side in /api/storage/upload-logo).
--   2. Seed default `site_settings` entry for `key = 'about'` only if missing,
--      preserving existing portfolio copy and never overwriting admin edits.
--   3. Ensure `site_settings` entry for `key = 'branding'` contains `logo_url`
--      and `logo_storage_path` keys (defaulting to NULL) without overwriting
--      any existing custom values.
--
-- Rollback instructions (run manually only if reverting this migration):
--   UPDATE storage.buckets
--     SET allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
--     WHERE id = 'portfolio-public';
--   DELETE FROM public.site_settings WHERE key = 'about';
--   UPDATE public.site_settings
--     SET value = value - 'logo_url' - 'logo_storage_path'
--     WHERE key = 'branding';
--
-- IMPORTANT:
--   Do NOT overwrite existing records. Review before running in Supabase SQL Editor.
-- ==============================================================================

-- 1. Enable SVG MIME type on portfolio-public bucket (preserving existing MIME list)
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'application/pdf'
]
WHERE id = 'portfolio-public';

-- 2. Safely initialize logo_url / logo_storage_path inside branding settings if absent
UPDATE public.site_settings
SET value = value ||
  CASE WHEN value ? 'logo_url' THEN '{}'::jsonb ELSE '{"logo_url": null}'::jsonb END ||
  CASE WHEN value ? 'logo_storage_path' THEN '{}'::jsonb ELSE '{"logo_storage_path": null}'::jsonb END
WHERE key = 'branding';

-- 3. Seed default `about` settings only if not already present
INSERT INTO public.site_settings (key, value)
VALUES (
  'about',
  '{
    "headline": "About Me",
    "subtitle": "The union of martial arts rigor and software engineering excellence.",
    "narrative_heading": "Engineering with Focus and Intent",
    "secondary_paragraphs": [
      "Beyond the terminal, I am a 1st Dan Black Belt in International Shorin-Ryu Karate and a two-time State Championship Winner. The daily discipline required to perfect complex Katas and withstand tactical sparring directly translates into the way I write code: clean, structured, thoroughly tested, and resilient against edge cases.",
      "Whether architecting full-stack web applications with Next.js and Supabase, optimizing relational database schemas, or designing responsive interfaces with Tailwind CSS, I approach every engineering sprint with relentless perseverance and an eagerness to master modern tools."
    ],
    "highlights": [
      { "id": "h1", "label": "1st Dan Black Belt", "detail": "Shorin-Ryu Karate" },
      { "id": "h2", "label": "President", "detail": "BCA Coding Club" },
      { "id": "h3", "label": "Two-time", "detail": "State Champion" },
      { "id": "h4", "label": "BCA Expected Graduation", "detail": "2027" }
    ],
    "interests": [
      "Full-Stack Web Systems",
      "UI/UX Motion Design",
      "Relational Database Architecture",
      "Security & RLS Hardening",
      "Martial Arts Discipline"
    ],
    "expertise_tags": [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Supabase",
      "PostgreSQL"
    ],
    "pillars": [
      {
        "id": "p1",
        "title": "Clean Architecture",
        "description": "Emphasis on modular code, strong TypeScript typing, robust data contracts, and separation of concerns.",
        "icon": "code",
        "order": 1
      },
      {
        "id": "p2",
        "title": "Martial Discipline",
        "description": "Steadfast consistency, meticulous attention to detail, and calm composure when resolving complex bugs.",
        "icon": "flame",
        "order": 2
      },
      {
        "id": "p3",
        "title": "Continuous Growth",
        "description": "Relentless curiosity to explore modern frameworks, performance patterns, and collaborative leadership.",
        "icon": "target",
        "order": 3
      }
    ],
    "location_note": "Open to local roles, internships, and remote global engineering teams.",
    "cta_title": "Interested in working together?",
    "cta_subtitle": "Let''s discuss how I can contribute to your project or team.",
    "is_visible": true,
    "display_order": 2
  }'::jsonb
)
ON CONFLICT (key) DO NOTHING;
