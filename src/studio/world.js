/*
 * LTGL Records · estudio 3D · la maqueta
 * Estudio (Francisco Bilbao 1397, Parque Chacabuco) y living de recepción, armados
 * a partir de las fotos de Google Maps. Medidas aproximadas en metros.
 *
 *   Estudio 3,6 × 3,2 m: escritorio bajo la ventana (norte), cabina DJ contra la pared
 *   de los cuadros (oeste), estantería blanca (este), guitarras y puerta (sur).
 *   Living al sur: sillón bajo la ventana, nicho con botellas, barra con banquetas.
 */
import { THREE, boxAt, box, rbox, cyl, plane, group, mergeStatic, std, glow, makeCanvas, canvasTex } from './kit.js';
import * as T from './textures.js';
import * as P from './props.js';
import * as NB from './noisebox.js';

const PI = Math.PI;
export const H = 2.6; // altura de techo
const WT = 0.12; // espesor de pared
const STUB = 0.16; // altura de la pared cortada

function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- materiales ---------- */
function makeKit(logoImg) {
  const tex = {
    rug: T.rugTex(),
    tilesStudio: T.tileTex(2),
    tilesLiving: T.tileTex(5),
    deskWood: T.woodTex(),
    woodLight: T.woodTex({ a: '#b07a45', b: '#d0a06a', seed: 8, knots: false }),
    stool: T.woodTex({ a: '#8a5426', b: '#a96a33', seed: 12, knots: false }),
    paint: T.paintTex(),
    poster: T.guitarPosterTex(),
    mosaic: T.mosaicTex(),
    geo: T.geoPrintTex(),
    screen: T.screenLogoTex(logoImg),
    daw: T.dawTex(),
    deckA: T.deckScreenTex(61, '128.00'),
    deckB: T.deckScreenTex(67, '127.96'),
    deckTop: T.deckTopTex(),
    mixTop: T.mixerTopTex(),
    mixLed: T.mixerLedTex(),
    drumTop: T.drumTopTex(false),
    drumLed: T.drumTopTex(true),
    pads: T.padGridTex(),
    keys49: T.keybedTex(49, '#1c1c1f', '#c6f432'),
    keys37: T.keybedTex(37, '#22232a', '#ff5a3c'),
    keys25: T.keybedTex(25, '#1a1a1d', '#ff2d95'),
    keysMini: T.keybedTex(37, '#2a2a2e', '#f5a623'),
    amp: T.ampFrontTex(),
    night: T.nightTex(101),
    nightW: T.nightTex(107),
    chair: T.chairPrintTex(),
    vinyl: T.spinesTex(121, 'vinyl'),
    books: T.spinesTex(127, 'books'),
    checker: T.checkerTex(),
    peg: T.pegCellTex(),
    pebble: T.pebbleTex(),
    plate: T.noisePlateTex(logoImg),
    rack: T.rackTex(false),
    rackLed: T.rackTex(true),
    sunburst: T.sunburstTex(),
    leafF: T.leafTex('fiddle'),
    leafM: T.leafTex('monstera'),
    leafC: T.leafTex('calathea'),
    blind: T.foldsTex({ folds: 5 }),
    skirt: T.foldsTex({ base: '#101012', dir: 'v', folds: 14, dark: 'rgba(0,0,0,.5)' }),
    priceBoard: T.priceBoardTex(),
    demoPlate: T.demoPlateTex(logoImg),
  };
  tex.tilesStudio.repeat.set(3.6 / 2.4, 3.2 / 2.4);
  tex.tilesLiving.repeat.set(6.2 / 1.7, 4.6 / 1.7);
  tex.tilesLiving.rotation = PI / 4;
  tex.tilesLiving.center.set(0.5, 0.5);

  const screen = (map, i = 1.15) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: i, roughness: 0.35, metalness: 0 });
  const phys = (color, rough = 0.3, cc = 0.8) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: cc, clearcoatRoughness: 0.1 });
  const leaf = (map) => new THREE.MeshStandardMaterial({ map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.65 });

  const m = {
    paint: std(0xdcd6d2, 0.93, 0, { map: tex.paint }),
    ceiling: std(0xf4f2ee, 0.95),
    cut: std(0x24242a, 0.9),
    base: std(0x111113, 0.85),
    floorStudio: std(0xffffff, 0.3, 0, { map: tex.tilesStudio }),
    floorLiving: std(0xffffff, 0.26, 0, { map: tex.tilesLiving }),
    rugEdge: std(0x4a1018, 1),
    rug: std(0xffffff, 1, 0, { map: tex.rug }),
    rugGrey: std(0x6f6e6b, 1),
    blackSoft: std(0x161618, 0.7, 0.05),
    blackGloss: std(0x0b0b0c, 0.25, 0.15),
    krk: std(0xf2b705, 0.42),
    alu: std(0xbcc0c6, 0.3, 0.85),
    aluDark: std(0x3a3c41, 0.38, 0.7),
    aluLight: std(0x8d9096, 0.4, 0.7),
    void: new THREE.MeshBasicMaterial({ color: 0x030303 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xbcd4e6, roughness: 0.04, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }),
    glassClear: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.3, depthWrite: false }),
    deskWood: new THREE.MeshPhysicalMaterial({ map: tex.deskWood, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.15 }),
    deskWoodDark: new THREE.MeshPhysicalMaterial({ map: tex.deskWood, color: 0xb89a8a, roughness: 0.45, clearcoat: 0.5 }),
    mesh: std(0x121214, 0.88),
    skirt: std(0xffffff, 1, 0, { map: tex.skirt }),
    deckBody: std(0x1b1c1f, 0.5, 0.25),
    knob: std(0x1e1e21, 0.45, 0.25),
    silver: std(0xc4c8ce, 0.32, 0.75),
    vinyl: std(0x0a0a0b, 0.28),
    checker: std(0xffffff, 0.55, 0, { map: tex.checker }),
    // noisebox «Mutación LTGL»: el PLA verde ácido se enciende un poco con la luz violeta
    neonLime: std(0xcdf02a, 0.55, 0, { emissive: 0xc2f21c, emissiveIntensity: 0.45 }),
    neonPeg: std(0xffffff, 0.55, 0, { map: tex.peg, emissive: 0xe8ffd0, emissiveMap: tex.peg, emissiveIntensity: 0.45 }),
    neonSeam: std(0x6f7d12, 0.7),
    bead: std(0x5c1f74, 0.45),
    steelStrip: std(0xf2f5f9, 0.24, 0.72, { side: THREE.DoubleSide, envMapIntensity: 7 }),
    pebble: std(0xffffff, 0.92, 0, { map: tex.pebble, bumpMap: tex.pebble, bumpScale: 2 }),
    noisePlate: std(0xffffff, 0.78, 0, { map: tex.plate }),
    plyEdge: std(0x1e1612, 0.7),
    popsicle: std(0xdcae7c, 0.72),
    dowel: std(0xc8915c, 0.7),
    rubberGreen: std(0x22b48e, 0.6),
    rubberPurple: std(0x6b3a8c, 0.6),
    pedalCream: std(0xe8e0c8, 0.5),
    knobTeal: std(0x1d3833, 0.45, 0.2),
    lens: std(0x0b0d14, 0.06, 0.5),
    panel: std(0xece9e2, 0.45, 0.1),
    panelDark: std(0xb5b1a8, 0.6),
    frameWhite: std(0xf6f5f1, 0.45),
    grille: std(0xe9e7e1, 0.5, 0.3),
    sill: std(0xe8e4da, 0.3),
    blind: std(0xffffff, 0.95, 0, { map: tex.blind }),
    doorWhite: std(0xf3f1eb, 0.5),
    tolex: std(0x121212, 0.82),
    spruce: std(0xe2b77e, 0.42),
    rosewood: std(0x4a2213, 0.45),
    sunburst: phys(0xffffff, 0.25, 0.9),
    guitarRed: phys(0xa0121b, 0.28, 0.9),
    guitarBlack: phys(0x0b0b0d, 0.25, 0.9),
    maple: std(0xd8b27a, 0.5),
    fretboard: std(0x2a1710, 0.6),
    chrome: std(0xe2e5ea, 0.18, 0.85, { envMapIntensity: 6 }),
    tortoise: std(0x4a1a0e, 0.35),
    string: std(0xd0d3d7, 0.3, 0.9),
    nylon: std(0x111214, 0.9),
    shadeWood: std(0xffffff, 0.75, 0, { map: tex.woodLight, side: THREE.DoubleSide, emissive: 0xffa860, emissiveIntensity: 0.1 }),
    woodLight: std(0xffffff, 0.55, 0, { map: tex.woodLight }),
    woodDark: std(0x3b2414, 0.6),
    wine: std(0x5a0a14, 0.2, 0, { transparent: true, opacity: 0.9 }),
    terracotta: std(0xb5653d, 0.85),
    potWhite: std(0xf1efe9, 0.6),
    soil: std(0x2a1d14, 1),
    bark: std(0x5a4030, 0.9),
    leaf_fiddle: leaf(tex.leafF),
    leaf_monstera: leaf(tex.leafM),
    leaf_calathea: leaf(tex.leafC),
    leatherBlack: std(0x161616, 0.48, 0.05),
    leatherBrown: std(0x3d2a1f, 0.55),
    throwWhite: std(0xefebe2, 0.95),
    cushion: std(0xf4f1ea, 0.95),
    stoolWood: std(0xffffff, 0.6, 0, { map: tex.stool }),
    voile: std(0xffffff, 0.9, 0, { transparent: true, opacity: 0.66, side: THREE.DoubleSide, emissive: 0x2a2a32, depthWrite: false }),
    counterTop: phys(0x0d0d0f, 0.18, 1),
    cabinet: std(0xf2f0ea, 0.5),
    cardboard: std(0xb78f60, 0.9),
    boxWhite: std(0xeeeae2, 0.8),
    poster: std(0xffffff, 0.8, 0, { map: tex.poster }),
    mosaic: std(0xffffff, 0.6, 0, { map: tex.mosaic }),
    geo: std(0xffffff, 0.8, 0, { map: tex.geo }),
    vinylSpines: std(0xffffff, 0.8, 0, { map: tex.vinyl }),
    books: std(0xffffff, 0.8, 0, { map: tex.books }),
    amp: std(0xffffff, 0.75, 0, { map: tex.amp }),
    rack: std(0xffffff, 0.5, 0.3, { map: tex.rack, emissive: 0xffffff, emissiveMap: tex.rackLed, emissiveIntensity: 2 }),
    deckTop: std(0xffffff, 0.45, 0.1, { map: tex.deckTop }),
    mixTop: std(0xffffff, 0.4, 0.5, { map: tex.mixTop, emissive: 0xffffff, emissiveMap: tex.mixLed, emissiveIntensity: 2.2 }),
    drumTop: std(0xffffff, 0.45, 0.1, { map: tex.drumTop, emissive: 0xffffff, emissiveMap: tex.drumLed, emissiveIntensity: 1.6 }),
    keys49: std(0xffffff, 0.45, 0, { map: tex.keys49 }),
    keys37: std(0xffffff, 0.45, 0, { map: tex.keys37 }),
    keys25: std(0xffffff, 0.45, 0, { map: tex.keys25 }),
    keysMini: std(0xffffff, 0.45, 0, { map: tex.keysMini }),
    chairPrint: std(0xffffff, 0.8, 0, { map: tex.chair, transparent: true, alphaTest: 0.2 }),
    screenLogo: screen(tex.screen, 1.0),
    screenDaw: screen(tex.daw, 0.9),
    screenDeckA: screen(tex.deckA, 1.0),
    screenDeckB: screen(tex.deckB, 1.0),
    screenDark: std(0x050507, 0.2, 0.2),
    pads: std(0x050505, 0.5, 0, { emissive: 0xffffff, emissiveMap: tex.pads, emissiveIntensity: 1.6 }),
    // cartelera de tarifas y buzón de demos: se leen también con la luz violeta
    priceBoard: std(0xffffff, 0.92, 0, { map: tex.priceBoard, emissive: 0xffffff, emissiveMap: tex.priceBoard, emissiveIntensity: 0.2 }),
    demoPlate: std(0xffffff, 0.5, 0.1, { map: tex.demoPlate, emissive: 0xffffff, emissiveMap: tex.demoPlate, emissiveIntensity: 0.25 }),
    mailbox: std(0x1d1e22, 0.36, 0.6),
    cassette: std(0xf3f1ea, 0.4, 0.05),
    night: new THREE.MeshBasicMaterial({ map: tex.night }),
    nightW: new THREE.MeshBasicMaterial({ map: tex.nightW }),
  };
  m.sunburst.map = tex.sunburst;

  const g = {
    ring: glow(0xfff6ee, 1.0),
    blueWhite: glow(0xbfe0ff, 1.3),
    deckCenter: glow(0x5aa8ff, 1.1),
    purple: glow(0xa23cff, 2.2),
    pink: glow(0xff4fd8, 1.8),
    warm: glow(0xffc07a, 1.5),
    bulb: glow(0xffc58a, 1.1),
    acid: glow(0xc6f432, 1.2),
    ceilStudio: glow(0xc9a6ff, 2.2),
    spotStudio: glow(0xffe7d0, 1.4),
    spotWarm: glow(0xffd9a8, 1.4),
    led: glow(0x38ff6a, 2),
  };
  tex.pebble.repeat.set(40, 40);
  return { m, glow: g, tex };
}

/* ---------- pared recta con ventana o puerta, vista como corte cuando hace falta ---------- */
function wallShape(len, h, door, windows) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  if (door) { s.lineTo(door.u0, 0); s.lineTo(door.u0, door.h); s.lineTo(door.u1, door.h); s.lineTo(door.u1, 0); }
  s.lineTo(len, 0); s.lineTo(len, h); s.lineTo(0, h); s.closePath();
  (windows || []).forEach((w) => {
    const p = new THREE.Path();
    p.moveTo(w.u0, w.v0); p.lineTo(w.u1, w.v0); p.lineTo(w.u1, w.v1); p.lineTo(w.u0, w.v1); p.closePath();
    s.holes.push(p);
  });
  return s;
}

/*
 * axis 'x': la pared corre en x desde a hasta b, con su cara interior en z = at;
 *   out = -1 si el exterior está hacia -z.
 * axis 'z': corre en z desde a hasta b, cara interior en x = at; out = -1 si el exterior está hacia -x.
 */
function makeWall(K, { id, axis, a, b, at, out, door, windows, rooms }) {
  const len = b - a;
  const root = new THREE.Group();
  root.name = 'wall-' + id;
  const full = new THREE.Mesh(new THREE.ExtrudeGeometry(wallShape(len, H, door, windows), { depth: WT, bevelEnabled: false }), [K.m.paint, K.m.paint]);
  // la pared cortada (vista de maqueta): un zócalo con el corte oscuro, partido en la puerta
  const stub = new THREE.Group();
  (door ? [[0, door.u0], [door.u1, len]] : [[0, len]]).forEach(([u0, u1]) => {
    const g = new THREE.ExtrudeGeometry(wallShape(u1 - u0, STUB, null, null), { depth: WT, bevelEnabled: false });
    g.translate(u0, 0, 0);
    const m = new THREE.Mesh(g, [K.m.paint, K.m.cut]);
    m.receiveShadow = true;
    stub.add(m);
  });
  [full, stub].forEach((m) => {
    if (axis === 'x') m.position.set(a, 0, out < 0 ? at - WT : at);
    else { m.rotation.y = -PI / 2; m.position.set(out < 0 ? at : at + WT, 0, a); }
  });
  full.receiveShadow = true;
  full.castShadow = true;
  stub.visible = false;
  root.add(stub, full);
  const attach = new THREE.Group();
  root.add(attach);
  const center = axis === 'x' ? new THREE.Vector3((a + b) / 2, H / 2, at) : new THREE.Vector3(at, H / 2, (a + b) / 2);
  const normals = {};
  Object.entries(rooms).forEach(([room, sign]) => {
    normals[room] = axis === 'x' ? new THREE.Vector3(0, 0, sign) : new THREE.Vector3(sign, 0, 0);
  });
  return { id, root, full, stub, attach, center, normals, k: 0 };
}

/* ======================= estantería empotrada ======================= */
function shelving(K) {
  const g = group();
  const W = 1.76, D = 0.43, Hs = 2.5;
  const x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2;
  const t = 0.025;
  boxAt(g, K.m.cabinet, x0, 0, z0, x1, Hs, z0 + 0.012);
  [x0, 0 - t / 2, x1 - t].forEach((x) => boxAt(g, K.m.cabinet, x, 0, z0, x + t, Hs, z1));
  boxAt(g, K.m.cabinet, x0, Hs - t, z0, x1, Hs, z1);
  boxAt(g, K.m.cabinet, x0, 0, z0, x1, 0.06, z1 - 0.02);
  const shelfN = [0.44, 0.8, 1.1, 1.64, 2.05];
  const shelfS = [0.5, 0.8, 1.1, 1.4, 2.05];
  const bayN = [x0 + t, -t / 2], bayS = [t / 2, x1 - t];
  shelfN.forEach((y) => boxAt(g, K.m.cabinet, bayN[0], y - 0.022, z0, bayN[1], y, z1 - 0.01));
  shelfS.forEach((y) => boxAt(g, K.m.cabinet, bayS[0], y - 0.022, z0, bayS[1], y, z1 - 0.01));
  const cN = (bayN[0] + bayN[1]) / 2, cS = (bayS[0] + bayS[1]) / 2;
  // bahía norte
  const vin = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.33, 0.3), [K.m.blackSoft, K.m.blackSoft, K.m.blackSoft, K.m.blackSoft, K.m.vinylSpines, K.m.blackSoft]);
  vin.position.set(cN, 0.06 + 0.165, 0.0); g.add(vin);
  const s1 = P.synth(K, 0.5, 0.3, 0.085, K.m.keysMini, K.m.blackSoft); s1.position.set(cN - 0.12, 0.44, 0.0); g.add(s1);
  rbox(g, K.m.boxWhite, 0.22, 0.24, 0.26, 0.01, cN + 0.27, 0.44, -0.02);
  const tt = P.turntable(K, 0xff4fd8); tt.g.position.set(cN - 0.1, 0.8, 0.02); tt.g.userData.keep = false; g.add(tt.g);
  boxAt(g, K.glow.purple, bayN[0] + 0.02, 1.1 - 0.03, z1 - 0.05, bayN[1] - 0.02, 1.1 - 0.022, z1 - 0.035);
  rbox(g, K.m.blackGloss, 0.12, 0.16, 0.1, 0.04, cN + 0.3, 0.8, 0.02);
  const amp = P.ampCombo(K, K.m.amp); amp.position.set(cN, 1.1, -0.04); g.add(amp);
  rbox(g, K.m.boxWhite, 0.42, 0.3, 0.32, 0.01, cN - 0.15, 1.64, -0.02);
  rbox(g, K.m.cardboard, 0.3, 0.22, 0.28, 0.01, cN + 0.24, 1.64, 0.0);
  rbox(g, K.m.cardboard, 0.5, 0.3, 0.34, 0.01, cN - 0.1, 2.05, -0.02);
  rbox(g, K.m.boxWhite, 0.24, 0.36, 0.3, 0.01, cN + 0.27, 2.05, -0.02);
  // bahía sur
  for (let i = 0; i < 4; i++) {
    const y0 = 0.065 + i * 0.108;
    boxAt(g, K.m.frameWhite, bayS[0] + 0.006, y0, z1 - 0.02, bayS[1] - 0.006, y0 + 0.1, z1);
    boxAt(g, K.m.aluDark, cS - 0.06, y0 + 0.07, z1, cS + 0.06, y0 + 0.08, z1 + 0.012);
  }
  const k1 = P.synth(K, 0.78, 0.26, 0.09, K.m.keys49); k1.position.set(cS, 0.5, 0.0); g.add(k1);
  const k2 = P.synth(K, 0.62, 0.27, 0.08, K.m.keys37, K.m.aluDark); k2.position.set(cS, 0.8, 0.0); g.add(k2);
  const k3 = P.synth(K, 0.47, 0.25, 0.07, K.m.keys25); k3.position.set(cS - 0.12, 1.1, 0.0); g.add(k3);
  boxAt(g, K.glow.purple, bayS[0] + 0.02, 1.4 - 0.03, z1 - 0.05, bayS[1] - 0.02, 1.4 - 0.022, z1 - 0.035);
  boxAt(g, K.glow.pink, bayS[0] + 0.02, 0.8 - 0.03, z1 - 0.05, bayS[1] - 0.02, 0.8 - 0.022, z1 - 0.035);
  box(g, K.m.blackSoft, 0.12, 0.02, 0.12, cS, 1.4, -0.02);
  box(g, K.m.blackSoft, 0.04, 0.1, 0.03, cS, 1.42, -0.03);
  box(g, K.m.blackGloss, 0.72, 0.43, 0.04, cS, 1.5, -0.03);
  plane(g, K.m.screenDark, 0.69, 0.4, cS, 1.715, -0.009);
  rbox(g, K.m.cardboard, 0.44, 0.34, 0.3, 0.01, cS - 0.14, 2.05, -0.02);
  rbox(g, K.m.boxWhite, 0.3, 0.28, 0.3, 0.01, cS + 0.24, 2.05, -0.02);
  return { g, platter: tt.platter };
}

/* ======================= mundo completo ======================= */
export async function buildWorld({ base = '' } = {}) {
  try { await Promise.race([Promise.all([document.fonts.load("800 64px 'Unbounded'"), document.fonts.load("600 32px 'JetBrains Mono'")]), wait(1500)]); } catch (e) { /* sin fuente */ }
  const logoImg = await loadImage(base + 'assets/brand/isotipo.webp').catch(() => null);
  const K = makeKit(logoImg);
  const root = new THREE.Group();
  const anim = { jogs: [], platters: [], leds: [], ring: null };
  const zones = {};
  const Z = (id, parent) => { const z = new THREE.Group(); z.name = 'zone-' + id; parent.add(z); zones[id] = { id, group: z }; return z; };

  /* ---------- base de maqueta y pisos ---------- */
  const decor = new THREE.Group(); root.add(decor);
  boxAt(decor, K.m.base, -3.0, -0.34, -0.42, 4.1, -0.02, 8.3).receiveShadow = true;
  const [lc, lg] = makeCanvas(1024, 64);
  lg.fillStyle = '#111113'; lg.fillRect(0, 0, 1024, 64);
  lg.fillStyle = '#c6f432'; lg.font = "600 26px 'JetBrains Mono', monospace"; lg.textBaseline = 'middle';
  lg.fillText('LTGL RECORDS · FRANCISCO BILBAO 1397 · PARQUE CHACABUCO', 24, 34);
  plane(decor, new THREE.MeshBasicMaterial({ map: canvasTex(lc) }), 3.6, 0.225, -1.15, -0.18, 8.302);

  const fS = boxAt(decor, K.m.floorStudio, 0, -0.02, 0, 3.6, 0, 3.2); fS.receiveShadow = true;
  const fL = boxAt(decor, K.m.floorLiving, -2.6, -0.02, 3.32, 3.6, 0, 7.9); fL.receiveShadow = true;
  boxAt(decor, K.m.floorStudio, 0.2, -0.02, 3.2, 1.0, 0.002, 3.32).receiveShadow = true;

  /* ---------- paredes ---------- */
  const walls = [
    makeWall(K, { id: 'N', axis: 'x', a: -WT, b: 3.6 + WT, at: 0, out: -1, windows: [{ u0: 1.2 + WT, u1: 2.7 + WT, v0: 1.0, v1: 2.3 }], rooms: { studio: -1 } }),
    makeWall(K, { id: 'W', axis: 'z', a: 0, b: 3.2, at: 0, out: -1, rooms: { studio: -1 } }),
    makeWall(K, { id: 'E', axis: 'z', a: 0, b: 3.2, at: 3.6, out: 1, rooms: { studio: 1 } }),
    makeWall(K, { id: 'S', axis: 'x', a: -2.6 - WT, b: 3.6 + WT, at: 3.2, out: 1, door: { u0: 2.6 + WT + 0.2, u1: 2.6 + WT + 1.0, h: 2.05 }, rooms: { studio: 1, living: -1 } }),
    makeWall(K, { id: 'LW', axis: 'z', a: 3.32, b: 7.9, at: -2.6, out: -1, windows: [{ u0: 0.83, u1: 3.33, v0: 0.55, v1: 2.25 }], rooms: { living: -1 } }),
    makeWall(K, { id: 'LE', axis: 'z', a: 3.32, b: 7.9, at: 3.6, out: 1, rooms: { living: 1 } }),
  ];
  walls.forEach((w) => root.add(w.root));
  const W = Object.fromEntries(walls.map((w) => [w.id, w]));

  /* ---------- techos (solo se ven desde adentro) ---------- */
  const inside = { studio: [], living: [] };
  const ceilS = boxAt(root, K.m.ceiling, -0.01, H, -0.01, 3.61, H + 0.02, 3.21); inside.studio.push(ceilS);
  const ceilL = boxAt(root, K.m.ceiling, -2.61, H, 3.31, 3.61, H + 0.02, 7.9); inside.living.push(ceilL);
  const lampS = P.ceilingLamp(K, K.glow.ceilStudio); lampS.position.set(1.8, H, 1.6); root.add(lampS); inside.studio.push(lampS);
  [[0.7, 0.9], [2.9, 0.9], [0.7, 2.6], [2.9, 2.6]].forEach(([x, z]) => { const s = P.spot(K, K.glow.spotStudio); s.position.set(x, H, z); root.add(s); inside.studio.push(s); });
  const track = P.trackLight(K, K.glow.spotWarm, 1.7, 5); track.position.set(-1.0, H, 5.0); track.rotation.y = 0.5; root.add(track); inside.living.push(track);
  [[-1.9, 3.9], [-0.2, 6.9], [1.9, 6.6], [2.6, 4.4]].forEach(([x, z]) => { const s = P.spot(K, K.glow.spotWarm); s.position.set(x, H, z); root.add(s); inside.living.push(s); });
  // la calle a través de las ventanas
  const nightN = plane(root, K.m.night, 4.4, 3.0, 1.95, 1.55, -0.85); inside.studio.push(nightN);
  const nightW = plane(root, K.m.nightW, 4.6, 3.0, -3.45, 1.4, 5.6); nightW.rotation.y = PI / 2; inside.living.push(nightW);
  inside.studio.concat(inside.living).forEach((o) => { o.visible = false; });

  /* ======================= ESTUDIO ======================= */
  const studio = new THREE.Group(); studio.name = 'studio'; root.add(studio);

  // alfombra persa
  const rugMats = [K.m.rugEdge, K.m.rugEdge, K.m.rug, K.m.rugEdge, K.m.rugEdge, K.m.rugEdge];
  const rug = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.012, 1.85), rugMats);
  rug.position.set(1.98, 0.006, 1.76); rug.receiveShadow = true; studio.add(rug);

  // --- escritorio (Servicios) ---
  const zDesk = Z('escritorio', studio);
  const dk = P.desk(K, 2.0, 0.75, 0.76); dk.position.set(1.85, 0, 0.395); zDesk.add(dk);
  const riserY = 0.76 + 0.006 + 0.1 + 0.022;
  [[1.28, 0.26], [2.42, -0.26]].forEach(([x, ry]) => {
    boxAt(zDesk, K.m.blackSoft, x - 0.1, riserY, 0.09, x + 0.1, riserY + 0.04, 0.32);
    const sp = P.speaker(K); sp.position.set(x, riserY + 0.04, 0.2); sp.rotation.y = ry; zDesk.add(sp);
  });
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.045, 0.22), [K.m.blackSoft, K.m.blackSoft, K.m.blackSoft, K.m.blackSoft, K.m.rack, K.m.blackSoft]);
  rack.position.set(1.85, 0.766 + 0.0225, 0.22); zDesk.add(rack);
  const ai = P.audioInterface(K, K.glow.led); ai.position.set(1.06, 0.766, 0.6); ai.rotation.y = 0.15; zDesk.add(ai);
  const pc = P.padController(K, K.m.pads); pc.position.set(1.47, 0.766, 0.57); zDesk.add(pc);
  const kb = P.computerKeyboard(K); kb.position.set(1.98, 0.766, 0.6); zDesk.add(kb);
  const hp = P.headphones(K); hp.position.set(2.6, 0.766, 0.56); hp.rotation.y = 0.5; zDesk.add(hp);
  cyl(zDesk, K.m.frameWhite, 0.04, 0.036, 0.1, 2.36, 0.766, 0.62, 16);
  const lap = P.laptopOnStand(K, K.m.screenDaw); lap.position.set(1.0, 0.766, 0.3); lap.rotation.y = 0.18; zDesk.add(lap);

  // --- pantalla (Escuchá) ---
  const zScreen = Z('pantalla', studio);
  const mon = P.monitor(K, K.m.screenLogo); mon.position.set(1.85, riserY, 0.2); zScreen.add(mon);

  // --- silla LTGL STUDIO (Merch) ---
  const zChair = Z('silla', studio);
  const ch = P.officeChair(K, K.m.chairPrint); ch.position.set(1.9, 0.012, 1.22); ch.rotation.y = PI - 0.12; zChair.add(ch);

  // --- cabina DJ (Sesiones) ---
  const zBooth = Z('cabina', studio);
  const booth = group(zBooth, 0.39, 0, 1.55, PI / 2);
  booth.add(P.boothTable(K, 2.0, 0.7, 0.92));
  const top = 0.92;
  // como en la foto de Laureano: el XDJ derecho queda bajo el cuadro de guitarras y a su derecha
  // van el pedal de delay, la noisebox (zona propia, más abajo) y la bola; adelante, la TR-8S
  const dA = P.deck(K, K.m.deckTop, K.m.screenDeckA); dA.g.position.set(0.05, top, -0.03); booth.add(dA.g);
  const mx = P.mixer(K, K.m.mixTop); mx.position.set(-0.27, top, -0.02); booth.add(mx);
  const dB = P.deck(K, K.m.deckTop, K.m.screenDeckB); dB.g.position.set(-0.59, top, -0.03); booth.add(dB.g);
  anim.jogs.push(dA.jog, dB.jog);
  const dl = NB.delayPedal(K); dl.position.set(0.282, top, -0.2); booth.add(dl);
  const dm = P.drumMachine(K, K.m.drumTop); dm.position.set(0.418, top, 0.012); booth.add(dm);
  const cb = P.checkerBall(K); cb.position.set(0.755, top, -0.15); booth.add(cb);

  // --- noisebox «Mutación LTGL», de Lihuel Cases ---
  const zNoise = Z('noisebox', studio);
  const nbBase = group(zNoise, 0.39, 0, 1.55, PI / 2);
  const nb = NB.noisebox(K); nb.position.set(0.468, top, -0.215); nbBase.add(nb);

  // --- aro de luz y micrófono (Instagram y streaming) ---
  const zRing = Z('aro', studio);
  const rl = P.ringLight(K); rl.position.set(0.13, 0.15, 1.9); rl.rotation.y = PI / 2; zRing.add(rl);
  zRing.add(P.micBoom(K, [0.1, 0.92, 1.5], [0.1, 1.44, 1.5], [0.36, 1.33, 1.33], { tail: [0.13, 1.86, 1.92], mic: false }));
  // las otras dos cámaras: una 360 en un palito detrás del XDJ izquierdo y una webcam en la punta de la cabina
  const c360 = NB.cam360(K, 0.6); c360.position.set(0.09, 0.92, 2.43); c360.rotation.y = PI / 2; zRing.add(c360);
  const wc = NB.webcam(K); wc.position.set(0.6, 0.92, 2.47); zRing.add(wc);
  wc.lookAt(1.0, 0.92, 1.75);

  // --- pared oeste: cuadros y tablero ---
  const wW = W.W.attach;
  const mos = P.framed(K, 0.52, 0.72, K.m.mosaic); mos.position.set(0.004, 1.86, 2.24); mos.rotation.y = PI / 2; wW.add(mos);
  const pos = P.framed(K, 0.46, 0.62, K.m.poster); pos.position.set(0.004, 1.79, 1.5); pos.rotation.y = PI / 2; wW.add(pos);
  const ep = P.electricPanel(K); ep.position.set(0.004, 1.72, 0.78); ep.rotation.y = PI / 2; wW.add(ep);

  // --- pared norte: ventana con rejas y cortina romana ---
  const win = P.windowUnit(K, 1.5, 1.3, { blind: 0.36 }); win.position.set(1.95, 1.0, 0); W.N.attach.add(win);

  // --- estantería (Equipos y paquetes) ---
  const zShelf = Z('estanteria', W.E.attach);
  const sh = shelving(K); sh.g.position.set(3.385, 0, 0.9); sh.g.rotation.y = -PI / 2; zShelf.add(sh.g);
  anim.platters.push(sh.platter);
  const cal = P.plant(K, 'calathea', 5, 1); cal.position.set(3.02, 0.0, 1.62); zShelf.add(cal);

  // --- rincón sureste: lámpara, fundas, mesita ---
  const se = new THREE.Group(); W.E.attach.add(se);
  const lamp = P.floorLamp(K, K.glow.bulb); lamp.position.set(3.36, 0, 1.98); se.add(lamp);
  const gb1 = P.gigBag(K); gb1.position.set(3.46, 0, 2.27); gb1.rotation.set(0, 0.2, -0.12); se.add(gb1);
  const gb2 = P.gigBag(K); gb2.position.set(3.46, 0, 2.55); gb2.rotation.set(0, -0.1, -0.08); gb2.scale.set(0.9, 0.85, 0.9); se.add(gb2);
  const st = P.sideTable(K); st.position.set(3.28, 0, 2.93); se.add(st);
  const wg = P.wineGlass(K); wg.position.set(3.22, 0.55, 2.88); se.add(wg);
  boxAt(se, K.m.boxWhite, 3.24, 0.55, 2.96, 3.44, 0.556, 3.1).rotation.y = 0.2;

  // --- guitarras colgadas en la pared sur (Artista) ---
  const zGuitars = Z('guitarras', W.S.attach);
  [['acoustic', 2.0, 0.87, 0.106], ['bass', 2.4, 0.6, 0.05], ['electric', 2.78, 0.84, 0.05], ['red', 3.14, 0.84, 0.05]].forEach(([type, x, y, d], i) => {
    const gt = P.guitar(K, type);
    gt.position.set(x, y, 3.2 - d - 0.01);
    gt.rotation.set(0, PI, (i % 2 ? 1 : -1) * 0.03);
    zGuitars.add(gt);
    const hook = P.guitarHook(K); hook.position.set(x, 2.06, 3.2); hook.rotation.y = PI; W.S.attach.add(hook);
  });
  [[2.58, 2.24, K.m.mosaic], [2.96, 2.24, K.m.geo]].forEach(([x, y, mat]) => { const f = P.framed(K, 0.18, 0.24, mat, K.m.woodDark, 0.02); f.position.set(x, y, 3.198); f.rotation.y = PI; W.S.attach.add(f); });
  const sw = P.lightSwitch(K); sw.position.set(1.16, 1.1, 3.198); sw.rotation.y = PI; W.S.attach.add(sw);

  // --- puerta del estudio ---
  const zDoor = Z('puerta', W.S.attach);
  const cas = P.doorCasing(K, 0.8, 2.05, WT); cas.position.set(0.2, 0, 3.2); zDoor.add(cas);
  const leaf = P.doorLeaf(K, 0.78, 2.03); leaf.position.set(0.99, 0.01, 3.17); leaf.rotation.y = 0.42; zDoor.add(leaf);

  /* ======================= LIVING ======================= */
  const living = new THREE.Group(); living.name = 'living'; root.add(living);
  const rugL = boxAt(living, K.m.rugGrey, -1.66, 0, 4.1, 0.36, 0.014, 6.7); rugL.receiveShadow = true;

  // --- sillón bajo la ventana (Recepción → Contacto) ---
  const zSofa = Z('recepcion', living);
  const so = P.sofa(K, 2.1, 0.9); so.position.set(-2.1, 0, 5.4); so.rotation.y = PI / 2; zSofa.add(so);
  const ot1 = P.ottoman(K, 0.56, 0.56, 0.42); ot1.position.set(-0.75, 0, 5.05); zSofa.add(ot1);
  const ot2 = P.ottoman(K, 0.56, 0.56, 0.42); ot2.position.set(-0.75, 0, 5.7); zSofa.add(ot2);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 10, 0, PI * 2, PI / 2, PI / 2), new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.3, metalness: 0.2, side: THREE.DoubleSide }));
  bowl.scale.y = 0.55; bowl.position.set(-0.75, 0.5, 5.05); zSofa.add(bowl);

  const decoL = new THREE.Group(); living.add(decoL);
  const f1 = P.plant(K, 'fiddle', 3, 1.05); f1.position.set(-2.3, 0, 4.0); decoL.add(f1);
  const mo = P.plant(K, 'monstera', 9, 1); mo.position.set(-2.25, 0, 6.85); decoL.add(mo);
  const tbl = P.sideTable(K, 0.34, 0.48); tbl.position.set(-1.55, 0, 6.85); decoL.add(tbl);
  const sm = P.plant(K, 'calathea', 13, 0.6); sm.position.set(-1.55, 0.48, 6.85); decoL.add(sm);
  // cortinas de voile
  const cur1 = P.curtain(K, 1.4, 2.3, 6); cur1.position.set(-2.52, 0.0, 4.55); cur1.rotation.y = PI / 2; W.LW.attach.add(cur1);
  const cur2 = P.curtain(K, 1.4, 2.3, 6); cur2.position.set(-2.52, 0.0, 6.25); cur2.rotation.y = PI / 2; W.LW.attach.add(cur2);
  boxAt(W.LW.attach, K.m.blackSoft, -2.55, 2.33, 3.7, -2.53, 2.35, 7.1);
  const winL = P.windowUnit(K, 2.5, 1.7, { blind: 0 }); winL.position.set(-2.6, 0.55, 5.4); winL.rotation.y = PI / 2; W.LW.attach.add(winL);

  // --- nicho con botellas y cuadro (pared norte del living) ---
  const sA = W.S.attach;
  boxAt(sA, K.m.cabinet, -1.55, 0, 3.32, -0.75, 0.92, 3.72);
  boxAt(sA, K.m.panelDark, -1.16, 0.06, 3.721, -1.14, 0.86, 3.724);
  boxAt(sA, K.m.cabinet, -1.55, 0.92, 3.32, -1.53, 2.05, 3.6);
  boxAt(sA, K.m.cabinet, -0.77, 0.92, 3.32, -0.75, 2.05, 3.6);
  boxAt(sA, K.m.cabinet, -1.55, 2.03, 3.32, -0.75, 2.05, 3.6);
  [1.32, 1.68].forEach((y) => boxAt(sA, K.m.cabinet, -1.53, y - 0.02, 3.32, -0.77, y, 3.58));
  boxAt(sA, K.glow.warm, -1.5, 2.01, 3.5, -0.8, 2.02, 3.56);
  boxAt(sA, K.glow.warm, -1.5, 1.66, 3.5, -0.8, 1.67, 3.56);
  const bcols = [0x2f5d2a, 0x6b2a12, 0xe8e2d0, 0x1d2f5a, 0x8a6a1a, 0x3a1010];
  for (let i = 0; i < 6; i++) {
    const mat = new THREE.MeshPhysicalMaterial({ color: bcols[i], roughness: 0.12, transparent: true, opacity: 0.85 });
    const bt = P.bottle(K, 0.26 + (i % 3) * 0.04, 0.035, mat, K.m.boxWhite);
    bt.position.set(-1.45 + i * 0.12, 1.68, 3.45); sA.add(bt);
  }
  const bk = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.24, 0.2), [K.m.cardboard, K.m.cardboard, K.m.cardboard, K.m.cardboard, K.m.books, K.m.cardboard]);
  bk.position.set(-1.15, 1.32 + 0.12, 3.44); sA.add(bk);
  const pr = P.framed(K, 0.34, 0.48, K.m.geo, K.m.woodLight, 0.025); pr.position.set(-0.36, 1.52, 3.322); sA.add(pr);

  // --- barra con banquetas (Post-sesión → Temporada) ---
  const zBar = Z('barra', living);
  boxAt(zBar, K.m.cabinet, 1.62, 0, 3.9, 2.02, 1.0, 5.4);
  boxAt(zBar, K.m.counterTop, 1.48, 1.0, 3.86, 2.06, 1.045, 5.44);
  [4.35, 4.95].forEach((z) => { const s = P.barStool(K); s.position.set(1.22, 0, z); s.rotation.y = 0.15; zBar.add(s); });
  const g2 = P.wineGlass(K); g2.position.set(1.7, 1.045, 4.6); zBar.add(g2);
  const b1 = P.bottle(K, 0.3, 0.04, new THREE.MeshPhysicalMaterial({ color: 0x1f3d1b, roughness: 0.1, transparent: true, opacity: 0.9 }), K.m.boxWhite); b1.position.set(1.85, 1.045, 4.9); zBar.add(b1);

  // --- cartelera de la barra (Tarifas): el menú del living, con todo lo que ofrece el estudio ---
  const zBoard = Z('tarifas', sA);
  const pb = P.framed(K, 0.72, 0.52, K.m.priceBoard, K.m.woodDark, 0.03); pb.position.set(2.2, 1.66, 3.322); zBoard.add(pb);

  // --- buzón de demos del sello, al lado de la puerta del estudio ---
  const zDemo = Z('demos', sA);
  const db = P.demoBox(K, K.m.demoPlate); db.position.set(1.46, 1.24, 3.32); zDemo.add(db);

  // --- puerta vista desde el living ---
  const zDoorL = Z('puertaLiving', sA);
  boxAt(zDoorL, K.m.doorWhite, 0.14, 0, 3.32, 0.2, 2.11, 3.336);
  boxAt(zDoorL, K.m.doorWhite, 1.0, 0, 3.32, 1.06, 2.11, 3.336);
  boxAt(zDoorL, K.m.doorWhite, 0.14, 2.05, 3.32, 1.06, 2.11, 3.336);

  /* ---------- luces ---------- */
  const L = {};
  const pl = (name, color, intensity, pos, dist = 0, parent = root) => { const l = new THREE.PointLight(color, intensity, dist, 2); l.position.set(...pos); parent.add(l); L[name] = l; return l; };
  L.hemi = new THREE.HemisphereLight(0x7a46d0, 0x1a1024, 0.22); root.add(L.hemi);
  pl('ceil', 0xa52cff, 2.4, [1.8, 2.15, 1.6]);
  pl('shelf', 0x9b3dff, 1.1, [3.0, 1.35, 0.9], 3.2);
  pl('booth', 0xd23cff, 1.8, [0.95, 1.9, 0.7], 3.4);
  pl('ring', 0xfff4ea, 0.7, [0.36, 1.57, 1.9], 2.4);
  pl('lamp', 0xffb46a, 0.9, [3.3, 1.55, 1.98], 3);
  pl('screen', 0x9db4ff, 0.5, [1.85, 1.2, 0.5], 1.6);
  pl('doorS', 0xc04cff, 1.6, [0.6, 1.4, 2.9], 2.6);
  pl('doorL', 0xb04cff, 1.3, [0.6, 1.3, 3.7], 2.6);
  pl('niche', 0xffc07a, 1.0, [-1.15, 1.85, 3.62], 2.2);
  pl('bar', 0xffd2a0, 1.8, [1.6, 2.35, 4.7], 4.5);
  pl('livingFill', 0xffe2c0, 2.0, [-0.6, 2.4, 5.6], 7);
  const key = new THREE.SpotLight(0xb466ff, 6.5, 0, 1.15, 0.85, 2);
  key.position.set(1.8, 2.52, 1.62); key.target.position.set(1.85, 0, 1.55);
  root.add(key, key.target); L.key = key;
  const keyL = new THREE.SpotLight(0xffd29a, 12, 0, 0.95, 0.8, 2);
  keyL.position.set(-1.0, 2.5, 5.0); keyL.target.position.set(-1.3, 0, 5.4);
  root.add(keyL, keyL.target); L.keyL = keyL;
  anim.leds.push(K.glow.purple, K.glow.pink);
  anim.ring = K.glow.ring;

  /* ---------- sombras: solo lo que vale la pena ---------- */
  root.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
  [nightN, nightW].forEach((o) => { o.castShadow = false; o.receiveShadow = false; });

  /* ---------- fusionar lo estático para dibujar rápido ---------- */
  Object.values(zones).forEach((z) => mergeStatic(z.group));
  walls.forEach((w) => mergeStatic(w.attach));
  [decor, decoL, se].forEach(mergeStatic);
  Object.values(zones).forEach((z) => z.group.traverse((o) => { o.userData.zone = z.id; }));

  /* ---------- zonas: dónde está cada una y cómo mirarla ---------- */
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const meta = {
    cabina: { room: 'studio', anchor: V(0.42, 1.2, 1.95), focus: { t: V(0.4, 1.12, 1.6), az: 90, pol: 62, dist: 2.75 } },
    aro: { room: 'studio', anchor: V(0.13, 1.98, 1.9), focus: { t: V(0.22, 1.5, 1.98), az: 100, pol: 76, dist: 2.3 } },
    noisebox: { room: 'studio', anchor: V(0.17, 1.38, 1.08), focus: { t: V(0.2, 1.02, 1.08), az: 82, pol: 52, dist: 0.82 } },
    pantalla: { room: 'studio', anchor: V(1.85, 1.66, 0.2), focus: { t: V(1.85, 1.22, 0.24), az: 0, pol: 82, dist: 1.3 } },
    escritorio: { room: 'studio', anchor: V(2.62, 0.98, 0.6), focus: { t: V(1.8, 0.92, 0.4), az: -10, pol: 60, dist: 2.45 } },
    silla: { room: 'studio', anchor: V(1.9, 1.42, 1.38), focus: { t: V(1.9, 0.85, 1.3), az: 10, pol: 66, dist: 1.95 } },
    estanteria: { room: 'studio', anchor: V(3.3, 2.15, 0.55), focus: { t: V(3.3, 1.25, 0.92), az: -90, pol: 76, dist: 2.75 } },
    guitarras: { room: 'studio', anchor: V(2.55, 1.6, 3.1), focus: { t: V(2.55, 1.42, 3.05), az: 180, pol: 78, dist: 2.45 } },
    puerta: { room: 'studio', anchor: V(0.6, 1.3, 3.2), door: 'living' },
    recepcion: { room: 'living', anchor: V(-2.05, 1.0, 5.4), focus: { t: V(-1.6, 0.6, 5.4), az: 90, pol: 62, dist: 3.1 } },
    barra: { room: 'living', anchor: V(1.75, 1.3, 4.65), focus: { t: V(1.6, 0.95, 4.65), az: -90, pol: 66, dist: 2.9 } },
    tarifas: { room: 'living', anchor: V(2.2, 2.04, 3.36), focus: { t: V(2.2, 1.64, 3.4), az: 0, pol: 84, dist: 1.45 } },
    demos: { room: 'living', anchor: V(1.46, 1.52, 3.42), focus: { t: V(1.46, 1.24, 3.45), az: -12, pol: 80, dist: 1.2 } },
    puertaLiving: { room: 'living', anchor: V(0.6, 1.3, 3.34), door: 'studio' },
  };
  Object.entries(meta).forEach(([id, v]) => Object.assign(zones[id], v));

  const rooms = {
    studio: { min: V(0, 0, 0), max: V(3.6, H, 3.2), inside: inside.studio, center: V(1.8, 0.7, 1.6) },
    living: { min: V(-2.6, 0, 3.32), max: V(3.6, H, 7.9), inside: inside.living, center: V(0.3, 0.6, 5.6) },
  };

  /* ---------- modos de luz ---------- */
  const modes = {
    violeta: {
      ceil: [0xa52cff, 2.4], shelf: [0x9b3dff, 1.1], booth: [0xd23cff, 1.8], key: [0xb466ff, 6.5], doorS: [0xc04cff, 1.6], doorL: [0xb04cff, 1.3],
      hemi: [0x7a46d0, 0.22], lamp: [0xffb46a, 0.9], ceilGlow: 0xc9a6ff, led: 2.2, neon: 0.45,
    },
    calida: {
      ceil: [0xffb878, 3.0], shelf: [0xffa04a, 0.8], booth: [0xff9a50, 1.0], key: [0xffc08a, 9], doorS: [0xffb070, 1.2], doorL: [0xffb070, 1.0],
      hemi: [0xb09070, 0.25], lamp: [0xffb46a, 1.6], ceilGlow: 0xffd2a0, led: 0.8, neon: 0.12,
    },
  };

  return { root, K, zones, walls, rooms, lights: L, anim, modes };
}
