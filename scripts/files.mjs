import assert from 'node:assert/strict';
import {readdir, lstat, readFile} from 'node:fs/promises';
import {resolve, relative, extname} from 'node:path';

export async function walk(dir) {
  const info=await lstat(dir);
  assert.ok(info.isDirectory()&&!info.isSymbolicLink(),'Release roots must be real directories');
  const files=[];
  for(const item of await readdir(dir,{withFileTypes:true})) {
    assert.ok(!item.isSymbolicLink(),'Symlinks are not distributable');
    const file=resolve(dir,item.name);
    files.push(...(item.isDirectory()?await walk(file):[file]));
  }
  return files;
}
export const releaseRoots=['src','dist','docs','examples','scripts','tests','.github'];
export const releaseFiles=['package.json','package-lock.json','README.md','LICENSE','THIRD_PARTY_NOTICES','CHANGELOG.md','CONTRIBUTING.md','.gitignore','.gitattributes'];

export const sensitiveContent=/(?:-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----|\bghp_[A-Za-z0-9]{25,}|\bAKIA[A-Z0-9]{16}\b|[A-Z]:[\\/]Users[\\/]|\/home\/[^/\s]+\/|https?:\/\/[^\s/]+\.local\b|password\s*[:=]\s*["'][^"']+["'])/;
export async function assertPublicFile(root,file) {
  const name=relative(root,file).replaceAll('\\','/');
  assert.ok(name&&!name.startsWith('../')&&!name.includes('/../')&&!name.startsWith('/'),'File outside standalone root');
  const parts=name.split('/');
  assert.ok(!parts.some(part=>['node_modules','.git','artifacts','coverage'].includes(part)||/^\.env(?:\.|$)/.test(part)),'Internal files are not distributable');
  assert.ok(releaseFiles.includes(name)||((releaseRoots.includes(parts[0])||parts[0]==='_site')&&['.css','.js','.mjs','.html','.svg','.json','.md','.yml','.yaml'].includes(extname(name)))||['_site/LICENSE','_site/THIRD_PARTY_NOTICES'].includes(name),'Unexpected release file type');
  assert.ok(!/(?:^|\/)(?:[^/]+\.(?:log|sql|bak|tmp)|[^/]*[.-](?:backup|local|private|debug)\.[^/]+)$/i.test(name),'Internal artifact filename');
  const info=await lstat(file);
  assert.ok(info.isFile()&&!info.isSymbolicLink(),'Symlink/non-file is not distributable');
  assert.ok(!sensitiveContent.test(await readFile(file,'utf8')),`Potential sensitive content: ${parts.at(-1)}`);
}
export async function publicFiles(root,{includeSite=false}={}) {
  const files=[...releaseFiles.map(file=>resolve(root,file)),...(await Promise.all(releaseRoots.map(dir=>walk(resolve(root,dir))))).flat()];
  if(includeSite) {
    const site=resolve(root,'_site');
    const manifest=JSON.parse(await readFile(resolve(site,'manifest.json'),'utf8'));
    assert.ok(Array.isArray(manifest.files)&&manifest.files.every(file=>typeof file==='string'&&!file.startsWith('/')&&!/^[A-Za-z]:/.test(file)&&!file.split(/[\\/]/).includes('..')),'Unsafe site manifest');
    const expected=[...manifest.files,'manifest.json'].sort();
    const actual=(await walk(site)).map(file=>relative(site,file).replaceAll('\\','/')).sort();
    assert.deepEqual(actual,expected,'Stale/extra documentation files');
    files.push(...actual.map(file=>resolve(site,file)));
  }
  assert.equal(new Set(files).size,files.length,'Duplicate archive entries');
  for(const file of files)await assertPublicFile(root,file);
  return files;
}
