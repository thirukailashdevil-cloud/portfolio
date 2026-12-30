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

  const config = getSupabaseConfig();
  if (!config.isConfigured) {
    return NextResponse.redirect(
      new URL("/admin/login?error=supabase_unconfigured", origin)
    );
  }

  const secure =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto")?.split(",")[0].trim() === "https" ||
    process.env.VERCEL === "1";

  let redirectResponse = NextResponse.redirect(new URL(safeNext, origin));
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
    return NextResponse.redirect(
      new URL("/admin/login?error=missing_auth_code", origin)
    );
  }

  if (authError) {
    console.error("[auth/callback] Auth exchange failed:", authError);
    return NextResponse.redirect(
      new URL("/admin/login?error=auth_callback_failed", origin)
    );
  }

  // Verify the authenticated user is an authorized administrator before entering CMS
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(
      new URL("/admin/login?error=auth_callback_failed", origin)
    );
  }

  const { data: adminRecord, error: adminCheckError } = await supabase
    .from("admin_users")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (adminCheckError || !adminRecord) {
    await supabase.auth.signOut();
    const denied = NextResponse.redirect(
      new URL("/admin/login?error=unauthorized", origin)
    );
    return applyPendingCookies(denied);
  }

  // Ensure recovery links always land on reset-password when requested
  const destination = type === "recovery" ? "/admin/reset-password" : safeNext;
  redirectResponse = NextResponse.redirect(new URL(destination, origin));
  return applyPendingCookies(redirectResponse);
}
