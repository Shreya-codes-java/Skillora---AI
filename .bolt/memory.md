# Project memory

## Product intent & audience

- **Skillora AI**: AI-powered learning/career platform with three core features: Course Finder, Career Roadmap generator, and Project Blueprint builder, all backed by Google Gemini on the server side.
- Stack: Vite + React frontend, TypeScript backend (`server.ts` + modules), Gemini API integration, `GEMINI_API_KEY` env var (via Secrets panel).
- Persistence: Supabase database, connected via `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (browser-safe values, also used server-side so RLS applies).
- User expects senior full-stack rigor: root-cause fixes, no invented data, no rebuilds, preserve existing UI.

## Brand personality & voice

- Honest, transparent UX: AI-generated results vs. clearly-labeled "Demo Mode" fallbacks — never fake generated content.

## Visual design & UX direction

- Each AI feature has an offline Demo Mode fallback with full sample content (5 courses, 4-phase roadmap, 3 project blueprints).
- Error handling pattern: distinguish "service unavailable / missing key" cases from generic errors; avoid misleading failure messages for upstream config issues.
- Project Showcase: no sign-in; anyone can view and delete submissions (accepted tradeoff for now).

## Decisions, constraints & rationale

- Dependency fix: removed direct `esbuild ^0.25.0` pin (conflicted with Vite 8's bundled esbuild) — unblocked `npm install`.
- Gemini models corrected to real ones: Gemini 2.5 Flash with 2.0 Flash as fallback.
- Fixed extensionless `.ts` import in `courseRelevance`; dev flow uses `tsx`.
- Server returns structured, specific errors for all endpoints; validation, malformed requests, and unknown routes return structured JSON.
- Database: created `showcase_projects` table in Supabase (title, author, institution, category, description, technologies, cover image, submission date) with row-level security. Server CRUD routes (list/create/delete) added after the three AI endpoints, before the JSON 404 handler.
- Frontend Project Showcase migrated from localStorage to database; one-time migration moves existing localStorage submissions to DB on first load, then cleans up.
- Delete access is open to all visitors since there's no auth; per-user ownership (delete only own submissions) would require adding accounts — offered as next step.

## Open questions & assumptions

- **Blocked on user input**: `GEMINI_API_KEY` not set; Demo Mode shows until provided. Live AI generation not yet end-to-end tested.
- Supabase showcase flow tested end-to-end (create, list, delete, validation) — passing.
- Typecheck and production build pass as of last run.
- Pending offer: add accounts/auth for per-user delete ownership.