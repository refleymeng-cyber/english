import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* Rich, saturated "golden hour" palette inspired by the hero illustration */
const C = c => new THREE.Color(c);
const P = {
  navy: 0x0b2a80, navyDeep: 0x081847, gold: 0xf0b93a, goldDeep: 0xc98a12, cream: 0xf4e3bd, page: 0xf8ecd2,
  stone: 0xe0a85a, stoneHi: 0xf2c07a, stoneDark: 0xa86a2a, slate: 0x22345f, red: 0xd0101f, redDeep: 0x9c0b17,
  water: 0x1769d6, grass: 0x2f9e3a, leafA: 0x1f8a30, leafB: 0x47b33c, leafC: 0x156b28, road: 0x2a2f3c, sky: 0x58b4ff, white: 0xffffff
};
const phys = (c, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .5, metalness: 0, clearcoat: .25, clearcoatRoughness: .35 }, o));
const goldM = () => phys(P.gold, { metalness: 1, roughness: .22, clearcoat: .6, emissive: 0x3a2400, emissiveIntensity: .4 });
const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const rnd = (a, b) => a + Math.random() * (b - a);

export const INFO = {
  bigben: { t: 'Big Ben', s: 'Westminster · 1859', d: 'Big Ben is the nickname of the Great Bell inside the Elizabeth Tower. The tower is 96 metres tall and its four clock faces are each 7 metres across.', w: ['tower', 'bell', 'clock face'] },
  parliament: { t: 'Houses of Parliament', s: 'Palace of Westminster', d: 'The UK Parliament meets here. The building has more than 1,100 rooms and stands on the bank of the River Thames.', w: ['parliament', 'palace', 'government'] },
  bridge: { t: 'Tower Bridge', s: 'Opened 1894', d: 'Tower Bridge is a bascule bridge: its road lifts in the middle so tall ships can pass. Visitors can walk across the glass floor of the high walkways.', w: ['bridge', 'lift', 'walkway'] },
  eye: { t: 'The London Eye', s: 'South Bank · 2000', d: 'The London Eye is 135 metres tall and has 32 glass capsules. One full turn takes about 30 minutes, so passengers can enjoy the view.', w: ['wheel', 'capsule', 'view'] },
  bus: { t: 'Double-decker bus', s: 'A London icon', d: 'London’s red double-decker buses have two floors, or “decks”. Many people sit upstairs at the front for the best view of the city.', w: ['upstairs', 'route', 'passenger'] },
  phone: { t: 'Red telephone box', s: 'Designed in 1924', d: 'The red telephone box was designed by Sir Giles Gilbert Scott. Today some boxes are used as tiny libraries or contain defibrillators.', w: ['telephone', 'box', 'design'] },
  thames: { t: 'The River Thames', s: '346 km long', d: 'The Thames flows through the centre of London to the North Sea. More than 30 bridges cross it in the city.', w: ['river', 'bank', 'flow'] },
  lamp: { t: 'Victorian street lamp', s: 'Lighting the streets', d: 'Many old London streets still have elegant Victorian lamps. Some of them are still lit by gas!', w: ['lamp', 'street', 'light'] },
  tree: { t: 'London’s parks', s: 'A green city', d: 'Almost half of London is green space. Hyde Park and Regent’s Park are among the eight Royal Parks.', w: ['park', 'green', 'nature'] },
  globe: { t: 'English around the world', s: 'A global language', d: 'About 1.5 billion people speak English as a first or second language. It is the main language of science, aviation and the internet.', w: ['global', 'language', 'communicate'] },
  book: { t: 'ACTION 10', s: 'Your coursebook', d: 'Nine modules take you from DNA and natural disasters to robots and space. Click “Start Learning” to explore them.', w: ['module', 'explore', 'discover'] }
};
const tag = (o, k) => { o.traverse(m => { m.userData.pick = k; }); return o; };

/* ---------- canvas textures ---------- */
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const clockTex = () => canvasTex(256, 256, (x) => {
  x.fillStyle = '#7a4a12'; x.fillRect(0, 0, 256, 256);
  const g = x.createRadialGradient(128, 128, 20, 128, 128, 120); g.addColorStop(0, '#fffbe8'); g.addColorStop(1, '#ffe7a8');
  x.beginPath(); x.arc(128, 128, 116, 0, 7); x.fillStyle = g; x.fill(); x.lineWidth = 12; x.strokeStyle = '#d9a12a'; x.stroke();
  x.lineWidth = 3; x.strokeStyle = '#1a1f3a'; x.beginPath(); x.arc(128, 128, 98, 0, 7); x.stroke();
  x.fillStyle = '#1a1f3a'; x.textAlign = 'center'; x.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((r, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; x.save(); x.translate(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80); x.rotate(a + Math.PI / 2); x.font = 'bold 19px Georgia,serif'; x.fillText(r, 0, 0); x.restore(); });
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; x.fillRect(128 + Math.cos(a) * 104 - 1, 128 + Math.sin(a) * 104 - 1, 2, 2); }
});
const windowsTex = (cols, rows) => canvasTex(256, 256, (x, w, h) => {
  x.fillStyle = '#e0a85a'; x.fillRect(0, 0, w, h);
  const cw = w / cols, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const X = c * cw + cw * .28, Y = r * rh + rh * .18, W = cw * .44, H = rh * .64;
    x.fillStyle = '#a86a2a'; x.fillRect(X - 3, Y - 3, W + 6, H + 6);
    const lit = Math.random() < .7; x.fillStyle = lit ? '#ffcf6a' : '#2a3a66'; x.beginPath(); x.moveTo(X, Y + H); x.lineTo(X, Y + W / 2); x.arc(X + W / 2, Y + W / 2, W / 2, Math.PI, 0); x.lineTo(X + W, Y + H); x.fill();
  }
  x.fillStyle = 'rgba(120,70,20,.35)'; for (let c = 0; c <= cols; c++) x.fillRect(c * cw - 2, 0, 4, h);
});
const emissiveWin = (cols, rows) => canvasTex(256, 256, (x, w, h) => {
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const cw = w / cols, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (Math.random() < .3) continue; const X = c * cw + cw * .28, Y = r * rh + rh * .18, W = cw * .44, H = rh * .64; x.fillStyle = '#ffb347'; x.fillRect(X, Y + W / 2, W, H - W / 2); }
});
const paperTex = () => canvasTex(512, 512, (x) => { x.fillStyle = '#f8ecd2'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(150,110,60,${Math.random() * .05})`; x.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); } });
const pageEdgeTex = () => canvasTex(64, 256, (x) => { x.fillStyle = '#f3e2bf'; x.fillRect(0, 0, 64, 256); for (let y = 0; y < 256; y += 3) { x.fillStyle = `rgba(160,120,60,${.15 + Math.random() * .2})`; x.fillRect(0, y, 64, 1); } });
const waterTex = () => { const t = canvasTex(512, 128, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#0e57c2'); g.addColorStop(.5, '#1e7be6'); g.addColorStop(1, '#0e57c2'); x.fillStyle = g; x.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 160; i++) { const y = Math.random() * 128, s = Math.random() * 512, gold = Math.random() < .35; x.strokeStyle = gold ? `rgba(255,205,110,${.4 + Math.random() * .5})` : `rgba(255,255,255,${.15 + Math.random() * .35})`; x.lineWidth = gold ? 2 : 1.3; x.beginPath(); x.moveTo(s, y); x.lineTo(s + 8 + Math.random() * 26, y); x.stroke(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 1); return t; };
const flagTex = () => canvasTex(120, 60, (x) => { x.fillStyle = '#012169'; x.fillRect(0, 0, 120, 60); x.strokeStyle = '#fff'; x.lineWidth = 12; x.beginPath(); x.moveTo(0, 0); x.lineTo(120, 60); x.moveTo(120, 0); x.lineTo(0, 60); x.stroke(); x.strokeStyle = '#C8102E'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#fff'; x.fillRect(50, 0, 20, 60); x.fillRect(0, 20, 120, 20); x.fillStyle = '#C8102E'; x.fillRect(54, 0, 12, 60); x.fillRect(0, 24, 120, 12); });
const signTex = () => canvasTex(128, 24, (x) => { x.fillStyle = '#1a1a1a'; x.fillRect(0, 0, 128, 24); x.fillStyle = '#fff'; x.font = 'bold 15px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TELEPHONE', 64, 13); });
let dotT; const dot = () => dotT || (dotT = canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }, false));
const glowSprite = (color, s, o = .9) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(), color, transparent: true, opacity: o * .45, depthWrite: false, toneMapped: false })); sp.scale.setScalar(s); sp.userData.noPick = 1; return sp; };

export function createLondon(canvas, { onPick, reduce = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .78;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(renderer), .04).texture; pm.dispose();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  const HOME = new THREE.Vector3(1.1, 5.4, 9), TARGET = new THREE.Vector3(0, 1.25, 0); camera.position.copy(HOME);
  /* golden-hour lighting: warm low sun + cool sky fill + warm bounce */
  const sun = new THREE.DirectionalLight(0xffc77a, 3.2); sun.position.set(-6, 7, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 30 }); sun.shadow.bias = -.0003; sun.shadow.radius = 5;
  const sky = new THREE.HemisphereLight(0x9fd0ff, 0xd08840, .45);
  const rim = new THREE.DirectionalLight(0x7fb8ff, 1.4); rim.position.set(6, 4, -6);
  const bounce = new THREE.PointLight(0xffa640, 6, 8); bounce.position.set(0, 1.2, 1.2);
  scene.add(sun, sky, rim, bounce);

  const world = new THREE.Group(); scene.add(world);
  const deepen = () => world.traverse(o => { if (o.material && o.material.isMeshStandardMaterial) o.material.envMapIntensity = .45; });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .22, color: 0x3a1f05 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.02; floor.receiveShadow = true; world.add(floor);

  /* ---------------- BOOK ---------------- */
  const PW = 2.4, PD = 3.15, PT = .26;
  const coverM = phys(P.navy, { roughness: .45, clearcoat: .8, clearcoatRoughness: .25, sheen: .8, sheenColor: C(0x4f7cff) });
  const pageM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: paperTex(), roughness: .85 });
  const edgeT = pageEdgeTex(); const edgeM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: edgeT, roughness: .9 });
  const GM = goldM();
  function half(side) {
    const g = new THREE.Group();
    const cover = new THREE.Mesh(new RoundedBoxGeometry(PW + .16, .07, PD + .18, 3, .03), coverM); cover.position.set(side * (PW / 2 + .04), .035, 0);
    const block = new THREE.Mesh(new THREE.BoxGeometry(PW - .02, PT, PD - .03), [edgeM, edgeM, pageM, pageM, edgeM, edgeM]); block.position.set(side * PW / 2, .07 + PT / 2, 0);
    const pg = new THREE.PlaneGeometry(PW, PD, 48, 2); pg.rotateX(-Math.PI / 2); const p = pg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i) + PW / 2) / PW; p.setY(i, -.08 * Math.pow(1 - x, 5) + .02 * Math.sin(x * Math.PI)); }
    pg.computeVertexNormals(); const top = new THREE.Mesh(pg, pageM); top.position.set(side * PW / 2, .07 + PT + .001, 0); if (side < 0) top.rotation.y = Math.PI;
    for (const z of [1, -1]) { const tr = new THREE.Mesh(new THREE.BoxGeometry(PW + .16, .02, .04), GM); tr.position.set(side * (PW / 2 + .04), .075, z * (PD / 2 + .08)); g.add(tr); }
    const tr3 = new THREE.Mesh(new THREE.BoxGeometry(.04, .02, PD + .18), GM); tr3.position.set(side * (PW + .11), .075, 0); g.add(tr3);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(PW + .02, .012, .02), GM); inner.position.set(side * (PW / 2), .072, PD / 2 + .045); g.add(inner);
    g.add(cover, block, top); [cover, block, top].forEach(m => { m.receiveShadow = true; m.castShadow = true; });
    return g;
  }
  const bookL = half(-1), bookR = half(1);
  const HG = .07 + PT; const hinge = new THREE.Group(); hinge.position.y = HG; bookL.position.y = -HG; hinge.add(bookL);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, PD + .18, 32, 1, false, Math.PI / 2, Math.PI), coverM); spine.rotation.x = Math.PI / 2; spine.position.y = .06;
  const ribbon = new THREE.Mesh((() => { const pts = [new THREE.Vector3(0, .34, -.2), new THREE.Vector3(.02, .2, PD / 2 + .05), new THREE.Vector3(.05, -.1, PD / 2 + .3), new THREE.Vector3(.12, -.35, PD / 2 + .42)]; return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .045, 2, false); })(), phys(P.red, { side: THREE.DoubleSide, sheen: 1, sheenColor: C(0xff6070), roughness: .4 }));
  ribbon.scale.set(1, 1, 1); ribbon.geometry.scale(2.2, 1, 1);
  const book = new THREE.Group(); book.add(hinge, bookR, spine, ribbon); tag(book, 'book'); world.add(book);
  const curlG = new THREE.PlaneGeometry(.55, PD * .97, 14, 1); curlG.rotateX(-Math.PI / 2); curlG.translate(PW - .275, 0, 0); const curlBase = curlG.attributes.position.array.slice();
  const curl = new THREE.Mesh(curlG, new THREE.MeshStandardMaterial({ color: 0xfbf0d8, roughness: .85, side: THREE.DoubleSide })); curl.position.y = .07 + PT + .004; curl.castShadow = true; tag(curl, 'book'); world.add(curl); curl.visible = false;

  /* ---------------- LONDON ---------------- */
  const Y = .07 + PT + .028;
  const city = new THREE.Group(); city.position.y = Y; world.add(city);
  const items = []; const pop = (o, delay) => { items.push({ o, delay }); o.scale.setScalar(.001); city.add(o); return o; };
  const stoneM = phys(P.stone, { roughness: .62, clearcoat: .1 }), stoneHi = phys(P.stoneHi, { roughness: .55, clearcoat: .1 }), stoneD = phys(P.stoneDark, { roughness: .7, clearcoat: 0 });
  const slateM = phys(P.slate, { roughness: .35, metalness: .3, clearcoat: .6 }), darkM = phys(0x141a2e, { roughness: .35, metalness: .4 });
  const redM = phys(P.red, { roughness: .22, clearcoat: 1, clearcoatRoughness: .08 }), whiteM = phys(P.white, { roughness: .25, clearcoat: .6 }), blueM = phys(0x2d6fe0, { roughness: .3, clearcoat: .7 });
  const leaf = [phys(P.leafA, { roughness: .75, clearcoat: 0, sheen: .5, sheenColor: C(0xb6ff7a) }), phys(P.leafB, { roughness: .75, clearcoat: 0, sheen: .5, sheenColor: C(0xd8ff9a) }), phys(P.leafC, { roughness: .8, clearcoat: 0 })];
  const trunkM = phys(0x6b3f1d, { roughness: .9, clearcoat: 0 });
  const winM = (cols, rows) => new THREE.MeshStandardMaterial({ map: windowsTex(cols, rows), emissiveMap: emissiveWin(cols, rows), emissive: 0xffa53a, emissiveIntensity: 1.3, roughness: .6 });

  /* Thames */
  const riverZ = x => -.05 + .16 * Math.sin(x * 1.3 + .4);
  const RW = .56, RN = 140, rp = [], ruv = [], ridx = [];
  for (let i = 0; i <= RN; i++) { const x = -PW * .96 + i / RN * PW * 1.92, z = riverZ(x); rp.push(x, .005, z - RW / 2, x, .005, z + RW / 2); ruv.push(i / RN, 0, i / RN, 1); if (i < RN) { const a = i * 2; ridx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(ruv, 2)); rg.setIndex(ridx); rg.computeVertexNormals();
  const wt = waterTex(); const river = new THREE.Mesh(rg, phys(0xffffff, { map: wt, roughness: .05, clearcoat: 1, clearcoatRoughness: .02, metalness: .15, emissive: 0x0a2a6a, emissiveIntensity: .25 })); river.receiveShadow = true; tag(river, 'thames'); city.add(river);
  for (const s of [-1, 1]) {
    const pts = []; for (let i = 0; i <= 70; i++) { const x = -PW * .96 + i / 70 * PW * 1.92; pts.push(new THREE.Vector3(x, .03, riverZ(x) + s * (RW / 2 + .03))); }
    const cv = new THREE.CatmullRomCurve3(pts); const bank = new THREE.Mesh(new THREE.TubeGeometry(cv, 140, .035, 8), stoneHi); bank.castShadow = true; tag(bank, 'thames'); city.add(bank);
    for (let i = 0; i < 46; i++) { const p = cv.getPointAt(i / 45); const rail = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .07, 6), darkM); rail.position.set(p.x, .085, p.z + s * .012); city.add(rail); }
    const railT = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p.x, .12, p.z + s * .012))), 140, .006, 4), darkM); city.add(railT);
  }
  /* pavements, parks and flower beds */
  const pave = phys(0xe8d6b0, { roughness: .9, clearcoat: 0 });
  for (const [x, z, w, d] of [[-1.15, -.95, 2.2, .75], [1.25, -.95, 1.9, .7]]) { const p = new THREE.Mesh(new RoundedBoxGeometry(w, .02, d, 2, .01), pave); p.position.set(x, .01, z); p.receiveShadow = true; city.add(p); }
  const grassM = phys(P.grass, { roughness: .95, clearcoat: 0, sheen: .4, sheenColor: C(0xc8ff8a) });
  for (const [x, z, r] of [[-1.6, .98, .5], [-.25, 1.15, .32], [1.95, -.98, .3], [2.0, .5, .28], [-2.05, -.35, .26]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .03, 40), grassM); p.position.set(x, .015, z); p.receiveShadow = true; city.add(p);
    for (let i = 0; i < 14; i++) { const a = rnd(0, 6.28), rr = r * Math.sqrt(Math.random()) * .9; const f = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), phys([0xff2d55, 0xffd23f, 0xff6fb5, 0xffffff][i % 4], { roughness: .5 })); f.position.set(x + Math.cos(a) * rr, .04, z + Math.sin(a) * rr); city.add(f); } }

  /* Big Ben */
  const bb = new THREE.Group(); const bbWin = winM(2, 7);
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(.32, 1.32, .32), [bbWin, bbWin, stoneM, stoneM, bbWin, bbWin]); shaft.position.y = .66; bb.add(shaft);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(.045, 1.34, .045), stoneHi); c.position.set(x * .165, .67, z * .165); bb.add(c); }
  for (const y of [.02, .45, .9, 1.33]) { const band = new THREE.Mesh(new THREE.BoxGeometry(.36, .035, .36), stoneD); band.position.y = y; bb.add(band); }
  const clockBox = new THREE.Mesh(new THREE.BoxGeometry(.42, .44, .42), stoneHi); clockBox.position.y = 1.57; bb.add(clockBox);
  const ct = clockTex(); const hands = [];
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Group(); f.rotation.y = i * Math.PI / 2; f.position.y = 1.57;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(.38, .38, .01), GM); frame.position.z = .212; f.add(frame);
    const face = new THREE.Mesh(new THREE.CircleGeometry(.165, 48), new THREE.MeshStandardMaterial({ map: ct, emissiveMap: ct, emissive: 0xffd889, emissiveIntensity: .55, roughness: .35 })); face.position.z = .219; f.add(face);
    const hh = new THREE.Mesh(new THREE.BoxGeometry(.014, .085, .006), darkM); hh.geometry.translate(0, .042, 0); hh.position.z = .224;
    const mh = new THREE.Mesh(new THREE.BoxGeometry(.009, .13, .006), darkM); mh.geometry.translate(0, .065, 0); mh.position.z = .227; f.add(hh, mh); hands.push({ hh, mh });
    const g = glowSprite(0xffb340, .32, .4); g.position.z = .25; f.add(g); bb.add(f);
  }
  const belfry = new THREE.Mesh(new THREE.BoxGeometry(.37, .24, .37), stoneM); belfry.position.y = 1.91; bb.add(belfry);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; for (const s of [-1, 1]) { const arch = new THREE.Mesh(new THREE.BoxGeometry(.07, .15, .01), darkM); arch.position.set(Math.sin(a) * .187 + Math.cos(a) * .08 * s, 1.92, Math.cos(a) * .187 - Math.sin(a) * .08 * s); arch.rotation.y = a; bb.add(arch); } }
  const gal = new THREE.Mesh(new THREE.BoxGeometry(.4, .03, .4), GM); gal.position.y = 2.04; bb.add(gal);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(.27, .62, 4), slateM); spire.position.y = 2.36; spire.rotation.y = Math.PI / 4; bb.add(spire);
  const spireBands = new THREE.Mesh(new THREE.ConeGeometry(.2, .05, 4), GM); spireBands.position.y = 2.3; spireBands.rotation.y = Math.PI / 4; bb.add(spireBands);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.032, .3, 8), GM); tip.position.y = 2.8; bb.add(tip);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), GM); orb.position.y = 2.66; bb.add(orb);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const pin = new THREE.Mesh(new THREE.ConeGeometry(.03, .2, 6), GM); pin.position.set(x * .19, 2.12, z * .19); bb.add(pin); const pin2 = new THREE.Mesh(new THREE.ConeGeometry(.022, .12, 6), GM); pin2.position.set(x * .22, 1.85, z * .22); bb.add(pin2); }
  bb.position.set(-1.75, 0, -.92); tag(bb, 'bigben'); pop(bb, .1);

  /* Houses of Parliament */
  const parl = new THREE.Group(); const pWin = winM(10, 2), pWinS = winM(2, 2);
  const hall = new THREE.Mesh(new THREE.BoxGeometry(1.25, .38, .32), [pWinS, pWinS, stoneM, stoneM, pWin, pWin]); hall.position.y = .19; parl.add(hall);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.2, .07, .24), slateM); roof.position.y = .415; parl.add(roof);
  for (let i = 0; i < 13; i++) { const x = -.6 + i * .1; for (const z of [-1, 1]) { const sp = new THREE.Mesh(new THREE.ConeGeometry(.02, .14, 4), i % 3 ? stoneHi : GM); sp.position.set(x, .45, z * .15); parl.add(sp); } }
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.03, .4, .02), stoneHi); b.position.set(-.55 + i * .22, .2, .162); parl.add(b); }
  const cen = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, .3, 8), stoneHi); cen.position.set(-.05, .55, 0); parl.add(cen);
  const cenS = new THREE.Mesh(new THREE.ConeGeometry(.08, .32, 8), slateM); cenS.position.set(-.05, .86, 0); parl.add(cenS);
  const vtW = winM(2, 6); const vt = new THREE.Mesh(new THREE.BoxGeometry(.28, .92, .28), [vtW, vtW, stoneM, stoneM, vtW, vtW]); vt.position.set(.7, .46, 0); parl.add(vt);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const tu = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1.02, 8), stoneHi); tu.position.set(.7 + x * .14, .51, z * .14); parl.add(tu); const c = new THREE.Mesh(new THREE.ConeGeometry(.035, .14, 6), GM); c.position.set(.7 + x * .14, 1.08, z * .14); parl.add(c); }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .42, 6), GM); pole.position.set(.7, 1.12, 0); parl.add(pole);
  const flagGeo = new THREE.PlaneGeometry(.26, .13, 12, 4); flagGeo.translate(.13, 0, 0); const flagBase = flagGeo.attributes.position.array.slice();
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: .7 })); flag.position.set(.706, 1.26, 0); parl.add(flag);
  parl.position.set(-.82, 0, -.9); tag(parl, 'parliament'); pop(parl, .2);

  /* Tower Bridge */
  const tb = new THREE.Group(); const bx = 1.2, bz = riverZ(bx); const tbW = winM(2, 4);
  function tower(z) {
    const t = new THREE.Group(); const base = new THREE.Mesh(new THREE.CylinderGeometry(.2, .22, .14, 8), stoneD); base.position.y = .06; t.add(base);
    const body = new THREE.Mesh(new THREE.BoxGeometry(.26, .82, .26), [tbW, tbW, stoneM, stoneM, tbW, tbW]); body.position.y = .55; t.add(body);
    for (const [x, zz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const tu = new THREE.Mesh(new THREE.CylinderGeometry(.038, .038, .98, 10), stoneHi); tu.position.set(x * .13, .6, zz * .13); t.add(tu); const c = new THREE.Mesh(new THREE.ConeGeometry(.055, .18, 8), slateM); c.position.set(x * .13, 1.18, zz * .13); t.add(c); const g = new THREE.Mesh(new THREE.SphereGeometry(.015, 8, 6), GM); g.position.set(x * .13, 1.28, zz * .13); t.add(g); }
    const r = new THREE.Mesh(new THREE.ConeGeometry(.21, .34, 4), slateM); r.position.y = 1.13; r.rotation.y = Math.PI / 4; t.add(r);
    const g = new THREE.Mesh(new THREE.ConeGeometry(.022, .16, 6), GM); g.position.y = 1.36; t.add(g);
    t.position.z = z; return t;
  }
  tb.add(tower(bz - .34), tower(bz + .34));
  for (const dy of [.9, .98]) { const wk = new THREE.Mesh(new THREE.BoxGeometry(.11, .055, .45), blueM); wk.position.set(0, dy, bz); tb.add(wk); const wtr = new THREE.Mesh(new THREE.BoxGeometry(.112, .012, .45), whiteM); wtr.position.set(0, dy + .033, bz); tb.add(wtr); }
  const deckL = new THREE.Group(), deckR = new THREE.Group();
  const dk = s => { const m = new THREE.Mesh(new THREE.BoxGeometry(.17, .04, .21), blueM); m.position.z = s * .105; return m; };
  deckL.add(dk(1)); deckR.add(dk(-1)); deckL.position.set(0, .26, bz - .21); deckR.position.set(0, .26, bz + .21); tb.add(deckL, deckR);
  for (const s of [-1, 1]) { for (const x of [-.05, .05]) { const ch = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, .88, bz + s * .34), new THREE.Vector3(x, .42, bz + s * .6), new THREE.Vector3(x, .26, bz + s * .88)), 24, .016, 6), blueM); tb.add(ch); } const ap = new THREE.Mesh(new THREE.BoxGeometry(.17, .04, .36), blueM); ap.position.set(0, .26, bz + s * .72); tb.add(ap); }
  tb.position.set(bx, 0, 0); tb.rotation.y = .75; tag(tb, 'bridge'); pop(tb, .35);

  /* London Eye */
  const eye = new THREE.Group(); const wheel = new THREE.Group(); const R = .74;
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(R, .022, 12, 140), whiteM), new THREE.Mesh(new THREE.TorusGeometry(R * .92, .01, 8, 140), whiteM), new THREE.Mesh(new THREE.TorusGeometry(R * .2, .012, 8, 40), whiteM));
  for (let i = 0; i < 20; i++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, R * 2, 4), whiteM); sp.rotation.z = i / 20 * Math.PI; wheel.add(sp); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .09, 20), GM); hub.rotation.x = Math.PI / 2; wheel.add(hub);
  const capM = phys(0x8fd0ff, { roughness: .05, metalness: .1, clearcoat: 1, transmission: .35, thickness: .05, emissive: 0x1f6fd6, emissiveIntensity: .35 }); const caps = [];
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; const c = new THREE.Mesh(new THREE.CapsuleGeometry(.032, .05, 4, 12), capM); c.rotation.z = Math.PI / 2; const h = new THREE.Group(); h.position.set(Math.cos(a) * (R + .04), Math.sin(a) * (R + .04), .03); h.add(c); wheel.add(h); caps.push(h); }
  wheel.position.y = R + .14; eye.add(wheel);
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.016, .024, R + .3, 8), whiteM); leg.position.set(s * .24, (R + .14) / 2, -.13); leg.rotation.z = s * .3; leg.rotation.x = .14; eye.add(leg); }
  const plat = new THREE.Mesh(new RoundedBoxGeometry(.76, .05, .28, 2, .015), stoneD); plat.position.y = .025; eye.add(plat);
  eye.position.set(-1.22, 0, .8); eye.rotation.y = .62; tag(eye, 'eye'); pop(eye, .45);

  /* road loop + bus */
  const cx = 1.05, cz = 1.02, rx = .8, rz = .37;
  const road = new THREE.Mesh(new THREE.RingGeometry(rx - .1, rx + .1, 120, 1), new THREE.MeshStandardMaterial({ color: P.road, roughness: .8 })); road.rotation.x = -Math.PI / 2; road.scale.y = rz / rx; road.position.set(cx, .008, cz); road.receiveShadow = true; city.add(road);
  const yel = new THREE.MeshStandardMaterial({ color: 0xffcc33, emissive: 0x553300, roughness: .5 });
  for (const k of [-.095, .095]) { const e = new THREE.Mesh(new THREE.RingGeometry(rx + k - .005, rx + k + .005, 120, 1), yel); e.rotation.x = -Math.PI / 2; e.scale.y = rz / rx; e.position.set(cx, .011, cz); city.add(e); }
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; const d = new THREE.Mesh(new THREE.BoxGeometry(.05, .003, .01), whiteM); d.position.set(cx + Math.cos(a) * rx, .012, cz + Math.sin(a) * rz); d.rotation.y = -Math.atan2(rz * Math.cos(a), -rx * Math.sin(a)); city.add(d); }
  const inner = new THREE.Mesh(new THREE.CircleGeometry(rx - .1, 60), grassM); inner.rotation.x = -Math.PI / 2; inner.scale.y = (rz - .1) / (rx - .1); inner.position.set(cx, .012, cz); city.add(inner);
  const bus = new THREE.Group(); const L = .4;
  const lower = new THREE.Mesh(new RoundedBoxGeometry(L, .13, .16, 3, .025), redM); lower.position.y = .1; bus.add(lower);
  const upper = new THREE.Mesh(new RoundedBoxGeometry(L - .01, .12, .158, 3, .035), redM); upper.position.y = .225; bus.add(upper);
  const cream = new THREE.Mesh(new THREE.BoxGeometry(L - .005, .016, .162), phys(0xf6e2b0, { roughness: .4 })); cream.position.y = .166; bus.add(cream);
  const gTrim = new THREE.Mesh(new THREE.BoxGeometry(L - .02, .006, .163), GM); gTrim.position.y = .066; bus.add(gTrim);
  const wM = new THREE.MeshStandardMaterial({ color: 0x0f1830, roughness: .1, metalness: .5, emissive: 0x3a2a10, emissiveIntensity: .6 });
  for (const y of [.12, .235]) for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const w = new THREE.Mesh(new THREE.BoxGeometry(.058, .055, .004), wM); w.position.set(-.15 + k * .07, y, s * .081); bus.add(w); }
  const fw = new THREE.Mesh(new THREE.BoxGeometry(.004, .07, .13), wM); fw.position.set(L / 2 + .001, .235, 0); bus.add(fw);
  const fw2 = fw.clone(); fw2.position.y = .12; bus.add(fw2);
  for (const z of [-.055, .055]) { const hl = new THREE.Mesh(new THREE.CircleGeometry(.014, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0b0, emissiveIntensity: 2 })); hl.rotation.y = Math.PI / 2; hl.position.set(L / 2 + .003, .065, z); bus.add(hl); const gl = glowSprite(0xffe08a, .12, .7); gl.position.set(L / 2 + .03, .065, z); bus.add(gl); }
  for (const [x, z] of [[-.13, -1], [.13, -1], [-.13, 1], [.13, 1]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.042, .042, .03, 18), darkM); wh.rotation.x = Math.PI / 2; wh.position.set(x, .043, z * .072); bus.add(wh); const hc = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .032, 12), GM); hc.rotation.x = Math.PI / 2; hc.position.copy(wh.position); bus.add(hc); }
  const busG = new THREE.Group(); busG.add(bus); tag(busG, 'bus'); pop(busG, .6);

  /* telephone box */
  const ph = new THREE.Group(); const pb = new THREE.Mesh(new RoundedBoxGeometry(.12, .29, .12, 2, .012), redM); pb.position.y = .145; ph.add(pb);
  const pr = new THREE.Mesh(new RoundedBoxGeometry(.14, .045, .14, 2, .02), redM); pr.position.y = .31; ph.add(pr);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.065, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), redM); dome.scale.y = .45; dome.position.y = .33; ph.add(dome);
  const st = signTex(); const glassM = new THREE.MeshStandardMaterial({ color: 0xfff3d0, emissive: 0xffc860, emissiveIntensity: .8, roughness: .25 });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const w = new THREE.Mesh(new THREE.PlaneGeometry(.08, .15), glassM); w.position.set(Math.sin(a) * .0615, .14, Math.cos(a) * .0615); w.rotation.y = a; ph.add(w);
    for (const k of [-1, 0, 1]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(.004, .15, .004), redM); bar.position.set(Math.sin(a) * .063 + Math.cos(a) * k * .027, .14, Math.cos(a) * .063 - Math.sin(a) * k * .027); ph.add(bar); }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(.1, .02), new THREE.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: 0xffffff, emissiveIntensity: .6 })); sg.position.set(Math.sin(a) * .062, .27, Math.cos(a) * .062); sg.rotation.y = a; ph.add(sg); }
  const crown = new THREE.Mesh(new THREE.SphereGeometry(.016, 12, 8), GM); crown.position.y = .36; ph.add(crown);
  ph.position.set(cx, 0, cz); tag(ph, 'phone'); pop(ph, .7);

  /* lamps */
  const lampHead = new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffb347, emissiveIntensity: 2.2, roughness: .3 });
  const lampX = [-1.95, -1.4, -.75, -.1, .5, 1.75, 2.1];
  for (const x of lampX) {
    const l = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(.008, .014, .36, 8), darkM); p.position.y = .18; l.add(p);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.02, .025, .03, 8), darkM); base.position.y = .015; l.add(base);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(.022, .016, .05, 6), lampHead); head.position.y = .38; l.add(head);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(.032, .035, 6), darkM); cap.position.y = .42; l.add(cap);
    const g = glowSprite(0xffa630, .15, .9); g.position.y = .38; l.add(g);
    l.position.set(x, 0, riverZ(x) + RW / 2 + .1); tag(l, 'lamp'); pop(l, .8 + Math.random() * .2);
  }
  /* trees: layered rounded crowns */
  const treePos = [[-1.7, .85, 1.1], [-1.4, 1.18, .85], [-1.9, 1.25, .9], [-.05, -1.12, 1], [.35, -.98, .85], [1.9, -1.0, .95], [-.3, 1.15, .85], [2.02, .45, .8], [-2.08, -.32, .8], [.25, 1.28, .75], [.65, -1.15, .7], [-2.1, .55, .7]];
  for (const [x, z, k] of treePos) {
    const t = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.016, .026, .16, 8), trunkM); tr.position.y = .08; t.add(tr);
    const blobs = [[0, .24, 0, .12], [.06, .3, .03, .09], [-.06, .29, -.02, .09], [.0, .36, -.03, .08], [.03, .2, .07, .08]];
    blobs.forEach(([bx2, by, bz2, r], i) => { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), leaf[i % 3]); c.position.set(bx2, by, bz2); c.scale.y = .9; t.add(c); });
    t.scale.setScalar(k); t.position.set(x, 0, z); t.rotation.y = rnd(0, 6); tag(t, 'tree'); pop(t, .9 + Math.random() * .3);
  }

  /* hologram globe with real Earth texture */
  const globe = new THREE.Group(); globe.position.set(.25, 3.15, -.35);
  const earthT = new THREE.TextureLoader().load(new URL('./assets/earth_day.jpg', import.meta.url).href); earthT.colorSpace = THREE.SRGBColorSpace;
  const gE = new THREE.Mesh(new THREE.SphereGeometry(.5, 64, 48), new THREE.MeshStandardMaterial({ map: earthT, color: 0xd6ecff, emissive: 0x4a9bff, emissiveIntensity: 1.1, emissiveMap: earthT, roughness: .35 }));
  const gW = new THREE.Mesh(new THREE.SphereGeometry(.515, 32, 20), new THREE.MeshBasicMaterial({ color: 0x8fd0ff, wireframe: true, transparent: true, opacity: .28, toneMapped: false }));
  const gH = glowSprite(0x3a8cff, 1.45, .6);
  const g1 = new THREE.Mesh(new THREE.TorusGeometry(.7, .01, 8, 180), GM); g1.rotation.x = 1.25;
  const g2 = new THREE.Mesh(new THREE.TorusGeometry(.8, .006, 8, 180), GM); g2.rotation.set(1.1, .5, 0);
  const sat = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), GM); g1.add(sat); sat.position.x = .7; const sg2 = glowSprite(0xffd27a, .2, .9); sat.add(sg2);
  globe.add(gH, gE, gW, g1, g2); tag(globe, 'globe'); world.add(globe); globe.scale.setScalar(.001);

  /* golden light ribbons swirling around the book */
  const ribbons = [];
  for (let i = 0; i < 3; i++) {
    const pts = []; const r0 = 1.85 + i * .22, y0 = .3 + i * .3, ph0 = i * 2.1;
    for (let k = 0; k <= 80; k++) { const a = ph0 + k / 80 * Math.PI * 1.35; pts.push(new THREE.Vector3(Math.cos(a) * r0, y0 + Math.sin(k / 80 * Math.PI) * (.5 + i * .25), Math.sin(a) * r0 * .78)); }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, .012 - i * .002, 6);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xe8a316, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
    const spark = glowSprite(0xffb020, .2, 1); world.add(m, spark); ribbons.push({ m, spark, curve: new THREE.CatmullRomCurve3(pts), sp: .12 + i * .04 });
  }
  const motes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 140 * 3 }, (_, i) => i % 3 === 1 ? rnd(.4, 3.4) : rnd(-2.6, 2.6)), 3)), new THREE.PointsMaterial({ color: 0xe0a020, size: .05, map: dot(), transparent: true, opacity: .7, depthWrite: false, toneMapped: false }));
  world.add(motes);

  /* ---------------- controls & interaction ---------------- */
  const controls = new OrbitControls(camera, canvas); controls.target.copy(TARGET); controls.enableDamping = true; controls.dampingFactor = .07; controls.enablePan = false;
  controls.minDistance = 4.5; controls.maxDistance = 16; controls.maxPolarAngle = Math.PI * .48; controls.update();
  let mx = 0, my = 0, interacting = false, resetT = -1; const resetFrom = new THREE.Vector3();
  controls.addEventListener('start', () => { interacting = true; resetT = -1; });
  const onMove = e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }; addEventListener('pointermove', onMove);
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
  const hitAt = e => { const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, camera); return ray.intersectObjects(world.children, true).find(h => h.object.userData.pick && !h.object.isSprite && !h.object.isPoints); };
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const h = hitAt(e); if (h && onPick) onPick(h.object.userData.pick, INFO[h.object.userData.pick]); });
  canvas.addEventListener('pointermove', e => { const h = hitAt(e); canvas.style.cursor = h && h.object.userData.pick !== 'book' ? 'pointer' : 'grab'; });

  function fit() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); const k = Math.max(.92, 1.12 / camera.aspect); HOME.set(1.1 * k, 5.4 * k, 9.0 * k); if (!interacting) camera.position.copy(HOME); }
  const ro = new ResizeObserver(fit); ro.observe(canvas); fit();
  let visible = true; const io = new IntersectionObserver(e => visible = e[0].isIntersecting); io.observe(canvas);

  const clock = new THREE.Clock(); let raf = 0, motion = !reduce; const OPEN = 2.4;
  function update(t, dt) {
    const o = ease(t / OPEN);
    hinge.rotation.z = -(1 - o) * (Math.PI - .015); curl.visible = o > .98; ribbon.visible = o > .9;
    items.forEach(it => it.o.scale.setScalar(Math.max(.001, ease((t - OPEN * .7 - it.delay) / .7))));
    globe.scale.setScalar(Math.max(.001, ease((t - OPEN - .6) / 1)));
    ribbons.forEach(r => { r.m.material.opacity = Math.min(.85, Math.max(0, (t - OPEN) / 1.2)); });
    if (!motion) return;
    const now = new Date(); const hA = -((now.getHours() % 12) + now.getMinutes() / 60) / 12 * Math.PI * 2, mA = -(now.getMinutes() + now.getSeconds() / 60) / 60 * Math.PI * 2;
    hands.forEach(h => { h.hh.rotation.z = hA; h.mh.rotation.z = mA; });
    wheel.rotation.z = t * .12; caps.forEach(c => c.rotation.z = -wheel.rotation.z);
    const a = t * .35; busG.position.set(cx + Math.cos(a) * rx, 0, cz + Math.sin(a) * rz); busG.rotation.y = -Math.atan2(rz * Math.cos(a), -rx * Math.sin(a));
    const sp = Math.sin(t * .8) > .55 ? (Math.sin(t * .8) - .55) * 1.6 : 0; deckL.rotation.x = -sp * .9; deckR.rotation.x = sp * .9;
    wt.offset.x -= dt * .05; wt.offset.y = Math.sin(t * .7) * .03;
    const fp = flagGeo.attributes.position; for (let i = 0; i < fp.count; i++) { const x = flagBase[i * 3]; fp.setZ(i, Math.sin(x * 30 - t * 6) * .012 * (x / .26)); } fp.needsUpdate = true;
    gE.rotation.y = t * .25; gW.rotation.y = t * .25; g1.rotation.z = t * .5; g2.rotation.z = -t * .3; globe.position.y = 3.15 + Math.sin(t * 1.1) * .06;
    ribbons.forEach(r => { r.m.rotation.y = t * r.sp * .3; r.spark.position.copy(r.curve.getPointAt((t * r.sp) % 1)).applyAxisAngle(new THREE.Vector3(0, 1, 0), r.m.rotation.y); });
    motes.rotation.y = t * .03;
    if (t > OPEN) { const amp = .06 + (Math.sin(t * .9) * .5 + .5) * .22, p = curlG.attributes.position; for (let i = 0; i < p.count; i++) { const u = (curlBase[i * 3] - (PW - .55)) / .55; p.setY(i, curlBase[i * 3 + 1] + amp * u * u * u); } p.needsUpdate = true; curlG.computeVertexNormals(); }
    if (!interacting) { world.rotation.y += (mx * .25 - world.rotation.y) * .04; world.rotation.x += (my * .06 - world.rotation.x) * .04; }
  }
  function loop() {
    raf = requestAnimationFrame(loop); if (!visible || document.hidden) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), .05); update(reduce ? 99 : clock.elapsedTime, dt);
    if (resetT >= 0) { resetT = Math.min(1, resetT + dt / .8); camera.position.lerpVectors(resetFrom, HOME, ease(resetT)); controls.target.lerp(TARGET, .2); if (resetT >= 1) { resetT = -1; interacting = false; } }
    controls.update(); renderer.render(scene, camera);
  }
  if (reduce) update(99, 0);
  deepen();
  loop();
  return {
    reset() { resetFrom.copy(camera.position); resetT = 0; },
    zoom(f) { const d = camera.position.clone().sub(controls.target); const Ln = Math.min(controls.maxDistance, Math.max(controls.minDistance, d.length() * f)); camera.position.copy(controls.target).add(d.setLength(Ln)); interacting = true; },
    setMotion(v) { motion = v; },
    dispose() { cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); ro.disconnect(); io.disconnect(); controls.dispose(); renderer.dispose(); }
  };
}
