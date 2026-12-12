# Turso and Vercel Blob operations

The live portfolio has been switched to Turso and Vercel Blob. After the owner confirmed permanent deletion, Supabase reported the former `about_me` project deleted; a later project listing no longer included it. The separate `247sparkle` project was not touched. The historical Supabase code remains in the repository, but the deleted project is not a working rollback.

The live content endpoint was checked against the migration snapshot. The owner confirmed live admin login, contact form submission and inbox delivery, and an image upload to Blob. A content request briefly returned 503 immediately after deployment before succeeding; its cause was not established. Production PDF upload, testimonial moderation/submission, WAF enforcement and a live admin save have not all been independently verified. Keep monitoring and verify the remaining operations.

## Production configuration

Configure secrets in Vercel, not the repository or chat. Vercel environment changes take effect on a new deployment.

| Variable | Purpose |
| --- | --- |
| `ABOUT_ME_TURSO_DATABASE_URL` | Main database `libsql://` URL. |
| `ABOUT_ME_TURSO_AUTH_TOKEN` | Database-scoped read/write token; server only. |
| `BETTER_AUTH_SECRET` | Stable, random secret of at least 32 characters; server only. |
| `PORTFOLIO_ADMIN_EMAIL` | Email of the single admin account. |
| `PORTFOLIO_INITIAL_ADMIN_PASSWORD` | Bootstrap-only password; minimum 12 characters. Remove from Production after the initial login has been verified and redeploy. Removing it does not change an existing password. |
| `PORTFOLIO_SITE_URL` | Optional exact HTTPS origin if the live domain differs from Vercel-provided URLs. |
| `BLOB_READ_WRITE_TOKEN` | Server-only read/write token for the connected public Blob store. |
| `TURNSTILE_SECRET_KEY` | Server-only Cloudflare Turnstile secret. |
| `PORTFOLIO_BACKEND` | Set to `turso` for the Turso backend. |

The account is initialized in Turso at first use; passwords are hashed. There is no self-service reset. Keep the admin password and Better Auth secret safe, and maintain database backups. The sign-in rate limit uses a shared bucket rather than trusting client-supplied IP headers, so abuse can temporarily block all sign-ins. Origin checks and server-side session validation protect private operations.

## Media and messages

The four media objects present at the original snapshot were byte-checked and mapped to bundled local copies. The database may still contain their old URLs, but Turso reads map these specific values locally. New uploads use the connected public Vercel Blob store, with server-side authorization, type restrictions and a 10 MB limit. Anyone with a public Blob URL can read it; do not upload private data.

The contact form keeps `/api/contact` so the existing WAF rule can apply. It validates Turnstile and writes to the private portfolio inbox. The older shared inbox is kept separate. Anonymous testimonial inserts are intentionally not protected against spam; submissions require moderation before publishing.

## Backups and recovery

The old Supabase code and SQL history are retained as historical references, not a functioning rollback. The former `about_me` database, Storage and Auth cannot be assumed recoverable. Its point-in-time portfolio SQLite snapshot does not include all former tables, Storage, Auth or later Turso changes. Do not change `PORTFOLIO_BACKEND` to Supabase or leave it unset: the old provider path requires a project that no longer exists.

Back up the active Turso database and Blob files separately and regularly, and verify recovery before relying on a backup. The project does not currently have a self-service admin password-reset flow. Avoid modifying the separate `247sparkle` project.

## Local checks

`npm test` runs local SQLite and mocked endpoint tests. `npm run build:turso-blob` rebuilds the browser upload client. These tests do not prove live Turso, Vercel Blob, CAPTCHA, WAF or delivery behavior.
