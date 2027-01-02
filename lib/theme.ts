export type ThemeMode = "dark" | "light";

export interface ThemePaletteConfig {
  preset_id: string;
  default_theme: ThemeMode;
  allow_theme_switch: boolean;
  primary: string;
  accent: string;
  secondary: string;
  dark_bg: string;
  dark_surface: string;
  dark_text: string;
  dark_muted: string;
  light_bg: string;
  light_surface: string;
  light_text: string;
  light_muted: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  palette: Omit<ThemePaletteConfig, "preset_id" | "default_theme" | "allow_theme_switch">;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "cyber-cyan",
    name: "Cyber Cyan",
    description: "Pure black, electric blue, neon cyan & violet accents",
    palette: {
      primary: "#0066FF",
      accent: "#00E5FF",
      secondary: "#8B5CF6",
      dark_bg: "#000000",
      dark_surface: "#0B0F17",
      dark_text: "#FFFFFF",
      dark_muted: "#94A3B8",
      light_bg: "#FFFFFF",
      light_surface: "#F8FAFC",
      light_text: "#0F172A",
      light_muted: "#475569",
    },
  },
  {
    id: "emerald-pulse",
    name: "Emerald Pulse",
    description: "Deep obsidian with vibrant emerald & teal highlights",
    palette: {
      primary: "#059669",
      accent: "#10B981",
      secondary: "#06B6D4",
      dark_bg: "#030A07",
      dark_surface: "#091611",
      dark_text: "#F0FDF4",
      dark_muted: "#94B3A4",
      light_bg: "#FFFFFF",
      light_surface: "#F2FBF7",
      light_text: "#06281E",
      light_muted: "#3F6256",
    },
  },
  {
    id: "royal-violet",
    name: "Royal Violet",
    description: "Indigo, ultraviolet & soft magenta editorial contrast",
    palette: {
      primary: "#6366F1",
      accent: "#A855F7",
      secondary: "#EC4899",
      dark_bg: "#06040D",
      dark_surface: "#110C1F",
      dark_text: "#F8F7FF",
      dark_muted: "#A5A0BD",
      light_bg: "#FFFFFF",
      light_surface: "#F7F5FF",
      light_text: "#181030",
      light_muted: "#544A73",
    },
  },
  {
    id: "crimson-ember",
    name: "Crimson Ember",
    description: "Bold carbon dark with crimson, coral & ember highlights",
    palette: {
      primary: "#DC2626",
      accent: "#F97316",
      secondary: "#F43F5E",
      dark_bg: "#090404",
      dark_surface: "#160B0B",
      dark_text: "#FFF5F5",
      dark_muted: "#B89A9A",
      light_bg: "#FFFFFF",
      light_surface: "#FFF7F5",
      light_text: "#270A0A",
      light_muted: "#6B4343",
    },
  },
  {
    id: "solar-gold",
    name: "Solar Gold",
    description: "Warm charcoal studio paired with refined amber & gold",
    palette: {
      primary: "#B45309",
      accent: "#F59E0B",
      secondary: "#EA580C",
      dark_bg: "#0A0803",
      dark_surface: "#161209",
      dark_text: "#FFFBEB",
      dark_muted: "#B8AB8E",
      light_bg: "#FFFFFF",
      light_surface: "#FFFCF2",
      light_text: "#261A05",
      light_muted: "#6B5733",
    },
  },
  {
    id: "ocean-sapphire",
    name: "Ocean Sapphire",
    description: "Deep navy atmosphere with crisp sky & sapphire accents",
    palette: {
      primary: "#2563EB",
      accent: "#38BDF8",
      secondary: "#0EA5E9",
      dark_bg: "#020617",
      dark_surface: "#0B1226",
      dark_text: "#F8FAFC",
      dark_muted: "#94A3B8",
      light_bg: "#FFFFFF",
      light_surface: "#F4F8FF",
      light_text: "#0B1936",
      light_muted: "#44577A",
    },
  },
  {
    id: "rose-aurora",
    name: "Rose Aurora",
    description: "Sleek plum-black with rose pink & orchid gradients",
    palette: {
      primary: "#DB2777",
      accent: "#FB7185",
      secondary: "#A855F7",
      dark_bg: "#09040A",
      dark_surface: "#170B19",
      dark_text: "#FFF1F5",
      dark_muted: "#B89AAD",
      light_bg: "#FFFFFF",
      light_surface: "#FFF5F9",
      light_text: "#290A1B",
      light_muted: "#6B4158",
    },
  },
  {
    id: "arctic-slate",
    name: "Arctic Slate",
    description: "Minimal architectural slate with crisp steel & ice blue",
    palette: {
      primary: "#334155",
      accent: "#38BDF8",
      secondary: "#64748B",
      dark_bg: "#090B0E",
      dark_surface: "#12161C",
      dark_text: "#F8FAFC",
      dark_muted: "#9CA3AF",
      light_bg: "#FFFFFF",
      light_surface: "#F1F5F9",
      light_text: "#0F172A",
      light_muted: "#475569",
    },
  },
];

export const DEFAULT_THEME_CONFIG: ThemePaletteConfig = {
  preset_id: "cyber-cyan",
  default_theme: "dark",
  allow_theme_switch: true,
  ...THEME_PRESETS[0].palette,
};

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;

export function isValidHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_REGEX.test(value.trim());
}

export function sanitizeHex(value: unknown, fallback: string): string {
  return isValidHexColor(value) ? value.trim().toUpperCase() : fallback;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function channelLuminance(c: number): number {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

export function mixHex(hexA: string, hexB: string, weightA: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightA));
  return rgbToHex(
    r1 * w + r2 * (1 - w),
    g1 * w + g2 * (1 - w),
    b1 * w + b2 * (1 - w)
  );
}

/** Pick #000000 or #FFFFFF for highest contrast against any button/badge fill. */
export function pickReadableOnColor(bgHex: string): "#000000" | "#FFFFFF" {
  const onBlack = getContrastRatio("#000000", bgHex);
  const onWhite = getContrastRatio("#FFFFFF", bgHex);
  return onBlack >= onWhite ? "#000000" : "#FFFFFF";
}

/**
 * Ensures an accent color used AS TEXT on a given background meets at least `minRatio`
 * by gradually mixing toward black (light theme) or white (dark theme).
 */
export function ensureReadableTextColor(
  fgHex: string,
  bgHex: string,
  minRatio = 4.5
): string {
  let candidate = sanitizeHex(fgHex, "#0066FF");
  if (getContrastRatio(candidate, bgHex) >= minRatio) return candidate;

  const target = relativeLuminance(bgHex) > 0.45 ? "#000000" : "#FFFFFF";
  for (let step = 1; step <= 12; step++) {
    candidate = mixHex(fgHex, target, 1 - step * 0.075);
    if (getContrastRatio(candidate, bgHex) >= minRatio) return candidate;
  }
  return target;
}

export function resolveThemeConfig(
  raw?: Record<string, any> | null
): ThemePaletteConfig {
  const d = DEFAULT_THEME_CONFIG;
  return {
    preset_id:
      typeof raw?.preset_id === "string" && raw.preset_id.trim()
        ? raw.preset_id.trim()
        : d.preset_id,
    default_theme: raw?.default_theme === "light" ? "light" : "dark",
    allow_theme_switch:
      typeof raw?.allow_theme_switch === "boolean"
        ? raw.allow_theme_switch
        : d.allow_theme_switch,
    primary: sanitizeHex(raw?.primary, d.primary),
    accent: sanitizeHex(raw?.accent, d.accent),
    secondary: sanitizeHex(raw?.secondary, d.secondary),
    dark_bg: sanitizeHex(raw?.dark_bg, d.dark_bg),
    dark_surface: sanitizeHex(raw?.dark_surface, d.dark_surface),
    dark_text: sanitizeHex(raw?.dark_text, d.dark_text),
    dark_muted: sanitizeHex(raw?.dark_muted, d.dark_muted),
    light_bg: sanitizeHex(raw?.light_bg, d.light_bg),
    light_surface: sanitizeHex(raw?.light_surface, d.light_surface),
    light_text: sanitizeHex(raw?.light_text, d.light_text),
    light_muted: sanitizeHex(raw?.light_muted, d.light_muted),
  };
}

/**
 * Generates strictly validated CSS variable overrides for both Light (`:root`)
 * and Dark (`.dark`) modes. Every interpolated value is guaranteed to be a
 * validated `#RRGGBB` hex string or numeric literal, preventing CSS injection.
 */
export function buildThemeCss(config: ThemePaletteConfig): string {
  const c = resolveThemeConfig(config);

  const primaryFg = pickReadableOnColor(c.primary);
  const accentFg = pickReadableOnColor(c.accent);

  // Guarantee crisp text/link/project readability across BOTH modes even for bright custom accents
  const lightTextSafe = ensureReadableTextColor(c.light_text, c.light_bg, 7);
  const lightMutedSafe = ensureReadableTextColor(c.light_muted, c.light_bg, 4.5);
  const lightAccentText = ensureReadableTextColor(c.accent, c.light_bg, 4.5);
  const lightPrimaryText = ensureReadableTextColor(c.primary, c.light_bg, 4.5);
  const lightSurfaceAlt = mixHex(c.light_surface, c.light_text, 0.96);
  const lightMutedBg = mixHex(c.light_surface, c.light_text, 0.93);
  const [ltR, ltG, ltB] = hexToRgb(lightTextSafe);
  const [lpR, lpG, lpB] = hexToRgb(c.primary);
  const [laR, laG, laB] = hexToRgb(c.accent);
  const [lsR, lsG, lsB] = hexToRgb(c.secondary);

  const darkTextSafe = ensureReadableTextColor(c.dark_text, c.dark_bg, 7);
  const darkMutedSafe = ensureReadableTextColor(c.dark_muted, c.dark_bg, 4.5);
  const darkAccentText = ensureReadableTextColor(c.accent, c.dark_bg, 4.5);
  const darkPrimaryText = ensureReadableTextColor(c.primary, c.dark_bg, 3.6);
  const darkSurfaceAlt = mixHex(c.dark_bg, c.dark_surface, 0.45);
  const darkMutedBg = mixHex(c.dark_bg, c.dark_surface, 0.35);
  const [dtR, dtG, dtB] = hexToRgb(darkTextSafe);

  return `
:root {
  --background: ${c.light_bg};
  --background-alt: ${lightSurfaceAlt};
  --foreground: ${lightTextSafe};
  --card: ${c.light_surface};
  --card-foreground: ${lightTextSafe};
  --border: rgba(${ltR}, ${ltG}, ${ltB}, 0.13);
  --border-glow: rgba(${laR}, ${laG}, ${laB}, 0.38);
  --muted: ${lightMutedSafe};
  --muted-background: ${lightMutedBg};
  --primary: ${c.primary};
  --primary-text: ${lightPrimaryText};
  --primary-foreground: ${primaryFg};
  --accent: ${c.accent};
  --accent-text: ${lightAccentText};
  --accent-foreground: ${accentFg};
  --violet: ${c.secondary};
  --ring: ${c.accent};
  --primary-rgb: ${lpR}, ${lpG}, ${lpB};
  --accent-rgb: ${laR}, ${laG}, ${laB};
  --violet-rgb: ${lsR}, ${lsG}, ${lsB};
}
.dark {
  --background: ${c.dark_bg};
  --background-alt: ${darkSurfaceAlt};
  --foreground: ${darkTextSafe};
  --card: ${c.dark_surface};
  --card-foreground: ${darkTextSafe};
  --border: rgba(${dtR}, ${dtG}, ${dtB}, 0.11);
  --border-glow: rgba(${laR}, ${laG}, ${laB}, 0.36);
  --muted: ${darkMutedSafe};
  --muted-background: ${darkMutedBg};
  --primary: ${c.primary};
  --primary-text: ${darkPrimaryText};
  --primary-foreground: ${primaryFg};
  --accent: ${c.accent};
  --accent-text: ${darkAccentText};
  --accent-foreground: ${accentFg};
  --violet: ${c.secondary};
  --ring: ${c.accent};
  --primary-rgb: ${lpR}, ${lpG}, ${lpB};
  --accent-rgb: ${laR}, ${laG}, ${laB};
  --violet-rgb: ${lsR}, ${lsG}, ${lsB};
}
`.trim();
}
