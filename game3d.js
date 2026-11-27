import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const C = c => new THREE.Color(c);
const phys = (c, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .4, metalness: 0, clearcoat: .4, clearcoatRoughness: .2 }, o));
const gold = () => phys(0xf0b93a, { metalness: 1, roughness: .2, clearcoat: .6, emissive: 0x3a2400, emissiveIntensity: .35 });
const red = () => phys(0xd0101f, { roughness: .18, clearcoat: 1, clearcoatRoughness: .05 });
const navy = () => phys(0x0b2a80, { roughness: .2, clearcoat: 1 });
const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const rnd = (a, b) => a + Math.random() * (b - a);
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
let dotT; const dot = () => dotT || (dotT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })());

function base(canvas, { cam = [0, 3, 8], look = [0, .8, 0], fov = 34, exposure = .9 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(renderer), .04).texture; pm.dispose();
  const camera = new THREE.PerspectiveCamera(fov, 1, .1, 200); camera.position.set(...cam); camera.lookAt(...look);
  const sun = new THREE.DirectionalLight(0xffd9a0, 2.6); sun.position.set(-5, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 1, far: 40 }); sun.shadow.bias = -.0004;
  scene.add(sun, new THREE.HemisphereLight(0xbfe0ff, 0x8a5a2a, .5));
  const fit = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(fit); ro.observe(canvas); fit();
  let raf = 0; const clock = new THREE.Clock(); const ticks = [];
  const loop = () => { raf = requestAnimationFrame(loop); if (document.hidden) return; const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime; ticks.forEach(f => f(t, dt)); if (!loop.env) { loop.env = 1; scene.traverse(o => { if (o.material && o.material.isMeshStandardMaterial) o.material.envMapIntensity = .6; }); } renderer.render(scene, camera); };
  return { renderer, scene, camera, ticks, start() { loop(); }, dispose() { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); } };
}
function shadowFloor(scene, y = 0, op = .25) { const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: op })); f.rotation.x = -Math.PI / 2; f.position.y = y; f.receiveShadow = true; scene.add(f); }
const cast = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

/* ---------- reusable models ---------- */
function makeBus(bodyColor) {
  const b = new THREE.Group(); const body = phys(bodyColor, { roughness: .15, clearcoat: 1, clearcoatRoughness: .04 }); const G = gold();
  const lower = new THREE.Mesh(new RoundedBoxGeometry(2, .62, .78, 4, .1), body); lower.position.y = .5; b.add(lower);
  const upper = new THREE.Mesh(new RoundedBoxGeometry(1.96, .58, .77, 4, .16), body); upper.position.y = 1.1; b.add(upper);
  const band = new THREE.Mesh(new THREE.BoxGeometry(1.98, .07, .79), phys(0xf6e2b0)); band.position.y = .82; b.add(band);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.95, .025, .79), G); trim.position.y = .24; b.add(trim);
  const win = new THREE.MeshStandardMaterial({ color: 0x101a33, roughness: .05, metalness: .6, emissive: 0x2a1c08, emissiveIntensity: .7 });
  for (const y of [.58, 1.14]) for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const w = new THREE.Mesh(new RoundedBoxGeometry(.3, .26, .02, 2, .03), win); w.position.set(-.7 + k * .34, y, s * .392); b.add(w); }
  for (const y of [.58, 1.14]) { const f = new THREE.Mesh(new RoundedBoxGeometry(.02, .3, .62, 2, .03), win); f.position.set(1.005, y, 0); b.add(f); }
  for (const z of [-.26, .26]) { const hl = new THREE.Mesh(new THREE.CircleGeometry(.07, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2b0, emissiveIntensity: 2.5 })); hl.rotation.y = Math.PI / 2; hl.position.set(1.006, .32, z); b.add(hl); }
  const grill = new THREE.Mesh(new THREE.BoxGeometry(.02, .16, .3), G); grill.position.set(1.006, .34, 0); b.add(grill);
  const wheels = [];
  for (const [x, z] of [[-.62, -1], [.62, -1], [-.62, 1], [.62, 1]]) { const w = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .14, 24), phys(0x15161c, { roughness: .8, clearcoat: 0 })); t.rotation.x = Math.PI / 2; const h = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .15, 16), G); h.rotation.x = Math.PI / 2; w.add(t, h); w.position.set(x, .2, z * .36); b.add(w); wheels.push(w); }
  b.userData.wheels = wheels; return cast(b);
}
function makeTree(s = 1) { const t = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, .6, 8), phys(0x6b3f1d, { clearcoat: 0, roughness: .9 })); tr.position.y = .3; t.add(tr); const L = [0x1f8a30, 0x47b33c, 0x156b28]; [[0, .9, 0, .42], [.22, 1.1, .1, .32], [-.2, 1.05, -.08, .3], [0, 1.32, 0, .28]].forEach(([x, y, z, r], i) => { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), phys(L[i % 3], { roughness: .7, clearcoat: 0, sheen: .5, sheenColor: C(0xc8ff8a) })); c.position.set(x, y, z); t.add(c); }); t.scale.setScalar(s); return cast(t); }
function makeLamp() { const l = new THREE.Group(); const dk = phys(0x141a2e, { metalness: .5, roughness: .3 }); const p = new THREE.Mesh(new THREE.CylinderGeometry(.03, .05, 1.5, 10), dk); p.position.y = .75; const h = new THREE.Mesh(new THREE.CylinderGeometry(.09, .06, .2, 6), new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffb347, emissiveIntensity: 2.4 })); h.position.y = 1.58; const c = new THREE.Mesh(new THREE.ConeGeometry(.13, .13, 6), dk); c.position.y = 1.74; l.add(p, h, c); const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(), color: 0xffb340, transparent: true, opacity: .5, depthWrite: false })); g.scale.setScalar(.7); g.position.y = 1.58; l.add(g); return cast(l); }
function clockTex(rev = false) { return tex(512, 512, (x) => { x.fillStyle = '#6b3d0e'; x.fillRect(0, 0, 512, 512); const g = x.createRadialGradient(256, 256, 30, 256, 256, 240); g.addColorStop(0, '#fffdf0'); g.addColorStop(1, '#ffe3a0'); x.beginPath(); x.arc(256, 256, 236, 0, 7); x.fillStyle = g; x.fill(); x.lineWidth = 22; x.strokeStyle = '#e0a52a'; x.stroke(); x.lineWidth = 5; x.strokeStyle = '#141a3a'; x.beginPath(); x.arc(256, 256, 200, 0, 7); x.stroke(); x.fillStyle = '#141a3a'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; const r1 = i % 5 ? 210 : 196; x.lineWidth = i % 5 ? 3 : 7; x.beginPath(); x.moveTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1); x.lineTo(256 + Math.cos(a) * 224, 256 + Math.sin(a) * 224); x.stroke(); } ['60', '5', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'].forEach((r, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; x.font = 'bold 34px Georgia,serif'; x.fillText(r, 256 + Math.cos(a) * 160, 256 + Math.sin(a) * 160); }); }); }

/* =========================================================== */
export function createGame3D(canvas, kind) {
  if (kind === 'bus') {
    const B = base(canvas, { cam: [0, 3.1, 7.6], look: [0, .9, -.4], fov: 36 }); const { scene, ticks } = B; shadowFloor(scene);
    const road = new THREE.Mesh(new THREE.BoxGeometry(14, .06, 2.6), phys(0x2b303c, { roughness: .85, clearcoat: 0 })); road.position.y = .03; road.receiveShadow = true; scene.add(road);
    for (let i = 0; i < 20; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.4, .012, .07), phys(0xffffff)); d.position.set(-6.8 + i * .72, .07, 0); scene.add(d); }
    for (const z of [-1.22, 1.22]) { const y = new THREE.Mesh(new THREE.BoxGeometry(14, .012, .05), phys(0xffcc22, { emissive: 0x553300 })); y.position.set(0, .07, z); scene.add(y); }
    for (const z of [-1.75, 1.75]) { const pv = new THREE.Mesh(new THREE.BoxGeometry(14, .14, .9), phys(0xe6d3ad, { roughness: .9, clearcoat: 0 })); pv.position.set(0, .07, z); pv.receiveShadow = true; scene.add(pv); }
    const cols = [0xb5462e, 0xe9d3a6, 0x9c3a25, 0xf2e6cc, 0xc8573a, 0xe0c690, 0xa23d28];
    for (let i = 0; i < 9; i++) { const h = rnd(1.8, 2.5), w = 1.45; const house = new THREE.Group(); const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, 1.2, 2, .04), phys(cols[i % cols.length], { roughness: .7, clearcoat: .1 })); body.position.y = h / 2; house.add(body);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w + .06, .14, 1.26), phys(0x22345f, { metalness: .3, roughness: .4 })); roof.position.y = h + .07; house.add(roof);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const wn = new THREE.Mesh(new THREE.BoxGeometry(.32, .42, .03), new THREE.MeshStandardMaterial({ color: 0xffe3a0, emissive: 0xffa53a, emissiveIntensity: Math.random() < .6 ? 1.1 : .1 })); wn.position.set(-.33 + c * .66, h * .45 + r * .7, .61); house.add(wn); const fr = new THREE.Mesh(new THREE.BoxGeometry(.38, .05, .05), phys(0xffffff)); fr.position.set(-.33 + c * .66, h * .45 + r * .7 - .23, .62); house.add(fr); }
      const door = new THREE.Mesh(new THREE.BoxGeometry(.34, .6, .04), phys([0x0b2a80, 0xd0101f, 0x1f6b3a][i % 3])); door.position.set(0, .3, .61); house.add(door);
      house.position.set(-6.4 + i * 1.6, .14, -2.9); scene.add(cast(house)); }
    for (let i = 0; i < 6; i++) { const l = makeLamp(); l.position.set(-6 + i * 2.4, .14, -1.55); scene.add(l); }
    for (let i = 0; i < 5; i++) { const t = makeTree(rnd(.8, 1.05)); t.position.set(-5.2 + i * 2.6, .14, 1.9); scene.add(t); }
    const bb = new THREE.Group(); const st = phys(0xe0a85a, { roughness: .6 }); const sh = new THREE.Mesh(new THREE.BoxGeometry(.7, 4, .7), st); sh.position.y = 2; const ck = new THREE.Mesh(new THREE.BoxGeometry(.9, .9, .9), st); ck.position.y = 4.4; const face = new THREE.Mesh(new THREE.CircleGeometry(.36, 40), new THREE.MeshStandardMaterial({ map: clockTex(), emissive: 0xffd27a, emissiveIntensity: .4 })); face.position.set(0, 4.4, .46); const sp = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.4, 4), phys(0x22345f, { metalness: .3 })); sp.position.y = 5.55; sp.rotation.y = Math.PI / 4; const tp = new THREE.Mesh(new THREE.ConeGeometry(.06, .5, 8), gold()); tp.position.y = 6.45; bb.add(sh, ck, face, sp, tp); 
    const arch = new THREE.Group(); for (const z of [-1.35, 1.35]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 2.4, 12), gold()); p.position.set(0, 1.2, z); arch.add(p); }
    const chk = tex(256, 32, (x) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#10264A' : '#ffffff'; x.fillRect(i * 16, j * 16, 16, 16); } });
    const banner = new THREE.Mesh(new THREE.BoxGeometry(.06, .38, 2.7), [new THREE.MeshStandardMaterial({ map: chk }), new THREE.MeshStandardMaterial({ map: chk }), phys(0xffffff), phys(0xffffff), new THREE.MeshStandardMaterial({ map: chk }), new THREE.MeshStandardMaterial({ map: chk })]); banner.position.y = 2.25; arch.add(banner);
    const line = new THREE.Mesh(new THREE.PlaneGeometry(.35, 2.5), new THREE.MeshStandardMaterial({ map: tex(32, 256, (x) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 16; j++) { x.fillStyle = (i + j) % 2 ? '#10264A' : '#fff'; x.fillRect(i * 16, j * 16, 16, 16); } }) })); line.rotation.x = -Math.PI / 2; line.position.y = .065; arch.add(line);
    arch.position.x = 5.2; scene.add(cast(arch));
    const me = makeBus(0xd0101f), cpu = makeBus(0x1f4fbf); me.position.set(-5.2, .06, .58); cpu.position.set(-5.2, .06, -.58); me.scale.setScalar(.82); cpu.scale.setScalar(.82); scene.add(me, cpu);
    const tgt = { me: 0, cpu: 0 }, cur = { me: 0, cpu: 0 };
    ticks.push((t, dt) => { for (const k of ['me', 'cpu']) { const d = tgt[k] - cur[k]; cur[k] += d * Math.min(1, dt * 3); const bus = k === 'me' ? me : cpu; bus.position.x = -5.2 + cur[k] / 100 * 10.3; bus.position.y = .06 + Math.abs(Math.sin(t * 14)) * .01 * Math.min(1, Math.abs(d)); bus.userData.wheels.forEach(w => w.rotation.z -= d * dt * .9); } });
    B.start(); return { set(s) { Object.assign(tgt, s); }, dispose: B.dispose };
  }
  if (kind === 'bigben') {
    const B = base(canvas, { cam: [2.2, 4.4, 8.4], look: [0, 4.4, 0], fov: 38 }); const { scene, ticks } = B;
    const st = phys(0xe0a85a, { roughness: .55 }), stH = phys(0xf2c07a, { roughness: .5 }), G = gold();
    const tw = new THREE.Group();
    const sh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4, 2.2), st); sh.position.y = 1.5; tw.add(sh);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(.28, 6, .28), stH); c.position.set(x * 1.15, 3, z * 1.15); tw.add(c); }
    const ck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.6), stH); ck.position.y = 4.2; tw.add(ck);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.3, .06), G); frame.position.set(0, 4.2, 1.32); tw.add(frame);
    const face = new THREE.Mesh(new THREE.CircleGeometry(1.05, 64), new THREE.MeshStandardMaterial({ map: clockTex(), emissive: 0xffd27a, emissiveIntensity: .45, emissiveMap: clockTex() })); face.position.set(0, 4.2, 1.36); tw.add(face);
    const handM = phys(0x141a3a, { metalness: .5, roughness: .3 });
    const hand = new THREE.Group(); hand.position.set(0, 4.2, 1.39); const hg = new THREE.Mesh(new THREE.BoxGeometry(.06, .95, .03), phys(0xd0101f, { clearcoat: 1 })); hg.position.y = .42; hand.add(hg); tw.add(hand);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .06, 20), G); hub.rotation.x = Math.PI / 2; hub.position.set(0, 4.2, 1.41); tw.add(hub);
    const bel = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1, 2.3), st); bel.position.y = 6; tw.add(bel);
    for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(new THREE.BoxGeometry(.4, .7, .05), handM); a.position.set(-.7 + i * .7, 6, 1.16); tw.add(a); }
    const sp = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3, 4), phys(0x22345f, { metalness: .3, roughness: .35, clearcoat: .8 })); sp.position.y = 8; sp.rotation.y = Math.PI / 4; tw.add(sp);
    const bell = new THREE.Mesh(new THREE.LatheGeometry([[0, .5], [.2, .48], [.3, .3], [.42, 0], [.45, -.05]].map(([r, y]) => new THREE.Vector2(r, y)), 32), G); bell.position.set(0, 5.95, 0); tw.add(bell);
    for (const [x, z] of [[-1, 1], [1, 1]]) { const p = new THREE.Mesh(new THREE.ConeGeometry(.15, .9, 6), G); p.position.set(x * 1.15, 6.6, z * 1.15); tw.add(p); }
    scene.add(cast(tw));
    const sparks = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 300 }, (_, i) => i % 3 === 1 ? rnd(2, 7) : rnd(-3.5, 3.5)), 3)), new THREE.PointsMaterial({ map: dot(), color: 0xf0a820, size: .12, transparent: true, depthWrite: false })); scene.add(sparks);
    let left = 60, shown = 60;
    ticks.push((t, dt) => { shown += (left - shown) * Math.min(1, dt * 6); hand.rotation.z = -(60 - shown) / 60 * Math.PI * 2; sparks.rotation.y = t * .1; bell.rotation.z = left < 10 ? Math.sin(t * 9) * .25 : 0; });
    B.start(); return { set(s) { if (s.left != null) left = s.left; }, dispose: B.dispose };
  }
  if (kind === 'space') {
    const B = base(canvas, { cam: [0, 1.8, 11], look: [0, 0, 0], fov: 40, exposure: 1 }); const { scene, ticks } = B;
    scene.add(new THREE.AmbientLight(0x6a80c0, .6));
    const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 2400 }, () => rnd(-30, 30)).map((v, i) => i % 3 === 2 ? -Math.abs(v) - 5 : v), 3)), new THREE.PointsMaterial({ map: dot(), color: 0xffffff, size: .25, transparent: true, depthWrite: false })); scene.add(stars);
    const PL = [['Mercury', 0xa9a39b, 0x7a746c, .28], ['Venus', 0xf0c070, 0xc8903a, .4], ['Earth', 0x2a7ff0, 0x3fa34d, .42], ['Mars', 0xe0582a, 0x9a3a1a, .34], ['Jupiter', 0xe9c39a, 0xb06a3a, .72], ['Saturn', 0xf2d8a0, 0xc9a060, .6], ['Uranus', 0x8fe6f0, 0x5ac0d0, .48], ['Neptune', 0x3a6cff, 0x1f3fb0, .46]];
    const planets = PL.map(([n, a, b, r], i) => {
      const t = tex(256, 128, (x) => { x.fillStyle = '#' + a.toString(16).padStart(6, '0'); x.fillRect(0, 0, 256, 128); for (let k = 0; k < 18; k++) { x.fillStyle = `rgba(${(b >> 16) & 255},${(b >> 8) & 255},${b & 255},${rnd(.2, .7)})`; x.fillRect(0, rnd(0, 128), 256, rnd(2, 12)); } if (n === 'Earth') { x.fillStyle = '#3fa34d'; for (let k = 0; k < 9; k++) { x.beginPath(); x.ellipse(rnd(0, 256), rnd(20, 108), rnd(10, 30), rnd(6, 18), rnd(0, 3), 0, 7); x.fill(); } x.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 8; k++) x.fillRect(rnd(0, 256), rnd(0, 128), rnd(20, 50), 4); } });
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshStandardMaterial({ map: t, roughness: .7 }));
      const x = -6.3 + i * 1.8, y = Math.sin(i * .9) * .7; m.position.set(x, y, 0);
      if (n === 'Saturn') { const ring = new THREE.Mesh(new THREE.RingGeometry(r * 1.3, r * 2, 64), new THREE.MeshStandardMaterial({ color: 0xf6dca0, side: THREE.DoubleSide, transparent: true, opacity: .85 })); ring.rotation.x = 1.25; m.add(ring); }
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(), color: a, transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(r * 3.4); m.add(halo);
      scene.add(m); return m;
    });
    const sunL = new THREE.PointLight(0xffd27a, 60, 40); sunL.position.set(-10, 2, 4); scene.add(sunL);
    const pathPts = [new THREE.Vector3(-8, -1.6, 0), ...planets.map(p => p.position.clone().add(new THREE.Vector3(0, .9, 0)))];
    const path = new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3(pathPts).getPoints(200)), new THREE.LineDashedMaterial({ color: 0xf0c050, dashSize: .15, gapSize: .12, transparent: true, opacity: .7 })); path.computeLineDistances(); scene.add(path);
    const rk = new THREE.Group();
    const body = new THREE.Mesh(new THREE.LatheGeometry([[0, -.55], [.2, -.5], [.24, -.2], [.24, .2], [.18, .45], [.08, .62], [0, .7]].map(([r, y]) => new THREE.Vector2(r, y)), 40), phys(0xffffff, { clearcoat: 1, roughness: .15 }));
    const nose = new THREE.Mesh(new THREE.ConeGeometry(.185, .3, 40), red()); nose.position.y = .56;
    const win = new THREE.Mesh(new THREE.TorusGeometry(.08, .025, 12, 32), gold()); win.position.set(0, .15, .22); const glass = new THREE.Mesh(new THREE.CircleGeometry(.07, 24), phys(0x3a8cff, { emissive: 0x1a4ab0, emissiveIntensity: .8 })); glass.position.set(0, .15, .235);
    rk.add(body, nose, win, glass);
    for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(.03, .28, .22), red()); const a = i / 3 * Math.PI * 2; f.position.set(Math.sin(a) * .25, -.42, Math.cos(a) * .25); f.rotation.y = a; rk.add(f); }
    const flame = new THREE.Mesh(new THREE.ConeGeometry(.14, .5, 20), new THREE.MeshBasicMaterial({ color: 0xffa020, transparent: true, opacity: .9, toneMapped: false })); flame.rotation.x = Math.PI; flame.position.y = -.8; rk.add(flame);
    const fg = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(), color: 0xff8a20, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); fg.scale.setScalar(.9); fg.position.y = -.8; rk.add(fg);
    rk.rotation.z = -Math.PI / 2.4; rk.scale.setScalar(.85); scene.add(rk);
    let at = 0; const pos = new THREE.Vector3().copy(pathPts[0]);
    ticks.push((t, dt) => { const target = pathPts[at]; const d = target.clone().sub(pos); pos.addScaledVector(d, Math.min(1, dt * 2)); rk.position.copy(pos).add(new THREE.Vector3(0, Math.sin(t * 2) * .08, .6)); if (d.length() > .05) rk.rotation.z = -Math.atan2(d.x, d.y); else rk.rotation.z += (-Math.PI / 2.4 - rk.rotation.z) * .05; flame.scale.y = .8 + Math.sin(t * 30) * .2 + Math.min(1.2, d.length()); planets.forEach((p, i) => { p.rotation.y = t * (.3 + i * .05); p.scale.setScalar(i === at - 1 ? 1.15 + Math.sin(t * 4) * .03 : 1); }); stars.rotation.z = t * .005; });
    B.start(); return { set(s) { if (s.at != null) at = Math.min(8, s.at); }, dispose: B.dispose };
  }
  if (kind === 'lab') {
    const B = base(canvas, { cam: [0, 2.3, 5.4], look: [0, .65, 0], fov: 38 }); const { scene, ticks } = B;
    const table = new THREE.Mesh(new RoundedBoxGeometry(9, .2, 3, 3, .05), phys(0x8a5226, { roughness: .45, clearcoat: .7 })); table.position.y = -.1; scene.add(cast(table));
    const cols = [0xd0101f, 0x1f5fe0, 0xf0b020, 0x1f9d4a, 0x7a3cff, 0xff6a1f];
    const prof = [[0, 0], [.42, 0], [.46, .05], [.44, .2], [.16, .85], [.13, .95], [.13, 1.25], [.16, 1.28], [.16, 1.3]].map(([r, y]) => new THREE.Vector2(r, y));
    const glassM = phys(0xffffff, { transmission: 1, roughness: .03, thickness: .08, ior: 1.45, clearcoat: 1, transparent: true });
    const flasks = cols.map((c, i) => {
      const g = new THREE.Group(); g.position.set(-3.3 + i * 1.32, .01, 0);
      const fl = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), glassM); g.add(fl);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.155, .02, 8, 32), gold()); rim.rotation.x = Math.PI / 2; rim.position.y = 1.3; g.add(rim);
      const liq = new THREE.Mesh(new THREE.LatheGeometry([[0, .02], [.4, .02], [.42, .06], [.4, .2], [.2, .7], [0, .7]].map(([r, y]) => new THREE.Vector2(r, y)), 40), phys(c, { roughness: .12, emissive: c, emissiveIntensity: .35, clearcoat: 1 }));
      liq.scale.y = .01; g.add(liq);
      const bub = new THREE.Group(); for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(rnd(.02, .045), 10, 8), phys(0xffffff, { transmission: .8, roughness: 0, transparent: true, opacity: .8 })); b.userData = { o: Math.random(), x: rnd(-.12, .12), z: rnd(-.12, .12) }; bub.add(b); } bub.visible = false; g.add(bub);
      scene.add(cast(g)); return { liq, bub, level: 0, target: 0 };
    });
    const rack = new THREE.Group(); const rb = new THREE.Mesh(new RoundedBoxGeometry(1.2, .1, .4, 2, .03), phys(0xc89a5a)); rb.position.y = .05; rack.add(rb); [0xd0101f, 0xf0b020, 0x1f5fe0, 0x1f9d4a].forEach((c, i) => { const tb = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .7, 20), glassM); tb.position.set(-.42 + i * .28, .45, 0); const lq = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .4, 20), phys(c, { emissive: c, emissiveIntensity: .3 })); lq.position.set(-.42 + i * .28, .3, 0); rack.add(tb, lq); }); rack.position.set(3.6, 0, -1.1); rack.scale.setScalar(.9); scene.add(cast(rack));
    let fill = 0;
    ticks.push((t, dt) => flasks.forEach((f, i) => { f.target = i < fill ? 1 : 0; f.level += (f.target - f.level) * Math.min(1, dt * 3); f.liq.scale.y = Math.max(.01, f.level); f.bub.visible = f.level > .5; if (f.bub.visible) f.bub.children.forEach(b => { const p = (t * .5 + b.userData.o) % 1; b.position.set(b.userData.x * (1 - p * .6), .1 + p * .65 * f.level + p * .3, b.userData.z); }); }));
    B.start(); return { set(s) { if (s.fill != null) fill = s.fill; }, dispose: B.dispose };
  }
  if (kind === 'quest') {
    const B = base(canvas, { cam: [0, 2.6, 7], look: [0, 1.4, 0], fov: 36 }); const { scene, ticks } = B; shadowFloor(scene, 0, .2);
    const bk = new THREE.Group(); for (const s of [-1, 1]) { const c = new THREE.Mesh(new RoundedBoxGeometry(2.1, .08, 1.7, 2, .03), navy()); c.position.set(s * 1.05, .04, 0); c.rotation.z = -s * .06; const p = new THREE.Mesh(new THREE.BoxGeometry(1.95, .16, 1.55), phys(0xf6e8c8, { roughness: .9, clearcoat: 0 })); p.position.set(s * 1, .15, 0); p.rotation.z = -s * .06; bk.add(c, p); } scene.add(cast(bk));
    const letter = (ch, bg, fg) => tex(256, 352, (x) => { x.fillStyle = bg; x.fillRect(0, 0, 256, 352); x.strokeStyle = '#e8b030'; x.lineWidth = 14; x.strokeRect(14, 14, 228, 324); x.lineWidth = 3; x.strokeRect(30, 30, 196, 292); x.fillStyle = fg; x.font = 'bold 190px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 128, 186); });
    const cards = [['A', '#0b2a80', '#f0c050'], ['Z', '#c8101e', '#f6d27a'], ['?', '#fbf1dc', '#c98a12']].map(([ch, bg, fg], i) => {
      const t = letter(ch, bg, fg); const m = new THREE.Mesh(new RoundedBoxGeometry(1.1, 1.5, .06, 3, .05), [phys(0xf0b93a, { metalness: 1, roughness: .25 }), phys(0xf0b93a, { metalness: 1, roughness: .25 }), phys(0xf0b93a, { metalness: 1 }), phys(0xf0b93a, { metalness: 1 }), new THREE.MeshPhysicalMaterial({ map: t, roughness: .3, clearcoat: 1 }), phys(0xf0b93a, { metalness: 1, roughness: .3 })]);
      m.position.set(-1.35 + i * 1.35, 1.7, 0); m.rotation.z = (1 - i) * .15; scene.add(cast(m)); return m; });
    const starShape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .13 : .3, a = i / 10 * Math.PI * 2 + Math.PI / 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? starShape.lineTo(x, y) : starShape.moveTo(x, y); }
    const sg = new THREE.ExtrudeGeometry(starShape, { depth: .08, bevelEnabled: true, bevelThickness: .03, bevelSize: .02, bevelSegments: 3 }); sg.center();
    const stars = [0, 1, 2].map(i => { const m = new THREE.Mesh(sg, phys(0x9aa3b8, { metalness: .6, roughness: .3, transparent: true, opacity: .5 })); m.position.set(-.9 + i * .9, 3.05 + (i === 1 ? .2 : 0), 0); scene.add(m); return m; });
    let lit = 0, active = 0;
    ticks.push((t) => { cards.forEach((c, i) => { c.position.y = 1.7 + Math.sin(t * 1.4 + i) * .08 + (i === active ? .15 : 0); c.rotation.y = Math.sin(t * .8 + i) * .25; c.scale.setScalar(i === active ? 1.08 : 1); }); stars.forEach((s, i) => { const on = i < lit; s.material.color.set(on ? 0xf0b93a : 0x9aa3b8); s.material.opacity = on ? 1 : .5; s.material.emissive = C(on ? 0x6a4200 : 0x000000); s.rotation.y = on ? t * 1.5 : 0; }); });
    B.start(); return { set(s) { if (s.stars != null) lit = s.stars; if (s.level != null) active = s.level; }, dispose: B.dispose };
  }
}

export { base, makeBus, makeTree, makeLamp, phys, gold, red, navy, tex, dot, shadowFloor, cast, ease };
