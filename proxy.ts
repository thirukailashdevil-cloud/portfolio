import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import {
  getPublicSiteUrl,
  getRequestHost,
  isAdminHostname,
  isPublicOnlyHostname,
  normalizeHost,
  sanitizeRedirectPath,
} from "@/lib/env";

const STATIC_EXT_REGEX =
  /\.(png|jpg|jpeg|svg|webp|gif|ico|css|js|map|woff|woff2|ttf|otf|pdf|txt|json)$/i;

const ADMIN_CLEAN_PATHS = new Set([
  "/dashboard",
  "/home",
  "/profile",
  "/projects",
  "/skills",
  "/experience",
  "/education",
  "/achievements",
  "/resume",
  "/messages",
  "/social-links",
  "/theme",
  "/website-settings",
  "/activity-logs",
]);

function applySecurityHeaders(response: NextResponse, isAdminSurface: boolean) {
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (isAdminSurface) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
  }
  return response;
}

function copyCookies(source: NextResponse, target: NextResponse) {
  source.cookies.getAll().forEach((cookie) => {
    target.cookies.set(cookie);
  });
  return target;
}

function notFoundResponse(isAdminSurface: boolean) {
  return applySecurityHeaders(
    new NextResponse("Not Found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    }),
    isAdminSurface
  );
}

function redirectToLogin(
  request: NextRequest,
  source: NextResponse,
  reasonOrNext: { error?: string; next?: string }
) {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/admin/login";
  if (reasonOrNext.error) {
    loginUrl.search = `?error=${encodeURIComponent(reasonOrNext.error)}`;
  } else {
    const safeNext = sanitizeRedirectPath(reasonOrNext.next, "/admin/dashboard");
    loginUrl.search = `?next=${encodeURIComponent(safeNext)}`;
  }
  return applySecurityHeaders(copyCookies(source, NextResponse.redirect(loginUrl)), true);
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Bypass Next internals, health checks, robots.txt (host-aware), and static assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/health") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    STATIC_EXT_REGEX.test(pathname)
  ) {
    return NextResponse.next();
  }

  const host = getRequestHost(request.headers);
  const onAdminHost = isAdminHostname(host);
  const onPublicOnlyHost = isPublicOnlyHostname(host);

  // ---------------------------------------------------------------------------
  // 1. Dedicated Admin Hostname (e.g. thiru-admin.vercel.app)
  // ---------------------------------------------------------------------------
  if (onAdminHost) {
    if (pathname === "/sitemap.xml") {
      return notFoundResponse(true);
    }

    // Send public-only portfolio pages to the public hostname
    if (
      pathname === "/about" ||
      pathname === "/gallery" ||
      pathname === "/contact" ||
      pathname.startsWith("/projects/")
    ) {
      const publicSiteUrl = getPublicSiteUrl();
      let publicHost = "";
      try {
        publicHost = normalizeHost(new URL(publicSiteUrl).host);
      } catch {
        publicHost = "";
      }
      if (publicHost && publicHost !== host) {
        const target = new URL(`${pathname}${search}`, publicSiteUrl);
        return applySecurityHeaders(NextResponse.redirect(target, 307), true);
      }
    }

    const { response, user, isConfigured } = await updateSession(request);

    // Keep auth callback and storage API routes accessible on the admin host
    if (pathname.startsWith("/api/")) {
      return applySecurityHeaders(response, true);
    }

    // Admin hostname root: dashboard if signed in, login page otherwise (no redirect loop)
    if (pathname === "/") {
      if (isConfigured && user) {
        const dashboardUrl = request.nextUrl.clone();
        dashboardUrl.pathname = "/admin/dashboard";
        dashboardUrl.search = "";
        return applySecurityHeaders(
          copyCookies(response, NextResponse.redirect(dashboardUrl)),
          true
        );
      }
      const rewrite = NextResponse.rewrite(new URL(`/admin/login${search}`, request.url), {
        request: { headers: request.headers },
      });
      return applySecurityHeaders(copyCookies(response, rewrite), true);
    }

    // Friendly auth aliases on the admin host
    if (pathname === "/login" || pathname === "/reset-password") {
      const rewrite = NextResponse.rewrite(new URL(`/admin${pathname}${search}`, request.url), {
        request: { headers: request.headers },
      });
      return applySecurityHeaders(copyCookies(response, rewrite), true);
    }

    // Redirect bare /admin to /admin/dashboard or /admin/login
    if (pathname === "/admin" || pathname === "/admin/") {
      const targetUrl = request.nextUrl.clone();
      targetUrl.pathname = isConfigured && user ? "/admin/dashboard" : "/admin/login";
      targetUrl.search = "";
      return applySecurityHeaders(
        copyCookies(response, NextResponse.redirect(targetUrl)),
        true
      );
    }

    // Clean CMS module paths (e.g. /dashboard -> /admin/dashboard)
    const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    if (ADMIN_CLEAN_PATHS.has(normalizedPath)) {
      if (!isConfigured) {
        return redirectToLogin(request, response, { error: "supabase_unconfigured" });
      }
      if (!user) {
        return redirectToLogin(request, response, {
          next: `/admin${normalizedPath}${search}`,
        });
      }
      const adminUrl = request.nextUrl.clone();
      adminUrl.pathname = `/admin${normalizedPath}`;
      return applySecurityHeaders(copyCookies(response, NextResponse.redirect(adminUrl)), true);
    }

    // Protect all /admin/* routes except auth pages
    const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
    const isAuthPage =
      pathname === "/admin/login" || pathname === "/admin/reset-password";

    if (isAdminPath && !isAuthPage) {
      if (!isConfigured) {
        return redirectToLogin(request, response, { error: "supabase_unconfigured" });
      }
      if (!user) {
        return redirectToLogin(request, response, { next: `${pathname}${search}` });
      }
    }

    return applySecurityHeaders(response, true);
  }

  // ---------------------------------------------------------------------------
  // 2. Dedicated Public Hostname (e.g. thirukailash.vercel.app)
  // ---------------------------------------------------------------------------
  if (onPublicOnlyHost) {
    if (
      pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/api/auth" ||
      pathname.startsWith("/api/auth/") ||
      pathname === "/api/storage" ||
      pathname.startsWith("/api/storage/")
    ) {
      return notFoundResponse(true);
    }

    return applySecurityHeaders(NextResponse.next(), false);
  }

  // ---------------------------------------------------------------------------
  // 3. Local development / Vercel Preview deployments (combined single host)
  // ---------------------------------------------------------------------------
  if (pathname === "/sitemap.xml") {
    return NextResponse.next();
  }

  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  // Refresh Supabase SSR auth session cookies
  const { response, user, isConfigured } = await updateSession(request);

  // Redirect bare /admin to /admin/dashboard or /admin/login
  if (pathname === "/admin" || pathname === "/admin/") {
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = user ? "/admin/dashboard" : "/admin/login";
    targetUrl.search = "";
    const redirectResponse = copyCookies(response, NextResponse.redirect(targetUrl));
    return applySecurityHeaders(redirectResponse, true);
  }

  // Publicly accessible admin auth pages
  const isAuthPage =
    pathname === "/admin/login" || pathname === "/admin/reset-password";

  // Protect all other /admin/* routes (optimistic auth check in proxy;
  // full admin_users authorization is enforced in every Server Component,
  // Server Action, and Route Handler via requireAdmin()).
  if (isAdminPath && !isAuthPage) {
    if (!isConfigured) {
      return redirectToLogin(request, response, { error: "supabase_unconfigured" });
    }
    if (!user) {
      return redirectToLogin(request, response, { next: `${pathname}${search}` });
    }
  }

  return applySecurityHeaders(response, isAdminPath);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static optimization assets.
     * Note: Server Functions POST to their route path, so they remain covered.
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
