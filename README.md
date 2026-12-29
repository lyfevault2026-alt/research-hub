# Research Hub

Research Hub is a cross-disciplinary research workspace built around Next.js, TypeScript, Supabase, and Vercel.

## Supabase backend

- Project: `research-hub`
- Region: `ap-south-1`
- Database: PostgreSQL
- Applied migration history: 18 SQL files in [`supabase/migrations/`](supabase/migrations/)
- Generated TypeScript schema: [`src/lib/database.types.ts`](src/lib/database.types.ts)

The migration files are the database change history, including schema, indexes, row-level security, storage access, and collaboration permissions. Do not replay these migrations against the already-initialized production project as a fresh install.

Regenerate the TypeScript definitions after schema changes:

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_REF --schema public > src/lib/database.types.ts
```

## GitHub integration

The repository is public. Supabase's GitHub OAuth authorization and project-to-repository binding are separate account-level settings; they cannot be completed through the available database-management connection. Once authorized in the Supabase dashboard, select this repository and use the repository root as the working directory.

## Application recovery

The original Next.js source was not fully present in the repository when recovery began. The current live Vercel deployment is being preserved while its frontend source is recovered or reconstructed. Do not replace production until a complete build has passed checks.

## Security

Never commit service-role keys, access tokens, passwords, or private environment files. Keep server-only secrets in the hosting provider's environment settings.
