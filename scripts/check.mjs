import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {measure, performanceTable} from './measure.mjs';
import {Script} from 'node:vm';
import {pathToFileURL} from 'node:url';
import {JSDOM} from 'jsdom';
import {root, outputs} from './build.mjs';
import {walk, publicFiles} from './files.mjs';
import {components} from '../docs/components.mjs';
const read=file=>readFile(resolve(root,file),'utf8');
const report=JSON.parse(await read('dist/sizes.json'));
const expected=await outputs();
assert.deepEqual(Object.keys(report).sort(),[...expected.keys()].sort());
for(const [file,content]of expected) {
  assert.equal(await read(file),content,`Stale output: ${file}`);
  assert.deepEqual(report[file],measure(content));
  assert.ok(!/https?:\/\/|@import|@font-face/.test(content),`Remote/font dependency: ${file}`);
  if(file.includes('.global'))new Script(content,{filename:file});
  else if(file.endsWith('.js'))assert.ok(Object.keys(await import(pathToFileURL(resolve(root,file)))).length>0);
}
assert.deepEqual((await walk(resolve(root,'dist'))).map(f=>f.slice(root.length).replaceAll('\\','/')).sort(),[...expected.keys(),'dist/sizes.json','dist/PERFORMANCE.md'].sort());
assert.ok((await read('dist/PERFORMANCE.md')).includes(performanceTable(report)),'Stale performance table');
const pkg=JSON.parse(await read('package.json'));
assert.ok(!pkg.dependencies&&!pkg.peerDependencies,'No runtime dependencies');
assert.equal(pkg.version,'0.1.0');assert.equal(pkg.license,'GPL-2.0-or-later');assert.equal(pkg.private,true,'Manual publication review gate');
for(const [name,file]of Object.entries(pkg.exports))if(!name.includes('*'))await readFile(resolve(root,file));
assert.equal(typeof(await import('deep-ui')).initDrawers,'function');
assert.equal(typeof(await import('deep-ui/dropdown.js')).initDropdowns,'function');
assert.equal(typeof(await import('deep-ui/src/js/components/disclosure.js')).createDisclosure,'function');
const manifest=JSON.parse(await read('_site/manifest.json'));
const site=resolve(root,'_site');
const libraryCSS=[...expected].filter(([file])=>file.endsWith('.css')).map(([,content])=>content).join('\n');
assert.deepEqual((await walk(site)).map(f=>f.slice(site.length+1).replaceAll('\\','/')).sort(),[...manifest.files,'manifest.json'].sort());
for(const page of ['index.html','examples/rtl.html']) {
  const html=await read(`_site/${page}`);
  assert.ok(!/\{\{\w+\}\}/.test(html),'Unresolved template');
  const url=new URL(page,'https://example.invalid/deep-ui/');
  const doc=new JSDOM(html,{url:url.href}).window.document;
  const ids=[...doc.querySelectorAll('[id]')].map(e=>e.id);
  for(const el of doc.querySelectorAll('[class]'))for(const name of el.classList)if(name.startsWith('du-'))assert.ok(new RegExp('\\.'+name+'(?![\\w-])').test(libraryCSS),`Undocumented/nonexistent library class ${name}`);
  assert.equal(ids.length,new Set(ids).size,`Duplicate ID: ${page}`);
  for(const el of doc.querySelectorAll('[aria-controls],[aria-labelledby]'))for(const key of ['aria-controls','aria-labelledby'])for(const id of(el.getAttribute(key)||'').split(/\s+/).filter(Boolean))assert.ok(doc.getElementById(id),`Missing ARIA target ${id}`);
  for(const el of doc.querySelectorAll('[src],link[href],a[href]')){
    const value=el.getAttribute('src')||el.getAttribute('href');
    const target=new URL(value,url);
    if(target.origin!==url.origin) {assert.equal(target.protocol,'https:');continue;}
    assert.ok(target.pathname.startsWith('/deep-ui/'),'Root-absolute asset breaks Pages subpath');
    const file=target.pathname.slice('/deep-ui/'.length)||'index.html';
    await readFile(resolve(site,file));
    if(target.hash&&target.pathname===url.pathname)assert.ok(doc.getElementById(target.hash.slice(1)),`Broken anchor ${target.hash}`);
  }
}
for(const component of components)for(const match of (component.js||'').matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/(dist\/[^'"]+)['"]/g)) {
  const api=await import(pathToFileURL(resolve(root,match[2])));
  for(const name of match[1].split(',').map(name=>name.trim()))assert.equal(typeof api[name],'function',`Invalid example initializer ${name}`);
}
for(const file of await walk(resolve(root,'src'))) {
  const content=await readFile(file,'utf8');
  assert.ok(!/(?:https?:\/\/|@font-face|fetch\s*\(|XMLHttpRequest)/.test(content),'Independent sources must not request services/fonts');
}
await publicFiles(root,{includeSite:true});
console.log(`PASS check: ${expected.size} fresh assets, exports, zero runtime dependencies, sizes, scoped source and subpath-safe docs/examples.`);
