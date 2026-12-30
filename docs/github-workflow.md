# GitHub Release Workflow

- **Repository**: `https://github.com/thirukailashdevil-cloud/portfolio.git`
- **Remote**: `origin`
- **Branch**: `main`
- **Authenticated Windows account**: `thirukailashdevil-cloud` (via Windows Git Credential Manager)

## Standard Change Cycle

1. Inspect existing code, APIs, tables, and RLS policies.
2. Make minimal targeted edits (add sequential SQL migration under `supabase/migrations/` if schema changes).
3. Run verification:
   ```bash
   npm run lint
   npm run typecheck
   npm run build
   ```
4. Review changes:
   ```bash
   git status
   git diff --stat
   ```
5. Confirm `.env.local` and `.env` are **not** staged and no secrets appear in the diff.
6. Commit and push (never force-push):
   ```bash
   git add <files>
   git commit -m "<conventional-message>"
   git push origin main
   ```
7. Independently verify remote SHA matches local `HEAD`:
   ```bash
   git ls-remote origin refs/heads/main
   git rev-parse HEAD
   ```

## Operations Requiring Explicit Approval

- Force pushes or history rewrites (prohibited)
- Changing repository visibility, branch protections, or collaborators
- Deleting branches or tags
