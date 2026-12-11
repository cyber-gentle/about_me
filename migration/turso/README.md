# Turso migration: staging checkpoint

This branch contains a staged, opt-in Turso backend. The site continues to use Supabase unless the server environment sets `PORTFOLIO_BACKEND=turso`. The migration is not ready for production cutover until real preview tests and data reconciliation are completed. See [the migration guide](../../docs/TURSO-MIGRATION.md) for configuration and the cutover checklist.

- `store.cjs` handles public reads and inserts for contact and pending testimonials. Tokens are server-side only.
- `admin-store.cjs` performs transactional saves with optimistic concurrency, moderation and separate inboxes.
- `auth.cjs` verifies signed Firebase ID tokens, and `admin-auth.cjs` checks account status and revocation before private operations. `admin-http.cjs` gates the private API. These checks have only been tested locally with mocks, not a live Firebase project.
- `upload-http.cjs` authorizes direct-to-Vercel-Blob uploads with size and type restrictions. The browser upload bundle is rebuilt using `npm run build:turso-blob`.
- The four known snapshot media objects have local copies and exact-URL mappings. Inventory newer media before removing Supabase.

The contact endpoint retains `/api/contact` so the existing WAF rule can continue to apply; Turnstile and WAF behavior still require real verification. The anonymous testimonial endpoint intentionally retains the previously accepted lack of effective spam protection. Both preview and production need separate databases and stores to prevent testing from altering live data.

`npm test` uses disposable local SQLite databases and mocks. It does not prove real Turso, Firebase, Vercel Blob, CAPTCHA or message delivery.
