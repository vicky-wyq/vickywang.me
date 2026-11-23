# Vicky's Website

## Local Development
- Edit files in `site/`. They are the site: plain HTML, CSS and JS.
- `npm start` previews `site/` directly with caching off: save, then refresh.
- There is no build step. Every page already includes `/analytics.js`; keep that tag
  in new pages. `./publish.sh` previews the upload and `./publish.sh --go` publishes
  `site/` as-is.

## Landing page contract — read before editing

There are two versions of the same landing design. Keep their layout, positioning,
project copy, images, crops, frames, typography, and responsive behavior identical
unless the user explicitly requests a difference or a test-only experiment.

| Rule | Public landing `/` | Workboard `/workboard/` |
| --- | --- | --- |
| Source | `site/index.html` | `site/workboard/index.html` |
| Project cards | Informational `<article>` elements; no case-study URLs | Links to the corresponding Workboard case studies |
| Card hover | No lift, image zoom, hover shadow, or hover border | Keep the interactive card hover treatment |
| Design + AI | Opens the AI modal; `#ai` opens it directly | Same modal and behavior |
| Resume | Working `/resume/` links | Working `/resume/` links |
| Closing heading | **Open to conversations about marketplace and platform design** | **Looking for my next product design role.** |
| Search indexing | Keep the public SEO metadata | Keep `noindex,nofollow` |

“Only Resume and Design + AI” refers to the public landing's project/resume navigation:
never enable a public case-study card just because the Workboard card is clickable.
The following explicitly restored actions are intentional exceptions and must remain
functional on both versions unless the user asks otherwise:

- Contact actions: Copy email, LinkedIn, GitHub, Resume.
- Inside the AI modal: GitHub, plus normal dialog controls.

### Shared positioning and structure

Use **Product Designer** for overall positioning and page titles. The employer-specific
current role is **Senior UX Designer at BabyQuip**; do not replace the exact experience
section titles on the resume with the general positioning title.

Desktop: Demand left, introduction/About/contact in the middle, Supply right.
The introduction comes before project cards in the HTML. Preserve the responsive
priority order rather than relying on the source order of the three desktop columns.

### One folder for card images

All final card images live in **`site/images/landing/`** and are served from
**`/images/landing/`**. Both pages must reference exactly the same files.

- Do not recreate `site/landing/images/` or duplicate landing exports inside
  `site/workboard/images/`.
- The former `site/workboard/images/` folder has been removed. Do not recreate it.
  Keep only currently referenced card assets in `site/images/landing/`; original
  recordings or working assets belong outside the active landing export folder.
- The approved Checkout artwork came from the public landing; the approved Provider
  app artwork came from Workboard. Those selected versions are already consolidated.
- Change an image once in the shared folder, then refresh its content-hash query in
  both pages when necessary so browsers load the new version.

### Styling and editing workflow

- All shared styles live in `site/css/` (served at `/css/`), scripts in
  `site/js/` (served at `/js/`). There is one copy of each file:

  | File | Used by |
  | --- | --- |
  | `css/tokens.css` | `/`, `/workboard/`, migrated case studies |
  | `css/controls.css`, `js/controls.js` | every page, including resume (controls, close buttons, keyboard vs pointer focus) |
  | `css/landing.css`, `js/landing.js` | `/` and `/workboard/`. Public-only rules are scoped to `body.public-landing` inside it (static cards, no hover) |
  | `css/case-study.css`, `js/case-study.js` | case studies and resume (shared components, then one labeled block per case) |

- Resume uses the case-study system (`css/tokens.css` + `css/case-study.css`), with no
  page-specific stylesheet. The PDF script reads its colors from `css/tokens.css`.
- `site/workboard/case-study-legacy.css` is frozen for unmigrated studies.
- Do not recreate `site/landing/` or per-folder copies of these files.
- Each component is defined once. Responsive changes go in the existing breakpoint
  block at the end of the file; do not add new duplicate rules or new `@media` blocks
  for a breakpoint that already exists.
- Bump the `?v=` query on every page that loads a file when you change it.
- Preview with `npm start`; it serves `site/` directly.
- For comparison experiments, use the specifically requested test route. Do not
  promote a test design to either main landing until requested.

Before finishing a landing update, check both pages: matching common content/images,
intro first in HTML, desktop/mobile order, correct closing headings, public cards
without case-study links or hover, working Workboard links/hover, Resume, AI modal,
contact actions, and no missing local assets. Do not publish to AWS unless requested.
