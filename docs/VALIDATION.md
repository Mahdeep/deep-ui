# Validation — v0.1.0 release candidate

Updated 2026-11-16. See PUBLIC-RELEASE-AUDIT for findings and RELEASE-CHECKLIST for remaining human gates. No remote publication occurred.

| Result | Check |
|---|---|
| PASS | Independent source copy physically outside the enclosing workspace: fresh locked development install, build, static docs, artifact/export/privacy checks and 16 focused DOM/hygiene tests. Temporary files were removed only after resolved-path and ownership-marker checks. |
| PASS | Clean consumer installation of a local npm tarball: one installed package, 62 concrete/wildcard export paths and 20 native ES-module imports. No runtime/peer dependencies. |
| PASS | Five isolation builds: four individual JavaScript entries and a button stylesheet import; unrelated components/full-library entries were absent. |
| PASS | Node syntax checks on 21 source/tool/test/example JS files in the independent copy; compiled JS also parsed/imported by artifact checks. |
| PASS | All 28 compiled CSS/JS files retain prior bytes. Readable raw, minified, gzip and Brotli measurements agree with current output. |
| PASS | Eleven real previews, actual initializer exports/classes, unique IDs, valid ARIA references and local paths under `/deep-ui/`. Final code/table keyboard-focus markup was checked with two focused docs tests after its small correction. |
| PASS | File/symlink/secret-pattern/site-manifest protections and focused rejection tests. GPL designation/text structure and verbatim esbuild/jsdom notices verified. Both license files accompany the static site. |
| SKIPPED | Fresh loopback HTTP: connection failed with EADDRNOTAVAIL; expected preview port was already bound. Static subpath/file validation passed, but this audit claims no fresh successful HTTP request. |
| SKIPPED | Browser rendering/screenshots, device RTL/LTR geometry, native modal focus/inertness/Escape, touch, assistive technology, zoom/forced colors and actual no-JS behavior: browser discovery returned no backends. |
| SKIPPED | Remote GitHub Actions/Pages, registry-name availability and npm publication: intentionally not executed. |
| SKIPPED | At this audit there was no standalone history. Later launch preparation reviews fresh local-only history separately; enclosing history remains excluded and is not rewritten. |

Drawer DOM tests use doubles for `showModal`/`close`; they verify controllers, not the browser’s modal algorithm. Native Enter/Space and keyboard scrolling require real-browser review. Accessibility certification and page-speed/Core Web Vitals improvements are not claimed.

## Reproduce from a full source checkout

```sh
npm ci --no-audit --no-fund  # Only for a fresh checkout / missing dependencies
npm run build
npm run build:docs
npm run check
npm test
npm run audit:package
```

The independent audit installs dependencies only because its temporary copy has none. Do not repeat it after unrelated minor edits. Internal results/logs remain under ignored `artifacts/audit`, outside public archives.

`dist/PERFORMANCE.md` and `dist/sizes.json` contain all measurements. Core CSS: 2,154 bytes readable / 1,759 minified / 731 gzip / 614 Brotli. Complete optional ES module: 10,567 / 5,863 / 2,106 / 1,860 respectively. Gzip uses Node defaults (level 6); Brotli uses quality 11. Compression measures individual files including banners; actual host transfers may differ. The optional JS gzip target is slightly exceeded without removing behavior.

## Before publication

Confirm inherited contributor/rights-holder provenance, complete real-browser review and approve the standalone repository/metadata. GPL-2.0-or-later is retained; MIT authority/legal clearance is not established. Keep `private: true` and Pages deployment opt-in disabled until separately approved.
