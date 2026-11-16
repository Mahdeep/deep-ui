import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, writeFile, symlink, rm} from 'node:fs/promises';
import {join, resolve, dirname, basename} from 'node:path';
import {tmpdir} from 'node:os';
import {assertPublicFile, walk} from '../scripts/files.mjs';

test('release rejects internal artifact names and sensitive content',async()=>{
  const root=await mkdtemp(join(tmpdir(),'deep-ui-hygiene-'));
  try {
    await mkdir(join(root,'docs'));
    for(const name of ['trace.log','before.sql','config.local.json','.env']) {
      const file=join(root,'docs',name);await writeFile(file,'Disposable test data');
      await assert.rejects(assertPublicFile(root,file));
    }
    const file=join(root,'docs','example.md');await writeFile(file,'ghp_'+'x'.repeat(30));
    await assert.rejects(assertPublicFile(root,file),/sensitive/);
    await writeFile(file,'Public documentation');await assertPublicFile(root,file);
    await assert.rejects(assertPublicFile(root,resolve(root,'..','outside.md')),/outside/);
  } finally {
    assert.equal(dirname(root),resolve(tmpdir()));assert.ok(basename(root).startsWith('deep-ui-hygiene-'));
    await rm(root,{recursive:true,force:true});
  }
});
test('release walker rejects a symlinked root',async()=>{
  const root=await mkdtemp(join(tmpdir(),'deep-ui-hygiene-'));
  try {
    await mkdir(join(root,'actual'));
    await symlink(join(root,'actual'),join(root,'alias'),process.platform==='win32'?'junction':'dir');
    await assert.rejects(walk(join(root,'alias')),/real directories/);
  } finally {
    assert.equal(dirname(root),resolve(tmpdir()));assert.ok(basename(root).startsWith('deep-ui-hygiene-'));
    await rm(root,{recursive:true,force:true});
  }
});
