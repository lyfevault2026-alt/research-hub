# Research Hub

Research Hub is a cross-disciplinary research workspace. The Supabase backend for this project is maintained as SQL migrations in `supabase/migrations/`.

## Backend

- Supabase project: `yvkhdlnhvllukidbikxo` (Asia-Pacific / Mumbai region)
- Database: PostgreSQL
- Migrations: 18 migrations recovered from the live project's migration history.
- Data safety: migrations define schema, indexes, row-level security policies, storage rules, and collaboration permissions. They do not include user records or credentials.

## Connect this repository to Supabase

The Supabase GitHub integration requires an account-level GitHub authorization in the Supabase Dashboard. This repository is prepared with the migration history, but the OAuth authorization and final project-to-repository selection must be approved by the account owner.

1. Open the Research Hub project in the Supabase Dashboard.
2. Go to **Project Settings → Integrations → GitHub Integration**.
3. Choose **Authorize GitHub**, approve Supabase in GitHub, and return to Supabase.
4. Select `lyfevault2026-alt/research-hub`.
5. Set the working directory to `.` (the `supabase/` folder is at the repository root).
6. Enable the integration. Only enable automatic production deployment after reviewing the migration history and confirming the production branch.

Official guide: https://supabase.com/docs/guides/deployment/branching/github-integration

## Important

The migration files document the existing Supabase database. They are not a copy of the web application's source code. The Next.js frontend and its Vercel deployment still need to be added to this repository separately. Do not run the recovered migrations against the already-initialized production database as a fresh install; they are historical migrations and are already applied there.
