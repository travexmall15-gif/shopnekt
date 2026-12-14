# ShopNekt — Supabase structure (Phase 1: preparation only)

**Status: PREPARATION ONLY — no migrations applied, no project touched.**

The authoritative schema design lives in
[`docs/SHOPNEKT_DATABASE_DESIGN.md`](../docs/SHOPNEKT_DATABASE_DESIGN.md)
(Revision 2). This directory is the planned migration home. No SQL here has
been executed, validated, or reviewed against a live database.

## Layout

```
supabase/
  config.toml          # local-dev-only config (NOT linked to any live project)
  migrations/          # versioned, idempotent migrations (NOT YET WRITTEN)
  seed.sql             # idempotent reference-data seed (NOT YET WRITTEN)
  README.md            # this file
```

## What is NOT done here

- No migration files are present — the design doc is the source of truth and
  says explicitly: "No migrations executed yet; this document is the proposed design."
- No `supabase link`, no `supabase db push`, no project creation has been done.
- No service-role keys or credentials belong in this directory.

## Owner gates (must happen AFTER approval)

1. Reauthenticate the Arena Supabase connector (current: 401).
2. Once the project is reachable, generate `types/database.ts` from the live
   schema (`supabase gen types typescript --linked`) — current `types/database.ts`
   is hand-derived from the design doc and MUST be regenerated.
3. Write versioned migrations from the design doc; review them in a PR.
4. Run them only against a confirmed, isolated environment.
5. Regenerate `.env.local` (or Vercel env vars) from the owner-reauthenticated
   project — never commit env files.

## Local development without Supabase

The app runs without Supabase env vars set (auth is gracefully degraded):
sign-in/sign-up return a "not configured" state rather than crashing.
Set `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` (see
`.env.example`) once a project is reachable.
