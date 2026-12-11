# Turso migration: staging checkpoint

This directory is an **unwired staging data layer**. It does not change the public site, deploy API routes, implement authentication, or replace Supabase. The migration remains incomplete. Do not expose the functions directly to the browser.

`store.cjs` reads public site data from a libSQL client, inserts contact inquiries, and inserts unapproved testimonials. `createTursoClient()` uses server-only `ABOUT_ME_TURSO_DATABASE_URL` and `ABOUT_ME_TURSO_AUTH_TOKEN`. No Turso token belongs in browser JavaScript. Public reads are deliberately limited to selected settings and approved reviews; planned skills are excluded. Database writes use parameters, and review approval cannot be provided by a submitter.

The contact-writing function is **not** a complete contact endpoint. Its caller must enforce method, body size, validation and Turnstile server-side. The testimonial-writing function has no CAPTCHA or effective rate limiting, matching the previous accepted risk; moderation is required. Production WAF/rate limits still require verification.

The uploaded SQLite snapshot is separate from this repository. Its `projects.tech` and `site_settings.value` values are JSON stored as SQLite TEXT; booleans are INTEGER; UUID and timestamp values are TEXT. The legacy `messages` and the portfolio `portfolio_inquiries` tables remain separate. Existing Supabase media URLs in the imported data must be copied to the new media store and rewritten before retiring Supabase.

## Remaining before cutover

1. Build and test public endpoints and rendering without exposing credentials or private data.
2. Replace Supabase admin authentication using managed email/password login and enforce server-side authorization for the one admin, then migrate admin save, review, and both inboxes. Preserve optimistic concurrency and transactional writes.
3. Replace Supabase media storage with authenticated upload to Vercel Blob, including existing media and the 10 MB upload limit.
4. Secure and test contact submission and inbox, testimonial submission/moderation, abuse controls, and both preview and production environment configuration.
5. Reconcile changes since the initial snapshot, test the preview, and only then arrange a production cutover. Do not delete or change shared Supabase tables/policies or projects without checking other dependencies and getting approval.

Run `npm test` for automated checks. `tests/turso-store.test.cjs` creates its own disposable local SQLite database and does not use live credentials.
