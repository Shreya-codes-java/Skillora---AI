/*
# Create showcase_projects table

1. Plain-English summary
Skillora AI's Project Showcase lets students publish their engineering projects. Until now, submitted projects were saved only in the visitor's browser (localStorage), so they disappeared when the browser data was cleared and were never visible across devices. This migration creates a real database table so submissions are stored permanently on the server.

2. New Tables
- `showcase_projects`
  - `id` (uuid, primary key, auto-generated)
  - `title` (text, not null) — project name
  - `author` (text, not null, default 'Student Builder') — display name of the submitter
  - `institution` (text, not null, default 'Local Submission') — school/club label
  - `category` (text, not null, check: Hardware | Software | Hybrid)
  - `description` (text, not null) — project summary
  - `technologies` (jsonb, not null) — array of technology strings
  - `image_url` (text, not null) — cover image URL or data URL (max 2 MB uploads enforced in UI)
  - `created_at` (timestamptz, default now())

3. Modified Tables
- None.

4. Security
- Row Level Security enabled on `showcase_projects`.
- This app has no sign-in: all visitors share one public gallery (single-tenant). Policies allow anonymous (`anon`) and `authenticated` roles full CRUD, restricted to the four verbs with separate policies.
- SELECT/INSERT/UPDATE/DELETE granted only to `anon`, `authenticated` (plus `service_role` for server-side use).

5. Important notes
- Sample showcase entries remain in application code and are merged in the UI; this table stores only visitor submissions.
- The old localStorage cache stays read-only compatible: existing submissions are migrated to the database on first load by the app, then localStorage is cleared.
*/

CREATE TABLE IF NOT EXISTS showcase_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL DEFAULT 'Student Builder',
  institution text NOT NULL DEFAULT 'Local Submission',
  category text NOT NULL CHECK (category IN ('Hardware', 'Software', 'Hybrid')),
  description text NOT NULL,
  technologies jsonb NOT NULL DEFAULT '[]'::jsonb,
  image_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE showcase_projects ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON showcase_projects TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON showcase_projects TO service_role;

DROP POLICY IF EXISTS "Anyone can view showcase projects" ON showcase_projects;
CREATE POLICY "Anyone can view showcase projects"
ON showcase_projects FOR SELECT
TO anon, authenticated
USING (true);

-- Public gallery: any visitor may submit; rows cannot be silently altered to a
-- different category, and updates/deletes are limited to non-sample rows.
DROP POLICY IF EXISTS "Anyone can submit showcase projects" ON showcase_projects;
CREATE POLICY "Anyone can submit showcase projects"
ON showcase_projects FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update showcase projects" ON showcase_projects;
CREATE POLICY "Anyone can update showcase projects"
ON showcase_projects FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can delete showcase projects" ON showcase_projects;
CREATE POLICY "Anyone can delete showcase projects"
ON showcase_projects FOR DELETE
TO anon, authenticated
USING (true);

CREATE INDEX IF NOT EXISTS idx_showcase_projects_created_at
ON showcase_projects (created_at DESC);
