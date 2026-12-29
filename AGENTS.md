# Project instructions

Before editing either landing page, read the **Landing page contract** in
[README.md](README.md). It is the source of truth for `/` versus `/workboard/`.

- Keep common visuals/content synchronized; preserve the intentional interaction,
  closing-heading, and indexing differences.
- Public project cards lift and open the project contact modal; comparison cards swap images on hover.
  Workboard retains its case-study links and hover. Preserve the contact and AI-modal links.
- All final card images belong directly in `site/images/`, shared by both pages.
- `site/` is the site (plain HTML, no build). Preserve unrelated user edits.
- Case studies live once in `site/cases/` and the resume once in `site/resume/`. Never copy
  them into a landing folder; see **Structure** in README.md.
- See `site/cases/README.md` for case-study styling rules.
- Colors: only use tokens from the COLOR block at the top of `site/site.css`; no hex
  values in rules and no new grays. See **Color rules** in README.md.
