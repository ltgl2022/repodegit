/*
 * LTGL Records · estudio 3D · recorrido interactivo
 * Maqueta del estudio con cámara que viaja a cada lugar, contorno ácido al pasar,
 * barra ◀ Entrar ▶, teclado (← → Enter Esc), paneles con el contenido de la web
 * y paredes que se cortan solas según desde dónde mires (vista de maqueta).
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutlinePass } from 'three/addons/postprocessing/OutlinePass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildWorld, H } from './world.js';
import { createUI } from './ui.js';

const D2R = Math.PI / 180;
const ZONES = [
  { id: 'cabina' }, { id: 'noisebox' }, { id: 'aro' }, { id: 'pantalla' }, { id: 'escritorio' }, { id: 'silla' },
  { id: 'estanteria' }, { id: 'guitarras' }, { id: 'puerta', door: true },
  { id: 'recepcion' }, { id: 'barra' }, { id: 'tarifas' }, { id: 'demos' }, { id: 'puertaLiving', door: true },
];
const ORDER = ['cabina', 'noisebox', 'aro', 'pantalla', 'escritorio', 'silla', 'estanteria', 'guitarras', 'recepcion', 'barra', 'tarifas', 'demos'];
const OVERVIEW = {
  studio: { t: [1.8, 0.8, 1.45], az: -30, pol: 52, fit: [2.6, 2.3], azRange: 30, polMin: 34, polMax: 64 },
  living: { t: [0.3, 0.7, 5.45], az: 36, pol: 54, fit: [3.6, 2.9], azRange: 30, polMin: 36, polMax: 64 },
};
const STUB_K = 0.16 / H;

const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = (a) => ((a % 360) + 540) % 360 - 180;

export async function initStudio({ section, config = {}, reducedMotion = false, debug = false, immersive = false, onExit = null } = {}) {
  // immersive: el estudio ocupa toda la pantalla (Universo LTGL); onExit(sección?) vuelve a la web
  const data = config.estudio3d || {};
  const texts = {};
  ZONES.forEach((z) => { texts[z.id] = Object.assign({ lugar: z.id, titulo: z.id, bajada: '', seccion: '#inicio' }, (data.zonas || {})[z.id]); });
  const rooms = Object.assign({
    studio: { lugar: 'LTGL Records · Parque Chacabuco', titulo: 'El estudio', bajada: 'Tocá un objeto o usá las flechas para recorrerlo.' },
    living: { lugar: 'LTGL Records · Recepción', titulo: 'El living', bajada: 'Acá te recibimos antes y después de cada sesión.' },
  }, data.salas || {});

  const ui = createUI(section, {
    zones: Object.fromEntries(ZONES.map((z) => [z.id, z])),
    texts,
    links: config.links || {},
    videos: config.videos || [],
    embeds: config.embeds || {},
    onAction: (a, arg) => act(a, arg),
    immersive,
  });
  ui.setProgress(0.06);

  /* ---------- render ---------- */
  const canvas = ui.canvas;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const Q = { high: !coarse && !small, dpr: Math.min(window.devicePixelRatio || 1, coarse || small ? 1.5 : 1.75), minDpr: 0.75 };
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  } catch (err) {
    ui.fail();
    throw err;
  }
  renderer.setPixelRatio(Q.dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = Q.high;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0e0e10);
  scene.fog = new THREE.Fog(0x0e0e10, 22, 44);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.2;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 90);

  ui.setProgress(0.18);
  await new Promise((r) => requestAnimationFrame(r));
  const W = await buildWorld({});
  scene.add(W.root);
  ui.setProgress(0.62);

  if (Q.high) {
    [W.lights.key, W.lights.keyL].forEach((l) => {
      l.castShadow = true;
      l.shadow.mapSize.set(1024, 1024);
      l.shadow.bias = -0.0005;
      l.shadow.normalBias = 0.025;
      l.shadow.radius = 5;
      l.shadow.camera.near = 0.3;
      l.shadow.camera.far = 9;
    });
  }

  const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: Q.high ? 4 : 2 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const outline = new OutlinePass(new THREE.Vector2(2, 2), scene, camera);
  outline.edgeStrength = 3.4;
  outline.edgeGlow = 0.5;
  outline.edgeThickness = 1.3;
  outline.pulsePeriod = 0;
  outline.visibleEdgeColor.set(0xc6f432);
  outline.hiddenEdgeColor.set(0x3c4d0e);
  composer.addPass(outline);
  const bloom = new UnrealBloomPass(new THREE.Vector2(2, 2), 0.32, 0.45, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---------- estado y cámara ---------- */
  const size = { w: 1, h: 1 };
  const view = { t: new THREE.Vector3(), az: 0, pol: 50, dist: 8, fov: 32 };
  const goal = { t: new THREE.Vector3(), az: 0, pol: 50, dist: 8, fov: 32 };
  let limits = null;
  let tween = null;
  const off = { x: 0, y: 0 };
  const state = { mode: 'intro', room: 'living', selected: null, hover: null, focus: null, warm: false, lastInput: performance.now(), visible: true, ratio: 1 };
  const reduced = reducedMotion;

  function fovFor(aspect, focus) {
    if (focus) return aspect < 0.9 ? 52 : 40;
    return aspect < 0.75 ? 46 : aspect < 1.25 ? 38 : 32;
  }
  function overviewPose(room) {
    const o = OVERVIEW[room];
    const aspect = size.w / size.h;
    const fov = fovFor(aspect, false);
    const tv = Math.tan((fov * D2R) / 2);
    const k = aspect < 0.75 ? 0.86 : 1;
    const [hw, hh] = o.fit.map((v) => v * k);
    const dist = Math.max(hh / tv, hw / (tv * aspect)) * 1.04;
    return { t: new THREE.Vector3(...o.t), az: o.az, pol: o.pol, dist, fov, lim: { az0: o.az, azRange: o.azRange, polMin: o.polMin, polMax: o.polMax, distMin: dist * 0.72, distMax: dist * 1.22 } };
  }
  function focusPose(z) {
    const f = z.focus;
    const aspect = size.w / size.h;
    const fov = fovFor(aspect, true);
    const dist = f.dist * (aspect < 0.9 ? 1.18 : 1);
    return { t: f.t.clone(), az: f.az, pol: f.pol, dist, fov, lim: { az0: f.az, azRange: 20, polMin: f.pol - 12, polMax: Math.min(f.pol + 8, 88), distMin: dist * 0.75, distMax: dist * 1.2 } };
  }
  function setPose(p) {
    view.t.copy(p.t); view.az = p.az; view.pol = p.pol; view.dist = p.dist; view.fov = p.fov;
    goal.t.copy(p.t); goal.az = p.az; goal.pol = p.pol; goal.dist = p.dist; goal.fov = p.fov;
    limits = p.lim || null;
  }
  function goTo(p, dur = 1.4, done) {
    const from = { t: view.t.clone(), az: view.az, pol: view.pol, dist: view.dist, fov: view.fov };
    const daz = wrap(p.az - from.az);
    const travel = from.t.distanceTo(p.t);
    const lift = clamp(Math.abs(daz) / 180 * 1.6 + travel * 0.18, 0, 2.4);
    tween = { from, to: p, daz, lift, t0: performance.now(), dur: reduced ? Math.min(dur, 0.01) : dur, done };
    limits = p.lim || null;
  }
  function stepTween(now) {
    const k = Math.min(1, (now - tween.t0) / (tween.dur * 1000));
    const e = ease(k);
    const { from, to } = tween;
    const arc = Math.sin(Math.PI * e);
    view.t.lerpVectors(from.t, to.t, e);
    view.az = from.az + tween.daz * e;
    view.pol = lerp(from.pol, to.pol, e) - arc * tween.lift * 7;
    view.dist = lerp(from.dist, to.dist, e) + arc * tween.lift;
    view.fov = lerp(from.fov, to.fov, e);
    goal.t.copy(view.t); goal.az = view.az; goal.pol = view.pol; goal.dist = view.dist; goal.fov = view.fov;
    if (k >= 1) {
      const d = tween.done;
      tween = null;
      view.az = goal.az = wrap(to.az);
      if (d) d();
    }
  }

  /* ---------- navegación ---------- */
  const Z = W.zones;
  function zoneAt(id) { return Z[id]; }
  function updateBar() {
    const id = state.mode === 'focus' ? state.focus : state.hover || state.selected;
    if (id && texts[id]) {
      const t = texts[id];
      ui.setBar({ eyebrow: t.lugar, title: t.titulo, desc: t.bajada, go: Z[id].door ? t.titulo : 'Entrar' });
    } else {
      const r = rooms[state.room];
      ui.setBar({ eyebrow: r.lugar, title: r.titulo, desc: r.bajada, go: 'Empezar el recorrido' });
    }
    const out = state.hover || (state.mode !== 'focus' ? state.selected : null);
    outline.selectedObjects = out && Z[out] ? [Z[out].group] : [];
  }
  function select(id) {
    const z = zoneAt(id);
    if (!z) return;
    state.selected = id;
    if (z.room !== state.room && !z.door) { switchRoom(z.room, id); return; }
    updateBar();
  }
  function enter(id) {
    const z = zoneAt(id);
    if (!z) return;
    if (z.door) { switchRoom(z.door, null); return; }
    state.room = z.room;
    state.mode = 'focus';
    state.focus = id;
    state.selected = id;
    state.hover = null;
    ui.setMode('focus');
    ui.openPanel(id);
    updateBar();
    goTo(focusPose(z), 1.55);
  }
  function back() {
    if (state.mode !== 'focus') return;
    const hadFocus = section.querySelector('.room-panel').contains(document.activeElement);
    if (hadFocus) section.querySelector('.room-go').focus({ preventScroll: true });
    state.mode = 'overview';
    state.focus = null;
    ui.setMode('overview');
    ui.closePanel();
    updateBar();
    goTo(overviewPose(state.room), 1.3);
  }
  function switchRoom(room, selectId) {
    const was = state.room;
    state.room = room;
    state.mode = 'overview';
    state.focus = null;
    state.selected = selectId || null;
    ui.setMode('overview');
    ui.closePanel();
    updateBar();
    goTo(overviewPose(room), was === room ? 1.2 : 1.9);
  }
  function step(dir) {
    const cur = state.mode === 'focus' ? state.focus : state.selected;
    let i = ORDER.indexOf(cur);
    if (i < 0) i = dir > 0 ? ORDER.findIndex((id) => Z[id].room === state.room) : ORDER.length;
    else i += dir;
    const id = ORDER[(i + ORDER.length) % ORDER.length];
    if (state.mode === 'focus') enter(id); else select(id);
  }
  function goAction() {
    if (state.mode === 'intro') { skipIntro(); return; }
    if (state.mode === 'focus') return;
    const id = state.selected || state.hover;
    if (id) enter(id);
    else select(ORDER.find((z) => Z[z].room === state.room));
  }
  function scrollToSel(sel) {
    const t = document.querySelector(sel);
    if (t) t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  function act(a, arg) {
    state.lastInput = performance.now();
    if (state.mode === 'intro' && a !== 'skip') skipIntro();
    switch (a) {
      case 'pin': { const z = zoneAt(arg); if (!z) break; if (z.door) enter(arg); else if (state.mode === 'focus' || !coarse || state.selected === arg) enter(arg); else select(arg); break; }
      case 'go': goAction(); break;
      case 'prev': step(-1); break;
      case 'next': step(1); break;
      case 'back': back(); break;
      case 'light': state.warm = !state.warm; ui.setLight(state.warm); break;
      case 'index': if (onExit) onExit(); else scrollToSel('#inicio'); break;
      case 'section': if (onExit) onExit(arg); else scrollToSel(arg); break;
      case 'exit': if (onExit) onExit(); break;
      case 'skip': skipIntro(); break;
      default: break;
    }
  }

  /* ---------- puntero: arrastrar, tocar, pellizcar ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pointers = new Map();
  let drag = null;
  let pinch = null;
  let hoverXY = null;
  function isVisible(o) { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }
  function pick(x, y) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObject(W.root, true);
    for (const h of hits) {
      const o = h.object;
      if (!o.isMesh || !isVisible(o)) continue;
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (m && m.transparent && m.opacity < 0.5) continue;
      if (m && m.alphaTest > 0 && !o.userData.zone) continue;
      return o.userData.zone || null;
    }
    return null;
  }
  // en la página el gesto vertical hace scroll; a pantalla completa todo el gesto es del estudio
  canvas.style.touchAction = immersive ? 'none' : 'pan-y';
  canvas.addEventListener('pointerdown', (e) => {
    state.lastInput = performance.now();
    if (state.mode === 'intro') { skipIntro(); return; }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: goal.dist };
      drag = null;
      return;
    }
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, az: goal.az, pol: goal.pol, type: e.pointerType };
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (limits) goal.dist = clamp(pinch.dist * (pinch.d / Math.max(20, d)), limits.distMin, limits.distMax);
      return;
    }
    if (drag && drag.id === e.pointerId) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
      if (drag.moved > 5) {
        state.lastInput = performance.now();
        canvas.classList.add('is-dragging');
        const az = drag.az - dx * 0.22;
        goal.az = limits ? clamp(az, limits.az0 - limits.azRange, limits.az0 + limits.azRange) : az;
        if (drag.type === 'mouse' || immersive) { const pol = drag.pol - dy * 0.15; goal.pol = limits ? clamp(pol, limits.polMin, limits.polMax) : pol; }
      }
      return;
    }
    if (e.pointerType === 'mouse') hoverXY = [e.clientX, e.clientY];
  });
  const end = (e) => {
    pointers.delete(e.pointerId);
    if (pinch && pointers.size < 2) pinch = null;
    if (drag && drag.id === e.pointerId) {
      const tap = drag.moved <= 6 && e.type === 'pointerup';
      canvas.classList.remove('is-dragging');
      drag = null;
      if (tap) {
        const id = pick(e.clientX, e.clientY);
        if (id) act('pin', id);
      }
    }
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', () => { hoverXY = null; if (state.hover) { state.hover = null; updateBar(); } ui.setCursor(''); });
  canvas.addEventListener('wheel', (e) => {
    if (!limits || !(immersive || e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    goal.dist = clamp(goal.dist * (1 + e.deltaY * 0.0015), limits.distMin, limits.distMax);
  }, { passive: false });
  Object.entries(ui.pins).forEach(([id, b]) => {
    b.addEventListener('pointerenter', () => { if (state.mode !== 'intro') { state.hover = id; updateBar(); } });
    b.addEventListener('pointerleave', () => { if (state.hover === id) { state.hover = null; updateBar(); } });
    b.addEventListener('focus', () => { if (state.mode === 'overview') { state.selected = id; updateBar(); } });
  });

  /* ---------- teclado ---------- */
  function active() {
    if (!state.visible || state.ratio < 0.45) return false;
    const lb = document.getElementById('lightbox');
    if (lb && !lb.hidden) return false;
    const mm = document.getElementById('menu-movil');
    if (mm && !mm.hidden) return false;
    return true;
  }
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || !active() || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable], [role="tab"]')) return;
    state.lastInput = performance.now();
    if (e.key === 'ArrowRight') { e.preventDefault(); act('next'); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); act('prev'); }
    else if (e.key === 'Escape') {
      if (state.mode === 'focus') { e.preventDefault(); back(); }
      else if (onExit) { e.preventDefault(); onExit(); }
    }
    else if (e.key === 'Enter' && !(t && t.closest && t.closest('button, a'))) { e.preventDefault(); goAction(); }
  });

  /* ---------- tamaño y visibilidad ---------- */
  function resize() {
    // oculto (universo cerrado) no tiene tamaño: se conserva el último para no armar buffers vacíos
    if (!section.clientWidth || !section.clientHeight) return;
    size.w = section.clientWidth;
    size.h = section.clientHeight;
    renderer.setSize(size.w, size.h, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(size.w, size.h);
    camera.aspect = size.w / size.h;
    if (!tween && state.mode === 'overview') {
      const p = overviewPose(state.room);
      goal.dist = p.dist; goal.fov = p.fov; limits = p.lim;
    } else if (!tween && state.mode === 'focus' && state.focus) {
      const p = focusPose(Z[state.focus]);
      goal.dist = p.dist; goal.fov = p.fov; limits = p.lim;
    }
  }
  new ResizeObserver(resize).observe(section);
  resize();

  let running = false;
  let raf = 0;
  let last = performance.now();
  function setRunning(on) {
    if (on && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    else if (!on && running) { running = false; cancelAnimationFrame(raf); }
  }
  new IntersectionObserver(([e]) => {
    state.visible = e.isIntersecting;
    state.ratio = e.intersectionRatio;
    setRunning(state.visible && !document.hidden);
  }, { threshold: [0, 0.25, 0.45, 0.7, 1] }).observe(section);
  document.addEventListener('visibilitychange', () => setRunning(state.visible && !document.hidden));

  /* ---------- cuadro a cuadro ---------- */
  const tmp = new THREE.Vector3();
  const tmpC = new THREE.Color();
  const proj = new THREE.Vector3();
  let ledBase = 2.2;
  let swayPhase = 0;
  const perf = { acc: 0, n: 0, cool: 0 };

  function applyLights(dt) {
    const m = W.modes[state.warm ? 'calida' : 'violeta'];
    const k = 1 - Math.exp(-dt * 3);
    ['ceil', 'shelf', 'booth', 'key', 'doorS', 'doorL', 'lamp'].forEach((n) => {
      const L = W.lights[n];
      L.color.lerp(tmpC.setHex(m[n][0]), k);
      L.intensity += (m[n][1] - L.intensity) * k;
    });
    W.lights.hemi.color.lerp(tmpC.setHex(m.hemi[0]), k);
    W.lights.hemi.intensity += (m.hemi[1] - W.lights.hemi.intensity) * k;
    W.K.glow.ceilStudio.emissive.lerp(tmpC.setHex(m.ceilGlow), k);
    const nm = W.K.m.neonLime;
    nm.emissiveIntensity += (m.neon - nm.emissiveIntensity) * k;
    W.K.m.neonPeg.emissiveIntensity = nm.emissiveIntensity;
    ledBase += (m.led - ledBase) * k;
  }

  function updateWalls(dt) {
    const cp = camera.position;
    for (const w of W.walls) {
      const mine = w.normals[state.room];
      let target;
      if (mine) target = tmp.copy(cp).sub(w.center).dot(mine) > 0.02 ? 1 : 0;
      else target = 1; // paredes de la otra sala: bajas, como en una maqueta
      w.k += (target - w.k) * (1 - Math.exp(-dt * 10));
      if (Math.abs(target - w.k) < 0.003) w.k = target;
      w.full.scale.y = 1 - w.k * (1 - STUB_K);
      w.full.visible = w.k < 0.985;
      w.stub.visible = w.k > 0.5;
      w.attach.visible = w.k < 0.5;
    }
    for (const r of Object.values(W.rooms)) {
      const inside = cp.x > r.min.x && cp.x < r.max.x && cp.z > r.min.z && cp.z < r.max.z && cp.y < H - 0.06;
      if (r.isIn !== inside) { r.isIn = inside; r.inside.forEach((o) => { o.visible = inside; }); }
    }
  }

  function updatePins() {
    const show = state.mode === 'overview';
    const list = [];
    for (const z of ZONES) {
      const zz = Z[z.id];
      let ok = show && zz.room === state.room;
      let x = 0, y = 0;
      if (ok) {
        proj.copy(zz.anchor).project(camera);
        ok = proj.z < 1 && Math.abs(proj.x) < 1.05 && Math.abs(proj.y) < 1.05;
        x = (proj.x * 0.5 + 0.5) * size.w;
        y = (-proj.y * 0.5 + 0.5) * size.h;
      }
      list.push({ id: z.id, x, y, show: ok, on: state.selected === z.id, hover: state.hover === z.id });
    }
    ui.placePins(list, size.w);
  }

  function frame(now, dt) {
    if (tween) stepTween(now);
    else {
      // vaivén suave cuando nadie toca nada
      if (state.mode === 'overview' && !reduced && limits && now - state.lastInput > 6000 && !drag) {
        swayPhase += dt * 0.32;
        goal.az = limits.az0 + Math.sin(swayPhase) * 5;
      }
      const k = 1 - Math.exp(-dt * 6.5);
      view.t.lerp(goal.t, k);
      view.az += wrap(goal.az - view.az) * k;
      view.pol += (goal.pol - view.pol) * k;
      view.dist += (goal.dist - view.dist) * k;
      view.fov += (goal.fov - view.fov) * k;
    }
    const pol = view.pol * D2R, az = view.az * D2R;
    camera.position.set(
      view.t.x + view.dist * Math.sin(pol) * Math.sin(az),
      view.t.y + view.dist * Math.cos(pol),
      view.t.z + view.dist * Math.sin(pol) * Math.cos(az),
    );
    camera.lookAt(view.t);
    camera.fov = view.fov;
    // corrimiento para que el objeto quede en el espacio libre (panel o barra)
    // (en la vista general el corrimiento es fijo: si dependiera del largo del texto, la escena saltaría bajo el mouse)
    const ps = ui.panelSize();
    const tx = state.mode === 'focus' ? ps.x / 2 : 0;
    const ty = state.mode === 'focus' ? ps.y / 2 : state.mode === 'overview' ? clamp(size.h * 0.055, 24, 60) : 0;
    const ko = 1 - Math.exp(-dt * 6);
    off.x += (tx - off.x) * ko;
    off.y += (ty - off.y) * ko;
    if (Math.abs(off.x) + Math.abs(off.y) > 0.5) camera.setViewOffset(size.w, size.h, off.x, off.y, size.w, size.h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();

    updateWalls(dt);
    applyLights(dt);

    // vida: platos, LEDs al pulso de 124 BPM
    W.anim.jogs.forEach((j) => { j.rotation.y += dt * 0.5; });
    W.anim.platters.forEach((p) => { p.rotation.y -= dt * 3.5; });
    const beat = 60 / 124;
    const pulse = reduced ? 0.4 : Math.exp(-((now / 1000) % beat) / beat * 5);
    W.anim.leds.forEach((m) => { m.emissiveIntensity = ledBase * (0.78 + 0.22 * pulse); });

    if (hoverXY && !drag && state.mode !== 'intro') {
      const id = pick(hoverXY[0], hoverXY[1]);
      hoverXY = null;
      if (id !== state.hover) { state.hover = id; updateBar(); }
      ui.setCursor(id ? 'pointer' : 'grab');
    }
    outline.pulsePeriod = state.hover ? 0 : 2.4;
    updatePins();
    composer.render(dt);

    // calidad adaptativa
    if (!tween) {
      perf.acc += dt; perf.n++;
      if (perf.n >= 90) {
        const avg = perf.acc / perf.n;
        perf.acc = 0; perf.n = 0;
        if (avg > 1 / 26 && now > perf.cool) {
          perf.cool = now + 3000;
          const dpr = renderer.getPixelRatio();
          if (dpr > Q.minDpr + 0.01) { renderer.setPixelRatio(Math.max(Q.minDpr, dpr - 0.25)); resize(); }
          else if (bloom.enabled) { bloom.enabled = false; renderer.shadowMap.enabled = false; }
        }
      }
    }
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    frame(now, dt);
  }

  /* ---------- arranque: del living a la cabina ---------- */
  ui.setProgress(0.8);
  setPose({ t: new THREE.Vector3(0.6, 1.25, 3.3), az: 3, pol: 86, dist: 4.25, fov: 50, lim: null });
  frame(performance.now(), 0.016);
  if (renderer.compileAsync) { try { await renderer.compileAsync(scene, camera); } catch (e) { /* sigue */ } }
  ui.setProgress(1);
  ui.ready();
  setRunning(state.visible && !document.hidden);
  updateBar();

  let introTimer = 0;
  let introStart = 0;
  function finishIntro() {
    state.mode = 'overview';
    state.room = 'studio';
    ui.intro(false);
    ui.setMode('overview');
    updateBar();
  }
  function skipIntro() {
    if (state.mode !== 'intro') return;
    clearTimeout(introTimer);
    state.room = 'studio';
    if (tween) tween.t0 = -1e9; else { setPose(overviewPose('studio')); finishIntro(); }
  }
  ui.setMode('intro');
  if (reduced) {
    setPose(overviewPose('studio'));
    finishIntro();
  } else {
    introTimer = setTimeout(() => { state.room = 'studio'; }, 1650);
    introStart = setTimeout(() => goTo(overviewPose('studio'), 3.6, () => { clearTimeout(introTimer); finishIntro(); }), 500);
  }

  const api = {
    enter, back, select, switchRoom,
    // entrar directo a una zona (por ejemplo desde «Mirala en el universo 3D» de la web)
    visit(id) {
      const z = zoneAt(id);
      if (!z || z.door) return;
      if (state.mode === 'intro') { clearTimeout(introStart); clearTimeout(introTimer); tween = null; finishIntro(); }
      state.lastInput = performance.now();
      enter(id);
    },
    setView(o) { Object.assign(view, o); Object.assign(goal, o); if (o.t) { view.t = o.t.clone(); goal.t = o.t.clone(); } },
    setWarm(on) { state.warm = !!on; ui.setLight(state.warm); },
    state, view, camera, W, renderer, pick,
    pickDebug(x, y) { const r = canvas.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.intersectObject(W.root, true).slice(0, 6).map((h) => [h.object.name || h.object.type, h.object.userData.zone || '', isVisible(h.object), Math.round(h.distance * 100) / 100, (Array.isArray(h.object.material) ? h.object.material[0] : h.object.material).transparent]); },
    stats() { renderer.info.autoReset = false; renderer.info.reset(); renderer.render(scene, camera); const r = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures, programs: renderer.info.programs.length }; renderer.info.autoReset = true; return r; },
    frameNow() { frame(performance.now(), 0.016); },
    setDpr(v) { perf.cool = Infinity; renderer.setPixelRatio(v); resize(); },
  };
  if (debug) window.__studio = api;
  return api;
}
