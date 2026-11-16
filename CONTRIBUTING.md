# Contributing

Keep changes small, independent of any host framework and justified by an actual use case. Public classes use `du-`, custom properties `--du-`, events `du:` and enhancement data attributes `data-du-`. Do not add global resets, mandatory fonts, remote assets, business logic or runtime dependencies.

Use logical inline/block properties, natural DOM order, native elements, visible focus and reduced-motion handling. Horizontal scrolling may use physical x/y APIs where browser APIs require them; compute direction explicitly rather than mirroring content. Keep fallback content usable without JavaScript.

Edit `src`, not generated `dist`. Sources and generated assets are committed so consumers can use the library without a build tool. Run `npm run build`, `npm run build:docs`, `npm run check` and focused affected tests. Use `npm test` before release. Do not reinstall unchanged dependencies or repeatedly run unrelated checks.

Add a working preview and document API/markup, accessibility, direction, cleanup and size implications for changed components. Do not invent components to fill out a catalog. If a public selector/token changes, describe the compatibility impact in CHANGELOG.

Do not submit private data, local site addresses, credentials, client assets, vendor theme code or code without provenance. Confirm the right to contribute under the existing GPL-2.0-or-later designation; do not introduce a different license without explicit review. Keep required third-party notices intact.

No remote publishing occurs as part of development. Repository approval, contributor rights, package-name availability and actual browser checks must be reviewed before public release. See `docs/PUBLISHING.md`.
