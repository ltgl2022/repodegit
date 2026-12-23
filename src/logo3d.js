/*
 * LTGL Records · logo 3D interactivo
 * Isotipo extruido en metal, con pulso por BPM, glitch RGB (como el video
 * original), arrastre con inercia, parallax con el mouse y reacción al scroll.
 * Se compila a js/logo3d.js con:  npm run build   (ver README.md)
 */
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const LIME = 0xc6f432;

const GlitchShader = {
  uniforms: {
    tDiffuse: { value: null },
    amount: { value: 0.0012 },
    glitch: { value: 0 },
    time: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float amount;
    uniform float glitch;
    uniform float time;
    varying vec2 vUv;
    float rand(vec2 co) { return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 uv = vUv;
      float slice = floor(uv.y * 28.0);
      float r = rand(vec2(slice, floor(time * 24.0)));
      if (glitch > 0.001 && r > 1.0 - glitch * 0.4) {
        uv.x += (rand(vec2(slice, floor(time * 60.0))) - 0.5) * 0.09 * glitch;
      }
      float a = amount + glitch * 0.014;
      vec2 dir = vec2(a, a * 0.35);
      vec4 cr = texture2D(tDiffuse, uv + dir);
      vec4 cg = texture2D(tDiffuse, uv);
      vec4 cb = texture2D(tDiffuse, uv - dir);
      float alpha = max(max(cr.a, cg.a), cb.a);
      float scan = 1.0 - glitch * 0.18 * step(0.5, fract(uv.y * 240.0 + time * 30.0));
      gl_FragColor = vec4(vec3(cr.r, cg.g, cb.b) * scan, alpha);
    }
  `,
};

export async function initLogo3D({ canvas, svgUrl, bpm = 128, reducedMotion = false, onReady } = {}) {
  // el suavizado lo hace el render target del postproceso: el lienzo no necesita el suyo
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  // en celulares, menos resolución y menos muestras: el logo se ve igual y el teléfono trabaja mucho menos
  const phone = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700;
  const dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // Luces: clave blanca, contraluz lima, relleno frío
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(LIME, 4.5); rim.position.set(-5, 2, -4); scene.add(rim);
  const fill = new THREE.DirectionalLight(0x8fa0ff, 0.6); fill.position.set(-4, -3, 5); scene.add(fill);
  scene.add(new THREE.AmbientLight(0xffffff, 0.15));

  // Isotipo
  const svgText = await (await fetch(svgUrl)).text();
  const data = new SVGLoader().parse(svgText);
  const shapes = data.paths.flatMap((p) => p.toShapes());
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth: 64, bevelEnabled: true, bevelThickness: 7, bevelSize: 4.5, bevelSegments: 3, curveSegments: 5,
  });
  geometry.center();
  geometry.computeBoundingBox();
  const bb = geometry.boundingBox;
  const logoW = bb.max.x - bb.min.x;

  const capMat = new THREE.MeshPhysicalMaterial({ color: 0xe9e7e0, metalness: 0.9, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.15 });
  const sideMat = new THREE.MeshPhysicalMaterial({ color: 0x6f6f76, metalness: 1, roughness: 0.34, envMapIntensity: 0.9 });
  const mesh = new THREE.Mesh(geometry, [capMat, sideMat]);
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geometry, 28),
    new THREE.LineBasicMaterial({ color: LIME, transparent: true, opacity: 0.15, depthTest: true })
  );
  mesh.add(edges);

  const logo = new THREE.Group(); // escala y posición
  const spin = new THREE.Group(); // rotación interactiva
  spin.add(mesh);
  logo.add(spin);
  scene.add(logo);

  // Anillo con flecha, como el logo circular
  const ringGroup = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0.55 });
  const arc = Math.PI * 1.72;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.0045, 6, 220, arc), ringMat);
  ringGroup.add(ring);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 12), ringMat);
  arrow.position.set(Math.cos(arc), Math.sin(arc), 0);
  arrow.rotation.z = arc;
  ringGroup.add(arrow);
  logo.add(ringGroup);

  // Partículas: polvo de pista
  const N = 520;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 3.2 + Math.random() * 4.5;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.6;
    pos[i * 3 + 2] = r * Math.cos(ph) - 2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0xf2f0ea, size: 0.02, transparent: true, opacity: 0.28, depthWrite: false }); // tenue, para que se vea la foto de fondo
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  // Postproceso: RGB split + glitch (como el video original)
  const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: phone ? 2 : 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const glitchPass = new ShaderPass(GlitchShader);
  composer.addPass(glitchPass);
  composer.addPass(new OutputPass());

  // Estado
  const state = {
    bpm, pulse: !reducedMotion, t0: performance.now(), last: performance.now(),
    yaw: 0, pitch: 0, vYaw: 0, vPitch: 0, glitch: reducedMotion ? 0 : 1,
    px: 0, py: 0, tx: 0, ty: 0, scroll: 0, intro: reducedMotion ? 1 : 0,
    dragging: false, visible: true, running: false, layout: { x: 0, y: 0, s: 1 },
  };

  function resize() {
    const w = canvas.clientWidth || canvas.parentElement.clientWidth;
    const h = canvas.clientHeight || canvas.parentElement.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const px = visH / h; // tamaño de un píxel en unidades de la escena
    const vh = Math.min(h, window.innerHeight || h);
    let sizePx, cx, cy;
    if (camera.aspect >= 1.05) {
      sizePx = Math.min(vh * 0.42, w * 0.25);
      cx = w * 0.72; cy = vh * 0.38;
    } else {
      sizePx = Math.min(w * 0.56, vh * 0.3);
      cx = w * 0.5; cy = Math.max(sizePx * 0.62 + 64, vh * 0.27);
    }
    state.layout = { x: (cx - w / 2) * px, y: (h / 2 - cy) * px, s: (sizePx * px) / logoW };
    const ringR = (logoW * state.layout.s) * 0.74;
    ringGroup.scale.setScalar(ringR);
    requestRender();
  }

  // Interacción
  let downX = 0, downY = 0, lastX = 0, lastY = 0, lastT = 0, moved = 0;
  canvas.addEventListener('pointerdown', (e) => {
    state.dragging = true; moved = 0;
    downX = lastX = e.clientX; downY = lastY = e.clientY; lastT = performance.now();
    canvas.setPointerCapture?.(e.pointerId);
    canvas.classList.add('is-grabbing');
    requestRender();
  });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    state.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    state.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (state.dragging) {
      const now = performance.now();
      const dt = Math.max(16, now - lastT) / 1000;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      moved += Math.abs(dx) + Math.abs(dy);
      state.yaw += dx * 0.008; state.pitch += dy * 0.006;
      state.vYaw = (dx * 0.008) / dt; state.vPitch = (dy * 0.006) / dt;
      lastX = e.clientX; lastY = e.clientY; lastT = now;
    }
    requestRender();
  });
  const end = () => {
    if (!state.dragging) return;
    state.dragging = false;
    canvas.classList.remove('is-grabbing');
    if (moved < 6) drop();
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', () => { state.dragging = false; canvas.classList.remove('is-grabbing'); });
  canvas.addEventListener('pointerleave', () => { state.tx = 0; state.ty = 0; });

  function drop() {
    state.glitch = 1;
    state.vYaw += 7 * (Math.random() > 0.5 ? 1 : -1);
    requestRender();
  }

  // Bucle
  let raf = 0;
  function requestRender() {
    if (state.running || !state.visible || state.hold) return;
    state.running = true;
    state.last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - state.last) / 1000));
    state.last = now;
    const t = (now - state.t0) / 1000;

    // intro: se arma con glitch, como el video
    if (state.intro < 1) state.intro = Math.min(1, (now - state.t0) / 1600);
    const ei = 1 - Math.pow(1 - state.intro, 3);

    // pulso por BPM (envolvente de bombo)
    const beat = 60 / state.bpm;
    const phase = (t % beat) / beat;
    const env = state.pulse ? Math.exp(-phase * 7) : 0;

    // inercia del arrastre y retorno suave
    if (!state.dragging) {
      state.yaw += state.vYaw * dt; state.pitch += state.vPitch * dt;
      state.vYaw *= Math.pow(0.04, dt); state.vPitch *= Math.pow(0.02, dt);
      state.pitch += (0 - state.pitch) * (1 - Math.pow(0.15, dt));
      if (!reducedMotion) state.yaw += (0 - state.yaw) * (1 - Math.pow(0.6, dt)) * 0.25;
    }
    state.px += (state.tx - state.px) * (1 - Math.pow(0.02, dt));
    state.py += (state.ty - state.py) * (1 - Math.pow(0.02, dt));

    const idleYaw = reducedMotion ? 0 : Math.sin(t * 0.45) * 0.32;
    const idlePitch = reducedMotion ? 0 : Math.sin(t * 0.33) * 0.07;
    spin.rotation.y = -0.38 + idleYaw + state.yaw + state.px * 0.28 + (1 - ei) * -1.4;
    spin.rotation.x = 0.16 + idlePitch + state.pitch + state.py * 0.16;
    spin.rotation.z = (1 - ei) * 0.25;

    const L = state.layout;
    const s = L.s * (0.82 + 0.18 * ei) * (1 + 0.035 * env);
    logo.scale.set(s, -s, s);
    logo.position.set(L.x, L.y + state.scroll * 1.4 + (reducedMotion ? 0 : Math.sin(t * 0.8) * 0.05), -state.scroll * 2.5);
    ringGroup.scale.setScalar(1 / logo.scale.x * (logoW * L.s) * 0.74 * (1 + 0.06 * env));
    ringGroup.scale.y *= -1;
    ringGroup.rotation.z = reducedMotion ? 0.6 : t * 0.35;
    ringGroup.rotation.x = 1.15 + state.py * 0.2;
    ringMat.opacity = 0.35 + 0.4 * env;

    edges.material.opacity = 0.12 + 0.75 * env + 0.6 * state.glitch;
    dust.rotation.y = reducedMotion ? 0 : t * 0.02 + state.px * 0.1;
    dustMat.opacity = 0.2 + 0.16 * env;

    // glitch: decae; pequeños golpes en algunos tiempos fuertes
    if (state.intro < 1) state.glitch = Math.max(state.glitch, (1 - state.intro) * 0.9);
    state.glitch *= Math.pow(0.02, dt);
    glitchPass.uniforms.glitch.value = state.glitch;
    glitchPass.uniforms.amount.value = 0.0009 + 0.0025 * env;
    glitchPass.uniforms.time.value = t;

    composer.render(dt);

    const busy = !reducedMotion || state.dragging || Math.abs(state.vYaw) > 0.01 || state.glitch > 0.01 || state.intro < 1 || Math.abs(state.px - state.tx) > 0.001;
    if (state.visible && !state.hold && busy) {
      raf = requestAnimationFrame(frame);
    } else {
      state.running = false;
    }
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    state.visible = e.isIntersecting && !document.hidden;
    if (state.visible) requestRender();
  }, { threshold: 0 });
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => {
    state.visible = !document.hidden;
    if (state.visible) requestRender();
  });
  const onScroll = () => {
    const h = canvas.clientHeight || window.innerHeight;
    state.scroll = Math.min(1, Math.max(0, window.scrollY / h));
    requestRender();
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  resize();
  onScroll();
  requestRender();
  onReady && onReady();

  return {
    setBpm(v) { state.bpm = Math.max(60, Math.min(200, Number(v) || 128)); requestRender(); },
    setPulse(on) { state.pulse = !!on; requestRender(); },
    // pausa el logo mientras algo lo tapa (por ejemplo, el universo 3D a pantalla completa)
    setHold(on) { state.hold = !!on; if (!state.hold) requestRender(); },
    drop,
    nudge(dx = 0.6) { state.vYaw += dx * 4; requestRender(); },
    debug() {
      return {
        shapes: shapes.length, verts: geometry.attributes.position.count, logoW,
        layout: state.layout, pos: logo.position.toArray(), scale: logo.scale.toArray(),
        rot: [spin.rotation.x, spin.rotation.y], calls: renderer.info.render.calls, tris: renderer.info.render.triangles,
        intro: state.intro, glitch: state.glitch,
      };
    },
  };
}
