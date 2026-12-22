/*
 * LTGL Records · estudio 3D · texturas dibujadas en canvas
 * Todo se genera en el navegador: alfombra persa, piso, madera, pantallas, afiches.
 * Los equipos van sin marcas ni logos de terceros.
 */
import { THREE, makeCanvas, canvasTex, rng, rrect, noise } from './kit.js';

const HEAD = "'Unbounded', 'Arial Black', sans-serif";
const MONO = "'JetBrains Mono', 'Courier New', monospace";

/* ---------- alfombra persa (bordó, azul y crema, como la del estudio) ---------- */
export function rugTex() {
  const W = 1024, H = 768;
  const [c, g] = makeCanvas(W, H);
  const r = rng(11);
  g.fillStyle = '#741a24'; g.fillRect(0, 0, W, H);
  const frame = (i, w, col) => {
    g.fillStyle = col;
    g.fillRect(i, i, W - 2 * i, w); g.fillRect(i, H - i - w, W - 2 * i, w);
    g.fillRect(i, i, w, H - 2 * i); g.fillRect(W - i - w, i, w, H - 2 * i);
  };
  frame(0, 88, '#1b2440');
  frame(9, 3, '#e3cfa2'); frame(78, 3, '#e3cfa2');
  const rosette = (x, y, s, col) => {
    g.save(); g.translate(x, y);
    g.fillStyle = col;
    for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, s * 0.5, s * 0.24, s * 0.5, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#9b2f34'; g.beginPath(); g.arc(0, 0, s * 0.2, 0, Math.PI * 2); g.fill();
    g.restore();
  };
  for (let x = 58; x < W - 30; x += 54) { rosette(x, 44, 17, '#caa15a'); rosette(x, H - 44, 17, '#caa15a'); }
  for (let y = 112; y < H - 90; y += 54) { rosette(44, y, 17, '#caa15a'); rosette(W - 44, y, 17, '#caa15a'); }
  frame(92, 16, '#a3333a'); frame(108, 3, '#e3cfa2'); frame(113, 10, '#1b2440'); frame(123, 2, '#e3cfa2');
  // campo: retícula de pequeñas flores
  for (let y = 152; y < H - 140; y += 38) {
    for (let x = 152; x < W - 140; x += 38) {
      const k = (Math.round((x + y) / 38)) % 3;
      g.fillStyle = k === 0 ? 'rgba(27,36,64,.55)' : k === 1 ? 'rgba(202,161,90,.42)' : 'rgba(155,47,52,.9)';
      g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 7, y); g.lineTo(x, y + 7); g.lineTo(x - 7, y); g.closePath(); g.fill();
      g.fillStyle = 'rgba(227,207,162,.35)'; g.fillRect(x - 1, y - 1, 2, 2);
    }
  }
  // medallón central en capas
  const poly = (cx, cy, rx, ry, n, rot, col) => {
    g.fillStyle = col; g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * Math.PI * 2;
      const rr = i % 2 ? 0.78 : 1;
      g.lineTo(cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr);
    }
    g.closePath(); g.fill();
  };
  const cx = W / 2, cy = H / 2;
  poly(cx, cy, 250, 175, 16, 0, '#e3cfa2');
  poly(cx, cy, 238, 164, 16, 0, '#1b2440');
  poly(cx, cy, 190, 128, 12, Math.PI / 12, '#a3333a');
  poly(cx, cy, 140, 92, 16, 0, '#e3cfa2');
  poly(cx, cy, 128, 82, 16, 0, '#2a5560');
  poly(cx, cy, 74, 50, 8, Math.PI / 8, '#caa15a');
  poly(cx, cy, 40, 28, 8, 0, '#741a24');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    rosette(cx + Math.cos(a) * 165, cy + Math.sin(a) * 112, 16, '#e3cfa2');
  }
  // esquinas del campo
  [[130, 130], [W - 130, 130], [130, H - 130], [W - 130, H - 130]].forEach(([x, y]) => {
    g.save(); g.beginPath(); g.rect(125, 125, W - 250, H - 250); g.clip();
    poly(x, y, 150, 110, 12, 0, '#1b2440');
    poly(x, y, 110, 80, 12, 0, '#a3333a');
    g.restore();
  });
  // desgaste y lana
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,235,210' : '20,10,15'},${0.03 + r() * 0.05})`;
    g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 8);
  }
  noise(g, W, H, 26, 5);
  return canvasTex(c, { aniso: 8 });
}

/* ---------- piso de porcelanato crema 60 × 60 ---------- */
export function tileTex(seed = 2) {
  const S = 512, n = 4, s = S / n;
  const [c, g] = makeCanvas(S, S);
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const v = (r() - 0.5) * 9;
      g.fillStyle = `rgb(${232 + v},${225 + v},${211 + v})`;
      g.fillRect(i * s, j * s, s, s);
      g.strokeStyle = 'rgba(170,158,136,.16)';
      g.lineWidth = 1;
      for (let k = 0; k < 3; k++) {
        g.beginPath();
        g.moveTo(i * s + r() * s, j * s);
        g.bezierCurveTo(i * s + r() * s, j * s + s * 0.3, i * s + r() * s, j * s + s * 0.7, i * s + r() * s, j * s + s);
        g.stroke();
      }
    }
  }
  g.fillStyle = '#c9bfad';
  for (let k = 0; k <= n; k++) { g.fillRect(k * s - 1.5, 0, 3, S); g.fillRect(0, k * s - 1.5, S, 3); }
  noise(g, S, S, 7, seed);
  return canvasTex(c, { repeat: [1, 1], aniso: 8 });
}

/* ---------- madera ---------- */
export function woodTex({ a = '#6a2c18', b = '#94482a', seed = 4, w = 512, h = 256, knots = true } = {}) {
  const [c, g] = makeCanvas(w, h);
  const r = rng(seed);
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, b); grd.addColorStop(0.5, a); grd.addColorStop(1, b);
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) {
    const y0 = r() * h, amp = 2 + r() * 6, f = 0.004 + r() * 0.01, ph = r() * 6;
    g.strokeStyle = `rgba(${r() < 0.5 ? '40,14,6' : '190,110,70'},${0.06 + r() * 0.12})`;
    g.lineWidth = 0.6 + r() * 1.6;
    g.beginPath();
    for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + Math.sin(x * f + ph) * amp);
    g.stroke();
  }
  if (knots) {
    for (let i = 0; i < 2; i++) {
      const x = r() * w, y = r() * h;
      for (let k = 8; k > 0; k--) { g.strokeStyle = `rgba(45,16,8,${0.08})`; g.beginPath(); g.ellipse(x, y, k * 4, k * 1.6, 0, 0, Math.PI * 2); g.stroke(); }
    }
  }
  noise(g, w, h, 8, seed);
  return canvasTex(c, { aniso: 8 });
}

/* ---------- pared blanca con textura mínima ---------- */
export function paintTex() {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = '#efece6'; g.fillRect(0, 0, 256, 256);
  noise(g, 256, 256, 5, 9);
  return canvasTex(c, { repeat: [4, 4] });
}

/* ---------- afiche con guitarras (genérico) ---------- */
export function guitarPosterTex() {
  const W = 512, H = 700;
  const [c, g] = makeCanvas(W, H);
  const r = rng(21);
  g.fillStyle = '#f3efe6'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1b1b1d'; g.font = `700 26px ${HEAD}`; g.textAlign = 'center';
  g.fillText('GUITARRAS', W / 2, 52);
  g.font = `400 12px ${MONO}`; g.fillStyle = '#6b6a66'; g.fillText('ELÉCTRICAS · ACÚSTICAS · BAJOS', W / 2, 74);
  const cols = ['#b3202a', '#151515', '#d98a1e', '#1f4f9a', '#e9e4da', '#2f7d4a', '#7a1d4f', '#c8b37a'];
  const cw = W / 5, ch = (H - 110) / 4;
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 5; i++) {
      const x = cw * (i + 0.5), y = 110 + ch * j + ch * 0.62;
      const s = 22 + r() * 4;
      const col = cols[Math.floor(r() * cols.length)];
      // mástil y clavijero
      g.fillStyle = '#5a3a22'; g.fillRect(x - 3, y - s * 4.2, 6, s * 3.6);
      g.fillStyle = '#2a2a2a'; g.fillRect(x - 5, y - s * 4.75, 10, s * 0.7);
      // cuerpo
      g.fillStyle = col; g.strokeStyle = '#111'; g.lineWidth = 1.5;
      g.beginPath();
      if ((i + j) % 3 === 0) { // acústica
        g.ellipse(x, y + s * 0.1, s * 0.95, s * 1.05, 0, 0, Math.PI * 2);
        g.ellipse(x, y - s * 1.2, s * 0.72, s * 0.75, 0, 0, Math.PI * 2);
      } else { // eléctrica con dos cuernos
        g.ellipse(x, y, s * 0.95, s * 1.1, 0, 0, Math.PI * 2);
        g.ellipse(x - s * 0.55, y - s * 1.05, s * 0.32, s * 0.55, -0.4, 0, Math.PI * 2);
        g.ellipse(x + s * 0.5, y - s * 0.95, s * 0.28, s * 0.45, 0.4, 0, Math.PI * 2);
      }
      g.fill(); g.stroke();
      g.fillStyle = (i + j) % 3 === 0 ? '#1a1a1a' : '#ece8de';
      g.beginPath();
      if ((i + j) % 3 === 0) g.arc(x, y - s * 0.65, s * 0.3, 0, Math.PI * 2); else g.ellipse(x + s * 0.2, y - s * 0.1, s * 0.35, s * 0.6, 0.2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#6b6a66'; g.font = `400 9px ${MONO}`;
      g.fillText(`N.º ${String(j * 5 + i + 1).padStart(2, '0')}`, x, 110 + ch * (j + 1) - 6);
    }
  }
  noise(g, W, H, 6, 21);
  return canvasTex(c);
}

/* ---------- cuadro de mosaico oscuro (abstracto) ---------- */
export function mosaicTex() {
  // mosaico abstracto de cuadraditos de color (sin figura ni retrato), para que el cuadro no se vea negro
  const W = 300, H = 416, S = 6;
  const [c, g] = makeCanvas(W, H);
  const r = rng(31);
  const pal = ['#e8dcc4', '#c9a27a', '#a45a2a', '#7a3b1f', '#d9762b', '#f2c14e', '#b8322a', '#5b2a4a', '#2f4d7a', '#5f8f6a', '#e7e2d9', '#3a2a22', '#9a8f86', '#d84f6a', '#f5f1e8'];
  g.fillStyle = '#1b1512'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += S) {
    for (let x = 0; x < W; x += S) {
      const col = pal[Math.floor(r() * pal.length)];
      g.fillStyle = col;
      g.fillRect(x + 0.4, y + 0.4, S - 0.8, S - 0.8);
      // cada cuadradito con algo de detalle, como una foto chiquita
      const t = r();
      if (t < 0.35) { g.fillStyle = 'rgba(20,14,10,.45)'; g.fillRect(x + 1.5 + r() * 2, y + 1.5 + r() * 2, 1.5 + r() * 2, 1.5 + r() * 2); }
      else if (t < 0.6) { g.fillStyle = 'rgba(255,250,240,.4)'; g.fillRect(x + 1, y + 1, S - 2, 1.4); }
      else if (t < 0.75) { g.fillStyle = 'rgba(20,14,10,.5)'; g.beginPath(); g.arc(x + S / 2, y + S / 2, 1.6, 0, Math.PI * 2); g.fill(); }
    }
  }
  // grano parejo y un viñeteado suave en los bordes
  const v = g.createRadialGradient(W / 2, H / 2, W * 0.35, W / 2, H / 2, W * 0.85);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.28)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  noise(g, W, H, 10, 37);
  return canvasTex(c, { aniso: 8 });
}

/* ---------- cuadro geométrico del living ---------- */
export function geoPrintTex() {
  const W = 256, H = 384;
  const [c, g] = makeCanvas(W, H);
  g.fillStyle = '#f2ede2'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#151515'; g.lineWidth = 5;
  for (let y = 30; y < H - 20; y += 26) {
    g.beginPath();
    for (let x = 18; x <= W - 18; x += 22) g.lineTo(x, y + ((x / 22) % 2 ? 9 : -9));
    g.stroke();
  }
  g.fillStyle = '#151515';
  for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(40 + i * 35, 60 + (i % 3) * 110, 9, 0, Math.PI * 2); g.fill(); }
  noise(g, W, H, 8, 41);
  return canvasTex(c);
}

/* ---------- pantalla: el isotipo de LTGL en el monitor ---------- */
export function screenLogoTex(logoImg) {
  const W = 1024, H = 576;
  const [c, g] = makeCanvas(W, H);
  const grd = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.7);
  grd.addColorStop(0, '#16161b'); grd.addColorStop(1, '#050507');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1e1e24'; g.fillRect(0, 0, W, 16);
  g.fillStyle = '#9a9aa3';
  for (let i = 0; i < 6; i++) g.fillRect(14 + i * 38, 5, 24, 6);
  for (let i = 0; i < 4; i++) g.fillRect(W - 120 + i * 26, 5, 16, 6);
  // íconos a la derecha, como el escritorio de la foto
  const ic = ['#c6f432', '#3b82f6', '#f59e0b', '#ef4444', '#a855f7', '#10b981', '#f472b6', '#e5e7eb', '#22d3ee'];
  ic.forEach((col, i) => { g.fillStyle = col; rrect(g, W - 46, 34 + i * 46, 30, 30, 7); g.fill(); });
  if (logoImg) {
    const h = H * 0.6, w = h * (logoImg.width / logoImg.height);
    g.shadowColor = 'rgba(255,255,255,.35)'; g.shadowBlur = 24;
    g.drawImage(logoImg, (W - w) / 2, (H - h) / 2 + 6, w, h);
    g.shadowBlur = 0;
  }
  return canvasTex(c, { aniso: 8 });
}

/* ---------- notebook: sesión tipo DAW con clips de colores ---------- */
export function dawTex() {
  const W = 512, H = 320;
  const [c, g] = makeCanvas(W, H);
  const r = rng(51);
  g.fillStyle = '#1b1b1d'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#2b2b2f'; g.fillRect(0, 0, W, 18);
  g.fillStyle = '#c6f432'; g.fillRect(8, 6, 26, 6);
  const cols = ['#f28c28', '#7bd148', '#4f9cf5', '#e05ab3', '#f5d33b', '#59d3c7', '#b07cf2', '#f25c54'];
  const tw = (W - 70) / 8;
  for (let t = 0; t < 8; t++) {
    g.fillStyle = cols[t]; g.fillRect(6 + t * tw, 24, tw - 4, 10);
    for (let s = 0; s < 8; s++) {
      const y = 40 + s * 22;
      if (r() < 0.62) {
        g.fillStyle = cols[t]; g.globalAlpha = 0.85; g.fillRect(6 + t * tw, y, tw - 4, 18); g.globalAlpha = 1;
        g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.moveTo(10 + t * tw, y + 4); g.lineTo(16 + t * tw, y + 9); g.lineTo(10 + t * tw, y + 14); g.fill();
      } else { g.fillStyle = '#2a2a2e'; g.fillRect(6 + t * tw, y, tw - 4, 18); }
    }
  }
  g.fillStyle = '#26262a'; g.fillRect(W - 60, 24, 54, 176);
  g.fillStyle = '#c6f432'; g.fillRect(W - 40, 60 + 40, 6, 100); g.fillStyle = '#7bd148'; g.fillRect(W - 30, 80, 6, 120);
  g.fillStyle = '#141416'; g.fillRect(0, 222, W, H - 222);
  g.strokeStyle = '#59d3c7'; g.lineWidth = 1;
  g.beginPath();
  for (let x = 0; x < W; x += 2) { const a = Math.abs(Math.sin(x * 0.05) * Math.sin(x * 0.013)) * 34 + r() * 6; g.moveTo(x, 270 - a); g.lineTo(x, 270 + a); }
  g.stroke();
  return canvasTex(c);
}

/* ---------- reproductores: pantalla con forma de onda ---------- */
export function deckScreenTex(seed = 61, bpm = '128.00') {
  const W = 256, H = 160;
  const [c, g] = makeCanvas(W, H);
  const r = rng(seed);
  g.fillStyle = '#05070a'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#e9edf2'; g.font = `600 13px ${MONO}`; g.fillText(`${bpm} BPM`, 8, 18);
  g.fillStyle = '#7f8a99'; g.fillText('8A', W - 30, 18);
  g.fillStyle = '#1b2230'; g.fillRect(8, 28, W - 16, 12);
  for (let x = 8; x < W - 8; x += 2) { g.fillStyle = r() < 0.5 ? '#3a7bd5' : '#f0a030'; const a = 2 + r() * 5; g.fillRect(x, 34 - a, 1.5, a * 2); }
  g.fillStyle = '#fff'; g.fillRect(W * 0.38, 26, 2, 16);
  for (let x = 0; x < W; x += 2) {
    const a = (Math.abs(Math.sin(x * 0.08)) * 0.6 + r() * 0.4) * 38;
    const k = (x / 2) % 7;
    g.fillStyle = k < 3 ? '#2f6fe0' : k < 5 ? '#f3f6ff' : '#f0a030';
    g.fillRect(x, 96 - a, 1.6, a * 2);
  }
  g.fillStyle = '#ff3b30'; g.fillRect(W / 2 - 1, 52, 2, 92);
  return canvasTex(c);
}

/* ---------- reproductor visto desde arriba (sin marcas) ---------- */
export function deckTopTex() {
  const W = 256, H = 336;
  const [c, g] = makeCanvas(W, H);
  g.fillStyle = '#17181b'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#2c2d32'; g.lineWidth = 2; g.strokeRect(4, 4, W - 8, H - 8);
  // botonera superior
  for (let i = 0; i < 4; i++) { g.fillStyle = '#2a2b30'; rrect(g, 18 + i * 30, 104, 24, 12, 3); g.fill(); }
  // hot cues
  const hc = ['#3cf06a', '#f02b5b', '#3a8bff', '#f5a623'];
  for (let i = 0; i < 4; i++) { g.fillStyle = hc[i]; rrect(g, 18 + i * 30, 300, 24, 12, 3); g.fill(); }
  // play / cue
  g.strokeStyle = '#3cf06a'; g.lineWidth = 3; g.beginPath(); g.arc(34, 272, 13, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#f5a623'; g.beginPath(); g.arc(34, 236, 13, 0, Math.PI * 2); g.stroke();
  // fader de tempo
  g.fillStyle = '#0c0c0e'; g.fillRect(W - 30, 140, 10, 170);
  g.fillStyle = '#c9ccd2'; g.fillRect(W - 36, 214, 22, 10);
  // zona del plato
  g.fillStyle = '#0f1013'; g.beginPath(); g.arc(W / 2 + 6, 222, 92, 0, Math.PI * 2); g.fill();
  return canvasTex(c);
}

/* ---------- mixer de 4 canales visto desde arriba ---------- */
export function mixerTopTex() {
  const W = 256, H = 288;
  const [c, g] = makeCanvas(W, H);
  const grd = g.createLinearGradient(0, 0, W, 0);
  grd.addColorStop(0, '#3d3f45'); grd.addColorStop(0.5, '#4a4c53'); grd.addColorStop(1, '#3a3c42');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  noise(g, W, H, 10, 71);
  const cw = (W - 40) / 4;
  for (let ch = 0; ch < 4; ch++) {
    const x = 20 + ch * cw + cw / 2;
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.strokeRect(20 + ch * cw + 2, 10, cw - 4, 232);
    g.fillStyle = '#0c0c0e'; g.fillRect(x - 3, 168, 6, 64);
  }
  g.fillStyle = '#0c0c0e'; g.fillRect(70, 256, 116, 7);
  return canvasTex(c);
}

export function mixerLedTex() {
  const W = 256, H = 288;
  const [c, g] = makeCanvas(W, H);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const cw = (W - 40) / 4;
  for (let ch = 0; ch < 4; ch++) {
    const x = 20 + ch * cw + cw / 2 + 14;
    const lit = 5 + ((ch * 3) % 6);
    for (let i = 0; i < 12; i++) {
      if (i >= lit) continue;
      g.fillStyle = i > 9 ? '#ff3030' : i > 7 ? '#ffc400' : '#38ff6a';
      g.fillRect(x - 2, 226 - i * 6, 4, 4);
    }
  }
  return canvasTex(c);
}

/* ---------- caja de ritmos: pads de colores ---------- */
export function drumTopTex(emissive = false) {
  const W = 512, H = 200;
  const [c, g] = makeCanvas(W, H);
  g.fillStyle = emissive ? '#000' : '#141416'; g.fillRect(0, 0, W, H);
  const pads = ['#ff3b30', '#ff3b30', '#ff3b30', '#ff3b30', '#ff9500', '#ff9500', '#ff9500', '#ff9500', '#ffd60a', '#ffd60a', '#ffd60a', '#ffd60a', '#f2f2f7', '#f2f2f7', '#f2f2f7', '#f2f2f7'];
  pads.forEach((col, i) => {
    g.fillStyle = emissive ? (i % 3 ? col : '#000') : col;
    if (!emissive) g.globalAlpha = 0.7;
    rrect(g, 12 + i * 31, 160, 25, 26, 4); g.fill();
    g.globalAlpha = 1;
  });
  if (!emissive) {
    for (let k = 0; k < 11; k++) for (let j = 0; j < 2; j++) { g.fillStyle = '#2b2c30'; g.beginPath(); g.arc(40 + k * 42, 54 + j * 50, 11, 0, Math.PI * 2); g.fill(); g.fillStyle = '#d8d8d8'; g.fillRect(39 + k * 42, 44 + j * 50, 2, 8); }
    g.fillStyle = '#05070a'; g.fillRect(W - 120, 14, 100, 26);
  } else {
    g.fillStyle = '#3a8bff'; g.fillRect(W - 116, 18, 92, 18);
  }
  return canvasTex(c);
}

/* ---------- controlador de pads 8 × 8 ---------- */
export function padGridTex() {
  const W = 512, H = 384;
  const [c, g] = makeCanvas(W, H);
  const r = rng(81);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const cols = ['#c6f432', '#ff2d95', '#00d1ff', '#ffb000', '#8b5cf6', '#22c55e'];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const on = r() < 0.55;
    g.fillStyle = on ? cols[(i + j * 3) % cols.length] : '#111';
    rrect(g, 70 + i * 47, 60 + j * 39, 40, 33, 4); g.fill();
  }
  g.fillStyle = '#e8e8e8'; g.fillRect(70, 18, 372, 26);
  return canvasTex(c);
}

/* ---------- teclado de sintetizador visto desde arriba ---------- */
export function keybedTex(keys = 37, panel = '#1a1a1d', accent = '#c6f432') {
  const W = 1024, H = 256;
  const [c, g] = makeCanvas(W, H);
  g.fillStyle = panel; g.fillRect(0, 0, W, H);
  // panel de perillas
  for (let k = 0; k < 10; k++) { g.fillStyle = '#2c2c31'; g.beginPath(); g.arc(80 + k * 90, 48, 20, 0, Math.PI * 2); g.fill(); g.fillStyle = accent; g.fillRect(78 + k * 90, 30, 4, 12); }
  g.fillStyle = '#060608'; g.fillRect(W - 200, 26, 150, 44);
  // teclas
  const top = 110, kh = H - top - 8;
  const white = Math.round(keys * 7 / 12);
  const kw = (W - 40) / white;
  for (let i = 0; i < white; i++) {
    g.fillStyle = '#f4f2ec'; g.fillRect(20 + i * kw + 1, top, kw - 2, kh);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(20 + i * kw + 1, top + kh - 10, kw - 2, 10);
  }
  for (let i = 0; i < white - 1; i++) {
    const n = i % 7;
    if (n === 2 || n === 6) continue;
    g.fillStyle = '#111114'; g.fillRect(20 + (i + 1) * kw - kw * 0.3, top, kw * 0.6, kh * 0.6);
  }
  return canvasTex(c);
}

/* ---------- frente del amplificador (sin logo) ---------- */
export function ampFrontTex() {
  const W = 512, H = 420;
  const [c, g] = makeCanvas(W, H);
  const r = rng(91);
  g.fillStyle = '#121212'; g.fillRect(0, 0, W, H);
  // panel dorado
  const grd = g.createLinearGradient(0, 18, 0, 92);
  grd.addColorStop(0, '#e4c16a'); grd.addColorStop(1, '#b38a32');
  g.fillStyle = grd; g.fillRect(22, 18, W - 44, 74);
  for (let k = 0; k < 9; k++) { g.fillStyle = '#121212'; g.beginPath(); g.arc(70 + k * 46, 56, 13, 0, Math.PI * 2); g.fill(); g.fillStyle = '#d9b65c'; g.beginPath(); g.arc(70 + k * 46, 56, 7, 0, Math.PI * 2); g.fill(); }
  // ribete blanco
  g.strokeStyle = '#e9e6de'; g.lineWidth = 4; g.strokeRect(20, 102, W - 40, H - 122);
  // tela de la parrilla
  for (let y = 108; y < H - 24; y += 4) {
    for (let x = 26; x < W - 26; x += 4) {
      const v = 30 + ((x + y) % 8 === 0 ? 40 : 0) + r() * 16;
      g.fillStyle = `rgb(${v},${v},${v * 0.95})`;
      g.fillRect(x, y, 3, 3);
    }
  }
  // placa (sin texto)
  g.fillStyle = '#e9e6de'; rrect(g, W / 2 - 70, 128, 140, 34, 6); g.fill();
  g.fillStyle = '#121212'; rrect(g, W / 2 - 64, 134, 128, 22, 4); g.fill();
  return canvasTex(c);
}

/* ---------- ventana de noche: calle de Parque Chacabuco ---------- */
export function nightTex(seed = 101) {
  const W = 512, H = 384;
  const [c, g] = makeCanvas(W, H);
  const r = rng(seed);
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#070a16'); sky.addColorStop(0.55, '#141a33'); sky.addColorStop(1, '#2a1f3a');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // edificios de enfrente
  let x = 0;
  while (x < W) {
    const bw = 60 + r() * 90, bh = 120 + r() * 170;
    g.fillStyle = `rgb(${10 + r() * 8},${12 + r() * 8},${22 + r() * 10})`;
    g.fillRect(x, H - bh, bw, bh);
    for (let wy = H - bh + 14; wy < H - 30; wy += 22) {
      for (let wx = x + 8; wx < x + bw - 14; wx += 18) {
        if (r() < 0.28) { g.fillStyle = r() < 0.7 ? '#f2c46b' : '#bcd3ff'; g.globalAlpha = 0.55 + r() * 0.4; g.fillRect(wx, wy, 9, 12); g.globalAlpha = 1; }
      }
    }
    x += bw + 4;
  }
  // farol
  const lamp = g.createRadialGradient(W * 0.78, H * 0.62, 2, W * 0.78, H * 0.62, 120);
  lamp.addColorStop(0, 'rgba(255,190,110,.85)'); lamp.addColorStop(1, 'rgba(255,170,90,0)');
  g.fillStyle = lamp; g.fillRect(0, 0, W, H);
  // árbol
  g.fillStyle = '#05070b';
  for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(70 + r() * 150, 120 + r() * 140, 22 + r() * 30, 0, Math.PI * 2); g.fill(); }
  g.fillRect(130, 220, 14, H - 220);
  return canvasTex(c);
}

/* ---------- estampa de la silla: LTGL STUDIO ---------- */
export function chairPrintTex() {
  const W = 512, H = 200;
  const [c, g] = makeCanvas(W, H);
  const r = rng(111);
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#f1efe9'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `800 64px ${HEAD}`;
  g.fillText('LTGL STUDIO', W / 2, 78, W - 24);
  g.font = `600 22px ${MONO}`;
  g.fillText('· BUENOS AIRES ·', W / 2, 140);
  // gastado
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.7})`; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); }
  g.globalCompositeOperation = 'source-over';
  return canvasTex(c);
}

/* ---------- lomos de vinilos y libros ---------- */
export function spinesTex(seed = 121, kind = 'vinyl') {
  const W = 512, H = 128;
  const [c, g] = makeCanvas(W, H);
  const r = rng(seed);
  g.fillStyle = '#111'; g.fillRect(0, 0, W, H);
  let x = 0;
  const pal = kind === 'vinyl'
    ? ['#d8d2c4', '#202020', '#b8322b', '#e0b13a', '#2c5aa0', '#f0ece2', '#6b2a6b', '#3a7d55', '#8a8a8a', '#c86a2a']
    : ['#7b2d26', '#1f3b5c', '#d9c8a0', '#2f2f2f', '#5d6b2f', '#a0522d', '#e8e2d4', '#40306a'];
  while (x < W) {
    const w = kind === 'vinyl' ? 3 + r() * 5 : 10 + r() * 16;
    g.fillStyle = pal[Math.floor(r() * pal.length)];
    g.fillRect(x, kind === 'vinyl' ? 0 : r() * 18, w - 1, H);
    if (kind !== 'vinyl' && r() < 0.6) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 2, 40, w - 5, 4); }
    x += w;
  }
  return canvasTex(c);
}

export function checkerTex() {
  const [c, g] = makeCanvas(256, 128);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#0d0d0f' : '#f2efe8'; g.fillRect(i * 16, j * 16, 16, 16); }
  return canvasTex(c);
}

/* ---------- unidad de rack con LEDs ---------- */
export function rackTex(emissive = false) {
  const W = 512, H = 48;
  const [c, g] = makeCanvas(W, H);
  g.fillStyle = emissive ? '#000' : '#1a1a1c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) {
    g.fillStyle = emissive ? (i % 4 === 0 ? '#ff8a1f' : i % 5 === 0 ? '#38ff6a' : '#000') : '#2d2d31';
    g.beginPath(); g.arc(60 + i * 26, 24, emissive ? 3.5 : 9, 0, Math.PI * 2); g.fill();
  }
  return canvasTex(c);
}

/* ---------- madera con sunburst (bajo) ---------- */
export function sunburstTex() {
  const [c, g] = makeCanvas(256, 256);
  const grd = g.createRadialGradient(128, 150, 10, 128, 140, 150);
  grd.addColorStop(0, '#f2b33a'); grd.addColorStop(0.45, '#c8641c'); grd.addColorStop(0.75, '#5a2410'); grd.addColorStop(1, '#120806');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  return canvasTex(c);
}

/* ---------- hojas para plantas (con transparencia) ---------- */
export function leafTex(kind = 'fiddle') {
  const W = 256, H = 256;
  const [c, g] = makeCanvas(W, H);
  g.clearRect(0, 0, W, H);
  const base = kind === 'monstera' ? '#1f5c2a' : kind === 'calathea' ? '#2e5b36' : '#2f6b2a';
  const grd = g.createLinearGradient(0, 0, W, 0);
  grd.addColorStop(0, base); grd.addColorStop(0.5, kind === 'calathea' ? '#5f8f4a' : '#3f8a35'); grd.addColorStop(1, base);
  g.fillStyle = grd;
  g.beginPath();
  if (kind === 'fiddle') {
    g.moveTo(128, 250); g.bezierCurveTo(10, 220, 10, 60, 128, 6); g.bezierCurveTo(246, 60, 246, 220, 128, 250);
  } else if (kind === 'calathea') {
    g.moveTo(128, 252); g.bezierCurveTo(60, 200, 60, 50, 128, 4); g.bezierCurveTo(196, 50, 196, 200, 128, 252);
  } else {
    g.moveTo(128, 252); g.bezierCurveTo(-10, 200, 0, 30, 128, 10); g.bezierCurveTo(256, 30, 266, 200, 128, 252);
  }
  g.fill();
  if (kind === 'monstera') {
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 5; i++) {
      const y = 60 + i * 38;
      g.beginPath(); g.moveTo(0, y); g.lineTo(96, y + 22); g.lineTo(0, y + 10); g.fill();
      g.beginPath(); g.moveTo(W, y + 8); g.lineTo(160, y + 28); g.lineTo(W, y + 18); g.fill();
    }
    g.globalCompositeOperation = 'source-over';
  }
  g.strokeStyle = 'rgba(200,230,170,.5)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(128, 250); g.lineTo(128, 12); g.stroke();
  g.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) { const y = 40 + i * 22; g.beginPath(); g.moveTo(128, y + 20); g.lineTo(60, y); g.moveTo(128, y + 20); g.lineTo(196, y); g.stroke(); }
  if (kind === 'calathea') { g.fillStyle = 'rgba(20,50,25,.55)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(128, 40 + i * 25, 30, 6, 0, 0, Math.PI * 2); g.fill(); } }
  return canvasTex(c);
}

/* ---------- telas: cortina romana, cortinas del living, mantel negro ---------- */
export function foldsTex({ base = '#f3f0e9', dir = 'h', folds = 4, dark = 'rgba(0,0,0,.16)', w = 256, h = 256, alpha = 1 } = {}) {
  const [c, g] = makeCanvas(w, h);
  g.globalAlpha = alpha;
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < folds; i++) {
    const t0 = i / folds;
    const grd = dir === 'h' ? g.createLinearGradient(0, h * t0, 0, h * (t0 + 1 / folds)) : g.createLinearGradient(w * t0, 0, w * (t0 + 1 / folds), 0);
    grd.addColorStop(0, 'rgba(255,255,255,.12)'); grd.addColorStop(0.7, 'rgba(0,0,0,0)'); grd.addColorStop(1, dark);
    g.fillStyle = grd;
    if (dir === 'h') g.fillRect(0, h * t0, w, h / folds); else g.fillRect(w * t0, 0, w / folds, h);
  }
  g.globalAlpha = 1;
  noise(g, w, h, 6, 131);
  return canvasTex(c);
}

/* ======================= noisebox «Mutación LTGL» (Lihuel Cases) ======================= */

/* una celda del tablero perforado: verde ácido con un agujero; se repite con las UV de cada cara */
export function pegCellTex() {
  const S = 64;
  const [c, g] = makeCanvas(S, S);
  g.fillStyle = '#cdf02a'; g.fillRect(0, 0, S, S);
  const cx = S / 2, cy = S / 2, R = S * 0.215;
  const grd = g.createRadialGradient(cx - R * 0.25, cy - R * 0.3, R * 0.1, cx, cy, R);
  grd.addColorStop(0, '#0f1203'); grd.addColorStop(0.7, '#262c07'); grd.addColorStop(1, '#4f5a0c');
  g.fillStyle = grd; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(250,255,190,.55)'; g.lineWidth = 1.6;
  g.beginPath(); g.arc(cx, cy, R + 0.6, 0.25, Math.PI - 0.25); g.stroke();
  g.strokeStyle = 'rgba(70,80,10,.5)'; g.lineWidth = 1.2;
  g.beginPath(); g.arc(cx, cy, R + 0.6, Math.PI + 0.3, Math.PI * 2 - 0.3); g.stroke();
  const t = canvasTex(c, { aniso: 8 });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* goma negra granulada de la tira larga */
export function pebbleTex() {
  const S = 128;
  const [c, g] = makeCanvas(S, S);
  const r = rng(77);
  g.fillStyle = '#19191b'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 260; i++) {
    const x = r() * S, y = r() * S, rad = 2.2 + r() * 1.4, l = 52 + r() * 34;
    for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) {
      const grd = g.createRadialGradient(x + ox - rad * 0.3, y + oy - rad * 0.3, 0.3, x + ox, y + oy, rad);
      grd.addColorStop(0, `rgb(${l + 26},${l + 26},${l + 28})`); grd.addColorStop(1, `rgb(${l * 0.55},${l * 0.55},${l * 0.57})`);
      g.fillStyle = grd; g.beginPath(); g.arc(x + ox, y + oy, rad, 0, Math.PI * 2); g.fill();
    }
  }
  const t = canvasTex(c, { aniso: 8 });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* placa de terciado con el isotipo de LTGL grabado en línea, como la de la noisebox */
export function noisePlateTex(logoImg) {
  const W = 512, H = 458;
  const [c, g] = makeCanvas(W, H);
  const r = rng(91);
  const grd = g.createLinearGradient(0, 0, W, H);
  grd.addColorStop(0, '#9a6337'); grd.addColorStop(0.5, '#8a552d'); grd.addColorStop(1, '#7a4825');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    const y0 = r() * H, amp = 1 + r() * 4, f = 0.006 + r() * 0.012, ph = r() * 6;
    g.strokeStyle = `rgba(${r() < 0.5 ? '60,30,12' : '200,140,90'},${0.07 + r() * 0.1})`;
    g.lineWidth = 0.6 + r() * 1.4;
    g.beginPath();
    for (let x = 0; x <= W; x += 8) g.lineTo(x, y0 + Math.sin(x * f + ph) * amp);
    g.stroke();
  }
  if (logoImg) {
    // como la placa real: letras rellenas en tono claro con un borde oscuro quemado alrededor
    const h = H * 0.84, w = h * (logoImg.width / logoImg.height);
    const x0 = (W - w) / 2, y0 = (H - h) / 2;
    const tint = (color, grow) => {
      const [lc, lg] = makeCanvas(W, H);
      const n = grow ? 20 : 1;
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        lg.drawImage(logoImg, x0 + (grow ? Math.cos(ang) * grow : 0), y0 + (grow ? Math.sin(ang) * grow : 0), w, h);
      }
      lg.globalCompositeOperation = 'source-in';
      lg.fillStyle = color; lg.fillRect(0, 0, W, H);
      return lc;
    };
    g.drawImage(tint('rgba(58,30,12,.9)', 3.2), 0, 0);
    g.drawImage(tint('#e8cfa3', 0), 0, 0);
    // vetas suaves sobre el grabado
    g.save(); g.globalAlpha = 0.18; g.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 40; i++) { g.fillStyle = '#b98a5a'; g.fillRect(0, r() * H, W, 0.8 + r() * 1.4); }
    g.restore();
  }
  // borde gastado abajo, como la de la foto
  g.fillStyle = 'rgba(40,20,8,.35)'; g.fillRect(0, H - 6, W, 6);
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(230,200,160,.35)'; g.fillRect(r() * W, H - 6 + r() * 5, 2 + r() * 6, 1.2); }
  noise(g, W, H, 9, 93);
  return canvasTex(c, { aniso: 8 });
}

/* ---------- cartelera de la barra: tablero de fieltro con letras, como el menú de un bar ---------- */
export function priceBoardTex() {
  const W = 1024, H = 742;
  const [c, g] = makeCanvas(W, H);
  const r = rng(211);
  g.fillStyle = '#121214'; g.fillRect(0, 0, W, H);
  // ranuras del fieltro, donde se enganchan las letras
  for (let y = 10; y < H; y += 22) {
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, y, W, 2);
    g.fillStyle = 'rgba(255,255,255,.045)'; g.fillRect(0, y + 2, W, 1);
  }
  noise(g, W, H, 7, 213);
  // letras sueltas: cada una un poco torcida, como puestas a mano
  const letters = (text, x, y, font, color, align = 'center', spacing = 0) => {
    g.font = font;
    const ws = [...text].map((ch) => g.measureText(ch).width + spacing);
    const total = ws.reduce((a, b) => a + b, 0) - spacing;
    let cx = align === 'center' ? x - total / 2 : x;
    g.fillStyle = color; g.textBaseline = 'alphabetic';
    [...text].forEach((ch, i) => {
      g.save();
      g.translate(cx + ws[i] / 2, y + (r() - 0.5) * 2.2);
      g.rotate((r() - 0.5) * 0.05);
      g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 3; g.shadowOffsetY = 2;
      g.textAlign = 'center';
      g.fillText(ch, 0, 0);
      g.restore();
      cx += ws[i];
    });
  };
  letters('LTGL RECORDS', W / 2, 88, `600 30px ${MONO}`, '#bdbcb5', 'center', 7);
  letters('TARIFAS', W / 2, 190, `800 92px ${HEAD}`, '#c6f432', 'center', 6);
  g.fillStyle = 'rgba(242,240,234,.5)'; g.fillRect(150, 236, W - 300, 3);
  const left = ['ESTUDIO', 'PRODUCCIÓN', 'CLASES', 'PAQUETES'];
  const right = ['ALQUILER', 'EVENTOS', 'LOGÍSTICA'];
  left.forEach((t, i) => letters('· ' + t, 150, 316 + i * 82, `600 44px ${MONO}`, '#f2f0ea', 'left', 3));
  right.forEach((t, i) => letters('· ' + t, 560, 316 + i * 82, `600 44px ${MONO}`, '#f2f0ea', 'left', 3));
  letters('CONSULTÁ POR WHATSAPP', W / 2, 680, `600 30px ${MONO}`, '#c6f432', 'center', 5);
  return canvasTex(c, { aniso: 8 });
}

/* ---------- placa del buzón de demos ---------- */
export function demoPlateTex(logoImg) {
  const W = 512, H = 318;
  const [c, g] = makeCanvas(W, H);
  g.fillStyle = '#0f0f11'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#c6f432'; g.lineWidth = 8; g.strokeRect(10, 10, W - 20, H - 20);
  if (logoImg) {
    const h = 44, w = h * (logoImg.width / logoImg.height);
    g.drawImage(logoImg, 36, 34, w, h);
  }
  g.fillStyle = '#d8d6cf'; g.font = `600 22px ${MONO}`; g.textBaseline = 'middle'; g.textAlign = 'right';
  g.fillText('LTGL RECORDS', W - 36, 58);
  g.textAlign = 'center'; g.fillStyle = '#c6f432'; g.font = `800 104px ${HEAD}`;
  g.fillText('DEMOS', W / 2, 172);
  g.fillStyle = '#f2f0ea'; g.font = `600 22px ${MONO}`;
  g.fillText('SELLO · SIN GÉNEROS', W / 2, 260);
  noise(g, W, H, 6, 217);
  return canvasTex(c, { aniso: 8 });
}
