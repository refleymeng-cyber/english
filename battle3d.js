/* Live Class Battle — 3D race from Astana to London */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { base, makeBus, makeTree, makeLamp, phys, gold, tex, dot, shadowFloor, cast, ease } from './game3d.js';

export const TEAM_COL = [0xd0101f, 0x1d3f9a, 0xe0a81c, 0x16a5a0];
const LEN = 44, X0 = -LEN / 2, LANES = [-1.65, -.55, .55, 1.65];

function label(text, color = '#fff', bg = 'rgba(7,19,48,.82)') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 112; const x = c.getContext('2d'); x.font = '700 50px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const w = Math.min(500, x.measureText(text).width + 56); x.fillStyle = bg; x.beginPath(); x.roundRect((512 - w) / 2, 10, w, 92, 46); x.fill(); x.strokeStyle = color; x.lineWidth = 6; x.stroke(); x.fillStyle = '#fff'; x.fillText(text, 256, 58);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 9; s.scale.set(2.3, .5, 1); return s;
}
function baiterek() { const g = new THREE.Group(); const W = phys(0xf4f1ea, { roughness: .4 }); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.16, .34, 3.4, 16), W); tr.position.y = 1.7; g.add(tr);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 1.2, 6), W); b.position.set(Math.cos(a) * .32, 3.6, Math.sin(a) * .32); b.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); g.add(b); }
  const s = new THREE.Mesh(new THREE.SphereGeometry(.55, 32, 24), gold()); s.position.y = 4.15; g.add(s); const base_ = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.1, .3, 24), W); base_.position.y = .15; g.add(base_); return cast(g); }
function eiffel() { const g = new THREE.Group(); const M = phys(0x6b4a2f, { metalness: .6, roughness: .5 });
  const lvl = [[1.3, .9, 1.1], [.9, .5, 1.4], [.5, .14, 1.9]]; let y = 0; lvl.forEach(([a, b, h]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(b, a, h, 4, 1, true), new THREE.MeshStandardMaterial({ color: 0x6b4a2f, wireframe: true })); m.rotation.y = Math.PI / 4; m.position.y = y + h / 2; g.add(m); const d = new THREE.Mesh(new THREE.BoxGeometry(b * 1.5, .08, b * 1.5), M); d.position.y = y + h; g.add(d); y += h; });
  const sp = new THREE.Mesh(new THREE.ConeGeometry(.06, .7, 6), M); sp.position.y = y + .35; g.add(sp); return cast(g); }
function bigBen() { const g = new THREE.Group(); const S = phys(0xd9b77a, { roughness: .7, clearcoat: .1 }), G = gold();
  const t = new THREE.Mesh(new THREE.BoxGeometry(1, 4.2, 1), S); t.position.y = 2.1; g.add(t);
  const face = tex(256, 256, (x) => { x.fillStyle = '#fffbe8'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.strokeStyle = '#c9a227'; x.lineWidth = 12; x.stroke(); x.fillStyle = '#10264A'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(128 + Math.cos(a) * 96 - 5, 128 + Math.sin(a) * 96 - 5, 10, 10); } x.strokeStyle = '#10264A'; x.lineWidth = 9; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 52); x.moveTo(128, 128); x.lineTo(180, 128); x.stroke(); });
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(.42, 32), new THREE.MeshStandardMaterial({ map: face, emissive: 0xfff2c0, emissiveIntensity: .35 })); const a = i * Math.PI / 2; f.position.set(Math.sin(a) * .51, 3.6, Math.cos(a) * .51); f.rotation.y = a; g.add(f); }
  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.15, .3, 1.15), G); cap.position.y = 4.35; g.add(cap);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(.78, 1.5, 4), phys(0x1d3f9a, { clearcoat: 1 })); roof.rotation.y = Math.PI / 4; roof.position.y = 5.25; g.add(roof);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(.08, .8, 8), G); sp.position.y = 6.3; g.add(sp); return cast(g); }
function dome() { const g = new THREE.Group(); const W = phys(0xe8d6b5, { roughness: .6 }); const b = new THREE.Mesh(new RoundedBoxGeometry(2, 1.2, 1.6, 3, .1), W); b.position.y = .6; g.add(b); const d = new THREE.Mesh(new THREE.SphereGeometry(.75, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), phys(0x2e7fb8, { clearcoat: 1 })); d.position.y = 1.2; g.add(d);
  for (const x of [-1.1, 1.1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 2.4, 10), W); m.position.set(x, 1.2, 0); g.add(m); const c = new THREE.Mesh(new THREE.ConeGeometry(.12, .4, 10), gold()); c.position.set(x, 2.6, 0); g.add(c); } return cast(g); }
function flag(text, color) { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2, 8), gold()); p.position.y = 1; g.add(p); const l = label(text, color); l.position.y = 2.25; l.scale.set(2, .44, 1); g.add(l); return g; }

export function createRace(canvas, teams) {
  const B = base(canvas, { cam: [X0 + 3, 7.5, 12], look: [X0 + 6, 0, 0], fov: 40, exposure: 1 }); const { scene, camera, ticks } = B;
  scene.background = null; scene.fog = new THREE.Fog(0xf6ead2, 30, 70);
  const sun = scene.children.find(o => o.isDirectionalLight); if (sun) { Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 10, bottom: -10 }); sun.shadow.camera.updateProjectionMatrix(); }
  // ground + road
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 60), phys(0x8fbf5a, { roughness: 1, clearcoat: 0 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.02; ground.receiveShadow = true; scene.add(ground);
  const road = new THREE.Mesh(new THREE.BoxGeometry(LEN + 8, .06, 4.6), phys(0x2b303c, { roughness: .85, clearcoat: 0 })); road.position.set(0, .03, 0); road.receiveShadow = true; scene.add(road);
  for (const z of [-1.1, 0, 1.1]) for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.5, .012, .05), phys(0xffffff)); d.position.set(X0 - 3 + i * 1.3, .07, z); scene.add(d); }
  for (const z of [-2.3, 2.3]) { const k = new THREE.Mesh(new THREE.BoxGeometry(LEN + 8, .14, .22), phys(0xf2e6cc)); k.position.set(0, .07, z); scene.add(k); }
  // start & finish
  const fin = tex(256, 64, (x) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 16, j * 16, 16, 16); } });
  for (const [xx, txt] of [[X0, 'START · ASTANA'], [X0 + LEN, 'FINISH · LONDON']]) { const line = new THREE.Mesh(new THREE.PlaneGeometry(.6, 4.6), new THREE.MeshStandardMaterial({ map: fin })); line.rotation.x = -Math.PI / 2; line.position.set(xx, .07, 0); scene.add(line);
    const arch = new THREE.Group(); for (const z of [-2.6, 2.6]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 3.2, 12), gold()); p.position.set(0, 1.6, z); arch.add(p); } const bar = new THREE.Mesh(new RoundedBoxGeometry(.3, .7, 5.6, 3, .1), phys(xx > 0 ? 0xc8102e : 0x10264a, { clearcoat: 1 })); bar.position.y = 3.2; arch.add(bar);
    const t = label(txt, '#f6d27a', xx > 0 ? 'rgba(200,16,46,.95)' : 'rgba(16,38,74,.95)'); t.position.set(.2, 3.25, 0); t.scale.set(3.2, .7, 1); arch.add(t); arch.position.x = xx; scene.add(cast(arch)); }
  // landmarks along the route
  const bt = baiterek(); bt.position.set(X0 - 1.5, 0, -5.2); scene.add(bt);
  const dm = dome(); dm.position.set(X0 + LEN * .36, 0, -5.4); scene.add(dm); const f1 = flag('Istanbul', '#2e7fb8'); f1.position.set(X0 + LEN * .36 + 2, 0, -3.3); scene.add(f1);
  const ef = eiffel(); ef.position.set(X0 + LEN * .68, 0, -5.4); scene.add(ef); const f2 = flag('Paris', '#6b4a2f'); f2.position.set(X0 + LEN * .68 + 2, 0, -3.3); scene.add(f2);
  const bb = bigBen(); bb.position.set(X0 + LEN + 2.4, 0, -5.4); scene.add(bb);
  for (let i = 0; i < 26; i++) { const t = makeTree(.8 + Math.random() * .5); t.position.set(X0 - 4 + i * 2.05 + Math.random(), 0, (i % 2 ? 1 : -1) * (3.6 + Math.random() * 1.6)); if (Math.abs(t.position.x - dm.position.x) > 2 && Math.abs(t.position.x - ef.position.x) > 2) scene.add(t); }
  for (let i = 0; i < 9; i++) { const l = makeLamp(); l.position.set(X0 + i * 5.5, 0, 2.75); scene.add(l); }
  shadowFloor(scene, .001, .0);
  // buses
  const buses = teams.map((tm, i) => { const b = makeBus(TEAM_COL[i]); b.scale.setScalar(.82); b.position.set(X0, 0, LANES[i]); const l = label(tm.name.split(' ').slice(-1)[0], '#' + TEAM_COL[i].toString(16).padStart(6, '0')); l.position.set(-.3 + (i % 2) * .5, 1.85 + (i % 2) * .5, 0); l.scale.set(1.9, .42, 1); b.add(l); b.userData.target = 0; b.userData.x = 0; scene.add(b); return b; });
  // confetti
  const conf = []; function fireworks(x) { for (let i = 0; i < 140; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(), color: [0xd0101f, 0xf6d27a, 0x1d3f9a, 0xffffff, 0x16a5a0][i % 5], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(x, 3 + Math.random() * 2, (Math.random() - .5) * 4); s.userData = { v: new THREE.Vector3((Math.random() - .5) * 6, Math.random() * 6, (Math.random() - .5) * 6), life: 1.6 + Math.random() }; s.scale.setScalar(.25); scene.add(s); conf.push(s); } }
  let camX = X0 + 6, finale = false, leadX = X0;
  ticks.push((t, dt) => {
    let lead = X0;
    buses.forEach((b, i) => { const u = b.userData; const tx = X0 + u.target * LEN; const prev = b.position.x; b.position.x += (tx - b.position.x) * Math.min(1, dt * 1.6); const v = (b.position.x - prev) / Math.max(dt, 1e-3);
      b.userData.wheels && b.userData.wheels.forEach(w => w.rotation.z -= v * dt * 3); b.position.y = Math.abs(v) > .05 ? Math.abs(Math.sin(t * 18 + i)) * .03 : 0; b.rotation.z = -Math.min(.05, v * .01); lead = Math.max(lead, b.position.x); });
    leadX = lead; const want = finale ? Math.min(X0 + LEN - 2, lead) : Math.min(X0 + LEN - 6, Math.max(X0 + 6, lead - 1)); camX += (want - camX) * Math.min(1, dt * 1.2);
    camera.position.set(camX - (finale ? 8 : 5), finale ? 7 : 7.5, finale ? 15 : 12); camera.lookAt(camX + 2, finale ? 2 : .6, -.6);
    for (let i = conf.length - 1; i >= 0; i--) { const s = conf[i], u = s.userData; u.life -= dt; u.v.y -= dt * 5; s.position.addScaledVector(u.v, dt); s.material.opacity = Math.max(0, u.life); if (u.life <= 0) { scene.remove(s); conf.splice(i, 1); } }
  });
  B.start();
  return {
    set(fr) { fr.forEach((f, i) => { if (buses[i]) buses[i].userData.target = Math.max(0, Math.min(1, f)); }); },
    celebrate() { finale = true; setTimeout(() => { fireworks(leadX + 1); setTimeout(() => fireworks(leadX - 1), 700); setTimeout(() => fireworks(leadX + 2), 1400); }, 1200); },
    dispose: B.dispose
  };
}
