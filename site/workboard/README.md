# Workboard styling

For `/` versus `/workboard/`, read the repository [Landing page contract](../../README.md#landing-page-contract--read-before-editing) first. Keep the common design synchronized while preserving its documented differences.

## Files

All styles are in `site/site.css`: tokens first, then controls, landing and case study.
See the repository README. `js/case-study.js` handles the image gallery, keyboard controls
and section navigation.

## Changing the design

Edit the COLOR block in TOKENS at the top of `site.css` first. See **Color rules** in the
repository README.

Do not append competing overrides to the end of the file. Edit the relevant component and
its responsive rules. Landing card positions live only in the PAGE LAYOUT block of LANDING PAGES; do not
add grid-row, grid-column or order to individual cards elsewhere.

## New case studies

Start from an existing case study (Checkout or VRBO). Load only `/site.css`, give
`<body>` the classes `case-study` and a `data-side` (`supply`, `demand` or `both`), and use
the shared components. Vertical spacing comes from the spacing system in the case-study
section; do not add margin classes. These pages are served and published as-is; there is
no build step.

## Shared landing images

Both `/` and `/workboard/` use `/images/landing/`, sourced from `site/images/landing/`.
Edit final card images there once; do not create copies in `site/landing/images/` or `site/workboard/images/`.
The old Workboard `images/` directory has been removed; do not recreate it. Keep only currently used exports in the shared folder.
The shared Checkout images come from the approved public landing; Provider app comes from the approved Workboard image.
Image URLs use content hashes for cache refreshes when assets change.
