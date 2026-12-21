/*
 * LTGL Records · estudio 3D · noisebox «Mutación LTGL», hecha a mano por Lihuel Cases
 * Réplica a escala real a partir de las fotos de Laureano: caja verde ácido de tablero perforado
 * en dos niveles, tira de goma granulada, tres resortes, flejes de acero (hélice, arco, fleje alto
 * y espiral), lengüetas de metal, palitos de madera, cadenas, alambres, placa de terciado con el
 * isotipo grabado, varilla de madera al costado y postes con arandela, tuerca y cuenta violeta.
 * Ejes locales: x de izquierda a derecha mirándola de frente, z de atrás (pared) hacia adelante
 * (donde está el DJ), y hacia arriba; el origen es el centro de la base.
 * Acá también: pedal de delay, cámara 360 y webcam de la cabina (sin marcas).
 */
import { THREE, group, boxAt, rbox, cyl, sph, plane, rod } from './kit.js';

const PI = Math.PI;
const V3 = (p) => new THREE.Vector3(p[0], p[1], p[2]);

// medidas de la caja (m)
const X0 = -0.12, X1 = 0.12;      // 24 cm de ancho
const Z0 = -0.085, Z1 = 0.085;    // 17 cm de profundidad
const ZB = -0.023;                // límite entre el bloque de atrás y la cubierta de adelante
const HF = 0.064;                 // altura de la cubierta de adelante
const HB = 0.105;                 // altura del bloque de atrás

/* tablero perforado: plano con las UV multiplicadas para que la celda se repita */
function pegPlane(g, mat, w, h, cols, rows) {
  const geo = new THREE.PlaneGeometry(w, h);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * cols, uv.getY(i) * rows);
  const m = new THREE.Mesh(geo, mat);
  g.add(m);
  return m;
}

/* poste: tornillo con arandela y tuerca abajo, tuercas intermedias y cuenta violeta arriba */
function post(g, M, x, z, y0, h, { bead = true, nuts = [], washer = true } = {}) {
  cyl(g, M.bolt, 0.0021, 0.0021, h, x, y0, z, 8);
  if (washer) cyl(g, M.bolt, 0.0066, 0.0066, 0.0011, x, y0, z, 16);
  cyl(g, M.bolt, 0.0043, 0.0043, 0.0028, x, y0 + 0.0011, z, 6);
  nuts.forEach((yy) => {
    cyl(g, M.bolt, 0.0062, 0.0062, 0.001, x, yy, z, 16);
    cyl(g, M.bolt, 0.0042, 0.0042, 0.0027, x, yy + 0.001, z, 6);
  });
  if (bead) { const b = sph(g, M.bead, 0.0059, x, y0 + h + 0.0034, z, 12, 9); b.scale.y = 0.86; }
}

/* poste horizontal saliendo de una cara lateral (dir = ±1 en x) */
function sidePost(g, M, x, y, z, dir, len = 0.017) {
  rod(g, M.bolt, [x, y, z], [x + dir * len, y, z], 0.0021, 8);
  const w = cyl(g, M.bolt, 0.0064, 0.0064, 0.001, 0, 0, 0, 16);
  w.position.set(x + dir * 0.0006, y, z); w.rotation.z = PI / 2;
  const b = sph(g, M.bead, 0.0059, x + dir * (len + 0.003), y, z, 12, 9); b.scale.x = 0.86;
}

/* resorte: alambre enrollado entre dos puntos */
function spring(g, mat, a, b, r = 0.0062, wire = 0.0009, pitch = 0.0021) {
  const A = V3(a), B = V3(b);
  const len = A.distanceTo(B);
  const turns = Math.max(3, Math.round(len / pitch));
  const ax = B.clone().sub(A).normalize();
  const up = Math.abs(ax.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const v1 = up.clone().cross(ax).normalize();
  const v2 = ax.clone().cross(v1).normalize();
  class Coil extends THREE.Curve {
    getPoint(t, out = new THREE.Vector3()) {
      const ang = t * turns * PI * 2;
      return out.copy(A).addScaledVector(ax, t * len).addScaledVector(v1, Math.cos(ang) * r).addScaledVector(v2, Math.sin(ang) * r);
    }
  }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new Coil(), turns * 7, wire, 4, false), mat));
  // ganchos de las puntas
  [A, B].forEach((P) => {
    const hook = new THREE.Mesh(new THREE.TorusGeometry(r * 0.75, wire, 4, 12), mat);
    hook.position.copy(P);
    hook.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v1);
    g.add(hook);
  });
}

/* fleje de acero: cinta plana que sigue una curva; widthDir da hacia dónde se abre el ancho */
function ribbon(g, mat, pts, width, widthDir, segs = 90) {
  const curve = new THREE.CatmullRomCurve3(pts.map(V3), false, 'centripetal');
  const pos = [], nor = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const P = curve.getPoint(t), T = curve.getTangent(t);
    const Wd = (typeof widthDir === 'function' ? widthDir(T, t) : widthDir.clone());
    Wd.addScaledVector(T, -Wd.dot(T)).normalize();
    const N = new THREE.Vector3().crossVectors(T, Wd).normalize();
    const a = P.clone().addScaledVector(Wd, width / 2), b = P.clone().addScaledVector(Wd, -width / 2);
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    nor.push(N.x, N.y, N.z, N.x, N.y, N.z);
    uv.push(t, 0, t, 1);
    if (i < segs) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  g.add(new THREE.Mesh(geo, mat));
}

/* hélice cónica de fleje (radio y altura cambian con t) */
function coilPts(cx, cz, y0, y1, r0, r1, turns, a0 = 0, n = 220) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = a0 + t * turns * PI * 2, r = r0 + (r1 - r0) * t;
    out.push([cx + Math.cos(a) * r, y0 + (y1 - y0) * t, cz + Math.sin(a) * r]);
  }
  return out;
}

/* alambre fino */
function wire(g, mat, pts, r = 0.00055) {
  const curve = new THREE.CatmullRomCurve3(pts.map(V3), false, 'centripetal');
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(12, pts.length * 14), r, 4, false), mat));
}

/* cadena: eslabones alternados a lo largo de una curva */
function chain(g, mat, pts, step = 0.0066) {
  const curve = new THREE.CatmullRomCurve3(pts.map(V3), false, 'centripetal');
  const n = Math.max(2, Math.floor(curve.getLength() / step));
  const geo = new THREE.TorusGeometry(0.0033, 0.00085, 5, 10);
  geo.scale(1.45, 1, 1);
  const im = new THREE.InstancedMesh(geo, mat, n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  const X = new THREE.Vector3(1, 0, 0), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    q.setFromUnitVectors(X, curve.getTangentAt(t));
    q2.setFromAxisAngle(X, (i % 2) * PI / 2 + 0.35);
    q.multiply(q2);
    m4.compose(curve.getPointAt(t), q, one);
    im.setMatrixAt(i, m4);
  }
  g.add(im);
}

/* banda elástica cerrada alrededor de puntos */
function band(g, mat, pts, r = 0.0008) {
  const curve = new THREE.CatmullRomCurve3(pts.map(V3), true, 'centripetal');
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 10, r, 4, true), mat));
}

export function noisebox(K) {
  const M = {
    lime: K.m.neonLime, peg: K.m.neonPeg, seam: K.m.neonSeam, bead: K.m.bead, bolt: K.m.alu,
    steel: K.m.steelStrip, tine: K.m.chrome, spring: K.m.string, pad: K.m.pebble, plate: K.m.noisePlate,
    plateEdge: K.m.plyEdge, stick: K.m.popsicle, dowel: K.m.dowel, green: K.m.rubberGreen, purple: K.m.rubberPurple,
  };
  const g = group();

  /* ---------- caja: dos niveles, costura de tapa y base, tablero perforado ---------- */
  boxAt(g, M.lime, X0, 0, ZB, X1, HF, Z1);
  boxAt(g, M.lime, X0, 0, Z0, X1, HB, ZB);
  const sy = 0.034;
  boxAt(g, M.seam, X0, sy, Z1, X1, sy + 0.0011, Z1 + 0.0005);
  boxAt(g, M.seam, X0, sy, Z0 - 0.0005, X1, sy + 0.0011, Z0);
  boxAt(g, M.seam, X0 - 0.0005, sy, Z0, X0, sy + 0.0011, Z1);
  boxAt(g, M.seam, X1, sy, Z0, X1 + 0.0005, sy + 0.0011, Z1);
  const o = 0.0004;
  // arriba de la cubierta y del bloque
  pegPlane(g, M.peg, 0.236, 0.104, 16, 7).position.set(0, HF + o, (ZB + Z1) / 2 + 0.001);
  g.children[g.children.length - 1].rotation.x = -PI / 2;
  pegPlane(g, M.peg, 0.236, 0.058, 16, 4).position.set(0, HB + o, (Z0 + ZB) / 2);
  g.children[g.children.length - 1].rotation.x = -PI / 2;
  // frente del bloque (dos filas), espalda (tres filas) y costados del bloque
  pegPlane(g, M.peg, 0.236, 0.03, 16, 2).position.set(0, (HF + HB) / 2 + 0.002, ZB + o);
  const back = pegPlane(g, M.peg, 0.236, 0.045, 16, 3); back.position.set(0, 0.078, Z0 - o); back.rotation.y = PI;
  const sl = pegPlane(g, M.peg, 0.058, 0.03, 4, 2); sl.position.set(X0 - o, 0.083, (Z0 + ZB) / 2); sl.rotation.y = -PI / 2;
  const sr = pegPlane(g, M.peg, 0.058, 0.03, 4, 2); sr.position.set(X1 + o, 0.083, (Z0 + ZB) / 2); sr.rotation.y = PI / 2;
  // tornillos de la tapa
  [[-0.112, 0.078], [0.112, 0.078], [-0.112, -0.014], [0.112, -0.014]].forEach(([x, z]) => cyl(g, K.m.aluDark, 0.0028, 0.0028, 0.0008, x, HF, z, 10));

  /* ---------- bloque de atrás: tira de goma granulada, resorte largo y postes ---------- */
  const s = new THREE.Shape();
  const pw = 0.162, pd = 0.027, pr = 0.009;
  s.moveTo(-pw / 2 + pr, -pd / 2); s.lineTo(pw / 2 - pr, -pd / 2); s.quadraticCurveTo(pw / 2, -pd / 2, pw / 2, -pd / 2 + pr);
  s.lineTo(pw / 2, pd / 2 - pr); s.quadraticCurveTo(pw / 2, pd / 2, pw / 2 - pr, pd / 2); s.lineTo(-pw / 2 + pr, pd / 2);
  s.quadraticCurveTo(-pw / 2, pd / 2, -pw / 2, pd / 2 - pr); s.lineTo(-pw / 2, -pd / 2 + pr); s.quadraticCurveTo(-pw / 2, -pd / 2, -pw / 2 + pr, -pd / 2);
  const padGeo = new THREE.ExtrudeGeometry(s, { depth: 0.007, bevelEnabled: false, curveSegments: 6 });
  padGeo.rotateX(-PI / 2);
  const pad = new THREE.Mesh(padGeo, M.pad); pad.position.set(0.002, HB, -0.047); g.add(pad);
  post(g, M, -0.06, -0.047, HB + 0.007, 0.008);
  post(g, M, 0.062, -0.047, HB + 0.007, 0.008);
  spring(g, M.spring, [-0.078, HB + 0.017, -0.074], [0.078, HB + 0.017, -0.074]);
  post(g, M, -0.085, -0.074, HB, 0.027, { nuts: [HB + 0.014] });
  post(g, M, 0.085, -0.074, HB, 0.027, { nuts: [HB + 0.014] });
  post(g, M, -0.107, -0.06, HB, 0.03, { nuts: [HB + 0.012] });
  post(g, M, -0.1, -0.038, HB, 0.021);
  post(g, M, 0.105, -0.06, HB, 0.03, { nuts: [HB + 0.012] });
  post(g, M, 0.1, -0.038, HB, 0.021);
  post(g, M, 0.11, -0.072, HB, 0.04, { nuts: [HB + 0.016] });
  post(g, M, -0.09, -0.029, HB, 0.016, { bead: false });
  post(g, M, 0.088, -0.029, HB, 0.016, { bead: false });
  rod(g, M.bolt, [-0.1, 0.094, ZB], [-0.1, 0.094, ZB + 0.013], 0.0021, 8);
  rod(g, M.bolt, [0.1, 0.094, ZB], [0.1, 0.094, ZB + 0.013], 0.0021, 8);
  // goma verde en el tornillo izquierdo de la tira
  const gb = new THREE.Mesh(new THREE.TorusGeometry(0.006, 0.0011, 5, 18), M.green);
  gb.position.set(-0.06, HB + 0.009, -0.047); gb.rotation.x = PI / 2; gb.scale.set(1.25, 0.85, 1); g.add(gb);

  /* ---------- cubierta: resorte del medio, placa grabada, palitos, lengüetas, resorte corto ---------- */
  spring(g, M.spring, [-0.041, HF + 0.016, -0.012], [0.081, HF + 0.016, -0.012]);
  post(g, M, -0.048, -0.012, HF, 0.025, { bead: false, nuts: [HF + 0.012] });
  post(g, M, -0.043, 0.004, HF, 0.02);
  post(g, M, 0.088, -0.012, HF, 0.026, { nuts: [HF + 0.013] });

  // placa de terciado levantada sobre tuercas, con el isotipo grabado
  const plx0 = 0.0, plx1 = 0.094, plz0 = -0.004, plz1 = 0.08, ply = HF + 0.008;
  boxAt(g, M.plateEdge, plx0, ply, plz0, plx1, ply + 0.0038, plz1);
  const top = plane(g, M.plate, plx1 - plx0, plz1 - plz0, (plx0 + plx1) / 2, ply + 0.0039, (plz0 + plz1) / 2);
  top.rotation.x = -PI / 2;
  [[0.006, 0.002], [0.088, 0.002], [0.006, 0.074], [0.088, 0.074]].forEach(([x, z]) => post(g, M, x, z, HF, 0.02, { nuts: [HF + 0.004, ply + 0.0039] }));
  band(g, M.purple, [[0.003, ply + 0.009, -0.0005], [0.05, ply + 0.0055, 0.0], [0.091, ply + 0.009, -0.0005], [0.091, ply + 0.009, 0.0045], [0.05, ply + 0.0055, 0.004], [0.003, ply + 0.009, 0.0045]], 0.00075);
  wire(g, K.m.blackSoft, [[0.088, ply + 0.012, 0.074], [0.1, ply + 0.006, 0.07], [0.112, ply + 0.004, 0.05]], 0.0005);

  // dos palitos de madera apilados, con goma verde
  rbox(g, M.stick, 0.011, 0.0022, 0.102, 0.0009, -0.0545, HF + 0.0008, 0.041);
  rbox(g, M.stick, 0.011, 0.0022, 0.074, 0.0009, -0.0462, HF + 0.003, 0.05);
  post(g, M, -0.05, -0.007, HF, 0.022, { nuts: [HF + 0.006] });
  const gs = new THREE.Mesh(new THREE.TorusGeometry(0.0085, 0.0012, 5, 20), M.green);
  gs.position.set(-0.05, HF + 0.008, -0.003); gs.rotation.x = PI / 2; gs.scale.set(1.15, 1, 1); g.add(gs);

  // lengüetas de acero con su traba atrás
  const tg = group(g, -0.0775, HF + 0.0055, -0.004); tg.rotation.x = 0.045;
  boxAt(tg, M.tine, -0.0115, 0, 0, -0.0005, 0.0008, 0.084);
  boxAt(tg, M.tine, 0.0005, 0.0009, 0.006, 0.0115, 0.0017, 0.07);
  boxAt(g, K.m.aluDark, -0.092, HF, -0.011, -0.063, HF + 0.006, 0.0);
  post(g, M, -0.088, -0.006, HF + 0.006, 0.01, { washer: true });
  post(g, M, -0.067, -0.006, HF + 0.006, 0.01, { washer: true });

  // resorte corto de adelante a la izquierda
  spring(g, M.spring, [-0.104, HF + 0.011, 0.002], [-0.104, HF + 0.011, 0.07], 0.0057, 0.0009, 0.0024);
  post(g, M, -0.104, -0.004, HF, 0.02, { nuts: [HF + 0.007] });
  post(g, M, -0.104, 0.077, HF, 0.02, { nuts: [HF + 0.007] });
  post(g, M, -0.098, -0.015, HF, 0.03);
  post(g, M, -0.078, -0.017, HF, 0.03);

  /* ---------- cadenas, alambres y varilla ---------- */
  sidePost(g, M, X0, 0.092, -0.04, -1);
  chain(g, M.bolt, [[-0.135, 0.09, -0.04], [-0.131, 0.072, -0.022], [-0.124, 0.0675, 0.002], [-0.108, 0.069, 0.03], [-0.086, 0.0675, 0.04], [-0.066, 0.0688, 0.024], [-0.054, 0.0735, 0.004], [-0.05, 0.08, -0.006]]);
  chain(g, M.bolt, [[-0.078, HF + 0.03, -0.017], [-0.077, 0.074, -0.004], [-0.072, 0.0685, 0.014], [-0.06, 0.0685, 0.016], [-0.052, 0.076, 0.0]]);
  wire(g, M.spring, [[-0.107, HB + 0.03, -0.06], [-0.128, HB + 0.036, -0.05], [-0.155, HB + 0.022, -0.028], [-0.152, HB + 0.006, -0.008], [-0.14, HB + 0.004, 0.0]]);
  wire(g, M.spring, [[-0.1, HB + 0.021, -0.038], [-0.083, HB + 0.046, -0.028], [-0.062, HF + 0.052, -0.015], [-0.048, HF + 0.025, -0.012]]);
  wire(g, M.spring, [[-0.06, HB + 0.015, -0.047], [-0.07, HB + 0.012, -0.03], [-0.078, HF + 0.034, -0.02], [-0.078, HF + 0.03, -0.017]]);
  wire(g, M.spring, [[-0.097, HB + 0.004, -0.068], [-0.099, HB + 0.07, -0.07], [-0.106, HB + 0.13, -0.075], [-0.113, HB + 0.142, -0.073]]);
  sidePost(g, M, X1, HB - 0.012, -0.07, 1);
  sidePost(g, M, X1, HB - 0.032, -0.05, 1);
  rod(g, M.dowel, [0.129, HB - 0.004, -0.078], [0.152, 0.004, 0.118], 0.0037, 4);

  /* ---------- flejes de acero de atrás ---------- */
  // hélice cónica atrás a la izquierda, con el ancho vertical como en la foto
  ribbon(g, M.steel, coilPts(-0.098, -0.068, HB + 0.006, HB + 0.118, 0.023, 0.012, 3.1, 0.6), 0.011, new THREE.Vector3(0, 1, 0), 240);
  cyl(g, M.bolt, 0.0028, 0.0028, 0.006, -0.098 + 0.023 * Math.cos(0.6), HB, -0.068 + 0.023 * Math.sin(0.6), 8);
  // arco que sube por la espalda y se curva hacia la izquierda
  ribbon(g, M.steel, [[-0.032, 0.056, Z0 - 0.0012], [-0.032, HB, Z0 - 0.0018], [-0.036, 0.15, Z0 - 0.005], [-0.047, 0.185, Z0 - 0.005], [-0.064, 0.21, Z0 - 0.002], [-0.079, 0.224, Z0 + 0.002]], 0.013, (T) => new THREE.Vector3(-T.y, T.x, 0), 70);
  // fleje alto, casi vertical, levemente echado hacia atrás
  ribbon(g, M.steel, [[0.045, 0.056, Z0 - 0.0012], [0.045, HB, Z0 - 0.0018], [0.046, 0.17, Z0 - 0.004], [0.049, 0.235, Z0 - 0.008], [0.054, 0.292, Z0 - 0.01]], 0.015, new THREE.Vector3(1, 0, 0), 70);
  [[-0.032, 0.062], [0.045, 0.062]].forEach(([x, y]) => { const sc = cyl(g, K.m.aluDark, 0.0034, 0.0034, 0.0016, 0, 0, 0, 12); sc.position.set(x, y, Z0 - 0.0026); sc.rotation.x = PI / 2; });
  // espiral de fleje atrás a la derecha: sube dando vueltas, más abierta abajo
  ribbon(g, M.steel, [[0.1, HB, -0.077], [0.101, HB + 0.03, -0.079], ...coilPts(0.096, -0.058, HB + 0.045, HB + 0.1, 0.04, 0.014, 2.1, -1.6, 140)], 0.02, new THREE.Vector3(0, 1, 0), 200);

  return g;
}

/* pedal de delay (sin marca): cuerpo crema, cuatro perillas y pisador negro */
export function delayPedal(K) {
  const g = group();
  rbox(g, K.m.pedalCream, 0.073, 0.05, 0.129, 0.004);
  const pd = group(g, 0, 0.05, 0.018); pd.rotation.x = -0.12;
  rbox(pd, K.m.blackSoft, 0.068, 0.012, 0.074, 0.003, 0, -0.004, 0.0);
  boxAt(g, K.m.panel, -0.03, 0.0502, -0.058, 0.03, 0.0506, -0.028);
  [-0.025, -0.008, 0.009, 0.026].forEach((x) => cyl(g, K.m.knobTeal, 0.0055, 0.006, 0.012, x, 0.05, -0.047, 14));
  return g;
}

/* cámara 360 en un palito: cuerpo negro alto con dos lentes arriba (sin marca) */
export function cam360(K, h = 0.6) {
  const g = group();
  cyl(g, K.m.blackSoft, 0.03, 0.034, 0.01, 0, 0, 0, 20);
  cyl(g, K.m.blackSoft, 0.0055, 0.0065, h, 0, 0.01, 0, 10);
  const body = group(g, 0, 0.01 + h, 0);
  rbox(body, K.m.blackGloss, 0.046, 0.124, 0.038, 0.009, 0, 0, 0);
  [1, -1].forEach((d) => {
    cyl(body, K.m.aluDark, 0.0175, 0.0175, 0.004, 0, 0, 0, 24).position.set(0, 0.098, d * 0.02);
    body.children[body.children.length - 1].rotation.x = PI / 2;
    const lens = sph(body, K.m.lens, 0.015, 0, 0.098, d * 0.021, 20, 12);
    lens.scale.z = 0.62;
  });
  boxAt(body, K.m.screenDark, -0.017, 0.035, 0.0192, 0.017, 0.075, 0.0196);
  return g;
}

/* webcam en un trípode chiquito, mirando hacia +z (sin marca) */
export function webcam(K) {
  const g = group();
  [0, 2.1, 4.2].forEach((a) => rod(g, K.m.blackSoft, [Math.cos(a) * 0.045, 0, Math.sin(a) * 0.045], [0, 0.1, 0], 0.003, 6));
  cyl(g, K.m.blackSoft, 0.006, 0.006, 0.02, 0, 0.1, 0, 10);
  const head = group(g, 0, 0.142, 0);
  rbox(head, K.m.blackGloss, 0.094, 0.03, 0.03, 0.012, 0, -0.015, 0);
  const lens = cyl(head, K.m.lens, 0.0095, 0.0095, 0.004, 0, 0, 0, 20);
  lens.position.set(0, 0, 0.0155); lens.rotation.x = PI / 2;
  const rim = cyl(head, K.m.aluDark, 0.012, 0.012, 0.002, 0, 0, 0, 20);
  rim.position.set(0, 0, 0.0145); rim.rotation.x = PI / 2;
  return g;
}
