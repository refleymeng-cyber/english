import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';

const BASE = new URL('./assets/', import.meta.url).href;
const gl = new GLTFLoader();
const tl = new THREE.TextureLoader();
const cache = {};
const loadGLTF = n => cache[n] || (cache[n] = new Promise((res, rej) => gl.load(BASE + n, res, undefined, rej)));
const loadTex = (n, srgb = true) => { const t = tl.load(BASE + n); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const C = c => new THREE.Color(c);
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: .28, metalness: 0, clearcoat: 1, clearcoatRoughness: .12 }, o));
const goldMat = () => phys(0xf0b93a, { metalness: 1, roughness: .2, clearcoat: .6, emissive: 0x3a2400, emissiveIntensity: .35 });
const navyMat = () => phys(0x0b2a80, { roughness: .18, clearcoat: 1, clearcoatRoughness: .05, metalness: .1 });
const redMat = () => phys(0xd0101f, { roughness: .16, clearcoat: 1, clearcoatRoughness: .05 });
function pedestal(r = 1.1) { const p = new THREE.Group(); const top = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, .14, 96), navyMat()); top.position.y = .07; const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.06, r * 1.1, .07, 96), goldMat()); rim.position.y = .035; p.add(rim, top); const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, .018, 12, 120), goldMat()); ring.rotation.x = Math.PI / 2; ring.position.y = .14; p.add(ring); return p; }
const glow = (color, k = 3) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: k, toneMapped: false });
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- soft dot sprite for particles ---------- */
let dotTex;
function dot() {
  if (dotTex) return dotTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); dotTex = new THREE.CanvasTexture(c); return dotTex;
}
function particles(n, spread, color, size = .05, fn) {
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const v = fn ? fn(i) : [rnd(-spread, spread), rnd(-spread, spread), rnd(-spread, spread)]; p.set(v, i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const c = C(color), hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, Math.max(hsl.s, .55), Math.min(hsl.l, .55));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: c, size: size * 1.1, map: dot(), transparent: true, opacity: .75, depthWrite: false }));
}
export function bgSphere(hex, k = 1.9) {
  const tint = C(hex), top = C(0xfdf8f1), bot = C(0xf6ecdd).lerp(tint, .14);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: top }, bot: { value: bot }, k: { value: k } },
    vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top,bot;uniform float k;varying vec3 vP;void main(){float h=normalize(vP).y*.5+.5;vec3 c=mix(bot,top,smoothstep(.3,.8,h));gl_FragColor=vec4(c*k,1.);}' });
  const s = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), m); s.userData.noFrame = 1; s.userData.noShadow = 1; return s;
}
function gradBg(hex) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
  const col = C(hex); const mid = `rgb(${col.r * 70 | 0},${col.g * 70 | 0},${col.b * 90 + 20 | 0})`;
  const g = x.createRadialGradient(256, 300, 10, 256, 300, 380); g.addColorStop(0, mid); g.addColorStop(.55, '#0a0d1e'); g.addColorStop(1, '#04050c');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- simple value noise ---------- */
function hash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function noise(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
const fbm = (x, y) => { let s = 0, a = .5, f = 1; for (let i = 0; i < 5; i++) { s += a * noise(x * f, y * f); f *= 2.03; a *= .5; } return s; };

/* =========================================================
   VIEWER
   ========================================================= */
export function createViewer(canvas, o = {}) {
  const opt = Object.assign({ bloom: .5, radius: .45, threshold: 2.2, exposure: .86, orbit: true, auto: true, shadow: true, keep: false, bg: '#5b7cff' }, o);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: opt.keep });
  renderer.setPixelRatio(o.dpr || Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = opt.exposure;
  renderer.shadowMap.enabled = opt.shadow; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); const bgs = bgSphere(opt.bg); scene.add(bgs);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(renderer), .04).texture; pm.dispose();
  const camera = new THREE.PerspectiveCamera(34, 1, .05, 200); camera.position.set(0, .7, 6);
  const key = new THREE.DirectionalLight(0xfff0d8, 2.3); key.position.set(4, 7, 5); key.castShadow = opt.shadow;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 30 }); key.shadow.bias = -.0004; key.shadow.radius = 6;
  const rim = new THREE.PointLight(C(opt.bg), 30, 20); rim.position.set(-4, 1.5, -3);
  const fill = new THREE.PointLight(0xffb070, 14, 20); fill.position.set(4, -1, 3);
  scene.add(key, rim, fill, new THREE.HemisphereLight(0xcfe0ff, 0x6a3c14, .3));
  const ground = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.ShadowMaterial({ opacity: .22, color: C(opt.bg).multiplyScalar(.25) })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(2.2, 64), new THREE.MeshBasicMaterial({ map: dot(), color: C(opt.bg), transparent: true, opacity: .2, depthWrite: false })); halo.rotation.x = -Math.PI / 2; scene.add(halo);
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), opt.bloom, opt.radius, opt.threshold); composer.addPass(bloom); composer.addPass(new OutputPass());
  let controls = null;
  if (opt.orbit) { controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = .06; controls.enablePan = false; controls.autoRotate = opt.auto; controls.autoRotateSpeed = .9; controls.maxPolarAngle = Math.PI * .58; controls.minPolarAngle = Math.PI * .18; }
  let obj = null, raf = 0, running = true, visible = true;
  const clock = new THREE.Clock();
  function fit() { const w = canvas.clientWidth || 800, h = canvas.clientHeight || 600; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); frame(); }
  function frame(obj3) {
    if (!obj) return;
    const box = boxOf(obj), sph = box.getBoundingSphere(new THREE.Sphere());
    const r = sph.radius, fov = camera.fov * Math.PI / 180, fit = r / Math.sin(Math.min(fov, fov * camera.aspect) / 2) * (obj.userData.zoom || 1.02);
    const dir = new THREE.Vector3(0, .22, 1).normalize();
    if (!frame.done || obj3) camera.position.copy(sph.center).addScaledVector(dir, fit);
    if (controls) { controls.target.copy(sph.center); controls.minDistance = fit * .55; controls.maxDistance = fit * 1.8; controls.update(); } else camera.lookAt(sph.center);
    ground.position.y = box.min.y + .001; halo.position.y = box.min.y + .004; halo.scale.setScalar(Math.max(.6, r / 1.6));
    frame.done = true;
  }
  const ro = new ResizeObserver(fit); ro.observe(canvas);
  const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; }); io.observe(canvas);
  function loop() { raf = requestAnimationFrame(loop); if (!running || !visible || document.hidden) return; const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime; if (obj && obj.userData.tick) obj.userData.tick(t, dt); if (controls) controls.update(); composer.render(); }
  return {
    scene, camera, renderer,
    async show(kind, color) {
      const o3 = await build(kind, color); if (obj) scene.remove(obj); obj = o3;
      obj.traverse(m => { if (m.isMesh && !m.userData.noShadow) { m.castShadow = true; } if (m.material && m.material.isMeshStandardMaterial) m.material.envMapIntensity = .55; });
      scene.add(obj); frame.done = false; fit(); frame(true); clock.getDelta(); return obj;
    },
    start() { if (!raf) loop(); },
    renderOnce(t = 2) { if (obj && obj.userData.tick) obj.userData.tick(t, .016); composer.render(); },
    dispose() { running = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); if (controls) controls.dispose(); composer.dispose?.(); renderer.dispose(); renderer.forceContextLoss?.(); }
  };
}

function boxOf(root) {
  root.updateMatrixWorld(true); const b = new THREE.Box3(), v = new THREE.Vector3(); let skinned = false;
  root.traverse(o => { if (o.userData.noFrame || o.parent?.userData?.noFrame || o.isPoints || o.isSprite || o.isLine) return; if (o.isSkinnedMesh) { skinned = true; return; } if (o.isBone && skinned !== null) { b.expandByPoint(o.getWorldPosition(v)); } if (o.isMesh) b.expandByObject(o); });
  if (skinned) { const s = b.getSize(new THREE.Vector3()); b.min.y -= s.y * .04; b.max.y += s.y * .12; b.expandByVector(new THREE.Vector3(s.y * .12, 0, s.y * .12)); }
  return b;
}
/* normalise a loaded model to a given height, centred, resting on y=0 */
function normalise(o, h) {
  const b = boxOf(o), s = new THREE.Vector3(); b.getSize(s);
  const k = h / Math.max(s.y, .0001); o.scale.multiplyScalar(k);
  const b2 = boxOf(o), c = new THREE.Vector3(); b2.getCenter(c);
  o.position.x -= c.x; o.position.z -= c.z; o.position.y -= b2.min.y; return o;
}
function pickScene(g) { let best = g.scene, n = -1; for (const s of g.scenes) { let k = 0; s.traverse(m => { if (m.isMesh) k++; }); if (k > n) { n = k; best = s; } } return best; }

/* =========================================================
   MODULE BUILDERS
   ========================================================= */
export async function build(kind, color) {
  const g = new THREE.Group(); g.userData.tick = () => {};
  const col = C(color);
  if (kind === 'dna') {
    const H = 3.4, R = .78, turns = 2.1, N = 28;
    const pts = (off) => { const a = []; for (let i = 0; i <= 200; i++) { const t = i / 200, an = t * turns * Math.PI * 2 + off; a.push(new THREE.Vector3(Math.cos(an) * R, t * H, Math.sin(an) * R)); } return new THREE.CatmullRomCurve3(a); };
    const A = pts(0), B = pts(Math.PI);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(A, 400, .1, 24), redMat()), new THREE.Mesh(new THREE.TubeGeometry(B, 400, .1, 24), navyMat()));
    const pairs = [[0xf0b93a, 0xf6d27a], [0xf6d27a, 0xf0b93a]];
    const sg = new THREE.SphereGeometry(.12, 32, 20), cg = new THREE.CylinderGeometry(.055, .055, 1, 20);
    const sm = goldMat();
    for (let i = 0; i < N; i++) {
      const t = (i + .5) / N, p = A.getPointAt(t), q = B.getPointAt(t), [c1, c2] = pairs[i % 2];
      const s1 = new THREE.Mesh(sg, sm); s1.position.copy(p); const s2 = new THREE.Mesh(sg, sm); s2.position.copy(q); g.add(s1, s2);
      const mid = p.clone().lerp(q, .5), len = p.distanceTo(q) / 2 - .06;
      for (const [from, c] of [[p, c1], [q, c2]]) {
        const m = new THREE.Mesh(cg, phys(c, { metalness: 1, roughness: .22, clearcoat: .5 })); m.scale.y = len; m.position.copy(from.clone().lerp(mid, .5)); m.lookAt(mid); m.rotateX(Math.PI / 2); g.add(m);
      }
      if (i % 4 === 0) { const gm = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), glow(0xffc040, 4)); gm.position.copy(mid); gm.userData.noShadow = 1; g.add(gm); }
    }
    g.position.y = 0; const sp = particles(180, 2.4, col, .07); sp.position.y = 1.7; g.add(sp);
    const inner = g.children.slice(); const rot = new THREE.Group(); inner.forEach(c => rot.add(c)); rot.position.y = .2; g.add(rot); g.add(pedestal(1.15));
    g.userData.tick = t => { rot.rotation.y = t * .45; sp.rotation.y = -t * .1; };
  }
  else if (kind === 'quake') {
    const R = 1.7, RS = 90, AS = 200, pos = [], colr = [], idx = [];
    const fault = z => .28 * Math.sin(z * 2.2) + .05;
    const hAt = (x, z) => {
      const r = Math.hypot(x, z) / R; const m = Math.max(0, 1 - Math.pow(r, 4));
      let h = (fbm(x * 1.3 + 4, z * 1.3 + 7) - .35) * 1.25 * m + .05 * m;
      h += Math.max(0, .85 - Math.hypot(x + .7, z + .5) * 1.1) * .7 * m;
      const d = Math.abs(x - fault(z)); if (d < .09) h -= .5 * (1 - d / .09) * m; if (x > fault(z)) h += .06 * m;
      return h;
    };
    const cg = C(0x2f9a24), cr = C(0x9a5626), cs = C(0xffffff), cd = C(0x3a1206), tmp = new THREE.Color();
    for (let i = 0; i <= RS; i++) for (let j = 0; j < AS; j++) {
      const r = R * i / RS, a = j / AS * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, y = hAt(x, z);
      pos.push(x, y, z);
      if (y < -.12) tmp.copy(cd); else if (y < .22) tmp.copy(cg).lerp(cr, Math.max(0, (y - .05) / .2)); else if (y < .48) tmp.copy(cr); else tmp.copy(cr).lerp(cs, Math.min(1, (y - .48) / .12));
      tmp.offsetHSL(0, 0, (hash2(i, j) - .5) * .05); colr.push(tmp.r, tmp.g, tmp.b);
    }
    for (let i = 0; i < RS; i++) for (let j = 0; j < AS; j++) { const a = i * AS + j, b = i * AS + (j + 1) % AS, c = (i + 1) * AS + j, d = (i + 1) * AS + (j + 1) % AS; idx.push(a, c, b, b, c, d); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 })); land.receiveShadow = true;
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(R, R * .55, 1.1, 200, 6, true), new THREE.MeshStandardMaterial({ color: 0xa0582a, roughness: .95, flatShading: true })); skirt.position.y = -.55;
    const sp = skirt.geometry.attributes.position; for (let i = 0; i < sp.count; i++) { const y = sp.getY(i); if (y < .54) { const k = 1 + (hash2(i, 3) - .5) * .12; sp.setX(i, sp.getX(i) * k); sp.setZ(i, sp.getZ(i) * k); } } skirt.geometry.computeVertexNormals();
    const bottom = new THREE.Mesh(new THREE.ConeGeometry(R * .55, .9, 48), new THREE.MeshStandardMaterial({ color: 0x4a2a18, roughness: 1, flatShading: true })); bottom.rotation.x = Math.PI; bottom.position.y = -1.55;
    const fp = []; for (let i = 0; i <= 60; i++) { const z = -R * .98 + i / 60 * R * 1.96; const x = fault(z); if (Math.hypot(x, z) < R * .97) fp.push(new THREE.Vector3(x, hAt(x, z) + .02, z)); }
    const lava = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fp), 120, .035, 8), glow(0xff4a00, 7)); lava.userData.noShadow = 1;
    const island = new THREE.Group(); island.add(land, skirt, bottom, lava);
    const houseM = phys(0xfff1d6, { clearcoat: .3, roughness: .5 }), roofM = phys(0xd0101f, { clearcoat: .8, roughness: .3 });
    for (const [x, z, rz] of [[-.25, .75, -.1], [.55, .5, .22], [.62, .05, .3], [-.35, .25, -.05], [.2, -.9, .15]]) {
      const hh = new THREE.Group(); const b = new THREE.Mesh(new RoundedBoxGeometry(.2, .16, .2, 3, .02), houseM); b.position.y = .08;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(.17, .13, 4), roofM); roof.position.y = .22; roof.rotation.y = Math.PI / 4; hh.add(b, roof); hh.position.set(x, hAt(x, z), z); hh.rotation.z = rz; island.add(hh);
    }
    const treeM = phys(0x1f8a30, { clearcoat: .3, roughness: .55 });
    for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), r = rnd(.3, 1.45), x = Math.cos(a) * r, z = Math.sin(a) * r, y = hAt(x, z); if (y < .02 || y > .4 || Math.abs(x - fault(z)) < .18) continue; const t = new THREE.Mesh(new THREE.ConeGeometry(.06, .2, 8), treeM); t.position.set(x, y + .1, z); island.add(t); }
    const dust = particles(160, 1.2, 0xffb070, .06, () => [rnd(-.3, .5), rnd(0, 1.2), rnd(-1.3, 1.3)]);
    island.add(dust); island.position.y = 1.7; g.add(island);
    g.userData.zoom = .95;
    g.userData.tick = (t) => { const s = Math.sin(t * .8) > .7 ? 1 : 0; island.position.x = Math.sin(t * 40) * .012 * s; island.rotation.z = Math.sin(t * 33) * .006 * s; lava.material.emissiveIntensity = 4 + Math.sin(t * 3) * 1.5; const p = dust.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + .003; if (y > 1.4) y = 0; p.setY(i, y); } p.needsUpdate = true; };
  }
  else if (kind === 'vr') {
    const gt = await loadGLTF('helmet.json'); const m = normalise(pickScene(gt).clone(true), 2.1); m.rotation.y = .35;
    const holder = new THREE.Group(); holder.add(m); holder.position.y = .35; g.add(holder);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, .018, 10, 200), goldMat()); ring.rotation.x = Math.PI / 2; ring.position.y = .2; ring.userData.noShadow = 1;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.75, .01, 8, 200), goldMat()); ring2.rotation.x = Math.PI / 2.2; ring2.position.y = 1.4; ring2.userData.noShadow = 1;
    const cubes = new THREE.Group();
    for (let i = 0; i < 16; i++) { const s = rnd(.08, .2); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), (i % 2 ? phys(0x3b8bff, { transmission: .6, roughness: .05, thickness: .3, clearcoat: 1, emissive: 0x0b3a99, emissiveIntensity: .5 }) : goldMat())); const a = i / 16 * 6.28; c.position.set(Math.cos(a) * rnd(1.6, 2.1), rnd(.3, 2.4), Math.sin(a) * rnd(1.6, 2.1)); c.userData.noShadow = 1; cubes.add(c); }
    g.add(ring, ring2, cubes, particles(140, 2.2, 0x9ff6ff, .05, () => [rnd(-2.2, 2.2), rnd(0, 2.8), rnd(-2.2, 2.2)]));
    g.userData.tick = t => { holder.position.y = .35 + Math.sin(t * 1.2) * .08; holder.rotation.y = Math.sin(t * .5) * .25; ring.rotation.z = t * .4; ring2.rotation.z = -t * .25; cubes.rotation.y = t * .15; cubes.children.forEach((c, i) => { c.rotation.x = t + i; c.rotation.y = t * .6 + i; }); };
  }
  else if (kind === 'organic') {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, .28, 96), phys(0x2f8a2a, { roughness: .7, clearcoat: .2 })); ped.position.y = .14; ped.receiveShadow = true; g.add(ped);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.65, .5, 96), new THREE.MeshStandardMaterial({ color: 0x7a4520, roughness: .95 })); soil.position.y = -.25; g.add(soil); const goldRim = new THREE.Mesh(new THREE.TorusGeometry(1.79, .03, 12, 160), goldMat()); goldRim.rotation.x = Math.PI / 2; goldRim.position.y = .0; g.add(goldRim);
    const blade = new THREE.ConeGeometry(.018, .22, 4); blade.translate(0, .11, 0);
    const grass = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .6 }), 1600); const d = new THREE.Object3D(), gc = new THREE.Color();
    for (let i = 0; i < 1600; i++) { const a = rnd(0, 6.28), r = Math.sqrt(Math.random()) * 1.65; d.position.set(Math.cos(a) * r, .28, Math.sin(a) * r); d.rotation.set(rnd(-.3, .3), rnd(0, 6), rnd(-.3, .3)); d.scale.setScalar(rnd(.6, 1.4)); d.updateMatrix(); grass.setMatrixAt(i, d.matrix); grass.setColorAt(i, gc.setHSL(rnd(.26, .33), .85, rnd(.28, .42))); }
    grass.userData.noShadow = 1; g.add(grass);
    const av = await loadGLTF('avocado.json'); const a1 = normalise(pickScene(av).clone(true), 1.25); a1.position.y += .28; a1.rotation.y = -.6; a1.rotation.x = 0; g.add(a1);
    const a2 = normalise(pickScene(av).clone(true), .9); a2.position.set(.95, .28, .45); a2.rotation.set(0, 2.2, 0); g.add(a2);
    const wm = phys(0xffffff, { roughness: .2, clearcoat: 1 }), hubs = [];
    for (const [x, z, s] of [[-1.05, -.5, 1], [.9, -.85, .8]]) {
      const tw = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.025, .05, 2.2, 16), wm); pole.position.y = 1.1;
      const hub = new THREE.Group(); hub.position.set(0, 2.2, .06); hub.add(new THREE.Mesh(new THREE.SphereGeometry(.07, 20, 14), wm));
      const nac = new THREE.Mesh(new RoundedBoxGeometry(.1, .1, .25, 3, .03), wm); nac.position.set(0, 2.2, -.04);
      for (let i = 0; i < 3; i++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(.06, .85, .015), wm); bl.geometry.translate(0, .45, 0); bl.rotation.z = i * Math.PI * 2 / 3; hub.add(bl); }
      tw.add(pole, nac, hub); tw.position.set(x, .28, z); tw.scale.setScalar(s); tw.rotation.y = .3; g.add(tw); hubs.push(hub);
    }
    const panel = new THREE.Mesh(new RoundedBoxGeometry(.7, .03, .45, 2, .01), phys(0x0b2a80, { metalness: .7, roughness: .08, clearcoat: 1 })); panel.position.set(-.85, .5, .7); panel.rotation.set(-.6, .5, 0); g.add(panel);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .25), wm); leg.position.set(-.85, .38, .7); g.add(leg);
    const pol = particles(90, 1.8, 0xfff3a0, .06, () => [rnd(-1.8, 1.8), rnd(.4, 2.6), rnd(-1.8, 1.8)]); g.add(pol);
    g.userData.tick = t => { hubs.forEach((h, i) => h.rotation.z = -t * (1.8 + i * .4)); pol.rotation.y = t * .08; };
  }
  else if (kind === 'book') {
    const paper = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 700; const x = c.getContext('2d'); x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 512, 700);
      x.fillStyle = '#2b2b33'; x.font = 'bold 34px Georgia,serif'; x.fillText('Chapter I', 60, 90); x.fillStyle = '#7d7a72';
      for (let y = 140; y < 640; y += 22) { const w = y % 154 === 140 % 154 ? 260 : rnd(330, 392); x.fillRect(60, y, w, 7); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
    const pm = new THREE.MeshStandardMaterial({ map: paper, color: 0xe9dcc0, roughness: .9, side: THREE.DoubleSide });
    const edge = new THREE.MeshStandardMaterial({ color: 0xe6cf98, roughness: .8, metalness: .2 });
    const leather = phys(0x0b2a80, { roughness: .35, clearcoat: .9, sheen: 1, sheenColor: C(0x5f86ff) });
    const W = 1.15, Dp = 1.55;
    const page = (bend) => { const geo = new THREE.PlaneGeometry(W, Dp, 40, 1); geo.translate(W / 2, 0, 0); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / W; p.setY(i, Math.sin(x * Math.PI) * bend * .5 + x * bend * .3); } geo.computeVertexNormals(); return geo; };
    for (const s of [-1, 1]) {
      const cov = new THREE.Mesh(new RoundedBoxGeometry(W + .08, .05, Dp + .1, 3, .02), leather); cov.position.set(s * (W / 2 + .02), 0, 0); cov.rotation.z = -s * .06; g.add(cov);
      const block = new THREE.Mesh(new THREE.BoxGeometry(W - .04, .12, Dp - .04), edge); block.position.set(s * (W / 2), .08, 0); block.rotation.z = -s * .06; g.add(block);
      const top = new THREE.Mesh(page(.12), pm); top.position.y = .145; if (s < 0) top.rotation.y = Math.PI; top.rotation.z = s > 0 ? -.06 : 0; if (s < 0) top.rotation.x = 0; top.receiveShadow = true; g.add(top);
    }
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, Dp + .1, 24, 1, false, 0, Math.PI), leather); spine.rotation.x = Math.PI / 2; spine.rotation.z = Math.PI; spine.position.y = .01; g.add(spine);
    const flip = new THREE.Group(); flip.position.y = .16; const fp = new THREE.Mesh(page(.25), pm); flip.add(fp); g.add(flip);
    const letters = new THREE.Group(); const chars = 'ABCDEFGHIKLMNOPRSTWXYZ?!&';
    for (let i = 0; i < 22; i++) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = 'bold 92px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(255,170,60,.7)'; x.shadowBlur = 18; x.fillStyle = '#9a5b12'; x.fillText(chars[i % chars.length], 64, 68);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false, color: 0xffffff })); sp.scale.setScalar(rnd(.16, .3)); sp.userData = { o: rnd(0, 6.28), r: rnd(.2, 1.1), sp: rnd(.25, .55) }; letters.add(sp); }
    g.add(letters); const warm = new THREE.PointLight(0xffc977, 2, 4); warm.position.set(0, 1.1, 0); g.add(warm);
    g.add(particles(80, 1.3, 0xffd27a, .05, () => [rnd(-1, 1), rnd(.2, 2.2), rnd(-.8, .8)]));
    g.userData.zoom = .9;
    g.userData.tick = t => { const k = (Math.sin(t * .9) * .5 + .5); flip.rotation.z = k * Math.PI * .97; letters.children.forEach(s => { const u = s.userData, a = t * u.sp + u.o; s.position.set(Math.cos(a) * u.r, .35 + ((t * .25 * u.sp + u.o) % 2.2), Math.sin(a) * u.r * .6); s.material.opacity = Math.min(1, 2.2 - s.position.y); }); };
  }
  else if (kind === 'brain') {
    const geo = new THREE.SphereGeometry(1, 192, 128), p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize();
      let d = .05 * Math.sin(n.x * 13 + Math.sin(n.y * 7) * 2) * Math.sin(n.y * 14 + n.z * 5) + .035 * Math.sin(n.z * 24 + n.x * 9 + n.y * 4) + .02 * Math.sin(n.y * 31 - n.z * 11);
      d -= .2 * Math.exp(-(n.x * n.x) / .0025) * (n.y > -.3 ? 1 : .2); d -= .08 * Math.exp(-Math.pow(n.y + .15 - n.z * .3, 2) / .004) * (Math.abs(n.x) > .45 ? 1 : 0);
      v.copy(n).multiplyScalar(1 + d); p.setXYZ(i, v.x * .9, v.y * .78 + (n.z > 0 ? 0 : -.05), v.z * 1.15); }
    geo.computeVertexNormals();
    const brainM = phys(0xe8627f, { roughness: .3, clearcoat: .9, clearcoatRoughness: .12, sheen: 1, sheenColor: C(0xffb0c0), sheenRoughness: .3 });
    const brain = new THREE.Group(); brain.add(new THREE.Mesh(geo, brainM));
    const cb = new THREE.Mesh(new THREE.SphereGeometry(.36, 64, 40), brainM); cb.position.set(0, -.55, -.7); cb.scale.set(1.5, .7, 1); brain.add(cb);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.14, .1, .7, 24), brainM); stem.position.set(0, -.85, -.35); stem.rotation.x = .35; brain.add(stem);
    brain.position.y = 1.35; g.add(brain);
    const arcs = new THREE.Group(); const pulses = [];
    for (let i = 0; i < 18; i++) { const a = new THREE.Vector3().randomDirection().multiplyScalar(1.05), b = new THREE.Vector3().randomDirection().multiplyScalar(1.05), mid = a.clone().add(b).normalize().multiplyScalar(1.6);
      a.set(a.x * .9, a.y * .78, a.z * 1.15); b.set(b.x * .9, b.y * .78, b.z * 1.15); mid.set(mid.x * .95, mid.y * .85, mid.z * 1.2);
      const cv = new THREE.QuadraticBezierCurve3(a, mid, b); const ln = new THREE.Mesh(new THREE.TubeGeometry(cv, 40, .009, 5), glow(i % 2 ? 0xffb020 : 0x3a7bff, 2.6)); ln.userData.noShadow = 1; arcs.add(ln);
      const pu = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 8), glow(0xffd060, 6)); pu.userData = { cv, o: Math.random(), s: rnd(.25, .6), noShadow: 1 }; arcs.add(pu); pulses.push(pu); }
    arcs.position.y = 1.35; g.add(arcs);
    g.add(particles(220, 2, 0xf0a020, .05, () => { const d = new THREE.Vector3().randomDirection().multiplyScalar(rnd(1.4, 2.2)); return [d.x, d.y * .8 + 1.35, d.z]; }));
    g.userData.tick = t => { brain.rotation.y = arcs.rotation.y = t * .35; pulses.forEach(p => { p.position.copy(p.userData.cv.getPoint((t * p.userData.s + p.userData.o) % 1)); }); brain.scale.setScalar(1 + Math.sin(t * 1.6) * .006); };
  }
  else if (kind === 'nano') {
    const gt = await loadGLTF('robot.json'); const m = skClone(pickScene(gt)); normalise(m, 2.6); g.add(m);
    m.traverse(o => { if (o.isMesh && o.material) { o.material = o.material.clone(); o.material.roughness = .35; o.material.metalness = .15; } });
    const mixer = new THREE.AnimationMixer(m); const clip = n => gt.animations.find(a => a.name === n);
    const idle = mixer.clipAction(clip('Idle') || gt.animations[0]), wave = mixer.clipAction(clip('Wave') || gt.animations[0]), dance = clip('Dance') ? mixer.clipAction(clip('Dance')) : null;
    idle.play(); let phase = -1;
    const bots = new THREE.Group();
    for (let i = 0; i < 9; i++) { const b = new THREE.Group(); const sh = new THREE.Mesh(new THREE.OctahedronGeometry(.09, 0), goldMat()); const cr = new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 12), glow(i % 2 ? color : 0x7fe8ff, 5)); cr.userData.noShadow = 1; b.add(sh, cr); b.userData = { r: rnd(1.3, 1.8), y: rnd(.6, 2.4), s: rnd(.4, .9) * (i % 2 ? 1 : -1), o: i }; bots.add(b); }
    g.add(bots, particles(120, 2, 0x2f6fff, .045, () => [rnd(-2, 2), rnd(0, 3), rnd(-2, 2)]));
    g.userData.tick = (t, dt) => {
      const ph = Math.floor(t / 5) % 3; if (ph !== phase) { phase = ph; const next = ph === 1 ? wave : ph === 2 && dance ? dance : idle; [idle, wave, dance].forEach(a => { if (a && a !== next) a.fadeOut(.4); }); next.reset().fadeIn(.4).play(); }
      mixer.update(dt); bots.children.forEach(b => { const u = b.userData, a = t * u.s + u.o; b.position.set(Math.cos(a) * u.r, u.y + Math.sin(t * 2 + u.o) * .1, Math.sin(a) * u.r); b.rotation.y = t * 2; });
    };
  }
  else if (kind === 'planet') {
    const moonT = loadTex('moon.jpg');
    const moon = new THREE.Mesh(new THREE.SphereGeometry(1.15, 128, 96), new THREE.MeshStandardMaterial({ map: moonT, bumpMap: moonT, bumpScale: 4, roughness: .95 }));
    moon.position.set(-.25, 1.25, 0); g.add(moon);
    const earth = makeEarth(.55); earth.group.position.set(1.55, 2.15, -1.6); g.add(earth.group);
    const flag = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .4), phys(0xdddddd, { metalness: .9 })); pole.position.y = .2; const cl = new THREE.Mesh(new THREE.PlaneGeometry(.2, .12), new THREE.MeshStandardMaterial({ color: 0x18a7c9, side: THREE.DoubleSide, emissive: 0x0a4d5e })); cl.position.set(.1, .33, 0); flag.add(pole, cl);
    flag.position.set(0, 1.15, 0); flag.rotation.z = -.35; moon.add(flag);
    
    const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(-5, 3, 4); g.add(sun);
    g.userData.zoom = .95;
    g.userData.tick = (t) => { moon.rotation.y = t * .12; earth.update(t); };
  }
  else {
    const nuc = new THREE.Group(); const n = 14;
    for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399; const s = new THREE.Mesh(new THREE.SphereGeometry(.2, 48, 32), (i % 2 ? redMat() : navyMat())); s.position.set(Math.cos(th) * r * .27, y * .27, Math.sin(th) * r * .27); nuc.add(s); }
    nuc.position.y = 1.5; g.add(nuc);
    const nglow = new THREE.Mesh(new THREE.SphereGeometry(.6, 32, 24), new THREE.MeshBasicMaterial({ map: dot(), color: C(0xff7a8a), transparent: true, opacity: .0 })); nuc.add(nglow);
    const els = [];
    for (let i = 0; i < 3; i++) {
      const o = new THREE.Group(); o.position.y = 1.5; o.rotation.set(i * 1.05 + .3, i * .9, i * .5);
      const tor = new THREE.Mesh(new THREE.TorusGeometry(1.45, .022, 12, 256), goldMat()); tor.userData.noShadow = 1; o.add(tor);
      const e = new THREE.Mesh(new THREE.SphereGeometry(.11, 32, 20), redMat()); e.userData.noShadow = 1; o.add(e);
      const TL = 46, tp = new Float32Array(TL * 3), tc = new Float32Array(TL * 3); const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tg.setAttribute('color', new THREE.BufferAttribute(tc, 3));
      for (let k = 0; k < TL; k++) { const f = k / TL; tc.set([.82 + .18 * f, .1 + .75 * f, .12 + .6 * f], k * 3); }
      const trail = new THREE.Line(tg, new THREE.LineBasicMaterial({ vertexColors: true })); o.add(trail);
      els.push({ e, tp, tg, sp: 1.3 + i * .35, ph: i * 2.1 }); g.add(o);
    }
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1.75, 64, 48), phys(0xbfd0ff, { transmission: 1, roughness: .05, thickness: .2, ior: 1.2, transparent: true, opacity: .12, clearcoat: 1 })); shell.position.y = 1.5; shell.userData.noShadow = 1; shell.castShadow = false; g.add(shell);
    g.add(particles(200, 2.4, 0x9fb6ff, .04, () => [rnd(-2.4, 2.4), rnd(0, 3), rnd(-2.4, 2.4)]));
    g.userData.tick = t => { nuc.rotation.y = t * .5; nuc.rotation.x = t * .3; els.forEach(o => { for (let k = 0; k < 46; k++) { const a = t * o.sp + o.ph - k * .035; o.tp.set([Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0], k * 3); } o.e.position.set(o.tp[0], o.tp[1], 0); o.tg.attributes.position.needsUpdate = true; }); };
  }
  return g;
}

/* =========================================================
   EARTH (shader: day/night, ocean specular, atmosphere)
   ========================================================= */
const sunDir = new THREE.Vector3(-.75, .35, 1).normalize();
function makeEarth(R) {
  const day = loadTex('earth_day.jpg'), night = loadTex('earth_night.png'), spec = loadTex('earth_spec.jpg', false), clouds = loadTex('earth_clouds.png');
  const mat = new THREE.ShaderMaterial({
    uniforms: { day: { value: day }, night: { value: night }, spec: { value: spec }, sun: { value: sunDir } },
    vertexShader: `varying vec2 vUv;varying vec3 vN;varying vec3 vW;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D day,night,spec;uniform vec3 sun;varying vec2 vUv;varying vec3 vN;varying vec3 vW;
    void main(){vec3 N=normalize(vN);vec3 V=normalize(cameraPosition-vW);float d=dot(N,sun);
    vec3 dc=texture2D(day,vUv).rgb;vec3 nc=texture2D(night,vUv).rgb;float sp=texture2D(spec,vUv).r;
    float lit=smoothstep(-.12,.35,d);vec3 col=dc*(max(d,0.)*1.5+.02);
    col+=nc*vec3(1.,.78,.45)*2.2*(1.-smoothstep(-.25,.08,d));
    vec3 H=normalize(sun+V);col+=vec3(1.,.95,.85)*pow(max(dot(N,H),0.),140.)*sp*.22*lit;
    float f=pow(1.-max(dot(N,V),0.),3.);col+=vec3(.3,.6,1.)*f*1.4*smoothstep(-.4,.6,d);
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`
  });
  const group = new THREE.Group(); group.rotation.z = .41;
  const globe = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 96), mat); globe.userData.noShadow = 1;
  const cl = new THREE.Mesh(new THREE.SphereGeometry(R * 1.012, 96, 72), new THREE.MeshLambertMaterial({ color: 0xa8b0c2, map: clouds, transparent: true, depthWrite: false, opacity: .9 })); cl.userData.noShadow = 1;
  const atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.05, 96, 72), new THREE.ShaderMaterial({
    uniforms: { sun: { value: sunDir } }, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: `varying vec3 vN;varying vec3 vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform vec3 sun;varying vec3 vN;varying vec3 vW;void main(){vec3 V=normalize(cameraPosition-vW);float i=pow(1.-abs(dot(normalize(vN),V)),5.)*2.2;float l=smoothstep(-.5,.7,dot(normalize(vN),sun));gl_FragColor=vec4(vec3(.32,.62,1.)*i*(.25+l),1.);}`
  })); atm.userData.noShadow = 1;
  group.add(globe, cl, atm);
  return { group, globe, update(t) { globe.rotation.y = t * .05; cl.rotation.y = t * .065; } };
}

/* =========================================================
   HERO
   ========================================================= */
export function createHero(canvas, modules) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(); scene.add(bgSphere('#7aa2ff', 1.75));
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(renderer), .04).texture; pm.dispose();
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 400); cam.position.set(0, 0, 11);
  const sun = new THREE.DirectionalLight(0xffffff, 1.8); sun.position.copy(sunDir).multiplyScalar(20); scene.add(sun, new THREE.AmbientLight(0x1a2244, .6));
  const world = new THREE.Group(); scene.add(world);
  const E = makeEarth(2.3); world.add(E.group);
  const moonT = loadTex('moon.jpg'); const moon = new THREE.Mesh(new THREE.SphereGeometry(.42, 64, 48), new THREE.MeshStandardMaterial({ map: moonT, bumpMap: moonT, bumpScale: 2, roughness: 1 })); world.add(moon);
  const ringG = new THREE.Group(); ringG.rotation.set(1.25, .2, -.25); world.add(ringG);
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(3.6, .006, 6, 320), new THREE.MeshBasicMaterial({ color: 0x5a7dff, transparent: true, opacity: .45 })); ringG.add(orbit);
  const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(4.3, .004, 6, 320), new THREE.MeshBasicMaterial({ color: 0x5a7dff, transparent: true, opacity: .2 })); ringG.add(orbit2);
  const sats = modules.map((m, i) => { const s = new THREE.Group(); const core = new THREE.Mesh(new THREE.SphereGeometry(.07, 20, 14), glow(m.c, 5)); const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(), color: C(m.c), transparent: true, opacity: .55, depthWrite: false })); halo.scale.setScalar(.42); s.add(core, halo); ringG.add(s); return { s, a: i / modules.length * Math.PI * 2 }; });
  const starsP = new Float32Array(4000 * 3), starsC = new Float32Array(4000 * 3); const sc = new THREE.Color();
  for (let i = 0; i < 4000; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(rnd(60, 160)); starsP.set([v.x, v.y, v.z], i * 3); sc.setHSL(rnd(.55, .65), rnd(0, .5), rnd(.6, 1)); starsC.set([sc.r, sc.g, sc.b], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(starsP, 3)); sg.setAttribute('color', new THREE.BufferAttribute(starsC, 3));
  const stars = new THREE.Group();
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .45, .5, 2.2); composer.addPass(bloom); composer.addPass(new OutputPass());
  let mx = 0, my = 0, visible = true, raf = 0, running = true; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  function fit() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); composer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); const wide = w / h > 1.15; world.position.set(wide ? 4.1 : 0, wide ? -.3 : .6, 0); world.scale.setScalar(wide ? .88 : .66); }
  const ro = new ResizeObserver(fit); ro.observe(canvas); fit();
  const io = new IntersectionObserver(e => visible = e[0].isIntersecting); io.observe(canvas);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; const clock = new THREE.Clock();
  (function loop() { raf = requestAnimationFrame(loop); if (!running || !visible || document.hidden) return; const t = reduce ? 8 : clock.getElapsedTime();
    E.update(t); const ma = t * .12 + 2; moon.position.set(Math.cos(ma) * 3.5, Math.sin(ma) * .9 + 1.2, -Math.abs(Math.sin(ma)) * 3.5 - .5); moon.rotation.y = -ma;
    sats.forEach(s => { const a = s.a + t * .09; s.s.position.set(Math.cos(a) * 3.6, Math.sin(a) * 3.6, 0); });
    stars.rotation.y = t * .004; world.rotation.y += (mx * .35 - world.rotation.y) * .04; world.rotation.x += (my * .18 - world.rotation.x) * .04; composer.render(); })();
  return { pause(v) { running = !v; }, dispose() { running = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); renderer.dispose(); } };
}
