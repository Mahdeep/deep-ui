import {initDisclosures, initDropdowns, initDrawers, initScrollSliders} from './assets/js/deep-ui.min.js';

// Initialize after this deferred module's document has been parsed. No inline scripts.
initDisclosures(document);
initDropdowns(document);
initDrawers(document);
initScrollSliders(document);

document.querySelector('.docs-tools').hidden = false;
const language = document.getElementById('language-toggle');
const englishText = new Map([...document.querySelectorAll('body *')].filter(el => el.children.length === 0 && el.textContent.trim()).map(el => [el, el.textContent]));
const fa = new Map([
  ['Skip to documentation', 'رفتن به مستندات'], ['Documentation contents', 'فهرست مستندات'], ['START HERE', 'شروع کنید'], ['BUILDING BLOCKS', 'اجزای رابط'], ['REFERENCE', 'مرجع'],
  ['Introduction', 'معرفی'], ['Getting started', 'شروع کار'], ['Design tokens', 'توکن‌های طراحی'], ['Persian / RTL example', 'نمونهٔ راست‌به‌چپ'], ['Accessibility & compatibility', 'دسترس‌پذیری و سازگاری'], ['Measured sizes', 'اندازه‌گیری حجم'], ['License & publishing', 'مجوز و انتشار'],
  ['SMALL BY DESIGN', 'کوچک و هدفمند'], ['Interfaces that follow', 'رابط‌هایی هماهنگ با'], ['your direction.', 'جهت نوشتار شما.'], ['Super Lightweight. RTL-First. Framework-Free.', 'بسیار سبک، راست‌چین‌محور و بدون وابستگی به فریم‌ورک'],
  ['A focused set of CSS primitives and vanilla JavaScript interactions. Start with a small core. Add only the components your interface needs.', 'مجموعه‌ای کوچک از ابزارهای CSS و تعامل‌های JavaScript خام. با هسته‌ای سبک شروع کنید و فقط اجزای موردنیاز را اضافه کنید.'],
  ['Start building ', 'شروع ساخت '], ['Explore the components', 'دیدن اجزا'], ['A SMALL WORKING FOUNDATION', 'یک زیرساخت کوچک و کاربردی'], ['Designed to fit your project', 'طراحی‌شده برای پروژهٔ شما'], ['Adjust the tokens', 'تنظیم توکن‌ها'],
  ['Zero runtime dependencies', 'بدون وابستگی زمان اجرا'], ['Local assets. No required fonts.', 'فایل‌های محلی، بدون فونت اجباری'], ['Dark preview', 'پیش‌نمایش تیره'], ['Light preview', 'پیش‌نمایش روشن'], ['Copy', 'کپی'], ['Copied', 'کپی شد'], ['Example copied.', 'نمونه کپی شد.'],
  ['01 / GET STARTED', '۰۱ / شروع کار'], ['One scope. Your components.', 'یک محدوده؛ اجزای دلخواه شما.'], ['02 / FOUNDATIONS', '۰۲ / پایه‌ها'], ['Small tokens. Clear ownership.', 'توکن‌های کوچک؛ کنترل روشن.'],
  ['TRY IT IN CONTEXT', 'در عمل امتحان کنید'], ['Direction is a first-class input.', 'جهت نوشتار، بخشی از طراحی است.'], ['Open the standalone Persian example ', 'باز کردن نمونهٔ فارسی '], ['Open the standalone RTL example ', 'باز کردن نمونهٔ راست‌به‌چپ '],
  ['HONEST LIMITS', 'محدودیت‌های روشن'], ['Native first. Verification matters.', 'اولویت با رفتار بومی؛ بررسی ضروری است.'], ['MEASURED, NOT ASSUMED', 'اندازه‌گیری‌شده، نه حدس‌زده'], ['Know what you ship.', 'بدانید چه چیزی منتشر می‌کنید.'], ['PUBLIC RELEASE REVIEW', 'بازبینی انتشار عمومی'], ['Source you can inspect.', 'کد منبع برای بررسی شما.'], ['Read the license', 'خواندن مجوز'], ['third-party notices', 'اطلاعیه‌های اجزای ثالث']
]);
language.addEventListener('click', () => {
  const persian = document.documentElement.lang !== 'fa';
  document.documentElement.lang = persian ? 'fa' : 'en';
  document.documentElement.dir = persian ? 'rtl' : 'ltr';
  for (const [el, original] of englishText) el.textContent = persian ? (fa.get(original) || original) : original;
  language.textContent = persian ? 'English' : 'فارسی';
  language.setAttribute('aria-label', persian ? 'Switch to English' : 'Switch to Persian');
});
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
