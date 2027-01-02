export const BRAND_NAME = "R.N. THIRUKAILASH";
export const BRAND_TAGLINE = "Discipline Beyond Code";
export const BRAND_MONOGRAM = "RT";

export interface BrandingConfig {
  site_name: string;
  logo_text: string;
  logo_url: string | null;
  logo_storage_path: string | null;
  tagline: string;
  footer_credit: string;
}

export interface AboutPillar {
  id: string;
  title: string;
  description: string;
  icon: "code" | "flame" | "target" | "shield" | "sparkles" | "layers";
  order: number;
}

export interface AboutHighlight {
  id: string;
  label: string;
  detail: string;
}

export interface AboutContentConfig {
  headline: string;
  subtitle: string;
  narrative_heading: string;
  portrait_url: string | null;
  secondary_paragraphs: string[];
  highlights: AboutHighlight[];
  interests: string[];
  expertise_tags: string[];
  pillars: AboutPillar[];
  location_note: string;
  cta_title: string;
  cta_subtitle: string;
  is_visible: boolean;
  display_order: number;
}

export interface GallerySettingsConfig {
  heading_prefix: string;
  heading_accent: string;
  banner_title: string;
  button_label: string;
  cover_image_url: string | null;
  is_visible: boolean;
  display_order: number;
}

export const DEFAULT_GALLERY_SETTINGS: GallerySettingsConfig = {
  heading_prefix: "My",
  heading_accent: "Gallery",
  banner_title: "A Journey Captured in Frames",
  button_label: "View My Gallery",
  cover_image_url: null,
  is_visible: true,
  display_order: 3.1,
};

export const DEFAULT_BRANDING: BrandingConfig = {
  site_name: BRAND_NAME,
  logo_text: BRAND_MONOGRAM,
  logo_url: null,
  logo_storage_path: null,
  tagline: BRAND_TAGLINE,
  footer_credit: `Designed & Engineered by ${BRAND_NAME}. All rights reserved.`,
};

export const DEFAULT_ABOUT_CONTENT: AboutContentConfig = {
  headline: "About Me",
  subtitle: "The union of martial arts rigor and software engineering excellence.",
  narrative_heading: "Engineering with Focus and Intent",
  portrait_url: null,
  secondary_paragraphs: [
    "Beyond the terminal, I am a 1st Dan Black Belt in International Shorin-Ryu Karate and a two-time State Championship Winner. The daily discipline required to perfect complex Katas and withstand tactical sparring directly translates into the way I write code: clean, structured, thoroughly tested, and resilient against edge cases.",
    "Whether architecting full-stack web applications with Next.js and Supabase, optimizing relational database schemas, or designing responsive interfaces with Tailwind CSS, I approach every engineering sprint with relentless perseverance and an eagerness to master modern tools.",
  ],
  highlights: [
    { id: "h1", label: "1st Dan Black Belt", detail: "Shorin-Ryu Karate" },
    { id: "h2", label: "President", detail: "BCA Coding Club" },
    { id: "h3", label: "Two-time", detail: "State Champion" },
    { id: "h4", label: "BCA Expected Graduation", detail: "2027" },
  ],
  interests: [
    "Full-Stack Web Systems",
    "UI/UX Motion Design",
    "Relational Database Architecture",
    "Security & RLS Hardening",
    "Martial Arts Discipline",
  ],
  expertise_tags: [
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "Supabase",
    "PostgreSQL",
  ],
  pillars: [
    {
      id: "p1",
      title: "Clean Architecture",
      description:
        "Emphasis on modular code, strong TypeScript typing, robust data contracts, and separation of concerns.",
      icon: "code",
      order: 1,
    },
    {
      id: "p2",
      title: "Martial Discipline",
      description:
        "Steadfast consistency, meticulous attention to detail, and calm composure when resolving complex bugs.",
      icon: "flame",
      order: 2,
    },
    {
      id: "p3",
      title: "Continuous Growth",
      description:
        "Relentless curiosity to explore modern frameworks, performance patterns, and collaborative leadership.",
      icon: "target",
      order: 3,
    },
  ],
  location_note: "Open to local roles, internships, and remote global engineering teams.",
  cta_title: "Interested in working together?",
  cta_subtitle: "Let's discuss how I can contribute to your project or team.",
  is_visible: true,
  display_order: 2,
};

export function resolveBranding(raw?: Record<string, any> | null): BrandingConfig {
  const siteName =
    typeof raw?.site_name === "string" && raw.site_name.trim()
      ? raw.site_name.trim()
      : DEFAULT_BRANDING.site_name;

  // Upgrade legacy "R.N. Thirukailash" setting display gracefully if unchanged? No, respect DB edits!
  const logoText =
    typeof raw?.logo_text === "string" && raw.logo_text.trim()
      ? raw.logo_text.trim().slice(0, 4).toUpperCase()
      : DEFAULT_BRANDING.logo_text;

  const logoUrl =
    typeof raw?.logo_url === "string" && raw.logo_url.trim()
      ? raw.logo_url.trim()
      : null;

  const logoStoragePath =
    typeof raw?.logo_storage_path === "string" && raw.logo_storage_path.trim()
      ? raw.logo_storage_path.trim()
      : null;

  const tagline =
    typeof raw?.tagline === "string" && raw.tagline.trim()
      ? raw.tagline.trim()
      : DEFAULT_BRANDING.tagline;

  const footerCredit =
    typeof raw?.footer_credit === "string" && raw.footer_credit.trim()
      ? raw.footer_credit.trim()
      : DEFAULT_BRANDING.footer_credit;

  return {
    site_name: siteName,
    logo_text: logoText,
    logo_url: logoUrl,
    logo_storage_path: logoStoragePath,
    tagline,
    footer_credit: footerCredit,
  };
}

export function resolveAboutContent(
  raw?: Record<string, any> | null,
  sectionMeta?: Record<string, any> | null
): AboutContentConfig {
  const safeStrings = (val: unknown, fallback: string[]) =>
    Array.isArray(val)
      ? val.filter((v): v is string => typeof v === "string" && v.trim().length > 0).map((v) => v.trim())
      : fallback;

  const safeHighlights = (val: unknown): AboutHighlight[] => {
    if (!Array.isArray(val)) return DEFAULT_ABOUT_CONTENT.highlights;
    return val
      .filter((item): item is Record<string, any> => Boolean(item && typeof item === "object"))
      .map((item, idx) => ({
        id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : `h-${idx}`,
        label: typeof item.label === "string" ? item.label.trim() : "",
        detail: typeof item.detail === "string" ? item.detail.trim() : "",
      }))
      .filter((h) => h.label.length > 0);
  };

  const VALID_ICONS = new Set(["code", "flame", "target", "shield", "sparkles", "layers"]);

  const safePillars = (val: unknown): AboutPillar[] => {
    if (!Array.isArray(val)) return DEFAULT_ABOUT_CONTENT.pillars;
    return val
      .filter((item): item is Record<string, any> => Boolean(item && typeof item === "object"))
      .map((item, idx) => ({
        id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : `p-${idx}`,
        title: typeof item.title === "string" ? item.title.trim() : "",
        description: typeof item.description === "string" ? item.description.trim() : "",
        icon: (VALID_ICONS.has(item.icon) ? item.icon : "code") as AboutPillar["icon"],
        order: typeof item.order === "number" && Number.isFinite(item.order) ? item.order : idx + 1,
      }))
      .filter((p) => p.title.length > 0)
      .sort((a, b) => a.order - b.order);
  };

  const isVisible =
    typeof raw?.is_visible === "boolean"
      ? raw.is_visible
      : typeof sectionMeta?.enabled === "boolean"
      ? sectionMeta.enabled
      : DEFAULT_ABOUT_CONTENT.is_visible;

  const displayOrder =
    typeof raw?.display_order === "number" && Number.isFinite(raw.display_order)
      ? raw.display_order
      : typeof sectionMeta?.order === "number" && Number.isFinite(sectionMeta.order)
      ? sectionMeta.order
      : DEFAULT_ABOUT_CONTENT.display_order;

  return {
    headline:
      typeof raw?.headline === "string" && raw.headline.trim()
        ? raw.headline.trim()
        : DEFAULT_ABOUT_CONTENT.headline,
    subtitle:
      typeof raw?.subtitle === "string" && raw.subtitle.trim()
        ? raw.subtitle.trim()
        : DEFAULT_ABOUT_CONTENT.subtitle,
    narrative_heading:
      typeof raw?.narrative_heading === "string" && raw.narrative_heading.trim()
        ? raw.narrative_heading.trim()
        : DEFAULT_ABOUT_CONTENT.narrative_heading,
    portrait_url:
      typeof raw?.portrait_url === "string" && raw.portrait_url.trim()
        ? raw.portrait_url.trim()
        : null,
    secondary_paragraphs: safeStrings(
      raw?.secondary_paragraphs,
      DEFAULT_ABOUT_CONTENT.secondary_paragraphs
    ),
    highlights: safeHighlights(raw?.highlights),
    interests: safeStrings(raw?.interests, DEFAULT_ABOUT_CONTENT.interests),
    expertise_tags: safeStrings(raw?.expertise_tags, DEFAULT_ABOUT_CONTENT.expertise_tags),
    pillars: safePillars(raw?.pillars),
    location_note:
      typeof raw?.location_note === "string" && raw.location_note.trim()
        ? raw.location_note.trim()
        : DEFAULT_ABOUT_CONTENT.location_note,
    cta_title:
      typeof raw?.cta_title === "string" && raw.cta_title.trim()
        ? raw.cta_title.trim()
        : DEFAULT_ABOUT_CONTENT.cta_title,
    cta_subtitle:
      typeof raw?.cta_subtitle === "string" && raw.cta_subtitle.trim()
        ? raw.cta_subtitle.trim()
        : DEFAULT_ABOUT_CONTENT.cta_subtitle,
    is_visible: isVisible,
    display_order: displayOrder,
  };
}

export function resolveGallerySettings(
  raw?: Record<string, any> | null,
  sectionMeta?: Record<string, any> | null
): GallerySettingsConfig {
  return {
    heading_prefix:
      typeof raw?.heading_prefix === "string" && raw.heading_prefix.trim()
        ? raw.heading_prefix.trim()
        : DEFAULT_GALLERY_SETTINGS.heading_prefix,
    heading_accent:
      typeof raw?.heading_accent === "string" && raw.heading_accent.trim()
        ? raw.heading_accent.trim()
        : DEFAULT_GALLERY_SETTINGS.heading_accent,
    banner_title:
      typeof raw?.banner_title === "string" && raw.banner_title.trim()
        ? raw.banner_title.trim()
        : DEFAULT_GALLERY_SETTINGS.banner_title,
    button_label:
      typeof raw?.button_label === "string" && raw.button_label.trim()
        ? raw.button_label.trim()
        : DEFAULT_GALLERY_SETTINGS.button_label,
    cover_image_url:
      typeof raw?.cover_image_url === "string" && raw.cover_image_url.trim()
        ? raw.cover_image_url.trim()
        : null,
    is_visible:
      typeof raw?.is_visible === "boolean"
        ? raw.is_visible
        : typeof sectionMeta?.enabled === "boolean"
        ? sectionMeta.enabled
        : DEFAULT_GALLERY_SETTINGS.is_visible,
    display_order:
      typeof raw?.display_order === "number" && Number.isFinite(raw.display_order)
        ? raw.display_order
        : typeof sectionMeta?.order === "number" && Number.isFinite(sectionMeta.order)
        ? sectionMeta.order
        : DEFAULT_GALLERY_SETTINGS.display_order,
  };
}

/**
 * Validates and sanitizes uploaded SVG logo content strictly on the server.
 * Rejects dangerous elements, inline handlers, external references, and scripts.
 */
export function sanitizeSvgLogo(
  rawSvg: string
): { ok: true; svg: string } | { ok: false; error: string } {
  const trimmed = rawSvg.replace(/^\uFEFF/, "").trim();
  if (!trimmed) {
    return { ok: false, error: "SVG file is empty." };
  }
  if (trimmed.length > 512 * 1024) {
    return { ok: false, error: "SVG file exceeds the 512 KB limit." };
  }

  // Strip XML declaration, DOCTYPE (reject entity expansion), and HTML comments
  if (/<!DOCTYPE|<!ENTITY/i.test(trimmed)) {
    return { ok: false, error: "SVG DOCTYPE and ENTITY declarations are not permitted." };
  }

  const cleaned = trimmed
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();

  if (!/^<svg\b/i.test(cleaned) || !/<\/svg>\s*$/i.test(cleaned)) {
    return { ok: false, error: "Invalid SVG structure: root <svg> element is required." };
  }

  // Reject dangerous elements
  const forbiddenTag =
    /<\s*(script|foreignObject|iframe|object|embed|audio|video|canvas|link|meta|base|form|input|textarea|button|animate|set)\b/i;
  if (forbiddenTag.test(cleaned)) {
    return { ok: false, error: "SVG contains disallowed executable or embedded elements." };
  }

  // Reject inline event handlers (on*="...")
  if (/\son[a-z]+\s*=/i.test(cleaned)) {
    return { ok: false, error: "SVG contains disallowed inline event handler attributes." };
  }

  // Reject javascript:, vbscript:, data: URIs, or external href/xlink:href
  if (/(?:javascript|vbscript)\s*:/i.test(cleaned)) {
    return { ok: false, error: "SVG contains disallowed script URIs." };
  }
  if (/(?:href|xlink:href)\s*=\s*["']\s*(?!#)/i.test(cleaned)) {
    return { ok: false, error: "SVG external or data URI references are not permitted." };
  }
  if (/@import|expression\s*\(|url\s*\(\s*["']?\s*(?!#)/i.test(cleaned)) {
    return { ok: false, error: "SVG external CSS references are not permitted." };
  }

  return { ok: true, svg: cleaned };
}
