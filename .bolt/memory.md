# Project memory

## Product intent & audience

- **Skillora AI**: AI-powered learning/career platform with three core features: Course Finder, Career Roadmap generator, and Project Blueprint builder, all backed by Google Gemini on the server side.
- Stack: Vite + React frontend, TypeScript backend (`server.ts` + modules), Gemini API integration, `GEMINI_API_KEY` env var (via Secrets panel).
- User expects senior full-stack rigor: root-cause fixes, no invented data, no rebuilds, preserve existing UI.

## Brand personality & voice

- Honest, transparent UX: AI-generated results vs. clearly-labeled "Demo Mode" fallbacks — never fake generated content.

## Visual design & UX direction

- Frontends degrade gracefully: each AI feature has an offline Demo Mode fallback with full sample content (5 courses, 4-phase roadmap, 3 project blueprints).
- Error handling pattern: distinguish "service unavailable / missing key" cases from generic errors; avoid misleading states like "Course search failed" for upstream config issues.

## Decisions, constraints & rationale

- Dependency fix: removed direct `esbuild ^0.25.0` pin (conflicted with Vite 8's bundled esbuild ^0.27–0.28) — unblocked `npm install`.
- Gemini models corrected to real ones: Gemini 2.5 Flash with 2.0 Flash as fallback (old names `gemini-4-hydrogen`, `gemini-3.1-flash-lite` don't exist).
- Fixed extensionless `.ts` import in `courseRelevance` so server boots; dev flow uses `tsx`.
- Frontend error mapping: unrecognized errors surface as generic failure; server now returns structured, specific errors (e.g., missing key) for all three endpoints.
- Validation, malformed requests, and unknown routes return structured JSON responses.

## Open questions & assumptions

- **Blocked on user input**: `GEMINI_API_KEY` is not set. Once provided (Secrets panel), live AI generation should work; until then Demo Mode shows.
- Live AI generation with a valid key has not been end-to-end tested (only wiring verified via invalid-key simulation) — retest after key is added.
- Typecheck and production build pass as of last run.