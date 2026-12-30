import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { createClient } = require("@supabase/supabase-js");

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  const env = { ...process.env };
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!env[key]) env[key] = value;
    }
  }
  return env;
}

const env = loadEnvLocal();
const url = env.NEXT_PUBLIC_SUPABASE_URL || "";
const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";

if (!url || !key) {
  console.error("FAIL: Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
  process.exit(1);
}

if (key.startsWith("sb_secret_")) {
  console.error("FAIL: Refusing to run with a secret key in NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
  process.exit(1);
}

const parsedUrl = new URL(url);
const urlRef = parsedUrl.hostname.split(".")[0];
if (key.split(".").length === 3) {
  const payload = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString("utf8"));
  if (payload?.role === "service_role") {
    console.error("FAIL: Refusing to run with a service_role JWT.");
    process.exit(1);
  }
  console.log(`JWT_REF_MATCHES_URL=${payload?.ref === urlRef}`);
  console.log(`JWT_ROLE=${payload?.role || "unknown"}`);
  console.log(`JWT_EXPIRED=${payload?.exp ? payload.exp * 1000 < Date.now() : false}`);
}

const authRes = await fetch(`${parsedUrl.origin}/auth/v1/health`, {
  headers: { apikey: key },
  signal: AbortSignal.timeout(8000),
});
console.log(`AUTH_HEALTH_HTTP=${authRes.status}`);

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const publicTables = [
  "profiles",
  "skill_categories",
  "skills",
  "projects",
  "project_images",
  "experiences",
  "education",
  "achievements",
  "resumes",
  "social_links",
  "site_settings",
];

let hasError = !authRes.ok;

for (const table of publicTables) {
  const { count, error, status } = await supabase
    .from(table)
    .select("id", { count: "exact" })
    .limit(1);
  if (error) {
    hasError = true;
    console.log(`PUBLIC ${table}: FAIL (http=${status}, code=${error.code || "n/a"})`);
  } else {
    console.log(`PUBLIC ${table}: OK (http=${status}, rows=${count ?? 0})`);
  }
}

for (const table of ["contact_messages", "admin_users", "admin_activity_logs"]) {
  const { data, count, error, status } = await supabase
    .from(table)
    .select("id", { count: "exact" })
    .limit(1);
  if (error) {
    console.log(`PRIVATE ${table}: BLOCKED (http=${status}, code=${error.code || "n/a"})`);
  } else {
    const exposed = (data?.length ?? 0) > 0 || (count ?? 0) > 0;
    if (exposed) hasError = true;
    console.log(`PRIVATE ${table}: ${exposed ? "FAIL_EXPOSED" : "OK_ZERO_ROWS"} (http=${status}, rows=${count ?? 0})`);
  }
}

const rpc = await supabase.rpc("is_admin");
if (rpc.error) {
  console.log(`RPC is_admin(): BLOCKED_FROM_ANON (http=${rpc.status}, code=${rpc.error.code || "n/a"})`);
} else {
  console.log(`RPC is_admin(): CALLABLE_BY_ANON (http=${rpc.status}, value=${rpc.data})`);
}

process.exit(hasError ? 1 : 0);
