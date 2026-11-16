# Public release audit — Deep UI v0.1.0 candidate

2026-11-16. **Ready for human review, not unconditionally cleared for publication.** No remote repository, push, deployment or npm publication was created. Existing library source/classes/exports and all 28 compiled runtime CSS/JS files remain byte-identical to the pre-audit candidate.

## Findings and focused corrections

| Finding | Correction |
|---|---|
| No Brotli or clearly paired readable/minified size reporting. | Added raw/minified/gzip/Brotli measurements for every component and both complete JS formats, with exact settings and a generated table. |
| Earlier import checks mostly checked files and a few entry points; a parent workspace could mask dependencies. | Added a physical out-of-tree build, clean tarball consumer, all concrete/wildcard exports, native imports and five isolation builds. |
| Root files/site manifests lacked uniform symlink, unsafe/duplicate-entry and internal-artifact protections. | Shared release selection validates these paths, stale site contents and secret patterns; rejection tests cover internal files, outside-root paths and a symlinked root. |
| Scrollable code/tables lacked explicit keyboard focus. | Added focusable code blocks and named table regions, retaining visible focus and native scrolling. Final docs DOM cases passed; rendered behavior is unverified. |
| Static documentation omitted direct-tool notices. | Included THIRD_PARTY_NOTICES in the site and linked it from licensing notes. |
| Repository/release approval material was incomplete. | Added this report, RELEASE-CHECKLIST and GITHUB-RELEASE description/topics/draft notes. No account identity or remote URL was fabricated. |

No speculative library refactor, component, animation, runtime dependency, font or API change. Existing development tools remain justified: esbuild for minification/bundling and jsdom for DOM simulation. The deterministic ZIP writer was retained; its output is independently checked.

## Executed validation

- **PASS:** fresh source copy outside the enclosing project; locked dependency install, independent build/docs/check and 16 focused tests. Parent directories were not module ancestors. Only marker-owned temporary directories were removed.
- **PASS:** clean local tarball installation; one installed package, **62 export paths / 20 native module imports**. Legacy aliases and actual dist/source wildcard paths resolve. Zero runtime/peer dependencies.
- **PASS:** **five isolation builds**: all four individual JS modules and a CSS entry. Unrelated behavior is absent; dropdown retains its required disclosure helper.
- **PASS:** **21 syntax-checked source/tool/test/example JS files** in the independent copy, plus compiled parsing/imports. Two directly affected docs DOM cases were rechecked after the keyboard-scroll markup correction.
- **PASS:** actual classes/initializers, IDs/ARIA, generated freshness, notices and static `/deep-ui/` resolution. No fake preview or required external request was found in the selected library.
- **PASS:** inventory and credential/path/file-type safeguards. No enclosing application, media, database, backup, credential, installed dependency or Git metadata is selected. Pattern checks cannot guarantee absence of every sensitive string; owner review remains necessary.
- **SKIPPED:** fresh HTTP/browser validation. Loopback connections returned EADDRNOTAVAIL and the expected port was already bound; browser discovery returned no backends. Earlier preparation HTTP results are not presented as a fresh pass.
- **SKIPPED:** real native dialog/inertness/focus, assistive technology, device rendering, touch/zoom/no-JS checks, minimum-version certification and remote workflow/deployment. DOM simulations do not substitute for them.

Internal logs/probes remain under ignored `artifacts/audit`. No host-application or transaction suite was run.

## Sizes and targets

| Output | Readable raw | Minified | Gzip | Brotli |
|---|---:|---:|---:|---:|
| Core CSS | 2,154 | 1,759 | 731 | 614 |
| Optional complete ES module | 10,567 | 5,863 | 2,106 | 1,860 |
| Optional complete global script | 12,150 | 6,322 | 2,330 | 2,068 |

Bytes include banners. Gzip: Node defaults/level 6. Brotli: quality 11. All individual components are measured in [dist/PERFORMANCE.md](../dist/PERFORMANCE.md); unminified compression is also in `dist/sizes.json`. Core is below 5 KB gzip. Combined optional JS slightly exceeds 2 KB gzip; behavior was not removed to meet it. CSS-only use has no mandatory JS runtime. No load-time/Core Web Vitals claim.

## License and history

**GPL-2.0-or-later remains selected.** LICENSE retains GPL v2 text; package metadata retains “or later.” Tool MIT notices are verbatim, conservatively covering generated helper boilerplate. No font, third-party image or vendor application source was introduced.

Inherited code lacks complete author-by-author provenance. Available records do **not** establish authority to relicense every contribution to MIT or warrant legal clearance. Required owner/contributor review is detailed in PROVENANCE and remains a publication blocker.

At the original audit there was no standalone Git history to scan. Subsequent launch preparation creates fresh local-only `main` history from allowlisted standalone files, with no remote or enclosing history. Git metadata enters neither artifact. Review the configured commit-author identity as well as source rights before publication; never push an enclosing repository.

## Changed files

- `scripts/{build,check,docs,files,release}.mjs`; new `scripts/{measure,audit-package,probe-installed}.mjs`.
- `tests/docs.test.mjs`; new `tests/release-hygiene.test.mjs`.
- `package.json`, README, CHANGELOG, `docs/index.html`, `docs/{PROVENANCE,PUBLISHING,VALIDATION}.md`.
- New `docs/{PUBLIC-RELEASE-AUDIT,RELEASE-CHECKLIST,GITHUB-RELEASE}.md`.
- Generated `dist/sizes.json`, new `dist/PERFORMANCE.md`, and site HTML/manifest/notices. **Library src and runtime CSS/JS bytes are unchanged.**
- Regenerated complete ZIP and local tarball. Runtime tarball excludes developer scripts/tests/workflow/site sources and installed dependencies. Full ZIP includes the independent source/build/docs project and compiled site.

## Remaining gates

Resolve inherited ownership rights; review source/archives; perform real browser/accessibility checks; choose approved repository and registry metadata; review hosted workflow settings before deployment. `private: true` still blocks accidental npm publication. Pages remains opt-in. See RELEASE-CHECKLIST, GITHUB-RELEASE and PUBLISHING for manual steps.
