import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {dirname, resolve, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

// Runs in the clean consumer, with Node built-ins only: no development dependencies.
const packageRoot=dirname(fileURLToPath(import.meta.resolve('deep-ui/package.json')));
const pkg=JSON.parse(await readFile(resolve(packageRoot,'package.json'),'utf8'));
assert.ok(!pkg.dependencies&&!pkg.peerDependencies);
async function walk(dir) {
  const result=[];
  for(const entry of await readdir(dir,{withFileTypes:true})) {
    const file=resolve(dir,entry.name);
    result.push(...(entry.isDirectory()?await walk(file):[file]));
  }
  return result;
}
let paths=0;let modules=0;
async function verify(specifier) {
  const file=fileURLToPath(import.meta.resolve(specifier));
  await readFile(file);paths++;
  if(file.endsWith('.js')&&!file.includes('.global')) {
    assert.ok(Object.keys(await import(specifier)).length>0);modules++;
  }
}
for(const [key,target]of Object.entries(pkg.exports)) {
  if(!key.includes('*'))await verify(key==='.'?'deep-ui':`deep-ui/${key.slice(2)}`);
  else {
    const dir=resolve(packageRoot,target.slice(0,-1));
    for(const file of await walk(dir))await verify(`deep-ui/${key.slice(2).replace('*',relative(dir,file).replaceAll('\\','/'))}`);
  }
}
const api=await import('deep-ui');
assert.deepEqual(Object.keys(api).sort(),['createDisclosure','initDisclosures','initDrawers','initDropdowns','initScrollSliders']);
const installed=(await readdir('node_modules',{withFileTypes:true})).filter(e=>e.isDirectory()).map(e=>e.name).sort();
assert.deepEqual(installed,['deep-ui']);
console.log(JSON.stringify({result:'PASS',exportPaths:paths,importedModules:modules,installedPackages:installed.length}));
