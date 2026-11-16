import assert from 'node:assert/strict';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {relative, resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {deflateRawSync} from 'node:zlib';
import {root} from './build.mjs';
import {publicFiles} from './files.mjs';

// Minimal deterministic ZIP writer. Only explicit public roots and the built site enter it.
const table=Array.from({length:256},(_,n)=>{let crc=n;for(let i=0;i<8;i++)crc=(crc&1)?0xedb88320^(crc>>>1):crc>>>1;return crc>>>0;});
const checksum=data=>{let crc=0xffffffff;for(const byte of data)crc=table[(crc^byte)&255]^(crc>>>8);return(crc^0xffffffff)>>>0;};
const pkg=JSON.parse(await readFile(resolve(root,'package.json'),'utf8'));
assert.match(pkg.version,/^\d+\.\d+\.\d+$/);
const files=await publicFiles(root,{includeSite:true});
const local=[];const central=[];const inventory=[];let offset=0;
for(const file of files.sort()) {
  const suffix=relative(root,file).replaceAll('\\','/');
  assert.ok(!suffix.startsWith('../')&&!suffix.includes('/../')&&!suffix.startsWith('/'));
  assert.ok(!suffix.split('/').some(part=>['node_modules','.git','artifacts'].includes(part)));
  const name=Buffer.from(`deep-ui/${suffix}`);
  const data=await readFile(file);const compressed=deflateRawSync(data,{level:9});const crc=checksum(data);
  assert.ok(data.length<0xffffffff&&compressed.length<0xffffffff);
  const header=Buffer.alloc(30);header.writeUInt32LE(0x04034b50);header.writeUInt16LE(20,4);header.writeUInt16LE(0x800,6);header.writeUInt16LE(8,8);header.writeUInt16LE(33,12);header.writeUInt32LE(crc,14);header.writeUInt32LE(compressed.length,18);header.writeUInt32LE(data.length,22);header.writeUInt16LE(name.length,26);
  local.push(header,name,compressed);
  const entry=Buffer.alloc(46);entry.writeUInt32LE(0x02014b50);entry.writeUInt16LE(0x314,4);entry.writeUInt16LE(20,6);entry.writeUInt16LE(0x800,8);entry.writeUInt16LE(8,10);entry.writeUInt16LE(33,14);entry.writeUInt32LE(crc,16);entry.writeUInt32LE(compressed.length,20);entry.writeUInt32LE(data.length,24);entry.writeUInt16LE(name.length,28);entry.writeUInt32LE((0o100644<<16)>>>0,38);entry.writeUInt32LE(offset,42);
  central.push(entry,name);offset+=header.length+name.length+compressed.length;
  inventory.push({file:`deep-ui/${suffix}`,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')});
}
assert.ok(inventory.length<65536);
const directory=Buffer.concat(central);const end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(inventory.length,8);end.writeUInt16LE(inventory.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
const archive=Buffer.concat([...local,directory,end]);
await mkdir(resolve(root,'artifacts'),{recursive:true});
const filename=`deep-ui-${pkg.version}.zip`;
await writeFile(resolve(root,'artifacts',filename),archive);
await writeFile(resolve(root,'artifacts/release.json'),JSON.stringify({file:filename,bytes:archive.length,sha256:createHash('sha256').update(archive).digest('hex'),files:inventory},null,2)+'\n');
console.log(`PASS release: ${filename}, ${archive.length} bytes, ${inventory.length} public files. No remote publication.`);
