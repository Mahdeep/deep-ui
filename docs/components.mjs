export const components = [
  {
    id: 'layout', name: 'Layout & grid', css: 'core',
    purpose: 'A centered, bounded container, responsive grid and vertical stack. Nothing changes until you add a class.',
    classes: '.du-container, .du-grid, .du-grid--2, .du-grid--3, .du-stack',
    behavior: 'CSS only. Two columns begin at 40rem; the three-column variant reaches three at 64rem. Override --du-grid-gap and --du-stack-gap locally.',
    accessibility: 'Use the appropriate section, list and heading elements. CSS grid does not change DOM reading or keyboard order.',
    direction: 'Logical gutters and inherited direction place the first grid item at inline-start. No separate RTL stylesheet.',
    html: `<div class="du-container"><div class="du-grid du-grid--3">
  <div class="docs-cell">01 · Structure</div>
  <div class="docs-cell">02 · Space</div>
  <div class="docs-cell">03 · Direction</div>
</div></div>`,
  },
  {
    id: 'typography', name: 'Typography', css: 'core',
    purpose: 'Opt-in text styles that inherit your project’s typeface. No font files or network requests.',
    classes: '.du-heading, .du-text, .du-text--muted, .du-text--small',
    behavior: 'CSS only. Set --du-font-sans on your .du-scope, or keep the host font. Existing --du-font-family overrides remain supported.',
    accessibility: 'Choose heading levels for document structure, not appearance. Retain browser text scaling and check contrast after changing colors.',
    direction: 'Text follows its dir attribute. Use bdi to isolate unknown-direction names and identifiers.',
    html: `<div class="du-stack">
  <h3 class="du-heading">Clear type. Quiet rhythm.</h3>
  <p class="du-text" lang="fa" dir="rtl">رابطی ساده، خوانا و هماهنگ با جهت نوشتار شما.</p>
  <p class="du-text du-text--muted">Mixed content: <bdi>UI-024</bdi> · 24 px</p>
</div>`,
  },
  {
    id: 'buttons', name: 'Buttons', css: 'buttons',
    purpose: 'Primary and outlined actions with a 44px minimum block size and visible keyboard focus.',
    classes: '.du-button, .du-button--secondary',
    behavior: 'CSS only. Use a button for actions and an anchor for navigation. Disabled styling applies to native disabled controls.',
    accessibility: 'Provide a meaningful name. An anchor has no native disabled state. Keep native Enter/Space behavior and do not remove the focus outline.',
    direction: 'Inline padding and gaps follow either text direction. Labels are never mirrored.',
    html: `<div class="docs-actions">
  <a class="du-button" href="#installation">Get started</a>
  <a class="du-button du-button--secondary" href="#tokens">View tokens</a>
  <button class="du-button" type="button" disabled>Unavailable</button>
</div>`,
  },
  {
    id: 'disclosure', name: 'Disclosure', css: 'buttons',
    purpose: 'A native button that expands one related panel. Content is visible before enhancement.',
    classes: 'button[data-du-disclosure], [aria-controls], [aria-expanded]',
    behavior: 'Call initDisclosures(root) once. It returns a cleanup function. createDisclosure(button, panel) exposes setOpen(boolean) and destroy(). Opening emits du:disclosure with detail.open.',
    accessibility: 'Use a unique panel ID. Enter/Space are native button activation. This simple disclosure does not intercept Escape or move focus; use Dropdown when that behavior is needed.',
    direction: 'Expansion is direction-neutral and the panel inherits its surrounding writing direction.',
    html: `<div class="du-stack">
  <button class="du-button du-button--secondary" type="button" data-du-disclosure aria-controls="disclosure-panel" aria-expanded="false">What ships in core?</button>
  <div id="disclosure-panel"><p class="du-text">Tokens, a scoped reset, typography, container, grid and stack. Components stay separate.</p></div>
</div>`,
    js: `import { initDisclosures } from './dist/js/disclosure.min.js';
const destroy = initDisclosures(document);
// Call destroy() before initializing this root again.`,
  },
  {
    id: 'navigation', name: 'Navigation primitives', css: 'navigation',
    purpose: 'Neutral list and link primitives for semantic website navigation. No imposed menu layout.',
    classes: '.du-navigation, .du-navigation ul, [data-du-dropdown-panel]',
    behavior: 'CSS only. Hidden panels remain hidden. Consumers own horizontal/vertical layout and active-page styling.',
    accessibility: 'Use nav with an accessible label and ordinary links. These are not ARIA application menus; no menu/menubar roles are added.',
    direction: 'List indentation uses logical properties; natural DOM and Tab order are preserved in RTL.',
    html: `<nav aria-label="Example sections"><ul class="du-navigation">
  <li><a href="#layout">Layout</a></li>
  <li><a href="#buttons">Buttons</a></li>
  <li><a href="#accessibility">Accessibility</a></li>
</ul></nav>`,
  },
  {
    id: 'dropdown', name: 'Dropdown', css: 'buttons + navigation',
    purpose: 'A progressively enhanced navigation disclosure with keyboard and outside-click dismissal.',
    classes: 'button[data-du-dropdown], [data-du-dropdown-panel], optional [data-du-dropdown-hover]',
    behavior: 'initDropdowns(root) returns {close, destroy}. Click toggles; ArrowDown opens and focuses the first link/button; Escape closes and returns focus. Focus exit/outside click dismisses. Optional mouse hover waits 150ms.',
    accessibility: 'Keep the button and panel inside one wrapper. Panel content must be visible in source HTML. Tab stays native. Use flat sibling dropdowns; nested mega-menu orchestration is not part of this API.',
    direction: 'Behavior is direction-neutral: ArrowDown opens in both RTL and LTR. Consumer panel placement should use inset-inline-start/end.',
    html: `<div class="docs-dropdown">
  <button class="du-button du-button--secondary" type="button" data-du-dropdown aria-controls="dropdown-panel" aria-expanded="false">Explore sections</button>
  <nav id="dropdown-panel" class="docs-dropdown-panel" data-du-dropdown-panel aria-label="Dropdown example">
    <ul class="du-navigation"><li><a href="#tokens">Tokens</a></li><li><a href="#layout">Layout</a></li></ul>
  </nav>
</div>`,
    js: `import { initDropdowns } from './dist/js/dropdown.min.js';
const dropdowns = initDropdowns(document);
// dropdowns.close(); dropdowns.destroy();`,
  },
  {
    id: 'drawer', name: 'Drawer / offcanvas', css: 'drawer + buttons',
    purpose: 'A small native dialog controller. The host chooses its side, dimensions and fallback presentation.',
    classes: '.du-drawer, .du-drawer__body, dialog[data-du-drawer], [data-du-drawer-open], [data-du-drawer-close], optional [data-du-autofocus]',
    behavior: 'initDrawers(root) returns a cleanup function. Supported dialogs receive data-du-ready. Opening locks document scrolling; closing restores it and returns focus to the visible opener. One drawer opens at a time within an initializer.',
    accessibility: 'Native showModal supplies modality, background inertness and Escape. Label the dialog, provide a close button and an anchor fallback. Do not hide the fallback until enhancement succeeds. Initialize after the dialog is connected.',
    direction: 'No side is imposed by the library. This preview centers the dialog; use logical insets for start/end offcanvas layouts.',
    html: `<a class="du-button du-button--secondary" href="#drawer-fallback" data-du-drawer-open aria-controls="example-drawer" aria-expanded="false">Open drawer</a>
<dialog class="du-drawer docs-demo-drawer" id="example-drawer" data-du-drawer aria-labelledby="drawer-title">
  <div class="du-drawer__body du-stack">
    <h3 id="drawer-title" class="du-heading">A focused space</h3>
    <p class="du-text">Try Tab and Escape. Native dialog manages modal focus.</p>
    <button class="du-button" type="button" data-du-drawer-close data-du-autofocus>Close drawer</button>
  </div>
</dialog>
<details id="drawer-fallback" class="docs-drawer-fallback"><summary>Drawer content without dialog support</summary><p>The same information remains reachable without JavaScript or showModal.</p></details>`,
    js: `import { initDrawers } from './dist/js/drawer.min.js';
const destroy = initDrawers(document);
// On teardown, destroy() restores scroll and removes listeners.`,
  },
  {
    id: 'cards', name: 'Catalog cards & prices', css: 'cards + buttons',
    purpose: 'Generic CSS presentation for a catalog grid, stable image frame, title, price and badge. No commerce integration or business logic.',
    classes: '.du-product-grid, .du-product-card, .du-product-media, .du-product-body, .du-product-title, .du-price, .du-product-badge',
    behavior: 'CSS only. Grid: one column, two at 30rem, four at 62.5rem. Set --du-product-image-fit: contain for cutouts; --du-product-image-ratio defaults to 1. Override gap, padding, radius, title size and badge tokens locally. Price text inherits the host size.',
    accessibility: 'Use descriptive links and image alt text. Supply intrinsic image dimensions. Prices, currency, stock, sale truth and action behavior belong to your application; sample values below are illustrative.',
    direction: 'Grid flow and badge inset follow direction. Wrap uncertain-direction price strings in bdi. No currency conversion or digit substitution.',
    html: `<ul class="du-product-grid"><li class="du-product-card">
  <div class="du-product-media"><img src="./shape.svg" width="480" height="480" alt="Abstract geometric sample"><span class="du-product-badge">Sample</span></div>
  <div class="du-product-body"><h3 class="du-product-title"><a href="#examples">Example object</a></h3>
    <span class="du-price"><del><bdi>$48</bdi></del><ins><bdi>$36</bdi></ins></span>
    <a class="du-button du-button--secondary" href="#examples">View example</a>
  </div>
</li></ul>`,
  },
  {
    id: 'sections', name: 'Sections & media', css: 'sections',
    purpose: 'Reusable section headings, feature lists, category tiles, split layouts and editorial cards.',
    classes: '.du-section, .du-section-heading, .du-section-link, .du-feature-list, .du-category-grid, .du-category-tile, .du-media, .du-split, .du-editorial-grid, .du-editorial-card, .du-editorial-copy',
    behavior: 'CSS only. Category tiles use square contain frames and two-line title display. Feature lists go from four to two columns; category grids go from six to three at 62.5rem. Split/editorial layouts stack at 40.625rem.',
    accessibility: 'Retain headings, semantic lists, useful alt text and full title text. Category titles are visually limited to two lines without removing their accessible text. Media aspect ratio/fit/radius are customizable tokens.',
    direction: 'Logical spacing, inline-start layout and natural alignment adapt to dir without content duplication.',
    html: `<section><div class="du-section-heading"><h3>Small building blocks</h3><a class="du-section-link" href="#layout">Layout API</a></div>
  <ul class="du-category-grid"><li class="du-category-tile"><a href="#tokens"><span class="du-media"><img src="./shape.svg" width="480" height="480" alt=""></span><strong>Design tokens</strong></a></li><li class="du-category-tile"><a href="#layout"><span class="du-media"><img src="./shape.svg" width="480" height="480" alt=""></span><strong>Responsive layout</strong></a></li></ul>
</section>`,
  },
  {
    id: 'carousel', name: 'Native horizontal list', css: 'product-carousel',
    purpose: 'An optional CSS-only scrolling list. The existing du-product-carousel name is retained; its children can be any semantic cards.',
    classes: '.du-product-carousel',
    behavior: 'Native overflow and scroll snapping, no JavaScript or autoplay. --du-product-slide-size defaults to 18rem, capped at 82% of the viewport within the list.',
    accessibility: 'Label the list and make the scrolling region keyboard-focusable. Keep its scrollbar and all items reachable. Reduced motion removes snapping.',
    direction: 'Native inline scrolling follows the element’s direction; no scrollLeft normalization is needed.',
    html: `<ul class="du-product-carousel" tabindex="0" aria-label="Scrollable example cards">
  <li class="docs-cell">01 · Tokens</li><li class="docs-cell">02 · Layout</li><li class="docs-cell">03 · Interaction</li><li class="docs-cell">04 · Direction</li>
</ul>`,
  },
  {
    id: 'slider', name: 'Manual scroll slider', css: 'scroll-slider + buttons',
    purpose: 'Native horizontal slides enhanced with explicit previous/next/dot controls. No autoplay, cloning or hidden slide content.',
    classes: '.du-scroll-slider, .du-slide-track, .du-slide, .du-slider-controls, .du-slider-dots; data-du-scroll-slider/slide-track/slide/slider-controls/previous/next/slide-to/slide-status',
    behavior: 'initScrollSliders(root) returns a cleanup function and guards repeat initialization. Controls are hidden before enhancement. Direction-aware scrolling, endpoint disabled states, current dot and live slide count are synchronized.',
    accessibility: 'Label the section/track and every button, keep the track focusable, and provide an aria-live polite status. Links in all slides remain reachable; the component does not implement roving tabindex or a full ARIA carousel pattern.',
    direction: 'Scroll offsets are measured from the corresponding RTL/LTR edge. Reduced motion uses instant scrolling and removes snapping.',
    html: `<section class="du-scroll-slider" data-du-scroll-slider aria-label="Example highlights">
  <div class="du-slide-track" data-du-slide-track tabindex="0" aria-label="Scroll through highlights">
    <article class="du-slide docs-slide" data-du-slide><h3>Build the essentials.</h3><a href="#layout">Explore layout</a></article>
    <article class="du-slide docs-slide" data-du-slide><h3 lang="fa" dir="rtl">در هر دو جهت، خوانا.</h3><a href="#typography">Explore typography</a></article>
    <article class="du-slide docs-slide" data-du-slide><h3>Enhance on your terms.</h3><a href="#accessibility">Accessibility notes</a></article>
  </div>
  <div class="du-slider-controls" data-du-slider-controls hidden>
    <button class="du-button du-button--secondary" type="button" data-du-previous aria-label="Previous highlight">Previous</button>
    <div class="du-slider-dots"><button type="button" data-du-slide-to="0" aria-label="Highlight 1">1</button><button type="button" data-du-slide-to="1" aria-label="Highlight 2">2</button><button type="button" data-du-slide-to="2" aria-label="Highlight 3">3</button></div>
    <span class="docs-sr-only" data-du-slide-status aria-live="polite" aria-atomic="true"></span>
    <button class="du-button du-button--secondary" type="button" data-du-next aria-label="Next highlight">Next</button>
  </div>
</section>`,
    js: `import { initScrollSliders } from './dist/js/scroll-slider.min.js';
const destroy = initScrollSliders(document);`,
  },
];
