# Portfolio: warm scrapbook design, separate pages

## Goal

Keep the warm, handmade collage style the user selected, but do not make this a single-page portfolio. Each primary domain is a separate URL and complete HTML page: Home, About, Builds, Skills, Notes, and Contact. The user explicitly rejected a blue palette.

## Design direction

**Design movement:** Editorial scrapbook collage: ruled-paper ground, bold condensed lettering, handwritten microcopy, tactile borders, sticker labels, and a polaroid portrait.

**Core principles:** Keep Abraham's identity prominent; make every route useful by itself; carry the selected playful, warm visual language throughout; label concepts and personal facts honestly. Avoid imitating the reference developer's identity, photo, or projects.

**Color philosophy:** Warm cream and near-black make the site feel like a notebook; coral supplies the lively signature accent; yellow and muted mint act as paper/sticker highlights. No blue or teal.

**Layout paradigm:** Separate routes with shared compact navigation. Home is a concise identity and entry page with a route index. About, Builds, Skills, Notes, and Contact each hold their subject matter on a distinct page. Keep the centered scrapbook collage hero on Home; give inner pages their own large handwritten-editorial headings and section-specific layouts.

**Signature elements:** Ruled-paper surface; coral-framed name plate and taped portrait; yellow/mint labels and stickers. Pair bold display type with handwritten and monospaced annotations.

**Interaction philosophy:** Use real route links and mark the current page. Keep the mobile menu keyboard-operable. Skills filters update the cards and pressed state. Use native `details`/`summary` for concept details so the interaction remains accessible without custom JavaScript.

**Animation:** Small collage entrances and ticker movement only. Keep them subtle and respect `prefers-reduced-motion`.

**Typography:** Handjet for expressive name/page titles, Inter for readable body copy, DM Mono for labels, and Just Me Again Down Here for handwritten notes.

**Brand essence:** Abraham David builds intelligent software and digital products that make useful ideas real. Personality: thoughtful, curious, craft-focused.

**Brand voice:** Plain-spoken, warm, and specific, with brief playful annotations. Example headlines: “Ideas worth making real.” and “Good work starts with a conversation.”

**Wordmark and logo:** A compact, stamped “AD” badge beside the two-line ABRAHAM / DAVID wordmark. Keep the mark simple enough to feel hand-stamped on paper; do not replace it with a generic tech icon.

**Signature brand color:** Coral `#ff684d`, used for the name-card frame, punctuation, and small emphasis—not as a full-page background.

## Implementation

Continue the existing static HTML/CSS/JavaScript project. Keep common assets at the root of `public`; repeat the accessible header/footer shell in each page, link to shared CSS/JS with root-relative URLs, and set `aria-current="page"` on the active navigation link. Update the route manifest with every page. Do not add a framework or backend. Preserve the existing portrait, résumé, and favicon. Use the existing concepts and known profile details only; do not invent employers, dates, degrees, or shipped-client claims.

- `/` Home: collage hero, identity, role, availability, supplied portrait, résumé and contact actions, short route index.
- `/about/` About: biography, experience, education/learning, and working principles; do not imply an unverified employer or degree.
- `/work/` Builds: Lumen, Relay, and Forma; explicitly label them as concepts, not shipped client work.
- `/skills/` Skills: grouped Python, Go, TypeScript, AI/product, web, API, and systems capabilities with existing category filters.
- `/notes/` Notes: the two existing pieces about useful AI and thoughtful engineering.
- `/contact/` Contact: direct email, availability, résumé download.

Keep the runtime static on port 3000 and keep publication disabled.

## Structure

- `public/index.html`: concise home/identity.
- `public/about/index.html`, `public/work/index.html`, `public/skills/index.html`, `public/notes/index.html`, `public/contact/index.html`: five independent content pages.
- `public/assets/css/styles.css`, `public/assets/js/script.js`: shared scrapbook styling and responsive navigation/filter behavior.
- `public/manus-routes.json`: six page routes.
- Existing root assets: portrait, résumé PDF, favicon.
