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
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle('is-on', (a.dataset.spy || a.getAttribute('href').slice(1)).split(' ').includes(e.target.id)));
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
const lazyBg = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('bg-in'); lazyBg.unobserve(e.target); } });
}, { rootMargin: '800px 0px' });
$$('.map').forEach((el) => lazyBg.observe(el));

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

/* ---------- sesiones: todos los sets, con buscador, estilo, formato y tempo ---------- */
// tempo típico de cada estilo (lo usan la consola de la portada y el explorador de sets)
const GENRES = [
  [70, 99, 'Hip Hop · World Music'],
  [100, 123, 'Deep & Progressive House'],
  [124, 129, 'House & Breaks'],
  [130, 137, 'Breakbeat & Electro'],
  [138, 149, 'Techno'],
  [150, 164, 'Hard Techno'],
  [165, 200, 'Drum & Bass'],
];
function genreOf(v) { const g = GENRES.find(([a, b]) => v >= a && v <= b); return g ? g[2] : ''; }
const TAG = { house: 'House', breaks: 'Breaks', techno: 'Techno', dnb: 'Drum & Bass', bass: 'Bass Music', world: 'World Music', hiphop: 'Hip Hop', sesiones: 'LTGL Sessions', lrs: 'Live Raw Sessions', streams: 'Streaming Sessions', showcase: 'Special Showcase', fiestas: 'Fiestas', destacados: 'Destacados' };
const GENRE_KEYS = ['house', 'breaks', 'techno', 'dnb', 'bass', 'world', 'hiphop'];
const TYPE_KEYS = ['destacados', 'lrs', 'fiestas', 'showcase', 'streams', 'sesiones'];
const mkEl = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
const sxNorm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// «a o b» (o «a|b») busca una cosa o la otra; las palabras de cada parte tienen que estar todas
const sxMatch = (hay, q) => !q || String(q).split(/\s+o\s+|\|/i).map((t) => sxNorm(t).trim()).filter(Boolean).some((t) => t.split(/\s+/).every((w) => hay.includes(w)));
// LTGL como artista: no cuenta «LTGL Records» ni «LTGL Sessions» (el ciclo), sí su nombre de los primeros sets
const playsLTGL = (t) => /\bltgl\b(?!\s*(?:records|sessions))|laureano gonz[aá]le/i.test(t);
const videos = (C.videos || []).slice();
videos.forEach((v) => {
  v.ltgl = playsLTGL(v.t);
  v.tags = v.cat.filter((c) => c !== 'destacados').map((c) => TAG[c] || c).join(' · ');
  v.hay = sxNorm(`${v.t} ${v.tags} ${v.y || ''}`);
});
const grid = $('#video-grid');
if (grid) {
  const SX_LIMIT = matchMedia('(max-width: 600px)').matches ? 6 : 8;
  const st = { q: '', genre: '', type: '', bpm: 0, ltgl: false, open: false };
  videos.forEach((v) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'vcard';
    b.dataset.id = v.id;
    b.innerHTML = `<span class="sr-only">Reproducir: </span><span class="vcard-thumb"><img src="https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span class="vcard-play" aria-hidden="true"></span>${v.bpm ? `<span class="vcard-bpm">${v.bpm} BPM</span>` : ''}${v.ltgl ? '<span class="vcard-ltgl">LTGL en cabina</span>' : ''}</span><span class="vcard-t">${escapeHtml(v.t)}</span><span class="vcard-tags">${escapeHtml(v.tags)}</span>`;
    b.addEventListener('click', () => playVideo(v));
    v.el = b;
  });
  const more = document.createElement('button');
  more.type = 'button';
  more.className = 'btn btn-line more';
  grid.after(more);
  const chips = (box, keys, group) => {
    const all = mkEl('button', 'filter is-on', 'Todos');
    all.type = 'button'; all.dataset.k = ''; all.setAttribute('aria-pressed', 'true');
    box.replaceChildren(all, ...keys.filter((k) => videos.some((v) => v.cat.includes(k))).map((k) => {
      const b = mkEl('button', 'filter', TAG[k] || k);
      b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-pressed', 'false');
      b.appendChild(mkEl('small', '', ` ${videos.filter((v) => v.cat.includes(k)).length}`));
      return b;
    }));
    box.addEventListener('click', (e) => {
      const b = e.target.closest('.filter');
      if (!b) return;
      st[group] = b.dataset.k; st.open = false;
      render();
    });
  };
  const genres = $('#sx-genres');
  const types = $('#sx-types');
  chips(genres, GENRE_KEYS, 'genre');
  chips(types, TYPE_KEYS, 'type');
  // tempo: el control arranca en «cualquier tempo»; moverlo filtra los sets cercanos (±8 BPM)
  const tempo = $('#sx-bpm');
  const tempoOut = $('#sx-bpm-out');
  const tempoClear = $('#sx-bpm-clear');
  const pct = (b) => `${((b - 70) / 110) * 100}%`;
  const strip = $('#sx-scale');
  GENRES.forEach(([a, z]) => {
    const s = mkEl('i', '', '');
    s.style.left = pct(a);
    s.style.width = `calc(${pct(Math.min(z, 180) + 1)} - ${pct(a)})`;
    strip.appendChild(s);
  });
  tempo.addEventListener('input', () => { st.bpm = Number(tempo.value); st.open = false; render(); });
  tempoClear.addEventListener('click', () => { st.bpm = 0; st.open = false; render(); tempo.focus(); });
  const ltglBtn = $('#sx-ltgl');
  ltglBtn.addEventListener('click', () => { st.ltgl = !st.ltgl; st.open = false; render(); });
  // buscador
  const q = $('#sx-q');
  let qt = 0;
  q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { st.q = q.value.trim(); st.open = false; render(); }, 120); });
  const reset = () => { Object.assign(st, { q: '', genre: '', type: '', bpm: 0, ltgl: false, open: false }); q.value = ''; render(); };
  $('#sx-reset').addEventListener('click', reset);
  $('.sx-reset-inline').addEventListener('click', () => { reset(); q.focus(); });
  more.addEventListener('click', () => {
    st.open = true;
    render();
    const nth = $$('.vcard', grid)[SX_LIMIT];
    if (nth) nth.focus({ preventScroll: true });
  });
  const list = () => {
    let l = videos.filter((v) => (!st.genre || v.cat.includes(st.genre)) && (!st.type || v.cat.includes(st.type)) && (!st.ltgl || v.ltgl) && sxMatch(v.hay, st.q) && (!st.bpm || (v.bpm && Math.abs(v.bpm - st.bpm) <= 8)));
    if (st.bpm) l = l.slice().sort((a, b) => Math.abs(a.bpm - st.bpm) - Math.abs(b.bpm - st.bpm));
    return l;
  };
  // «Sorprendeme»: un set al azar entre los que se ven (o entre todos, si no hay ninguno)
  $('#sx-surprise').addEventListener('click', () => {
    const l = list();
    const pool = l.length ? l : videos;
    const cur = player.hidden ? '' : (pyt.href.match(/v=([\w-]+)/) || [])[1];
    const pickable = pool.length > 1 ? pool.filter((v) => v.id !== cur) : pool;
    const v = pickable[Math.floor(Math.random() * pickable.length)];
    playVideo(v);
    if (v.el && v.el.isConnected) v.el.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  });
  function render() {
    const l = list();
    const shown = st.open ? l : l.slice(0, SX_LIMIT);
    grid.replaceChildren(...shown.map((v) => v.el));
    more.hidden = st.open || l.length <= SX_LIMIT;
    more.textContent = `Ver los ${l.length} sets`;
    const filtered = !!(st.q || st.genre || st.type || st.bpm || st.ltgl);
    $('#sx-count').textContent = filtered ? `${l.length} de ${videos.length} sets` : `${videos.length} sets completos`;
    $('#sx-empty').hidden = l.length > 0;
    $('#sx-reset').hidden = !filtered;
    [[genres, st.genre], [types, st.type]].forEach(([box, k]) => $$('.filter', box).forEach((b) => { const on = b.dataset.k === k; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); }));
    ltglBtn.classList.toggle('is-on', st.ltgl);
    ltglBtn.setAttribute('aria-pressed', String(st.ltgl));
    tempoOut.textContent = st.bpm ? `${st.bpm} BPM · ${genreOf(st.bpm)}` : 'Cualquier tempo';
    tempo.setAttribute('aria-valuetext', st.bpm ? `${st.bpm} BPM, ${genreOf(st.bpm)}` : 'Cualquier tempo');
    tempoClear.hidden = !st.bpm;
    tempo.classList.toggle('is-off', !st.bpm);
    tempo.style.setProperty('--fill', st.bpm ? pct(st.bpm) : '0%');
    $$('i', strip).forEach((s, i) => { const [a, z] = GENRES[i]; s.classList.toggle('is-on', !!st.bpm && st.bpm >= a && st.bpm <= z); });
  }
  render();
  // otras partes de la página (los ciclos, la consola de la portada) eligen un filtro y traen acá
  window.addEventListener('sx:set', (e) => {
    const d = e.detail || {};
    Object.assign(st, { q: d.q || '', genre: d.genre || '', type: d.type || '', bpm: d.bpm || 0, ltgl: !!d.ltgl, open: false });
    q.value = st.q;
    if (st.bpm) tempo.value = String(st.bpm);
    render();
    $('#sesiones').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });
}

/* ---------- tempo: BPM, género y logo ---------- */
const bpmIn = $('#bpm');
const bpmOut = $('#bpm-out');
const bpmGenre = $('#bpm-genre');
const hero = $('#inicio');
let bpm = Number(bpmIn.value);
let logo = null;
let pick = 0;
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
const bpmAll = $('#bpm-all');
if (bpmAll) bpmAll.addEventListener('click', (e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent('sx:set', { detail: { bpm } })); });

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
function showVideoFallback(play = true) {
  const v = $('#logo-video');
  $('#logo3d').remove();
  $('#logo-hint').textContent = 'El logo de LTGL Records';
  if (v.dataset.poster) v.poster = v.dataset.poster;
  v.hidden = false;
  if (play && !reduced) { v.preload = 'auto'; v.play().catch(() => {}); }
}
// el logo 3D pesa: se arma cuando la página ya cargó y el navegador está libre, para no demorar lo primero que se ve
function whenIdle(fn) {
  const go = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200));
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
}
const saveData = !!(navigator.connection && navigator.connection.saveData);
function loadLogo() {
  import('./logo3d.js')
    .then((m) => m.initLogo3D({ canvas: $('#logo3d'), svgUrl: 'assets/brand/isotipo.svg', bpm, reducedMotion: reduced }))
    .then((ctrl) => { logo = ctrl; logo.setBpm(bpm); if (uniOpen && logo.setHold) logo.setHold(true); if (location.search.includes('debug')) window.__ltglLogo = ctrl; })
    .catch((err) => { console.warn('Logo 3D no disponible:', err); showVideoFallback(); });
}
const webgl = hasWebGL();
// quien entra directo al universo (ltglrecords.com/#universo) arma el logo recién al volver a la web
let logoPending = false;
if (saveData) showVideoFallback(false); // con «ahorro de datos»: la imagen del logo, sin 3D ni video
else if (!webgl) showVideoFallback();
else if (location.hash === '#universo' && $('#universo')) logoPending = true;
else whenIdle(loadLogo);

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
  // el formulario de demos se muda al panel del buzón mientras se recorre el 3D: al salir vuelve a su lugar
  const dg = $('#demos .dm-grid');
  if (dform && dg && dform.parentNode !== dg) dg.insertBefore(dform, $('.dm-faq', dg));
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

/* ---------- plataformas: Spotify, SoundCloud y YouTube ---------- */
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
// cerradas de entrada: cada plataforma se abre (y recién ahí carga sus reproductores) al tocarla
const tabs = $$('.tab');
tabs.forEach((t) => t.addEventListener('click', () => {
  const open = t.getAttribute('aria-expanded') !== 'true';
  tabs.forEach((x) => {
    const on = x === t && open;
    x.setAttribute('aria-expanded', String(on));
    $('#' + x.getAttribute('aria-controls')).hidden = !on;
  });
  if (open) mountEmbeds(t.id.replace('tab-', ''));
}));

/* ---------- CSV de las hojas publicadas de la planilla (Fechas y Tarifas) ---------- */
// CSV con comillas, comas y saltos de línea dentro de las celdas
const parseCSV = (text) => {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.map((r) => r.map((c) => c.trim()));
};
const fetchText = async (url, ms) => {
  const ctl = 'AbortController' in window ? new AbortController() : null;
  const timer = ctl && setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, ctl ? { signal: ctl.signal } : {});
    return r.ok ? await r.text() : null;
  } catch (e) {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
};

/* ---------- próximas fechas: salen de la hoja «Fechas»; sin fechas por venir no aparece nada ---------- */
const fxSec = $('#fechas');
// comunidades (WhatsApp y el canal de Instagram): los links salen de la configuración; si uno queda vacío, no se muestra
$$('[data-link]').forEach((a) => {
  const u = (C.links || {})[a.dataset.link];
  if (u) a.href = u;
  else if (u === '') a.hidden = true;
});
if (fxSec && C.fechas && C.fechas.csv) {
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const LIMIT = 3; // próximas a la vista; con más, el resto queda detrás de «Ver más»
  const LIMIT_PAST = 2; // realizadas a la vista: las dos últimas; el resto de la temporada, detrás de «Ver más»
  const LIMIT_WIDE = 6; // realizadas a la vista con una búsqueda o un ciclo elegido
  const mk = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  // dd/mm/aaaa (como la muestra la hoja) o aaaa-mm-dd; una fecha imposible, como 32/13, se descarta
  const parseDate = (s) => {
    const t = String(s || '').trim();
    let m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    const [y, mo, da] = m ? [+m[3], +m[2], +m[1]] : (m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)) ? [+m[1], +m[2], +m[3]] : [];
    if (!y) return null;
    const d = new Date(y, mo - 1, da);
    return d.getMonth() === mo - 1 && d.getDate() === da ? d : null;
  };
  const yes = (s) => /^(true|verdadero|si|sí|x|1)$/i.test(String(s || '').trim());
  const url = (u) => (/^https?:\/\//i.test(u) ? u : /^[\w-]+(\.[\w-]+)+(\/|$)/.test(u) ? 'https://' + u : '');
  const isStream = (e) => /stream|en vivo|online/i.test(e.formato) || /youtube|twitch/i.test(e.lugar);
  // la hora que se pueda leer de «Hora» (23:00, 23 h, 23 a 6 h)
  const startTime = (e) => {
    const m = e.hora.match(/^(\d{1,2})(?:[:.](\d{2}))?/);
    return m && +m[1] < 24 ? [+m[1], +(m[2] || 0)] : null;
  };
  // LTGL en cabina (solo, B2B o de invitado) aunque la fecha sea del sello; «LTGL Records» no cuenta
  const plays = (s) => /\bltgl\b(?!\s*records)/i.test(s);
  const toEvents = (rows) => {
    const head = (rows[0] || []).map(norm);
    const at = {};
    ['fecha', 'hora', 'de', 'formato', 'evento', 'con', 'lugar', 'ciudad', 'link', 'boton', 'nota', 'publicar'].forEach((k) => { at[k] = head.indexOf(k); });
    if (at.fecha < 0 || at.evento < 0) return [];
    const now = new Date();
    return rows.slice(1).map((r) => {
      const get = (k) => (at[k] >= 0 ? String(r[at[k]] || '').trim() : '');
      const date = parseDate(get('fecha'));
      if (!date || !get('evento')) return null;
      if (at.publicar >= 0 && !yes(get('publicar'))) return null;
      const de = norm(get('de'));
      const e = {
        date, hora: get('hora'), de: !de || /records|sello|productora/.test(de) ? 'sello' : 'artista',
        formato: get('formato'), evento: get('evento'), con: get('con'), lugar: get('lugar'), ciudad: get('ciudad'),
        link: url(get('link')), boton: get('boton'), nota: get('nota'),
        // pasa a «realizada» a las 6 de la mañana del día siguiente: las fiestas terminan tarde
        past: new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 6) <= now,
      };
      e.ltgl = e.de === 'artista' || plays(e.evento) || plays(e.con);
      e.hay = sxNorm([e.evento, e.con, e.lugar, e.ciudad, e.formato, e.nota, e.de === 'sello' ? 'LTGL Records' : 'LTGL', date.getFullYear()].join(' '));
      return e;
    }).filter(Boolean).sort((a, b) => a.date - b.date || a.hora.localeCompare(b.hora));
  };
  const short = (d) => `${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`;
  const soon = (d) => {
    const now = new Date();
    const days = Math.round((d - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    return days <= 0 ? 'Hoy' : days === 1 ? 'Mañana' : '';
  };
  // ev, de la primera a la última
  const summary = (ev) => {
    if (!ev.length) return '';
    const n = ev.length === 1 ? '1 fecha' : `${ev.length} fechas`;
    const a = ev[0].date, b = ev[ev.length - 1].date;
    if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) return `${n} en ${MESES[a.getMonth()]}`;
    return `${n} · de ${MESES[a.getMonth()]} a ${MESES[b.getMonth()]}${a.getFullYear() !== b.getFullYear() ? ' de ' + b.getFullYear() : ''}`;
  };
  // «+ Agendar»: la fecha lista para guardar en Google Calendar
  const gcal = (e) => {
    const t = startTime(e);
    const f = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const fh = (d) => `${f(d)}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    const day = e.date;
    const dates = t
      ? `${fh(new Date(day.getFullYear(), day.getMonth(), day.getDate(), t[0], t[1]))}/${fh(new Date(day.getFullYear(), day.getMonth(), day.getDate(), t[0] + 5, t[1]))}`
      : `${f(day)}/${f(new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1))}`;
    const q = new URLSearchParams({ action: 'TEMPLATE', text: e.evento, dates, ctz: 'America/Argentina/Buenos_Aires' });
    const where = [e.lugar, e.ciudad].filter(Boolean).join(', ');
    if (where) q.set('location', where);
    const details = [e.formato, e.con, e.link].filter(Boolean).join('\n');
    if (details) q.set('details', details);
    return 'https://calendar.google.com/calendar/render?' + q.toString();
  };
  const item = (e) => {
    const a = mk('article', 'fx-item');
    a.dataset.de = e.de;
    const when = e.past ? '' : soon(e.date);
    if (when) a.classList.add('is-soon');
    if (e.past) a.classList.add('is-past');
    const t = mk('time', 'fx-date');
    t.dateTime = ymd(e.date);
    t.append(mk('span', 'fx-dow', DIAS[e.date.getDay()]), mk('span', 'fx-day', String(e.date.getDate())), mk('span', 'fx-mon', MESES[e.date.getMonth()].slice(0, 3)));
    const main = mk('div', 'fx-main');
    const tags = mk('p', 'fx-tags');
    if (e.past) tags.appendChild(mk('span', 'fx-tag is-done', 'Finalizada'));
    if (when) tags.appendChild(mk('span', 'fx-tag is-soon', when));
    tags.appendChild(mk('span', 'fx-tag is-who', e.de === 'sello' ? 'LTGL Records' : 'LTGL'));
    if (e.formato) tags.appendChild(mk('span', 'fx-tag', e.formato));
    main.append(tags, mk('h4', 'fx-title', e.evento));
    if (e.con) main.appendChild(mk('p', 'fx-with', e.con));
    const place = [e.lugar, e.ciudad, e.hora].filter(Boolean).join(' · ');
    if (place) main.appendChild(mk('p', 'fx-place', place));
    if (e.nota) main.appendChild(mk('p', 'fx-note', e.nota));
    const cta = mk('div', 'fx-cta');
    if (e.link) {
      // en una fecha que ya pasó no hay entradas ni lista: queda el link al set o a la info
      const btn = e.past && /entrada|lista|reserv/i.test(e.boton) ? '' : e.boton;
      const label = btn || (e.past ? (/youtu/i.test(e.link) ? 'Ver el set' : 'Ver más') : isStream(e) ? 'Ver en vivo' : 'Más info');
      const b = mk('a', `btn ${e.past ? 'btn-line' : 'btn-acid'} btn-sm`, label + ' ↗');
      b.href = e.link; b.target = '_blank'; b.rel = 'noopener';
      b.setAttribute('aria-label', `${label}: ${e.evento}, ${short(e.date)}`);
      cta.appendChild(b);
    }
    if (!e.past) {
      const cal = mk('a', 'fx-cal', '+ Agendar');
      cal.href = gcal(e); cal.target = '_blank'; cal.rel = 'noopener';
      cal.setAttribute('aria-label', `Agendar ${e.evento} en Google Calendar`);
      cta.appendChild(cal);
    }
    a.append(t, main, cta);
    return a;
  };
  // una lista, con el mes como título cuando se ven más de tres fechas de más de un mes (con dos o tres, la fecha de cada una alcanza)
  const fill = (list, ev, limit) => {
    const shown = ev.slice(0, limit);
    const months = new Set(shown.length > 3 ? shown.map((e) => e.date.getFullYear() * 12 + e.date.getMonth()) : []);
    const frag = document.createDocumentFragment();
    let last = null;
    shown.forEach((e) => {
      const k = e.date.getFullYear() * 12 + e.date.getMonth();
      if (months.size > 1 && k !== last) {
        const h = mk('p', 'fx-month', `${MESES[e.date.getMonth()]} ${e.date.getFullYear()}`);
        h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '4');
        frag.appendChild(h);
        last = k;
      }
      frag.appendChild(item(e));
    });
    list.replaceChildren(frag);
    list.classList.toggle('has-months', months.size > 1);
  };
  // datos para Google: cada fecha por venir como evento (MusicEvent de schema.org)
  const jsonLd = (ev) => {
    const home = location.href.split('#')[0];
    const data = ev.map((e) => {
      const t = startTime(e);
      const online = isStream(e);
      const o = {
        '@context': 'https://schema.org', '@type': 'MusicEvent', name: e.evento,
        startDate: t ? `${ymd(e.date)}T${pad(t[0])}:${pad(t[1])}:00-03:00` : ymd(e.date),
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: `https://schema.org/${online ? 'Online' : 'Offline'}EventAttendanceMode`,
        location: online
          ? { '@type': 'VirtualLocation', url: e.link || home }
          : { '@type': 'Place', name: e.lugar || e.ciudad || 'Buenos Aires', address: { '@type': 'PostalAddress', addressLocality: e.ciudad || 'Buenos Aires', addressCountry: 'AR' } },
        organizer: { '@type': 'Organization', name: 'LTGL Records', url: home },
        url: e.link || home + '#fechas',
      };
      if (e.ltgl) o.performer = { '@type': 'Person', name: 'LTGL' };
      if (e.formato || e.con) o.description = [e.formato, e.con].filter(Boolean).join(' · ');
      return o;
    });
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.id = 'fx-ld';
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  };
  const show = (all) => {
    const cats = $('#fx-cats');
    const upB = $('#fx-up');
    const pastB = $('#fx-past');
    const years = $('#fx-years');
    const thisYear = new Date().getFullYear();
    const upcoming = all.filter((e) => !e.past);
    const done = all.filter((e) => e.past).reverse(); // la más reciente primero
    const seasons = [...new Set(done.map((e) => e.date.getFullYear()))];
    // cada año arranca de cero: las temporadas anteriores quedan a un clic, en el historial
    let year = seasons.includes(thisYear) ? thisYear : null;
    let filter = '';
    let query = ''; // lo que se busca: artista, lugar, ciclo…
    let cycle = null; // un ciclo elegido desde «Formatos y ciclos»: { label, formats }
    const open = { up: false, past: false };
    const pick = (ev) => ev.filter((e) => (!filter || (filter === 'artista' ? e.ltgl : e.de === filter)) && (!cycle || cycle.formats.includes(norm(e.formato))) && sxMatch(e.hay, query));
    // «Ver más» abre la lista entera y «Ver menos» la vuelve a achicar
    const block = (b, key, ev, more, limit = LIMIT) => {
      fill($('.fx-list', b), ev, open[key] ? ev.length : limit);
      const m = $('.fx-more', b);
      m.hidden = ev.length <= limit;
      const btn = $('button', m);
      btn.textContent = open[key] ? 'Ver menos ↑' : more(ev.length - limit);
      btn.setAttribute('aria-expanded', String(open[key]));
    };
    const render = () => {
      const up = pick(upcoming);
      upB.hidden = !up.length;
      block(upB, 'up', up, (n) => `Ver más próximas (+${n})`);
      $('#fx-up-sum').textContent = summary(up);
      // con una búsqueda o un ciclo, las realizadas de todas las temporadas; si no, las de la temporada elegida
      const wide = !!(query || cycle);
      const ev = wide ? pick(done) : year ? pick(done.filter((e) => e.date.getFullYear() === year)) : [];
      pastB.hidden = !done.length;
      const what = [cycle && cycle.label, query && `«${query}»`].filter(Boolean).join(' · ');
      $('#fx-past-t').textContent = wide ? `Realizadas · ${what}` : year ? `Realizadas en ${year}` : `Temporada ${thisYear}`;
      $('#fx-past-sum').textContent = summary([...ev].reverse());
      years.hidden = wide || (seasons.length < 2 && year !== null);
      const empty = $('#fx-past-empty');
      empty.hidden = ev.length > 0;
      empty.textContent = wide
        ? (up.length ? 'Ninguna fecha realizada con ese filtro.' : 'No hay fechas con ese filtro. Probá con otro artista, lugar o ciclo.')
        : year
          ? 'No hay fechas de este tipo en esa temporada.'
          : `La temporada ${thisYear} recién empieza: las fechas que vayan pasando quedan acá. Las anteriores están en el historial.`;
      // con una búsqueda o un ciclo elegido se ven más de entrada: es lo que se pidió ver
      block(pastB, 'past', ev, (n) => (wide ? `Ver más (+${n})` : `Ver más fechas de ${year} (+${n})`), wide ? LIMIT_WIDE : LIMIT_PAST);
      const cyBtn = $('#fx-cycle');
      cyBtn.hidden = !cycle;
      if (cycle) $('b', cyBtn).textContent = cycle.label;
      $$('.filter', years).forEach((b) => { const on = +b.dataset.y === year; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
    };
    const setFilter = (de) => {
      filter = de;
      open.up = open.past = false;
      $$('.filter', cats).forEach((b) => { const on = b.dataset.de === de; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      render();
    };
    cats.hidden = !(all.some((e) => e.de === 'sello') && all.some((e) => e.ltgl));
    cats.addEventListener('click', (ev) => { const b = ev.target.closest('.filter'); if (b) setFilter(b.dataset.de); });
    years.replaceChildren(...seasons.map((y) => {
      const b = mk('button', 'filter', String(y));
      b.type = 'button';
      b.dataset.y = String(y);
      return b;
    }));
    years.addEventListener('click', (ev) => {
      const b = ev.target.closest('.filter');
      if (!b) return;
      year = +b.dataset.y;
      open.past = false;
      render();
    });
    // buscador: artista, lugar o ciclo, en todas las temporadas
    const qIn = $('#fx-q');
    const setQuery = (v) => { query = String(v || '').trim(); open.up = open.past = false; render(); };
    let qt = 0;
    qIn.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => setQuery(qIn.value), 140); });
    // un ciclo elegido desde «Formatos y ciclos»: sus fechas de todas las temporadas
    window.addEventListener('fx:cycle', (e) => {
      const d = e.detail || {};
      cycle = d.formats && d.formats.length ? { label: d.label, formats: d.formats.map(norm) } : null;
      query = ''; qIn.value = ''; filter = '';
      $$('.filter', cats).forEach((b) => { const on = b.dataset.de === ''; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      open.up = open.past = false;
      render();
      fxSec.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });
    $('#fx-cycle').addEventListener('click', () => { cycle = null; open.up = open.past = false; render(); qIn.focus(); });
    [['up', upB], ['past', pastB]].forEach(([key, b]) => {
      $('.fx-more button', b).addEventListener('click', () => {
        open[key] = !open[key];
        render();
        if (open[key]) {
          const first = $$('.fx-item', b)[key === 'past' ? (query || cycle ? LIMIT_WIDE : LIMIT_PAST) : LIMIT];
          if (first) { first.tabIndex = -1; first.focus({ preventScroll: true }); }
        } else if (b.getBoundingClientRect().top < 0) {
          // al achicar, que la lista no quede fuera de la pantalla
          b.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });
    render();
    fxSec.hidden = false;
    // «Fechas» en el menú
    $$('[data-fechas]').forEach((li) => { li.hidden = false; });
    document.documentElement.classList.add('has-fechas');
    // la próxima, en el inicio
    const next = upcoming[0];
    const hn = $('#hero-next');
    if (hn && next) {
      // de quién es: LTGL (el artista) o LTGL Records (el sello y la productora), como en la agenda
      $('#hero-next-who').textContent = next.de === 'sello' ? 'LTGL Records' : 'LTGL';
      $('#hero-next-t').textContent = [soon(next.date) || short(next.date), next.evento, next.lugar].filter(Boolean).join(' · ');
      hn.hidden = false;
    }
    // las próximas con LTGL en cabina, en la sección del artista
    const mine = upcoming.filter((e) => e.ltgl);
    const ar = $('#ar-next');
    if (ar && mine.length) {
      $('#ar-next-list').replaceChildren(...mine.slice(0, 3).map((e) => {
        const li = mk('li');
        li.append(mk('b', '', soon(e.date) || short(e.date)), mk('span', '', [e.evento, [e.lugar, e.ciudad].filter(Boolean).join(', ')].filter(Boolean).join(' · ')));
        return li;
      }));
      ar.hidden = false;
      $('.ar-next-all', ar).addEventListener('click', () => { if (!cats.hidden) setFilter('artista'); });
    }
    if (upcoming.length) jsonLd(upcoming);
  };
  fetchText(C.fechas.csv, 8000).then((text) => {
    const all = text && /fecha/i.test(text.slice(0, 200)) ? toEvents(parseCSV(text)) : [];
    fxSec.dataset.n = String(all.length);
    fxSec.dataset.up = String(all.filter((e) => !e.past).length);
    if (all.length) show(all);
    // los ciclos cuentan sus fechas con estos mismos datos
    window.__ltglFechas = all;
    window.dispatchEvent(new CustomEvent('fx:data', { detail: all }));
  });
}

/* ---------- formatos y ciclos: cada uno con sus sets (Sesiones) y sus fechas (Fechas) ---------- */
const cyCards = $$('.cy');
if (cyCards.length) {
  const dd = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  const stats = (card, all) => {
    const { sets, formats } = card.cy;
    const ev = all && formats.length ? all.filter((e) => formats.includes(sxNorm(e.formato).trim())) : [];
    const next = ev.find((e) => !e.past);
    const parts = [];
    if (ev.length) parts.push(`<b>${ev.length}</b> ${ev.length === 1 ? 'fecha' : 'fechas'}`);
    if (sets) parts.push(`<b>${sets}</b> ${sets === 1 ? 'set' : 'sets'}`);
    if (next) parts.push(`próxima <b>${dd(next.date)}</b>`);
    const el = $('[data-cy-stats]', card);
    el.innerHTML = parts.join('<i aria-hidden="true"> · </i>');
    el.hidden = !parts.length;
    const d = $('[data-cy-dates]', card);
    d.hidden = !ev.length || fxSec.hidden;
    d.textContent = ev.length === 1 ? 'Ver su fecha' : `Ver sus ${ev.length} fechas`;
  };
  cyCards.forEach((card) => {
    const sx = card.dataset.sx || '';
    const kind = sx.slice(0, sx.indexOf(':'));
    const val = sx.slice(sx.indexOf(':') + 1);
    const sets = videos.filter((v) => (kind === 'tag' ? v.cat.includes(val) : sxMatch(v.hay, val))).length;
    card.cy = { sets, formats: (card.dataset.fx || '').split('|').map((f) => sxNorm(f).trim()).filter(Boolean), label: $('.h3', card).textContent };
    const s = $('[data-cy-sets]', card);
    s.hidden = !sets || !grid;
    s.textContent = sets === 1 ? 'Ver su set' : `Ver sus ${sets} sets`;
    s.addEventListener('click', () => window.dispatchEvent(new CustomEvent('sx:set', { detail: kind === 'tag' ? { type: val } : { q: val.replace(/\|/g, ' o ') } })));
    $('[data-cy-dates]', card).addEventListener('click', () => window.dispatchEvent(new CustomEvent('fx:cycle', { detail: { label: card.cy.label, formats: card.cy.formats } })));
    stats(card, null);
  });
  const onData = (all) => cyCards.forEach((c) => stats(c, all));
  if (window.__ltglFechas) onData(window.__ltglFechas);
  window.addEventListener('fx:data', (e) => onData(e.detail || []));
}

/* ---------- tarifas: salen de la hoja «Tarifas» publicada de la planilla de precios ---------- */
const tfSec = $('#tarifas');
if (tfSec) {
  const T = C.tarifas || {};
  const wa = (C.links || {}).whatsapp || '';
  // La hoja: títulos de sección «01 · Nombre», la fila «Servicio | Qué incluye | Unidad | Precio»,
  // un servicio por fila, subtítulos con texto solo en la primera columna y, al final, «Condiciones», una por fila.
  const toData = (rows) => {
    const data = { note: '', cats: [], conds: [] };
    let cat = null, conds = false;
    rows.forEach(([a = '', b = '', c = '', d = '']) => {
      if (!a && !b && !c && !d) return;
      const sec = !b && !c && !d && a.match(/^\d{1,2}\s*·\s*(.+)$/);
      if (sec) {
        conds = /^condiciones/i.test(sec[1]);
        cat = conds ? null : { title: sec[1], groups: [{ sub: '', items: [] }] };
        if (cat) data.cats.push(cat);
      } else if (conds) {
        if (a) data.conds.push(a);
      } else if (!cat) {
        if (/pesos/i.test(a)) data.note = a;
      } else if (a === 'Servicio' && d === 'Precio') {
        // encabezado de la tabla
      } else if (a && !b && !c && !d) {
        cat.groups.push({ sub: a, items: [] });
      } else if (a) {
        cat.groups[cat.groups.length - 1].items.push({ name: a, desc: b, unit: c, price: d });
      }
    });
    data.cats.forEach((k) => { k.groups = k.groups.filter((g) => g.items.length); });
    data.cats = data.cats.filter((k) => k.groups.length);
    return data;
  };
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const row = (it) => {
    const r = el(wa ? 'a' : 'div', 'tf-row');
    if (wa) {
      r.href = `${wa}?text=${encodeURIComponent(`Hola LTGL Records! Quiero consultar por «${it.name}».`)}`;
      r.target = '_blank';
      r.rel = 'noopener';
    }
    const main = el('span', 'tf-main');
    main.appendChild(el('span', 'tf-name', it.name));
    if (it.desc) main.appendChild(el('span', 'tf-desc', it.desc));
    r.append(main, el('span', 'tf-unit', it.unit), el('span', 'tf-price', it.price));
    if (wa) { const go = el('span', 'tf-go', '↗'); go.setAttribute('aria-hidden', 'true'); r.append(go, el('span', 'sr-only', '. Consultar por WhatsApp')); }
    return r;
  };
  // nodes: dónde va cada parte (la sección de la web o la copia del panel del Universo 3D)
  const render = (nodes, data) => {
    if (nodes.note && data.note) nodes.note.textContent = data.note.split('. ')[0].replace(/\.?$/, '.');
    const { cats, panel } = nodes;
    const show = (i) => {
      const k = data.cats[i];
      const frag = document.createDocumentFragment();
      frag.appendChild(el('h3', 'tf-title', k.title));
      k.groups.forEach((g) => {
        if (g.sub) frag.appendChild(el('p', 'tf-sub', g.sub));
        g.items.forEach((it) => frag.appendChild(row(it)));
      });
      panel.replaceChildren(frag);
    };
    cats.replaceChildren(...data.cats.map((k, i) => {
      const b = el('button', 'filter' + (i ? '' : ' is-on'), k.title.split(':')[0]);
      b.type = 'button';
      b.dataset.i = i;
      b.setAttribute('aria-pressed', String(!i));
      return b;
    }));
    cats.addEventListener('click', (e) => {
      const b = e.target.closest('.filter');
      if (!b) return;
      $$('.filter', cats).forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
      show(+b.dataset.i);
    });
    show(0);
    if (nodes.help) nodes.help.hidden = !wa;
    if (nodes.conds && data.conds.length) {
      $('ul', nodes.conds).replaceChildren(...data.conds.map((t) => el('li', '', t)));
      nodes.conds.hidden = false;
    }
  };
  const fail = (panel) => panel.replaceChildren(el('p', 'tf-msg', 'No pudimos cargar las tarifas. Miralas en la planilla.'));
  // primero la planilla publicada; si Google no responde, la copia local
  const get = async (url, ms) => {
    const ctl = 'AbortController' in window ? new AbortController() : null;
    const timer = ctl && setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(url, ctl ? { signal: ctl.signal } : {});
      if (!r.ok) return null;
      const data = toData(parseCSV(await r.text()));
      return data.cats.length ? data : null;
    } catch (e) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  };
  // se pide una sola vez y lo usan la sección y el panel 3D
  let tfData = null;
  const loadData = () => tfData || (tfData = (async () => {
    let data = T.csv ? await get(T.csv, 8000) : null;
    const from = data ? 'planilla' : 'respaldo';
    if (!data && T.respaldo) data = await get(T.respaldo, 8000);
    return { data, from };
  })());
  let started = false;
  const load = () => {
    if (started) return;
    started = true;
    loadData().then(({ data, from }) => {
      tfSec.dataset.from = from;
      if (data) render({ cats: $('#tf-cats'), panel: $('#tf-panel'), help: $('#tf-help'), conds: $('#tf-conds'), note: $('#tf-note') }, data);
      else fail($('#tf-panel'));
    });
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); load(); }
    }, { rootMargin: '1200px 0px' });
    io.observe(tfSec);
  } else load();
  // la cartelera de la barra del Universo 3D arma su propia copia de la lista
  window.ltglTarifas = {
    planilla: ($('#tf-sheet') || {}).href || '',
    mount(box) {
      box.classList.add('tf-compact');
      box.innerHTML = '<div class="filters tf-cats" role="group" aria-label="Categorías de tarifas"></div><div class="tf-panel"><p class="tf-msg">Cargando tarifas…</p></div><details class="tf-conds" hidden><summary>Condiciones</summary><ul></ul></details>';
      const nodes = { cats: $('.tf-cats', box), panel: $('.tf-panel', box), conds: $('.tf-conds', box) };
      loadData().then(({ data }) => (data ? render(nodes, data) : fail(nodes.panel)));
    },
  };
}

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
  const group = z.closest('[data-rail], .feat-media, .stack, .nb-media') || z.parentElement;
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

/* ---------- tienda: se ven todas las prendas; los chips filtran por tipo ---------- */
const kindsBox = $('#shop-kinds');
if (kindsBox) {
  const KINDS = [['remera', 'Remera', 'Remeras'], ['musculosa', 'Musculosa', 'Musculosas'], ['buzo', 'Buzo', 'Buzos'], ['baby', 'Baby tee', 'Baby tees'], ['gorra', 'Gorra', 'Gorras']];
  const items = $$('.shop-item[data-prod]');
  const kindOf = (li) => li.dataset.prod.split('-')[0];
  const chip = (k, text, n) => {
    const b = mkEl('button', 'filter', text);
    b.type = 'button';
    b.dataset.k = k;
    b.appendChild(mkEl('small', '', ` ${n}`));
    return b;
  };
  const present = KINDS.map(([k, one, many]) => [k, one, many, items.filter((li) => kindOf(li) === k).length]).filter((x) => x[3]);
  kindsBox.replaceChildren(chip('', 'Todo', items.length), ...present.map(([k, one, many, n]) => chip(k, n === 1 ? one : many, n)));
  const setKind = (k) => {
    $$('.filter', kindsBox).forEach((b) => { const on = b.dataset.k === k; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
    items.forEach((li) => { li.hidden = !!k && kindOf(li) !== k; });
  };
  kindsBox.addEventListener('click', (e) => { const b = e.target.closest('.filter'); if (b) setKind(b.dataset.k); });
  setKind('');
  kindsBox.hidden = present.length < 2;
}

/* ---------- tienda de merch: pago con Mercado Pago y entrega por mensaje ---------- */
const buy = $('#compra');
if (buy && typeof buy.showModal === 'function') {
  const shopCfg = C.tienda || {};
  const fichas = C.fichas || {};
  const L = C.links || {};
  let cur = null;
  let opener = null;
  // siluetas para la tabla de talles y por dónde se mide cada cosa: [x1, y1, x2, y2, centro x, centro y, giro]
  const NECK = [['tee-in', 'M176 28Q220 14 264 28C252 56 188 56 176 28Z'], ['rib', 'M178 31C190 52 250 52 262 31']];
  const DIBUJOS = {
    remera: {
      vb: '-24 0 488 420',
      parts: [['tee', 'M176 28L82 56L10 146L58 188L84 166L84 396L356 396L356 166L382 188L430 146L358 56L264 28C252 56 188 56 176 28Z'], ...NECK,
        ['seam', 'M86 384L354 384'], ['seam', 'M16.6 138.5L64.6 180.5'], ['seam', 'M423.4 138.5L375.4 180.5'], ['seam', 'M82 56Q92 112 84 166'], ['seam', 'M358 56Q348 112 356 166']],
      logo: [280, 84, 34],
      ms: { largo: [184, 32, 184, 392, 184, 318, 0], ancho: [88, 206, 352, 206, 272, 206, 0], manga: [372, 45, 444, 135, 408, 90, 51.3] },
    },
    musculosa: {
      vb: '-24 0 488 420',
      parts: [['tee', 'M176 28L100 46C112 110 110 176 84 214L84 396L356 396L356 214C330 176 328 110 340 46L264 28C252 56 188 56 176 28Z'], ...NECK,
        ['seam', 'M86 384L354 384'], ['seam', 'M110 50C121 112 119 178 95 216'], ['seam', 'M330 50C319 112 321 178 345 216']],
      logo: [278, 88, 34],
      ms: { largo: [184, 32, 184, 392, 184, 318, 0], ancho: [88, 236, 352, 236, 272, 236, 0] },
    },
    // baby tee: más angosta, manga corta y largo al cuerpo
    babytee: {
      vb: '-24 0 488 356',
      parts: [['tee', 'M176 28L106 48L52 116L90 150L110 134Q122 230 110 332L330 332Q318 230 330 134L350 150L388 116L334 48L264 28C252 56 188 56 176 28Z'], ...NECK,
        ['seam', 'M111 320L329 320'], ['seam', 'M58.5 108.5L96.5 142.5'], ['seam', 'M381.5 108.5L343.5 142.5'], ['seam', 'M106 48Q116 92 110 134'], ['seam', 'M334 48Q324 92 330 134']],
      logo: [276, 80, 30],
      ms: { largo: [184, 32, 184, 328, 184, 262, 0], ancho: [116, 176, 324, 176, 266, 176, 0] },
    },
    buzo: {
      vb: '-30 -12 500 424',
      parts: [['tee', 'M170 52C158 12 194 -2 220 -2C246 -2 282 12 270 52Z'], ['tee-in', 'M188 52C186 26 202 14 220 14C238 14 254 26 252 52Z'],
        ['tee', 'M176 46L66 74L-6 318L44 334L60 176L60 396L380 396L380 176L396 334L446 318L374 74L264 46C250 64 232 82 220 86C208 82 190 64 176 46Z'],
        ['seam', 'M0.8 295L46.4 310'], ['seam', 'M439.2 295L393.6 310'], ['seam', 'M62 366L378 366'], ['seam', 'M150 236L290 236L314 326L126 326Z'],
        ['seam', 'M66 74Q74 126 60 176'], ['seam', 'M374 74Q366 126 380 176'], ['cord', 'M208 84L206 142M232 84L234 142']],
      logo: [284, 100, 34],
      ms: { largo: [184, 50, 184, 392, 184, 352, 0], ancho: [64, 196, 376, 196, 296, 196, 0] },
    },
  };
  const arrowPath = (x1, y1, x2, y2) => {
    const f = (n) => n.toFixed(1);
    const head = (x, y, d) => {
      const ux = Math.cos(d), uy = Math.sin(d);
      return `M${f(x - ux * 11 - uy * 6)} ${f(y - uy * 11 + ux * 6)}L${x} ${y}L${f(x - ux * 11 + uy * 6)} ${f(y - uy * 11 - ux * 6)}`;
    };
    const a = Math.atan2(y2 - y1, x2 - x1);
    return `M${x1} ${y1}L${x2} ${y2}${head(x2, y2, a)}${head(x1, y1, a + Math.PI)}`;
  };
  const drawGuide = (kind, cols) => {
    const d = DIBUJOS[kind];
    if (!d) return '';
    const keys = cols.map((c) => String(c).toLowerCase());
    let out = '';
    d.parts.forEach(([cls, path]) => { out += `<path class="${cls}" d="${path}"/>`; });
    // el isotipo de LTGL en el pecho, como en las prendas
    if (d.logo) {
      const [lx, ly, lw] = d.logo;
      out += `<image class="tee-logo" href="assets/brand/isotipo-claro.svg" x="${lx}" y="${ly}" width="${lw}" height="${(lw * 600 / 587).toFixed(1)}"/>`;
    }
    Object.keys(d.ms).filter((k) => keys.includes(k)).forEach((k) => {
      const [x1, y1, x2, y2, cx, cy, rot] = d.ms[k];
      out += `<path class="ms" d="${arrowPath(x1, y1, x2, y2)}"/><g class="pill" data-col="${k}" transform="translate(${cx} ${cy}) rotate(${rot})"><rect y="-15" height="30" rx="2"/><text text-anchor="middle" dominant-baseline="central" y="1"></text></g>`;
    });
    return `<svg class="buy-tee" viewBox="${d.vb}" aria-hidden="true">${out}</svg>`;
  };
  // la etiqueta del dibujo crece con el texto (la letra mono mide 0,6 de su tamaño)
  const setPill = (g, label) => {
    $('text', g).textContent = label;
    const w = Math.round(label.length * 0.6 * 19 + 24);
    const r = $('rect', g);
    r.setAttribute('x', -w / 2);
    r.setAttribute('width', w);
  };
  const buildTable = (tabla, name) => {
    const t = document.createElement('table');
    t.className = 'buy-table';
    t.setAttribute('aria-label', `Medidas de ${name}, en centímetros`);
    const hr = t.createTHead().insertRow();
    ['Talle', ...tabla.columnas].forEach((c) => {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = c;
      hr.appendChild(th);
    });
    const tb = t.createTBody();
    Object.keys(tabla.filas).forEach((talle) => {
      const tr = tb.insertRow();
      tr.dataset.talle = talle;
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = talle;
      tr.appendChild(th);
      (tabla.filas[talle] || []).forEach((v) => { tr.insertCell().textContent = v; });
    });
    return t;
  };
  const renderFicha = (ficha) => {
    const det = $('.buy-ficha', buy);
    const body = $('.buy-ficha-body', buy);
    det.open = false;
    body.textContent = '';
    const secs = ficha && Array.isArray(ficha.secciones) ? ficha.secciones : [];
    if (!ficha || !(ficha.intro || secs.length)) { det.hidden = true; return; }
    const add = (tag, text, cls) => {
      const n = document.createElement(tag);
      n.textContent = text;
      if (cls) n.className = cls;
      body.appendChild(n);
      return n;
    };
    if (ficha.intro) add('p', ficha.intro, 'buy-ficha-intro');
    secs.forEach((sec) => {
      if (sec.titulo) add('h4', sec.titulo);
      if (sec.texto) add('p', sec.texto);
      if (Array.isArray(sec.items) && sec.items.length) {
        const ul = add('ul', '');
        sec.items.forEach((it) => {
          const li = document.createElement('li');
          li.textContent = it;
          ul.appendChild(li);
        });
      }
    });
    if (ficha.pie) add('p', ficha.pie, 'buy-ficha-pie');
    det.hidden = false;
  };
  // el mensaje lleva la prenda y el talle, así el comprobante llega con todo lo necesario
  const refresh = () => {
    if (!cur) return;
    const size = $('input[name="talle"]:checked', buy);
    const t = size ? ` (talle ${size.value})` : '';
    const text = cur.mp
      ? `Hola LTGL Records! Compré por Mercado Pago: ${cur.name}${t}. Te paso el comprobante${cur.sizes && !size ? ' y el talle' : ''} para coordinar la entrega.`
      : `Hola LTGL Records! Quiero comprar: ${cur.name}${t}. ¿Me pasás precio${size ? '' : ', talles'} y entrega?`;
    const wa = $('.buy-wa', buy);
    if (L.whatsapp) wa.href = `${L.whatsapp}?text=${encodeURIComponent(text)}`;
    wa.hidden = !L.whatsapp;
    const mail = $('.buy-mail', buy);
    const subject = `${cur.mp ? 'Compra' : 'Consulta'} de merch: ${cur.name}${t}`;
    if (L.email) mail.href = `mailto:${L.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    mail.hidden = !L.email;
    if (cur.tabla) {
      const sel = size ? size.value : '';
      const row = sel ? cur.tabla.filas[sel] : null;
      $$('.buy-table tbody tr', buy).forEach((tr) => tr.classList.toggle('is-sel', tr.dataset.talle === sel));
      $$('.buy-tee .pill', buy).forEach((g) => {
        const i = cur.tabla.columnas.findIndex((c) => String(c).toLowerCase() === g.dataset.col);
        setPill(g, g.dataset.col.toUpperCase() + (row && row[i] != null ? ` ${row[i]}` : ''));
      });
    }
  };
  const openBuy = (p, from) => {
    const cfg = shopCfg[p.dataset.prod] || {};
    const ficha = (cfg.ficha && fichas[cfg.ficha]) || null;
    const tabla = ficha && ficha.tabla && ficha.tabla.filas && Array.isArray(ficha.tabla.columnas) ? ficha.tabla : null;
    let sizes = Array.isArray(cfg.talles) ? cfg.talles.filter(Boolean).map(String) : [];
    if (!sizes.length && tabla) sizes = Object.keys(tabla.filas);
    cur = { name: $('.shop-name', p).textContent.trim(), mp: String(cfg.mp || '').trim(), sizes: sizes.length > 0, tabla };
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
    // un solo talle (las gorras): queda elegido y la leyenda no pide elegir
    $('.buy-sizes legend', buy).textContent = sizes.length === 1 ? 'Talle' : 'Elegí el talle';
    if (sizes.length === 1) $('input[name="talle"]', list).checked = true;
    const fit = $('.buy-fit', buy);
    fit.textContent = (ficha && ficha.calce) || '';
    fit.hidden = !fit.textContent;
    const guide = $('.buy-guide', buy);
    const gb = $('.buy-guide-body', buy);
    guide.open = false;
    gb.textContent = '';
    if (tabla) {
      const fig = drawGuide(tabla.dibujo, tabla.columnas);
      if (fig) gb.insertAdjacentHTML('beforeend', fig);
      gb.appendChild(buildTable(tabla, cur.name));
      if (tabla.nota) {
        const n = document.createElement('p');
        n.className = 'buy-guide-note';
        n.textContent = tabla.nota;
        gb.appendChild(n);
      }
    }
    guide.hidden = !tabla;
    renderFicha(ficha);
    $('.buy-step-pay', buy).hidden = !cur.mp;
    if (cur.mp) $('.buy-mp', buy).href = cur.mp;
    const ml = String(cfg.ml || '').trim();
    $('.buy-ml', buy).hidden = !ml;
    if (ml) $('.buy-ml', buy).href = ml;
    $('.buy-after', buy).innerHTML = cur.mp
      ? '<b>2</b>Mandanos el comprobante y coordinamos la entrega:'
      : `Esta prenda todavía no tiene link de pago. Escribinos y te pasamos precio${cur.sizes ? '' : ', talles'} y entrega:`;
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

// «Lanzar con el sello»: las demos tienen su propio formulario
const fSello = $('#f-sello');
const fMotivo = $('#f-motivo');
if (fSello && fMotivo) {
  const syncSello = () => { fSello.hidden = !/sello/i.test(fMotivo.value); };
  fMotivo.addEventListener('change', syncSello);
  syncSello();
}

/* ---------- demos del sello: llegan por Formspree, como el formulario de contacto ---------- */
const dform = $('#demo-form');
if (dform) {
  dform.noValidate = true; // primero se completa el https:// del link y después se valida
  const dmsg = $('#demo-msg');
  const send = $('#d-send');
  const link = $('#d-link');
  const mail = (C.links || {}).email || '';
  const val = (n) => String((dform.elements[n] && dform.elements[n].value) || '').trim();
  const pick = (n) => { const r = $(`input[name="${n}"]:checked`, dform); return r ? r.value : ''; };
  const fixLink = () => { const v = link.value.trim(); if (v && !/^[a-z][a-z0-9+.-]*:\/\//i.test(v)) link.value = 'https://' + v; };
  link.addEventListener('blur', fixLink);
  const resumen = () => [
    ['Artista', val('artista')], ['Email', val('email')], ['Ciudad', val('ciudad')], ['Redes', val('redes')],
    ['Link', val('link')], ['Temas', val('temas')], ['Estado', pick('estado')], ['Sonido', val('sonido')], ['IA generativa', pick('ia')],
  ].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n') + (val('mensaje') ? `\n\n${val('mensaje')}` : '');
  const otraVia = () => (mail ? ` Probá con «Mandarla por mail» o escribinos a ${mail}.` : '');
  dform.addEventListener('submit', async (e) => {
    e.preventDefault();
    fixLink();
    if (!dform.reportValidity()) return;
    const who = val('artista');
    const fd = new FormData(dform);
    fd.set('_subject', `Demo para LTGL Records · ${who}`);
    send.disabled = true;
    dmsg.className = 'form-msg';
    dmsg.textContent = 'Enviando tu demo…';
    try {
      const r = await fetch(C.formspree || dform.action, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
      if (r.ok) {
        dform.reset();
        dmsg.className = 'form-msg dm-ok';
        dmsg.textContent = `¡Gracias, ${who}! Recibimos tu demo. Te respondemos por mail en hasta 4 semanas.`;
      } else dmsg.textContent = 'No se pudo enviar.' + otraVia();
    } catch (err) {
      dmsg.textContent = 'Sin conexión.' + otraVia();
    } finally {
      send.disabled = false;
    }
  });
  // el mail sale con lo que ya esté completo
  const mailBtn = $('#d-mail');
  if (!mail) mailBtn.hidden = true;
  mailBtn.addEventListener('click', () => {
    fixLink();
    const subject = `Demo para LTGL Records${val('artista') ? ' · ' + val('artista') : ''}`;
    mailBtn.href = `mailto:${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(resumen() || 'Hola LTGL Records! Les mando mi demo:')}`;
  });
}

/* ---------- mapa ---------- */
$('#map-load').addEventListener('click', () => {
  const map = $('#map');
  map.innerHTML = `<iframe src="${map.dataset.src}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Mapa: LTGL Records, Francisco Bilbao 1397, Parque Chacabuco"></iframe>`;
  map.classList.add('is-loaded');
});

$('#year').textContent = new Date().getFullYear();
