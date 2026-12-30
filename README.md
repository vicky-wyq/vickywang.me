# Vicky's Website

## Local Development
- Edit files in `site/`. They are the site: plain HTML, CSS and JS.
- `npm start` previews `site/` directly with caching off: save, then refresh.
- There is no build step. Every page already includes `/analytics.js`; keep that tag
  in new pages. `./publish.sh` previews the upload and `./publish.sh --go` publishes
  `site/` as-is.

## Structure — read before editing

| Folder | What it is |
| --- | --- |
| `site/cases/` | The case studies. One copy, shared by every landing page. **Private:** the files live in `.private-content/cases/` (private repo) and `site/cases` is only a link to them. Never put case-study files in this public repo. |
| `site/resume/` | The resume. One web page plus the PDFs made from it. |
| `site/index.html` | The public landing, `/`. It never links to `/cases/` and never names a private landing, not even in the page source. |
| `site/home/` | The door design (CSS, JS, images). One copy, used by `/` and `/workstory/`. |
| `site/backup-doors/` | Backup of the earlier landing (two colors, swinging doors, Vicky standing in the doorway): `index.html` was `/`, `workstory/` was `/workstory/`. Opens locally at `/backup-doors/`. Not published. Do not delete. |
| `site/workboard/`, `site/workframe/`, `site/workstory/` | Private landing pages (noindex). Only landing pages have versions. |

- **Never copy case studies, the resume, `site.css` or `js/` into a landing folder.** A landing
  links to `/cases/<name>/` and `/resume/?from=<landing>`.
- X and "Back to all work" return to the landing the visitor came from. `site/js/controls.js`
  handles this for links marked `data-home`, `data-resume` and `data-resume-pdf`.
- **Resume:** edit only `site/resume/index.html`, then run `python3 scripts/build-resume-pdf.py`.
  It makes four one-column PDFs with the same text and different portfolio links:
  `resume.pdf` (vickywang.me, public), `Vicky_Wang_Resume_workboard.pdf` and
  `Vicky_Wang_Resume_workframe.pdf` and `Vicky_Wang_Resume_workstory.pdf`. Do not edit or add PDFs by hand.

## Landing page contract — read before editing

`/` and `/workstory/` are the same door design. Both load `/home/home.css`, `/home/home.js` and
`/home/images/`, so a style or picture change reaches both. Text lives in each `index.html`:
change it in both, except for these differences.

| | Public `/` | Private `/workstory/` |
| --- | --- | --- |
| Source | `site/index.html` | `site/workstory/index.html` |
| Project button | "Ask for the full case study", opens `#project-dialog`. No case-study URLs | "View case study", links to `/cases/` |
| BookYourPet | Text only | Links to its case study |
| Resume | `/resume/` | `/resume/?from=workstory` |
| Closing heading | **Open to conversations about marketplace and platform design.** | **Looking for my next product design role.** |
| Search indexing | `index,follow`, with the SEO and share-picture tags | `noindex,nofollow` |

`/workboard/` and `/workframe/` are older private landings with their own layout.

Use **Product Designer** for overall positioning and page titles. The current role is
**Senior UX Designer at BabyQuip**; keep the exact experience titles on the resume.

### One folder for card images

Door design images live in **`site/home/images/`**. Workboard card images live in
**`site/images/`** and are served from **`/images/`**.

- Do not recreate `site/landing/images/` or duplicate landing exports inside
  `site/workboard/images/`.
- The former `site/workboard/images/` folder has been removed. Do not recreate it.
  Keep only currently referenced card assets in `site/images/`; original
  recordings or working assets belong outside the active landing export folder.
- The approved Checkout artwork came from the public landing; the approved Provider
  app artwork came from Workboard. Those selected versions are already consolidated.
- Change an image once in the shared folder, then refresh its content-hash query in
  both pages when necessary so browsers load the new version.

### Styling and editing workflow

- All styles live in one file, `site/site.css` (served at `/site.css`), loaded
  by every page except the worklog (which has its own CSS). Its sections, in order:

  - **TOKENS**: every color, type size, spacing and radius. Edit here first.
  - **BUTTONS & FOCUS**: buttons, close (x) buttons, keyboard focus (every page).
  - **LANDING PAGES**: `/workboard/`. Only applies inside `<body class="landing">`;
    public-only rules use `body.public-landing` (project cards open `#project-dialog`). Card positions
    live only in its **PAGE LAYOUT** block: three independent columns on desktop, intro
    on top plus two columns on tablet, one ordered column on phone.
  - **CASE STUDIES & RESUME**: only applies inside `<body class="case-study">`; side colors
    come from `data-side` on `<body>`.

  Each part is wrapped in `@scope`, with one `@media` block per width at its end. Scripts are in `site/js/`:
  `controls.js` (every page), `landing.js` (landings), `case-study.js` (case studies).
- **Color rules** (the COLOR block at the top of `site.css` is the only place colors live):
  - Neutrals are shared by the whole site: `--ink`, `--ink-muted`, `--line`, `--bg`,
    `--surface`, `--shadow`, `--shadow-strong`, `--backdrop`. Use `--ink-muted` for every
    secondary gray; do not add new grays.
  - Three sides, each with `color`, `-hover`, `-bg`, `-bg-deep`: `--supply` (green),
    `--demand` (red-brown), `--both` (brown, BookYourPet).
  - Landing: demand-column cards use `--demand-*`, supply-column cards use `--supply-*`.
    Cards that belong to no side use `--card-ai`, `--card-about`, `--card-contact`.
  - Case studies and resume: `<body data-side="supply|demand|both">` sets `--accent`,
    `--accent-hover`, `--accent-bg`; components only use `--accent*`. The resume is `both`.
  - Never write hex values in rules. A new color must fit one of these groups.
- **Type rules** (the TYPE SCALE block in TOKENS is the only place font sizes live):
  - Fixed sizes `--text-xs` (12) to `--text-4xl` (36) for reading text; `--text-hero` and
    `--text-fluid-sm|md|lg` (clamp) for large text. Names describe size, not role or HTML tag.
  - Never write a px font size in a rule. Use the nearest existing size before adding one.
- Resume uses the case-study section with no page-specific CSS. The PDF script reads
  its colors from the tokens in `site.css`.
- Do not recreate `site/landing/` or per-folder copies of `site.css`.
- Each component is defined once. Responsive changes go in the existing breakpoint
  block at the end of that section; do not add new duplicate rules or new `@media` blocks
  for a breakpoint that already exists.
- Bump the `?v=` query on every page that loads a file when you change it.
- Preview with `npm start`; it serves `site/` directly.
- For comparison experiments, use the specifically requested test route. Do not
  promote a test design to either main landing until requested.

Before finishing a landing update, check both `/` and `/workstory/`: same text and pictures,
the opening and Replay, before/after sliders, dialogs, Resume, contact actions, desktop and
phone. On `/`, check that the source has no `/cases/` link. Do not publish to AWS unless requested.
