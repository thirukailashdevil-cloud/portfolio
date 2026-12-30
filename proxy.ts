import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { sanitizeRedirectPath } from "@/lib/env";

const STATIC_EXT_REGEX =
  /\.(png|jpg|jpeg|svg|webp|gif|ico|css|js|map|woff|woff2|ttf|otf|pdf|txt|xml|json)$/i;

function applySecurityHeaders(response: NextResponse, isAdminPath: boolean) {
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (isAdminPath) {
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

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Bypass Next internals, health checks, and static files
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/health") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    STATIC_EXT_REGEX.test(pathname)
  ) {
    return NextResponse.next();
  }

  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  // Refresh Supabase SSR auth session cookies
  const { response, user, isConfigured } = await updateSession(request);

  // Redirect bare /admin to /admin/dashboard or /admin/login
  if (pathname === "/admin" || pathname === "/admin/") {
    const target = user ? "/admin/dashboard" : "/admin/login";
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = target;
    redirectUrl.search = "";
    const redirectResponse = copyCookies(response, NextResponse.redirect(redirectUrl));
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
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      loginUrl.search = "?error=supabase_unconfigured";
      return applySecurityHeaders(copyCookies(response, NextResponse.redirect(loginUrl)), true);
    }

    if (!user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      const safeNext = sanitizeRedirectPath(`${pathname}${search}`, "/admin/dashboard");
      loginUrl.search = `?next=${encodeURIComponent(safeNext)}`;
      return applySecurityHeaders(copyCookies(response, NextResponse.redirect(loginUrl)), true);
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
