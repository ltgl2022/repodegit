/*
 * LTGL Records · estudio 3D · interfaz en HTML sobre la escena
 * Barra inferior (◀ Entrar ▶), marcadores de cada zona, panel con el contenido
 * y pantalla de carga. El contenido de los paneles sale de la web clásica.
 */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* copia de un nodo de la web clásica, sin ids duplicados */
function cloneFrom(sel, limit = 0) {
  const src = $$(sel);
  const out = document.createDocumentFragment();
  (limit ? src.slice(0, limit) : src).forEach((n) => {
    const c = n.cloneNode(true);
    [c, ...$$('[id]', c)].forEach((x) => x.removeAttribute && x.removeAttribute('id'));
    $$('.reveal', c).concat(c.classList && c.classList.contains('reveal') ? [c] : []).forEach((x) => x.classList.add('in'));
    out.appendChild(c);
  });
  return out;
}

function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

export function createUI(section, { zones, order, texts, links, videos, embeds, onAction, immersive = false }) {
  section.classList.add('is-loading');
  section.innerHTML = `
    <canvas class="room-canvas" aria-hidden="true"></canvas>
    <div class="room-pins" role="group" aria-label="Lugares del estudio"></div>
    <div class="room-label" aria-hidden="true"></div>
    <div class="room-hud">
      <button class="room-chip" type="button" data-act="light" aria-pressed="false">Luz cálida</button>
      ${immersive ? '' : '<button class="room-chip" type="button" data-act="index">Toda la web ↓</button>'}
    </div>
    <div class="room-bar">
      <p class="room-eyebrow"></p>
      <h2 class="room-title"></h2>
      <p class="room-desc"></p>
      <div class="room-ctrl">
        <button class="room-arrow" type="button" data-act="prev" aria-label="Lugar anterior">◀</button>
        <button class="btn btn-acid room-go" type="button" data-act="go">Empezar</button>
        <button class="room-arrow" type="button" data-act="next" aria-label="Lugar siguiente">▶</button>
      </div>
      <p class="room-hint"></p>
    </div>
    <aside class="room-panel" role="dialog" aria-modal="false" aria-labelledby="room-ptitle" hidden>
      <header class="room-phead">
        <div><p class="room-eyebrow"></p><h2 class="room-ptitle" id="room-ptitle" tabindex="-1"></h2></div>
        <button class="room-x" type="button" data-act="back" aria-label="Volver al recorrido">×</button>
      </header>
      <div class="room-pbody"></div>
      <footer class="room-pfoot">
        <button class="room-arrow" type="button" data-act="prev" aria-label="Lugar anterior">◀</button>
        <a class="btn btn-line btn-sm room-more" href="#inicio" data-act="section">${immersive ? 'Ver sección completa' : 'Ver sección completa ↓'}</a>
        <button class="room-arrow" type="button" data-act="next" aria-label="Lugar siguiente">▶</button>
      </footer>
    </aside>
    <div class="room-loader" role="status">
      <img src="assets/brand/isotipo.webp" alt="" width="64" height="65">
      <p class="room-load-t">Armando el estudio…</p>
      <div class="room-progress" aria-hidden="true"><span></span></div>
      <button class="room-skip" type="button" data-act="skip" hidden>Saltar intro</button>
    </div>`;

  const canvas = $('.room-canvas', section);
  const pinsBox = $('.room-pins', section);
  const label = $('.room-label', section);
  const bar = $('.room-bar', section);
  const panel = $('.room-panel', section);
  const body = $('.room-pbody', panel);
  const loader = $('.room-loader', section);
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  $('.room-hint', bar).textContent = immersive
    ? (coarse ? 'Deslizá para girar · pellizcá para acercar · tocá un objeto' : 'Arrastrá para girar · ← → para elegir · Enter para entrar · Esc para salir')
    : (coarse ? 'Deslizá de costado para girar · tocá un objeto' : 'Arrastrá para girar · ← → para elegir · Enter para entrar');

  /* ---------- marcadores ---------- */
  const pins = {};
  Object.values(zones).forEach((z) => {
    const t = texts[z.id];
    const b = el('button', 'room-pin' + (z.door ? ' is-door' : ''));
    b.type = 'button';
    b.dataset.zone = z.id;
    b.setAttribute('aria-label', `${t.lugar}: ${t.titulo}`);
    b.innerHTML = `<span class="room-pin-dot" aria-hidden="true">${z.door ? '↔' : ''}</span><span class="room-pin-t">${esc(t.lugar)}</span>`;
    pinsBox.appendChild(b);
    pins[z.id] = b;
  });

  section.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act], .room-pin');
    if (!a || !section.contains(a)) return;
    if (a.classList.contains('room-pin')) { onAction('pin', a.dataset.zone); return; }
    const act = a.dataset.act;
    if (act === 'section') { e.preventDefault(); onAction('section', a.getAttribute('href')); return; }
    onAction(act);
  });

  /* ---------- contenido de cada panel ---------- */
  const PANELS = {
    cabina() {
      const box = el('div', 'rp-videos');
      const pick = videos.filter((v) => v.cat.includes('streams')).concat(videos.filter((v) => !v.cat.includes('streams'))).slice(0, 6);
      pick.forEach((v) => {
        const b = el('button', 'rp-video');
        b.type = 'button';
        b.innerHTML = `<img src="https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>${esc(v.t)}</span>`;
        b.setAttribute('aria-label', `Reproducir: ${v.t}`);
        b.addEventListener('click', () => {
          // la web escucha este aviso y abre su reproductor; si no lo hace, se usa la tarjeta de la grilla
          const ev = new CustomEvent('ltgl:play', { detail: { id: v.id }, cancelable: true });
          if (!document.dispatchEvent(ev)) return;
          const c = document.querySelector(`.vcard[data-id="${CSS.escape(v.id)}"]`);
          if (c) c.click();
        });
        box.appendChild(b);
      });
      const f = document.createDocumentFragment();
      f.appendChild(el('p', 'rp-lead', 'Cada mes la cabina se vuelve un set en vivo: <b>Streaming Sessions</b>, LTGL Sessions y Live Raw Sessions. Tocá un video: sigue sonando mientras recorrés el estudio, y también cuando volvés a la web.'));
      f.appendChild(box);
      return f;
    },
    aro() {
      const f = document.createDocumentFragment();
      f.appendChild(el('p', 'rp-lead', 'Cada sesión se filma con tres cámaras: <b>el celular en el aro de luz, una Insta360 X5 y una webcam</b>, ubicadas estratégicamente en el estudio, en el club o en cada sesión. Todo sale por las dos cuentas.'));
      const prof = el('div', 'rp-ig'); prof.appendChild(cloneFrom('#instagram .ig-profiles')); f.appendChild(prof);
      const grid = el('div', 'rp-igfeed'); grid.appendChild(cloneFrom('#instagram .ig-feed > a', 6)); f.appendChild(grid);
      return f;
    },
    noisebox() {
      // todo sale de la sección de la web, así el panel y la sección dicen lo mismo
      const f = document.createDocumentFragment();
      f.appendChild(cloneFrom('#noisebox .nb-sub'));
      f.appendChild(cloneFrom('#noisebox .nb-copy .lead'));
      const g = el('div', 'rp-thumbs rp-nb');
      g.appendChild(cloneFrom('#noisebox .nb-media .zoom'));
      f.appendChild(g);
      f.appendChild(cloneFrom('#noisebox .nb-copy .body-d'));
      const act = cloneFrom('#noisebox .nb-copy .actions');
      $$('[data-universe]', act).forEach((n) => n.remove());
      f.appendChild(act);
      return f;
    },
    pantalla() {
      const f = document.createDocumentFragment();
      f.appendChild(el('p', 'rp-lead', 'La música de LTGL y del sello, en la plataforma que uses.'));
      const tabs = el('div', 'rp-tabs');
      tabs.setAttribute('role', 'tablist');
      const frame = el('div', 'rp-embed');
      const list = [['spotify', 'Spotify', embeds.spotifyArtista, 352], ['soundcloud', 'SoundCloud', embeds.soundcloudPerfil, 400], ['youtube', 'YouTube', embeds.youtubeCanal, 0]];
      const show = (i) => {
        $$('button', tabs).forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.classList.toggle('is-on', i === j); });
        const [, name, src, h] = list[i];
        frame.innerHTML = `<iframe src="${esc(src)}" ${h ? `height="${h}"` : 'style="aspect-ratio:16/9;height:auto"'} loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen title="LTGL en ${name}"></iframe>`;
      };
      list.forEach(([, name], i) => {
        const b = el('button', 'rp-tab', name);
        b.type = 'button'; b.setAttribute('role', 'tab');
        b.addEventListener('click', () => show(i));
        tabs.appendChild(b);
      });
      f.appendChild(tabs); f.appendChild(frame);
      show(0);
      return f;
    },
    escritorio() {
      const f = document.createDocumentFragment();
      f.appendChild(el('p', 'rp-lead', 'Del escritorio salen las mezclas, los masters y las piezas del sello. Cuatro áreas, a medida:'));
      const c = el('div', 'rp-svc'); c.appendChild(cloneFrom('#servicios .cards-4 > .svc')); f.appendChild(c);
      return f;
    },
    silla() {
      const f = document.createDocumentFragment();
      f.appendChild(cloneFrom('#merch .sec-head .lead'));
      // todos los mockups del carrusel (las fotos de gente quedan en la web); tocar uno lo abre en grande
      const g = el('div', 'rp-merch');
      $$('#merch .c3-ring img[data-full]').forEach((img) => {
        const fc = $('figcaption', img.closest('figure'));
        const cap = fc ? fc.textContent : '';
        const b = el('button', 'zoom', `<img src="${esc(img.getAttribute('src'))}" alt="${esc(img.alt)}" loading="lazy"><span>${esc(cap)}</span>`);
        b.type = 'button';
        b.dataset.zoom = img.dataset.full;
        b.dataset.caption = cap;
        g.appendChild(b);
      });
      f.appendChild(g);
      f.appendChild(el('p', 'rp-cta', '<a class="btn btn-acid btn-sm" href="#tienda" data-act="section">Comprar merch</a>'));
      return f;
    },
    estanteria() {
      const f = document.createDocumentFragment();
      f.appendChild(el('p', 'rp-lead', 'Elegí un formato y te escribimos por WhatsApp. Todo el equipamiento también se alquila por jornada.'));
      const p = el('div', 'rp-packs'); p.appendChild(cloneFrom('#formatos .packs > .pack'));
      p.addEventListener('click', (e) => {
        const b = e.target.closest('.pack');
        if (!b) return;
        const msg = `Hola LTGL Records! Quiero consultar por el paquete «${b.dataset.pack}».`;
        window.open(`${links.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      });
      f.appendChild(p);
      const g = el('div', 'rp-gear'); g.appendChild(cloneFrom('#formatos .gear')); f.appendChild(g);
      return f;
    },
    guitarras() {
      const f = document.createDocumentFragment();
      f.appendChild(el('figure', 'rp-photo', '<img src="assets/img/ltgl-estudio-piso.webp" alt="LTGL sentado en el piso de este mismo rincón del estudio, con guitarras colgadas" loading="lazy"><figcaption>LTGL en este mismo rincón</figcaption>'));
      f.appendChild(cloneFrom('#artista .lede-sm'));
      f.appendChild(cloneFrom('#artista .mono-line'));
      f.appendChild(cloneFrom('#artista .artist-copy > .body-d', 1));
      f.appendChild(cloneFrom('#artista .artist-copy > .actions'));
      return f;
    },
    recepcion() {
      const f = document.createDocumentFragment();
      f.appendChild(el('p', 'rp-lead', 'Te recibimos en el living, con la cabina a un paso. Escribinos para reservar, sumarte a un stream o contratar a LTGL.'));
      const a = el('div', 'actions');
      a.innerHTML = `<a class="btn btn-acid" href="${esc(links.whatsapp)}?text=${encodeURIComponent('Hola LTGL Records! Quiero reservar el estudio.')}" target="_blank" rel="noopener">Escribinos por WhatsApp</a><a class="btn btn-line" href="#contacto" data-act="section">Ir al formulario ↓</a>`;
      f.appendChild(a);
      f.appendChild(cloneFrom('#contacto .contact-list'));
      return f;
    },
    tarifas() {
      // la lista sale de la misma planilla publicada que la sección Tarifas de la web
      const f = document.createDocumentFragment();
      f.appendChild(el('p', 'rp-lead', 'La cartelera de la barra tiene todos los precios: <b>estudio, producción, clases, paquetes, alquiler y eventos</b>. Tocá un servicio para consultarlo por WhatsApp.'));
      const box = el('div', 'rp-tf');
      const T = window.ltglTarifas;
      if (T && T.mount) T.mount(box);
      else box.appendChild(el('p', 'rp-lead', 'Las tarifas están en la sección de la web.'));
      f.appendChild(box);
      if (T && T.planilla) f.appendChild(el('p', 'rp-cta', `<a class="btn btn-line btn-sm" href="${esc(T.planilla)}" target="_blank" rel="noopener">Ver la planilla ↗</a>`));
      return f;
    },
    demos() {
      // la invitación del sello, tal cual está en la sección Demos, y el formulario para mandarla desde acá
      const f = document.createDocumentFragment();
      f.appendChild(cloneFrom('#demos .dm-lead'));
      f.appendChild(cloneFrom('#demos .dm-genres'));
      const go = el('button', 'btn btn-acid', 'Completar el formulario ↓');
      go.type = 'button';
      go.addEventListener('click', () => {
        const slot = $('.rp-dm-slot', body);
        if (!slot) return;
        body.scrollTo({ top: body.scrollTop + slot.getBoundingClientRect().top - body.getBoundingClientRect().top - 8, behavior: 'smooth' });
        const first = $('input:not([type="hidden"]):not([tabindex="-1"])', slot);
        if (first) setTimeout(() => first.focus({ preventScroll: true }), 450);
      });
      const a = el('div', 'actions'); a.appendChild(go); f.appendChild(a);
      f.appendChild(cloneFrom('#demos .dm-steps'));
      // el formulario de la web, el mismo (no una copia, así funciona igual): se muda acá al abrir el panel y vuelve a la web al salir del 3D
      f.appendChild(el('div', 'rp-dm-slot'));
      return f;
    },
    barra() {
      const f = document.createDocumentFragment();
      f.appendChild(el('p', 'rp-lead', 'Después de cada sesión, la charla sigue en la barra. Así viene la temporada:'));
      const g = el('div', 'rp-thumbs');
      ['ye-b2b', 'aniv-cabina', 'oc-2026'].forEach((n) => {
        const img = el('img');
        img.src = `assets/img/${n}.webp`; img.alt = ''; img.loading = 'lazy';
        g.appendChild(img);
      });
      f.appendChild(g);
      // los ciclos, tal cual están en «Formatos y ciclos»: cuántas fechas y sets tiene cada uno
      const list = el('ul', 'rp-cycles');
      $$('#producciones .cy').forEach((c) => {
        const k = $('.kicker', c), t = $('.h3', c), st = $('[data-cy-stats]', c);
        list.appendChild(el('li', '', `<b>${esc(t ? t.textContent : '')}</b><span>${esc(k ? k.textContent : '')}</span>${st && !st.hidden ? `<em>${st.textContent}</em>` : ''}`));
      });
      f.appendChild(list);
      // el cierre de temporada: Aniversario y Year-End, con su line-up y sus crews
      f.appendChild(cloneFrom('#producciones [data-cy="cierre"] .cy-quote'));
      f.appendChild(cloneFrom('#producciones [data-cy="cierre"] .cy-more > :not(summary)'));
      f.appendChild(el('div', 'actions', '<a class="btn btn-acid btn-sm" href="#producciones" data-act="section">Ver los ciclos ↓</a><a class="btn btn-line btn-sm" href="#fechas" data-act="section">Ver las fechas ↓</a>'));
      return f;
    },
  };

  const cache = {};
  function fillPanel(id) {
    if (!cache[id]) {
      const wrap = el('div', 'rp-inner');
      try { wrap.appendChild(PANELS[id] ? PANELS[id]() : document.createDocumentFragment()); } catch (err) { console.warn(err); }
      cache[id] = wrap;
    }
    body.replaceChildren(cache[id]);
    if (id === 'demos') {
      const slot = $('.rp-dm-slot', cache[id]);
      const form = document.getElementById('demo-form');
      if (slot && form && form.parentNode !== slot) slot.appendChild(form);
    }
    body.scrollTop = 0;
  }

  /* ---------- API ---------- */
  let lastBar = '';
  const pinW = {};
  return {
    canvas,
    pins,
    setProgress(p) { $('.room-progress span', loader).style.transform = `scaleX(${Math.max(0.04, Math.min(1, p))})`; },
    setLoaderText(t) { $('.room-load-t', loader).textContent = t; },
    showSkip(on) { $('.room-skip', loader).hidden = !on; },
    ready() { section.classList.remove('is-loading'); section.classList.add('is-ready'); setTimeout(() => { loader.hidden = true; }, 700); },
    fail() { section.classList.add('is-failed'); },
    intro(on) { section.classList.toggle('is-intro', on); if (on) { loader.hidden = false; } },
    setBar({ eyebrow, title, desc, go }) {
      const key = eyebrow + title + desc + go;
      if (key === lastBar) return;
      lastBar = key;
      $('.room-eyebrow', bar).textContent = eyebrow;
      $('.room-title', bar).textContent = title;
      $('.room-desc', bar).textContent = desc;
      $('.room-go', bar).textContent = go;
    },
    setMode(mode) {
      section.dataset.mode = mode;
    },
    setLight(warm) {
      const b = $('[data-act="light"]', section);
      b.setAttribute('aria-pressed', String(warm));
      b.textContent = warm ? 'Luz violeta' : 'Luz cálida';
    },
    openPanel(id, focus = true) {
      const t = texts[id];
      $('.room-eyebrow', panel).textContent = t.lugar;
      $('.room-ptitle', panel).textContent = t.titulo;
      const more = $('.room-more', panel);
      more.setAttribute('href', t.seccion || '#inicio');
      fillPanel(id);
      panel.hidden = false;
      void panel.offsetWidth; // que la entrada se anime después de mostrarlo
      panel.classList.add('is-open');
      if (focus) $('.room-ptitle', panel).focus({ preventScroll: true });
    },
    closePanel() {
      panel.classList.remove('is-open');
      setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, 380);
    },
    panelSize() {
      if (panel.hidden || !panel.classList.contains('is-open')) return { x: 0, y: 0 };
      const w = panel.offsetWidth, h = panel.offsetHeight;
      return w > section.clientWidth * 0.8 ? { x: 0, y: Math.min(h, section.clientHeight * 0.7) } : { x: w + 24, y: 0 };
    },
    barHeight() { return bar.offsetHeight; },
    placePins(list, width = section.clientWidth) {
      // list: [{ id, x, y, show, on, hover }]
      list.forEach((p) => {
        const b = pins[p.id];
        if (!b) return;
        b.hidden = !p.show;
        if (!p.show) return;
        b.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
        b.classList.toggle('is-on', !!p.on);
        b.classList.toggle('is-hover', !!p.hover);
        // el nombre se abre hacia el lado donde entra (se mide una sola vez, la primera vez que se muestra)
        let lw = pinW[p.id];
        if (!lw && (p.on || p.hover)) lw = pinW[p.id] = b.lastElementChild.offsetWidth;
        b.classList.toggle('is-flip', !!lw && p.x + 24 + lw > width - 8);
      });
    },
    showLabel(text, x, y) {
      if (!text) { label.classList.remove('is-on'); return; }
      label.textContent = text;
      label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      label.classList.add('is-on');
    },
    setCursor(c) { canvas.style.cursor = c; },
  };
}
