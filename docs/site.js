import {initDisclosures, initDropdowns, initDrawers, initScrollSliders} from './assets/js/deep-ui.min.js';

// Initialize after this deferred module's document has been parsed. No inline scripts.
initDisclosures(document);
initDropdowns(document);
initDrawers(document);
initScrollSliders(document);

document.querySelector('.docs-tools').hidden = false;
const direction = document.getElementById('direction-toggle');
direction.addEventListener('click', () => {
  const rtl = direction.getAttribute('aria-pressed') !== 'true';
  direction.setAttribute('aria-pressed', String(rtl));
  direction.textContent = `Preview: ${rtl ? 'RTL' : 'LTR'}`;
  document.querySelectorAll('.demo-preview').forEach(preview => { preview.dir = rtl ? 'rtl' : 'ltr'; });
  window.dispatchEvent(new Event('resize'));
});
const theme = document.getElementById('theme-toggle');
theme.addEventListener('click', () => {
  const dark = document.body.dataset.theme !== 'dark';
  document.body.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
  theme.textContent = dark ? 'Light preview' : 'Dark preview';
});

const status = document.getElementById('copy-status');
document.querySelectorAll('[data-copy]').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', async () => {
    const code = button.parentElement.querySelector('code');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = 'Example copied.';
      button.textContent = 'Copied';
      window.setTimeout(() => { button.textContent = 'Copy'; }, 1500);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges(); selection.addRange(range);
      status.textContent = 'Automatic copy is unavailable. The example is selected; use your copy shortcut.';
    }
  });
});

const contents = document.getElementById('contents');
const desktop = window.matchMedia('(min-width: 64.001rem)');
const syncContents = () => { contents.open = desktop.matches; };
syncContents();
desktop.addEventListener('change', syncContents);
contents.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || desktop.matches) return;
  contents.open = false;
  document.getElementById(link.hash.slice(1))?.focus({preventScroll: true});
});
