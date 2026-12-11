# Turso migration (staged, not switched)

The migration branch prepares a Turso/libSQL portfolio, Firebase Authentication for the single admin, and Vercel Blob for future media uploads. **Do not switch production until an isolated preview has passed end-to-end checks and current data has been reconciled.** Supabase and its shared tables remain untouched.

## Runtime configuration

Set these values through Vercel's environment settings. Never commit credentials or send them through chat. Configure Preview and Production separately. Use a **separate preview Turso database and separate preview Blob store**; do not let preview write to production.

| Variable | Purpose |
| --- | --- |
| `ABOUT_ME_TURSO_DATABASE_URL` | Database-specific `libsql://` URL for the selected environment. |
| `ABOUT_ME_TURSO_AUTH_TOKEN` | Database-scoped read/write token, sensitive and server only. |
| `FIREBASE_PROJECT_ID` | Firebase project ID. |
| `FIREBASE_WEB_API_KEY` | Firebase web API key; intentionally public and returned by a configuration endpoint. |
| `PORTFOLIO_ADMIN_FIREBASE_UID` | Exact Firebase UID of the approved administrator; the server checks this against the signed ID token. |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Sensitive, server-only complete service-account JSON for that Firebase project. Used solely to verify account status and token revocation. |
| `BLOB_READ_WRITE_TOKEN` | Sensitive server-only token for the connected public Vercel Blob store. |
| `TURNSTILE_SECRET_KEY` | Existing Turnstile secret for protected contact messages. |
| `PORTFOLIO_BACKEND` | Set to `turso` for **Preview only** after all preview values exist. Leave production unset until cutover. |

A limited service account needs `firebaseauth.users.get`; Google documents this in the Firebase Authentication Viewer role (`roles/firebaseauth.viewer`). Use least privilege and restrict/rotate the key. The server checks the ID token signature, issuer, audience, expiry and pinned UID and then checks the user's disabled/revoked state via Firebase. Failure of either check denies access. This implementation is **not yet verified against a real Firebase project**.

The admin signs in with email/password; the server accepts only the pinned UID. ID and refresh tokens stay in browser memory, so refreshing or closing the page requires signing in again. Firebase account creation, sign-in throttling and password policy are managed in the Firebase console. The frontend does not provide a registration form, but the server-side UID check is the actual authorization boundary.

The `/api/turso-provider` script supplies the public provider selection from `PORTFOLIO_BACKEND`. With the flag unset, the existing Supabase site remains active, and Turso endpoints fail closed. `/api/contact` retains its existing path so the configured WAF rule can continue to apply; verify that rule in the target environment. A successful Turnstile verification is required before Turso contact writes. Testimonial inserts remain anonymous and lack effective spam protection, as previously accepted; they are pending until approved.

## Media

The four media objects present at the original snapshot were byte-checked against local copies. The Turso renderer maps those exact old URLs to local files; subsequent administrator uploads use direct, authenticated browser-to-Blob uploads with a 10 MB limit and type restrictions. Uploaded objects in the public Blob store are public; never upload private data. The snapshot may be stale: inventory and migrate any additional media before deleting Supabase. Note that the original database values can retain old URLs until edited; the mapping provides the local replacements on Turso reads.

## Preview and cutover checklist

1. Ensure the separate preview database is current and has the snapshot tables. Set its URL/token and the other Preview variables above. Set `PORTFOLIO_BACKEND=turso` only for Preview and deploy this branch as a preview.
2. Test Firebase sign-in with the approved account, rejection of an unapproved account, logout/session expiration, disabled/revoked account behavior, content edits, stale-edit conflict, planned-skill visibility, both message inboxes, testimonial submit/approve/delete, image and PDF upload, and responsiveness. Use disposable test content and credentials only.
3. Test a real Turnstile submission and message delivery; verify hostname configuration, WAF/rate limiting and intended inbox. Test failure states and public fallbacks. Preview databases and Blob stores must not be production resources.
4. Inventory and copy changes made in Supabase since the snapshot, including pending testimonials, messages and newer media, without overwriting newer Turso content. Back up both sides and plan a brief write freeze or another safe reconciliation procedure before switching.
5. After approval, deploy the verified code with **Production** variables and set `PORTFOLIO_BACKEND=turso` for production. Re-test public pages, admin, contact and uploads. Keep Supabase available for rollback until all checks pass.
6. Before retiring any Supabase project or data, confirm no other apps depend on it and obtain explicit approval. The project includes shared tables and policies.

## Local verification

`npm test` covers mocked and local SQLite scenarios. `npm run build:turso-blob` rebuilds the bundled browser upload client after dependency changes. Real Turso, Firebase, Vercel Blob, CAPTCHA and production delivery are not proven by local tests.
