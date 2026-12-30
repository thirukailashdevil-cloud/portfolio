export interface SupabaseConfig {
  url: string;
  publishableKey: string;
  isConfigured: boolean;
  reason?: string;
}

const PLACEHOLDER_MARKERS = [
  "placeholder",
  "your-project",
  "your-supabase",
  "example.com",
  "change-me",
  "replace-me",
];

function isPlaceholder(value: string): boolean {
  const lower = value.toLowerCase();
  return PLACEHOLDER_MARKERS.some((marker) => lower.includes(marker));
}

function isLikelySecretKey(key: string): boolean {
  if (key.startsWith("sb_secret_")) return true;
  // Detect legacy service_role JWTs without importing JWT libraries
  const parts = key.split(".");
  if (parts.length === 3) {
    try {
      const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const json =
        typeof Buffer !== "undefined"
          ? Buffer.from(base64, "base64").toString("utf8")
          : atob(base64);
      const payload = JSON.parse(json) as { role?: string };
      if (payload?.role === "service_role") return true;
    } catch {
      // Ignore malformed JWT-like strings
    }
  }
  return false;
}

export function getSupabaseConfig(): SupabaseConfig {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const rawKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() || "";

  if (!rawUrl || !rawKey) {
    return {
      url: "",
      publishableKey: "",
      isConfigured: false,
      reason: "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    };
  }

  if (isPlaceholder(rawUrl) || isPlaceholder(rawKey)) {
    return {
      url: "",
      publishableKey: "",
      isConfigured: false,
      reason: "Supabase environment variables still contain placeholder values.",
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return {
      url: "",
      publishableKey: "",
      isConfigured: false,
      reason: "NEXT_PUBLIC_SUPABASE_URL is not a valid URL.",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      url: "",
      publishableKey: "",
      isConfigured: false,
      reason: "NEXT_PUBLIC_SUPABASE_URL must use http or https.",
    };
  }

  if (isLikelySecretKey(rawKey)) {
    return {
      url: "",
      publishableKey: "",
      isConfigured: false,
      reason:
        "Refusing to use a service-role or secret key in NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    };
  }

  return {
    url: parsed.origin,
    publishableKey: rawKey,
    isConfigured: true,
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().isConfigured;
}

export function requireSupabaseConfig(): { url: string; publishableKey: string } {
  const config = getSupabaseConfig();
  if (!config.isConfigured) {
    throw new Error(config.reason || "Supabase is not configured.");
  }
  return { url: config.url, publishableKey: config.publishableKey };
}

function parseHttpOrigin(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || isPlaceholder(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.origin;
    }
  } catch {
    return null;
  }
  return null;
}

export function normalizeHost(rawHost: string | null | undefined): string {
  if (!rawHost || typeof rawHost !== "string") return "";
  const first = rawHost.split(",")[0].trim().toLowerCase();
  if (!first) return "";
  // IPv6 bracketed host literal e.g. [::1]:3000
  if (first.startsWith("[")) {
    const end = first.indexOf("]");
    return end !== -1 ? first.slice(0, end + 1) : first;
  }
  // Strip optional port
  const colonIdx = first.indexOf(":");
  return colonIdx !== -1 ? first.slice(0, colonIdx) : first;
}

export function getRequestHost(headersLike: Headers): string {
  return normalizeHost(headersLike.get("x-forwarded-host") || headersLike.get("host"));
}

export function getPublicSiteUrl(): string {
  const explicitPublic = parseHttpOrigin(process.env.PUBLIC_SITE_URL);
  if (explicitPublic) return explicitPublic;

  const explicitNextPublic = parseHttpOrigin(process.env.NEXT_PUBLIC_SITE_URL);
  if (explicitNextPublic) return explicitNextPublic;

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  return "http://localhost:3000";
}

export function getAdminSiteUrl(): string {
  const explicitAdmin = parseHttpOrigin(process.env.ADMIN_SITE_URL);
  if (explicitAdmin) return explicitAdmin;

  const explicitNextAdmin = parseHttpOrigin(process.env.NEXT_PUBLIC_ADMIN_SITE_URL);
  if (explicitNextAdmin) return explicitNextAdmin;

  return getPublicSiteUrl();
}

export function getSiteUrl(): string {
  return getPublicSiteUrl();
}

export function getConfiguredPublicHost(): string | null {
  const origin =
    parseHttpOrigin(process.env.PUBLIC_SITE_URL) ||
    parseHttpOrigin(process.env.NEXT_PUBLIC_SITE_URL);
  if (!origin) return null;
  try {
    return normalizeHost(new URL(origin).host) || null;
  } catch {
    return null;
  }
}

export function getConfiguredAdminHost(): string | null {
  const origin =
    parseHttpOrigin(process.env.ADMIN_SITE_URL) ||
    parseHttpOrigin(process.env.NEXT_PUBLIC_ADMIN_SITE_URL);
  if (!origin) return null;
  try {
    return normalizeHost(new URL(origin).host) || null;
  } catch {
    return null;
  }
}

export function isSeparateAdminHostConfigured(): boolean {
  const adminHost = getConfiguredAdminHost();
  const publicHost = getConfiguredPublicHost();
  return Boolean(adminHost && adminHost !== publicHost);
}

export function isAdminHostname(rawHost: string | null | undefined): boolean {
  if (!isSeparateAdminHostConfigured()) return false;
  const adminHost = getConfiguredAdminHost();
  const normalized = normalizeHost(rawHost);
  return Boolean(adminHost && normalized && normalized === adminHost);
}

export function isPublicOnlyHostname(rawHost: string | null | undefined): boolean {
  if (!isSeparateAdminHostConfigured()) return false;
  const publicHost = getConfiguredPublicHost();
  const normalized = normalizeHost(rawHost);
  return Boolean(publicHost && normalized && normalized === publicHost);
}

export function resolveRequestOrigin(request: Request): string {
  const requestHost = getRequestHost(request.headers);
  if (isAdminHostname(requestHost)) {
    return getAdminSiteUrl();
  }
  if (isPublicOnlyHostname(requestHost)) {
    return getPublicSiteUrl();
  }

  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost) {
    const cleanHost = forwardedHost.split(",")[0].trim();
    const cleanProto = forwardedProto.split(",")[0].trim();
    if (/^[a-zA-Z0-9.-]+(:\d+)?$/.test(cleanHost) && (cleanProto === "http" || cleanProto === "https")) {
      return `${cleanProto}://${cleanHost}`;
    }
  }
  try {
    return new URL(request.url).origin;
  } catch {
    return getPublicSiteUrl();
  }
}

export function sanitizeRedirectPath(
  next: string | null | undefined,
  fallback = "/admin/dashboard"
): string {
  if (!next || typeof next !== "string") return fallback;
  const trimmed = next.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (trimmed.includes("\\") || trimmed.includes("\r") || trimmed.includes("\n")) return fallback;
  try {
    const testUrl = new URL(trimmed, "http://internal.local");
    if (testUrl.origin !== "http://internal.local") return fallback;
    return `${testUrl.pathname}${testUrl.search}${testUrl.hash}`;
  } catch {
    return fallback;
  }
}

export function sanitizeUrl(
  raw: string | null | undefined,
  options?: { allowMailto?: boolean; allowRelative?: boolean }
): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (options?.allowRelative && trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const allowedProtocols = ["https:", "http:"];
    if (options?.allowMailto) allowedProtocols.push("mailto:");
    if (!allowedProtocols.includes(parsed.protocol)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isValidUuid(value: string | null | undefined): boolean {
  if (!value || typeof value !== "string") return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function isSecureRequest(headersLike?: Headers): boolean {
  if (headersLike) {
    const proto = headersLike.get("x-forwarded-proto");
    if (proto) return proto.split(",")[0].trim() === "https";
    const origin = headersLike.get("origin");
    if (origin) return origin.startsWith("https://");
  }
  return process.env.VERCEL === "1" || getSiteUrl().startsWith("https://");
}
