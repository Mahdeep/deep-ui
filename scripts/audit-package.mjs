import assert from 'node:assert/strict';
import {mkdtemp, mkdir, writeFile, readFile, copyFile, rm, realpath} from 'node:fs/promises';
import {resolve, dirname, basename, relative, sep, join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {build} from 'esbuild';
import {root} from './build.mjs';
import {publicFiles, walk} from './files.mjs';

const npmCLI=process.env.npm_execpath;
assert.ok(npmCLI,'Run with npm run audit:package');
const temporaryParent=await realpath(tmpdir());
const temporary=await mkdtemp(join(temporaryParent,'deep-ui-audit-'));
assert.ok(!temporary.startsWith(resolve(root,'..')+sep),'Independent build must be outside the enclosing project');
const marker=join(temporary,'.deep-ui-audit-owned');
await writeFile(marker,'Deep UI temporary independent audit');
const artifactDir=resolve(root,'artifacts/audit');await mkdir(artifactDir,{recursive:true});
const logs=[];
const run=(label,exe,args,cwd)=>{
  const result=spawnSync(exe,args,{cwd,encoding:'utf8',windowsHide:true,env:{...process.env,NODE_PATH:''},maxBuffer:4*1024*1024});
  logs.push(`--- ${label} ---\n${result.stdout||''}${result.stderr||''}`);
  assert.equal(result.status,0,`${label} failed; see artifacts/audit/package.log`);
  return result.stdout.trim();
};
const npm=(label,args,cwd)=>run(label,process.execPath,[npmCLI,...args],cwd);
try {
  const independent=join(temporary,'source');await mkdir(independent);
  for(const file of await publicFiles(root)) {
    const destination=resolve(independent,relative(root,file));
    await mkdir(dirname(destination),{recursive:true});await copyFile(file,destination);
  }
  // This new temporary project has no dependencies; a single locked install is required.
  npm('independent dependency installation',['ci','--no-audit','--no-fund'],independent);
  npm('independent build',['run','build'],independent);
  npm('independent docs',['run','build:docs'],independent);
  npm('independent checks',['run','check'],independent);
  const tests=npm('focused tests',['test'],independent);
  const scriptFiles=(await Promise.all(['src','scripts','tests','docs','examples'].map(dir=>walk(resolve(independent,dir))))).flat().filter(file=>/\.(?:mjs|js)$/.test(file));
  for(const file of scriptFiles)run('syntax '+relative(independent,file),process.execPath,['--check',file],independent);
  const pack=JSON.parse(npm('local tarball',['pack','--json','--pack-destination',temporary],independent))[0];
  assert.ok(pack.files.every(item=>!/(?:^|\/)(?:node_modules|scripts|tests|\.github|_site|artifacts)(?:\/|$)/.test(item.path)));
  const consumer=join(temporary,'consumer');await mkdir(consumer);
  await writeFile(join(consumer,'package.json'),JSON.stringify({name:'deep-ui-audit-consumer',private:true,type:'module'}));
  npm('clean tarball installation',['install','--ignore-scripts','--omit=dev','--no-audit','--no-fund',join(temporary,pack.filename)],consumer);
  await copyFile(resolve(root,'scripts/probe-installed.mjs'),join(consumer,'probe.mjs'));
  const probe=JSON.parse(run('all installed exports',process.execPath,['probe.mjs'],consumer));
  let isolatedBundles=0;
  for(const name of ['disclosure','dropdown','drawer','scroll-slider']) {
    const exportName={disclosure:'initDisclosures',dropdown:'initDropdowns',drawer:'initDrawers','scroll-slider':'initScrollSliders'}[name];
    const result=await build({stdin:{contents:`export { ${exportName} } from 'deep-ui/${name}.js';`,resolveDir:consumer},bundle:true,write:false,metafile:true,format:'esm',logLevel:'silent'});
    const inputs=Object.keys(result.metafile.inputs).filter(file=>file!=='<stdin>');
    assert.equal(inputs.length,1);assert.ok(inputs[0].replaceAll('\\','/').endsWith(`/dist/js/${name}.js`));
    const code=result.outputFiles[0].text;
    for(const [other,token]of Object.entries({disclosure:'data-du-disclosure',dropdown:'data-du-dropdown',drawer:'data-du-drawer','scroll-slider':'data-du-scroll-slider'}))if(other!==name)assert.ok(!code.includes(token),`Unrelated behavior in ${name}`);
    isolatedBundles++;
  }
  const css=await build({stdin:{contents:"import 'deep-ui/buttons.css';",resolveDir:consumer},outfile:join(consumer,'example.js'),bundle:true,write:false,metafile:true,logLevel:'silent'});
  const cssInputs=Object.keys(css.metafile.inputs).filter(file=>file.endsWith('.css'));
  assert.equal(cssInputs.length,1);assert.ok(cssInputs[0].replaceAll('\\','/').endsWith('/dist/css/buttons.css'));isolatedBundles++;
  const out={result:'PASS',physicalIsolation:true,lockedFreshInstall:true,syntaxFiles:scriptFiles.length,focusedTests:Number(tests.match(/# pass (\d+)/)?.[1]),...probe,isolatedBundles,tarballFiles:pack.files.length};
  await writeFile(join(artifactDir,'independent-package.json'),JSON.stringify(out,null,2)+'\n');
  console.log(`PASS independent package: ${probe.exportPaths} export paths, ${probe.importedModules} module imports, ${isolatedBundles} isolated component bundles, ${scriptFiles.length} syntax files; build/docs/check/focused tests passed.`);
} finally {
  await writeFile(join(artifactDir,'package.log'),logs.join('\n'));
  // Remove only this marker-owned, resolved direct child of the OS temporary directory.
  assert.equal(dirname(await realpath(temporary)),temporaryParent);
  assert.ok(basename(temporary).startsWith('deep-ui-audit-'));
  assert.equal(await readFile(marker,'utf8'),'Deep UI temporary independent audit');
  await rm(temporary,{recursive:true,force:true});
}
