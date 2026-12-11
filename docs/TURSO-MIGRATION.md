# Turso migration (staged, not switched)

The migration branch keeps the portfolio's admin page while storing content, messages and admin sessions in Turso. Better Auth provides the login; no Firebase project is required. Vercel Blob remains the planned home for new uploads. **Do not switch production until an isolated preview has passed end-to-end checks and the current Supabase data has been reconciled.**

## Vercel settings

Configure Preview and Production separately. Never commit credentials or share them in chat. Use a separate Turso database and Blob store for preview testing; preview must not write to production data.

| Variable | Purpose |
| --- | --- |
| `ABOUT_ME_TURSO_DATABASE_URL` | Database-specific `libsql://` URL. |
| `ABOUT_ME_TURSO_AUTH_TOKEN` | Database-scoped read/write token; sensitive and server only. |
| `BETTER_AUTH_SECRET` | Long, randomly generated secret of at least 32 characters; sensitive and server only. Keep stable across deployments. |
| `PORTFOLIO_ADMIN_EMAIL` | Email for the single admin account. |
| `PORTFOLIO_INITIAL_ADMIN_PASSWORD` | One-time initial password, at least 12 characters; sensitive and server only. Do not share it. |
| `PORTFOLIO_SITE_URL` | Optional exact HTTPS origin if it differs from the Vercel-provided project/deployment URLs. No trailing path. |
| `BLOB_READ_WRITE_TOKEN` | Sensitive server-only token for the connected public Vercel Blob store. |
| `TURNSTILE_SECRET_KEY` | Existing server-side Turnstile secret for protected contact messages. |
| `PORTFOLIO_BACKEND` | Set to `turso` for Preview only after all preview values are configured. Leave production unset until cutover. |

On the first admin login request, the server creates the isolated auth tables and exactly one admin account using the initial email and password. Passwords are hashed by Better Auth; signup is not publicly exposed. After a successful setup and verified login, remove `PORTFOLIO_INITIAL_ADMIN_PASSWORD` from the environment and redeploy. Changing this variable later does **not** reset an existing account. There is no self-service password-reset flow yet: establish and test a secure recovery procedure before cutover.

Better Auth uses HttpOnly cookies, server-side session checks and a database-backed sign-in rate limit. The application checks same-origin requests for private operations. The current sign-in rate limit uses a **single shared bucket** rather than trusting spoofable client IP headers; this can temporarily lock everyone out if abused. Test deployment behavior and protections before production. Account/session security and the Vercel Blob connection have only been tested locally, not with real services.

The `/api/turso-provider` script supplies the browser's provider selection from `PORTFOLIO_BACKEND`. With the flag unset, the existing Supabase site remains active, and Turso endpoints fail closed. `/api/contact` retains its existing path so the configured WAF rule can continue to apply; verify that rule in the target environment. A successful Turnstile verification is required before contact writes. Testimonial inserts remain anonymous and lack effective spam protection, as previously accepted; they remain pending until approved.

## Media

The four media objects present at the original snapshot were byte-checked against local copies. The Turso renderer maps those exact old URLs to local files; future administrator uploads use direct, authenticated browser-to-Blob uploads with a 10 MB limit and type restrictions. Uploaded objects in the public Blob store are public; never upload private data. The snapshot may be stale: inventory and migrate additional media before deleting Supabase. Original database values can retain old URLs until edited; the mapping provides local replacements on Turso reads.

## Preview and cutover checklist

1. Ensure the separate preview database has the snapshot tables. Add its URL/token, preview admin settings, Blob token and Turnstile secret. Set `PORTFOLIO_BACKEND=turso` for Preview only and deploy this branch as a preview.
2. Test admin account initialization, successful login, rejection of incorrect credentials, session restoration/logout, rate limiting, same-origin protection, content edits, stale-edit conflict, both inboxes, testimonial moderation and submissions, image and PDF uploads, and responsive layout. Use disposable preview credentials and test content only.
3. Test a real Turnstile submission and inbox delivery; verify hostname configuration, WAF/rate limiting and failure states. Preview databases and Blob stores must not be production resources.
4. Inventory and copy changes made in Supabase since the snapshot, including pending testimonials, messages and newer media, without overwriting newer Turso content. Back up both sides and plan a brief write freeze or other safe reconciliation before switching.
5. After approval, deploy verified code with Production variables and set `PORTFOLIO_BACKEND=turso` in production. Re-test public pages, admin, contact and uploads. Keep Supabase available for rollback until all checks pass.
6. Before retiring any Supabase project or data, confirm no other apps depend on it and obtain explicit approval. The project contains shared tables and policies.

## Local verification

`npm test` covers mocked and local SQLite scenarios. `npm run build:turso-blob` rebuilds the browser upload client after dependency changes. Real Turso, Vercel Blob, CAPTCHA and production delivery are not proven by local tests.
