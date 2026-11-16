# GitHub repository and release material

Draft only. Use after completing RELEASE-CHECKLIST and receiving owner approval. No remote repository, tag, deployment or registry publication has been created by this audit.

## Repository description

Super Lightweight. RTL-First. Framework-Free. Modular CSS and vanilla JavaScript primitives with zero runtime dependencies.

## Suggested topics

`deep-ui`, `css`, `vanilla-javascript`, `rtl`, `ltr`, `logical-properties`, `ui-components`, `accessibility`, `frontend`, `zero-dependencies`

## Release title

Deep UI v0.1.0 — initial standalone release

## Draft release notes

Deep UI is a small, opt-in CSS and vanilla JavaScript library. Core provides tokens, scoped reset, typography, container, grid and stack. Add buttons, navigation, disclosure, dropdown, native-dialog drawer, generic card/section layouts or native-scroll components only when needed. There is no framework dependency, mandatory font, external CDN or automatic initializer.

- One CSS API for RTL and LTR, with logical layout properties and inherited host typography.
- Compiled readable/minified component CSS and ES modules; optional combined/global JS.
- Static English documentation with real previews, copyable examples, preview direction/theme controls and a Persian example.
- Actual core CSS: 2,154 bytes readable / 1,759 minified / 731 gzip / 614 Brotli. Optional combined ES module: 10,567 / 5,863 / 2,106 / 1,860 bytes respectively. Compression measures each file separately; see `dist/PERFORMANCE.md` for all components.
- Independently built outside the enclosing workspace; installed-tarball exports, component isolation and focused DOM tests verified.

The 2 KB optional-JS gzip target is slightly exceeded; no accessibility behavior was removed to reduce it. No page-speed or accessibility certification is claimed. Browser visual/device/native-modal and assistive-technology checks must be completed before public release approval.

License: GPL-2.0-or-later, with retained third-party notices. No MIT relicensing is asserted; contributor/rights-holder review remains required. The package stays `private: true` until a separately approved registry publication.

Attach the source ZIP and optionally the locally generated npm tarball. Both include readable corresponding sources and license notices. Use the final hashes from `artifacts/release.json` and the local npm pack result when posting assets; do not invent a download URL.

## Repository setup

Use only the standalone directory with fresh history as described in PUBLISHING. Configure the approved repository URL; never hardcode a private account. Enable the Pages opt-in variable only after approval. Do not copy enclosing application history or development artifacts.
