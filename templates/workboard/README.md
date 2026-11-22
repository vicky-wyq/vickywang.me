# Workboard styling

For `/` versus `/workboard/`, read the repository [Landing page contract](../../README.md#landing-page-contract--read-before-editing) first. Keep the common design synchronized while preserving its documented differences.

## Files

Shared styles and scripts live in `templates/css/` and `templates/js/`; see the
table in the repository README.

- `css/tokens.css`: shared foundations and semantic roles. First stylesheet on migrated pages.
- `css/landing.css`: landing columns, project cards, prototype frames, contact card and responsive behavior.
- `css/case-study.css`: editorial components and the new case-study treatment. Inventory is the first migrated page.
- `js/case-study.js`: image gallery, keyboard controls and section navigation.
- `workboard/case-study-legacy.css`: frozen Workroom baseline for the other five copied studies. Remove when all studies are migrated; do not extend it.

## Changing the design

Edit shared roles in `tokens.css` first: `--ink`, `--muted`, `--bg`, `--media-supply`, `--media-demand`, `--media-both`, `--surface-ai`, `--surface-contact`, and `--color-supply/demand/both`.

The compact type scale uses `--text-*`. Editorial `--font-size-*` names are compatibility aliases or dedicated long-form sizes; case prose intentionally uses a larger size than landing descriptions.

Use `--gap-projects`, `--gap-layout` and `--inset-card` for landing spacing. Case layouts use the shared `--space-*` scale and `--reading-width`. Keep image aspect ratios, crop dimensions and breakpoint conditions in the component stylesheet: they are geometry, not theme tokens.

Do not append competing overrides to the end of a file. Edit the relevant component and its responsive rules. Keep the three landing lanes independent at desktop widths; mobile flattens the wrappers with `display: contents` to preserve priority order.

## First case: Inventory

Review `/workboard/bq_b2b_inventory_management/` before migrating the remaining studies. Its original case-study text and media remain intact, with shared typography, supply colors, rounded media surfaces and audience chip.

For each later migration, replace the legacy stylesheet link with `/css/tokens.css` followed by `/css/case-study.css`. Check its `data-side` theme, media galleries, diagrams, tables, page anchors, mobile layout and back links. Do not include `landing.css` on case pages.

The source templates live here; generated previews live in `html/workboard/`. `npm run build` copies them into html/.

## Shared landing images

Both `/` and `/workboard/` use `/images/landing/`, sourced from `templates/images/landing/`.
Edit final card images there once; do not create copies in `templates/landing/images/` or `templates/workboard/images/`.
The old Workboard `images/` directory has been removed; do not recreate it. Keep only currently used exports in the shared folder.
The shared Checkout images come from the approved public landing; Provider app comes from the approved Workboard image.
Image URLs use content hashes for cache refreshes when assets change.
