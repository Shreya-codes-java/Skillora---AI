# Project memory

## Product intent & audience

- **Skillora AI**: AI-powered learning/career platform with three core features: Course Finder, Career Roadmap generator, and Project Blueprint builder, all backed by Google Gemini on the server side.
- Stack: Vite + React frontend, TypeScript backend (`server.ts` + modules), Gemini API integration, `GEMINI_API_KEY` env var (via Secrets panel).
- Persistence: Supabase database, connected via `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (browser-safe values, also used server-side so RLS applies).
- User expects senior full-stack rigor: root-cause fixes, no invented data, no rebuilds, preserve existing UI.

## Brand personality & voice

- Honest, transparent UX: AI-generated results vs. clearly-labeled "Demo Mode" fallbacks — never fake generated content. Extends to reporting: assistant openly states what was and wasn't tested.

## Visual design & UX direction

- Each AI feature has an offline Demo Mode fallback with full sample content (5 courses, 4-phase roadmap, 3 project blueprints); demo results show an amber banner, failures show a red "failed" panel — distinct visual states.
- Error handling pattern: distinguish "service unavailable / missing key" cases from generic errors; avoid misleading failure messages for upstream config issues.
- Project Showcase: no sign-in; anyone can view and delete submissions (accepted tradeoff for now).

## Decisions, constraints & rationale

- Dependency fix: removed direct `esbuild ^0.25.0` pin (conflicted with Vite 8's bundled esbuild) — unblocked `npm install`.
- Gemini models corrected to real ones: Gemini 2.5 Flash with 2.0 Flash as fallback.
- Fixed extensionless `.ts` import in `courseRelevance`; dev flow uses `tsx`.
- Server returns structured, specific errors for all endpoints; validation, malformed requests, and unknown routes return structured JSON.
- Database: `showcase_projects` table in Supabase (title, author, institution, category, description, technologies, cover image, submission date) with RLS. Server CRUD routes (list/create/delete) after the three AI endpoints, before the JSON 404 handler.
- Frontend Project Showcase migrated from localStorage to database; one-time migration on first load, then cleanup.
- Key security pattern confirmed: `GEMINI_API_KEY` is read only server-side; verified no frontend file or built bundle references it. All three features share one secured Gemini client.
- `.gitignore` verified to exclude `.env` (`.env*` with `.env.example` allowed through) — safe for local `.env`.
- Assistant cannot write secret values into `.env` itself (values never exposed to it by design); user must create `.env` with `GEMINI_API_KEY` plus Supabase vars (per `.env.example`), then restart preview. `.env` fallback exists for self-run live testing since Bolt injects Secrets only into its managed dev server.
- Delete access open to all visitors (no auth); per-user ownership would require accounts — offered as next step.

## Open questions & assumptions

- **Live end-to-end AI generation still unverified.** A previous run was cut short by the free-token limit before the live test suite could run. Next turn: once user creates `.env` and restarts the preview, run full live tests for Course Finder, Career Roadmap, and Project Blueprint and report results (amber Demo Mode banner = key not flowing; no banner = working).
- Typecheck and production build pass as of last run; Demo Mode fallbacks and database-backed Showcase confirmed intact.
- Supabase showcase flow tested end-to-end (create, list, delete, validation) — passing.
- Pending offers: add accounts/auth for per-user delete ownership.