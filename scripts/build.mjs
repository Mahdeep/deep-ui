import {build, transform} from 'esbuild';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {measure, performanceTable} from './measure.mjs';
import {css, js} from './entries.mjs';

export const root = fileURLToPath(new URL('../', import.meta.url));
export async function outputs() {
  const out = new Map();
  const {version} = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
  const banner = `/*! Deep UI v${version} | GPL-2.0-or-later | See LICENSE */`;
  for (const [name, files] of Object.entries(css)) {
    const source = (await Promise.all(files.map(async file => (await readFile(resolve(root, file), 'utf8')).replaceAll('\r\n', '\n')))).join('\n');
    out.set(`dist/css/${name}.css`, `${banner}\n${source}\n`);
    const result = await transform(source, {loader: 'css', minify: true, target: ['chrome109', 'firefox115', 'safari16.4'], legalComments: 'none'});
    out.set(`dist/css/${name}.min.css`, `${banner}\n${result.code}`);
  }
  for (const [name, entry] of Object.entries(js)) {
    for (const minify of [false, true]) {
      const result = await build({absWorkingDir: root, entryPoints: [entry], bundle: true, write: false,
        format: 'esm', platform: 'browser', target: 'es2022', minify, legalComments: 'none', banner: {js: banner}, logLevel: 'silent'});
      out.set(`dist/js/${name}${minify ? '.min' : ''}.js`, result.outputFiles[0].text);
    }
  }
  for (const minify of [false, true]) {
    const result = await build({absWorkingDir: root, entryPoints: ['src/js/index.js'], bundle: true, write: false,
      format: 'iife', globalName: 'DeepUI', platform: 'browser', target: 'es2022', minify, legalComments: 'none', banner: {js: banner}, logLevel: 'silent'});
    out.set(`dist/js/deep-ui.global${minify ? '.min' : ''}.js`, result.outputFiles[0].text);
  }
  return out;
}
export async function compile() {
  const report = {};
  for (const [file, content] of await outputs()) {
    await mkdir(resolve(root, file, '..'), {recursive: true});
    await writeFile(resolve(root, file), content);
    report[file] = measure(content);
  }
  await writeFile(resolve(root, 'dist/sizes.json'), JSON.stringify(report, null, 2) + '\n');
  await writeFile(resolve(root, 'dist/PERFORMANCE.md'), '# Measured asset sizes\n\nBytes per file. Raw is the readable, unminified distribution output. Gzip uses Node defaults (level 6); Brotli uses quality 11. Compressed columns measure minified files independently, with license banners. Server compression settings and actual transfer sizes can differ. No page-speed or accessibility claim is made.\n\n' + performanceTable(report) + '\n');
  console.log(`PASS build: ${Object.keys(report).length} local CSS/JS assets; core ${report['dist/css/core.min.css'].gzip} bytes gzip.`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await compile();
