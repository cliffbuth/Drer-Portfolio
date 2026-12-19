/* bonsái de cerezo en 3D (three.js), dentro del HTML para que funcione también al abrir el archivo directo */
/* =========================================================
   Bonsái de cerezo en 3D (three.js)
   Tronco y ramas son tubos que se adelgazan; la copa son
   almohadillas de flores instanciadas; maceta azul esmaltada.
   El viento mece cada rama desde su base y suelta pétalos
   que caen a la tierra o a la repisa.
   ========================================================= */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const host = document.getElementById('bonsai');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BLUE = 0x09318d, PINK = 0xeed2e2;

// azar con semilla: el árbol sale igual en cada visita
let seed = 20261219;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- escena ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));   // más resolución no se nota en un árbol pequeño y cuesta mucho en GPUs integradas
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;   // la sombra se recalcula cada dos cuadros (ver frame)
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .55;

const camera = new THREE.PerspectiveCamera(26, 1, .1, 50);
camera.position.set(.15, 2.55, 7.6);
camera.lookAt(.1, 1.45, 0);

scene.add(new THREE.HemisphereLight(0xffffff, PINK, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 2.3);
sun.position.set(-1.4, 7, 4.2);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 3.4, bottom: -1, near: 1, far: 16 });
sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 5;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xeef3ff, .6); fill.position.set(4, 2, 3); scene.add(fill);

// la repisa solo recibe sombra; la pared y la repisa las pinta el CSS de atrás
const ground = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.3), new THREE.ShadowMaterial({ opacity: .2, color: 0x0b1f5c }));
ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, .05); ground.receiveShadow = true; scene.add(ground);

/* ---------- tubos que se adelgazan ---------- */
const barkMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0 });
function taperTube(curve, r0, r1, segs = 28, radial = 10) {
  const frames = curve.computeFrenetFrames(segs, false), pos = [], col = [], idx = [];
  const c = new THREE.Color(), base = new THREE.Color(0x5d4638), dark = new THREE.Color(0x3b2a22), lite = new THREE.Color(0x8a7263);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, p = curve.getPointAt(t), r = r0 + (r1 - r0) * Math.pow(t, .8);
    const N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * Math.PI * 2, wob = 1 + .07 * Math.sin(a * 3 + t * 9) + .04 * Math.sin(a * 7 - t * 23);
      const x = Math.cos(a) * r * wob, y = Math.sin(a) * r * wob;
      pos.push(p.x + N.x * x + B.x * y, p.y + N.y * x + B.y * y, p.z + N.z * x + B.z * y);
      // corteza: surcos oscuros y lomos claros a lo largo
      const g = .5 + .5 * Math.sin(a * 5 + t * 14 + Math.sin(t * 40) * .6);
      c.copy(base).lerp(g > .75 ? lite : dark, g > .75 ? (g - .75) * 2.4 : (1 - g) * .5);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/* ---------- flor de cerezo: cinco pétalos con muesca, un poco ahuecados ---------- */
function petalGeometry(len) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(-.55, .28, -.5, .86, -.13, 1);
  s.lineTo(0, .88);
  s.lineTo(.13, 1);
  s.bezierCurveTo(.5, .86, .55, .28, 0, 0);
  const g = new THREE.ShapeGeometry(s, 5);
  g.scale(len, len, len);
  const p = g.attributes.position, col = [], c = new THREE.Color(), deep = new THREE.Color(0xc0648a), edge = new THREE.Color(0xffffff);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / len;
    p.setZ(i, y * y * len * .35);                                 // se curva hacia arriba en la punta
    c.copy(deep).lerp(edge, Math.min(1, .25 + y * 1.1)); col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
function flowerGeometry(len) {
  const parts = [];
  for (let k = 0; k < 5; k++) {
    const g = petalGeometry(len);
    g.rotateX(-.42);                 // abierta hacia +z
    g.rotateZ(k / 5 * Math.PI * 2 + rr(-.12, .12));
    parts.push(g);
  }
  // centro: estambres en un disco pequeño
  const c = new THREE.CircleGeometry(len * .22, 8), cc = [], tint = new THREE.Color(0xb0456e);
  for (let i = 0; i < c.attributes.position.count; i++) cc.push(tint.r, tint.g, tint.b);
  c.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); c.translate(0, 0, len * .05);
  parts.push(c);
  return mergeGeometries(parts.map(g => g.toNonIndexed()));
}
const FLOWER = flowerGeometry(.052);
const BUD = new THREE.SphereGeometry(.02, 6, 5);
const flowerMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .62, metalness: 0, emissive: 0x3a1020, emissiveIntensity: .06 });
const budMat = new THREE.MeshStandardMaterial({ color: 0xd2789a, roughness: .55 });
const PINKS = [0xeed2e2, 0xf5e1ea, 0xe8c1d4, 0xfaeef3, 0xe3b0c7, 0xf1d6e3].map(h => new THREE.Color(h));

/* ---------- maceta ovalada, esmalte azul ---------- */
const potGroup = new THREE.Group(); scene.add(potGroup);
{
  const prof = [[0, .06], [.6, .06], [.66, .1], [.7, .3], [.74, .37], [.78, .4], [.77, .43], [.7, .43], [.67, .39], [.62, .37], [0, .37]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(prof, 72); g.scale(1.45, 1, .82);
  const glaze = new THREE.MeshPhysicalMaterial({ color: BLUE, roughness: .22, metalness: 0, clearcoat: 1, clearcoatRoughness: .12, sheen: .2 });
  const pot = new THREE.Mesh(g, glaze); pot.castShadow = true; pot.receiveShadow = true; potGroup.add(pot);
  const footG = new THREE.BoxGeometry(.16, .07, .12);
  [[-.7, .36], [.7, .36], [-.7, -.36], [.7, -.36]].forEach(([x, z]) => { const f = new THREE.Mesh(footG, glaze); f.position.set(x * .95, .035, z * .8); f.castShadow = true; potGroup.add(f); });
  // tierra con musgo, con relieve
  const soilG = new THREE.CircleGeometry(.66, 48, 0, Math.PI * 2); soilG.rotateX(-Math.PI / 2); soilG.scale(1.45, 1, .82);
  const sp = soilG.attributes.position, sc = [], mc = new THREE.Color(), moss = new THREE.Color(0x4f6234), dirt = new THREE.Color(0x3b2e23);
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), z = sp.getZ(i), n = Math.sin(x * 9) * Math.cos(z * 11) + Math.sin(x * 23 + z * 17) * .5;
    sp.setY(i, .405 + Math.max(0, n) * .018 + (1 - Math.hypot(x / 1.45, z / .82) / .66) * .03);
    mc.copy(dirt).lerp(moss, Math.min(1, Math.max(0, .55 + n * .35))); sc.push(mc.r, mc.g, mc.b);
  }
  soilG.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3)); soilG.computeVertexNormals();
  const soil = new THREE.Mesh(soilG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); soil.receiveShadow = true; potGroup.add(soil);
  // un par de piedritas
  for (let i = 0; i < 5; i++) {
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(rr(.025, .045), 0), new THREE.MeshStandardMaterial({ color: 0xb9b4ad, roughness: .8 }));
    st.position.set(rr(-.7, .7), .42, rr(-.3, .35)); st.scale.y = .6; st.castShadow = true; potGroup.add(st);
  }
}

/* ---------- árbol: tronco con raíces, ramas principales y almohadillas de flor ---------- */
const SOIL = .42;
const tree = new THREE.Group(); scene.add(tree);
const swayers = [];   // grupos que el viento mece desde su base
const flowerSpots = []; // posiciones del mundo de las flores, para soltar pétalos

function bentCurve(start, dir, len, bend, rise) {
  const pts = [start.clone()], d = dir.clone().normalize(), side = V(-d.z, 0, d.x).normalize();
  let p = start.clone();
  for (let i = 1; i <= 4; i++) {
    const step = d.clone().multiplyScalar(len / 4);
    step.addScaledVector(side, rr(-bend, bend) * len / 4);
    step.y += (i < 3 ? -rise * .25 : rise) * len / 4;     // baja un poco y sube en la punta, como se poda un bonsái
    p = p.clone().add(step); pts.push(p);
  }
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .5);
}

// almohadilla de flores alrededor de una punta, más tupida arriba
function pad(group, center, rx, ry, rz, n) {
  const m = new THREE.InstancedMesh(FLOWER, flowerMat, n), b = new THREE.InstancedMesh(BUD, budMat, Math.round(n * .18));
  m.castShadow = true; b.castShadow = true;
  const q = new THREE.Quaternion(), mtx = new THREE.Matrix4(), sc = new THREE.Vector3(), Z = V(0, 0, 1);
  let bi = 0;
  for (let i = 0; i < n; i++) {
    let dir;
    do { dir = V(rr(-1, 1), rr(-.55, 1), rr(-1, 1)); } while (dir.lengthSq() > 1 || dir.lengthSq() < .05);
    dir.normalize();
    const k = rr(.72, 1.02), p = V(center.x + dir.x * rx * k, center.y + dir.y * ry * k, center.z + dir.z * rz * k);
    const nrm = dir.clone().add(V(0, .55, .25)).normalize();
    q.setFromUnitVectors(Z, nrm).multiply(new THREE.Quaternion().setFromAxisAngle(Z, rr(0, Math.PI * 2)));
    const s = rr(.75, 1.2); sc.set(s, s, s);
    mtx.compose(p, q, sc); m.setMatrixAt(i, mtx);
    m.setColorAt(i, PINKS[Math.floor(rnd() * PINKS.length)]);
    flowerSpots.push({ group, local: p });
    if (bi < b.count && rnd() < .2) { const bp = p.clone().addScaledVector(dir, .03); mtx.compose(bp, q, sc.set(1, 1, 1)); b.setMatrixAt(bi++, mtx); }
  }
  b.count = bi;
  group.add(m, b);
}

function branch(group, start, dir, len, r0, depth) {
  const curve = bentCurve(start, dir, len, .55, depth === 0 ? .35 : .5);
  const r1 = Math.max(.012, r0 * .42);
  const mesh = new THREE.Mesh(taperTube(curve, r0, r1, 22, 8), barkMat); mesh.castShadow = true; group.add(mesh);
  const tip = curve.getPointAt(1);
  if (depth < 2) {
    const kids = depth === 0 ? 3 : 2;
    for (let i = 0; i < kids; i++) {
      const t = i === kids - 1 ? 1 : rr(.45, .8), p = curve.getPointAt(t), tan = curve.getTangentAt(t);
      const d = tan.clone().applyAxisAngle(V(0, 1, 0), rr(-1, 1) * (i % 2 ? 1 : -1)).add(V(0, rr(.05, .35), 0));
      branch(group, p, d, len * rr(.4, .55), (r0 + (r1 - r0) * t) * .8, depth + 1);
    }
  } else {
    pad(group, tip.clone().add(V(0, .08, 0)), rr(.3, .4), rr(.14, .19), rr(.26, .34), 120);
  }
}

// tronco: curva informal, base ancha con raíces que agarran la tierra
const trunkCurve = new THREE.CatmullRomCurve3([V(.05, SOIL - .02, 0), V(.2, SOIL + .45, .06), V(-.12, SOIL + .92, -.04), V(.08, SOIL + 1.32, .05), V(-.02, SOIL + 1.62, 0)]);
const trunk = new THREE.Mesh(taperTube(trunkCurve, .27, .075, 40, 14), barkMat); trunk.castShadow = true; tree.add(trunk);
for (let i = 0; i < 5; i++) {
  const a = i / 5 * Math.PI * 2 + .4, d = V(Math.cos(a), -.2, Math.sin(a) * .6);
  const c = new THREE.CatmullRomCurve3([V(.05, SOIL + .12, 0), V(.05 + d.x * .2, SOIL + .03, d.z * .2), V(.05 + d.x * .38, SOIL - .01, d.z * .36)]);
  const m = new THREE.Mesh(taperTube(c, .11, .018, 10, 8), barkMat); m.castShadow = true; tree.add(m);
}
// ramas principales: cada una en su grupo, con el pivote en su base
[
  { t: .36, dir: V(-1, .1, .3), len: .98, r: .1 },
  { t: .53, dir: V(1, .16, .2), len: .88, r: .09 },
  { t: .68, dir: V(-.55, .3, -.7), len: .7, r: .07 },
  { t: .8, dir: V(.6, .35, -.5), len: .62, r: .06 },
  { t: .98, dir: V(.1, 1, .1), len: .38, r: .055 },
].forEach((b, i) => {
  const base = trunkCurve.getPointAt(b.t), g = new THREE.Group();
  g.position.copy(base); tree.add(g);
  branch(g, V(0, 0, 0), b.dir, b.len, b.r, i === 4 ? 1 : 0);
  swayers.push({ g, ph: rr(0, 6.28), f: rr(.7, 1.05), w: .6 + b.t });
});
scene.updateMatrixWorld(true);

/* ---------- pétalos que caen ---------- */
const PETAL = petalGeometry(.05); PETAL.translate(0, -.025, 0);
const MAXP = 90;
const falling = new THREE.InstancedMesh(PETAL, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .6 }), MAXP);
falling.castShadow = true; falling.count = 0; falling.frustumCulled = false; scene.add(falling);
const petals = [];
function dropPetal() {
  if (petals.length >= MAXP || !flowerSpots.length) return;
  const s = flowerSpots[Math.floor(rnd() * flowerSpots.length)];
  const p = s.local.clone().applyMatrix4(s.group.matrixWorld);
  petals.push({ p, v: V(rr(.05, .25), rr(-.05, .02), rr(-.05, .1)), rot: new THREE.Euler(rr(0, 6), rr(0, 6), rr(0, 6)), spin: V(rr(-4, 4), rr(-4, 4), rr(-4, 4)), t: 0, rest: 0, c: PINKS[Math.floor(rnd() * PINKS.length)] });
}
const onPot = p => Math.hypot(p.x / (.66 * 1.45), p.z / (.66 * .82)) < 1;
const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3();
function stepPetals(dt, wind) {
  for (let i = petals.length - 1; i >= 0; i--) {
    const P = petals[i]; P.t += dt;
    if (!P.rest) {
      P.v.y = Math.max(-.55, P.v.y - .9 * dt);
      P.v.x += (wind * .6 + Math.sin(P.t * 3.1) * .35) * dt; P.v.z += Math.cos(P.t * 2.3) * .2 * dt;
      P.p.addScaledVector(P.v, dt);
      P.rot.x += P.spin.x * dt; P.rot.y += P.spin.y * dt; P.rot.z += P.spin.z * dt;
      const floor = onPot(P.p) ? SOIL + .01 : (P.p.z > -.6 && P.p.z < .65 ? .005 : -9);
      if (P.p.y <= floor) { P.p.y = floor; P.rest = P.t; P.rot.x = -Math.PI / 2 + rr(-.3, .3); P.rot.y = 0; }
    }
    const age = P.rest ? P.t - P.rest : 0;
    if (P.p.y < -2 || age > 9) { petals.splice(i, 1); continue; }
    const s = age > 7 ? 1 - (age - 7) / 2 : 1;
    one.set(s, s, s); q.setFromEuler(P.rot); mtx.compose(P.p, q, one);
    falling.setMatrixAt(i, mtx); falling.setColorAt(i, P.c);
  }
  falling.count = petals.length;
  falling.instanceMatrix.needsUpdate = true;
  if (falling.instanceColor) falling.instanceColor.needsUpdate = true;
}

/* ---------- viento: brisa suave siempre, ráfaga con el mouse ---------- */
let energy = 0, lastX = null, gustDir = 1;
host.addEventListener('pointermove', e => {
  if (lastX !== null) { const dx = e.clientX - lastX; energy = Math.min(3, energy + Math.abs(dx) * .012); if (dx) gustDir = Math.sign(dx); }
  lastX = e.clientX;
});
host.addEventListener('pointerleave', () => { lastX = null; });
host.addEventListener('pointerdown', () => { energy = Math.min(3, energy + 1.4); for (let i = 0; i < 6; i++) dropPetal(); });

/* ---------- tamaño y bucle ---------- */
function resize() {
  const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate = true;
  if (reduce) renderer.render(scene, camera);
}
new ResizeObserver(resize).observe(host); resize();

const clock = new THREE.Clock();
let t = 0, sinceDrop = 0, shadowTick = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, clock.getDelta());
  // detrás del libro abierto o en otra pestaña no se dibuja
  if (document.hidden || document.body.classList.contains('presenting')) return;
  t += dt; energy *= Math.pow(.35, dt);
  const amp = .004 + energy * .009;                  // radianes: menos de un grado en reposo
  swayers.forEach(s => {
    s.g.rotation.z = Math.sin(t * s.f + s.ph) * amp * s.w + energy * .004 * gustDir * s.w;
    s.g.rotation.x = Math.sin(t * s.f * .7 + s.ph * 1.3) * amp * .5;
  });
  sinceDrop += dt;
  const rate = .35 + energy * 6;                    // pétalos por segundo
  if (sinceDrop > 1 / rate) { sinceDrop = 0; dropPetal(); }
  scene.updateMatrixWorld();
  stepPetals(dt, energy * gustDir);
  // el árbol apenas se mece: su sombra no necesita rehacerse en todos los cuadros
  if ((shadowTick = (shadowTick + 1) % 2) === 0) renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
}
if (reduce) renderer.render(scene, camera); else frame();
// el lienzo se aclara cuando ya hay un cuadro dibujado
requestAnimationFrame(() => host.classList.add('ready'));
