import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// The renderer owns the camera and animation. Event files contain no JavaScript.
export function mount3D(stage, data, choose) {
  const roles = new Map(data.roles.map((role) => [role.id, role]));
  const floors = Object.create(null);
  const PM = Object.create(null);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = data.floors[0];
  let selected = null;
  const isTouch = matchMedia('(pointer:coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isTouch ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !isTouch;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.replaceChildren(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0f1c);
  scene.fog = new THREE.Fog(0x0a0f1c, 120, 260);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 800);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = 1.25;
  controls.minDistance = 8;
  controls.maxDistance = 120;
  controls.screenSpacePanning = false;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x1b2233, 0.9));
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
  sun.position.set(30, 60, 25);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 30, bottom: -30, near: 10, far: 140 });
  sun.shadow.mapSize.set(isTouch ? 1024 : 2048, isTouch ? 1024 : 2048);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  function canvasTex(w, h, draw, rep) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (rep) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(...rep);
    }
    return t;
  }
  const tileTx = canvasTex(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#EDEAE4';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(0,0,0,.07)';
      g.lineWidth = 2;
      for (let i = 0; i <= w; i += 64) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, h);
        g.moveTo(0, i);
        g.lineTo(w, i);
        g.stroke();
      }
    },
    [16, 11],
  );
  const carpetTx = canvasTex(
    128,
    128,
    (g, w, h) => {
      g.fillStyle = '#2A3550';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
        g.fillRect(Math.random() * w, Math.random() * h, 1, 1);
      }
    },
    [12, 9],
  );

  const M = (o) => new THREE.MeshStandardMaterial(o);
  const mFloor = M({ map: tileTx, roughness: 0.35 });
  const mCarpet = M({ map: carpetTx, roughness: 0.95 });
  const mWall = M({ color: 0xf5f2ec, roughness: 0.85 });
  const mDark = M({ color: 0x1c2333, roughness: 0.4, metalness: 0.4 });
  const mScreen = M({ color: 0x0b1120, emissive: 0x2563eb, emissiveIntensity: 0.6, roughness: 0.2 });
  const mWood = M({ color: 0xc9a27a, roughness: 0.6 });
  const mTable = M({ color: 0xe7dccb, roughness: 0.7 });
  const mPink = M({ color: 0xf6c9c9, roughness: 0.7 });
  const mFabric = M({ color: 0x3b4761, roughness: 0.95 });
  const mStand = M({ color: 0xffffff, roughness: 0.45 });
  const mGoldS = M({ color: 0xe3b341, roughness: 0.3, metalness: 0.7 });
  const mSilvS = M({ color: 0xb8c2d0, roughness: 0.3, metalness: 0.7 });
  const mGlass = new THREE.MeshPhysicalMaterial({
    color: 0x9cc3dd,
    roughness: 0.05,
    transparent: true,
    opacity: 0.35,
  });
  const mBase = M({ color: 0x151c2c, roughness: 0.9 });

  const box = (w, h, d, m, x, y, z, p, sh = true) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    o.castShadow = sh;
    o.receiveShadow = true;
    p.add(o);
    return o;
  };
  function wall(g, x1, z1, x2, z2, h = 3.2, m = mWall, th = 0.25) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const o = new THREE.Mesh(new THREE.BoxGeometry(len, h, th), m);
    o.position.set((x1 + x2) / 2, h / 2, (z1 + z2) / 2);
    o.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
    return o;
  }
  const labelCache = Object.create(null);
  function label(text, gold) {
    const k = text + gold;
    if (labelCache[k]) return labelCache[k];
    const t = canvasTex(384, 135, (g, w, h) => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, w, h);
      g.fillStyle = gold ? '#E3B341' : '#9AA6B8';
      g.fillRect(0, h - 18, w, 18);
      g.fillStyle = '#0A0F1C';
      let s = 64;
      g.font = `800 ${s}px Manrope,sans-serif`;
      while (g.measureText(text).width > w - 36 && s > 20) {
        s -= 3;
        g.font = `800 ${s}px Manrope,sans-serif`;
      }
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, w / 2, (h - 18) / 2);
    });
    return (labelCache[k] = M({ map: t, roughness: 0.6 }));
  }
  function stand(g, [n, px, py, w, d, rot], P, gold) {
    const [x, z] = P(px, py);
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    grp.rotation.y = rot;
    box(w, 1.0, d * 0.55, mStand, 0, 0.5, d * 0.1, grp);
    const lb = label(n, gold);
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, 2.1, 0.1), [
      mStand,
      mStand,
      mStand,
      mStand,
      lb,
      lb,
    ]);
    p.position.set(0, 1.05, -d / 2 + 0.05);
    p.castShadow = true;
    grp.add(p);
    box(w, 0.07, d * 0.56, gold ? mGoldS : mSilvS, 0, 1.02, d * 0.1, grp, false);
    g.add(grp);
  }
  function chairs(g, pts) {
    const geo = new THREE.CylinderGeometry(0.22, 0.22, 0.45, 10);
    const m = new THREE.InstancedMesh(geo, mFabric, pts.length);
    const mx = new THREE.Matrix4();
    pts.forEach(([x, z], i) => {
      mx.makeTranslation(x, 0.22, z);
      m.setMatrixAt(i, mx);
    });
    m.castShadow = true;
    g.add(m);
  }
  function stairs(g, x, z, w, len) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      box(w, (i + 1) * 0.22, len / n, mWall, x, (i + 1) * 0.11, z - ((i - n / 2 + 0.5) * len) / n, g);
    }
  }

  function slab(g, mat, W, D) {
    box(W + 2, 0.6, D + 2, mBase, 0, -0.31, 0, g, false);
    const f = box(W, 0.1, D, mat, 0, 0, 0, g, false);
    f.castShadow = false;
    // low perimeter walls
    [
      [-W / 2, -D / 2, W / 2, -D / 2],
      [-W / 2, -D / 2, -W / 2, D / 2],
      [W / 2, -D / 2, W / 2, D / 2],
    ].forEach((a) => wall(g, ...a, 1.2, mWall, 0.3));
    const gl = new THREE.Mesh(new THREE.BoxGeometry(W, 1.2, 0.12), mGlass);
    gl.position.set(0, 0.6, D / 2);
    g.add(gl);
  }

  const materials = {
    dark: mDark,
    wood: mWood,
    screen: mScreen,
    white: mStand,
    rose: mPink,
    table: mTable,
    carpet: M({ color: 0x3a4566, roughness: 0.9 }),
  };

  // Map the top-left floor origin to Three.js world coordinates.
  function makeFloor(floor) {
    const { id, width, depth, theme } = floor;
    const P = (x, y) => [x - width / 2, y - depth / 2];
    PM[id] = P;
    const group = new THREE.Group();
    scene.add(group);
    floors[id] = group;
    slab(group, theme === 'stone' ? mFloor : mCarpet, width, depth);
    for (const o of floor.objects) {
      if (o.type === 'wall') {
        wall(group, ...P(...o.from), ...P(...o.to), o.height);
      } else if (o.type === 'seats') {
        chairs(
          group,
          o.points.map(([x, y]) => P(x, y)),
        );
      } else {
        const [x, z] = P(o.x, o.y);
        if (o.type === 'box') {
          box(
            o.width,
            o.height,
            o.depth,
            materials[o.material],
            x,
            (o.bottom ?? 0) + o.height / 2,
            z,
            group,
          );
        } else if (o.type === 'column') {
          const cylinder = new THREE.Mesh(
            new THREE.CylinderGeometry(o.radius, o.radius, o.height, 24),
            mWall,
          );
          cylinder.position.set(x, o.height / 2, z);
          cylinder.castShadow = true;
          group.add(cylinder);
        } else if (o.type === 'stairs') {
          stairs(group, x, z, o.width, o.depth);
        }
      }
    }
    for (const b of floor.stands) {
      stand(
        group,
        [b.label, b.x, b.y, b.width, b.depth, ((b.angle ?? 0) * Math.PI) / 180],
        P,
        b.gold ?? false,
      );
    }
    data.staff.forEach((member, i) => {
      if (member.floor !== id) return;
      const person = makePerson(member, i);
      const role = roles.get(member.role);
      const tag = document.createElement('button');
      tag.className = 'tag';
      tag.setAttribute('aria-label', member.id + ' · ' + role.name);
      tag.style.setProperty('--rc', role.color);
      const badge = document.createElement('i');
      badge.textContent = role.icon;
      tag.append(badge, member.id);
      tag.onclick = () => choose(member.id);
      document.getElementById('tags').append(tag);
      person.tag = tag;
    });
  }

  /* ============ PEOPLE ============ */
  const skin = [0xf1c9a5, 0xe0ac85, 0xc98e66, 0xf5d0b5];
  const hairC = [0x1f1712, 0x2b1d14, 0x3a2a1e, 0x111111];
  const people = [];
  const hitMeshes = [];
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  function makePerson(st, i) {
    const col = new THREE.Color(roles.get(st.role).color);
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const mShirt = M({ color: col, roughness: 0.55 });
    const mPants = M({ color: 0x1e2638, roughness: 0.8 });
    const mSkin = M({ color: skin[i % 4], roughness: 0.6 });
    const mHair = M({ color: hairC[i % 4], roughness: 0.8 });
    // legs (pivot at hip)
    const legs = [-0.11, 0.11].map((x) => {
      const piv = new THREE.Group();
      piv.position.set(x, 0.82, 0);
      const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.6, 4, 8), mPants);
      l.position.y = -0.38;
      l.castShadow = true;
      piv.add(l);
      body.add(piv);
      return piv;
    });
    // torso
    const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.42, 6, 12), mShirt);
    t.position.y = 1.12;
    t.scale.z = 0.72;
    t.castShadow = true;
    body.add(t);
    // badge
    const bd = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.13, 0.02), M({ color: 0xffffff }));
    bd.position.set(0.09, 1.2, 0.15);
    body.add(bd);
    // arms
    const arms = [-0.27, 0.27].map((x) => {
      const piv = new THREE.Group();
      piv.position.set(x, 1.36, 0);
      const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.48, 4, 8), mShirt);
      a.position.y = -0.28;
      a.castShadow = true;
      piv.add(a);
      body.add(piv);
      return piv;
    });
    // head
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), mSkin);
    h.position.y = 1.66;
    h.castShadow = true;
    body.add(h);
    const hr = new THREE.Mesh(
      new THREE.SphereGeometry(0.175, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      mHair,
    );
    hr.position.y = 1.68;
    hr.rotation.x = -0.25;
    body.add(hr);
    // ground ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.55, 40),
      new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.07;
    g.add(ring);
    // hit area
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.2, 8), hitMat);
    hit.position.y = 1.1;
    g.add(hit);
    const P = PM[st.floor];
    const path = st.path.map(([x, y]) => {
      const [X, Z] = P(x, y);
      return new THREE.Vector3(X, 0.05, Z);
    });
    g.position.copy(path[0]);
    g.rotation.y = st.facing === 'north' ? Math.PI : 0;
    floors[st.floor].add(g);
    const p = {
      st,
      g,
      body,
      legs,
      arms,
      ring,
      path,
      seg: 0,
      dir: 1,
      t: Math.random() * 10,
      speed: 1.0 + Math.random() * 0.3,
      baseRot: g.rotation.y,
      paused: false,
      idx: i,
    };
    hit.userData.person = p;
    hitMeshes.push(hit);
    people.push(p);
    return p;
  }

  function animPeople(dt, time) {
    for (const p of people) {
      if (!p.g.visible) continue;
      p.t += dt;
      const walking = p.path.length > 1 && !p.paused;
      if (walking) {
        const a = p.path[p.seg],
          b = p.path[p.seg + p.dir] || p.path[p.seg];
        const to = b.clone().sub(p.g.position);
        to.y = 0;
        const dist = to.length();
        if (dist < 0.08) {
          p.seg += p.dir;
          if (p.seg >= p.path.length - 1 || p.seg <= 0) {
            p.dir *= -1;
            p.wait = 1.5 + Math.random() * 2;
          }
        } else if (p.wait > 0) {
          p.wait -= dt;
          swing(p, 0, time);
          continue;
        } else {
          to.normalize();
          p.g.position.addScaledVector(to, Math.min(dist, p.speed * dt));
          const target = Math.atan2(to.x, to.z);
          let d = target - p.g.rotation.y;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          p.g.rotation.y += d * Math.min(1, dt * 8);
        }
        swing(p, p.wait > 0 ? 0 : 1, time);
      } else {
        // idle: breathe, look around, small gestures
        swing(p, 0, time);
        const look = Math.sin(p.t * 0.5 + p.idx) * 0.35;
        p.body.rotation.y = look;
        p.arms[1].rotation.x = Math.max(0, Math.sin(p.t * 0.9 + p.idx * 2)) * -0.5;
      }
      p.ring.material.opacity = p === selected ? 0.95 + Math.sin(time * 6) * 0.05 : 0.6;
      p.ring.scale.setScalar(p === selected ? 1.25 + Math.sin(time * 4) * 0.08 : 1);
    }
  }
  function swing(p, k, time) {
    const s = Math.sin(p.t * 7) * 0.55 * k;
    p.legs[0].rotation.x = s;
    p.legs[1].rotation.x = -s;
    p.arms[0].rotation.x = -s * 0.8;
    if (k) p.arms[1].rotation.x = s * 0.8;
    p.body.position.y = k ? Math.abs(Math.sin(p.t * 7)) * 0.04 : Math.sin(p.t * 2 + p.idx) * 0.012;
    if (k) p.body.rotation.y = 0;
  }

  const isMob = () => innerWidth <= 820;
  const vo = { x: 0, y: 0, tx: 0, ty: 0 };
  function targetOffset() {
    vo.tx = isMob() ? 0 : selected ? 20 : -162;
    vo.ty = isMob() && selected ? Math.round(innerHeight * 0.25) : 0;
  }
  function home() {
    const { width: W, depth: D } = active;
    const mob = isMob() && W > D && innerHeight > innerWidth;
    const pol = 0.62;
    const aw = isMob() ? innerWidth : innerWidth - 324,
      ah = Math.max(150, innerHeight - (isMob() ? 140 : 90));
    const vf = THREE.MathUtils.degToRad(camera.fov),
      hf = 2 * Math.atan((Math.tan(vf / 2) * aw) / ah);
    const Sh = mob ? D + 4 : W + 4,
      Sv = mob ? W + 4 : D + 4;
    const dist =
      (Math.max(Sh / (2 * Math.tan(hf / 2)), (Sv * Math.cos(pol)) / (2 * Math.tan(vf / 2))) *
        innerHeight) /
        ah +
      (Sv / 2) * Math.sin(pol) +
      2;
    camera.far = Math.max(800, dist * 4);
    camera.updateProjectionMatrix();
    const t = new THREE.Vector3(0, 0, 0);
    const off = mob
      ? new THREE.Vector3(Math.sin(pol) * dist, Math.cos(pol) * dist, 0)
      : new THREE.Vector3(0, Math.cos(pol) * dist, Math.sin(pol) * dist);
    controls.maxDistance = Math.max(120, dist * 1.6);
    scene.fog.near = dist * 1.3;
    scene.fog.far = dist * 3;
    flyTo(t.clone().add(off), t);
  }

  /* picking */
  const ray = new THREE.Raycaster(),
    mv = new THREE.Vector2();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', (e) => {
    down = [e.clientX, e.clientY];
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    mv.set(((e.clientX - r.left) / r.width) * 2 - 1, (-(e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mv, camera);
    const hs = ray.intersectObjects(
      hitMeshes.filter((h) => h.userData.person.g.visible),
      false,
    );
    choose(hs[0]?.object.userData.person.st.id ?? null);
  });

  /* camera fly */
  let fly = null;
  function flyTo(pos, tgt, dur = 1.0) {
    if (reduced) {
      fly = null;
      camera.position.copy(pos);
      controls.target.copy(tgt);
      return;
    }
    fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, t: 0, dur };
  }

  const v3 = new THREE.Vector3();
  function updateTags() {
    const placed = [];
    // Keep the selected marker visible when projected labels overlap.
    function position(p) {
      const el = p.tag;
      if (!p.g.visible) {
        el.hidden = true;
        return;
      }
      p.g.getWorldPosition(v3);
      v3.y += 2.05;
      v3.project(camera);
      const x = (v3.x * 0.5 + 0.5) * innerWidth,
        y = (-v3.y * 0.5 + 0.5) * innerHeight;
      const pad = 22 + p.st.id.length * 3.5;
      el.hidden =
        Math.abs(v3.z) > 1 ||
        x < 0 ||
        x > innerWidth ||
        y < 0 ||
        y > innerHeight ||
        placed.some(([a, b, r]) => Math.abs(x - a) < pad + r && Math.abs(y - b) < 30);
      if (el.hidden) return;
      placed.push([x, y, pad]);
      el.style.transform =
        'translate(' +
        x +
        'px,' +
        y +
        'px) translate(-50%,-100%)' +
        (p === selected ? ' scale(1.08)' : '');
    }
    if (selected) position(selected);
    for (const p of people) if (p !== selected) position(p);
  }

  /* loop */
  function applyVO() {
    const w = innerWidth,
      h = innerHeight;
    if (vo.x || vo.y) camera.setViewOffset(w, h, vo.x, vo.y, w, h);
    else camera.clearViewOffset();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    targetOffset();
    vo.x = vo.tx;
    vo.y = vo.ty;
    applyVO();
  }
  addEventListener('resize', resize);
  resize();
  const clock = new THREE.Clock();
  function loop() {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05),
      time = clock.elapsedTime;
    if (fly) {
      fly.t += dt / fly.dur;
      const k = fly.t >= 1 ? 1 : 1 - Math.pow(1 - fly.t, 3);
      camera.position.lerpVectors(fly.p0, fly.p1, k);
      controls.target.lerpVectors(fly.t0, fly.t1, k);
      if (fly.t >= 1) fly = null;
    }
    targetOffset();
    if (Math.abs(vo.tx - vo.x) > 0.5 || Math.abs(vo.ty - vo.y) > 0.5) {
      vo.x += (vo.tx - vo.x) * Math.min(1, dt * 6);
      vo.y += (vo.ty - vo.y) * Math.min(1, dt * 6);
      applyVO();
    }
    if (!reduced) animPeople(dt, time);
    controls.update();
    renderer.render(scene, camera);
    updateTags();
  }
  camera.position.set(0, 90, 80);
  controls.target.set(0, 0, 1);

  controls.addEventListener('start', () => {
    fly = null;
  });
  addEventListener('resize', () => {
    if (!selected) home();
  });
  loop();
  return function update({ floor, visible, focus, move }) {
    active = floor;
    if (!floors[floor.id]) makeFloor(floor);
    for (const [id, group] of Object.entries(floors)) group.visible = id === floor.id;
    selected = null;
    for (const p of people) {
      p.g.visible = visible.has(p.st.id);
      p.paused = p.st.id === focus;
      p.tag.classList.toggle('sel', p.paused);
      if (p.paused) selected = p;
    }
    if (!move) return;
    home();
    if (!selected) return;
    const v = selected.g.position;
    const dir = camera.position.clone().sub(controls.target);
    dir.y = 0;
    if (dir.lengthSq() < 1) dir.set(0, 0, 1);
    dir.normalize().multiplyScalar(11);
    flyTo(new THREE.Vector3(v.x + dir.x, 12, v.z + dir.z), new THREE.Vector3(v.x, 1, v.z));
  };
}
