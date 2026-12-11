# Turso migration: staging checkpoint

This branch contains a **staged, opt-in Turso backend**. The site continues to use Supabase by default. Turso routes fail closed until the server environment explicitly enables them. The migration remains incomplete. Do not expose database functions or credentials directly to the browser.

`store.cjs` reads public site data from a libSQL client, inserts contact inquiries, and inserts unapproved testimonials. `createTursoClient()` uses server-only `ABOUT_ME_TURSO_DATABASE_URL` and `ABOUT_ME_TURSO_AUTH_TOKEN`. No Turso token belongs in browser JavaScript. Public reads are deliberately limited to selected settings and approved reviews; planned skills are excluded. Database writes use parameters, and review approval cannot be provided by a submitter.

The staged HTTP handler performs request validation and verifies Turnstile before inserting a contact inquiry. The existing `/api/contact` route delegates to it only when the server environment sets `PORTFOLIO_BACKEND=turso`, preserving the path for the existing WAF rule. The public renderer and testimonial form use Turso only if `window.PORTFOLIO_PROVIDER` is explicitly set to `turso`; this flag is currently unset. The testimonial handler has no CAPTCHA or effective rate limiting, matching the previously accepted risk; moderation is required. Production WAF/rate limits still require verification. Do not enable either switch in production before all migration features are ready and checked.

The uploaded SQLite snapshot is separate from this repository. Its `projects.tech` and `site_settings.value` values are JSON stored as SQLite TEXT; booleans are INTEGER; UUID and timestamp values are TEXT. The legacy `messages` and the portfolio `portfolio_inquiries` tables remain separate. Existing Supabase media URLs in the imported data must be copied to the new media store and rewritten before retiring Supabase.

## Remaining before cutover

1. Complete end-to-end preview testing of the staged public endpoints and renderer using a separate preview database, without exposing credentials or private data.
2. Replace Supabase admin authentication using managed email/password login and enforce server-side authorization for the one admin, then migrate admin save, review, and both inboxes. Preserve optimistic concurrency and transactional writes.
3. Replace Supabase media storage with authenticated upload to Vercel Blob, including existing media and the 10 MB upload limit.
4. Secure and test contact submission and inbox, testimonial submission/moderation, abuse controls, and both preview and production environment configuration.
5. Reconcile changes since the initial snapshot, test the preview, and only then arrange a production cutover. Do not delete or change shared Supabase tables/policies or projects without checking other dependencies and getting approval.

Run `npm test` for automated checks. `tests/turso-store.test.cjs` creates its own disposable local SQLite database and does not use live credentials.

## Admin authentication groundwork

`auth.cjs` verifies Google-signed Firebase ID tokens, their audience, issuer, age and expiry, and pins the subject to a configured admin UID. It is not yet connected to an admin route or login UI. This offline signature check **does not check whether Firebase has revoked a token**, so revocation is not instantaneous; tokens may remain usable until expiry. Implement and evaluate a server-side revocation check and session handling before production use. Firebase project and admin account have not been provisioned or verified.

## Admin storage groundwork

`admin-store.cjs` stages transactional admin reads and changed-section saves, optimistic version checks, approved and pending testimonial management, and separate inboxes. All its functions require an authenticated and authorized server-side caller; they must never be exposed directly. Tests cover transaction rollback, stale versions, hidden pending reviews, input validation and inbox separation. This is not yet an admin HTTP API or a connected UI.
