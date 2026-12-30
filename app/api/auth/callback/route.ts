import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import {
  getSupabaseConfig,
  resolveRequestOrigin,
  sanitizeRedirectPath,
} from "@/lib/env";

export async function GET(request: NextRequest) {
  const origin = resolveRequestOrigin(request);
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type") as EmailOtpType | null;
  const rawNext = requestUrl.searchParams.get("next");

  const defaultNext = type === "recovery" ? "/admin/reset-password" : "/admin/dashboard";
  const safeNext = sanitizeRedirectPath(rawNext, defaultNext);

  const noStoreRedirect = (pathWithQuery: string) => {
    const res = NextResponse.redirect(new URL(pathWithQuery, origin));
    res.headers.set("Cache-Control", "private, no-store, max-age=0");
    return res;
  };

  const config = getSupabaseConfig();
  if (!config.isConfigured) {
    return noStoreRedirect("/admin/login?error=supabase_unconfigured");
  }

  const secure =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto")?.split(",")[0].trim() === "https" ||
    process.env.VERCEL === "1";

  let redirectResponse = noStoreRedirect(safeNext);
  const pendingCookies: Array<{ name: string; value: string; options?: CookieOptions }> = [];

  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
        cookiesToSet.forEach((cookie) => pendingCookies.push(cookie));
      },
    },
  });

  const applyPendingCookies = (res: NextResponse) => {
    pendingCookies.forEach(({ name, value, options }) => {
      res.cookies.set(name, value, {
        ...options,
        secure: options?.secure ?? secure,
        sameSite: options?.sameSite ?? "lax",
        path: options?.path ?? "/",
      });
    });
    res.headers.set("Cache-Control", "private, no-store, max-age=0");
    return res;
  };

  let authError: string | null = null;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      authError = error.message;
    }
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (error) {
      authError = error.message;
    }
  } else {
    return noStoreRedirect("/admin/login?error=missing_auth_code");
  }

  if (authError) {
    console.error("[auth/callback] Auth exchange failed:", authError);
    return noStoreRedirect("/admin/login?error=auth_callback_failed");
  }

  // Verify the authenticated user is an authorized administrator before entering CMS
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return noStoreRedirect("/admin/login?error=auth_callback_failed");
  }

  const { data: adminRecord, error: adminCheckError } = await supabase
    .from("admin_users")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (adminCheckError || !adminRecord) {
    await supabase.auth.signOut();
    const denied = noStoreRedirect("/admin/login?error=unauthorized");
    return applyPendingCookies(denied);
  }

  // Ensure recovery links always land on reset-password when requested
  const destination = type === "recovery" ? "/admin/reset-password" : safeNext;
  redirectResponse = noStoreRedirect(destination);
  return applyPendingCookies(redirectResponse);
}
