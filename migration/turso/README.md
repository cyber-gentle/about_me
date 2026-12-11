# Turso migration: staging checkpoint

This branch contains a staged, opt-in Turso backend and a single-admin login stored in Turso. The site continues to use Supabase unless the server environment sets `PORTFOLIO_BACKEND=turso`. The migration is not ready for production cutover until real preview tests and data reconciliation are completed. See [the migration guide](../../docs/TURSO-MIGRATION.md) for configuration and the cutover checklist.

- `store.cjs` handles public reads and inserts for contact and pending testimonials. Turso tokens are server-side only.
- `admin-store.cjs` performs transactional saves with optimistic concurrency, moderation and separate inboxes.
- `better-auth.mjs`, `local-auth.mjs` and `local-auth-runtime.cjs` implement a single-user login with database-backed rate limiting, HttpOnly cookies and same-origin checks. These have been exercised locally but not with live Turso or Vercel.
- `upload-http.cjs` authorizes direct-to-Vercel-Blob uploads with size and type restrictions. The browser upload bundle is rebuilt using `npm run build:turso-blob`.
- The four known snapshot media objects have local copies and exact-URL mappings. Inventory newer media before removing Supabase.

The contact endpoint retains `/api/contact` so the existing WAF rule can continue to apply; Turnstile and WAF behavior still require real verification. The anonymous testimonial endpoint intentionally retains the previously accepted lack of effective spam protection. Preview and production need separate databases and stores to prevent testing from altering live data.

`npm test` uses disposable local SQLite databases and mocks. It does not prove live Turso, Vercel Blob, CAPTCHA or message delivery.
