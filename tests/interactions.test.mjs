import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';

const script=await readFile(new URL('../dist/js/deep-ui.global.min.js',import.meta.url),'utf8');
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function fixture(direction='ltr',reduced=false) {
  const dom=new JSDOM(`<!doctype html><html dir="${direction}"><body>
    <button id="disclose" data-du-disclosure aria-controls="info" aria-expanded="false">Details</button><section id="info">Information</section>
    <div><button id="first" data-du-dropdown data-du-dropdown-hover aria-controls="one" aria-expanded="false">One</button><nav id="one"><a href="#target">First link</a></nav></div>
    <div><button id="second" data-du-dropdown aria-controls="two" aria-expanded="false">Two</button><nav id="two"><a href="#target">Second link</a></nav></div>
    <a id="outside" href="#target">Outside</a><p id="target">Target</p>
    <a id="opener" href="#fallback" data-du-drawer-open aria-controls="drawer" aria-expanded="false">Open</a>
    <dialog id="drawer" data-du-drawer><button data-du-drawer-close data-du-autofocus>Close</button></dialog><p id="fallback">Fallback</p>
    <section data-du-scroll-slider><div data-du-slide-track tabindex="0" style="direction:${direction}">${[1,2,3].map(n=>`<article data-du-slide><a href="#target">${n}</a></article>`).join('')}</div>
      <div data-du-slider-controls hidden><button data-du-previous>Previous</button>${[0,1,2].map(n=>`<button data-du-slide-to="${n}">${n+1}</button>`).join('')}<span data-du-slide-status></span><button data-du-next>Next</button></div></section>
  </body></html>`,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://example.invalid/'});
  const win=dom.window;win.matchMedia=()=>({matches:reduced});
  win.eval(script);
  return {win,doc:win.document,ui:win.DeepUI,close:()=>win.close()};
}
for(const direction of ['ltr','rtl']) {
  test(`${direction}: disclosure state, event and cleanup preserve source`,()=>{
    const f=fixture(direction);
    try {
      let open;f.doc.addEventListener('du:disclosure',e=>{open=e.detail.open;});
      const destroy=f.ui.initDisclosures(f.doc);const panel=f.doc.getElementById('info');
      assert.equal(panel.hidden,true);f.doc.getElementById('disclose').click();assert.equal(panel.hidden,false);assert.equal(open,true);
      destroy();assert.equal(panel.hidden,false);assert.equal(f.doc.getElementById('disclose').getAttribute('aria-expanded'),'false');
      f.doc.getElementById('disclose').click();assert.equal(panel.hidden,false);
    } finally {f.close();}
  });
  test(`${direction}: dropdown ArrowDown, Escape, exclusivity, outside and focus exit`,()=>{
    const f=fixture(direction);
    try {
      const controls=f.ui.initDropdowns(f.doc);const first=f.doc.getElementById('first');const second=f.doc.getElementById('second');
      first.dispatchEvent(new f.win.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
      assert.equal(f.doc.activeElement,f.doc.querySelector('#one a'));
      f.doc.activeElement.dispatchEvent(new f.win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
      assert.equal(f.doc.getElementById('one').hidden,true);assert.equal(f.doc.activeElement,first);
      first.click();second.click();assert.equal(f.doc.getElementById('one').hidden,true);assert.equal(f.doc.getElementById('two').hidden,false);
      f.doc.getElementById('outside').click();assert.equal(f.doc.getElementById('two').hidden,true);
      first.focus();first.click();f.doc.getElementById('outside').focus();assert.equal(f.doc.getElementById('one').hidden,true);
      controls.destroy();assert.equal(f.doc.getElementById('one').hidden,false);
    } finally {f.close();}
  });
  test(`${direction}: delayed mouse hover cancels on destroy and ignores touch`,async()=>{
    const f=fixture(direction);
    try {
      const control=f.ui.initDropdowns(f.doc);const host=f.doc.getElementById('first').parentElement;
      const enter=type=>{const e=new f.win.Event('pointerenter');Object.defineProperty(e,'pointerType',{value:type});host.dispatchEvent(e);};
      enter('touch');await pause(165);assert.equal(f.doc.getElementById('one').hidden,true);
      enter('mouse');await pause(165);assert.equal(f.doc.getElementById('one').hidden,false);
      control.close();enter('mouse');control.destroy();await pause(165);assert.equal(f.doc.getElementById('one').hidden,false);
    } finally {f.close();}
  });
  test(`${direction}: drawer focus return, scroll restoration and unsupported fallback`,()=>{
    const f=fixture(direction);
    try {
      const dialog=f.doc.getElementById('drawer');const trigger=f.doc.getElementById('opener');
      const unsupported=f.ui.initDrawers(f.doc);assert.equal(dialog.dataset.duReady,undefined);unsupported();
      // jsdom lacks native modality. These doubles verify our controller, not a browser focus trap.
      dialog.showModal=()=>{dialog.open=true;};dialog.close=()=>{dialog.open=false;dialog.dispatchEvent(new f.win.Event('close'));};trigger.getClientRects=()=>[{}];
      f.doc.documentElement.style.overflow='scroll';const destroy=f.ui.initDrawers(f.doc);
      trigger.click();assert.equal(dialog.open,true);assert.equal(trigger.getAttribute('aria-expanded'),'true');assert.equal(f.doc.documentElement.style.overflow,'hidden');
      assert.equal(f.doc.activeElement,dialog.querySelector('button'));dialog.querySelector('button').click();assert.equal(f.doc.activeElement,trigger);assert.equal(f.doc.documentElement.style.overflow,'scroll');
      trigger.click();destroy();assert.equal(dialog.open,false);assert.equal(dialog.dataset.duReady,undefined);assert.equal(f.doc.documentElement.style.overflow,'scroll');
    } finally {f.close();}
  });
  for(const reduced of [false,true])test(`${direction}: slider offsets, endpoints, cleanup; reduced=${reduced}`,async()=>{
    const f=fixture(direction,reduced);
    try {
      const track=f.doc.querySelector('[data-du-slide-track]');let last;
      track.getBoundingClientRect=()=>({left:0,right:100});
      f.doc.querySelectorAll('[data-du-slide]').forEach((slide,index)=>{slide.getBoundingClientRect=()=>{const left=(direction==='rtl'?-index:index)*100-track.scrollLeft;return{left,right:left+100};};});
      track.scrollTo=options=>{last=options;track.scrollLeft=options.left;track.dispatchEvent(new f.win.Event('scroll'));};
      const destroy=f.ui.initScrollSliders(f.doc);const noDuplicate=f.ui.initScrollSliders(f.doc);
      assert.equal(f.doc.querySelector('[data-du-previous]').disabled,true);
      f.doc.querySelector('[data-du-next]').click();await pause(35);
      assert.equal(last.left,direction==='rtl'?-100:100);assert.equal(last.behavior,reduced?'auto':'smooth');assert.equal(f.doc.querySelector('[data-du-slide-status]').textContent,'2 / 3');
      f.doc.querySelector('[data-du-slide-to="2"]').click();await pause(35);assert.equal(f.doc.querySelector('[data-du-next]').disabled,true);
      noDuplicate();destroy();assert.equal(f.doc.querySelector('[data-du-slider-controls]').hidden,true);assert.equal(f.doc.querySelector('[data-du-scroll-slider]').dataset.duSliderReady,undefined);
    } finally {f.close();}
  });
}
