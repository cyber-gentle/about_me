# Turso backend

The live portfolio uses Turso when `PORTFOLIO_BACKEND=turso`. Supabase code and history remain as historical references; the original `about_me` project was deleted and is not a working rollback. See [the operational guide](../../docs/TURSO-MIGRATION.md) for settings, limits and cutover history.

- `store.cjs` provides public reads and inserts for protected contact and pending testimonials.
- `admin-store.cjs` handles transactional content saves with optimistic concurrency, moderation and separate inboxes.
- `better-auth.mjs`, `auth-schema.mjs`, `local-auth.mjs` and `local-auth-runtime.cjs` provide the single-admin login, database-backed rate limiting, HttpOnly cookies and origin checks. The SQL for bootstrap lives in `auth-schema.mjs` so Vercel's function tracing includes it.
- `upload-http.cjs` authorizes direct browser uploads to Vercel Blob; `npm run build:turso-blob` rebuilds the upload client.
- The four known original media objects have exact-URL mappings to local copies; new media goes to Blob. Back up current Blob files separately.

The contact endpoint remains `/api/contact` for the existing WAF rule and verifies Turnstile. Anonymous testimonial submissions intentionally retain the previously accepted lack of effective spam protection. `npm test` uses local SQLite and mocks and is not a replacement for checking real service behavior.
