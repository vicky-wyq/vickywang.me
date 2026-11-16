# Workboard styling

## Files

- `tokens.css`: shared foundations and semantic roles. This is the first stylesheet on migrated pages.
- `landing.css`: landing columns, project cards, prototype frames, contact card and responsive behavior.
- `case-study.css`: editorial components and the new case-study treatment. Inventory is the first migrated page.
- `case-study-legacy.css`: frozen Workroom baseline for the other five copied studies. Remove when all studies are migrated; do not extend it.
- `style.css`: compatibility import for older links. New pages load the explicit files above.
- `case-study.js`: image gallery, keyboard controls and section navigation.

## Changing the design

Edit shared roles in `tokens.css` first: `--ink`, `--muted`, `--bg`, `--media-supply`, `--media-demand`, `--media-both`, `--surface-ai`, `--surface-contact`, and `--color-supply/demand/both`.

The compact type scale uses `--text-*`. Editorial `--font-size-*` names are compatibility aliases or dedicated long-form sizes; case prose intentionally uses a larger size than landing descriptions.

Use `--gap-projects`, `--gap-layout` and `--inset-card` for landing spacing. Case layouts use the shared `--space-*` scale and `--reading-width`. Keep image aspect ratios, crop dimensions and breakpoint conditions in the component stylesheet: they are geometry, not theme tokens.

Do not append competing overrides to the end of a file. Edit the relevant component and its responsive rules. Keep the three landing lanes independent at desktop widths; mobile flattens the wrappers with `display: contents` to preserve priority order.

## First case: Inventory

Review `/workboard/bq_b2b_inventory_management/` before migrating the remaining studies. Its original case-study text and media remain intact, with shared typography, supply colors, rounded media surfaces and audience chip.

For each later migration, replace the legacy stylesheet link with `../tokens.css` followed by `../case-study.css`. Check its `data-side` theme, media galleries, diagrams, tables, page anchors, mobile layout and back links. Do not include `landing.css` on case pages.

The source templates live here; generated previews live in `html/workboard/`. The existing repository EJS build also handles these pages.
