# Provenance and license review

## Decision for this review release

**GPL-2.0-or-later is retained.** The pre-existing independent CSS/JavaScript source package explicitly used that designation. The GPL v2 license text is included in LICENSE; “or later” follows the package designation. An unrelated downstream written-offer addendum is not part of this standalone distribution.

The extraction review found no imports of platform libraries, third-party theme implementations, client templates, fonts, vendor icons, external services or media in these independent sources. Only the framework-neutral CSS and four vanilla JavaScript components were selected. Their selectors and behaviors were retained, aside from a host-font default and a standalone-specific source comment. No enclosing application history or assets are included.

The reviewed Git history begins with a checkpoint of existing work rather than a complete author-by-author creation record. **That is evidence of the recorded license, not proof of complete copyright ownership.** All inherited CSS/JavaScript needs contributor/rights-holder confirmation before public publication. This task does not certify legal clearance or silently relicense the source.

MIT would fit low-friction reuse of wholly original code if the owner confirms the necessary rights and obtains any required contributor permissions. It is a recommendation conditional on that review, not the selected license. Do not change metadata to MIT merely because this is a new standalone directory.

The public-release audit retains that decision. Available history and package metadata do not establish authority to relicense every inherited contribution. The [GNU GPL FAQ](https://www.gnu.org/licenses/gpl-faq.en.html) discusses copyright holders offering code under multiple licenses; it does not establish ownership of this project. GPL retention is not a claim of legal clearance. Contributor/rights-holder confirmation remains a publication blocker.

## Newly authored material

The standalone build/check/release/server scripts, source export entry, tests, documentation, workflow and geometric SVG sample were authored for this extraction. They are distributed under the same recorded project designation for a consistent review package. No third-party images, font files, logos or account identity are included.

## Development tools and notices

- esbuild 0.28.2 — MIT. Development-only minification/bundling. Its notice is preserved conservatively for any generated helper boilerplate.
- jsdom 26.1.0 — MIT. Development-only DOM simulation. Its notice is also preserved; its implementation and dependencies are not copied into runtime assets.
- Transitive development packages and their license metadata remain in the locked npm dependency graph. Their installed packages carry their own notices. `node_modules` is excluded from the ZIP, package tarball and static site.
- No runtime or peer dependency is declared. No font license is needed because no fonts are distributed.

See THIRD_PARTY_NOTICES for the two direct tools' full notices. Package exports, local paths, static-site contents and an explicit source/archive allowlist are checked before delivery. No secret scanner can establish complete absence of sensitive material; manual owner review remains part of publication approval.

## Required before public publication

1. Confirm rights/provenance for the inherited independent CSS/JS and the chosen license.
2. Review only this standalone directory/archive; exclude all enclosing files and history.
3. Review the source/notice content and dependency lockfile, and run the documented validation.
4. Complete real browser RTL/LTR, keyboard, reduced-motion, no-JS and assistive-technology checks.
5. Choose an approved public repository URL and, separately, an available package name. Do not assume `deep-ui` is available on a registry.
