import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/env";

export async function checkReadiness(): Promise<{
  status: number;
  body: Record<string, unknown>;
}> {
  const timestamp = new Date().toISOString();
  const config = getSupabaseConfig();

  if (!config.isConfigured) {
    return {
      status: 503,
      body: {
        status: "not_ready",
        check: "readiness",
        service: "thirukailash-portfolio",
        timestamp,
        checks: {
          env: "error",
          supabase: "skipped",
        },
        message: "Required Supabase environment variables are missing or invalid.",
      },
    };
  }

  try {
    // Lightweight stateless check (does not read or expose private records)
    const supabase = createSupabaseClient(config.url, config.publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      // Use a minimal GET (limit 1, id only) rather than HEAD because PostgREST
      // can return 204/null without PGRST205 on HEAD when a table does not exist.
      const { error } = await supabase
        .from("site_settings")
        .select("id")
        .limit(1)
        .abortSignal(controller.signal);

      if (error) {
        console.error("[health/ready] Database query failed:", error.code, error.message);
        return {
          status: 503,
          body: {
            status: "not_ready",
            check: "readiness",
            service: "thirukailash-portfolio",
            timestamp,
            checks: {
              env: "ok",
              supabase: "error",
            },
            message: "Database connectivity or schema check failed.",
          },
        };
      }
    } finally {
      clearTimeout(timeout);
    }

    return {
      status: 200,
      body: {
        status: "ready",
        check: "readiness",
        service: "thirukailash-portfolio",
        timestamp,
        checks: {
          env: "ok",
          supabase: "ok",
        },
      },
    };
  } catch (error) {
    console.error("[health/ready] Unexpected error:", error instanceof Error ? error.message : "unknown");
    return {
      status: 503,
      body: {
        status: "not_ready",
        check: "readiness",
        service: "thirukailash-portfolio",
        timestamp,
        checks: {
          env: "ok",
          supabase: "unreachable",
        },
        message: "Unable to reach Supabase backend.",
      },
    };
  }
}
