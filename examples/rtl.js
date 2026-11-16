import {initDropdowns, initDrawers} from '../dist/js/deep-ui.min.js';
initDropdowns(document);
initDrawers(document);
const direction = document.getElementById('example-direction');
direction.hidden = false;
direction.addEventListener('click', () => {
  const rtl = document.documentElement.dir !== 'rtl';
  document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  direction.setAttribute('aria-pressed', String(rtl));
  direction.textContent = rtl ? 'جهت: راست به چپ' : 'جهت: چپ به راست';
});
if (document.getElementById('example-dialog').dataset.duReady) document.getElementById('example-fallback').hidden = true;
