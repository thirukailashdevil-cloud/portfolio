const baseUrl = (
  process.env.VERIFY_BASE_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "http://127.0.0.1:3000"
).replace(/\/+$/, "");

let failed = false;

for (const endpoint of ["/api/health", "/api/health/ready"]) {
  try {
    const res = await fetch(`${baseUrl}${endpoint}`, {
      signal: AbortSignal.timeout(8000),
    });
    const text = await res.text();
    console.log(`${endpoint} -> HTTP ${res.status} ${text}`);
    if (res.status !== 200) failed = true;
  } catch (err) {
    failed = true;
    console.error(`${endpoint} -> ERROR ${err instanceof Error ? err.message : String(err)}`);
  }
}

process.exit(failed ? 1 : 0);
