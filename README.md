# Vicky's Website

## Local Development
To start the server, simply run `npm start`.

## Landing page contract — read before editing

There are two versions of the same landing design. Keep their layout, positioning,
project copy, images, crops, frames, typography, and responsive behavior identical
unless the user explicitly requests a difference or a test-only experiment.

| Rule | Public landing `/` | Workboard `/workboard/` |
| --- | --- | --- |
| Source | `templates/index.html` | `templates/workboard/index.html` |
| Generated preview | `html/index.html` | `html/workboard/index.html` |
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
- Inside the AI modal: View the design system and GitHub, plus normal dialog controls.

### Shared positioning and structure

Use **Product Designer** for overall positioning and page titles. The employer-specific
current role is **Senior UX Designer at BabyQuip**; do not replace the exact experience
section titles on the resume with the general positioning title.

Desktop: Demand left, introduction/About/contact in the middle, Supply right.
The introduction comes before project cards in the HTML. Preserve the responsive
priority order rather than relying on the source order of the three desktop columns.

### One folder for card images

All final card images live in **`templates/images/landing/`** and are served from
**`/images/landing/`**. Both templates must reference exactly the same files.

- Do not recreate `templates/landing/images/` or duplicate landing exports inside
  `templates/workboard/images/`.
- The former `templates/workboard/images/` folder has been removed. Do not recreate it.
  Keep only currently referenced card assets in `templates/images/landing/`; original
  recordings or working assets belong outside the active landing export folder.
- The approved Checkout artwork came from the public landing; the approved Provider
  app artwork came from Workboard. Those selected versions are already consolidated.
- Change an image once in the shared folder, then refresh its content-hash query in
  both templates when necessary so browsers load the new version.

### Styling and editing workflow

- All shared styles live in `templates/css/` (served at `/css/`), scripts in
  `templates/js/` (served at `/js/`). There is one copy of each file:

  | File | Used by |
  | --- | --- |
  | `css/tokens.css` | `/`, `/workboard/`, migrated case studies |
  | `css/controls.css`, `js/controls.js` | every page, including resume (controls, close buttons, keyboard vs pointer focus) |
  | `css/landing.css`, `css/intro.css`, `js/landing.js` | `/` and `/workboard/` |
  | `css/public.css` | `/` only: disables card hover. Never load it on Workboard |
  | `css/case-study.css`, `js/case-study.js` | case studies and resume (shared components, then one labeled block per case) |

- Resume uses the case-study system (`css/tokens.css` + `css/case-study.css`), with no
  page-specific stylesheet. The PDF script reads its colors from `css/tokens.css`.
- `templates/workboard/case-study-legacy.css` is frozen for unmigrated studies.
- Do not recreate `templates/landing/` or per-folder copies of these files.
- Bump the `?v=` query on every page that loads a file when you change it.
- Edit source files under `templates/`; `html/` is generated output.
- Build with `npm run build`; run the preview server with `npm start`.
- For comparison experiments, use the specifically requested test route. Do not
  promote a test design to either main landing until requested.

Before finishing a landing update, check both pages: matching common content/images,
intro first in HTML, desktop/mobile order, correct closing headings, public cards
without case-study links or hover, working Workboard links/hover, Resume, AI modal,
contact actions, and no missing local assets. Do not publish to AWS unless requested.
