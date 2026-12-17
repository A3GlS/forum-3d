import { catalog, readEvent, parseEvent, DRAFT_KEY } from './format.js';
import { drawPlan } from './plan.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const preview = params.get('preview') === '1';
const en = params.get('lang') === 'en';
const t = (uz, english) => (en ? english : uz);
const norm = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[‘’ʻʼ`']/g, "'");
const node = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
};
function link(changes) {
  const next = new URLSearchParams();
  for (const key of ['event', 'lang', 'view', 'preview', 'stop', 'demo']) {
    if (params.has(key)) next.set(key, params.get(key));
  }
  for (const [k, v] of Object.entries(changes)) v == null ? next.delete(k) : next.set(k, v);
  return './?' + next;
}

async function start() {
  document.documentElement.lang = en ? 'en' : 'uz';
  const list = await catalog();
  const id = params.get('event') || list.default;
  const data = preview
    ? parseEvent(sessionStorage.getItem(DRAFT_KEY) || 'null')
    : await readEvent(list, id);
  const roles = new Map(data.roles.map((role) => [role.id, role]));
  const staff = new Map(data.staff.map((person) => [person.id, person]));
  let floor = data.floors[0],
    selected = null,
    step = -1;
  const filter = new Set();
  let renderScene;
  document.title = data.name + ' · ' + data.venue;
  $('events').setAttribute('aria-label', t('Tadbir', 'Event'));
  $('venue').textContent = data.venue;
  for (const item of preview ? [data] : list.events) {
    $('events').add(new Option(item.name, item.id, false, item.id === data.id));
  }
  $('events').disabled = preview;
  $('events').onchange = (e) =>
    (location.href = link({ event: e.target.value, stop: null, demo: null, preview: null }));
  $('language').textContent = en ? 'UZ' : 'EN';
  $('language').href = link({ lang: en ? 'uz' : 'en' });
  const langMobile = $('language').cloneNode(true);
  langMobile.removeAttribute('id');
  langMobile.className = 'mobile-lang';
  $('teamClose').after(langMobile);
  $('edit').href =
    './studio.html?' +
    new URLSearchParams({
      ...(preview ? { draft: '1' } : { event: data.id }),
      lang: en ? 'en' : 'uz',
    });
  $('demo').hidden = data.tour.length === 0;
  $('teamTitle').textContent = t('Jamoa', 'Team');
  $('teamBtn').textContent = t('Jamoa ro‘yxati', 'Show team');
  $('subtitle').textContent = t('Harakatlar oldindan berilgan', 'Positions are simulated');
  if (!preview) {
    const community = node('a', 'community', t('Fikr va hissa ↗', 'Feedback & tasks ↗'));
    community.href = './join.html' + (en ? '?lang=en' : '');
    community.target = '_blank';
    community.rel = 'noopener';
    $('subtitle').append(' · ', community);
  }
  $('q').placeholder = t('Kod, vazifa yoki joy…', 'Code, role or place…');
  $('q').setAttribute('aria-label', $('q').placeholder);
  $('floors').setAttribute('aria-label', t('Qavatlar', 'Floors'));
  $('floors').classList.toggle('single', data.floors.length === 1);
  $('card').setAttribute('aria-label', t('Jamoa a’zosi', 'Member'));
  for (const k of ['x', 'teamClose']) $(k).setAttribute('aria-label', t('Yopish', 'Close'));
  for (const level of data.floors) {
    const b = node('button', '', level.name);
    b.dataset.f = level.id;
    b.onclick = () => {
      changeFloor(level);
      show(null);
    };
    $('floors').append(b);
  }

  function changeFloor(level) {
    floor = level;
    filter.clear();
    $('q').value = '';
    for (const button of $('floors').children) {
      const active = button.dataset.f === floor.id;
      button.classList.toggle('on', active);
      button.setAttribute('aria-pressed', String(active));
      if (active) button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    $('roles').replaceChildren();
    const used = new Set(data.staff.filter((s) => s.floor === floor.id).map((s) => s.role));
    for (const key of used) {
      const role = roles.get(key);
      const b = node('button', 'rc');
      b.dataset.r = key;
      const dot = node('i');
      dot.style.background = role.color;
      b.append(dot, role.name);
      b.onclick = () => {
        if (filter.has(key)) filter.delete(key);
        else filter.add(key);
        if (filter.size === used.size) filter.clear();
        refresh(false);
      };
      $('roles').append(b);
    }
  }

  function refresh(move) {
    const search = norm($('q').value);
    const visible = new Set();
    $('list').replaceChildren();
    for (const button of $('roles').children) {
      const active = !filter.size || filter.has(button.dataset.r);
      button.classList.toggle('on', active);
      button.setAttribute('aria-pressed', String(active));
    }
    for (const s of data.staff) {
      if (s.floor !== floor.id || (filter.size && !filter.has(s.role))) continue;
      const r = roles.get(s.role);
      if (!norm([s.id, r.name, s.location].join(' ')).includes(search)) continue;
      visible.add(s.id);
      const item = node('li', s === selected ? 'sel' : '');
      const b = node('button', 'person');
      const icon = node('span', 'av', r.icon);
      icon.style.background = r.color + '26';
      const info = node('span');
      info.append(node('b', '', s.id + ' · ' + r.name), node('small', '', s.location));
      b.append(icon, info);
      b.onclick = () => show(s);
      item.append(b);
      $('list').append(item);
    }
    $('cnt').textContent = '· ' + visible.size;
    if (!visible.size) {
      const empty = node(
        'li',
        '',
        t('Hech kim topilmadi. Filtrni o‘zgartiring.', 'No matches. Try another filter.'),
      );
      empty.id = 'empty';
      $('list').append(empty);
    }
    if (selected && !visible.has(selected.id)) {
      selected = null;
      step = -1;
      move = true;
      card();
    }
    renderScene({ floor, visible, focus: selected?.id, move });
  }
  function card() {
    $('card').classList.toggle('open', !!selected);
    $('tourNav').hidden = step < 0;
    if (!selected) return;
    const r = roles.get(selected.role);
    $('card').style.setProperty('--rc', r.color);
    const head = node('div', 'ch'),
      text = node('div');
    const role = node('span', 'role', r.name);
    role.style.color = r.color;
    text.append(node('h3', '', selected.id), role);
    head.append(node('div', 'big', r.icon), text);
    const body = node('div', 'cb');
    function row(icon, title, content) {
      const line = node('div', 'row'),
        value = node('div');
      value.append(node('small', '', title), content);
      line.append(node('span', 'ic', icon), value);
      body.append(line);
    }
    row('⌖', t('Joyi', 'Location'), node('b', '', selected.location));
    const tasks = node('ul');
    for (const task of selected.tasks) tasks.append(node('li', '', task));
    row('✓', t('Vazifalari', 'Tasks'), tasks);
    const note = node('p', 'note', t('Jonli GPS ishlatilmaydi.', 'Positions are simulated.'));
    if (!preview) {
      const anchor = node('a', '', t(' Joy havolasi', ' Link to this stop'));
      anchor.href = link({ stop: selected.id, demo: null });
      note.append(anchor);
    }
    body.append(note);
    $('cardIn').replaceChildren(head, body);
    $('card').scrollTop = 0;
    if (step >= 0) {
      $('tourStep').textContent = 'Demo · ' + (step + 1) + ' / ' + data.tour.length;
      $('next').textContent =
        step === data.tour.length - 1 ? t('Yakunlash', 'Finish') : t('Keyingi joy →', 'Next stop →');
    }
  }

  function show(person, index = -1) {
    selected = person;
    step = index;
    if (person) $('team').classList.remove('open');
    card();
    refresh(true);
  }
  function visit(index) {
    const person = staff.get(data.tour[index]);
    if (!person) {
      show(null);
      $('demo').focus();
      return;
    }
    changeFloor(data.floors.find((f) => f.id === person.floor));
    show(person, index);
  }
  function choose(key) {
    if (key) show(staff.get(key));
    else $('team').classList.remove('open');
  }
  $('demo').onclick = () => visit(0);
  $('next').onclick = () => visit(step + 1);
  $('x').onclick = () => show(null);
  $('teamClose').onclick = () => $('team').classList.remove('open');
  $('teamBtn').onclick = () => $('team').classList.toggle('open');
  $('q').oninput = () => refresh(false);
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if ($('team').classList.contains('open')) $('team').classList.remove('open');
    else if (selected) show(null);
  });

  let plan = params.get('view') === 'plan';
  $('load').querySelector('a').href = link({ view: 'plan' });
  if (!plan) {
    try {
      const { mount3D } = await Promise.race([
        import('./scene.js'),
        new Promise((_, reject) => setTimeout(() => reject(new Error('3D timeout')), 12000)),
      ]);
      renderScene = mount3D($('stage'), data, choose);
    } catch (error) {
      console.warn('Switching to the 2D plan.', error);
      plan = true;
    }
  }
  if (plan) {
    $('stage').classList.add('plan');
    renderScene = (state) => drawPlan($('stage'), data, state.floor, { ...state, choose });
  }
  $('mode').textContent = plan ? '3D' : '2D';
  $('mode').href = link({ view: plan ? null : 'plan' });
  $('hint').textContent = plan
    ? t('Xaritadagi belgini tanlang', 'Select a marker')
    : t(
        'Aylantirish uchun suring · Yaqinlashtirish uchun g‘ildirakni aylantiring',
        'Drag to orbit · Scroll to zoom',
      );
  if (params.get('demo') === '1' && data.tour.length) visit(0);
  else {
    const person = staff.get(params.get('stop'));
    changeFloor(data.floors.find((f) => f.id === person?.floor) ?? floor);
    show(person ?? null);
  }
  $('load').remove();

  if (!preview && /tgWebApp/.test(location.hash + location.search)) {
    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-web-app.js';
    script.onload = () => {
      const tg = window.Telegram?.WebApp;
      if (!tg?.initData) return;
      tg.ready();
      tg.expand();
      tg.disableVerticalSwipes?.();
      tg.setHeaderColor?.('#0A0F1C');
      tg.setBackgroundColor?.('#0A0F1C');
    };
    document.head.append(script);
  }
}
start().catch((error) => {
  const box = node('div');
  box.id = 'bodyError';
  const home = node('a', '', t('Asosiy xarita', 'Back to the default map'));
  home.href = './';
  box.append(
    node('strong', '', t('Xarita ochilmadi', 'Map unavailable')),
    node('p', '', error.message),
    home,
  );
  if ($('load')) $('load').replaceChildren(box);
  else console.error(error);
});
