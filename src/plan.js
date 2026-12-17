// A shared vector floor plan for Studio and the lightweight viewer.
// All strings are assigned via textContent. No arbitrary SVG from the input file.
function shape(parent, tag, attrs, label) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (label != null) node.textContent = label;
  parent.append(node);
  return node;
}
export function drawPlan(host, data, floor, { visible, focus, choose, editStand } = {}) {
  host.replaceChildren();
  const { width: w, depth: d } = floor;
  const svg = shape(host, 'svg', {
    viewBox: [-1, -1, w + 2, d + 2].join(' '),
    'aria-label': floor.name,
    role: 'group',
  });
  const unit = Math.max(0.62, Math.max(w, d) / 45);
  const size = unit * 0.63;
  const roles = new Map(data.roles.map((r) => [r.id, r]));
  const stroke = '#637c9c';
  shape(svg, 'rect', { width: w, height: d, rx: 0.6, fill: '#162338', stroke, 'stroke-width': 0.07 });
  for (let x = 2; x < w; x += 2)
    shape(svg, 'path', { d: 'M' + x + ' 0v' + d, stroke: '#20314a', 'stroke-width': 0.04 });
  for (let y = 2; y < d; y += 2)
    shape(svg, 'path', { d: 'M0 ' + y + 'h' + w, stroke: '#20314a', 'stroke-width': 0.04 });
  function rectangle(g, o, fill, border = stroke) {
    shape(g, 'rect', {
      x: o.x - o.width / 2,
      y: o.y - o.depth / 2,
      width: o.width,
      height: o.depth,
      fill,
      rx: 0.12,
      stroke: border,
      'stroke-width': 0.06,
    });
  }
  for (const o of floor.objects) {
    if (o.type === 'wall') {
      shape(svg, 'line', {
        x1: o.from[0],
        y1: o.from[1],
        x2: o.to[0],
        y2: o.to[1],
        stroke: '#9db4c9',
        'stroke-width': 0.24,
      });
    } else if (o.type === 'seats') {
      for (const [cx, cy] of o.points) shape(svg, 'circle', { cx, cy, r: 0.22, fill: '#5b7191' });
    } else if (o.type === 'column') {
      shape(svg, 'circle', { cx: o.x, cy: o.y, r: o.radius, fill: '#94abc4' });
    } else
      rectangle(
        svg,
        o,
        o.material === 'screen' ? '#508fe6' : o.type === 'stairs' ? '#786754' : '#324967',
      );
  }
  function interactive(g, action, name) {
    if (!action) return;
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', name);
    g.style.cursor = 'pointer';
    g.onclick = (e) => {
      e.stopPropagation();
      action();
    };
    g.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        action();
      }
    };
  }
  floor.stands.forEach((b, i) => {
    const g = shape(svg, 'g', {
      transform: 'rotate(' + -(b.angle || 0) + ' ' + b.x + ' ' + b.y + ')',
      'data-stand': i,
    });
    shape(g, 'title', {}, b.label);
    rectangle(g, b, b.gold ? '#775832' : '#295574', b.gold ? '#ffc973' : '#68b6db');
    const font = Math.min(b.depth * 0.52, (b.width * 1.55) / Math.max(3, b.label.length), size);
    shape(
      g,
      'text',
      {
        x: b.x,
        y: b.y + font * 0.33,
        fill: '#fff',
        'font-size': font,
        'font-weight': 700,
        'text-anchor': 'middle',
      },
      b.label,
    );
    interactive(g, editStand && (() => editStand(i)), b.label);
  });
  for (const s of data.staff) {
    if (s.floor !== floor.id || (visible && !visible.has(s.id))) continue;
    const [x, y] = s.path[0],
      color = roles.get(s.role).color;
    if (s.path.length > 1)
      shape(svg, 'polyline', {
        points: s.path.join(' '),
        stroke: color,
        'stroke-width': 0.08,
        fill: 'none',
        'stroke-dasharray': '.28 .18',
        opacity: 0.6,
      });
    const g = shape(svg, 'g', { 'data-marker': s.id, transform: 'translate(' + x + ' ' + y + ')' });
    shape(g, 'title', {}, s.id + ' · ' + s.location);
    if (s.id === focus)
      shape(g, 'circle', { r: unit * 1.25, fill: 'none', stroke: '#fff', 'stroke-width': 0.08 });
    shape(g, 'circle', { r: unit * 0.91, fill: color, stroke: '#101928', 'stroke-width': 0.12 });
    shape(
      g,
      'text',
      {
        y: unit * 0.19,
        'font-size': Math.min(size, (unit * 2.4) / s.id.length),
        'text-anchor': 'middle',
        'font-weight': 800,
        fill: '#0b1223',
      },
      s.id,
    );
    interactive(g, choose && (() => choose(s.id)), s.location);
  }
  return svg;
}
