# Supported API — 0.1.0

The built static site provides full markup, live previews, copy controls, per-component accessibility notes and direction behavior. Build it with `npm run build:docs`. Its source examples live in `docs/components.mjs`; the Persian integration is `examples/rtl.html`.

## CSS

All components require core tokens under `.du-scope`. Core does not style the root element itself or choose its font. Put your host font/color/background on the host, or use the text/heading classes. Optional `--du-font-sans` customizes the typeface; no font is requested.

| Output | Classes / purpose |
|---|---|
| `core.css` | `.du-scope`, `.du-text`, `.du-heading`, `.du-text--muted`, `.du-text--small`, `.du-container`, `.du-grid`, `.du-grid--2`, `.du-grid--3`, `.du-stack` |
| `buttons.css` | `.du-button`, `.du-button--secondary`; native `disabled` and focus states |
| `navigation.css` | `.du-navigation`; focus/list reset and hidden dropdown panels |
| `drawer.css` | `.du-drawer`, `.du-drawer__body`; native dialog surface, overflow and reduced-motion entrance |
| `cards.css` | `.du-product-grid`, `.du-product-card`, `.du-product-media`, `.du-product-body`, `.du-product-title`, `.du-price`, `.du-product-badge`; CSS presentation only |
| `sections.css` | `.du-section`, `.du-section-heading`, `.du-section-link`, `.du-feature-list`, `.du-category-grid`, `.du-category-tile`, `.du-media`, `.du-split`, `.du-editorial-grid`, `.du-editorial-card`, `.du-editorial-copy` |
| `product-carousel.css` | `.du-product-carousel`; native scrollable list, no JavaScript |
| `scroll-slider.css` | `.du-scroll-slider`, `.du-slide-track`, `.du-slide`, `.du-slider-controls`, `.du-slider-dots` |

Files have `.min.css` production equivalents. The default general grid is one column, two at 40rem, three at 64rem for `.du-grid--3`. Card grid is one/two/four at 30rem/62.5rem. Category grid is six/three at 62.5rem; editorial/split layouts stack at 40.625rem. Consumer overrides may change these choices.

Core tokens include `--du-color-{ink,muted,surface,subtle,border,primary,primary-hover,on-primary,focus}`, font family/size/small/heading/line-height, spacing 1/2/3/4/6/8, radius, container and gutter. Read actual defaults in `src/css/tokens.css` or the generated token table. Component hooks include `--du-grid-gap`, `--du-stack-gap`, `--du-section-space`, `--du-media-{ratio,fit,radius}`, `--du-product-{gap,radius,border,padding,image-ratio,image-fit,title-size,slide-size}`, `--du-badge-{background,color}`. Price text inherits the host font size; it has no standalone price-size token.

## JavaScript

No module starts itself. Import individual ES modules, the optional combined ES module, or the optional `DeepUI` global. A root defaults to `document`; pass a connected container to constrain an enhancement. IDs must be unique in the owning document, and panels must be inside the selected root.

| Export | Contract |
|---|---|
| `createDisclosure(button, panel)` | Returns `{button,panel,setOpen(boolean),destroy()}`. Updates `hidden`/`aria-expanded`; emits bubbling `du:disclosure`, `detail: {open}`. Destroy restores source hidden/expanded state. |
| `initDisclosures(root)` | Finds `button[data-du-disclosure]` with `aria-controls`; returns a cleanup function. Native activation, no focus relocation or Escape handler. |
| `initDropdowns(root)` | Finds `button[data-du-dropdown]`. Returns `{close(),destroy()}`. ArrowDown opens/focuses first link/button; Escape closes/focuses trigger; outside click/focus exit closes; sibling opening is exclusive. Optional `data-du-dropdown-hover` adds delayed mouse-only hover. |
| `initDrawers(root)` | Finds `dialog[data-du-drawer]` and matching `[data-du-drawer-open][aria-controls]`. Returns cleanup. Close buttons use `data-du-drawer-close`; initial focus may use `data-du-autofocus`. Native dialog owns Escape and modality. Supported dialogs gain `data-du-ready`. |
| `initScrollSliders(root)` | Finds `data-du-scroll-slider` with track/slides/controls. Returns cleanup. Guards repeated initialization, measures RTL/LTR offsets, respects reduced motion, updates dots/status and endpoint buttons. |

Disclosures, dropdowns and drawers must be initialized once and destroyed before reinitializing the same root. Do not assign two initializer attributes to a trigger. Dropdowns support flat sibling navigation, not arbitrary nested application menus. Keep source panels visible; choose `aria-expanded` according to the enhancement's initial state. Do not add application-menu roles.

For drawers, use an anchor trigger to a visible fallback when JavaScript or `showModal` is unavailable. The library does not fabricate or duplicate fallback content; the host supplies it. Hide a fallback only after `data-du-ready` is present. The host owns side/width/insets and design.

For sliders, provide `data-du-slide-track`, `data-du-slide`, hidden `data-du-slider-controls`, `data-du-previous`, `data-du-next`, buttons with zero-based `data-du-slide-to` and a polite live `data-du-slide-status`. Keep track focusable and name every control. All slide links stay in native focus order; a complete ARIA carousel/roving-tabindex pattern is not claimed.

## Direction and compatibility

RTL uses the same CSS and DOM order; set `dir`/`lang` on the host. Keep text/media unmirrored. Inline padding, margins, badge placement and grid flow adapt naturally. Use `bdi` for unpredictable-direction data. Source x/y scrolling is intentional for a horizontal component; JS computes offsets from the correct edge.

There is no icon or form suite, backend integration, required shared runtime, mandatory font or automatic CSS tree-shaking. Current browser feature requirements, exact measured sizes, reduced-motion behavior and skipped browser checks are recorded in README and `VALIDATION.md`.
