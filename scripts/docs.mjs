import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {transform} from 'esbuild';
import {root} from './build.mjs';
import {css} from './entries.mjs';
import {components} from '../docs/components.mjs';

export const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
export async function buildDocs() {
  const read = file => readFile(resolve(root, file), 'utf8');
  const sizes = JSON.parse(await read('dist/sizes.json'));
  const config = JSON.parse(await read('docs/config.json'));
  const repository = process.env.DEEP_UI_REPOSITORY_URL || config.repositoryUrl;
  if (repository) {
    const url = new URL(repository);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) throw new Error('Repository must be a public HTTPS source URL without credentials/query/fragment');
  }
  const code = text => `<div class="docs-code"><button type="button" data-copy hidden>Copy</button><pre tabindex="0"><code>${escapeHTML(text)}</code></pre></div>`;
  const rendered = components.map(c => `<section class="docs-section" id="${c.id}" tabindex="-1"><p class="docs-eyebrow">COMPONENT / ${escapeHTML(c.css)}</p><h2>${escapeHTML(c.name)}</h2><p>${escapeHTML(c.purpose)}</p><dl class="docs-api"><dt>API</dt><dd><code>${escapeHTML(c.classes)}</code></dd><dt>Behavior</dt><dd>${escapeHTML(c.behavior)}</dd><dt>Accessibility</dt><dd>${escapeHTML(c.accessibility)}</dd><dt>RTL / LTR</dt><dd>${escapeHTML(c.direction)}</dd></dl><div class="docs-preview"><p class="docs-preview-label">LIVE PREVIEW</p><div class="demo-preview" dir="ltr">${c.html}</div></div>${code(c.html)}${c.js ? code(c.js) : ''}</section>`).join('\n');
  const tokens = [...(await read('src/css/tokens.css')).matchAll(/(--du-[\w-]+):\s*([^;]+);/g)]
    .map(([,name,value]) => `<tr><th scope="row"><code>${escapeHTML(name)}</code></th><td><code>${escapeHTML(value)}</code></td></tr>`).join('\n');
  const measured = Object.entries(sizes).filter(([name]) => /\.min\.(css|js)$/.test(name));
  const rows = measured.map(([name, size]) => `<tr><th scope="row"><code>${escapeHTML(name)}</code></th><td>${sizes[name.replace('.min.','.')].raw}</td><td>${size.raw}</td><td>${size.gzip}</td><td>${size.brotli}</td></tr>`).join('\n');
  const targets = `Core CSS target &lt;5 KB gzip: ${sizes['dist/css/core.min.css'].gzip < 5000 ? 'met' : 'not met'}. Optional aggregate JS compared with the 2 KB target: ${sizes['dist/js/deep-ui.min.js'].gzip} bytes gzip (${sizes['dist/js/deep-ui.min.js'].gzip < 2000 ? 'met' : 'not met'}).`;
  const replacements = {
    STYLES: Object.keys(css).map(name => `<link rel="stylesheet" href="./assets/css/${name}.min.css">`).join('\n  '),
    REPOSITORY: repository ? `<a class="docs-repository" href="${escapeHTML(repository)}" rel="noreferrer">GitHub source ↗</a>` : '<span class="docs-repository">Repository URL not configured</span>',
    NAVIGATION: components.map(c => `<a href="#${c.id}">${escapeHTML(c.name)}</a>`).join('\n'),
    CORE_SIZE: `${sizes['dist/css/core.min.css'].gzip} B`,
    COMPONENTS: rendered, TOKENS: tokens, SIZES: rows, TARGETS: targets,
  };
  const template = await read('docs/index.html');
  const html = template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in replacements)) throw new Error('Unknown documentation marker');
    return replacements[key];
  });
  const files = new Map([['index.html', html]]);
  const style = await transform(await read('docs/site.css'), {loader:'css', minify:true, target:['chrome109','firefox115','safari16.4']});
  const script = await transform(await read('docs/site.js'), {loader:'js', minify:true, target:'es2022', format:'esm'});
  files.set('site.css', style.code); files.set('site.js', script.code);
  files.set('LICENSE', await read('LICENSE'));
  files.set('THIRD_PARTY_NOTICES', await read('THIRD_PARTY_NOTICES'));
  files.set('shape.svg', await read('examples/shape.svg'));
  for (const name of Object.keys(css)) files.set(`assets/css/${name}.min.css`, await read(`dist/css/${name}.min.css`));
  files.set('assets/js/deep-ui.min.js', await read('dist/js/deep-ui.min.js'));
  for (const name of ['rtl.html', 'rtl.js', 'example.css']) files.set(`examples/${name}`, (await read(`examples/${name}`)).replaceAll('../dist/', '../assets/'));
  files.set('examples/shape.svg', await read('examples/shape.svg'));
  for (const [file, content] of files) {
    await mkdir(resolve(root, '_site', file, '..'), {recursive:true});
    await writeFile(resolve(root, '_site', file), content);
  }
  await writeFile(resolve(root, '_site/manifest.json'), JSON.stringify({version:'0.1.0', files:[...files.keys()].sort()}, null, 2) + '\n');
  console.log(`PASS docs: ${components.length} real component previews; ${files.size} static files, relative subpath-safe URLs.`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildDocs();
