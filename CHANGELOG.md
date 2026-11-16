# Changelog

## 0.1.0 — Initial standalone release

Release-candidate audit: retained all runtime APIs and CSS/JS bytes; added raw/minified/gzip/Brotli reports, a physical out-of-tree build and installed-tarball export/isolation audit, stricter file/symlink/site-manifest protections, third-party notices on the static site, and public-release checklist/GitHub draft material. No external publication occurred.

- Extracted only independent CSS and vanilla JavaScript into a self-contained source/build/documentation project.
- Preserved `du-` classes, data attributes and existing controller exports. Source component paths now live under `src/css/components` and `src/js/components`.
- Made the host font the default; no fonts or external assets are included. `--du-font-sans` is optional, with existing `--du-font-family` overrides retained.
- Added explicit minified/unminified component CSS and ES modules, plus an optional combined/global script. Nothing auto-initializes.
- Separated drawer CSS from navigation CSS so consumers can load only required styles. `foundation.css` and `products.css` export aliases retain familiar entry names; load `drawer.css` explicitly for dialogs.
- Added static English documentation, working RTL/Persian examples, direction/dark previews, copy controls, component/API guidance, size reporting, DOM tests and gated Pages deployment.
- Preserved GPL-2.0-or-later. MIT remains unapproved pending contributor/ownership review.
- No public Git repository or npm release has been created. Browser rendering and remote Pages deployment remain unverified.
