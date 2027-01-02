import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export async function installDockHandoff(root, inner) {
  const asar = createRequire(path.join(root, 'package.json'))('@electron/asar');
  const target = path.join(inner, 'Contents', 'Resources', 'default_app.asar');
  assert.equal(fs.realpathSync(target),target);
  const current = JSON.parse(asar.extractFile(target,'package.json').toString());
  assert.equal(current.type,'module');
  assert.equal(current.main,'main.js');
  const entries = asar.listPackage(target);
  assert(entries.includes('/main.js') && !entries.includes('/cindyz-entry.mjs'));
  const folder = fs.mkdtempSync(path.join(os.tmpdir(),'cindyz-dock-'));
  const tmp = target+'.handoff';
  assert(!fs.existsSync(tmp));
  try {
    const src = path.join(folder,'src');
    asar.extractAll(target,src);
    fs.copyFileSync(path.join(here,'cindyz-entry.mjs'),path.join(src,'cindyz-entry.mjs'),fs.constants.COPYFILE_EXCL);
    fs.writeFileSync(path.join(src,'package.json'),JSON.stringify({...current,main:'cindyz-entry.mjs'},null,2)+'\n');
    await asar.createPackage(src,tmp);
    assert.equal(asar.listPackage(tmp).length,entries.length+1);
    for (const relative of entries) {
      const name=relative.slice(1);
      if (name==='package.json'||!fs.statSync(path.join(src,name)).isFile()) continue;
      assert(asar.extractFile(target,name).equals(asar.extractFile(tmp,name)),name);
    }
    assert(asar.extractFile(tmp,'cindyz-entry.mjs').equals(fs.readFileSync(path.join(here,'cindyz-entry.mjs'))));
    fs.renameSync(tmp,target);
    asar.uncache(target);
    asar.uncache(tmp);
  } finally { fs.rmSync(folder,{recursive:true,force:true}); }
}
