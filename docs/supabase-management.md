# Supabase Management & MCP Configuration

- **Project ID**: `taewuircpccmavqlfkue`
- **Required app env vars** (stored in `.env.local` locally and Vercel Environment Variables remotely):
  - `NEXT_PUBLIC_SITE_URL`
  - `PUBLIC_SITE_URL`
  - `ADMIN_SITE_URL`
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

## Project-Scoped Official Supabase MCP URLs

No tokens or secrets belong in MCP configuration files — use browser-based Supabase OAuth.

### 1. Read-Only Mode (Initial Inspection)
```text
https://mcp.supabase.com/mcp?project_ref=taewuircpccmavqlfkue&read_only=true&features=docs%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cstorage
```

### 2. Read/Write Mode (Authorized Migrations & Configuration)
Only remove `read_only=true` after confirming `project_ref=taewuircpccmavqlfkue` and getting explicit owner confirmation:
```text
https://mcp.supabase.com/mcp?project_ref=taewuircpccmavqlfkue&features=docs%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cstorage
```

Do **not** enable `skip_elicitations` and never commit MCP credentials or access tokens.

## Automated vs Approval-Required Operations

- **Safe automated / read-only**: `npm run verify:supabase`, `npm run verify:health`, running `supabase/verification.sql`, listing tables/policies/advisors/logs.
- **Requires explicit approval**: Applying write migrations, seeding production data, modifying Auth settings, rotating keys, deleting storage objects, or any destructive SQL (`DROP`, `TRUNCATE`, `DELETE`).
