# Abraham David — portfolio

A static portfolio with a same-site Supabase admin and a Vercel contact function. The production website is deployed at `https://about-abraham.vercel.app/`; subsequent local changes need their own deployment.

## Structure

```text
public/                    Website, served from the domain root
  index.html               Home; other routes have their own index.html
  about/ work/ skills/ notes/ testimonials/ contact/ resume/
  ab-admin/                Supabase admin UI and its scoped CSS/JS
  assets/css/              Shared site styles
  assets/js/               Site scripts, integrations, public configuration
  assets/tech-logos/       Technology icons
  vendor/                  Vendored Supabase browser SDK and license
  portfolio-seed.json      Bundled fallback for missing Supabase fields
  favicon.svg, portrait, résumé  Existing public URLs retained for compatibility
api/contact.js             Server-side Vercel contact function
vercel.json                Static output and Vercel framework configuration
docs/                      Setup guides and project notes
supabase/sql-history/      Records of SQL already applied to the existing project
tests/                     Automated checks
```

The SQL history files are reference records, not a fresh-install script or Supabase CLI migrations. They have already been applied to the existing project; review and back up the database before any new migration.

## Local development and tests

Requires Node.js 20 or newer for the root tests. From the repository root:

```sh
npm ci
npm test
python3 -m http.server 8000 --directory public
```

Open `http://localhost:8000/` for the static site or `/ab-admin/` for the admin. A static server does not run `api/contact.js`; Vercel is needed to test that server function.

## Content and security

- The portfolio and admin offer Light, Dark and System themes. The browser remembers the selection locally; on the same origin the choice is shared across both. Separate preview ports use separate browser storage.

- With the configured public Supabase URL and publishable key in `public/assets/js/supabase-config.js`, the site reads the existing Supabase tables. Static content remains if requests fail.
- `/ab-admin/` signs in using the existing authorized Supabase Auth account. Never commit passwords, Supabase secret/service-role keys or Turnstile secrets. Only public keys belong in browser configuration.
- Testimonials and their submission form are enabled via `SHOW_TESTIMONIAL`. Submitted testimonials are pending until admin approval. **The existing public insert policy has no effective spam protection**, so monitor and review submissions. The contact form is enabled. A production request without form fields was rejected as expected, but valid submission, CAPTCHA, inbox delivery and rate limiting still need end-to-end verification. If verification fails, disable the form and use the email fallback. New submissions use the separate protected `portfolio_inquiries` inbox; the existing shared inbox and its open insert policy remain unchanged.
- The `/resume/` page is code-managed; the PDF download uses the public résumé URL in admin when set, or the bundled `public/Abraham-David-Resume.pdf` by default. The PDF and page text do not update each other automatically; update `docs/resume-print.html` and regenerate the PDF when needed.
- Planned skills are hidden from portfolio pages but are not private: the source data is publicly readable. The portfolio-specific skill list is stored separately from the shared `tech_stack` table after its first admin save.
- See `docs/SUPABASE-SETUP.md` for the existing-project mapping, moderation, privacy, database limitations and deployment checklist.

## Deployment

Deploy a preview first. `vercel.json` selects the Other framework and `public/` static output; set the Vercel project root to the repository root so `api/contact.js` can be deployed as a function. Confirm the actual settings and deployed behavior in Vercel. Test real login, saving, uploads, authorization, testimonial submissions, contact delivery, CAPTCHA and rate limiting before promoting to production. See `docs/SUPABASE-SETUP.md` for the checklist.
