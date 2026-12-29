# Instructions for Claude Code

Read @README.md before editing the landing pages, especially **Landing page contract**.
Read **Structure** in the README first: case studies and the resume exist once and are
shared by every landing page. Also follow @AGENTS.md and the Workboard styling notes in
@site/cases/README.md when working on case studies.

`/` and `/workboard/` share one visual design and one final image folder,
`site/images/`. Preserve their documented differences: public project cards
that open a contact modal, linked Workboard cards, distinct closing
headings, and the public/private indexing metadata. Contact buttons and the links
inside Design + AI were explicitly restored; do not remove them during synchronization.

Always reuse existing tokens and components when possible. Check the TOKENS block
and the shared components in `site/site.css` before adding a new value, class or
pattern; only create something new when nothing existing fits.
