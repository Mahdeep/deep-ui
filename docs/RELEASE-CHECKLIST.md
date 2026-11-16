# Public release checklist — v0.1.0 candidate

This is a review checklist, not evidence of external publication.

## Final preparation status

Version remains 0.1.0. Final preparation preserves the previously verified 62 export paths, independent package/build evidence and runtime assets; unchanged interaction/independence suites are not repeated. The current browser discovery returned no usable backends, so the visual checks below are **SKIPPED**, not passed. No screenshots or visual-polish approval are asserted. Ownership approval also remains open; retain GPL-2.0-or-later and `private: true`.

Final artifact hashes and selected files are in `artifacts/release.json` and the local npm pack result. These are local review outputs, not public download URLs. The complete compiled documentation is `_site/`; only that directory is uploaded by the gated Pages workflow.

## Completed local checks

- [x] Preserve existing classes, controller APIs and runtime CSS/JS bytes.
- [x] Zero runtime/peer dependencies; no mandatory fonts or CDN requests.
- [x] Build/check/docs/test in a fresh temporary directory physically outside the enclosing workspace.
- [x] Install a local npm tarball in a clean consumer; resolve every concrete/wildcard export and individual module/CSS entry.
- [x] Verify four individual JS bundles and a CSS import do not pull unrelated components.
- [x] Record readable raw, minified, gzip and Brotli sizes, including license banners.
- [x] Review real component markup/initializers, IDs, ARIA references and `/deep-ui/` asset paths.
- [x] Reject internal file types/names, secret patterns, symlinks and unsafe/stale site manifests from release selection.
- [x] Preserve GPL-2.0-or-later and direct development-tool notices; expose notices on the static site.
- [x] Prepare README, CONTRIBUTING, CHANGELOG, repository description/topics and draft release notes.
- [x] Keep local artifacts/dependencies and any enclosing Git history out of archives.
- [x] Do not push, deploy, publish to npm or rewrite history.
- [x] Prepare fresh local-only `main` history containing only allowlisted standalone files; no remote or enclosing history. Review configured commit-author identity before publication.

## Human approval gates — still open

- [ ] Confirm all inherited contributor rights and the selected license; do not assume MIT relicensing is authorized.
- [ ] Review the final source ZIP and hashes; approve public disclosure of only this standalone project.
- [ ] Complete real browser desktop/mobile RTL/LTR, keyboard, reduced-motion/no-JS, dialog/inertness/focus-return and screen-reader checks.
- [ ] Review host contrast, zoom/reflow and forced-color behavior. DOM simulations do not certify these.
- [ ] Approve public use of the prepared local standalone repository and its commit-author identity; never push an enclosing repository/history.
- [ ] Choose the public repository URL and configure it in docs. Confirm any future registry name separately.
- [ ] Review GitHub Actions permissions, environment and Pages settings before enabling the opt-in deployment variable.
- [ ] Explicitly approve publication/source licensing and complete browser acceptance before setting `DEEP_UI_PUBLICATION_APPROVED=true` and `DEEP_UI_BROWSER_ACCEPTED=true`. Both remain unapproved; `DEEP_UI_PAGES_ENABLED` alone cannot deploy.
- [ ] Approve and run the first remote workflow/deployment; it was not executed locally.
- [ ] If npm publication is separately approved, review metadata/name/access and only then remove `private: true`.

## Reproduce

For this final, documentation-only preparation, run build, documentation generation, artifact checks and packaging. The previously successful independent build/installation and interaction suites remain valid because their code and exports are unchanged. Run the complete commands below only when relevant code changes or a new release milestone requires them.

From a full standalone checkout with development dependencies installed:

```sh
npm run build
npm run build:docs
npm run check
npm test
npm run audit:package
npm run release
npm pack --pack-destination artifacts
```

The independent audit installs dependencies only in its new temporary source/consumer projects. Do not repeat unchanged suites for small documentation edits. See PUBLIC-RELEASE-AUDIT for exact results and limitations; PUBLISHING contains manual repository instructions.

## Manual browser checklist — still unexecuted

Use a real browser and serve the compiled site over HTTP(S), not `file://`. To preview the repository path in PowerShell:

```powershell
$env:BASE_PATH = '/deep-ui/'
npm run serve
```

Open the printed URL. If the default port is occupied, choose an available `PORT` before starting your own preview; do not terminate an unrelated service.

- [ ] At **1440px**, inspect header/sidebar, landing page, all eleven real previews, code blocks/tables, focus indicators and the complete page. No unintended document-level horizontal overflow.
- [ ] At **390px**, open/close contents, follow internal links and scroll long code/tables/carousels locally. Controls and copy buttons remain reachable without obscuring content.
- [ ] Switch previews **LTR → RTL → LTR** and light/dark. Check Persian text, mixed identifiers, spacing and direction-aware slider controls; English documentation retains its reading direction.
- [ ] Use Tab, Shift+Tab, Enter and Space. Test disclosure toggle; dropdown ArrowDown, Escape, outside-click/focus dismissal; drawer close button, Escape, native focus containment/background inertness and return to its opener.
- [ ] Operate slider arrows/dots and native horizontal lists. Check endpoints, status updates, keyboard reachability and reduced-motion preference without autoplay.
- [ ] Copy code after a user click; test clipboard denial/unavailability and its selection/status fallback. No console errors or missing files.
- [ ] Disable JavaScript: documentation contents, visible panels and drawer fallback remain useful. No mandatory font download, remote CDN or other unexpected network request.
- [ ] Review contrast, 200% zoom/reflow, forced colors and screen-reader names/status in both directions before approving publication.
