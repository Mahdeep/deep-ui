import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';

const html=await readFile(new URL('../_site/index.html',import.meta.url),'utf8');
const bundled=await build({entryPoints:[fileURLToPath(new URL('../_site/site.js',import.meta.url))],bundle:true,write:false,format:'iife',platform:'browser',logLevel:'silent'});
test('static documentation remains useful before enhancement',()=>{
  const dom=new JSDOM(html);
  try {
    const doc=dom.window.document;
    assert.equal(doc.querySelectorAll('.docs-preview').length,11);
    assert.equal(doc.getElementById('contents').open,true);
    assert.equal(doc.querySelector('.docs-tools').hidden,true);
    assert.equal(doc.getElementById('disclosure-panel').hidden,false);
    assert.equal(doc.getElementById('dropdown-panel').hidden,false);
    assert.equal(doc.getElementById('drawer-fallback').hidden,false);
    assert.ok(doc.querySelectorAll('pre code').length>=15);
    for(const scrollable of doc.querySelectorAll('.docs-code pre,.docs-table-wrap'))assert.equal(scrollable.tabIndex,0,'Overflowing code/tables must be keyboard-focusable');
  } finally {dom.window.close();}
});
test('compiled docs run real previews, direction/theme/mobile navigation and copy fallback',async()=>{
  const dom=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://example.invalid/deep-ui/'});
  try {
    const win=dom.window;const doc=win.document;
    win.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});
    let copied='';Object.defineProperty(win.navigator,'clipboard',{configurable:true,value:{writeText:async text=>{copied=text;}}});
    win.eval(bundled.outputFiles[0].text);
    assert.equal(doc.querySelector('.docs-tools').hidden,false);assert.equal(doc.getElementById('contents').open,false);
    doc.getElementById('direction-toggle').click();
    assert.ok([...doc.querySelectorAll('.demo-preview')].every(e=>e.dir==='rtl'));
    assert.equal(doc.documentElement.dir,'ltr','English docs keep their reading direction');
    doc.getElementById('theme-toggle').click();assert.equal(doc.body.dataset.theme,'dark');
    doc.querySelector('[aria-controls="dropdown-panel"]').click();assert.equal(doc.getElementById('dropdown-panel').hidden,false);
    doc.getElementById('contents').open=true;doc.querySelector('#contents a[href="#layout"]').click();
    assert.equal(doc.getElementById('contents').open,false);assert.equal(doc.activeElement.id,'layout');
    const copy=doc.querySelector('[data-copy]');copy.click();await new Promise(r=>setTimeout(r,0));
    assert.ok(copied.includes('dist/css/core.min.css'));assert.equal(doc.getElementById('copy-status').textContent,'Example copied.');
    Object.defineProperty(win.navigator,'clipboard',{value:undefined});copy.click();await new Promise(r=>setTimeout(r,0));
    assert.match(doc.getElementById('copy-status').textContent,/selected/);assert.ok(win.getSelection().toString().includes('core.min.css'));
  } finally {dom.window.close();}
});
