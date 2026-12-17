// Public v1 data contract. Runs in the editor, viewer and Node without a DOM.
export const MAX_BYTES = 1_048_576;
export const DRAFT_KEY = 'forum3d.draft.v1';
const slug = /^[a-z][a-z0-9-]{0,39}$/;
const code = /^[A-Za-z][A-Za-z0-9_-]{0,19}$/;

function check(ok, path, reason) {
  if (!ok) throw new Error(path + ' — ' + reason);
}
function fields(value, path, allowed) {
  check(value && typeof value === 'object' && !Array.isArray(value), path, 'expected an object');
  for (const k of Object.keys(value))
    check(allowed.split(' ').includes(k), path + '.' + k, 'unknown field');
}
function string(value, path, max = 80) {
  check(
    typeof value === 'string' && value.trim() && value.length <= max,
    path,
    'expected 1–' + max + ' characters',
  );
  check(!/[\u0000-\u001F<>]/.test(value), path, 'use plain text');
}
function number(value, path, min, max) {
  check(Number.isFinite(value) && value >= min && value <= max, path, 'expected ' + min + '…' + max);
}
function array(items, path, max, min = 0) {
  check(
    Array.isArray(items) && items.length >= min && items.length <= max,
    path,
    'expected ' + min + '…' + max + ' items',
  );
  return items;
}
function index(items, path, max, pattern = slug, min = 1) {
  const ids = new Map();
  array(items, path, max, min).forEach((item, i) => {
    const at = path + '[' + i + '].id';
    check(typeof item?.id === 'string' && pattern.test(item.id), at, 'invalid ID');
    check(!ids.has(item.id), at, 'duplicate ID ' + item.id);
    ids.set(item.id, item);
  });
  return ids;
}

export function validateCatalog(data) {
  fields(data, 'catalog', 'default events');
  const ids = index(data.events, 'events', 100);
  for (const item of data.events) {
    check(item.id !== 'catalog', item.id, 'reserved ID');
    fields(item, item.id, 'id name');
    string(item.name, item.id + '.name', 48);
  }
  check(ids.has(data.default), 'default', 'event missing from catalog');
  return data;
}

function validateFloor(floor, path) {
  fields(floor, path, 'id name width depth theme stands objects');
  string(floor.name, path + '.name', 24);
  number(floor.width, path + '.width', 6, 200);
  number(floor.depth, path + '.depth', 6, 200);
  check(['stone', 'navy'].includes(floor.theme), path + '.theme', 'use stone or navy');
  const at = (o, p) => {
    number(o.x, p + '.x', 0, floor.width);
    number(o.y, p + '.y', 0, floor.depth);
  };
  const size = (o, p) => {
    number(o.width, p + '.width', 0.01, floor.width);
    number(o.depth, p + '.depth', 0.01, floor.depth);
  };
  array(floor.stands, path + '.stands', 100).forEach((s, i) => {
    const p = path + '.stands[' + i + ']';
    fields(s, p, 'label x y width depth angle gold');
    string(s.label, p + '.label', 60);
    at(s, p);
    size(s, p);
    if ('angle' in s) number(s.angle, p + '.angle', -360, 360);
    if ('gold' in s) check(typeof s.gold === 'boolean', p + '.gold', 'expected boolean');
  });
  let seatCount = 0;
  array(floor.objects, path + '.objects', 180).forEach((o, i) => {
    const p = path + '.objects[' + i + ']';
    switch (o?.type) {
      case 'wall':
        fields(o, p, 'type from to height');
        point(o.from, floor, p + '.from');
        point(o.to, floor, p + '.to');
        check(
          o.from.some((n, j) => n !== o.to[j]),
          p,
          'wall needs two distinct ends',
        );
        break;
      case 'seats':
        fields(o, p, 'type points');
        array(o.points, p + '.points', 1000, 1).forEach((v, j) =>
          point(v, floor, p + '.points[' + j + ']'),
        );
        seatCount += o.points.length;
        check(seatCount <= 1000, p, 'too many seats');
        return;
      case 'column':
        fields(o, p, 'type x y radius height');
        at(o, p);
        number(o.radius, p + '.radius', 0.05, 8);
        break;
      case 'stairs':
        fields(o, p, 'type x y width depth');
        at(o, p);
        size(o, p);
        return;
      case 'box':
        fields(o, p, 'type x y width depth bottom height material');
        at(o, p);
        size(o, p);
        if ('bottom' in o) number(o.bottom, p + '.bottom', 0, 20);
        check(
          ['wood', 'screen', 'rose', 'dark', 'white', 'table', 'carpet'].includes(o.material),
          p + '.material',
          'unsupported material',
        );
        break;
      default:
        throw new Error(p + '.type — unsupported object');
    }
    number(o.height, p + '.height', 0.01, 20);
  });
}
function point(v, floor, p) {
  array(v, p, 2, 2);
  number(v[0], p + '[0]', 0, floor.width);
  number(v[1], p + '[1]', 0, floor.depth);
}

export function validateEvent(data) {
  fields(data, 'event', 'version id name venue floors roles staff tour');
  check(data.version === 1, 'version', 'expected 1');
  check(
    typeof data.id === 'string' && slug.test(data.id),
    'id',
    'use lowercase letters, digits and dashes, starting with a letter',
  );
  check(data.id !== 'catalog', 'id', 'reserved ID');
  string(data.name, 'name', 48);
  string(data.venue, 'venue');
  const floors = index(data.floors, 'floors', 8);
  const roles = index(data.roles, 'roles', 32);
  const staff = index(data.staff, 'staff', 150, code, 0);
  data.floors.forEach((floor, i) => validateFloor(floor, 'floors[' + i + ']'));
  check(
    data.floors.reduce((n, f) => n + f.stands.length, 0) <= 200,
    'floors',
    'maximum 200 stands per event',
  );
  for (const r of roles.values()) {
    const p = 'roles.' + r.id;
    fields(r, p, 'id name color icon');
    string(r.name, p + '.name', 40);
    string(r.icon, p + '.icon', 12);
    check(
      typeof r.color === 'string' && /^#[a-fA-F0-9]{6}$/.test(r.color),
      p + '.color',
      'expected #RRGGBB',
    );
  }
  for (const s of staff.values()) {
    const p = 'staff.' + s.id;
    fields(s, p, 'id floor role location path tasks facing');
    check(floors.has(s.floor), p + '.floor', 'unknown floor');
    check(roles.has(s.role), p + '.role', 'unknown role');
    string(s.location, p + '.location', 120);
    array(s.tasks, p + '.tasks', 12, 1).forEach((t, i) => string(t, p + '.tasks[' + i + ']', 180));
    if ('facing' in s)
      check(['north', 'south'].includes(s.facing), p + '.facing', 'expected north or south');
    array(s.path, p + '.path', 64, 1).forEach((v, i) =>
      point(v, floors.get(s.floor), p + '.path[' + i + ']'),
    );
  }
  array(data.tour, 'tour', 150).forEach((id, i) =>
    check(staff.has(id), 'tour[' + i + ']', 'unknown staff ID'),
  );
  return data;
}

export function parseEvent(source) {
  if (new TextEncoder().encode(source).length > MAX_BYTES) throw new Error('Maximum JSON size is 1 MiB');
  return validateEvent(JSON.parse(source));
}

export async function catalog() {
  const res = await fetch(new URL('../events/catalog.json', import.meta.url));
  if (!res.ok) throw new Error('Catalog HTTP ' + res.status);
  return validateCatalog(await res.json());
}

export async function readEvent(list, id) {
  if (!list.events.some((e) => e.id === id)) throw new Error('Unknown event ID');
  const res = await fetch(new URL('../events/' + id + '.json', import.meta.url));
  if (!res.ok) throw new Error('Event HTTP ' + res.status);
  const data = parseEvent(await res.text());
  check(data.id === id, 'id', 'event and filename must match');
  return data;
}
