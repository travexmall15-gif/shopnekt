# ShopNekt — Environment Connection Report

**Prepared by:** Lead Software Architect (agent) · **Date:** 2026-12-14
**Branch under work:** `arena/19d4ae66-shopnekt` (branched from `main` @ `3e974ab5dec15a571caea90ad8baec3901e74c0d`)
**Scope:** Verify & connect GitHub → Vercel → Supabase. No features built, no schema changes, no production deploy.

> **Secret-handling note:** Service-role keys, JWT secrets, and database credentials are **never printed, committed, or placed in `NEXT_PUBLIC_*` variables**. This report intentionally contains **no credentials** — only service identifiers (project refs, project IDs, team IDs) that Vercel/Supabase themselves expose.
>
> **Reconciliation note (2026-12-14):** This document was reconciled with the owner's verified infrastructure decisions. The intended ShopNekt Supabase project is **`qpaoqpsfxqbbepxqvvkf`**. Any reference to the legacy project `uduzwzyinxaektjyivyb` is shown only as a retired/legacy identifier and must **not** be used as the ShopNekt project or as a replacement for the intended project.
>
> **Status recap:** GitHub ✅ connected. Supabase: **intended project `qpaoqpsfxqbbepxqvvkf`; live state not re-verified this session** (Supabase connector returned 401 — owner to reauthenticate). Vercel: **canonical project `shopnekt` is git-linked to this repository**; preview deploys currently fail due to framework/output configuration (see section F).

---

## Summary of resources

| Service | Resource | Identifier | State |
|---|---|---|---|
| GitHub | Repo `travexmall15-gif/shopnekt` | default branch `main` | ✅ accessible, admin push |
| Supabase | **Intended ShopNekt project `shopnekt`** | ref `qpaoqpsfxqbbepxqvvkf` | ✅ intended — do not replace with the legacy project |
| Supabase | Legacy project (retired) | ref `uduzwzyinxaektjyivyb` | ⚠️ legacy — must not be used or presented as the intended project |
| Vercel | **Canonical project `shopnekt`** | `prj_C6xanfvgxFGGKHSGE73NG7EDK1RM` | git-linked (see F); preview builds fail — owner action required |
| Vercel | Duplicate sibling projects (legacy) | `shopnekt-z1sx`, `shopnekt01-z1sx` | ⚠️ legacy — document fate; do not use as canonical |
| Vercel | Team `travexmall15-gif's projects` | `team_f8q6FCJVC1DfpMJsGA7xyBBf` | ✅ OWNER |

---

## A. GitHub connection status — ✅ CONNECTED
- Authenticated as **`travexmall15-gif`** via `gh` (token scope: github.com).
- `gh auth status` → logged in, https protocol, write access confirmed.

## B. Repository access status — ✅ VERIFIED
- Repo `travexmall15-gif/shopnekt` is public, default branch **`main`**.
- Permissions on repo: `admin / maintain / push / triage / pull` → I can read and create development branches (working branch `arena/19d4ae66-shopnekt`).
- Did **not** modify `main` directly and did **not** overwrite any files.

## C. Supabase project identity — RECONCILED (owner decision)
- **Intended ShopNekt project: `qpaoqpsfxqbbepxqvvkf`** (owner-verified; see this document's reconciliation note).
  - This is the project the ShopNekt application must use. Do not replace it.
  - Do not substitute, rename, or re-point to the legacy project.
  - Do **not** recreate or re-provision a "new" project to supersede it.
- **Legacy project: `uduzwzyinxaektjyivyb`** — retired. It must **not** be presented as the intended project, used by the app, or introduced as a replacement. Earlier revisions of this report referenced this ref incorrectly; those references were corrected.
- The live state of `qpaoqpsfxqbbepxqvvkf` (health, tables, RLS, auth config) is **not re-verified this session** — see section D.

## D. Supabase verification status — ⚠️ NOT RE-VERIFIED THIS SESSION
- The Supabase connector returned `401 Authentication failed` — live project state (status, auth config, RLS, migration inventory) could not be independently verified. This requires the owner to reauthenticate the Supabase connector.
- Known from earlier verified records (not re-checked): the intended project is intended for a `shopnekt` database; application tables and migrations have not been created yet (no migrations may be applied without owner approval); auth should have email auth + signups as required by the product, refresh-token rotation on, and a redirect allow-list matching the app origins.
- `site_url` / redirect allow-list and any per-environment auth configuration remain **owner-pending** until the canonical domains and the intended project are confirmed.
- No credentials, keys, dashboard URLs, hostnames, or `NEXT_PUBLIC_*` values are listed here. These belong in Vercel/Supabase env surfaces only.

## E. Vercel connection status — ✅ CONNECTED
- Authenticated as **`travexmall15-gif`** (email `travexmall15@gmail.com`, GitHub `travexmall15-gif`).
- Team **`travexmall15-gif's projects`** (`team_f8q6FCJVC1DfpMJsGA7xyBBf`), role **OWNER**, plan **hobby**.
- Vercel ↔ GitHub app access is **proven**: three projects in the team (`shopnekt`, `shopnekt-z1sx`, `shopnekt01-z1sx`) are all git-linked to `travexmall15-gif/shopnekt` on branch `main` (GitHub repo ID `1496524944`).

## F. GitHub-to-Vercel integration status — ✅ WIRED / ⚠️ BUILDS FAIL (owner action required)
- The canonical project `shopnekt` is already git-linked (`repoId 1496524944`, `productionBranch: main`). Previous revisions of this report claimed the project was not linked — that was stale.
- Preview deploys **fail** on every PR branch with `STATIC_BUILD_NO_OUT_DIR` — Vercel is running a generic static-site build rather than the Next.js build (`framework: null`, `outputDirectory: null`, `buildCommand: null`, `installCommand: null`, `nodeVersion: "26.x"`). The repository contains **no tracked `public/` directory**, so the post-build output check fails.
- **Owner-side fix (not applied here):** set `framework: Next.js` (or an equivalent build command/output directory that matches the Next.js preset). Do not mask this by committing a `public/` directory. Align `nodeVersion` with `package.json` engines (`>=22.12.0`) in the same pass.
- The two legacy sibling projects (`shopnekt-z1sx`, `shopnekt01-z1sx`) are also git-linked to the same repo, also have READY/PROMOTED production deployments from the README-only base commit, and also fail on every branch for the same reason. Their fate (deprecate or clean up) is an owner decision.
- Production target for the canonical project: `shopnekt.vercel.app`, READY/PROMOTED from the README-only base commit (`3e974ab5`) — stale; promotion of the current branch must not happen without owner approval.

## G. Preview deployment readiness — ✅ MECHANISM (failing builds, not hooks)
- Vercel generates per-branch/PR preview deployments for the git-linked projects and `gitComments.onPullRequest` is enabled.
- The current red Vercel checks on PR #1 are a **configuration failure** (item F), not a GitHub Actions or repository failure.
- No production deploy will occur without explicit approval.

## H. Outstanding configuration requirements (owner-pending)
1. **Fix Vercel framework/build configuration** for `shopnekt` (and the two legacy siblings, if retained): set `framework: Next.js`, align `nodeVersion` with `package.json` engines, and remove or align dead build settings (`buildCommand`, `outputDirectory`). This should clear all three red Preview checks. Do **not** commit a `public/` directory to mask this.
2. **Verify the actual Supabase attachment** on the canonical project (dashboard → Environment Variables → injected/connector view). Project-level env vars are currently **zero** per the Vercel connector (`list_env_vars` returned an empty set). Do **not** add duplicate project-level credentials until this is confirmed.
3. **Reauthenticate the Supabase connector** (currently 401) so live auth config, RLS, and table inventory can be independently verified.
4. **Scope env vars to `preview` + `development`** (and production) once identity is confirmed.
5. **Set Supabase Auth `site_url` + redirect allow-list** to the app origins once known.
6. **Decide fate of duplicate Vercel projects** `shopnekt-z1sx` and `shopnekt01-z1sx` (keep or clean up after confirming they're unused).
7. **Add production deployment protection** (password / SSO) before any production promotion.
8. **Rotate/remove any stale secrets** for the old Supabase project, if they exist, when env vars are re-scoped (never commit them).

## I. Security concerns
- **Live state unverified this session:** Supabase connector 401 — treat all live values in earlier revisions of this report as unverified. Do not bake them again.
- **Open signups** and **`site_url` = localhost** are unchanged from earlier records — treat as expected for early development; tighten before public launch.
- **Secret hygiene rule (going forward):** only `NEXT_PUBLIC_SUPABASE_URL` and the publishable/anon key may be browser-exposed; any secret/service-role credential is server-only, `sensitive`/`encrypted` in Vercel, never `NEXT_PUBLIC_`. RLS must guard all tables.

## J. Recommended next steps
1. Fix the Vercel framework/build configuration (item H.1) — owner-side.
2. Confirm the actual Supabase attachment on the canonical project (item H.2) — owner-side.
3. Reauthenticate the Supabase connector (item H.3), then verify live project state.
4. Plan Row-Level Security policies and auth flows before any data work.
5. Only after explicit owner approval: promote to production and/or begin the architecture & blueprint phase.
