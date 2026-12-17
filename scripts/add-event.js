// Add a validated Studio export. Never overwrite an existing map.
import { readFile, writeFile, unlink, rename } from 'node:fs/promises';
import { parseEvent, validateCatalog } from '../src/format.js';

const [source, makeDefault] = process.argv.slice(2);
if (!source || (makeDefault && makeDefault !== '--default')) {
  throw new Error('Usage: npm run event:add -- path/to/map.json [--default]');
}
const data = parseEvent(await readFile(source, 'utf8'));
const file = new URL('../events/catalog.json', import.meta.url);
const list = validateCatalog(JSON.parse(await readFile(file, 'utf8')));
list.events.push({ id: data.id, name: data.name });
if (makeDefault) list.default = data.id;
validateCatalog(list);
const dest = new URL('./' + data.id + '.json', file);
const encode = (value) => JSON.stringify(value, null, 2) + '\n';
parseEvent(encode(data));
await writeFile(dest, encode(data), { flag: 'wx' });
const temporary = new URL('./.catalog-'+process.pid+'.tmp', file);
try {
  await writeFile(temporary, encode(list), { flag: 'wx' });
  await rename(temporary, file);
} catch (error) {
  await unlink(dest);
  await unlink(temporary).catch(() => {});
  throw error;
}
console.log('Added ' + data.id + ' at ./?event=' + data.id);
