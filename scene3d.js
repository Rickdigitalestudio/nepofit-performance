/* ============================================================
   NEPOFIT PERFORMANCE — v3D
   Cena Three.js: halter 3D interativo, partículas, grade,
   parallax de mouse e reação ao scroll. Clique = um "rep"!
   ============================================================ */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('gl');
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
const still = location.search.indexOf('still') !== -1;   // modo estático (?still)
const isMobile = matchMedia('(max-width:980px)').matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
} catch (err) {
  canvas.style.display = 'none'; // sem WebGL: página continua 100% funcional
  throw err;
}

renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x07080a, 0.032);

// ambiente de estúdio: refletores sutis nos metais (sem isso, metal fica "preto")
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
pmrem.dispose();

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0, 11);

/* ---------- LUZES ---------- */
scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const key = new THREE.DirectionalLight(0xffffff, 2.8);
key.position.set(5, 8, 6);
scene.add(key);
const limeGlow = new THREE.PointLight(0xc8ff00, 120, 40, 2);
limeGlow.position.set(3.4, 2.2, 4.5);
scene.add(limeGlow);
const blueRim = new THREE.PointLight(0x4db8ff, 45, 35, 2);
blueRim.position.set(-6, -2, 3);
scene.add(blueRim);

/* ---------- GRUPO PRINCIPAL ---------- */
const world = new THREE.Group();
scene.add(world);

/* ---------- MATERIAIS ---------- */
const matMetal = new THREE.MeshStandardMaterial({ color: 0x272e36, metalness: 0.9, roughness: 0.38 });
const matGrip  = new THREE.MeshStandardMaterial({ color: 0x2b323a, metalness: 0.85, roughness: 0.6 });
const matLime  = new THREE.MeshStandardMaterial({ color: 0xc8ff00, emissive: 0xc8ff00, emissiveIntensity: 0.5, metalness: 0.45, roughness: 0.28 });

/* ---------- HALTER (geometria procedural) ---------- */
function buildDumbbell() {
  const g = new THREE.Group();

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 4.6, 24), matMetal);
  bar.rotation.z = Math.PI / 2;
  g.add(bar);

  // manoplas texturizadas
  [-0.85, 0.85].forEach(x => {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.95, 24, 1, true), matGrip);
    k.rotation.z = Math.PI / 2; k.position.x = x; g.add(k);
  });

  // anilhas (2 por lado) com aro lima
  [{ x: 1.9, r: 1.12, w: 0.44 }, { x: 2.45, r: 0.82, w: 0.34 }].forEach(d => {
    [-1, 1].forEach(s => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(d.r, d.r, d.w, 40), matMetal);
      plate.rotation.z = Math.PI / 2; plate.position.x = s * d.x; g.add(plate);

      [d.w / 2, -d.w / 2].forEach(off => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(d.r, 0.055, 10, 48), matLime);
        rim.rotation.y = Math.PI / 2; rim.position.x = s * (d.x + off); g.add(rim);
      });

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, d.w + 0.05, 20), matLime);
      hub.rotation.z = Math.PI / 2; hub.position.x = s * d.x; g.add(hub);
    });
  });

  // pontas
  [-1, 1].forEach(s => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.3, 24), matLime);
    cap.rotation.z = Math.PI / 2; cap.position.x = s * 2.95; g.add(cap);
  });

  return g;
}

const dumbbell = buildDumbbell();
world.add(dumbbell);

/* ---------- ANILHAS DECORATIVAS AO FUNDO ---------- */
function buildPlate(r, x, y, z) {
  const grp = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.16, 32), matMetal);
  grp.add(p);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.05, 8, 40), matLime);
  rim.rotation.x = Math.PI / 2; grp.add(rim);
  grp.position.set(x, y, z);
  grp.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
  grp.userData.spin = 0.15 + Math.random() * 0.2;
  return grp;
}
const floaters = [
  buildPlate(0.85, -8.2, 3.6, -6),
  buildPlate(0.6, -7.5, -4.2, -5),
  buildPlate(0.7, 8.4, 2.8, -7),
];
floaters.forEach(f => world.add(f));

/* ---------- PARTÍCULAS ---------- */
const P_COUNT = isMobile ? 90 : 260;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(P_COUNT * 3);
const pCol = new Float32Array(P_COUNT * 3);
const pSpeed = new Float32Array(P_COUNT);
const cLime = new THREE.Color(0xc8ff00), cWhite = new THREE.Color(0xffffff);
for (let i = 0; i < P_COUNT; i++) {
  pPos[i * 3]     = (Math.random() - 0.5) * 28;
  pPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
  pPos[i * 3 + 2] = -10 + Math.random() * 13;
  const c = Math.random() < 0.45 ? cLime : cWhite;
  pCol[i * 3] = c.r; pCol[i * 3 + 1] = c.g; pCol[i * 3 + 2] = c.b;
  pSpeed[i] = 0.25 + Math.random() * 0.85;
}
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
  size: 0.075, vertexColors: true, transparent: true, opacity: 0.85,
  depthWrite: false, blending: THREE.AdditiveBlending,
}));
scene.add(particles);

/* ---------- EXPLOSÃO DE PARTÍCULAS (no clique) ---------- */
const B_COUNT = 70;
const bGeo = new THREE.BufferGeometry();
const bPos = new Float32Array(B_COUNT * 3);
const bVel = [];
bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
const bMat = new THREE.PointsMaterial({
  size: 0.14, color: 0xc8ff00, transparent: true, opacity: 0,
  depthWrite: false, blending: THREE.AdditiveBlending,
});
const burst = new THREE.Points(bGeo, bMat);
burst.visible = false;
scene.add(burst);
let burstT = -1;

function fireBurst(cx, cy, cz) {
  for (let i = 0; i < B_COUNT; i++) {
    bPos[i * 3] = cx; bPos[i * 3 + 1] = cy; bPos[i * 3 + 2] = cz;
    const a = Math.random() * Math.PI * 2, el = (Math.random() - 0.5) * Math.PI;
    const sp = 2.5 + Math.random() * 5;
    bVel[i] = new THREE.Vector3(Math.cos(a) * Math.cos(el) * sp, Math.sin(el) * sp + 1.5, Math.sin(a) * Math.cos(el) * sp);
  }
  bGeo.attributes.position.needsUpdate = true;
  burst.visible = true; burstT = 0;
}

/* ---------- GRADE DO CHÃO ---------- */
const grid = new THREE.GridHelper(64, 64, 0x3d5200, 0x1b2400);
grid.position.y = -4.4;
grid.material.transparent = true;
grid.material.opacity = 0.4;
grid.material.depthWrite = false;
scene.add(grid);

/* ---------- POSIÇÃO RESPONSIVA ---------- */
const BASE = { x: 1.5, y: 0.4, rz: -0.28, ry: 0.85 };
function layout() {
  const aspect = innerWidth / innerHeight;
  if (aspect < 1.05) {           // retrato / celular: halter sutil atrás do conteúdo
    BASE.x = 0.2; BASE.y = 2.6; BASE.rz = -0.18; BASE.ry = 0.85;
    dumbbell.scale.setScalar(0.42);
  } else if (aspect < 1.5) {
    BASE.x = 0.6; BASE.y = 0.3; BASE.rz = -0.25; BASE.ry = 0.85;
    dumbbell.scale.setScalar(0.85);
  } else {
    BASE.x = 1.5; BASE.y = 0.4; BASE.rz = -0.28; BASE.ry = 0.85;  // emerge por trás da borda do card
    dumbbell.scale.setScalar(1.05);
  }
  dumbbell.position.set(BASE.x, BASE.y, 0);
  dumbbell.rotation.z = BASE.rz;
}
layout();

/* ---------- INTERAÇÃO: HOVER + CLIQUE (um "rep"!) ---------- */
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2(-2, -2);
let hovered = false, repT = -1;
const hero = document.querySelector('.hero');

addEventListener('pointermove', e => {
  ndc.x = (e.clientX / innerWidth) * 2 - 1;
  ndc.y = -(e.clientY / innerHeight) * 2 + 1;
}, { passive: true });

if (hero) hero.addEventListener('click', e => {
  if (e.target.closest('a,button')) return;   // não rouba clique de links/botões
  if (!hovered) return;
  if (repT < 0 || repT > 0.25) {
    repT = 0;
    fireBurst(dumbbell.position.x, dumbbell.position.y, dumbbell.position.z);
    if (window.nepoPulse) window.nepoPulse(); // destaque nos números
  }
});

/* ---------- VISIBILIDADE (pausa quando fora do hero / aba oculta) ---------- */
let visible = true, heroVisible = true;
const heroObs = new IntersectionObserver(es => {
  heroVisible = es[0].isIntersecting;
  canvas.classList.toggle('off', !heroVisible);
}, { threshold: 0.02 });
if (hero) heroObs.observe(hero);
document.addEventListener('visibilitychange', () => { visible = !document.hidden; });

/* ---------- RESIZE ---------- */
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  layout();
});

/* ---------- LOOP ---------- */
const clock = new THREE.Clock();
const camTarget = new THREE.Vector3(1.4, 0, 0);
let elapsed = 0;

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (!visible || !heroVisible) return;
  elapsed += dt;

  // flutuação ociosa + balanço (não gira 360°: sempre legível como halter)
  const floatY = Math.sin(elapsed * 1.4) * 0.16;
  const floatZ = Math.sin(elapsed * 0.7) * 0.06;
  dumbbell.rotation.y = BASE.ry + Math.sin(elapsed * 0.5) * 0.35;
  dumbbell.rotation.z = BASE.rz + floatZ;

  // "rep" no clique: desce e sobe com brilho
  if (repT >= 0) {
    repT += dt;
    const p = Math.min(repT / 0.85, 1);
    const s = Math.sin(p * Math.PI);
    dumbbell.position.y = BASE.y + floatY - s * 1.15;
    dumbbell.rotation.x = -0.28 - s * 0.4;
    matLime.emissiveIntensity = 0.5 + s * 2.2;
    limeGlow.intensity = 120 + s * 260;
    if (p >= 1) { repT = -1; }
  } else {
    dumbbell.position.y = BASE.y + floatY;
    dumbbell.rotation.x = lerp(dumbbell.rotation.x, -0.28, 0.08);
    matLime.emissiveIntensity = lerp(matLime.emissiveIntensity, hovered ? 1.1 : 0.5, 0.08);
    limeGlow.intensity = lerp(limeGlow.intensity, 120, 0.08);
  }

  // hover: leve aproximação
  const targetZ = hovered ? 0.6 : 0;
  dumbbell.position.z = lerp(dumbbell.position.z, targetZ, 0.07);

  // partículas sobem e reaparecem embaixo
  const pos = pGeo.attributes.position.array;
  for (let i = 0; i < P_COUNT; i++) {
    pos[i * 3 + 1] += pSpeed[i] * dt * 0.55;
    if (pos[i * 3 + 1] > 8.5) pos[i * 3 + 1] = -8.5;
  }
  pGeo.attributes.position.needsUpdate = true;
  particles.rotation.y = elapsed * 0.015;

  // anilhas flutuantes
  floaters.forEach(f => {
    f.rotation.x += dt * f.userData.spin;
    f.rotation.y += dt * f.userData.spin * 0.7;
    f.position.y += Math.sin(elapsed * f.userData.spin * 3 + f.position.x) * dt * 0.35;
  });

  // explosão
  if (burstT >= 0) {
    burstT += dt;
    const bp = bGeo.attributes.position.array;
    for (let i = 0; i < B_COUNT; i++) {
      bVel[i].y -= 6 * dt;
      bp[i * 3]     += bVel[i].x * dt;
      bp[i * 3 + 1] += bVel[i].y * dt;
      bp[i * 3 + 2] += bVel[i].z * dt;
    }
    bGeo.attributes.position.needsUpdate = true;
    bMat.opacity = Math.max(0, 1 - burstT / 0.9);
    if (burstT > 0.9) { burstT = -1; burst.visible = false; bMat.opacity = 0; }
  }

  // raycast de hover
  ray.setFromCamera(ndc, camera);
  hovered = ray.intersectObject(dumbbell, true).length > 0;

  // parallax da câmera com o mouse + scroll
  const sy = window.scrollY / innerHeight;
  camera.position.x = lerp(camera.position.x, ndc.x * 0.9, 0.05);
  camera.position.y = lerp(camera.position.y, ndc.y * 0.55 + sy * 1.6, 0.05);
  camera.lookAt(camTarget.x, camTarget.y + sy * 0.8, 0);

  renderer.render(scene, camera);
}

function lerp(a, b, t) { return a + (b - a) * t; }

// primeiro quadro + modo estático (reduced-motion / ?still):
// alguns quadros quentes para o compositor registrar o canvas, depois para.
if (still) { dumbbell.rotation.y = 1.0; dumbbell.rotation.x = -0.28; }  // pose representativa no modo estático
renderer.render(scene, camera);
canvas.classList.add('on');
if (reduced || still) {
  let warm = 0;
  (function warmup() {
    renderer.render(scene, camera);
    if (++warm < 40) requestAnimationFrame(warmup);
  })();
} else {
  frame();
}
