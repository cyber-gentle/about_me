> **Historical documentation:** The former `about_me` Supabase project was deleted after owner confirmation. These instructions describe the old setup and are not a working rollback or current deployment guide. The separate `247sparkle` project was not touched. See [Turso operations](TURSO-MIGRATION.md) for the active portfolio.

# Supabase portfolio admin

## Current status

The website and `/ab-admin/` use the existing **about_me** Supabase project (`wbkkqejbihdnwqychgsq`). The portfolio is deployed at `https://about-abraham.vercel.app/`. Shared Supabase updates can affect the live website immediately; code and PDF changes require deployment.

The project URL and a **publishable** key are in `public/assets/js/supabase-config.js`. They are intended to be public. Never put a Supabase secret/service-role key, password, or Turnstile secret in that file, Git, or chat.

## Existing data and database changes

- The admin uses existing `projects`, `tech_stack`, `testimonials`, `messages`, and `site_settings` tables. Existing rows were not replaced when the connection was set up. The separate `skills` table is not edited by this admin.
- The additive migrations `supabase/sql-history/existing-project-migration.sql`, `supabase/sql-history/save-changed-sections.sql`, `supabase/sql-history/multiple-testimonials.sql`, `supabase/sql-history/portfolio-skills-v3.sql`, and `supabase/sql-history/portfolio-inquiries.sql` have already been applied to this Supabase project. They add a `site_settings` row named `portfolio_v2`, a transactional `save_portfolio_admin` function and a public `portfolio-media` bucket with admin-only writes. Do not rerun them casually on this shared project; review and back up the database before any changes. They are records of the integration, not a generic fresh-install script.
- Bio, contact and notes are stored in `portfolio_v2` as they are edited; fields absent from that row use the bundled content snapshot `public/portfolio-seed.json`. Projects and technologies come from their existing tables, with additional presentation fields in `portfolio_v2`. Approved testimonials are managed in the admin’s Testimonials section. The public Testimonials navigation, page content and submission form are enabled with `SHOW_TESTIMONIAL` in `public/assets/js/supabase-config.js`; set it to false to hide them. The About page no longer contains a testimonial preview. The admin can add, edit, reorder and remove approved entries. Removing an entry and saving permanently deletes that row; unapproved entries appear only in the admin review queue.
- The local site reads Supabase. If Supabase loading fails, the page retains its built-in static content. The currently deployed website still runs its existing code; shared database edits can nevertheless affect it immediately.
- The admin merges existing `tech_stack` entries with bundled portfolio additions until the first Skills save. The v3 save function then stores the complete portfolio-specific list in `site_settings.portfolio_v2.value.portfolioSkills`, leaving the shared `tech_stack` table unchanged. After that, changes made to `tech_stack` elsewhere do not automatically sync to this portfolio list. Back up the data and coordinate edits with any other applications. Planned skills are hidden in the website UI but the `site_settings` row is publicly readable: **Planned is not a confidentiality setting**.
- Saves only write sections modified in this admin. A settings timestamp detects conflicting saves made through this admin, but edits made directly to existing tables or through other apps may not update that timestamp and can be overwritten when the same section is saved here. Reload before editing shared content. Some headings, the education timeline, GitHub account/graph and decorative text remain code-managed.

## Authentication and deployment

1. The existing `public.is_admin()` function currently authorizes the Supabase Auth account with email `info.abdavid@gmail.com`. The confirmed Auth user exists already. Use its own password; do not share it. Changing the authorized email requires reviewing this shared project's existing database policies and updating `is_admin()` carefully. The admin page itself does not offer signup.
2. Email/password Auth is enabled. Public signup is currently enabled project-wide and has not been changed; check other applications before changing it. Auth's Site URL is currently set to localhost: review the Site URL and allowed redirect URLs in Supabase before using email confirmation or password recovery in production, taking other applications into account.
3. For future changes, push a feature branch and deploy a Vercel **preview** first. Set the Vercel Root Directory to the repository root. The checked-in `vercel.json` selects the Other framework, no build command and `public/` as the static output; `api/contact.js` must also be built as a Vercel Function. A project rooted inside `public/` may not include it. Verify the actual preview settings, routes and function before promotion.
4. Open the preview's `/ab-admin/` and sign in with the existing approved email/password. Verify editing, saving and reloading a harmless change, then restore it if desired. Test a project, skill, testimonial and media upload; check the corresponding public pages. Test a separate non-admin account cannot edit or read messages. For future changes, only promote after preview verification.
5. The browser uses the vendored Supabase JS client (`@supabase/supabase-js` 2.120.0). Keep it updated. Local mocked tests and rollback-only simulated database role checks passed, but **a real password login, upload and save have not been independently tested**. The website is deployed; verify its deployed behavior.

Uploads are limited in the admin to 10 MB JPEG, PNG, WebP and PDF files. The `portfolio-media` bucket is **public**: do not upload confidential material. Removing a URL from a page does not delete the underlying object; manage unused objects in Supabase Storage. Back up content and media appropriately.

## Testimonial submissions and review

The `/testimonials/` page offers a “Worked with me? Add a testimonial” form while `SHOW_TESTIMONIAL` is enabled, as it is currently. It submits directly to the existing Supabase `testimonials` table with `approved=false`; name, role and quote are requested, with visitor consent for publication. The **Testimonials → Awaiting review** area lets the approved admin publish or permanently delete submissions. Review authenticity and consent before approving. Approved items appear on the website; pending items are not publicly readable under the current RLS policy. Save or discard other unsaved changes before reviewing a submission. Reviews made through direct table updates do not change the `portfolio_v2` conflict timestamp.

**There is no CAPTCHA or server-side rate limiting on this form.** The user chose the existing anonymous insert policy, which anyone or bots can call directly and which only requires a nonempty name and quote for unapproved rows. Browser validation and the honeypot are easily bypassed. Expect potential spam and monitor the moderation queue and storage; do not treat the form as spam-protected. A secure improvement requires an abuse-resistant server endpoint and a compatible change to the existing anonymous insert policy after identifying any other clients. Do not change that shared policy without reviewing the impact.

## Private contact form — end-to-end verification needed

New contact form submissions are designed to enter the separate `portfolio_inquiries` table. Only the server-side service role can insert; approved admins can read and delete. The original `messages` table and its policies are unchanged and shown separately in the admin as **Existing messages**. Because its original anonymous insert policy remains open, the existing inbox can still receive unverified messages; do not treat those messages as CAPTCHA-verified.

The contact form is enabled on the deployed site, with an email fallback. The private inbox migration has been applied and rollback-only role tests passed. A production request with an empty body was rejected as expected, but that does not prove a valid message, CAPTCHA, inbox delivery or rate limiting works. Complete these checks:

1. Configure Cloudflare Turnstile for the deployed Vercel hostname. The **public site key** has been added to `turnstileSiteKey` in `public/assets/js/supabase-config.js`. Add the exact preview hostname to the widget before preview testing.
2. Set `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (or legacy `SUPABASE_SERVICE_ROLE_KEY`), and `TURNSTILE_SECRET_KEY` as **server-side Vercel environment variables only**. Never put secret keys or passwords in public files or chat. Secret Supabase keys bypass RLS.
3. Ensure the Vercel project serves `public/` and deploys repository-root `api/contact.js` as a function. Configure WAF and rate limiting for `/api/contact`; Turnstile is not a complete rate limiter. The `secureContactReady` flag is true; verify that the rule applies to production and preview.
4. Test successful submission, failed/expired CAPTCHA, direct anonymous insert rejection on `portfolio_inquiries`, admin read/delete, non-admin denial, rate limiting and error handling. Confirm legacy messages are still accessible separately. Delete any test messages. If any check fails, set `secureContactReady` false and redeploy; use email instead.

## Workspace tests

Run `npm ci` in the repository root, then `npm test`. Browser mocks use the root project’s `jsdom` development dependency. These tests do not replace a real sign-in, live authorization, storage, spam-protection and Vercel deployment test.

### Testimonial relationships
The `relationship` column and the updated admin save RPC are defined in `supabase/sql-history/portfolio-testimonial-relationships.sql`; this migration has already been applied to the existing shared project. New submissions choose client, colleague, collaborator or other. Existing rows stay uncategorized; they appear under All and Other until an admin assigns a relationship. Do not reapply it without reviewing the target database. This change does not add spam protection to the existing anonymous submission policy.
