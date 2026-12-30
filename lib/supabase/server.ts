import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import {
  isSupabaseConfigured,
  requireSupabaseConfig,
  isSecureRequest,
} from "@/lib/env";

export { isSupabaseConfigured };

export async function createClient() {
  const { url, publishableKey } = requireSupabaseConfig();
  const cookieStore = await cookies();
  let headerList: Headers | undefined;
  try {
    headerList = await headers();
  } catch {
    headerList = undefined;
  }
  const secure = isSecureRequest(headerList);

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, {
              ...options,
              secure: options?.secure ?? secure,
              sameSite: options?.sameSite ?? "lax",
              path: options?.path ?? "/",
            });
          });
        } catch {
          // Called from a Server Component where cookie mutation is disallowed;
          // proxy.ts refreshes sessions on incoming requests.
        }
      },
    },
  });
}
