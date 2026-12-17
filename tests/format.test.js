import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateCatalog, parseEvent, validateEvent, MAX_BYTES } from '../src/format.js';

const read = (id) => readFileSync(new URL('../events/' + id + '.json', import.meta.url), 'utf8');
const list = validateCatalog(JSON.parse(read('catalog')));
for (const event of list.events) {
  test('registered map: ' + event.id, () => {
    const data = parseEvent(read(event.id));
    assert.equal(data.id, event.id);
    assert.equal(data.name, event.name);
  });
}
const sample = () => JSON.parse(read('meetup'));
test('original forum geometry and public demo tour', () => {
  const data = parseEvent(read('forum'));
  assert.deepEqual(
    data.floors.map((f) => f.stands.length),
    [41, 23],
  );
  assert.deepEqual(data.tour, ['A02', 'A07', 'B01', 'B05']);
  assert.equal(data.staff.length, 17);
  assert.equal(data.roles.length, 10);
});
test('empty floor, custom identifiers and extra levels', () => {
  const data = sample();
  const blank = { ...data.floors[0], id: 'roof', objects: [], stands: [] };
  data.floors.push(blank);
  data.tour = [];
  data.staff = [];
  validateEvent(data);
});
test('catalog rejects missing defaults, duplicate and unsafe IDs', () => {
  for (const id of ['../map', 'x.test', 'https://invalid.example', 'UPPER', 'catalog?', 'catalog']) {
    assert.throws(() => validateCatalog({ events: [{ id, name: 'Demo' }], default: id }));
  }
  assert.throws(() => validateCatalog({ ...list, default: 'absent' }));
  assert.throws(() => validateCatalog({ ...list, events: [...list.events, list.events[0]] }));
});
test('malformed and oversized JSON', () => {
  assert.throws(() => parseEvent('{'));
  assert.throws(() => parseEvent(' '.repeat(MAX_BYTES + 1)), /MiB/);
});
for (const [label, mutate] of Object.entries({
  'future version': (d) => (d.version = 2),
  'unknown floor': (d) => (d.staff[0].floor = 'roof'),
  'unknown role': (d) => (d.staff[0].role = 'unknown'),
  'unknown stop': (d) => d.tour.push('M99'),
  'duplicate member': (d) => d.staff.push(d.staff[0]),
  'duplicate floor': (d) => d.floors.push(d.floors[0]),
  'off map': (d) => (d.staff[0].path = [[300, 1]]),
  'empty path': (d) => (d.staff[0].path = []),
  'non-numeric depth': (d) => (d.floors[0].depth = '20'),
  'unsafe color': (d) => (d.roles[0].color = 'red;background:black'),
  markup: (d) => (d.staff[0].tasks = ['<b>Test</b>']),
  'unrecognized field': (d) => (d.staff[0].phone = 'placeholder'),
  'invalid material': (d) => (d.floors[0].objects[0].material = 'missing'),
  'negative stand width': (d) => (d.floors[0].stands[0].width = -1),
  'invalid wall': (d) => d.floors[0].objects.push({ type: 'wall', height: 1, from: [1, 2], to: [1, 2] }),
})) {
  test('reject ' + label, () => {
    const data = sample();
    mutate(data);
    assert.throws(() => validateEvent(data));
  });
}
