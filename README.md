# Deep UI

**Super Lightweight. RTL-First. Framework-Free.**

Small, opt-in CSS primitives and vanilla JavaScript interactions. Use the host font, keep native browser behavior and load only what you need. Version **0.1.0** is an initial standalone release prepared for review; it has not been published to npm or a public repository.

## Start with CSS

Copy the committed `dist` directory into your project. No build tool, framework, font download or runtime dependency is required. Preserve LICENSE, THIRD_PARTY_NOTICES and corresponding sources when redistributing the assets.

```html
<link rel="stylesheet" href="./dist/css/core.min.css">
<link rel="stylesheet" href="./dist/css/buttons.min.css">

<section class="du-scope" dir="rtl" lang="fa">
  <div class="du-container du-stack">
    <h1 class="du-heading">ساده، سبک، در هر دو جهت.</h1>
    <p class="du-text">فونت و جهت نوشتار از پروژهٔ شما پیروی می‌کنند.</p>
    <a class="du-button" href="#details">اطلاعات بیشتر</a>
    <p id="details" class="du-text">محتوای نمونه</p>
  </div>
</section>
```

Core contains tokens, a scoped reset, typography, container, responsive grid and vertical stack. It does not include buttons or interactive components. No global body/heading/form reset or mandatory typeface is installed.

## Optional interactions

Load the relevant CSS plus one ES module. Initialize after markup exists. There is no automatic startup.

```js
import { initDropdowns } from './dist/js/dropdown.min.js';
const dropdowns = initDropdowns(document);
// Before replacing this root: dropdowns.destroy();
```

Use `dist/js/deep-ui.min.js` for the optional combined ES module when several behaviors are needed. For a classic script without module imports:

```html
<script src="./dist/js/deep-ui.global.min.js" defer></script>
<script src="./app.js" defer></script>
```

```js
// app.js: the global script also requires explicit initialization.
const destroy = DeepUI.initDisclosures(document);
```

Serve module examples over HTTP(S), not `file://`. A dropdown panel must be a sibling of its controlling button inside a common wrapper. This is website navigation, not an ARIA application menu. See [the API](docs/API.md) for complete markup, cleanup, fallback and direction rules.

## Package / source installation

For a local checkout with a host bundler:

```sh
npm install ./path/to/deep-ui
```

```js
import 'deep-ui/core.css';
import 'deep-ui/buttons.css';
import { initDropdowns } from 'deep-ui/dropdown.js';
```

The package exports compiled ES modules, component CSS, `dist/*` and `src/*`. `foundation.css` aliases core; `products.css` aliases generic card CSS. Minified paths are also available, for example `deep-ui/dist/css/core.min.css`. CSS imports require a host bundler; direct browser usage uses `<link>`.

After an approved public repository exists, clone that repository or download its release ZIP and use the same local instructions. No specific remote URL or registry installation is asserted here. `deep-ui` is a provisional npm name; availability must be checked before publication. `private: true` intentionally blocks accidental `npm publish` while local install and `npm pack` remain usable.

## Components that exist

| Component | CSS after core | JavaScript |
|---|---|---|
| Tokens, typography, container/grid/stack | Included in core | None |
| Buttons | `buttons.min.css` | None |
| Navigation primitives | `navigation.min.css` | None |
| Disclosure | Style button/panel as needed | `disclosure.min.js` |
| Dropdown | `navigation.min.css`, optional buttons | `dropdown.min.js` |
| Native dialog drawer | `drawer.min.css`, optional buttons | `drawer.min.js` |
| Generic catalog card/grid, badge, price | `cards.min.css` | None |
| Sections, media, feature/category/editorial layouts | `sections.min.css` | None |
| Native horizontal list | `product-carousel.min.css` | None |
| Manual scroll slider | `scroll-slider.min.css` | `scroll-slider.min.js` |

Namespaced catalog styles are presentation only: no pricing, stock, purchasing, platform adapters or backend integration. There is no icon set, form-control suite, framework adapter, autoplay, nested mega-menu system or speculative component. No empty utilities/icons scaffolding is shipped.

## Tokens and direction

```css
.my-ui.du-scope {
  --du-color-primary: #245f56;
  --du-font-sans: system-ui, sans-serif; /* Optional; default inherits host font */
  --du-container: 72rem;
  --du-gutter: 1.25rem;
}
```

Use `dir="rtl"` or `dir="ltr"` on a scope and supply the correct `lang`. Logical spacing follows inline/block direction; content and numbers are not mirrored. Use `<bdi>` for unknown-direction identifiers. CSS is opt-in through `du-` classes and `data-du-` attributes. Core font customization accepts `--du-font-sans`; existing `--du-font-family` overrides also work. Dark mode is a consumer token override shown on the documentation site, not an implicit library theme.

## Measured production sizes

The compact table below measures minified files, including their license banners. [The complete performance table](dist/PERFORMANCE.md) reports readable raw, minified, gzip and Brotli bytes for every component. Gzip uses Node defaults (level 6); Brotli uses quality 11. These compression settings are measurements, not a guarantee of server transfer size.

| Asset | Raw | Gzip |
|---|---:|---:|
| Core CSS | 1,759 | 731 |
| Buttons CSS | 896 | 449 |
| Navigation CSS | 500 | 316 |
| Drawer CSS | 579 | 375 |
| Cards CSS | 2,374 | 954 |
| Sections CSS | 2,808 | 935 |
| Native horizontal list CSS | 651 | 379 |
| Scroll slider CSS | 1,053 | 510 |
| Disclosure ES module | 872 | 489 |
| Dropdown ES module | 2,415 | 930 |
| Drawer ES module | 1,450 | 708 |
| Scroll slider ES module | 1,816 | 915 |
| Optional combined ES module | 5,863 | 2,106 |
| Optional combined global script | 6,322 | 2,330 |

Core is below the 5 KB gzip target. **The optional combined JavaScript bundle exceeds the 2 KB target**; this is recorded rather than hidden. There is no required shared JavaScript runtime: CSS-only use loads zero JS. Dropdown bundles its disclosure helper; multiple individual bundles may duplicate that small helper. Prefer the combined ES module when appropriate. Explicit component selection is supported; automatic CSS tree-shaking, transfer timing and Core Web Vitals improvements are not claimed.

## Documentation and development

Requires Node 22+ for development; the runtime does not require Node. Development/build commands apply to a full source checkout or the release ZIP, not the smaller runtime package tarball.

```sh
# Fresh standalone checkout only: install the locked development tools.
npm ci --no-audit --no-fund
npm run build
npm run build:docs
npm run check
npm test
npm run serve
```

The local server prints its loopback URL. `_site/` is the compiled static documentation site. It includes 11 real component previews, copyable markup, optional JavaScript examples, a preview direction switch, consumer dark tokens and a standalone Persian example. With JavaScript disabled, documentation navigation/content and interaction fallbacks remain reachable. The site and examples work under `/deep-ui/` through relative asset paths.

`esbuild` is a development-only minifier/bundler; `jsdom` is a development-only DOM test tool. There are zero runtime dependencies. Neither tool is required to use `dist` or uploaded into the static site. Build inputs are explicit; no parent project files are imported.

For a repeatable independent release audit, run `npm run audit:package`. It copies only allowlisted sources to an OS temporary directory outside the enclosing workspace, installs missing locked development dependencies there, builds/docs/checks/tests once, packs and installs a clean consumer, verifies all exports and five component-isolation builds, then removes only its marker-owned temporary directory. Internal logs stay under ignored `artifacts/audit` and never enter a release.

```sh
npm run release  # Validate, test, build docs, produce artifacts/deep-ui-0.1.0.zip
npm pack         # Optional local package tarball; does not publish
```

## Accessibility and compatibility

Semantic HTML, native buttons/links, visible focus and logical properties are the baseline. Modal focus/inertness/Escape rely on native `dialog.showModal`; retain an anchor fallback where unavailable. Disclosures/dropdowns must be initialized once per root and destroyed before reinitialization. The slider guards repeated initialization. All document IDs must be unique.

Target current Chrome/Edge, Firefox and Safari. Syntax outputs target Chrome 109 / Firefox 115 / Safari 16.4, with no legacy polyfills. This is **not a certified browser matrix**. Reduced motion is respected. DOM tests do not prove actual focus containment, screen-reader support, contrast or visual fidelity. Check RTL/LTR, keyboard, zoom, forced colors and real browser behavior in your host application. See [validation](docs/VALIDATION.md).

## License and publication status

[GPL-2.0-or-later](LICENSE), preserving the existing source designation. No MIT relicensing or ownership transfer is assumed. Read [provenance and review requirements](docs/PROVENANCE.md) and [third-party notices](THIRD_PARTY_NOTICES). Review of contributor rights remains necessary before public distribution.

Nothing is pushed or published automatically by local commands. The GitHub Pages workflow is opt-in and remains gated until repository approval. Follow [manual publishing instructions](docs/PUBLISHING.md) and the [release checklist](docs/RELEASE-CHECKLIST.md); create a repository containing **only this standalone directory**, without any enclosing project or history. The [public-release audit](docs/PUBLIC-RELEASE-AUDIT.md) records executed checks and remaining blockers; [GitHub release material](docs/GITHUB-RELEASE.md) supplies a description, topics and draft release notes.
