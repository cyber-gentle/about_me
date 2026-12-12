# Turso and Vercel Blob operations

The live portfolio has been switched to Turso and Vercel Blob. Supabase and the previous code path are retained for rollback; do not delete the shared Supabase project without explicit approval and a check of other apps that may use it.

The live content endpoint was checked against the migration snapshot. The owner confirmed live admin login, contact form submission and inbox delivery, and an image upload to Blob. A content request briefly returned 503 immediately after deployment before succeeding; its cause was not established. Production PDF upload, testimonial moderation/submission, WAF enforcement and a live admin save have not all been independently verified. Keep monitoring, and verify remaining operations before retiring Supabase.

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

## Rollback and maintenance

The former Supabase code, configuration and SQL history remain in the repository. Rolling back is not simply deleting Turso: new Turso messages, testimonials, media and edits will not automatically appear in Supabase. Back up and reconcile changes before switching providers. Existing Blob URLs may also need to remain accessible. Review the actual deployment and environment variables before any rollback, then verify login, content, forms and uploads.

Before deleting or disconnecting any Supabase resources, inventory all dependent apps and obtain explicit approval. New uploads and messages made since the migration snapshot are not automatically synchronized back to Supabase. Do not apply changes to the shared Supabase policy as part of this cleanup.

## Local checks

`npm test` runs local SQLite and mocked endpoint tests. `npm run build:turso-blob` rebuilds the browser upload client. These tests do not prove live Turso, Vercel Blob, CAPTCHA, WAF or delivery behavior.
