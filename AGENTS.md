# Agent Notes: Muslim Prayer Tracker

<!-- BEGIN:nextjs-agent-rules -->
## This is NOT the Next.js you know

This repo runs **Next.js 16.2.6**. APIs, conventions, and file structure differ from training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## MCP Tools: code-review-graph

**IMPORTANT: This project has a knowledge graph. ALWAYS use the
code-review-graph MCP tools BEFORE using Grep/Glob/Read to explore
the codebase.** The graph is faster, cheaper (fewer tokens), and gives
you structural context (callers, dependents, test coverage) that file
scanning cannot.

### When to use graph tools FIRST

- **Exploring code**: `semantic_search_nodes` or `query_graph` instead of Grep
- **Understanding impact**: `get_impact_radius` instead of manually tracing imports
- **Code review**: `detect_changes` + `get_review_context` instead of reading entire files
- **Finding relationships**: `query_graph` with callers_of/callees_of/imports_of/tests_for
- **Architecture questions**: `get_architecture_overview` + `list_communities`

Fall back to Grep/Glob/Read **only** when the graph doesn't cover what you need.

### Key Tools

| Tool | Use when |
| ------ | ---------- |
| `detect_changes` | Reviewing code changes — gives risk-scored analysis |
| `get_review_context` | Need source snippets for review — token-efficient |
| `get_impact_radius` | Understanding blast radius of a change |
| `get_affected_flows` | Finding which execution paths are impacted |
| `query_graph` | Tracing callers, callees, imports, tests, dependencies |
| `semantic_search_nodes` | Finding functions/classes by name or keyword |
| `get_architecture_overview` | Understanding high-level codebase structure |
| `refactor_tool` | Planning renames, finding dead code |

### Workflow

1. The graph auto-updates on file changes (via hooks).
2. Use `detect_changes` for code review.
3. Use `get_affected_flows` to understand impact.
4. Use `query_graph` pattern="tests_for" to check coverage.

## Project Overview

Personal prayer tracking app. Next.js App Router + PostgreSQL (Prisma) + Tailwind CSS. Auth is NextAuth.js v5 (Auth.js) with OAuth (Google, Microsoft Entra ID, Apple, Facebook) + credentials provider. Prayer times computed locally via the `adhan` library (no external API).

## Architecture & Entrypoints

- **App Router**: `src/app/` — pages are `page.tsx`, API routes are `route.ts`
- **Middleware**: `src/proxy.ts` (NOT `middleware.ts`). Next.js 16 deprecated `middleware.ts`; `proxy.ts` is the new convention. Exports a `proxy` function + `config.matcher`.
- **Auth flow**: `src/proxy.ts` guards all non-public routes using NextAuth session. `src/auth.ts` configures NextAuth with PrismaAdapter and multiple providers. Login form posts to `/api/auth/callback/credentials` via `next-auth/react` `signIn("credentials")`. OAuth sign-in uses `/api/auth/signin/{provider}`.
- **Prisma client**: `src/lib/prisma.ts` imports from `@/generated/prisma/client` (custom output, not `@prisma/client`).
- **Database**: PostgreSQL. Schema in `prisma/schema.prisma`. Prisma 6 config lives in `prisma.config.ts` (uses `defineConfig`, `engine: "classic"`).
- **Generated code**: `prisma generate` outputs to `src/generated/prisma/`. Runs automatically on `npm install` via `postinstall`.
- **All pages are dynamic**: Every `page.tsx` exports `dynamic = "force-dynamic"` because they read from the database at request time.

## Developer Commands

```bash
# Dev server (requires DB running)
npm run dev

# Lint only (no typecheck script — run `npx tsc --noEmit` manually if needed)
npm run lint

# Build (production)
npm run build

# Generate password hash for .env.local
npm run hash-password
```

## Database

```bash
# Start local PostgreSQL (docker-compose.yml)
docker compose up -d db

# Run migrations
npx prisma migrate dev

# Deploy migrations (Vercel build)
npx prisma migrate deploy
```

- `prisma/seed.ts` does not exist — there is no seed script.
- Migrations are applied automatically on Vercel via `npm run vercel-build` (`prisma migrate deploy && next build`).

## Environment Variables

Required in `.env` / `.env.local` (both gitignored):

- `DATABASE_URL` — PostgreSQL connection string
- `AUTH_SECRET` — 32-byte hex string for cookie signing (JWT / session tokens)
- `AUTH_URL` — Base URL of the app (e.g. `http://localhost:3000`). Used for activation emails and OAuth callbacks
- `APP_PASSWORD_HASH` — bcrypt hash of the app password (generate with `npm run hash-password`)
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` — Google OAuth credentials (optional)
- `AUTH_APPLE_ID` / `AUTH_APPLE_SECRET` — Apple Sign In credentials (optional)
- `AUTH_MICROSOFT_ENTRA_ID_ID` / `AUTH_MICROSOFT_ENTRA_ID_SECRET` — Microsoft Entra ID (Azure AD) credentials (optional)
- `AUTH_MICROSOFT_ENTRA_ID_ISSUER` — Optional custom tenant issuer, e.g. `https://login.microsoftonline.com/{tenant-id}/v2.0`. Omit for multi-tenant (common) endpoint
- `AUTH_FACEBOOK_ID` / `AUTH_FACEBOOK_SECRET` — Facebook OAuth credentials (optional)
- `RESEND_API_KEY` — Resend API key (production only)
- `FROM_EMAIL` — Sender address for emails (production). Must match a verified domain at https://resend.com/domains
- `MAILTRAP_TOKEN` — Mailtrap API token (development only, free tier). Emails are captured in a sandbox inbox, not sent to real addresses
- `MAILTRAP_INBOX_ID` — Optional Mailtrap inbox ID. Uses the default inbox if omitted

## Domain Rules

- **Prayer names**: `FAJR`, `DHUHR`, `ASR`, `MAGHRIB`, `ISHA` (defined in `src/lib/constants.ts`).
- **Locations**: `MOSQUE`, `HOME`, `VEHICLE`, `OTHER`.
- **Jumuah inference**: When creating/updating a prayer, if `name === "DHUHR" && location === "MOSQUE" && prayedAt.getDay() === 5` (Friday), `isJumuah` is auto-set to `true` and `inJamaah` becomes `true`. This logic lives in both `src/app/api/prayers/route.ts` (POST) and `src/app/api/prayers/[id]/route.ts` (PATCH).
- **Settings**: Singleton row with `id = 1`. Defaults to Dhaka coordinates and `MoonsightingCommittee` method. Shared constants in `src/lib/settings-shared.ts`.

## Style & Tooling

- **Tailwind CSS v4** with `@tailwindcss/postcss`.
- **ESLint 9** flat config (`eslint.config.mjs`). Extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`.
- **No test framework** is installed. Do not assume Jest/Vitest/Playwright exist.
- **No Prettier config** present.

## Gotchas

- Do NOT create `src/middleware.ts` — use `src/proxy.ts` if auth/interception logic is needed.
- Prisma imports must use `@/generated/prisma/client`, never `@prisma/client` directly.
- `prisma.config.ts` exists alongside `schema.prisma`; do not delete it.
- `$` characters in `APP_PASSWORD_HASH` must be escaped as `\$` in `.env.local` so Next.js's env loader does not treat them as variable references.
- **OAuth redirect URIs**: Each provider must have `{AUTH_URL}/api/auth/callback/{provider}` registered in its console:
  - Google: `{AUTH_URL}/api/auth/callback/google`
  - Microsoft Entra ID: `{AUTH_URL}/api/auth/callback/microsoft-entra-id`
  - Apple: `{AUTH_URL}/api/auth/callback/apple`
  - Facebook: `{AUTH_URL}/api/auth/callback/facebook`
