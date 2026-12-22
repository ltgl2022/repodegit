/*
 * LTGL Records · estudio 3D · muebles y equipos
 * Cada función arma un objeto en coordenadas locales: frente hacia +z, apoyado en y = 0.
 */
import { THREE, box, boxAt, rbox, cyl, sph, plane, group, rod, rng } from './kit.js';

const PI = Math.PI;

/* ---------- forma simétrica a partir de la mitad derecha ---------- */
function symShape(segs) {
  // segs: curvas bezier de la mitad derecha, de abajo (0,0) hacia arriba (0,top)
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  segs.forEach((c) => s.bezierCurveTo(...c));
  const last = segs[segs.length - 1];
  s.lineTo(-last[4], last[5]);
  for (let i = segs.length - 1; i >= 0; i--) {
    const c = segs[i];
    const prev = i > 0 ? segs[i - 1] : [0, 0, 0, 0, 0, 0];
    const end = i > 0 ? [prev[4], prev[5]] : [0, 0];
    s.bezierCurveTo(-c[2], c[3], -c[0], c[1], -end[0], end[1]);
  }
  return s;
}

function planarUV(geo) {
  geo.computeBoundingBox();
  const b = geo.boundingBox;
  const p = geo.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = (p.getX(i) - b.min.x) / (b.max.x - b.min.x);
    uv[i * 2 + 1] = (p.getY(i) - b.min.y) / (b.max.y - b.min.y);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

const extrude = (shape, depth, bevel = 0.004) => new THREE.ExtrudeGeometry(shape, {
  depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 14,
});

/* ======================= escritorio de producción ======================= */
export function speaker(K) {
  const g = group();
  rbox(g, K.m.blackSoft, 0.225, 0.34, 0.28, 0.025);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.081, 0.007, 8, 32), K.m.blackGloss);
  ring.position.set(0, 0.12, 0.142); g.add(ring);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.022, 30), K.m.krk);
  cone.rotation.x = PI / 2; cone.position.set(0, 0.12, 0.134); g.add(cone);
  const cap = sph(g, K.m.blackGloss, 0.024, 0, 0.12, 0.146); cap.scale.z = 0.45;
  const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.008, 24), K.m.blackGloss);
  tw.rotation.x = PI / 2; tw.position.set(0, 0.268, 0.141); g.add(tw);
  sph(g, K.m.alu, 0.014, 0, 0.268, 0.143).scale.z = 0.6;
  boxAt(g, K.m.void, -0.06, 0.026, 0.139, 0.06, 0.04, 0.142);
  return g;
}

export function monitor(K, screenMat) {
  const g = group();
  box(g, K.m.blackSoft, 0.24, 0.012, 0.18, 0, 0, -0.02);
  box(g, K.m.blackSoft, 0.05, 0.2, 0.03, 0, 0.012, -0.05);
  box(g, K.m.blackGloss, 0.625, 0.372, 0.028, 0, 0.19, -0.02);
  const s = plane(g, screenMat, 0.6, 0.338, 0, 0.19 + 0.186, -0.005);
  s.renderOrder = 1;
  return g;
}

export function laptopOnStand(K, screenMat) {
  const g = group();
  // soporte de aluminio
  [-0.115, 0.115].forEach((x) => boxAt(g, K.m.alu, x - 0.004, 0, -0.1, x + 0.004, 0.18, 0.06));
  const top = group(g, 0, 0.17, -0.02);
  top.rotation.x = 0.24;
  box(top, K.m.alu, 0.26, 0.008, 0.25, 0, 0, 0);
  box(top, K.m.aluDark, 0.31, 0.016, 0.215, 0, 0.008, 0.01);
  const hinge = group(top, 0, 0.024, -0.095);
  hinge.rotation.x = -1.78;
  box(hinge, K.m.aluDark, 0.31, 0.21, 0.008, 0, 0, 0);
  const s = plane(hinge, screenMat, 0.286, 0.18, 0, 0.105, 0.0045);
  s.renderOrder = 1;
  return g;
}

export function audioInterface(K, ledMat) {
  const g = group();
  rbox(g, K.m.aluDark, 0.16, 0.055, 0.15, 0.012);
  box(g, K.m.alu, 0.15, 0.004, 0.14, 0, 0.055, 0);
  const knob = cyl(g, K.m.alu, 0.03, 0.032, 0.022, -0.02, 0.058, 0.005, 28);
  knob.userData.keep = false;
  cyl(g, K.m.blackSoft, 0.026, 0.026, 0.003, -0.02, 0.08, 0.005, 28);
  boxAt(g, ledMat, 0.04, 0.059, -0.05, 0.05, 0.061, 0.05);
  return g;
}

export function padController(K, padMat) {
  const g = group();
  rbox(g, K.m.blackSoft, 0.38, 0.035, 0.29, 0.008);
  const p = plane(g, padMat, 0.36, 0.27, 0, 0.0352, 0);
  p.rotation.x = -PI / 2;
  return g;
}

export function computerKeyboard(K) {
  const g = group();
  rbox(g, K.m.blackSoft, 0.44, 0.02, 0.135, 0.006);
  for (let r = 0; r < 5; r++) boxAt(g, K.m.blackGloss, -0.2, 0.02, -0.055 + r * 0.024, 0.2, 0.024, -0.04 + r * 0.024);
  rbox(g, K.m.blackSoft, 0.06, 0.032, 0.105, 0.02, 0.3, 0, 0.01);
  return g;
}

export function headphones(K) {
  const g = group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.008, 8, 24, PI), K.m.blackSoft);
  band.rotation.x = -PI / 2; band.rotation.z = PI / 2; band.position.y = 0.012;
  g.add(band);
  [-0.085, 0.085].forEach((z) => { const c = cyl(g, K.m.blackSoft, 0.042, 0.042, 0.03, 0, 0, z, 18); c.rotation.x = PI / 2; c.position.y = 0.042; });
  return g;
}

/* escritorio de madera barnizada con cajonera y estante para monitores */
export function desk(K, len = 2.0, dep = 0.75, h = 0.76) {
  const g = group();
  const x0 = -len / 2, x1 = len / 2;
  boxAt(g, K.m.deskWood, x0, h - 0.035, -dep / 2, x1, h, dep / 2);
  boxAt(g, K.m.glass, x0 + 0.02, h, -dep / 2 + 0.02, x1 - 0.02, h + 0.006, dep / 2 - 0.02);
  // cajonera izquierda
  boxAt(g, K.m.deskWood, x0 + 0.04, 0, -dep / 2 + 0.05, x0 + 0.5, h - 0.035, dep / 2 - 0.04);
  for (let i = 0; i < 3; i++) {
    const y0 = 0.05 + i * 0.22;
    boxAt(g, K.m.deskWoodDark, x0 + 0.06, y0, dep / 2 - 0.04, x0 + 0.48, y0 + 0.2, dep / 2 - 0.028);
    boxAt(g, K.m.alu, x0 + 0.22, y0 + 0.15, dep / 2 - 0.028, x0 + 0.32, y0 + 0.165, dep / 2 - 0.018);
  }
  // pata derecha y faldón
  boxAt(g, K.m.deskWood, x1 - 0.06, 0, -dep / 2 + 0.04, x1 - 0.025, h - 0.035, dep / 2 - 0.04);
  boxAt(g, K.m.deskWood, x0 + 0.5, 0.3, -dep / 2 + 0.04, x1 - 0.06, h - 0.035, -dep / 2 + 0.06);
  // estante para monitores (dos niveles)
  const sy = h + 0.006;
  [x0 + 0.35, 0, x1 - 0.35].forEach((x) => boxAt(g, K.m.deskWood, x - 0.02, sy, -dep / 2 + 0.05, x + 0.02, sy + 0.1, -dep / 2 + 0.3));
  boxAt(g, K.m.deskWood, x0 + 0.3, sy + 0.1, -dep / 2 + 0.04, x1 - 0.3, sy + 0.122, -dep / 2 + 0.31);
  return g;
}

/* silla de oficina de malla con la estampa LTGL STUDIO en el respaldo */
export function officeChair(K, printMat) {
  const g = group();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * PI * 2;
    const leg = box(g, K.m.blackSoft, 0.04, 0.03, 0.3, 0, 0.055, 0);
    leg.position.set(Math.sin(a) * 0.15, 0.07, Math.cos(a) * 0.15);
    leg.rotation.y = a;
    sph(g, K.m.blackGloss, 0.025, Math.sin(a) * 0.29, 0.025, Math.cos(a) * 0.29, 10, 8);
  }
  cyl(g, K.m.alu, 0.022, 0.026, 0.33, 0, 0.08, 0);
  rbox(g, K.m.mesh, 0.5, 0.08, 0.48, 0.035, 0, 0.42, 0.02);
  const back = group(g, 0, 0.56, -0.24);
  back.rotation.x = -0.12;
  rbox(back, K.m.mesh, 0.48, 0.64, 0.05, 0.04, 0, 0.04, 0);
  rbox(back, K.m.mesh, 0.32, 0.13, 0.05, 0.03, 0, 0.74, 0);
  const p = plane(back, printMat, 0.42, 0.164, 0, 0.5, -0.027);
  p.rotation.y = PI;
  p.renderOrder = 2;
  boxAt(g, K.m.blackSoft, -0.03, 0.43, -0.26, 0.03, 0.62, -0.22);
  [-0.26, 0.26].forEach((x) => {
    boxAt(g, K.m.blackSoft, x - 0.015, 0.5, -0.06, x + 0.015, 0.68, -0.02);
    rbox(g, K.m.blackSoft, 0.06, 0.025, 0.24, 0.01, x, 0.68, 0.0);
  });
  return g;
}

/* ======================= cabina DJ ======================= */
export function boothTable(K, len = 2.0, dep = 0.7, h = 0.92) {
  const g = group();
  boxAt(g, K.m.blackSoft, -len / 2, h - 0.03, -dep / 2, len / 2, h, dep / 2);
  boxAt(g, K.m.skirt, -len / 2, 0.015, dep / 2 - 0.012, len / 2, h - 0.03, dep / 2);
  boxAt(g, K.m.skirt, -len / 2, 0.015, -dep / 2, -len / 2 + 0.012, h - 0.03, dep / 2);
  boxAt(g, K.m.skirt, len / 2 - 0.012, 0.015, -dep / 2, len / 2, h - 0.03, dep / 2);
  return g;
}

export function deck(K, topMat, screenMat) {
  const g = group();
  box(g, K.m.deckBody, 0.31, 0.1, 0.41, 0, 0, 0);
  const t = plane(g, topMat, 0.31, 0.41, 0, 0.1005, 0);
  t.rotation.x = -PI / 2;
  const s = plane(g, screenMat, 0.17, 0.088, -0.018, 0.1012, -0.13);
  s.rotation.x = -PI / 2;
  const jog = group(g, 0.007, 0.1, 0.065);
  jog.userData.keep = true;
  cyl(jog, K.m.aluDark, 0.102, 0.104, 0.016, 0, 0, 0, 40);
  cyl(jog, K.m.alu, 0.088, 0.088, 0.004, 0, 0.016, 0, 40);
  const ringLed = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.0025, 6, 48), K.glow.blueWhite);
  ringLed.rotation.x = -PI / 2; ringLed.position.y = 0.017; jog.add(ringLed);
  cyl(jog, K.glow.deckCenter, 0.03, 0.03, 0.003, 0, 0.02, 0, 24);
  box(jog, K.m.blackSoft, 0.01, 0.003, 0.05, 0, 0.0205, 0.045);
  return { g, jog };
}

export function mixer(K, topMat) {
  const g = group();
  box(g, K.m.deckBody, 0.32, 0.095, 0.36, 0, 0, 0);
  const t = plane(g, topMat, 0.32, 0.36, 0, 0.0955, 0);
  t.rotation.x = -PI / 2;
  boxAt(g, K.m.aluLight, -0.15, 0.03, 0.18, 0.15, 0.07, 0.182);
  // perillas: 4 canales × 4 filas + máster
  const pos = [];
  [-0.101, -0.034, 0.034, 0.101].forEach((x) => [-0.142, -0.092, -0.042, 0.0].forEach((z) => pos.push([x, z])));
  pos.push([0.15, -0.15], [0.15, -0.1]);
  const knobs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0105, 0.012, 0.02, 14), K.m.knob, pos.length);
  const m4 = new THREE.Matrix4();
  pos.forEach(([x, z], i) => { m4.makeTranslation(x, 0.105, z); knobs.setMatrixAt(i, m4); });
  g.add(knobs);
  [-0.101, -0.034, 0.034, 0.101].forEach((x, i) => boxAt(g, K.m.alu, x - 0.011, 0.095, 0.055 + i * 0.012, x + 0.011, 0.11, 0.069 + i * 0.012));
  boxAt(g, K.m.alu, -0.012, 0.095, 0.134, 0.012, 0.11, 0.15);
  return g;
}

export function drumMachine(K, topMat) {
  const g = group();
  rbox(g, K.m.blackSoft, 0.4, 0.055, 0.25, 0.01);
  const t = plane(g, topMat, 0.38, 0.23, 0, 0.0555, 0);
  t.rotation.x = -PI / 2;
  return g;
}

export function smallSynth(K, color = 0xd8c24a) {
  const g = group();
  const body = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.3 });
  rbox(g, body, 0.3, 0.05, 0.14, 0.008);
  for (let i = 0; i < 8; i++) cyl(g, K.m.blackSoft, 0.009, 0.01, 0.016, -0.12 + i * 0.034, 0.05, -0.03, 12);
  for (let i = 0; i < 13; i++) boxAt(g, K.m.blackGloss, -0.13 + i * 0.02, 0.05, 0.02, -0.12 + i * 0.02, 0.056, 0.055);
  return g;
}

export function turntable(K, labelColor = 0xc6f432) {
  const g = group();
  rbox(g, K.m.silver, 0.45, 0.13, 0.35, 0.01);
  const platter = group(g, -0.05, 0.13, 0);
  platter.userData.keep = true;
  cyl(platter, K.m.aluDark, 0.152, 0.152, 0.018, 0, 0, 0, 44);
  cyl(platter, K.m.vinyl, 0.15, 0.15, 0.004, 0, 0.018, 0, 44);
  cyl(platter, new THREE.MeshStandardMaterial({ color: labelColor, roughness: 0.6 }), 0.045, 0.045, 0.0045, 0, 0.0182, 0, 24);
  cyl(platter, K.m.alu, 0.004, 0.004, 0.02, 0, 0.018, 0, 8);
  cyl(g, K.m.alu, 0.018, 0.02, 0.03, 0.16, 0.13, -0.11, 16);
  rod(g, K.m.alu, [0.16, 0.165, -0.11], [0.04, 0.17, 0.08], 0.005);
  boxAt(g, K.m.blackSoft, 0.02, 0.16, 0.07, 0.06, 0.175, 0.1);
  return { g, platter };
}

export function ringLight(K) {
  const g = group();
  cyl(g, K.m.blackSoft, 0.012, 0.012, 1.3, 0, 0, 0, 10);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.014, 10, 48), K.glow.ring);
  ring.position.set(0, 1.42, 0); g.add(ring);
  const holder = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.006, 6, 40), K.m.blackSoft);
  holder.position.set(0, 1.42, -0.01); g.add(holder);
  rod(g, K.m.blackSoft, [0, 1.3, 0], [0, 1.4, 0], 0.01);
  boxAt(g, K.m.blackGloss, -0.038, 1.34, -0.004, 0.038, 1.5, 0.006);
  boxAt(g, K.m.void, -0.034, 1.345, 0.0062, 0.034, 1.495, 0.0065);
  return g;
}

export function micBoom(K, base, elbow, tip, { tail = null, mic = true } = {}) {
  const g = group();
  cyl(g, K.m.blackSoft, 0.025, 0.03, 0.05, base[0], base[1], base[2], 12);
  rod(g, K.m.blackSoft, [base[0], base[1] + 0.05, base[2]], elbow, 0.008);
  rod(g, K.m.blackSoft, elbow, tip, 0.007);
  if (tail) {
    // brazo hacia atrás con el contrapeso en la punta
    rod(g, K.m.blackSoft, elbow, tail, 0.007);
    cyl(g, K.m.blackSoft, 0.016, 0.016, 0.04, tail[0], tail[1] - 0.02, tail[2], 12);
    sph(g, K.m.blackSoft, 0.012, elbow[0], elbow[1], elbow[2], 12, 8);
  }
  const d = new THREE.Vector3(...tip).sub(new THREE.Vector3(...elbow)).normalize();
  // con micrófono, o solo la tapa de la punta (como está hoy en el estudio)
  const head = mic ? new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.13, 16), K.m.blackGloss) : new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.035, 14), K.m.blackGloss);
  const off = mic ? 0.06 : 0.015;
  head.position.set(tip[0] + d.x * off, tip[1] + d.y * off, tip[2] + d.z * off);
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  g.add(head);
  return g;
}

export function checkerBall(K) {
  const g = group();
  sph(g, K.m.checker, 0.12, 0, 0.12, 0, 24, 16);
  return g;
}

/* ======================= paredes: cuadros, tablero, ventana, puerta ======================= */
export function framed(K, w, h, picMat, frameMat = null, depth = 0.03) {
  const g = group();
  const f = frameMat || K.m.blackGloss;
  const b = 0.022;
  boxAt(g, f, -w / 2, -h / 2, 0, w / 2, -h / 2 + b, depth);
  boxAt(g, f, -w / 2, h / 2 - b, 0, w / 2, h / 2, depth);
  boxAt(g, f, -w / 2, -h / 2 + b, 0, -w / 2 + b, h / 2 - b, depth);
  boxAt(g, f, w / 2 - b, -h / 2 + b, 0, w / 2, h / 2 - b, depth);
  plane(g, picMat, w - 2 * b, h - 2 * b, 0, 0, depth * 0.55);
  return g;
}

export function electricPanel(K) {
  const g = group();
  boxAt(g, K.m.panel, -0.19, -0.37, 0, 0.19, 0.37, 0.028);
  boxAt(g, K.m.panelDark, -0.17, 0.27, 0.028, 0.17, 0.275, 0.03);
  boxAt(g, K.m.panelDark, 0.14, -0.03, 0.028, 0.155, 0.05, 0.034);
  return g;
}

export function lightSwitch(K) {
  const g = group();
  boxAt(g, K.m.panel, -0.04, -0.06, 0, 0.04, 0.06, 0.008);
  boxAt(g, K.m.panelDark, -0.012, -0.022, 0.008, 0.012, 0.022, 0.012);
  return g;
}

/* ventana de aluminio blanco con rejas y cortina romana (en el plano de la pared, mirando a +z) */
export function windowUnit(K, w, h, { blind = 0.32, depth = 0.12 } = {}) {
  const g = group();
  const t = 0.045;
  const W = K.m.frameWhite;
  boxAt(g, W, -w / 2, 0, -depth, w / 2, t, 0);
  boxAt(g, W, -w / 2, h - t, -depth, w / 2, h, 0);
  boxAt(g, W, -w / 2, 0, -depth, -w / 2 + t, h, 0);
  boxAt(g, W, w / 2 - t, 0, -depth, w / 2, h, 0);
  boxAt(g, W, -0.02, t, -0.07, 0.02, h - t, -0.03);
  boxAt(g, W, -w / 2 + t, h * 0.55, -0.055, w / 2 - t, h * 0.55 + 0.03, -0.04);
  plane(g, K.m.glass, w - 2 * t, h - 2 * t, 0, h / 2, -0.05);
  // rejas del lado de afuera
  for (let x = -w / 2 + 0.1; x < w / 2 - 0.05; x += 0.115) boxAt(g, K.m.grille, x - 0.006, 0.02, -depth - 0.03, x + 0.006, h - 0.02, -depth - 0.018);
  [0.25, 0.6, 0.95].forEach((k) => boxAt(g, K.m.grille, -w / 2 + 0.04, h * k - 0.008, -depth - 0.034, w / 2 - 0.04, h * k + 0.008, -depth - 0.016));
  // alféizar
  boxAt(g, K.m.sill, -w / 2 - 0.05, -0.03, -0.02, w / 2 + 0.05, 0.0, 0.07);
  if (blind > 0) {
    const bl = boxAt(g, K.m.blind, -w / 2 - 0.04, h - blind, 0.015, w / 2 + 0.04, h + 0.08, 0.045);
    bl.castShadow = true;
    boxAt(g, K.m.frameWhite, -w / 2 - 0.05, h + 0.06, 0.0, w / 2 + 0.05, h + 0.1, 0.05);
  }
  return g;
}

export function doorLeaf(K, w = 0.8, h = 2.04) {
  const g = group();
  boxAt(g, K.m.doorWhite, 0, 0, -0.02, w, h, 0.02);
  [0.008, -0.008].forEach((side) => {
    boxAt(g, K.m.doorWhite, 0.12, 0.25, 0.02 * Math.sign(side), w - 0.12, 0.95, 0.024 * Math.sign(side));
    boxAt(g, K.m.doorWhite, 0.12, 1.15, 0.02 * Math.sign(side), w - 0.12, 1.85, 0.024 * Math.sign(side));
  });
  const hx = w - 0.07;
  [0.03, -0.03].forEach((z) => {
    cyl(g, K.m.alu, 0.022, 0.022, 0.01, hx, 1.0, z, 16).rotation.x = PI / 2;
    rod(g, K.m.alu, [hx, 1.0, z * 1.6], [hx - 0.11, 1.0, z * 1.6], 0.008);
  });
  return g;
}

export function doorCasing(K, w = 0.8, h = 2.05, depth = 0.12) {
  const g = group();
  const c = 0.06;
  [[-c, 0], [w, w + c]].forEach(([a, b]) => boxAt(g, K.m.doorWhite, a, 0, -0.012, b, h + c, depth + 0.012));
  boxAt(g, K.m.doorWhite, -c, h, -0.012, w + c, h + c, depth + 0.012);
  return g;
}

/* ======================= estantería blanca empotrada ======================= */
export function synth(K, w, d, h, keyMat, bodyMat = null) {
  const g = group();
  rbox(g, bodyMat || K.m.blackSoft, w, h, d, 0.008);
  const t = plane(g, keyMat, w - 0.02, d - 0.02, 0, h + 0.0005, 0);
  t.rotation.x = -PI / 2;
  return g;
}

export function ampCombo(K, frontMat) {
  const g = group();
  const mats = [K.m.tolex, K.m.tolex, K.m.tolex, K.m.tolex, frontMat, K.m.tolex];
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.48, 0.27), mats);
  b.position.y = 0.24; g.add(b);
  rbox(g, K.m.blackSoft, 0.2, 0.03, 0.05, 0.012, 0, 0.48, 0);
  return g;
}

/* ======================= rincón de guitarras ======================= */
const ELECTRIC = (() => {
  const e = new THREE.Shape();
  e.moveTo(0, 0);
  e.bezierCurveTo(0.12, 0, 0.17, 0.04, 0.165, 0.13);
  e.bezierCurveTo(0.16, 0.2, 0.11, 0.22, 0.115, 0.27);
  e.bezierCurveTo(0.12, 0.33, 0.165, 0.38, 0.145, 0.43);
  e.bezierCurveTo(0.125, 0.465, 0.09, 0.435, 0.08, 0.385);
  e.bezierCurveTo(0.07, 0.345, 0.045, 0.335, 0.026, 0.34);
  e.lineTo(-0.026, 0.34);
  e.bezierCurveTo(-0.048, 0.335, -0.066, 0.345, -0.076, 0.365);
  e.bezierCurveTo(-0.092, 0.405, -0.127, 0.41, -0.137, 0.38);
  e.bezierCurveTo(-0.15, 0.33, -0.11, 0.3, -0.115, 0.26);
  e.bezierCurveTo(-0.12, 0.21, -0.17, 0.19, -0.165, 0.12);
  e.bezierCurveTo(-0.16, 0.03, -0.11, 0, 0, 0);
  return e;
})();

const ACOUSTIC = symShape([
  [0.14, 0, 0.215, 0.05, 0.208, 0.16],
  [0.2, 0.25, 0.122, 0.26, 0.126, 0.305],
  [0.13, 0.36, 0.17, 0.4, 0.152, 0.455],
  [0.135, 0.5, 0.05, 0.505, 0.03, 0.505],
]);

/* type: acoustic | electric | bass | red */
export function guitar(K, type = 'electric') {
  const g = group();
  const isAc = type === 'acoustic';
  const isBass = type === 'bass';
  const shape = isAc ? ACOUSTIC : ELECTRIC;
  const depth = isAc ? 0.1 : 0.045;
  const geo = planarUV(extrude(shape, depth, isAc ? 0.006 : 0.004));
  const top = isAc ? K.m.spruce : isBass ? K.m.sunburst : type === 'red' ? K.m.guitarRed : K.m.guitarBlack;
  const side = isAc ? K.m.rosewood : top;
  const body = new THREE.Mesh(geo, [top, side]);
  body.position.z = -depth;
  if (isBass) body.scale.set(1.12, 1.15, 1);
  g.add(body);
  const bodyTop = isAc ? 0.505 : isBass ? 0.39 : 0.34;
  const neckLen = isAc ? 0.45 : isBass ? 0.84 : 0.64;
  const nw = isBass ? 0.042 : 0.046;
  boxAt(g, K.m.maple, -nw / 2, bodyTop - 0.06, -0.022, nw / 2, bodyTop + neckLen, -0.002);
  boxAt(g, K.m.fretboard, -nw / 2 + 0.002, bodyTop - 0.02, -0.002, nw / 2 - 0.002, bodyTop + neckLen - 0.01, 0.004);
  const hy = bodyTop + neckLen;
  const head = boxAt(g, isAc ? K.m.rosewood : type === 'electric' ? K.m.guitarBlack : K.m.maple, -0.04, hy, -0.02, 0.04, hy + 0.18, -0.004);
  head.rotation.z = isAc ? 0 : 0.08;
  for (let i = 0; i < (isBass ? 4 : 6); i++) {
    const side2 = isAc ? (i < 3 ? -1 : 1) : -1;
    const k = isAc ? (i % 3) : i;
    cyl(g, K.m.chrome, 0.007, 0.007, 0.03, side2 * 0.05, hy + 0.03 + k * (isAc ? 0.05 : 0.026), -0.012, 8).rotation.z = PI / 2;
  }
  if (isAc) {
    cyl(g, K.m.void, 0.045, 0.045, 0.004, 0, 0.3, 0.003, 28).rotation.x = PI / 2;
    const ros = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.005, 6, 32), K.m.rosewood);
    ros.position.set(0, 0.3, 0.004); g.add(ros);
    boxAt(g, K.m.rosewood, -0.06, 0.12, 0, 0.06, 0.14, 0.008);
  } else {
    if (isBass) {
      const pg = boxAt(g, K.m.tortoise, -0.1, 0.12, 0, 0.09, 0.4, 0.003);
      pg.rotation.z = 0.12;
    }
    [0.16, 0.25].forEach((y) => boxAt(g, K.m.blackSoft, -0.04, y, 0.001, 0.04, y + 0.025, 0.008));
    boxAt(g, K.m.chrome, -0.035, 0.07, 0, 0.035, 0.1, 0.01);
    [[0.08, 0.08], [0.1, 0.13]].forEach(([x, y]) => cyl(g, K.m.chrome, 0.01, 0.011, 0.012, x, y, 0.004, 12).rotation.x = PI / 2);
  }
  // cuerdas
  const n = isBass ? 4 : 6;
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * (isBass ? 0.009 : 0.0065);
    boxAt(g, K.m.string, x - 0.0007, isAc ? 0.13 : 0.085, 0.006, x + 0.0007, hy - 0.005, 0.0075);
  }
  return g;
}

export function guitarHook(K) {
  const g = group();
  cyl(g, K.m.blackSoft, 0.018, 0.018, 0.012, 0, 0, 0, 12).rotation.x = PI / 2;
  rod(g, K.m.blackSoft, [0, 0, 0.006], [0, 0.0, 0.07], 0.006);
  return g;
}

export function gigBag(K) {
  const g = group();
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.7, 6, 14), K.m.nylon);
  m.scale.set(1, 1, 0.38);
  m.position.y = 0.5;
  g.add(m);
  return g;
}

export function floorLamp(K, bulbMat) {
  const g = group();
  cyl(g, K.m.blackSoft, 0.14, 0.15, 0.02, 0, 0, 0, 24);
  cyl(g, K.m.blackSoft, 0.009, 0.009, 1.46, 0, 0.02, 0, 8);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.3, 28, 1, true), K.m.shadeWood);
  shade.position.y = 1.56; g.add(shade);
  sph(g, bulbMat, 0.05, 0, 1.5, 0, 12, 10);
  return g;
}

export function sideTable(K, s = 0.42, h = 0.55) {
  const g = group();
  boxAt(g, K.m.woodLight, -s / 2, h - 0.03, -s / 2, s / 2, h, s / 2);
  boxAt(g, K.m.woodLight, -s / 2 + 0.02, 0.14, -s / 2 + 0.02, s / 2 - 0.02, 0.16, s / 2 - 0.02);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => boxAt(g, K.m.woodLight, a * (s / 2 - 0.035) - 0.015, 0, b * (s / 2 - 0.035) - 0.015, a * (s / 2 - 0.035) + 0.015, h - 0.03, b * (s / 2 - 0.035) + 0.015));
  return g;
}

export function wineGlass(K) {
  const pts = [[0, 0], [0.032, 0], [0.032, 0.004], [0.004, 0.01], [0.004, 0.09], [0.03, 0.12], [0.038, 0.16], [0.036, 0.2]].map(([x, y]) => new THREE.Vector2(x, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), K.m.glassClear);
  const g = group();
  g.add(m);
  const wine = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.018, 0.03, 16), K.m.wine);
  wine.position.y = 0.135; g.add(wine);
  return g;
}

/* ======================= plantas ======================= */
export function plant(K, kind = 'fiddle', seed = 1, scale = 1) {
  const g = group();
  const r = rng(seed);
  const potMat = kind === 'monstera' ? K.m.terracotta : K.m.potWhite;
  const potH = kind === 'fiddle' ? 0.34 : kind === 'monstera' ? 0.3 : 0.24;
  const potR = kind === 'fiddle' ? 0.17 : kind === 'monstera' ? 0.19 : 0.13;
  cyl(g, potMat, potR, potR * 0.78, potH, 0, 0, 0, 22);
  cyl(g, K.m.soil, potR * 0.92, potR * 0.92, 0.01, 0, potH - 0.02, 0, 18);
  const leafGeo = new THREE.PlaneGeometry(1, 1);
  leafGeo.translate(0, 0.5, 0);
  const mat = K.m['leaf_' + kind];
  const count = kind === 'fiddle' ? 30 : kind === 'monstera' ? 11 : 18;
  const leaves = new THREE.InstancedMesh(leafGeo, mat, count);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  if (kind === 'fiddle') cyl(g, K.m.bark, 0.018, 0.025, 1.25 * scale, 0, potH - 0.02, 0, 8);
  for (let i = 0; i < count; i++) {
    const yaw = r() * PI * 2;
    if (kind === 'fiddle') {
      const h = potH + (0.35 + r() * 0.95) * scale;
      p.set(Math.sin(yaw) * 0.03, h, Math.cos(yaw) * 0.03);
      e.set(-(0.55 + r() * 0.6), yaw, (r() - 0.5) * 0.4, 'YXZ');
      const k = (0.2 + r() * 0.08) * scale; s.set(k * 0.75, k, 1);
    } else if (kind === 'monstera') {
      const h = potH + 0.05;
      p.set(0, h, 0);
      e.set(-(0.25 + r() * 0.75), yaw, (r() - 0.5) * 0.3, 'YXZ');
      const k = (0.55 + r() * 0.25) * scale; s.set(k * 0.85, k, 1);
    } else {
      p.set((r() - 0.5) * 0.08, potH, (r() - 0.5) * 0.08);
      e.set(-(0.1 + r() * 0.45), yaw, (r() - 0.5) * 0.3, 'YXZ');
      const k = (0.28 + r() * 0.14) * scale; s.set(k * 0.5, k, 1);
    }
    q.setFromEuler(e);
    m4.compose(p, q, s);
    leaves.setMatrixAt(i, m4);
  }
  leaves.castShadow = true;
  g.add(leaves);
  return g;
}

/* ======================= living ======================= */
export function sofa(K, len = 2.1, dep = 0.9) {
  const g = group();
  const L = K.m.leatherBlack;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cyl(g, K.m.woodDark, 0.02, 0.016, 0.08, a * (len / 2 - 0.08), 0, b * (dep / 2 - 0.08), 8));
  rbox(g, L, len, 0.28, dep, 0.05, 0, 0.08, 0);
  for (let i = 0; i < 2; i++) rbox(g, L, (len - 0.36) / 2 - 0.01, 0.15, dep - 0.28, 0.06, (i - 0.5) * ((len - 0.36) / 2), 0.36, 0.1);
  for (let i = 0; i < 2; i++) {
    const c = rbox(g, L, (len - 0.36) / 2 - 0.02, 0.44, 0.2, 0.07, (i - 0.5) * ((len - 0.36) / 2), 0.36, -dep / 2 + 0.16);
    c.rotation.x = -0.1;
  }
  [-1, 1].forEach((a) => rbox(g, L, 0.18, 0.62, dep, 0.06, a * (len / 2 - 0.09), 0.08, 0));
  rbox(g, L, len, 0.62, 0.14, 0.05, 0, 0.36, -dep / 2 + 0.07);
  // manta blanca y almohadones
  const th = rbox(g, K.m.throwWhite, len * 0.55, 0.03, dep - 0.2, 0.012, -len * 0.18, 0.51, 0.08);
  th.rotation.z = 0.01;
  [[-0.55, -0.2], [0.35, -0.24]].forEach(([x, rz]) => { const c = rbox(g, K.m.cushion, 0.42, 0.4, 0.13, 0.06, x, 0.5, -dep / 2 + 0.3); c.rotation.z = rz; c.rotation.x = -0.25; });
  return g;
}

export function ottoman(K, w = 0.55, d = 0.55, h = 0.42) {
  const g = group();
  rbox(g, K.m.leatherBrown, w, h, d, 0.06);
  return g;
}

export function barStool(K) {
  const g = group();
  rbox(g, K.m.stoolWood, 0.36, 0.045, 0.36, 0.012, 0, 0.7, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => rod(g, K.m.stoolWood, [a * 0.14, 0.7, b * 0.14], [a * 0.19, 0, b * 0.19], 0.018));
  [[-1, 0], [1, 0]].forEach(([a]) => boxAt(g, K.m.stoolWood, a * 0.172 - 0.015, 0.25, -0.17, a * 0.172 + 0.015, 0.28, 0.17));
  [[0, -1], [0, 1]].forEach(([, b]) => boxAt(g, K.m.stoolWood, -0.17, 0.3, b * 0.168 - 0.015, 0.17, 0.33, b * 0.168 + 0.015));
  return g;
}

export function bottle(K, h, r, mat, labelMat) {
  const g = group();
  cyl(g, mat, r, r, h * 0.68, 0, 0, 0, 14);
  cyl(g, mat, r * 0.35, r, h * 0.14, 0, h * 0.68, 0, 14);
  cyl(g, mat, r * 0.32, r * 0.32, h * 0.18, 0, h * 0.82, 0, 10);
  if (labelMat) cyl(g, labelMat, r * 1.01, r * 1.01, h * 0.22, 0, h * 0.2, 0, 14, true);
  return g;
}

/* buzón de demos del sello: caja de chapa contra la pared, con ranura, placa «DEMOS» y un cassette asomando */
export function demoBox(K, plateMat) {
  const g = group();
  const W = 0.3, Hb = 0.38, D = 0.13;
  rbox(g, K.m.mailbox, W, Hb, D, 0.018, 0, -Hb / 2, D / 2, 3);
  boxAt(g, K.m.neonLime, -W / 2 + 0.014, Hb / 2 - 0.05, D - 0.002, W / 2 - 0.014, Hb / 2 - 0.034, D + 0.003);
  boxAt(g, K.m.void, -0.1, 0.082, D - 0.006, 0.1, 0.104, D + 0.002);
  boxAt(g, K.m.aluDark, -0.112, 0.104, D - 0.002, 0.112, 0.112, D + 0.012);
  // el cassette entra por la ranura y asoma unos centímetros
  const cas = group(g, 0.018, 0.093, D);
  cas.rotation.x = 0.1;
  boxAt(cas, K.m.cassette, -0.05, -0.006, -0.03, 0.05, 0.006, 0.036);
  boxAt(cas, K.m.neonLime, -0.038, 0.006, 0.004, 0.038, 0.0075, 0.026);
  [-0.022, 0.022].forEach((x) => cyl(cas, K.m.void, 0.0075, 0.0075, 0.0016, x, 0.0062, 0.015, 12));
  plane(g, plateMat, 0.25, 0.155, 0, -0.058, D + 0.0016);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => {
    const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 10), K.m.chrome);
    sc.rotation.x = Math.PI / 2; sc.position.set(a * 0.135, -0.058 + b * 0.088, D + 0.002); g.add(sc);
  });
  return g;
}

/* cortina de voile: plano ondulado translúcido */
export function curtain(K, w, h, folds = 7) {
  const geo = new THREE.PlaneGeometry(w, h, folds * 6, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(((p.getX(i) + w / 2) / w) * folds * PI * 2) * 0.035);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, K.m.voile);
  m.position.y = h / 2;
  const g = group();
  g.add(m);
  return g;
}

export function ceilingLamp(K, glowMat) {
  const g = group();
  cyl(g, K.m.frameWhite, 0.24, 0.24, 0.05, 0, -0.05, 0, 36);
  cyl(g, glowMat, 0.215, 0.215, 0.004, 0, -0.054, 0, 36);
  return g;
}

export function spot(K, glowMat) {
  const g = group();
  cyl(g, K.m.frameWhite, 0.045, 0.045, 0.012, 0, -0.012, 0, 16);
  cyl(g, glowMat, 0.028, 0.028, 0.003, 0, -0.0135, 0, 16);
  return g;
}

export function trackLight(K, glowMat, len = 1.6, n = 5) {
  const g = group();
  boxAt(g, K.m.blackSoft, -len / 2, -0.03, -0.015, len / 2, 0, 0.015);
  for (let i = 0; i < n; i++) {
    const x = -len / 2 + 0.12 + (i * (len - 0.24)) / (n - 1);
    rod(g, K.m.blackSoft, [x, -0.03, 0], [x, -0.1, 0.02], 0.006);
    const head = cyl(g, K.m.blackSoft, 0.03, 0.036, 0.11, x, -0.2, 0.04, 14);
    head.rotation.x = 0.35;
    cyl(g, glowMat, 0.028, 0.028, 0.003, x, -0.205, 0.075, 12).rotation.x = 0.35;
  }
  return g;
}
