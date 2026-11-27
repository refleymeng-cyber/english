/* English Reactor — 3D reaction chamber */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const easeIO = t => { t = Math.min(1, Math.max(0, t)); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const COL = { p: 0xe0182f, r: 0x2a62e0, s: 0xe0a81c, x: 0x16b5a8 };
function dotTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
function label(text, { size = 64, color = '#fff', bg = null, font = '700', w = 512, h = 128, serif = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.font = `${font} ${size}px ${serif ? '"Playfair Display", Georgia, serif' : 'Inter, system-ui, sans-serif'}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (bg) { const tw = Math.min(w - 8, x.measureText(text).width + 50); x.fillStyle = bg; x.beginPath(); x.roundRect((w - tw) / 2, h * .12, tw, h * .76, h * .38); x.fill(); }
  x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 12; x.fillStyle = color; x.fillText(text, w / 2, h / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 10; s.scale.set(w / h, 1, 1); return s;
}

export function createReactor(canvas, { reduce = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .82;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x071330); scene.fog = new THREE.Fog(0x071330, 12, 26);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(renderer), .04).texture; pm.dispose();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 100); camera.position.set(0, 2.2, 9.2); camera.lookAt(0, 1.3, 0);
  scene.add(new THREE.HemisphereLight(0x9ec5ff, 0x1a0f2e, .6)); const key = new THREE.DirectionalLight(0xfff0d8, 1.6); key.position.set(4, 7, 6); scene.add(key);
  const core = new THREE.PointLight(0x38e0ff, 10, 12, 1.6); core.position.set(0, 1.5, 0); scene.add(core);
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .6, .5, .92); composer.addPass(bloom); composer.addPass(new OutputPass());
  const dot = dotTex();
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xd99a1e, metalness: 1, roughness: .3, clearcoat: .4, envMapIntensity: .55 });
  const navy = new THREE.MeshPhysicalMaterial({ color: 0x0c2152, metalness: .3, roughness: .35, clearcoat: 1, envMapIntensity: .5 });

  // --- lab floor grid
  const grid = new THREE.GridHelper(40, 40, 0x2a4c9a, 0x15295a); grid.position.y = -.01; grid.material.transparent = true; grid.material.opacity = .45; scene.add(grid);
  // --- reactor body
  const R = new THREE.Group(); scene.add(R);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.4, .5, 64), navy); base.position.y = .25; R.add(base);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.05, .22, 64), gold); base2.position.y = .6; R.add(base2);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.75, .28, 64), gold); lid.position.y = 3.55; R.add(lid);
  const lid2 = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.6, .35, 64), navy); lid2.position.y = 3.85; R.add(lid2);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 2.8, 64, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x6fc8ff, roughness: .08, metalness: 0, transparent: true, opacity: .14, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: .25, clearcoat: 1 }));
  glass.position.y = 2.05; R.add(glass);
  for (const y of [.75, 3.4]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.74, .06, 16, 96), gold); ring.rotation.x = Math.PI / 2; ring.position.y = y; R.add(ring); }
  const edge = new THREE.Mesh(new THREE.CylinderGeometry(1.705, 1.705, 2.8, 64, 8, true), new THREE.MeshBasicMaterial({ color: 0x6fe9ff, wireframe: true, transparent: true, opacity: .06 })); edge.position.y = 2.05; R.add(edge);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, rod = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2.8, 12), gold); rod.position.set(Math.cos(a) * 1.78, 2.05, Math.sin(a) * 1.78); R.add(rod); }
  // energy core + rings
  const coreMat = new THREE.MeshStandardMaterial({ color: 0x0a2a40, emissive: 0x38e0ff, emissiveIntensity: 2.2, roughness: .3 });
  const coreM = new THREE.Mesh(new THREE.IcosahedronGeometry(.32, 1), coreMat); coreM.position.y = 2.05; R.add(coreM);
  const halos = []; for (let i = 0; i < 3; i++) { const h = new THREE.Mesh(new THREE.TorusGeometry(.62 + i * .16, .012, 8, 96), new THREE.MeshBasicMaterial({ color: i === 1 ? 0xf6d27a : 0x6fe9ff, transparent: true, opacity: .8 })); h.position.y = 2.05; h.rotation.set(Math.random() * 3, Math.random() * 3, 0); R.add(h); halos.push(h); }
  // swirling particles
  const NP = reduce ? 150 : 420, pg = new THREE.BufferGeometry(), pp = new Float32Array(NP * 3), pd = []; for (let i = 0; i < NP; i++) pd.push({ a: Math.random() * 7, r: .4 + Math.random() * 1.2, y: .8 + Math.random() * 2.6, s: .3 + Math.random() * .8 });
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ map: dot, size: .09, color: 0x8feaff, transparent: true, opacity: .85, depthWrite: false, blending: THREE.AdditiveBlending })); R.add(pts);
  // sparks (bursts)
  const sparks = []; const sparkMat = c => new THREE.SpriteMaterial({ map: dot, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  function burst(color, n = 60, y = 2.05, spread = 1) { for (let i = 0; i < n; i++) { const s = new THREE.Sprite(sparkMat(color)); s.position.set(0, y, 0); const v = new THREE.Vector3(Math.random() - .5, Math.random() - .3, Math.random() - .5).normalize().multiplyScalar((2 + Math.random() * 3) * spread); s.userData = { v, life: 1 + Math.random() * .6 }; s.scale.setScalar(.18 + Math.random() * .2); scene.add(s); sparks.push(s); } }
  function smoke(n = 40) { for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0x777777, transparent: true, opacity: .6, depthWrite: false })); s.position.set((Math.random() - .5) * 1.4, 1.2 + Math.random(), (Math.random() - .5) * 1.4); s.userData = { v: new THREE.Vector3((Math.random() - .5) * .4, .8 + Math.random() * .8, (Math.random() - .5) * .4), life: 1.6, grow: 1 }; s.scale.setScalar(.6); scene.add(s); sparks.push(s); } }

  // --- atoms
  const atoms = []; let mol = null, phase = 'idle', pt = 0, pending = null;
  function makeAtom(el) {
    const g = new THREE.Group(); const c = COL[el.cat];
    const m = new THREE.Mesh(new THREE.SphereGeometry(.4, 48, 32), new THREE.MeshPhysicalMaterial({ color: c, roughness: .15, metalness: .1, clearcoat: 1, clearcoatRoughness: .05, emissive: c, emissiveIntensity: .35, envMapIntensity: .6 }));
    const shell = new THREE.Mesh(new THREE.TorusGeometry(.55, .015, 8, 64), new THREE.MeshBasicMaterial({ color: 0xf6d27a })); shell.rotation.x = Math.PI / 2.3;
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: c, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(1.6);
    const lb = label(el.sym, { size: 70, w: 256, h: 128 }); lb.scale.set(.9, .45, 1); lb.position.set(0, 0, .45);
    const nm = label(el.id + (el.cat === 'p' ? '-' : el.cat === 's' ? '' : ''), { size: 46, w: 512, h: 96, bg: 'rgba(7,19,48,.75)' }); nm.scale.set(1.6, .3, 1); nm.position.y = .72;
    g.add(glow, m, shell, lb, nm); g.userData = { el, a: Math.random() * 6.28, tilt: (Math.random() - .5) * .9, r: 1.05, y: 2.05, born: performance.now(), shell };
    if (el.cat === 's') { shell.rotation.x = 0; }
    return g;
  }
  function add(el) { if (phase === 'fuse') return atoms.length; if (mol) clearMol(); phase = 'idle'; core.color.set(0x38e0ff); const a = makeAtom(el); a.position.set((Math.random() - .5) * 2, 6.5, 0); R.add(a); atoms.push(a); layout(); burst(COL[el.cat], 14, 3.3, .35); return atoms.length; }
  function layout() { atoms.forEach((a, i) => { a.userData.a = i / Math.max(1, atoms.length) * Math.PI * 2; }); }
  function remove(i) { const a = atoms.splice(i, 1)[0]; if (a) { R.remove(a); layout(); } }
  function clear() { atoms.splice(0).forEach(a => R.remove(a)); clearMol(); phase = 'idle'; }
  function clearMol() { if (mol) { R.remove(mol); mol = null; } }
  // reaction: ok → build molecule; fail → shake + smoke
  function react(ok, word, parts) {
    if (!atoms.length || phase === 'fuse') return Promise.resolve();
    return new Promise(res => { phase = 'fuse'; pt = 0; pending = { ok, word, parts, res }; });
  }
  function buildMolecule(word, order) {
    clearMol(); mol = new THREE.Group(); mol.position.y = 2.05; R.add(mol);
    const sorted = order.map(id => atoms.find(a => a.userData.el.id === id && !a.userData.used)).map(a => { a.userData.used = true; return a; });
    const n = sorted.length, gap = 1.05, x0 = -(n - 1) * gap / 2;
    sorted.forEach((a, i) => { R.remove(a); a.position.set(x0 + i * gap, 0, 0); a.scale.setScalar(.9); a.userData.mx = x0 + i * gap; mol.add(a); });
    for (let i = 0; i < n - 1; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, gap - .6, 12), gold); b.rotation.z = Math.PI / 2; b.position.x = x0 + i * gap + gap / 2; mol.add(b); }
    const lb = label(word, { size: 86, w: 1024, h: 160, serif: true, color: '#ffe9a8' }); lb.scale.set(Math.min(4.2, .32 * word.length + 1.2), .66, 1); lb.position.y = 1.15; lb.userData.lbl = 1; mol.add(lb);
    mol.userData.t = 0; atoms.length = 0;
  }

  // --- resize + loop
  const fit = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.position.z = w / h < 1.1 ? 12 : 9.2; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(fit); ro.observe(canvas); fit();
  let raf = 0, last = performance.now(), T = 0, drag = 0, rotY = 0, dragging = false, lx = 0;
  canvas.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; });
  addEventListener('pointerup', () => dragging = false);
  canvas.addEventListener('pointermove', e => { if (dragging) { drag += (e.clientX - lx) * .008; lx = e.clientX; } });
  function loop(now) {
    raf = requestAnimationFrame(loop); if (document.hidden) return;
    const dtp = Math.min(.25, (now - last) / 1000), dt = Math.min(.05, dtp); last = now; T += dt;
    rotY += (drag - rotY) * .08; R.rotation.y = rotY + Math.sin(T * .15) * .15;
    const energy = phase === 'fuse' ? 1 + pt * 3 : 1;
    coreM.rotation.set(T * .7 * energy, T * energy, 0); coreM.scale.setScalar(1 + Math.sin(T * 3) * .06 + (phase === 'fuse' ? pt * .6 : 0));
    halos.forEach((h, i) => { h.rotation.x += dt * (.4 + i * .2) * energy; h.rotation.y += dt * (.3 + i * .15) * energy; });
    core.intensity = 10 + Math.sin(T * 2.4) * 3 + (phase === 'fuse' ? pt * 50 : 0);
    for (let i = 0; i < NP; i++) { const d = pd[i]; d.a += dt * d.s * energy * 1.4; const rr = d.r * (phase === 'fuse' ? 1 - pt * .6 : 1); pp[i * 3] = Math.cos(d.a) * rr; pp[i * 3 + 1] = d.y + Math.sin(T + i) * .05; pp[i * 3 + 2] = Math.sin(d.a) * rr; }
    pg.attributes.position.needsUpdate = true;
    // atoms orbit
    atoms.forEach((a, i) => { const u = a.userData; const spd = phase === 'fuse' ? 1 + pt * 8 : .5; u.a += dt * spd; const rad = phase === 'fuse' ? u.r * (1 - easeIO(pt) * .95) : u.r + Math.sin(T * 1.3 + i) * .05;
      const tx = Math.cos(u.a) * rad, tz = Math.sin(u.a) * rad, ty = u.y + Math.sin(u.a) * u.tilt * (phase === 'fuse' ? 1 - pt : 1);
      a.position.x += (tx - a.position.x) * Math.min(1, dt * 6); a.position.y += (ty - a.position.y) * Math.min(1, dt * 5); a.position.z += (tz - a.position.z) * Math.min(1, dt * 6);
      if (phase === 'fail') { a.position.x += (Math.random() - .5) * .12 * (1 - pt); a.position.y += (Math.random() - .5) * .12 * (1 - pt); }
      u.shell.rotation.z += dt * 2; });
    if (phase === 'fuse') { pt += dtp / 1.3; bloom.strength = .6 + pt * 1.3; if (pt >= 1) { const p = pending; if (p.ok) { burst(0xf6d27a, 110, 2.05, 1.1); burst(0x6fe9ff, 60, 2.05, .8); buildMolecule(p.word, p.parts); core.color.set(0xffd27a); phase = 'done'; pt = 0; } else { smoke(46); burst(0xff3344, 40, 2.05, .6); core.color.set(0xff3344); phase = 'fail'; pt = 0; } } }
    else if (phase === 'done') { pt += dtp; bloom.strength = Math.max(.75, 2.1 - pt * 1.4); if (pt > .9 && pending) { const r = pending.res; pending = null; r(); } }
    else if (phase === 'fail') { pt += dtp / 1.1; bloom.strength = Math.max(.75, 2 - pt * 1.3); if (pt >= 1) { phase = 'idle'; core.color.set(0x38e0ff); const r = pending && pending.res; pending = null; r && r(); } }
    else bloom.strength += (.6 - bloom.strength) * .1;
    if (mol) { mol.userData.t += dt; const k = ease(mol.userData.t / .8); mol.scale.setScalar(.2 + .8 * k); mol.rotation.y = Math.sin(T * .6) * .35; mol.position.y = 2.05 + Math.sin(T * 1.4) * .08; mol.children.forEach(c => { if (c.userData && c.userData.el) c.rotation.y += dt; }); }
    if (phase === 'idle' && core.color.getHex() !== 0x38e0ff && !mol) core.color.set(0x38e0ff);
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i], u = s.userData; u.life -= dt; s.position.addScaledVector(u.v, dt); if (u.grow) { s.scale.multiplyScalar(1 + dt * 1.2); s.material.opacity = Math.max(0, u.life / 1.6 * .6); } else { u.v.y -= dt * 2.5; s.material.opacity = Math.max(0, u.life); } if (u.life <= 0) { scene.remove(s); s.material.dispose(); sparks.splice(i, 1); } }
    composer.render();
  }
  raf = requestAnimationFrame(loop);
  return { add, remove, clear, react, count: () => atoms.length, dispose() { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); } };
}
