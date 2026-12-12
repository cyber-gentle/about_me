# Abraham David — portfolio

A static portfolio with a same-site admin. The live site is at `https://about-abraham.vercel.app/`. The active backend is Turso (libSQL); new public images and PDFs upload to Vercel Blob. The former `about_me` Supabase project was deleted after owner confirmation; the retained Supabase code is historical and is not a working rollback.

## Structure

```text
public/                  Website, static assets and admin interface
  ab-admin/              Admin UI, section search and Turso client
  assets/                Site scripts, styles, images and technology icons
  vendor/                Browser upload client; historical Supabase SDK
  portfolio-seed.json    Fallback content for missing fields or failed data requests
api/                     Server-only Vercel functions
migration/turso/         Turso data, admin, authentication and upload logic
supabase/sql-history/    Historical reference for the deleted project
docs/                    Configuration, migration notes and résumé source
tests/                   Automated checks
```

Supabase SQL history is an archive, not a fresh-install script. The old project is no longer available. The separate `247sparkle` project was not touched. A point-in-time SQLite portfolio snapshot exists outside this repository; it is not a full backup of the old Supabase project or of current Turso data.

## Development

Requires Node.js 20 or later.

```sh
npm ci
npm test
python3 -m http.server 8000 --directory public
```

The static server is useful for layout, but it does not run Vercel API functions or a working admin. `npm run build:turso-blob` rebuilds the browser upload bundle after dependency changes. See `docs/TURSO-MIGRATION.md` for production settings and operational notes.

## Content and security

- Content and private messages are stored in Turso. The admin uses an email/password account and server-validated HttpOnly sessions; there is no self-service password reset. Keep the password and `BETTER_AUTH_SECRET` safe.
- The contact form uses Cloudflare Turnstile, and messages are in the protected portfolio contact inbox. A live message and inbox delivery were confirmed; the configured WAF/rate-limit behavior still needs independent verification.
- Submitted testimonials remain private until approved. Anonymous testimonial submissions do **not** have effective spam protection; review them carefully.
- The admin search filters the currently open section without saving changes. Inbox searches cover the 100 most recent messages per inbox; pending testimonials are similarly limited to the most recent 100.
- Blob storage is public: uploaded files can be viewed by anyone with their URL. Never upload private documents. The known original portfolio images are mapped to bundled local copies; new uploads use Blob.
- Light, Dark and System themes are available. The résumé page and PDF are updated separately; keep `docs/resume-print.html` and `docs/resume.md` as source material.
- Never commit passwords, Turso/Blob tokens or Turnstile secrets. Public browser configuration contains only public keys.

## Deployment

Vercel serves `public/` and the root `api/` functions using `vercel.json`. Production uses `PORTFOLIO_BACKEND=turso`. Environment changes require a new deployment. Do not assume a successful build proves login, uploads or contact delivery; check relevant live flows after changes. Keep `PORTFOLIO_BACKEND=turso`: unsetting it selects the historical Supabase code path, whose original project is gone, and can break the site. Back up Turso and Blob independently.
