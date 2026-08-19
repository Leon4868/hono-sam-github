export const upMigrationSql = `
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS github_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  github_user_id text NOT NULL,
  login text NOT NULL,
  name text,
  avatar_url text,
  html_url text NOT NULL,
  bio text,
  company text,
  location text,
  public_repos integer NOT NULL DEFAULT 0,
  followers integer NOT NULL DEFAULT 0,
  following integer NOT NULL DEFAULT 0,
  github_created_at timestamptz NOT NULL,
  fetched_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS github_profiles_github_user_id_unique
  ON github_profiles (github_user_id);

CREATE INDEX IF NOT EXISTS github_profiles_login_idx
  ON github_profiles (login);
`
