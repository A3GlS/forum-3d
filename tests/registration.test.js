import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, mkdirSync, mkdtempSync, copyFileSync, writeFileSync, rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {parseEvent,validateCatalog} from '../src/format.js';

test('register the documented example in an isolated project and reject a second import', t => {
  const dir = mkdtempSync(join(tmpdir(), 'forum3d-test-'));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  const source = path => new URL('../'+path,import.meta.url);
  for(const sub of ['src','events','scripts']) mkdirSync(join(dir,sub));
  for(const file of ['src/format.js','scripts/add-event.js','events/catalog.json','package.json']) {
    copyFileSync(source(file), join(dir,file));
  }
  const md = readFileSync(source('docs/FORMAT.md'),'utf8');
  const sample = md.split('```json\n')[1].split('\n```')[0];
  const expected = parseEvent(sample);
  writeFileSync(join(dir,'upload.json'),sample);
  const run = () => execFileSync(process.execPath,['scripts/add-event.js','upload.json','--default'],{
    cwd: dir, stdio: 'pipe',
  });
  run();
  const file = path=>readFileSync(join(dir,'events',path+'.json'),'utf8');
  const result = validateCatalog(JSON.parse(file('catalog')));
  assert.equal(result.default, expected.id);
  assert.deepEqual(parseEvent(file(expected.id)), expected);
  const snapshot = file('catalog');
  assert.throws(run, /duplicate ID/);
  assert.equal(file('catalog'),snapshot);
  assert.deepEqual(parseEvent(file(expected.id)), expected);
});
