/* LTGL Records · interacciones del sitio */
const C = window.LTGL || {};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
document.documentElement.classList.add('js');

/* ---------- navegación, progreso, menú ---------- */
const nav = $('#nav');
const bar = $('#progress-bar');
function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle('is-solid', y > 40);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const links = $$('#nav-links a');
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach((s) => spy.observe(s));

const burger = $('#burger');
const menu = $('#menu-movil');
function setMenu(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  menu.hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
  nav.classList.toggle('is-solid', open || window.scrollY > 40);
}
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });

/* ---------- aparición, contadores, parallax, tilt ---------- */
const rv = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } });
}, { threshold: 0.12 });
$$('.reveal').forEach((el) => rv.observe(el));

const counter = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    counter.unobserve(e.target);
    const el = e.target;
    const end = Number(el.dataset.count);
    const pre = el.dataset.prefix || '';
    if (reduced) { el.textContent = pre + end; return; }
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / 1400);
      el.textContent = pre + Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}, { threshold: 0.6 });
$$('[data-count]').forEach((el) => counter.observe(el));

const para = $$('[data-parallax]');
if (para.length && !reduced) {
  let ticking = false;
  const run = () => {
    ticking = false;
    const vh = window.innerHeight;
    para.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const k = Number(el.dataset.parallax) || 0.05;
      el.style.transform = `translateY(${((r.top + r.height / 2) - vh / 2) * k}px)`;
    });
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  run();
}

if (finePointer && !reduced) {
  $$('.tilt').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.classList.add('is-tilting');
      el.style.setProperty('--ry', `${x * 9}deg`);
      el.style.setProperty('--rx', `${-y * 9}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-tilting');
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--rx', '0deg');
    });
  });
}

/* ---------- reproductor persistente ---------- */
const player = $('#player');
const frame = $('#player-frame');
const ptitle = $('#player-title');
const pyt = $('#player-yt');
const pmin = $('#player-min');
function playVideo(v) {
  if (!v) return;
  const start = v.start ? `&start=${v.start}` : '';
  frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0&modestbranding=1${start}" title="${escapeHtml(v.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  ptitle.textContent = v.t;
  pyt.href = `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}${v.start ? '&t=' + v.start + 's' : ''}`;
  player.hidden = false;
  player.classList.remove('is-min');
  pmin.setAttribute('aria-expanded', 'true');
  $$('.vcard').forEach((c) => c.classList.toggle('is-playing', c.dataset.id === v.id));
}
pmin.addEventListener('click', () => {
  const min = player.classList.toggle('is-min');
  pmin.setAttribute('aria-expanded', String(!min));
  pmin.textContent = min ? '+' : '–';
  pmin.setAttribute('aria-label', min ? 'Expandir reproductor' : 'Minimizar reproductor');
});
$('#player-close').addEventListener('click', () => {
  frame.innerHTML = '';
  player.hidden = true;
  $$('.vcard').forEach((c) => c.classList.remove('is-playing'));
});
document.addEventListener('ltgl:play', (e) => {
  const v = (C.videos || []).find((x) => x.id === (e.detail && e.detail.id));
  if (!v) return;
  e.preventDefault();
  playVideo(v);
});
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- videos ---------- */
const TAG = { house: 'House', breaks: 'Breaks', techno: 'Techno', dnb: 'Drum & Bass', world: 'World Music', hiphop: 'Hip Hop', sesiones: 'LTGL Sessions', lrs: 'Live Raw Sessions', streams: 'Streaming Sessions', destacados: 'Destacado' };
const videos = (C.videos || []).slice();
const grid = $('#video-grid');
if (grid) {
  videos.forEach((v) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'vcard';
    b.dataset.id = v.id;
    b.dataset.cat = v.cat.join(' ');
    b.innerHTML = `<span class="vcard-thumb"><img src="https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span class="vcard-play" aria-hidden="true"></span></span><span class="vcard-t">${escapeHtml(v.t)}</span><span class="vcard-tags">${v.cat.map((c) => TAG[c] || c).join(' · ')}</span>`;
    b.setAttribute('aria-label', `Reproducir: ${v.t}`);
    b.addEventListener('click', () => playVideo(v));
    grid.appendChild(b);
  });
  // primero 8; el resto con «Ver todos»
  const LIMIT = 8;
  const cards = $$('.vcard', grid);
  const more = document.createElement('button');
  more.type = 'button';
  more.className = 'btn btn-line more';
  more.textContent = `Ver todos los videos (${cards.length})`;
  grid.after(more);
  let expanded = false;
  function applyLimit(all) {
    cards.forEach((c, i) => c.classList.toggle('is-extra', all && !expanded && i >= LIMIT));
    more.hidden = !all || expanded || cards.length <= LIMIT;
  }
  more.addEventListener('click', () => { expanded = true; applyLimit(true); cards[LIMIT] && cards[LIMIT].focus(); });
  applyLimit(true);
  $('#filters').addEventListener('click', (e) => {
    const f = e.target.closest('.filter');
    if (!f) return;
    $$('#filters .filter').forEach((x) => { const on = x === f; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
    const k = f.dataset.f;
    cards.forEach((c) => { c.hidden = k !== 'all' && !c.dataset.cat.split(' ').includes(k); });
    applyLimit(k === 'all');
  });
}

/* ---------- tempo: BPM, género y logo ---------- */
const GENRES = [
  [70, 99, 'Hip Hop · World Music'],
  [100, 123, 'Deep & Progressive House'],
  [124, 129, 'House & Breaks'],
  [130, 137, 'Breakbeat & Electro'],
  [138, 149, 'Techno'],
  [150, 164, 'Hard Techno'],
  [165, 200, 'Drum & Bass'],
];
const bpmIn = $('#bpm');
const bpmOut = $('#bpm-out');
const bpmGenre = $('#bpm-genre');
const hero = $('#inicio');
let bpm = Number(bpmIn.value);
let logo = null;
let pick = 0;
function genreOf(v) { const g = GENRES.find(([a, b]) => v >= a && v <= b); return g ? g[2] : ''; }
function setBpm(v) {
  bpm = Number(v);
  bpmOut.textContent = `${bpm} BPM`;
  bpmGenre.textContent = genreOf(bpm);
  bpmIn.style.setProperty('--fill', `${((bpm - 70) / 110) * 100}%`);
  if (logo) logo.setBpm(bpm);
}
bpmIn.addEventListener('input', () => { setBpm(bpmIn.value); pick = 0; });
setBpm(bpm);
$('#bpm-play').addEventListener('click', () => {
  const ranked = videos.filter((v) => v.bpm).sort((a, b) => Math.abs(a.bpm - bpm) - Math.abs(b.bpm - bpm));
  const near = ranked.filter((v) => Math.abs(v.bpm - bpm) <= Math.abs(ranked[0].bpm - bpm) + 4);
  playVideo(near[pick % near.length]);
  pick++;
  if (logo) logo.drop();
});

// pulso visual sincronizado con el BPM (halo y punto del tempo)
let heroVisible = true;
let uniOpen = false; // universo 3D abierto (tapa la portada)
new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; if (heroVisible) requestAnimationFrame(pulse); }).observe(hero);
const t0 = performance.now();
function pulse(now) {
  if (!heroVisible || document.hidden || uniOpen) return;
  const beat = 60 / bpm;
  const phase = (((now - t0) / 1000) % beat) / beat;
  hero.style.setProperty('--pulse', reduced ? '0.4' : Math.exp(-phase * 7).toFixed(3));
  if (!reduced) requestAnimationFrame(pulse);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(pulse); });
requestAnimationFrame(pulse);

// logo 3D (con el video original de respaldo si no hay WebGL)
function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(window.WebGL2RenderingContext && c.getContext('webgl2')) || !!c.getContext('webgl'); } catch (e) { return false; }
}
function showVideoFallback() {
  const v = $('#logo-video');
  $('#logo3d').remove();
  $('#logo-hint').textContent = 'El logo de LTGL Records';
  v.hidden = false;
  if (!reduced) { v.preload = 'auto'; v.play().catch(() => {}); }
}
function loadLogo() {
  import('./logo3d.js')
    .then((m) => m.initLogo3D({ canvas: $('#logo3d'), svgUrl: 'assets/brand/isotipo.svg', bpm, reducedMotion: reduced }))
    .then((ctrl) => { logo = ctrl; logo.setBpm(bpm); if (uniOpen && logo.setHold) logo.setHold(true); if (location.search.includes('debug')) window.__ltglLogo = ctrl; })
    .catch((err) => { console.warn('Logo 3D no disponible:', err); showVideoFallback(); });
}
const webgl = hasWebGL();
// quien entra directo al universo (ltglrecords.com/#universo) arma el logo recién al volver a la web
let logoPending = false;
if (!webgl) showVideoFallback();
else if (location.hash === '#universo' && $('#universo')) logoPending = true;
else loadLogo();

/* ---------- Universo LTGL: el estudio en 3D, opcional y a pantalla completa ---------- */
const uni = $('#universo');
// todo lo de la web queda inerte mientras el universo está abierto (menos el reproductor y el visor de fotos)
const uniShell = [...document.body.children].filter((n) => !['universo', 'player', 'lightbox'].includes(n.id) && n.tagName !== 'SCRIPT');
let uniApp = null;
let uniReturn = null;
let uniTimer = 0;
function openUniverse() {
  if (uniOpen) return;
  uniOpen = true;
  clearTimeout(uniTimer);
  if (!menu.hidden) setMenu(false);
  uni.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => uni.classList.add('is-open')));
  document.documentElement.classList.add('in-universe');
  uniShell.forEach((n) => { n.inert = true; });
  if (logo && logo.setHold) logo.setHold(true);
  uni.focus({ preventScroll: true });
  if (!uniApp) {
    // el estudio se descarga y se arma recién la primera vez que alguien entra (si falla, se reintenta la próxima)
    uni.classList.remove('is-failed');
    uniApp = import('./studio3d.js')
      .then((m) => m.initStudio({ section: $('.room', uni), config: C, reducedMotion: reduced, debug: location.search.includes('debug'), immersive: true, onExit: leaveUniverse }))
      .catch((err) => { console.warn('Universo 3D no disponible:', err); uni.classList.add('is-failed'); uniApp = null; });
  }
}
function closeUniverse(restoreFocus = true) {
  if (!uniOpen) return;
  uniOpen = false;
  uni.classList.remove('is-open');
  document.documentElement.classList.remove('in-universe');
  uniShell.forEach((n) => { n.inert = false; });
  if (logo && logo.setHold) logo.setHold(false);
  if (logoPending) { logoPending = false; loadLogo(); }
  requestAnimationFrame(pulse);
  uniTimer = setTimeout(() => { if (!uniOpen) uni.hidden = true; }, reduced ? 0 : 360);
  const r = uniReturn;
  uniReturn = null;
  if (restoreFocus && r && r.isConnected) r.focus({ preventScroll: true });
}
// salir: con una sección (desde un panel) baja hasta ella; sin sección vuelve adonde estaba
function leaveUniverse(sel) {
  if (!uniOpen) return;
  if (sel) {
    history.replaceState(null, '', sel);
    closeUniverse(false);
    const t = document.querySelector(sel);
    if (t) t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  } else if (history.state && history.state.ltglUniverse) {
    history.back(); // lo cierra el popstate, así el botón «atrás» queda limpio
  } else {
    history.replaceState(null, '', location.pathname + location.search);
    closeUniverse();
  }
}
// el hash manda: #universo abre; atrás, adelante o un enlace interno desde adentro, cierran
function syncUniverse() {
  if (location.hash === '#universo') { openUniverse(); return; }
  if (!uniOpen) return;
  let t = null;
  try { t = location.hash.length > 1 ? document.querySelector(location.hash) : null; } catch (e) { t = null; }
  closeUniverse(!t);
  if (t) t.scrollIntoView({ block: 'start' });
}
if (uni && webgl) {
  document.addEventListener('click', (e) => {
    const go = e.target.closest('[data-universe]');
    if (go) {
      e.preventDefault();
      const zone = go.dataset.universeZone; // por ejemplo «noisebox»: entra directo a ese lugar
      if (!uniOpen) {
        uniReturn = go.closest('.uni-media') ? $('#universo-ltgl .btn-acid') : go;
        if (location.hash !== '#universo') history.pushState({ ltglUniverse: 1 }, '', '#universo');
        openUniverse();
      }
      if (zone && uniApp) uniApp.then((api) => { if (api && api.visit) api.visit(zone); });
      return;
    }
    if (e.target.closest('[data-universe-exit]')) { e.preventDefault(); leaveUniverse(); }
  });
  window.addEventListener('popstate', syncUniverse);
  window.addEventListener('hashchange', syncUniverse);
  if (location.hash === '#universo') openUniverse();
} else {
  // sin WebGL la web queda exactamente como siempre
  $$('[data-universe-ui]').forEach((n) => n.remove());
  if (uni) uni.remove();
}

/* ---------- escuchá: pestañas y reproductores ---------- */
const E = C.embeds || {};
const EMBEDS = {
  spotify: () => `
    <iframe src="${E.spotifyArtista}" height="352" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" title="LTGL en Spotify"></iframe>
    <iframe src="${E.spotifyPlaylist}" height="352" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" title="Playlist de LTGL en Spotify"></iframe>`,
  soundcloud: () => `
    <iframe class="full" src="${E.soundcloudPerfil}" height="420" loading="lazy" allow="autoplay" title="LTGL en SoundCloud"></iframe>
    <iframe class="full" src="${E.soundcloudKura}" height="300" loading="lazy" allow="autoplay" title="KURA en SoundCloud"></iframe>`,
  youtube: () => `
    <iframe class="full" src="${E.youtubeCanal}" style="aspect-ratio:16/9;height:auto" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Últimos videos de LTGL Records en YouTube"></iframe>`,
};
function mountEmbeds(key) {
  const box = $(`[data-embeds="${key}"]`);
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  box.innerHTML = EMBEDS[key]();
}
const tabs = $$('.tab');
function selectTab(tab, focus) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    $('#' + t.getAttribute('aria-controls')).hidden = !on;
  });
  mountEmbeds(tab.id.replace('tab-', ''));
  if (focus) tab.focus();
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => selectTab(t));
  t.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      selectTab(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
    }
  });
});
new IntersectionObserver(([e], obs) => {
  if (e.isIntersecting) { mountEmbeds('spotify'); obs.disconnect(); }
}, { rootMargin: '600px 0px' }).observe($('#escucha'));

/* ---------- visor de fotos ---------- */
const lb = $('#lightbox');
const lbImg = $('#lb-img');
const lbCap = $('#lb-cap');
let lbList = [];
let lbIdx = 0;
let lbReturn = null;
function lbShow(i) {
  lbIdx = (i + lbList.length) % lbList.length;
  const it = lbList[lbIdx];
  lbImg.src = it.src;
  lbImg.alt = it.alt;
  lbCap.textContent = it.cap;
  $('#lb-prev').hidden = $('#lb-next').hidden = lbList.length < 2;
}
function lbOpen(list, i, from) {
  lbList = list; lbReturn = from;
  lbShow(i);
  lb.hidden = false;
  document.body.style.overflow = 'hidden';
  $('#lb-close').focus();
}
function lbClose() {
  lb.hidden = true;
  lbImg.removeAttribute('src');
  document.body.style.overflow = '';
  if (lbReturn) lbReturn.focus();
}
document.addEventListener('click', (e) => {
  const z = e.target.closest('.zoom');
  if (!z || z.closest('.rail.was-dragged')) return;
  const group = z.closest('[data-rail], .feat-media, .stack') || z.parentElement;
  const all = $$('.zoom', group);
  const list = all.map((b) => ({ src: b.dataset.zoom, cap: b.dataset.caption || '', alt: $('img', b).alt }));
  lbOpen(list, all.indexOf(z), z);
});
$('#lb-close').addEventListener('click', lbClose);
$('#lb-prev').addEventListener('click', () => lbShow(lbIdx - 1));
$('#lb-next').addEventListener('click', () => lbShow(lbIdx + 1));
lb.addEventListener('click', (e) => { if (e.target === lb) lbClose(); });
document.addEventListener('keydown', (e) => {
  if (lb.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); lbClose(); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); lbShow(lbIdx - 1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); lbShow(lbIdx + 1); }
  if (e.key === 'Tab') { // mantener el foco adentro
    const f = $$('button:not([hidden])', lb);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ---------- carriles de fotos: arrastrar con el mouse ---------- */
$$('[data-rail]').forEach((rail) => {
  let down = false, sx = 0, sl = 0, moved = 0;
  rail.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft;
    rail.classList.remove('was-dragged');
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - sx;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 5) { rail.classList.add('is-dragging'); rail.scrollLeft = sl - dx; }
  });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    rail.classList.remove('is-dragging');
    if (moved > 5) { rail.classList.add('was-dragged'); setTimeout(() => rail.classList.remove('was-dragged'), 60); }
  });
});

/* ---------- merch en 3D ---------- */
const stage = $('.c3-stage');
const ring = $('#c3-ring');
if (stage && ring) {
  const items = $$('figure', ring);
  const n = items.length;
  const step = 360 / n;
  let rot = 0, vel = 0, dragging = false, lastX = 0, moved = 0, visible = false, idle = 0;
  function layout() {
    const w = ring.clientWidth;
    const radius = Math.round((w / 2) / Math.tan(Math.PI / n) * 1.18);
    items.forEach((f, i) => { f.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`; });
    ring.style.setProperty('--r', radius + 'px');
    draw();
  }
  function draw() {
    const radius = parseFloat(ring.style.getPropertyValue('--r')) || 400;
    ring.style.transform = `translateZ(${-radius}px) rotateY(${rot}deg)`;
  }
  function loop() {
    if (!visible) return;
    if (!dragging) {
      if (Math.abs(vel) > 0.02) { rot += vel; vel *= 0.94; idle = 0; }
      else if (!reduced) { idle++; if (idle > 90) rot -= 0.06; }
    }
    draw();
    requestAnimationFrame(loop);
  }
  stage.addEventListener('pointerdown', (e) => { dragging = true; moved = 0; lastX = e.clientX; vel = 0; stage.setPointerCapture(e.pointerId); stage.classList.add('is-dragging'); });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
    rot += dx * 0.25; vel = dx * 0.25; draw();
  });
  const release = (e) => {
    if (!dragging) return;
    dragging = false; stage.classList.remove('is-dragging');
    if (moved < 6 && e && e.type === 'pointerup') {
      // tocar una foto la abre en grande
      const els = document.elementsFromPoint(e.clientX, e.clientY);
      const fig = els.find((x) => x.tagName === 'FIGURE' && ring.contains(x));
      if (fig) {
        const list = items.map((f) => { const im = $('img', f); return { src: im.dataset.full || im.getAttribute('src'), alt: im.alt, cap: $('figcaption', f).textContent }; });
        lbOpen(list, items.indexOf(fig), $('#c3-next'));
      }
    }
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', () => { dragging = false; stage.classList.remove('is-dragging'); });
  const snap = (dir) => { const target = Math.round(rot / step) * step + dir * step; const from = rot; const t1 = performance.now(); idle = 0; const ani = (now) => { const p = Math.min(1, (now - t1) / 450); rot = from + (target - from) * (1 - Math.pow(1 - p, 3)); draw(); if (p < 1) requestAnimationFrame(ani); }; requestAnimationFrame(ani); };
  $('#c3-prev').addEventListener('click', () => snap(1));
  $('#c3-next').addEventListener('click', () => snap(-1));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(loop); }).observe(stage);
  new ResizeObserver(layout).observe(ring);
  layout();
}

/* ---------- tienda de merch: pago con Mercado Pago y entrega por mensaje ---------- */
const buy = $('#compra');
if (buy && typeof buy.showModal === 'function') {
  const shopCfg = C.tienda || {};
  const L = C.links || {};
  let cur = null;
  let opener = null;
  // el mensaje lleva la prenda y el talle, así el comprobante llega con todo lo necesario
  const refresh = () => {
    if (!cur) return;
    const size = $('input[name="talle"]:checked', buy);
    const t = size ? ` (talle ${size.value})` : '';
    const text = cur.mp
      ? `Hola LTGL Records! Compré por Mercado Pago: ${cur.name}${t}. Te paso el comprobante${cur.sizes && !size ? ' y el talle' : ''} para coordinar la entrega.`
      : `Hola LTGL Records! Quiero comprar: ${cur.name}${t}. ¿Me pasás precio, talles y entrega?`;
    const wa = $('.buy-wa', buy);
    if (L.whatsapp) wa.href = `${L.whatsapp}?text=${encodeURIComponent(text)}`;
    wa.hidden = !L.whatsapp;
    const mail = $('.buy-mail', buy);
    const subject = `${cur.mp ? 'Compra' : 'Consulta'} de merch: ${cur.name}${t}`;
    if (L.email) mail.href = `mailto:${L.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    mail.hidden = !L.email;
  };
  const openBuy = (p, from) => {
    const cfg = shopCfg[p.dataset.prod] || {};
    const sizes = Array.isArray(cfg.talles) ? cfg.talles.filter(Boolean).map(String) : [];
    cur = { name: $('.shop-name', p).textContent.trim(), mp: String(cfg.mp || '').trim(), sizes: sizes.length > 0 };
    opener = from;
    buy.classList.remove('is-paid');
    $('.buy-img', buy).src = $('.shop-img img', p).getAttribute('src');
    $('.buy-line', buy).textContent = $('.shop-line', p).textContent;
    $('.buy-name', buy).textContent = cur.name;
    const pr = $('.buy-price', buy);
    pr.textContent = cfg.precio || '';
    pr.hidden = !cfg.precio;
    const list = $('.buy-size-list', buy);
    list.textContent = '';
    sizes.forEach((s) => {
      const lab = document.createElement('label');
      const inp = document.createElement('input');
      inp.type = 'radio'; inp.name = 'talle'; inp.value = s;
      const sp = document.createElement('span');
      sp.textContent = s;
      lab.append(inp, sp);
      list.appendChild(lab);
    });
    $('.buy-sizes', buy).hidden = !sizes.length;
    $('.buy-step-pay', buy).hidden = !cur.mp;
    if (cur.mp) $('.buy-mp', buy).href = cur.mp;
    $('.buy-after', buy).innerHTML = cur.mp
      ? '<b>2</b>Mandanos el comprobante y coordinamos la entrega:'
      : 'Esta prenda todavía no tiene link de pago. Escribinos y te pasamos precio, talles y entrega:';
    refresh();
    document.documentElement.classList.add('buy-open');
    buy.showModal();
  };
  $$('.shop-item[data-prod]').forEach((p) => {
    const cfg = shopCfg[p.dataset.prod] || {};
    const pr = $('.shop-price', p);
    if (cfg.precio && pr) { pr.textContent = cfg.precio; pr.hidden = false; }
    const b = $('.shop-buy', p);
    if (b) b.addEventListener('click', (e) => { e.preventDefault(); openBuy(p, b); });
  });
  buy.addEventListener('change', refresh);
  $('.buy-mp', buy).addEventListener('click', () => buy.classList.add('is-paid'));
  // tocar afuera del cuadro lo cierra
  buy.addEventListener('click', (e) => {
    if (e.target !== buy) return;
    const r = buy.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) buy.close();
  });
  buy.addEventListener('close', () => {
    document.documentElement.classList.remove('buy-open');
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  });
}

/* ---------- paquetes → WhatsApp ---------- */
$$('.pack').forEach((p) => {
  p.addEventListener('click', () => {
    const msg = `Hola LTGL Records! Quiero consultar por el paquete «${p.dataset.pack}».`;
    window.open(`${C.links.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
});

/* ---------- Instagram ---------- */
const feed = $('#ig-feed');
$$('a', feed).forEach((a) => { a.dataset.handle = a.href.includes('ltgl___') ? '@ltgl___ ↗' : '@ltgl.records ↗'; });
const feeds = Object.entries(C.instagramFeeds || {}).filter(([, url]) => url);
if (feeds.length) {
  Promise.all(feeds.map(([who, url]) => fetch(url).then((r) => r.json()).then((d) => {
    const posts = Array.isArray(d) ? d : (d.posts || []);
    return posts.map((p) => ({ ...p, who, handle: d.username ? '@' + d.username : (who === 'artista' ? '@ltgl___' : '@ltgl.records') }));
  }).catch(() => [])))
    .then((lists) => {
      const posts = lists.flat().sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)).slice(0, 12);
      if (!posts.length) return;
      feed.innerHTML = posts.map((p) => {
        const img = (p.sizes && p.sizes.medium && p.sizes.medium.mediaUrl) || p.thumbnailUrl || p.mediaUrl;
        const alt = (p.prunedCaption || p.caption || 'Publicación de Instagram').slice(0, 120);
        return `<a href="${escapeHtml(p.permalink)}" target="_blank" rel="noopener" data-handle="${escapeHtml(p.handle)} ↗"><img src="${escapeHtml(img)}" alt="${escapeHtml(alt)}" loading="lazy"></a>`;
      }).join('');
      $('#ig-note').textContent = 'Últimas publicaciones de Instagram · se actualizan solas.';
    });
}

/* ---------- formulario ---------- */
const form = $('#form');
const fmsg = $('#form-msg');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  fmsg.textContent = 'Enviando…';
  try {
    const r = await fetch(C.formspree || form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (r.ok) { fmsg.textContent = '¡Listo! Recibimos tu mensaje y te respondemos pronto.'; form.reset(); }
    else fmsg.textContent = 'No se pudo enviar. Probá por WhatsApp o escribinos a contactol.t.g.l@gmail.com';
  } catch (err) {
    fmsg.textContent = 'Sin conexión. Probá por WhatsApp o escribinos a contactol.t.g.l@gmail.com';
  }
});
$('#f-wa').addEventListener('click', () => {
  const nombre = $('#f-nombre').value.trim();
  const motivo = $('#f-motivo').value;
  const texto = $('#f-mensaje').value.trim();
  const msg = `Hola LTGL Records!${nombre ? ' Soy ' + nombre + '.' : ''} Me interesa: ${motivo}.${texto ? ' ' + texto : ''}`;
  window.open(`${C.links.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
});

/* ---------- mapa ---------- */
$('#map-load').addEventListener('click', () => {
  const map = $('#map');
  map.innerHTML = `<iframe src="${map.dataset.src}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Mapa: LTGL Records, Francisco Bilbao 1397, Parque Chacabuco"></iframe>`;
  map.classList.add('is-loaded');
});

$('#year').textContent = new Date().getFullYear();
