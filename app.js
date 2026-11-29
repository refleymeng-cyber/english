import { MODULES, SECTIONS, SECTION_INFO } from './data.js';
import { DEFS, GLOSS, ICONS, WORD_ICON } from './extra.js';
import { viewKit } from './kit.js';
import { secEscape } from './escape.js';
import { INNOV, renderInnov } from './innov.js';
import { viewReactor } from './reactor.js';
import { viewBattle, viewJoin } from './battle.js';

/* =============================================================
   ASSETS — drop your own images into the artifact with these
   names and list them in `available` to switch them on.
   ============================================================= */
const ASSETS = {
  available: ['assets/hero-book-london.webp', 'assets/hero-background.webp', 'assets/module-01-science.webp', 'assets/module-02-disasters.webp', 'assets/module-03-virtual-reality.webp', 'assets/module-04-organic-world.webp', 'assets/module-06-brain.webp', 'assets/module-07-technology.webp', 'assets/module-08-space.webp', 'assets/module-09-project.webp', 'assets/game-london-bus.webp', 'assets/game-space-mission.webp', 'assets/game-science-lab.webp', 'assets/game-vocabulary.webp', 'assets/module-05-reading.webp', 'assets/game-big-ben.webp', 'assets/page-modules.webp', 'assets/page-grammar.webp', 'assets/page-vocabulary.webp', 'assets/page-games.webp', 'assets/page-progress.webp', 'assets/page-reading.webp', 'assets/page-listening.webp', 'assets/page-speaking.webp', 'assets/page-writing.webp'],
  hero: 'assets/hero-book-london.webp',
  heroBg: 'assets/hero-background.webp',
  modules: { 1: 'assets/module-01-science.webp', 2: 'assets/module-02-disasters.webp', 3: 'assets/module-03-virtual-reality.webp', 4: 'assets/module-04-organic-world.webp', 5: 'assets/module-05-reading.webp', 6: 'assets/module-06-brain.webp', 7: 'assets/module-07-technology.webp', 8: 'assets/module-08-space.webp', 9: 'assets/module-09-project.webp' },
  pages: { modules: 'assets/page-modules.webp', grammar: 'assets/page-grammar.webp', vocabulary: 'assets/page-vocabulary.webp', games: 'assets/page-games.webp', progress: 'assets/page-progress.webp', reading: 'assets/page-reading.webp', listening: 'assets/page-listening.webp', speaking: 'assets/page-speaking.webp', writing: 'assets/page-writing.webp' },
  games: { bus: 'assets/game-london-bus.webp', bigben: 'assets/game-big-ben.webp', space: 'assets/game-space-mission.webp', lab: 'assets/game-science-lab.webp', quest: 'assets/game-vocabulary.webp' }
};
const has = p => ASSETS.available.includes(p);
const modImg = n => n === 0 ? null : (has(ASSETS.modules[n]) ? ASSETS.modules[n] : `assets/thumb${n}.webp`);

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.book}</svg>`;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const words = t => (t.trim().match(/\S+/g) || []).length;
const norm = s => s.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
const M = n => MODULES.find(m => m.n === n);
const fmt = ts => ts ? new Date(ts).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—';
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
async function hash(s) { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 32); } catch (e) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return 'f' + (h >>> 0).toString(16); } }
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };

/* ================= platform capabilities ================= */
let DB = null, DICT = null, TTS = null;
const cap = n => (window.claude && claude.use ? claude.use(n).catch(() => null) : Promise.resolve(null));
import { SUPABASE } from './config.js';
import { createSupabaseDB } from './sb.js';
const dbReady = cap('db').then(async d => { if (SUPABASE.url && SUPABASE.key) { try { const s = createSupabaseDB(SUPABASE.url, SUPABASE.key); await Promise.race([s.ping(), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 6000))]); return DB = s; } catch (e) { console.warn('Supabase unavailable — using the built-in storage', e); } } return DB = d; });
/* which modules/topics the teacher has opened for students: {m: {n: [open topic numbers]}} */
const ACCESS_DEF = { m: { 0: [1, 2, 3], 1: [1, 2, 3, 4, 5] } };
let ACCESS = (() => { try { return JSON.parse(localStorage.getItem('a10d_access')) || ACCESS_DEF; } catch (e) { return ACCESS_DEF; } })();
dbReady.then(async () => { if (!DB) return; try { const d = DB.doc('config/access'); const s = await d.get(); if (s.exists && s.data().m) { ACCESS = s.data(); localStorage.setItem('a10d_access', JSON.stringify(ACCESS)); if (who.kind === 'student') route(); } d.onSnapshot && d.onSnapshot(x => { if (x.exists && x.data().m) { const was = JSON.stringify(ACCESS); ACCESS = x.data(); localStorage.setItem('a10d_access', JSON.stringify(ACCESS)); if (who.kind === 'student' && was !== JSON.stringify(ACCESS)) route(); } }, () => { }); } catch (e) { } });
const allTopicNums = m => (m.topics || []).map((_, i) => i + 1);
const openTopics = m => who.kind === 'student' ? (ACCESS.m[m.n] || []).filter(k => k <= (m.topics || []).length) : allTopicNums(m);
const modOpen = m => openTopics(m).length > 0;
cap('dictation').then(d => DICT = d);
cap('tts').then(t => TTS = t);

/* ================= profile & progress store ================= */
const settings = ls.get('a10d_settings', { calm: false, lite: false });
document.body.classList.toggle('calm', !!settings.calm);
let who = ls.get('a10d_who', { kind: 'guest' }); // {kind:'guest'|'student'|'teacher', id, name, surname, cls}
const blankP = () => ({ act: {}, words: {}, games: {}, tests: {}, writing: {}, speaking: {} });
let P = blankP();
let srec = null; // student record when logged in
function loadLocal() { P = Object.assign(blankP(), ls.get(who.kind === 'student' ? 'a10d_p_' + who.id : 'a10d_p_guest', blankP())); }
loadLocal();
let saveT = 0;
function saveP() {
  ls.set(who.kind === 'student' ? 'a10d_p_' + who.id : 'a10d_p_guest', P);
  if (who.kind === 'student' && srec) { clearTimeout(saveT); saveT = setTimeout(pushCloud, 1200); }
}
async function pushCloud() { if (!srec) return; srec.p = P; srec.updated = Date.now(); const all = ls.get('a10d_students', {}); all[srec.id] = srec; ls.set('a10d_students', all); await dbReady; if (DB) { try { await DB.doc('students/' + srec.id).set(JSON.parse(JSON.stringify(srec))); } catch (e) { } } }
async function getStudent(id) { await dbReady; let r = ls.get('a10d_students', {})[id] || null; if (DB) { try { const s = await DB.doc('students/' + id).get(); if (s.exists) { const v = JSON.parse(JSON.stringify(s.data())); if (!r || (v.updated || 0) >= (r.updated || 0)) r = v; } } catch (e) { } } return r; }
async function allStudents() { await dbReady; const map = { ...ls.get('a10d_students', {}) }; if (DB) { try { const q = await DB.collection('students').get(); for (const d of q.docs) { const v = JSON.parse(JSON.stringify(d.data() || {})); if (v.id && (!map[v.id] || (v.updated || 0) >= (map[v.id].updated || 0))) map[v.id] = v; } } catch (e) { } } return Object.values(map); }
async function studentHash() { await dbReady; if (DB) { try { const s = await DB.doc('config/student').get(); if (s.exists && s.data().h) return s.data().h; } catch (e) { } } return ls.get('a10d_shash', null) || hash('s:english10'); }
async function teacherOk(pw) { const h = await hash('t:' + pw); await dbReady; if (DB && DB.checkTeacher) { const ok = await DB.checkTeacher(h); if (ok !== null) return ok; } return h === await teacherHash(); }
async function teacherHash() { await dbReady; if (DB) { try { const s = await DB.doc('config/teacher').get(); if (s.exists && s.data().h) return s.data().h; } catch (e) { } } return ls.get('a10d_thash', null) || hash('t:action10'); }

function done(n, k, s, m) { const key = n + ':' + k, prev = P.act[key]; P.act[key] = { s: Math.max(s, prev?.s || 0), m, last: s, at: Date.now() }; saveP(); }
function acts(m) { const a = []; for (const s of m.sections) { if (s === 'vocabulary') a.push('v'); if (s === 'reading') a.push('r'); if (s === 'grammar') m.grammar.forEach((_, i) => a.push('g' + i)); if (s === 'listening') a.push('l'); if (s === 'speaking') a.push('s'); if (s === 'writing') a.push('w'); if (s === 'culture') a.push('c'); if (s === 'curricular') a.push('u'); if (s === 'liu') a.push('liu'); if (s === 'check') a.push('chk'); } return a; }
function modPct(m, p = P) { const a = acts(m); return Math.round(a.filter(k => p.act[m.n + ':' + k]).length / a.length * 100); }
function overall(p = P) { return Math.round(MODULES.reduce((s, m) => s + modPct(m, p), 0) / MODULES.length); }
function completedMods(p = P) { return MODULES.filter(m => (p.tests[m.n]?.pct ?? -1) >= 60 || (!m.sections.includes('check') && modPct(m, p) === 100)).length; }
function learned(p = P) { return Object.keys(p.words).length; }
const secDone = (m, s) => { const map = { escape: ['esc'], vocabulary: ['v'], reading: ['r'], listening: ['l'], speaking: ['s'], writing: ['w'], culture: ['c'], curricular: ['u'], liu: ['liu'], check: ['chk'], grammar: m.grammar ? m.grammar.map((_, i) => 'g' + i) : [] }; const k = /^g\d$/.test(s) ? [s] : /^t\d$/.test(s) ? topicItems(m, +s.slice(1)).map(x => /^g\d$/.test(x) ? x : (map[x] || [])[0]).filter(Boolean) : map[s]; return k && k.length && k.every(x => P.act[m.n + ':' + x]); };

/* ================= speech ================= */
let voices = [];
const SS = 'speechSynthesis' in window ? window.speechSynthesis : null;
function loadVoices() { try { voices = SS ? SS.getVoices() : []; } catch (e) { voices = []; } }
if (SS) { loadVoices(); try { SS.onvoiceschanged = loadVoices; } catch (e) { } }
const enVoice = () => voices.find(v => /en[-_]GB/i.test(v.lang) && /(female|serena|kate|libby|sonia|martha|google uk english female)/i.test(v.name)) || voices.find(v => /en[-_]GB/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang));
const canWeb = () => SS && enVoice();
function stopSpeech() { try { SS && SS.cancel(); } catch (e) { } try { TTS && TTS.stop(); } catch (e) { } }
/* say(): returns controller {pause,resume,stop} and reports progress 0..1 */
function say(text, { rate = 1, onProg, onEnd } = {}) {
  stopSpeech();
  if (canWeb()) {
    const u = new SpeechSynthesisUtterance(text); u.voice = enVoice(); u.lang = u.voice.lang; u.rate = rate;
    u.onboundary = e => onProg && onProg(Math.min(1, (e.charIndex || 0) / text.length));
    u.onend = () => { onProg && onProg(1); onEnd && onEnd(); }; u.onerror = () => onEnd && onEnd();
    SS.speak(u);
    return { pause: () => SS.pause(), resume: () => SS.resume(), stop: () => SS.cancel() };
  }
  if (TTS) {
    const est = words(text) / 2.5 / rate * 1000; let off = null;
    try { off = TTS.onPosition(({ ms }) => onProg && onProg(Math.min(.99, ms / est))); } catch (e) { }
    TTS.speak(text, { rate: Math.max(.7, Math.min(1.5, rate)), language: 'en' }).then(() => { onProg && onProg(1); onEnd && onEnd(); }).catch(() => onEnd && onEnd());
    return { pause: () => TTS.pause(), resume: () => TTS.resume(), stop: () => TTS.stop() };
  }
  toast('Audio is not available in this browser'); onEnd && onEnd(); return { pause() { }, resume() { }, stop() { } };
}

/* ================= modal ================= */
function modal(html, wide) { const r = $('#modal'); r.innerHTML = `<div class="ov"><div class="dlg ${wide ? 'wide' : ''}" role="dialog" aria-modal="true"><button class="x" data-close aria-label="Close">${ic('x')}</button>${html}</div></div>`; const ov = r.firstChild; ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-close]')) closeModal(); }); return ov.firstChild; }
function closeModal() { $('#modal').innerHTML = ''; }
addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); $('#pmenu').classList.add('hidden'); } });

/* ================= navigation ================= */
const NAV = [['home', 'Home', 'home'], ['modules', 'Modules', 'grid'], ['grammar', 'Grammar', 'pen'], ['vocabulary', 'Vocabulary', 'book'], ['games', 'Games', 'game'], ['reactor', 'Reactor', 'atom'], ['battle', 'Live Battle', 'bolt'], ['kit', 'Lesson Kit', 'download'], ['progress', 'Progress', 'chart']];
const STUDENT_HIDE = ['battle', 'kit', 'games', 'reactor'];
function drawNav() { $('#menu').innerHTML = NAV.filter(([h]) => !['progress', 'grammar', 'vocabulary'].includes(h) && !(who.kind === 'student' && STUDENT_HIDE.includes(h))).concat(who.kind === 'teacher' ? [['teacher', 'Dashboard', 'users']] : []).map(([h, t, i]) => `<a href="#${h}" data-nav="${h}">${ic(i)}${t}</a>`).join(''); }
drawNav();
$('#burger').innerHTML = ic('grid');
$('#burger').onclick = () => $('#menu').classList.toggle('open');
$('#menu').addEventListener('click', () => $('#menu').classList.remove('open'));
function setAva() { const n = who.kind === 'student' ? who.name : who.kind === 'teacher' ? 'Teacher' : 'Guest'; $('#ava').textContent = n[0].toUpperCase(); $('#ava').title = n; }
setAva();
$('#ava').onclick = e => { e.stopPropagation(); renderPMenu(); $('#pmenu').classList.toggle('hidden'); };
document.addEventListener('click', e => { if (!e.target.closest('.prof')) $('#pmenu').classList.add('hidden'); });
function renderPMenu() {
  const name = who.kind === 'student' ? `${who.name} ${who.surname}` : who.kind === 'teacher' ? 'Teacher' : 'Guest learner';
  const sub = who.kind === 'student' ? `Class ${who.cls} · progress shared with your teacher` : who.kind === 'teacher' ? 'Teacher dashboard access' : 'Progress is saved on this device';
  $('#pmenu').innerHTML = `<div class="hd"><b>${esc(name)}</b><div class="mute" style="font-size:13px">${esc(sub)}</div></div>
   ${who.kind === 'teacher' ? `<button data-pm="teacher">${ic('user')}Teacher dashboard</button>` : ''}
   ${who.kind === 'guest' ? `<button data-pm="login">${ic('lock')}Log in (student / teacher)</button>` : `<button data-pm="logout">${ic('logout')}Log out</button>`}
   <button data-pm="calm">${ic('settings')}${settings.calm ? 'Turn animations on' : 'Reduce animations'}</button>
   <button data-pm="lite">${ic('eye')}${settings.lite ? 'Use full 3D mode' : 'Light mode (2D visuals)'}</button>`;
  $$('#pmenu [data-pm]').forEach(b => b.onclick = () => { $('#pmenu').classList.add('hidden'); const a = b.dataset.pm;
    if (a === 'progress') go('progress'); if (a === 'teacher') go('teacher'); if (a === 'login') openLogin(); if (a === 'logout') logout();
    if (a === 'calm') { settings.calm = !settings.calm; ls.set('a10d_settings', settings); document.body.classList.toggle('calm', settings.calm); route(); }
    if (a === 'lite') { settings.lite = !settings.lite; ls.set('a10d_settings', settings); route(); } });
}
function openLogin(tab = 'student') {
  const d = modal(`<h2 style="font-size:32px">Log in</h2><p class="mute" style="margin-top:6px">Students share progress with their teacher. Guests can learn without logging in.</p>
  <div class="seg"><button data-t="student">Student</button><button data-t="teacher">Teacher</button></div>
  <form id="fS"><div class="g2" style="gap:12px"><div class="fld"><label for="sN">First name</label><input class="inp" id="sN" required></div><div class="fld"><label for="sS">Surname</label><input class="inp" id="sS" required></div></div>
  <div class="g2" style="gap:12px"><div class="fld"><label for="sC">Class</label><select class="inp" id="sC">${['10 A', '10 Ә', '10 Б', '10 В', '10 Г', '10 Ғ', '10 Д'].map(c => `<option>${c}</option>`).join('')}</select></div><div class="fld"><label for="sP">PIN (4 digits)</label><input class="inp" id="sP" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" required></div></div>
  <div class="err" id="sE"></div><button class="btn red" style="width:100%">Enter my classroom</button><p class="mute" style="font-size:13px;margin-top:12px">First time? Your profile is created automatically and keeps your guest progress. Remember your PIN.</p></form>
  <form id="fT" class="hidden"><div class="fld"><label for="tP">Teacher password</label><input class="inp" id="tP" type="password" required></div><div class="err" id="tE"></div><button class="btn" style="width:100%">Open dashboard</button></form>`);
  const st = t => { $$('[data-t]', d).forEach(b => b.classList.toggle('on', b.dataset.t === t)); $('#fS').classList.toggle('hidden', t !== 'student'); $('#fT').classList.toggle('hidden', t !== 'teacher'); };
  $$('[data-t]', d).forEach(b => b.onclick = () => st(b.dataset.t)); st(tab);
  $('#fS').onsubmit = async e => { e.preventDefault(); const n = $('#sN').value.trim(), s = $('#sS').value.trim(), c = $('#sC').value, p = $('#sP').value.trim();
    if (!/^\d{4}$/.test(p)) { $('#sE').textContent = 'The PIN must be 4 digits.'; return; }
    $('#sE').textContent = 'Checking…'; const id = 's' + await hash((n + '|' + s + '|' + c).toLowerCase().replace(/\s+/g, ' ')); const ph = await hash(id + ':' + p);
    let r = await getStudent(id); if (r && r.pin !== ph) { $('#sE').textContent = 'Wrong PIN. Please ask your teacher.'; return; }
    if (!r) r = { id, name: n, surname: s, cls: c, pin: ph, created: Date.now(), p: JSON.parse(JSON.stringify(P)) };
    if (!r.p) r.p = blankP();
    srec = r; who = { kind: 'student', id, name: r.name, surname: r.surname, cls: r.cls }; ls.set('a10d_who', who); P = Object.assign(blankP(), r.p); saveP(); pushCloud(); setAva(); closeModal(); toast(`Welcome, ${r.name}!`); route(); };
  $('#fT').onsubmit = async e => { e.preventDefault(); if (!(await teacherOk($('#tP').value))) { $('#tE').textContent = 'Wrong password.'; return; } who = { kind: 'teacher' }; ls.set('a10d_who', who); P = blankP(); loadLocal(); setAva(); closeModal(); go('teacher'); };
}

/* ================= ENTRY GATE: choose Student or Teacher ================= */
function viewGate(v) {
  const CLS = ['10 A', '10 Ә', '10 Б', '10 В', '10 Г', '10 Ғ', '10 Д'];
  v.innerHTML = `<section class="gate"><div class="gbg"></div><div class="gin">
    <div class="glogo">${$('.logo svg').outerHTML}<div><b>English in Action</b><small>Grade 10 · Science Schools · Kazakhstan</small></div></div>
    <h1>Welcome!<span>Who are you?</span></h1>
    <div class="groles"><button class="grole" data-r="student"><span class="gi">🎓</span><b>I'm a student</b><small>Learn, play and track your progress</small></button><button class="grole" data-r="teacher"><span class="gi">👩‍🏫</span><b>I'm a teacher</b><small>Dashboard, lesson kit and live battles</small></button></div>
    <form class="gform hidden" id="gateS"><h3>🎓 Student login</h3><div class="g2" style="gap:12px"><div class="fld"><label for="gateN">First name</label><input class="inp" id="gateN" required autocomplete="given-name"></div><div class="fld"><label for="gateF">Surname</label><input class="inp" id="gateF" required autocomplete="family-name"></div></div>
      <div class="g2" style="gap:12px"><div class="fld"><label for="gateC">Class</label><select class="inp" id="gateC">${CLS.map(c => `<option>${c}</option>`).join('')}</select></div><div class="fld"><label for="gateP">Password from your teacher</label><input class="inp" id="gateP" type="password" required></div></div>
      <div class="err" id="gateSE"></div><button class="btn red" style="width:100%">Enter the classroom ${ic('arrow')}</button><button type="button" class="gback">← back</button></form>
    <form class="gform hidden" id="gateT"><h3>👩‍🏫 Teacher login</h3><div class="fld"><label for="gateTP">Teacher password</label><input class="inp" id="gateTP" type="password" required></div><div class="err" id="gateTE"></div><button class="btn red" style="width:100%">Open the dashboard ${ic('arrow')}</button><button type="button" class="gback">← back</button></form>
  </div></section>`;
  const pick = r => { $('.groles', v).classList.toggle('hidden', !!r); $('#gateS').classList.toggle('hidden', r !== 'student'); $('#gateT').classList.toggle('hidden', r !== 'teacher'); if (r) setTimeout(() => (r === 'student' ? $('#gateN') : $('#gateTP')).focus(), 50); };
  $$('.grole', v).forEach(b => b.onclick = () => pick(b.dataset.r)); $$('.gback', v).forEach(b => b.onclick = () => pick(null));
  $('#gateS').onsubmit = async e => { e.preventDefault(); const n = $('#gateN').value.trim(), sn = $('#gateF').value.trim(), c = $('#gateC').value, p = $('#gateP').value;
    $('#gateSE').textContent = 'Checking…'; if (await hash('s:' + p) !== await studentHash()) { $('#gateSE').textContent = 'Wrong password. Ask your teacher for the class password.'; return; }
    const id = 's' + await hash((n + '|' + sn + '|' + c).toLowerCase().replace(/\s+/g, ' ')); let r = await getStudent(id);
    if (!r) r = { id, name: n, surname: sn, cls: c, pin: '', created: Date.now(), p: blankP() }; if (!r.p) r.p = blankP();
    srec = r; who = { kind: 'student', id, name: r.name, surname: r.surname, cls: r.cls }; ls.set('a10d_who', who); P = Object.assign(blankP(), r.p); saveP(); pushCloud(); setAva(); drawNav(); toast(`Welcome, ${r.name}!`); location.hash = 'home'; route(); };
  $('#gateT').onsubmit = async e => { e.preventDefault(); $('#gateTE').textContent = 'Checking…'; if (!(await teacherOk($('#gateTP').value))) { $('#gateTE').textContent = 'Wrong password.'; return; }
    who = { kind: 'teacher' }; ls.set('a10d_who', who); P = blankP(); loadLocal(); setAva(); drawNav(); location.hash = 'teacher'; route(); };
}
function logout() { who = { kind: 'guest' }; srec = null; ls.set('a10d_who', who); loadLocal(); setAva(); drawNav(); toast('Logged out'); go('home'); route(); }
if (who.kind === 'student') getStudent(who.id).then(r => { if (r) { srec = r; const local = ls.get('a10d_p_' + who.id, null); P = Object.assign(blankP(), (local && (r.updated || 0) <= (ls.get('a10d_students', {})[r.id]?.updated || 0)) ? local : (r.p || local || blankP())); route(); } });

/* ================= router ================= */
let cleanup = [];
function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }
addEventListener('hashchange', route);
function route() {
  cleanup.forEach(f => { try { f(); } catch (e) { } }); cleanup = []; stopSpeech();
  let h = (location.hash || '#home').slice(1);
  const top = h.startsWith('m') && /^m\d/.test(h) ? 'modules' : ['reading', 'listening', 'speaking', 'writing'].includes(h) ? 'modules' : h.startsWith('game') ? 'games' : h.startsWith('kit') ? 'kit' : h.startsWith('battle') ? 'battle' : h;
  $$('#menu a').forEach(a => a.classList.toggle('on', a.dataset.nav === top));
  const v = $('#view'); scrollTo(0, 0);
  if (who.kind === 'guest' && !/^join-/.test(h)) { document.body.classList.add('gated'); return viewGate(v); }
  document.body.classList.remove('gated');
  if (who.kind === 'student' && (/^kit/.test(h) || /^game/.test(h) || ['battle', 'teacher', 'reactor', 'progress'].includes(h))) { location.hash = 'home'; return; }
  if (h === 'progress') { location.hash = who.kind === 'teacher' ? 'teacher' : 'home'; return; }
  if (h === 'home' || h === 'top') return viewHome(v);
  if (h === 'modules') { viewModules(v); return decoratePH('modules', 'grid'); }
  let mm = h.match(/^m(\d)(?:-([\w-]+))?$/); if (mm && M(+mm[1])) return viewModule(v, M(+mm[1]), mm[2] || 'overview');
  { const hm = h.match(/^(grammar|vocabulary)-(\d)$/); if (hm && modOpen(M(+hm[2]))) { hubSel = +hm[2]; h = hm[1]; } }
  if (h === 'grammar') { viewGrammar(v); return decoratePH('grammar', 'pen'); }
  if (h === 'vocabulary') { viewVocab(v); return decoratePH('vocabulary', 'book'); }
  if (h === 'games') { viewGames(v); return decoratePH('games', 'game'); }
  mm = h.match(/^game-(\w+)$/); if (mm) return viewGame(v, mm[1]);
  if (h === 'progress') { viewProgress(v); return decoratePH('progress', 'trophy'); }
  if (['reading', 'listening', 'speaking', 'writing'].includes(h)) { viewHub(v, h); return decoratePH(h, { reading: 'book', listening: 'ear', speaking: 'chat', writing: 'pen' }[h]); }
  mm = h.match(/^kit(?:-(\d)(?:-(\w+))?)?$/); if (mm) return viewKit(v, { $, $$, esc, ic, say, stopSpeech, toast, modImg, cleanup, cap, decoratePH }, mm[1] ? +mm[1] : 1, mm[2]);
  const H = { $, $$, esc, ic, say, stopSpeech, toast, modImg, cleanup, cap, decoratePH, hasGL };
  if (h === 'reactor') return viewReactor(v, H);
  if (h === 'battle') return viewBattle(v, H);
  mm = h.match(/^join-(\d{4,6})$/); if (mm) return viewJoin(v, H, mm[1]);
  if (h === 'teacher') return viewTeacher(v);
  viewHome(v);
}

/* ================= page decoration ================= */
function decoratePH(key, icon) {
  const ph = $('#view .ph'); if (!ph || ph.dataset.dec) return; ph.dataset.dec = 1; const src = ASSETS.pages[key];
  const inner = ph.innerHTML; ph.innerHTML = `<div class="phx"><div>${inner}</div><div class="phart">${has(src) ? `<img src="${src}" alt="">` : emblem(icon)}</div></div>`;
}
function emblem(icon) { return `<svg viewBox="0 0 240 240" class="emb" aria-hidden="true"><defs><linearGradient id="eg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6d27a"/><stop offset=".5" stop-color="#d4a12a"/><stop offset="1" stop-color="#f3dd8e"/></linearGradient><radialGradient id="en" cx=".4" cy=".35"><stop offset="0" stop-color="#2a4fb0"/><stop offset="1" stop-color="#0b1f5c"/></radialGradient></defs>
  <circle cx="120" cy="120" r="112" fill="#fff" opacity=".6"/><circle cx="120" cy="120" r="96" fill="url(#eg)"/><circle cx="120" cy="120" r="84" fill="url(#en)"/>
  <g transform="translate(120 120)" opacity=".18"><path d="M-84 0h168M0-84v168" stroke="#fff" stroke-width="20"/><path d="M-60-60l120 120M60-60l-120 120" stroke="#fff" stroke-width="12"/></g>
  <g transform="translate(78 78) scale(3.5)" fill="none" stroke="#f6d27a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon] || ICONS.book}</g>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${120 + Math.cos(i * Math.PI / 4) * 104}" cy="${120 + Math.sin(i * Math.PI / 4) * 104}" r="3.5" fill="#C8102E"/>`).join('')}</svg>`; }
function badge(m, earned) { const g = earned ? ['#f6d27a', '#c98a12'] : ['#e3e6ee', '#a7aec2']; const id = 'bg' + m.n;
  return `<svg viewBox="0 0 120 140" class="badge ${earned ? 'on' : ''}" role="img" aria-label="${esc(m.short)} badge ${earned ? 'earned' : 'locked'}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset="1" stop-color="${g[1]}"/></linearGradient></defs>
  <path d="M38 92 26 136l20-10 12 14 8-46zM82 92l12 44-20-10-12 14-8-46z" fill="${earned ? '#C8102E' : '#c9cfdc'}"/><circle cx="60" cy="58" r="50" fill="url(#${id})"/><circle cx="60" cy="58" r="40" fill="${earned ? '#0b2a80' : '#b9c0d2'}"/>
  <text x="60" y="54" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-weight="800" font-size="30" fill="${earned ? '#f6d27a' : '#fff'}">${m.n === 0 ? 'S' : m.n}</text><text x="60" y="76" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="9" fill="#fff" letter-spacing=".5">${esc(m.short.toUpperCase()).slice(0, 14)}</text></svg>`; }
const FACTS = ['The London Underground, opened in 1863, is the oldest underground railway in the world.', 'English has borrowed words from more than 350 other languages.', 'If you stretched out the DNA in one human cell, it would be about 2 metres long.', 'Light from the Sun takes about 8 minutes to reach the Earth.', 'Your brain uses about 20% of your body’s energy, although it is only about 2% of your weight.', 'The Royal Society in London, founded in 1660, is one of the oldest science academies in the world.', 'The word “scientist” was invented in English in the 1830s.', 'Big Ben’s clock has been keeping time above the Thames since 1859.'];
/* ================= shared blocks ================= */
const UJ = `<svg class="uj" viewBox="0 0 60 30" aria-hidden="true"><clipPath id="u2"><rect width="60" height="30"/></clipPath><g clip-path="url(#u2)"><rect width="60" height="30" fill="#10264A"/><path d="M0 0l60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30M60 0L0 30" stroke="#C8102E" stroke-width="2"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></g></svg>`;
function starterArt() { return `<svg viewBox="0 0 400 300" style="width:100%;height:100%"><rect width="400" height="300" fill="#eaf3fd"/><g transform="translate(200 160)"><rect x="-120" y="-20" width="240" height="120" rx="12" fill="#10264A"/><rect x="-112" y="-28" width="224" height="120" rx="8" fill="#fbf3e4"/><path d="M0-28v120" stroke="#d9c7a3" stroke-width="3"/><circle cx="-56" cy="20" r="26" fill="#C8102E"/><path d="M-66 20h20M-56 10v20" stroke="#fff" stroke-width="5"/><rect x="26" y="-2" width="60" height="8" rx="4" fill="#D4AF37"/><rect x="26" y="16" width="48" height="8" rx="4" fill="#b8c4da"/><rect x="26" y="34" width="56" height="8" rx="4" fill="#b8c4da"/></g><text x="200" y="70" text-anchor="middle" font-family="Playfair Display,Georgia" font-weight="800" font-size="34" fill="#10264A">Starter</text></svg>`; }
function mcard(m) { const p = modPct(m); const im = modImg(m.n);
  if (!modOpen(m)) return `<div class="mcard locked"><div class="im">${im ? `<img src="${im}" alt="" loading="lazy">` : starterArt()}<span class="no">${m.n === 0 ? 'Starter' : 'Module ' + m.n}</span><span class="lockb">${ic('lock')}<b>Locked</b><small>Your teacher will open it</small></span></div><div class="bd"><h3>${esc(m.en)}</h3><div class="mute" style="font-size:14px">${m.topics.slice(0, 3).map(esc).join(' · ')}</div></div></div>`;
  return `<button class="mcard" data-go="m${m.n}"><div class="im">${im ? `<img src="${im}" alt="" loading="lazy">` : starterArt()}<span class="no">${m.n === 0 ? 'Starter' : 'Module ' + m.n}</span></div><div class="bd"><h3>${esc(m.en)}</h3><div class="mute" style="font-size:14px">${m.topics.slice(0, 3).map(esc).join(' · ')}</div><div class="bar"><i style="width:${p}%"></i></div><div class="explore"><span>Explore Module</span><span class="mute" style="font-weight:600">${p}% ${ic('arrow')}</span></div></div></button>`; }
function bindGo(r) { $$('[data-go]', r).forEach(b => b.addEventListener('click', () => go(b.dataset.go))); }

/* generic multiple choice block. items: {q, opts, a (index), why} */
function mcHTML(items, id, { tfd = false } = {}) {
  return `<div data-mc="${id}">${items.map((it, i) => { const opts = tfd ? ['True', 'False', "Doesn't say"] : it.sh; return `<div class="q" data-i="${i}"><div class="s">${i + 1}. ${esc(it.q)}</div><div class="opts">${opts.map(o => `<button type="button" class="opt" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`; }).join('')}
  <div class="act"><button class="btn red" data-chk>${ic('check')}Check Answer</button><button class="btn line hidden" data-retry>${ic('refresh')}Try Again</button></div><div data-res></div></div>`;
}
function prepMC(items) { return items.map(it => ({ ...it, sh: shuffle(it.opts) })); }
function bindMC(root, items, onScore, { tfd = false } = {}) {
  const ans = {}; let locked = false;
  $$('.q', root).forEach(q => $$('.opt', q).forEach(b => b.onclick = () => { if (locked) return; $$('.opt', q).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); ans[q.dataset.i] = b.dataset.v; }));
  $('[data-chk]', root).onclick = () => {
    if (Object.keys(ans).length < items.length && !confirmPartial(root)) return;
    locked = true; let s = 0;
    items.forEach((it, i) => { const right = tfd ? ({ T: 'True', F: 'False', DS: "Doesn't say" }[it.a]) : it.opts[it.a]; const q = $(`.q[data-i="${i}"]`, root); const v = ans[i];
      $$('.opt', q).forEach(b => { b.disabled = true; if (b.dataset.v === right) b.classList.add('right'); else if (b.dataset.v === v) b.classList.add('wrong'); });
      if (v === right) s++; else q.insertAdjacentHTML('beforeend', `<div class="why">${ic('x')} ${it.why ? esc(it.why) : 'Correct answer: <b>' + esc(right) + '</b>'}</div>`); });
    $('[data-res]', root).innerHTML = resultHTML(s, items.length); $('[data-chk]', root).classList.add('hidden'); $('[data-retry]', root).classList.remove('hidden'); onScore && onScore(s, items.length);
  };
  $('[data-retry]', root).onclick = () => { const fresh = tfd ? items : prepMC(items); root.outerHTML = mcHTML(fresh, root.dataset.mc, { tfd }); const nr = $(`[data-mc="${root.dataset.mc}"]`); bindMC(nr, fresh, onScore, { tfd }); };
}
function confirmPartial(root) { const r = $('[data-res]', root); if (r.dataset.warned) return true; r.dataset.warned = 1; r.innerHTML = `<p class="mute" style="margin-top:12px">Some questions are unanswered. Press “Check Answer” again to check anyway.</p>`; return false; }
function resultHTML(s, m) { const p = Math.round(s / m * 100); return `<div class="res"><b style="color:${p >= 80 ? 'var(--ok)' : p >= 50 ? '#b07d10' : 'var(--red)'}">${s}/${m}</b><div><b style="font-size:20px;font-family:Inter">${p >= 80 ? 'Excellent work!' : p >= 50 ? 'Good effort — review the explanations.' : 'Keep practising — read the rule and try again.'}</b><div class="mute">${p}% correct · your result is saved</div></div></div>`; }
const asItems = (arr) => arr.map(([q, opts, a, why]) => ({ q, opts, a, why }));

const hasGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } };
/* ================= HOME ================= */
let hero = null;
function viewHome(v) {
  const mods = MODULES.filter(m => m.n > 0);
  v.innerHTML = `<section class="hero" ${has(ASSETS.heroBg) ? `style="background:url(${ASSETS.heroBg}) center/cover"` : ''}>${has(ASSETS.heroBg) ? '' : UJ}<div class="wrap">
   <div><span class="kicker"><i></i>Grade 10 • Science Schools</span>
    <h1><span class="l1">Explore English.</span><span class="l2">Discover the World.</span></h1>
    <div class="sub">Language • Science • Technology • People</div>
    <p class="lead">Nine modules of your coursebook brought to life — interactive vocabulary, grammar, reading, listening and games in one beautiful learning space.</p>
    <div class="skills">${[['reading', 'Reading', 'book'], ['listening', 'Listening', 'ear'], ['speaking', 'Speaking', 'chat'], ['writing', 'Writing', 'pen']].map(([h, t, i]) => `<button class="skill" data-go="${h}"><span class="b">${ic(i)}</span>${t}</button>`).join('')}</div>
    <button class="btn red xl" data-go="modules">Start Learning ${ic('arrow')}</button>
   </div>
   <div class="stage3d" id="stage"><div class="fallback hidden" id="fb"></div>
    <div class="ctrls hidden" id="ctl"><button id="zo" aria-label="Zoom out">${ic('minus')}</button><button id="zi" aria-label="Zoom in">${ic('plus')}</button><button id="rs" aria-label="Reset view">${ic('refresh')}</button><span>Drag to rotate · click a landmark</span><button id="pic" aria-label="Back to the picture" title="Back to the picture">${ic('eye')}</button></div>
    <div class="ctrls" id="ctl2"><span>Tap a gold dot to learn more</span><button class="btn sm red" id="go3d">${ic('globe')}Explore in 3D</button></div></div>
  </div></section>
  <div class="ujline"></div>
  <section class="band spot"><div class="wrap"><div class="head"><div><span class="tag">Beyond the textbook</span><h2 style="margin-top:10px">English, seen from a new angle</h2></div></div>
   <div class="spotg">${who.kind === 'student' ? `<a class="spc sp-r" href="#m1-t1"><div class="spt"><small>Every topic · ✦ new</small><h3>Learn in a new way</h3><p>Every section has an innovative mode: Swipe Duel, Speed Reader, Shadowing Karaoke, Word Bomb, Boss Battle and more.</p><span class="explore"><span>Start Module 1</span>${ic('arrow')}</span></div><div class="spteams"><span style="--c:#d0101f">⇆ Swipe Duel</span><span style="--c:#1d3f9a">⚡ Speed Reader</span><span style="--c:#e0a81c">💣 Word Bomb</span><span style="--c:#16a5a0">⚔ Boss Battle</span></div></a>` : `<a class="spc sp-r" href="#reactor"><div class="spt"><small>Science × English</small><h3>English Reactor</h3><p>Words are built from elements — like molecules. Combine prefixes, roots and suffixes in a 3D reactor and discover 125 compounds.</p><span class="explore"><span>Enter the lab</span>${ic('arrow')}</span></div>
     <div class="spe"><span class="pe c-p" style="--c:#C8102E;--s:#fde5e8"><b>Un</b><span>un-</span></span><em>+</em><span class="pe c-r" style="--c:#1d4fb8;--s:#e3ecfb"><b>Bl</b><span>believe</span></span><em>+</em><span class="pe c-s" style="--c:#B5893A;--s:#fbf0d6"><b>Ab</b><span>-able</span></span><em>=</em><b class="spw">unbelievable</b></div></a>`}
    ${who.kind === 'student' ? `<a class="spc sp-b" href="#m1-escape"><div class="spt"><small>Every module · 8 minutes</small><h3>Escape Rooms</h3><p>You are locked in a laboratory, a volcano observatory, a space station… Open five padlocks with your English and escape!</p><span class="explore"><span>Try Module 1</span>${ic('arrow')}</span></div><div class="spteams"><span style="--c:#d0101f">🔒 5 padlocks</span><span style="--c:#1d3f9a">⏱ 8 minutes</span><span style="--c:#e0a81c">💡 3 hints</span><span style="--c:#16a5a0">⭐ 3 stars</span></div></a>` : `<a class="spc sp-b" href="#battle"><div class="spt"><small>Whole class · live</small><h3>Live Class Battle</h3><p>Students scan a QR code and answer on their phones. Four teams race their buses from Astana to London on the big screen.</p><span class="explore"><span>Start a battle</span>${ic('arrow')}</span></div>
     <div class="spteams"><span style="--c:#d0101f">▲ London Lions</span><span style="--c:#1d3f9a">◆ Oxford Owls</span><span style="--c:#e0a81c">● Astana Eagles</span><span style="--c:#16a5a0">■ Almaty Snow Leopards</span></div></a>`}</div></div></section>
  <section class="band"><div class="wrap"><div class="head"><div><span class="tag">Your coursebook</span><h2 style="margin-top:10px">Nine modules, nine worlds</h2></div><p>From DNA and natural disasters to robots and space — choose a module and start exploring.</p></div>
   <div class="rail">${mods.map(mcard).join('')}</div></div></section>
  <section class="band" style="padding-top:0"><div class="wrap"><div class="g3 today">${(() => { const all = MODULES.flatMap(m => m.vocab.map(w => [...w, m])); const d = Math.floor(Date.now() / 864e5); const w = all[d % all.length]; const f = FACTS[d % FACTS.length]; const ov = overall();
    return `<div class="card wod"><span class="tag">Word of the day</span><div class="between" style="margin-top:12px"><div><div class="serif" style="font-size:36px;font-weight:800">${esc(w[0])}</div><div class="mute">${esc(w[1])} · <span class="kz">${esc(w[2])}</span></div></div><button class="ava" style="background:var(--red)" data-sayw="${esc(w[0])}" aria-label="Listen">${ic('volume')}</button></div><p style="margin-top:12px;font-style:italic;color:#3e4d6c">“${esc(w[3])}”</p><a class="explore" style="margin-top:14px;text-decoration:none" href="#m${w[4].n}-vocabulary"><span>Module ${w[4].n} vocabulary</span>${ic('arrow')}</a></div>
    <div class="card fact"><span class="tag" style="color:#f6d27a">Did you know?</span><p class="serif" style="font-size:24px;line-height:1.35;margin-top:14px;color:#fff">${esc(f)}</p><div style="margin-top:auto;padding-top:16px;display:flex;gap:6px">${FACTS.map((_, i) => `<i style="width:${i === d % FACTS.length ? 22 : 8}px;height:8px;border-radius:9px;background:${i === d % FACTS.length ? '#f6d27a' : 'rgba(255,255,255,.3)'}"></i>`).join('')}</div></div>
    ${(() => { const m = MODULES.find(x => x.n > 0 && modOpen(x)) || M(1); const k = openTopics(m)[0] || 1; return `<div class="card cont"><span class="tag">Continue learning</span><div class="row" style="margin-top:14px;gap:14px;align-items:center">${modImg(m.n) ? `<img src="${modImg(m.n)}" alt="" style="width:96px;height:96px;border-radius:18px;object-fit:cover">` : ''}<div><div class="mute" style="font-size:13px">${m.n === 0 ? 'Starter' : 'Module ' + m.n} · Topic ${k}</div><b style="font-size:20px">${esc(m.topics[k - 1] || m.en)}</b></div></div><a class="btn sm red" style="margin-top:16px;text-decoration:none" href="#m${m.n}-t${k}">${ic('play')}Open the lesson</a></div>`; })()}</div>`; })()}</div></div></section>`;
  bindGo(v); $$('[data-sayw]', v).forEach(b => b.onclick = () => say(b.dataset.sayw, { rate: .9 }));
  const stage = $('#stage');
  const picture = () => { if (hero) { hero.dispose(); hero = null; } $('canvas', stage)?.remove(); $('.info', stage)?.remove(); $('#ctl').classList.add('hidden'); $('#ctl2').classList.remove('hidden'); const fb = $('#fb'); fb.classList.remove('hidden');
    fb.innerHTML = `<div class="heroimg" id="hi"><img src="${ASSETS.hero}" alt="An open book with a miniature London rising from its pages">${HOTS.map(([k, x, y]) => `<button class="hot" style="left:${x}%;top:${y}%" data-hot="${k}" aria-label="${esc(k)}"></button>`).join('')}</div>`;
    import('./london.js').then(({ INFO }) => $$('[data-hot]', fb).forEach(b => b.onclick = () => showInfo(stage, INFO[b.dataset.hot]))).catch(() => { });
    const hi = $('#hi', fb); const mv = e => { const r = stage.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; hi.style.transform = `perspective(1400px) rotateY(${x * 8}deg) rotateX(${-y * 6}deg) translate3d(${x * -14}px,${y * -10}px,0)`; };
    stage.onpointermove = settings.calm ? null : mv; stage.onpointerleave = () => hi.style.transform = ''; };
  cleanup.push(() => { hero && hero.dispose(); hero = null; });
  $('#ctl2').classList.add('hidden'); $('#ctl').classList.remove('hidden'); $('#pic').classList.add('hidden');
  start3d();
  function start3d() {
  const fallback = why => { $('#ctl').classList.add('hidden'); const fb = $('#fb'); fb.classList.remove('hidden');
    fb.innerHTML = has(ASSETS.hero) ? `<div class="heroimg"><img src="${ASSETS.hero}" alt="An open book with a miniature London rising from its pages"></div>` : heroSVG();
    $('#ctl2').classList.remove('hidden'); $('#ctl2').innerHTML = `<span>${why === 'lite' ? 'Light mode is on' : '3D is not available in this browser'}</span><button class="btn sm red" id="on3d">${ic('globe')}${why === 'lite' ? 'Turn on 3D' : 'Try 3D again'}</button>`;
    $('#on3d').onclick = () => { if (why === 'lite') { settings.lite = false; ls.set('a10d_settings', settings); } if (why === 'nogl') toast('Turn on “hardware acceleration” in your browser settings, or open the site in Chrome or Edge.'); $('#ctl2').classList.add('hidden'); fb.classList.add('hidden'); $('#ctl').classList.remove('hidden'); start3d(true); }; };
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  if (settings.lite && !arguments[0]) { fallback('lite'); return; }
  if (!gl) { fallback('nogl'); return; }
  const cv = document.createElement('canvas'); stage.prepend(cv);
  import('./london.js').then(({ createLondon }) => {
    if (!document.body.contains(cv)) return;
    try { hero = createLondon(cv, { reduce: settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches, onPick: (k, info) => showInfo(stage, info) }); }
    catch (e) { console.warn(e); cv.remove(); fallback('nogl'); return; }
    $('#zi').onclick = () => hero.zoom(.85); $('#zo').onclick = () => hero.zoom(1.18); $('#rs').onclick = () => hero.reset();
    cleanup.push(() => { hero && hero.dispose(); hero = null; });
  }).catch(e => { console.warn(e); cv.remove(); fallback('nogl'); });
  }
}
const HOTS = [['bigben', 32, 26], ['parliament', 19, 40], ['globe', 52, 16], ['eye', 76, 29], ['bridge', 66, 40], ['bus', 37, 58], ['phone', 18, 59], ['thames', 63, 63], ['tree', 10, 48], ['book', 43, 82]];
function showInfo(stage, info) {
  $('.info', stage)?.remove(); if (!info) return;
  stage.insertAdjacentHTML('beforeend', `<div class="info"><button class="x" aria-label="Close">${ic('x')}</button><span class="tag">${esc(info.s)}</span><h3 style="margin:8px 0 10px">${esc(info.t)}</h3><p style="font-size:15px;color:#3e4d6c">${esc(info.d)}</p><div class="pills">${info.w.map(w => `<span data-say="${esc(w)}">${ic('volume')} ${esc(w)}</span>`).join('')}</div><button class="btn sm line" style="margin-top:14px" data-sayall>${ic('volume')}Listen</button></div>`);
  const box = $('.info', stage); $('.x', box).onclick = () => box.remove();
  $$('[data-say]', box).forEach(s => s.onclick = () => say(s.dataset.say, { rate: .9 })); $('[data-sayall]', box).onclick = () => say(info.t + '. ' + info.d);
}
function heroSVG() { return `<svg viewBox="0 0 600 460" aria-label="An open book with London landmarks"><ellipse cx="300" cy="400" rx="250" ry="26" fill="#10264A" opacity=".12"/><path d="M60 330 300 380 540 330 540 350 300 400 60 350z" fill="#10264A"/><path d="M70 320 300 368 530 320 530 300 300 345 70 300z" fill="#fbf3e4" stroke="#D4AF37" stroke-width="2"/><path d="M90 300 300 345 510 300 300 270z" fill="#fff8ec"/><path d="M120 300 Q300 270 480 300" stroke="#5c9bd0" stroke-width="22" fill="none" opacity=".85"/><g fill="#D8C39A"><rect x="150" y="140" width="34" height="160"/><rect x="146" y="110" width="42" height="40"/></g><circle cx="167" cy="130" r="13" fill="#fbf7ea" stroke="#b8902e" stroke-width="3"/><path d="M146 110 167 60 188 110z" fill="#3c4f6e"/><rect x="196" y="230" width="110" height="60" fill="#D8C39A"/><circle cx="380" cy="215" r="70" fill="none" stroke="#fff" stroke-width="6"/><circle cx="380" cy="215" r="62" fill="none" stroke="#e5ecf5" stroke-width="2"/><g fill="#C8102E"><rect x="400" y="300" width="70" height="36" rx="6"/><rect x="330" y="292" width="16" height="40" rx="3"/></g><circle cx="300" cy="70" r="40" fill="#DCEEFF" stroke="#8fb9e0" stroke-width="2"/><ellipse cx="300" cy="70" rx="60" ry="14" fill="none" stroke="#D4AF37" stroke-width="2"/></svg>`; }

/* ================= MODULES ================= */
function viewModules(v) {
  const st = M(0);
  v.innerHTML = `<div class="wrap"><div class="ph"><span class="tag">Coursebook map</span><h1 style="font-size:clamp(40px,5vw,64px);margin-top:10px">Modules</h1><p>Every module follows your coursebook: vocabulary, reading, grammar, listening, speaking, writing, culture and a Progress Check at the end.</p></div>
  <button class="card" data-go="m0" style="display:flex;gap:22px;align-items:center;width:100%;text-align:left;border:0;margin:18px 0 26px;cursor:pointer"><div style="width:120px;flex:none;border-radius:18px;overflow:hidden">${starterArt()}</div><div style="flex:1"><span class="tag">Revision</span><h3 style="font-size:26px;margin:6px 0">Starter module</h3><p class="mute">${esc(st.desc)}</p></div><div class="mute" style="font-weight:700">${modPct(st)}% ${ic('arrow')}</div></button>
  <div class="mgrid">${MODULES.filter(m => m.n > 0).map(mcard).join('')}</div><div style="height:80px"></div></div>`;
  bindGo(v);
}

/* ================= MODULE PAGE ================= */
SECTIONS.escape = 'Escape Room'; MODULES.forEach(m => { if (!m.sections.includes('escape')) m.sections.splice(1, 0, 'escape'); });
const SEC_IC = { escape: 'lock', overview: 'grid', vocabulary: 'book', reading: 'book', grammar: 'pen', listening: 'ear', speaking: 'chat', writing: 'pen', culture: 'globe', curricular: 'flask', liu: 'target', check: 'trophy' };
function viewModule(v, m, sec) {
  if (!modOpen(m)) { toast('This module is locked. Your teacher will open it soon.'); location.hash = 'modules'; return; }
  const TT = TOPICS[m.n] || [], OT = openTopics(m);
  const tabs = ['overview', ...TT.map((_, i) => 't' + (i + 1)), ...['escape', 'check'].filter(x => m.sections.includes(x))];
  // old links like #m1-reading → the topic that contains reading
  if (!tabs.includes(sec.split('-')[0])) { const k = TT.findIndex(t => t.includes(sec) || (sec === 'grammar' && t.includes('g0'))); sec = k >= 0 ? 't' + (k + 1) + (sec === 'grammar' ? '-g0' : '-' + sec) : 'overview'; }
  let top = sec.split('-')[0], sub = sec.split('-')[1];
  if (/^t\d$/.test(top) && !OT.includes(+top.slice(1))) { top = 't' + OT[0]; sub = undefined; }
  const im = modImg(m.n);
  v.innerHTML = `<div class="wrap"><div class="mhead">
   <div><div class="crumbs"><a href="#modules">Modules</a> / <span>${m.n === 0 ? 'Starter' : 'Module ' + m.n}</span></div><span class="tag">${m.n === 0 ? 'Revision module' : 'Module ' + m.n + ' · pp. ' + m.pages}</span><h1 style="font-size:clamp(36px,4.4vw,62px);margin:12px 0 14px">${esc(m.en)}</h1><p style="font-size:17px;color:#3e4d6c">${esc(m.desc)}</p>
    <ul class="goals">${m.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
    <div class="row" style="margin-top:20px"><div class="bar" style="flex:1;max-width:280px"><i style="width:${modPct(m)}%"></i></div><b>${modPct(m)}%</b><span class="mute">complete</span></div></div>
   <div class="mvis" id="mvis">${im ? `<img src="${im}" alt="">` : starterArt()}${m.shape && !settings.lite ? `<button class="hint" id="v3d" style="border:0;cursor:pointer;font-weight:700;color:var(--navy)">${has(ASSETS.modules[m.n]) ? '◎ View 3D model' : 'Drag to rotate · scroll to zoom'}</button>` : ''}</div></div>
   <div class="tabs" id="tabs">${tabs.map(s => `<button data-s="${s}" class="${s === top ? 'on' : ''} ${/^t\d$/.test(s) ? 'ttab' : ''} ${/^t\d$/.test(s) && !OT.includes(+s.slice(1)) ? 'locked' : ''}">${/^t\d$/.test(s) && !OT.includes(+s.slice(1)) ? ic('lock') : ''}${/^t\d$/.test(s) ? `<span class="tn">${s.slice(1)}</span>${esc(m.topics[+s.slice(1) - 1])}` : ic(SEC_IC[s]) + SECTIONS[s]}${secDone(m, s) ? '<span class="d"></span>' : ''}</button>`).join('')}</div>
   <div class="panel" id="panel"></div></div>`;
  const open = (s, sb) => { history.replaceState(null, '', '#m' + m.n + (s === 'overview' ? '' : '-' + s + (sb ? '-' + sb : ''))); $$('#tabs button').forEach(x => x.classList.toggle('on', x.dataset.s === s)); stopSpeech(); if (/^t\d$/.test(s)) renderTopic($('#panel'), m, +s.slice(1), sb, open); else renderSection($('#panel'), m, s); };
  $$('#tabs button').forEach(b => b.onclick = () => { if (b.classList.contains('locked')) return toast('This topic is locked. Your teacher will open it soon.'); open(b.dataset.s); });
  open(top, sub);
  const live = () => {
    import('./3d.js').then(async ({ createViewer }) => {
      const box = $('#mvis'); if (!box) return; const cv = document.createElement('canvas'); cv.style.opacity = 0; box.appendChild(cv);
      let vw; try { vw = createViewer(cv, { bg: m.color, bloom: .35 }); } catch (e) { cv.remove(); return; }
      cleanup.push(() => vw.dispose());
      try { await vw.show(m.shape, m.color); if (!document.body.contains(cv)) return; vw.start(); cv.style.transition = 'opacity .6s'; cv.style.opacity = 1; const b = $('#v3d'); if (b) { b.textContent = 'Drag to rotate · scroll to zoom'; b.style.pointerEvents = 'none'; } } catch (e) { cv.remove(); }
    }).catch(() => { });
  };
  if (m.shape && !settings.lite) { if (has(ASSETS.modules[m.n])) $('#v3d').onclick = live; else live(); }
}

/* ---- every module is split into its textbook topics; each topic holds its own sections ---- */
const TOPICS = {
  0: [['vocabulary'], ['g0'], ['g1']],
  1: [['reading', 'g0', 'culture'], ['vocabulary', 'curricular'], ['g2', 'writing'], ['g1', 'speaking', 'liu'], ['listening']],
  2: [['vocabulary', 'g0', 'culture'], ['curricular', 'g2', 'writing'], ['reading', 'g1', 'speaking'], ['listening', 'liu']],
  3: [['vocabulary', 'g0'], ['listening', 'g1'], ['reading', 'speaking', 'liu'], ['culture', 'curricular', 'writing']],
  4: [['vocabulary', 'g2', 'culture', 'curricular'], ['reading', 'listening', 'g0'], ['g1', 'speaking', 'writing', 'liu']],
  5: [['vocabulary', 'g0'], ['speaking', 'g1'], ['listening'], ['reading', 'writing']],
  6: [['vocabulary', 'reading', 'g0', 'curricular'], ['listening', 'g1', 'speaking'], ['writing', 'g2', 'culture', 'liu']],
  7: [['vocabulary', 'culture', 'g2'], ['g0', 'speaking'], ['listening'], ['reading', 'curricular', 'g1'], ['writing', 'liu']],
  8: [['vocabulary', 'culture', 'g0'], ['g1', 'speaking', 'liu'], ['reading', 'listening'], ['curricular', 'writing', 'g2']],
  9: [['vocabulary', 'listening', 'culture', 'g2'], ['g0', 'speaking'], ['reading', 'curricular'], ['g1', 'writing', 'liu']]
};
function topicItems(m, k) { return ((TOPICS[m.n] || [])[k - 1] || []).filter(x => /^g\d$/.test(x) ? m.grammar && m.grammar[+x.slice(1)] : m.sections.includes(x)); }
const itemLabel = (m, x) => /^g\d$/.test(x) ? 'Grammar: ' + m.grammar[+x.slice(1)].t : SECTIONS[x];
const itemIcon = x => /^g\d$/.test(x) ? 'pen' : SEC_IC[x];
function renderTopic(el, m, k, sub, open) {
  const items = topicItems(m, k), N = (TOPICS[m.n] || []).length; if (!items.includes(sub)) sub = items[0];
  const name = m.topics[k - 1] || 'Topic ' + k;
  el.innerHTML = `<div class="tophead"><div class="tnum"><small>Topic</small><b>${k}</b><span>of ${N}</span></div><div class="tinfo"><span class="tag">${m.n === 0 ? 'Starter' : 'Module ' + m.n} · Topic ${k}</span><h2>${esc(name)}</h2>
     <div class="tsteps" id="tsteps">${items.map((x, i) => `<button data-x="${x}" class="${x === sub ? 'on' : ''}"><i>${i + 1}</i>${ic(itemIcon(x))}<span>${esc(itemLabel(m, x))}</span>${secDone(m, x) ? `<b class="ok">${ic('check')}</b>` : ''}</button>`).join('')}</div></div></div>
   <div id="tpanel"></div>
   <div class="tnav">${k > 1 ? `<button class="btn line" data-go="${k - 1}">${ic('arrow')}<span>Topic ${k - 1}: ${esc(m.topics[k - 2] || '')}</span></button>` : '<span></span>'}${k < N && openTopics(m).includes(k + 1) ? `<button class="btn red" data-go="${k + 1}"><span>Next topic: ${esc(m.topics[k] || '')}</span>${ic('arrow')}</button>` : (m.sections.includes('check') ? `<button class="btn red" data-chk="1"><span>Progress Check</span>${ic('trophy')}</button>` : '')}</div>`;
  const show = x => { sub = x; history.replaceState(null, '', '#m' + m.n + '-t' + k + '-' + x); $$('#tsteps button', el).forEach(b => b.classList.toggle('on', b.dataset.x === x)); stopSpeech(); const p = $('#tpanel', el); p.innerHTML = ''; delete p.dataset.inner; delete p.dataset.done; p.className = ''; renderSection(p, m, x); };
  $$('#tsteps button', el).forEach(b => b.onclick = () => show(b.dataset.x));
  $$('[data-go]', el).forEach(b => b.onclick = () => { open('t' + b.dataset.go); scrollTo({ top: $('#tabs').getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' }); });
  $$('[data-chk]', el).forEach(b => b.onclick = () => open('check'));
  show(sub);
}
function markTab(m) { $$('#tabs button').forEach(b => { const s = b.dataset.s; if (secDone(m, s) && !$('.d', b)) b.insertAdjacentHTML('beforeend', '<span class="d"></span>'); }); }
const innovPref = {};
function renderSection(el, m, s) {
  const gm = /^g(\d)$/.exec(s), iks = gm ? 'grammar' : s;
  if (INNOV[iks] && !el.dataset.inner) {
    const I = INNOV[iks]; let mode = innovPref[iks] || 'c';
    el.innerHTML = `<div class="ibar"><div class="iseg"><button data-x="c">${ic(SEC_IC[iks])}Classic</button><button data-x="i" class="inn"><span class="ii">${I.icon}</span>${esc(I.name)}<em>NEW</em></button></div><p>${esc(I.tag)}</p></div><div id="isub"></div>`;
    const sub = $('#isub', el); sub.dataset.inner = 1;
    const show = x => { mode = innovPref[iks] = x; $$('.iseg button', el).forEach(b => b.classList.toggle('on', b.dataset.x === x)); stopSpeech(); sub.innerHTML = ''; delete sub.dataset.done;
      if (x === 'i') renderInnov(sub, gm ? { ...m, grammar: [m.grammar[+gm[1]]] } : m, iks, { $, $$, esc, ic, say, stopSpeech, toast, cleanup, has, modImg, getDict: () => DICT }); else renderSection(sub, m, s); };
    $$('.iseg button', el).forEach(b => b.onclick = () => show(b.dataset.x)); show(mode); return;
  }
  const after = () => markTab(m);
  if (s === 'overview') return secOverview(el, m);
  if (s === 'escape') return secEscape(el, m, { $, $$, esc, ic, say, toast, modImg, cleanup }, (sc, mx) => { done(m.n, 'esc', sc, mx); after(); });
  if (s === 'vocabulary') return secVocab(el, m, after);
  if (s === 'reading') return secReading(el, m, after);
  if (s === 'grammar') return secGrammar(el, m, 0, after);
  if (gm) { el.classList.add('onlyone'); return secGrammar(el, m, +gm[1], after); }
  if (s === 'listening') return secListening(el, m, after);
  if (s === 'speaking') return secSpeaking(el, m, after);
  if (s === 'writing') return secWriting(el, m, after);
  if (s === 'culture' || s === 'curricular') return secArticle(el, m, s, after);
  if (s === 'liu') return secLiu(el, m, after);
  if (s === 'check') return secCheck(el, m, after);
}
function secOverview(el, m) {
  el.innerHTML = `<div class="g2"><div class="card"><span class="tag">In this module</span><h2 style="font-size:30px;margin:10px 0 14px">Topics</h2><div class="pills">${m.topics.map((t, i) => `<a href="#m${m.n}-t${i + 1}" style="text-decoration:none"><b style="color:var(--red)">${i + 1}</b> ${esc(t)}</a>`).join('')}</div>
   ${m.grammar ? `<h3 style="margin:24px 0 8px">Grammar</h3><div class="pills">${m.grammar.map(g => `<span style="cursor:default">${esc(g.t)}</span>`).join('')}</div>` : ''}
   ${m.writing ? `<h3 style="margin:24px 0 8px">Writing</h3><p class="mute">${esc(m.writing.type)}</p>` : ''}</div>
   ${who.kind === 'student' ? `<div class="card kitpromo"><span class="tag">Challenge</span><h2 style="font-size:30px;margin:10px 0 6px">Can you escape?</h2><p class="mute">Open five padlocks with your English and escape from the ${esc(m.short)} room!</p><div class="kpl"><a href="#m${m.n}-escape"><span class="b">${ic('lock')}</span><span><b>Escape Room</b><small>8 minutes · 5 padlocks</small></span>${ic('arrow')}</a>${m.sections.includes('check') ? `<a href="#m${m.n}-check"><span class="b">${ic('trophy')}</span><span><b>Progress Check</b><small>Classic test or Boss Battle</small></span>${ic('arrow')}</a>` : ''}</div></div></div>` : `<div class="card kitpromo"><span class="tag">Lesson Kit</span><h2 style="font-size:30px;margin:10px 0 6px">Ready for your lesson</h2><p class="mute">Materials for this module to print, share or show on the projector.</p>
    <div class="kpl">${[['ws', 'pen', 'Differentiated tasks', 'Levels A · B · C with answer key'], ['info', 'chart', 'Infographic poster', 'A4 colour poster with QR code'], ['video', 'play', 'Video lesson', 'Animated, narrated, downloadable']].map(([k, i, t, d]) => `<a href="#kit-${m.n}-${k}"><span class="b">${ic(i)}</span><span><b>${t}</b><small>${d}</small></span>${ic('arrow')}</a>`).join('')}</div></div></div>`}`;
  const right = el.querySelector('.kitpromo'); if (right) { const w = document.createElement('div'); w.className = 'ovr'; right.before(w); w.append(right);
    const nv = m.vocab.length, ng = (m.grammar || []).length;
    w.insertAdjacentHTML('beforeend', `<div class="card kitpromo studyt"><span class="tag">Study tools</span><h2 style="font-size:28px;margin:10px 0 6px">Grammar & Vocabulary</h2><p class="mute">All the grammar and words of this module in one place.</p>
      <div class="kpl">${ng ? `<a href="#grammar-${m.n}"><span class="b">${ic('pen')}</span><span><b>Grammar Lab</b><small>${ng} grammar topic${ng > 1 ? 's' : ''} · rules, examples, exercises</small></span>${ic('arrow')}</a>` : ''}<a href="#vocabulary-${m.n}"><span class="b">${ic('book')}</span><span><b>Vocabulary</b><small>${nv} words · flashcards with sound and Kazakh</small></span>${ic('arrow')}</a></div></div>`); }
}

/* ---------- vocabulary ---------- */
function fcHTML(w, n) { const [word, ipa, kz, ex] = w; return `<button class="fc" data-w="${esc(word)}"><div class="in"><div class="f">${P.words[word] ? '<span class="known">learned</span>' : ''}<span class="say" data-say="${esc(word)}" role="button" aria-label="Listen">${ic('volume')}</span><span class="pic">${ic(WORD_ICON[word] || 'book')}</span><span class="w">${esc(word)}</span><span class="ipa">${esc(ipa)}</span><span class="mute" style="font-size:12px">Tap to flip</span></div><div class="bk"><span class="say" data-say="${esc(ex)}" role="button" aria-label="Listen to the example">${ic('volume')}</span><span class="mute" style="color:#aebbd6;font-size:12px">Kazakh</span><span class="t kz">${esc(kz)}</span><span class="ex">“${esc(ex)}”</span><span class="pills"><span data-know="${esc(word)}" style="background:rgba(255,255,255,.1);color:#fff;box-shadow:none">${P.words[word] ? '✓ Learned' : 'I know this word'}</span></span></div></div></button>`; }
function hubBind(el, onHub) { if (onHub) $$('[data-hubm]', el).forEach(b => b.onclick = () => onHub(+b.dataset.hubm)); }
function secVocab(el, m, after, hub, onHub) {
  let mode = 'cards';
  const draw = () => {
    el.innerHTML = `${hub || ''}<div class="between"><div><span class="tag">Module ${m.n === 0 ? 'Starter' : m.n} vocabulary</span><h2 style="font-size:30px;margin-top:8px">Interactive vocabulary</h2></div><span class="mute">${m.vocab.filter(w => P.words[w[0]]).length} / ${m.vocab.length} learned</span></div>
     <div class="modes">${[['cards', 'Flashcards'], ['match', 'Match the words'], ['choose', 'Choose the translation'], ['listen', 'Listen and select'], ['letters', 'Missing letters']].map(([k, t]) => `<button data-mode="${k}" class="${k === mode ? 'on' : ''}">${t}</button>`).join('')}</div><div id="vbox"></div>`;
    $$('[data-mode]', el).forEach(b => b.onclick = () => { mode = b.dataset.mode; draw(); });
    const box = $('#vbox', el);
    if (mode === 'cards') { box.innerHTML = `<div class="g4">${m.vocab.map(w => fcHTML(w, m.n)).join('')}</div>`; bindCards(box); }
    else vocabGame(box, m, mode, after);
    hubBind(el, onHub);
  };
  draw();
}
function bindCards(box) {
  $$('.fc', box).forEach(c => c.addEventListener('click', e => {
    const s = e.target.closest('[data-say]'); if (s) { e.stopPropagation(); say(s.dataset.say, { rate: .9 }); return; }
    const k = e.target.closest('[data-know]'); if (k) { e.stopPropagation(); P.words[k.dataset.know] = 1; saveP(); k.textContent = '✓ Learned'; return; }
    c.classList.toggle('flip');
  }));
}
function vocabGame(box, m, mode, after) {
  const V = m.vocab;
  if (mode === 'match') {
    const L = shuffle(V), R = shuffle(V); let sel = null, ok = 0, tries = 0;
    box.innerHTML = `<p class="mute" style="margin-bottom:14px">Match each English word with its Kazakh translation.</p><div class="pairs" id="pr"><div class="stack" style="gap:10px">${L.map(w => `<button data-l="${esc(w[0])}">${esc(w[0])}</button>`).join('')}</div><div class="stack" style="gap:10px">${R.map(w => `<button data-r="${esc(w[0])}" class="kz">${esc(w[2])}</button>`).join('')}</div></div><div id="mres"></div>`;
    $$('[data-l]', box).forEach(b => b.onclick = () => { $$('[data-l]', box).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b; });
    $$('[data-r]', box).forEach(b => b.onclick = () => { if (!sel) return; tries++; if (sel.dataset.l === b.dataset.r) { sel.classList.add('done'); b.classList.add('done'); P.words[b.dataset.r] = 1; ok++; sel = null; if (ok === V.length) { const s = Math.max(0, V.length - (tries - V.length)); done(m.n, 'v', s, V.length); saveP(); $('#mres', box).innerHTML = resultHTML(s, V.length) + `<div class="act"><button class="btn line" id="again">${ic('refresh')}Try Again</button></div>`; $('#again', box).onclick = () => vocabGame(box, m, mode, after); after(); } } else { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 400); } });
    return;
  }
  const qs = shuffle(V).slice(0, 8).map(w => ({ w, opts: shuffle([w, ...pick(V.filter(x => x !== w), 3)]) }));
  let i = 0, s = 0;
  const next = () => {
    if (i >= qs.length) { done(m.n, 'v', s, qs.length); after(); box.innerHTML = resultHTML(s, qs.length) + `<div class="act"><button class="btn line" id="again">${ic('refresh')}Try Again</button></div>`; $('#again', box).onclick = () => vocabGame(box, m, mode, after); return; }
    const { w, opts } = qs[i];
    if (mode === 'letters') {
      const word = w[0], hide = new Set(pick([...word.keys()].filter(k => /[a-z]/i.test(word[k])), Math.max(1, Math.round(word.replace(/\W/g, '').length * .4))));
      box.innerHTML = `<div class="card" style="max-width:640px"><div class="between"><span class="mute">Question ${i + 1} of ${qs.length}</span><b>Score ${s}</b></div><p class="mute" style="margin-top:14px">Kazakh: <b class="kz" style="color:var(--navy)">${esc(w[2])}</b></p><div class="bigq" style="letter-spacing:.12em">${[...word].map((c, k) => hide.has(k) ? '_' : esc(c)).join('')}</div><input class="inp" id="lt" placeholder="Type the full word" autocomplete="off"><div class="act"><button class="btn red" id="ok">${ic('check')}Check Answer</button><button class="btn line" id="hint">${ic('volume')}Hint</button></div><div id="fb2"></div></div>`;
      $('#lt', box).focus(); $('#hint', box).onclick = () => say(word, { rate: .85 });
      const check = () => { const v = norm($('#lt', box).value); const good = v === norm(word); $('#lt', box).classList.add(good ? 'right' : 'wrong'); if (good) { s++; P.words[word] = 1; } $('#fb2', box).innerHTML = `<div class="why ${good ? 'ok' : ''}">${good ? 'Correct!' : 'The word is <b>' + esc(word) + '</b>'}</div>`; $('#ok', box).textContent = 'Next'; $('#ok', box).onclick = () => { i++; next(); }; };
      $('#ok', box).onclick = check; $('#lt', box).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#ok', box).click(); } };
      return;
    }
    const prompt = mode === 'choose' ? `<div class="bigq">${esc(w[0])}</div><p class="mute">Choose the correct Kazakh translation.</p>` : `<button class="btn red" id="play">${ic('volume')}Play the word</button><p class="mute" style="margin-top:12px">Listen and choose the word you hear.</p>`;
    box.innerHTML = `<div class="card" style="max-width:640px"><div class="between"><span class="mute">Question ${i + 1} of ${qs.length}</span><b>Score ${s}</b></div><div style="margin:14px 0">${prompt}</div><div class="opts">${opts.map(o => `<button class="opt ${mode === 'choose' ? 'kz' : ''}" data-v="${esc(o[0])}">${esc(mode === 'choose' ? o[2] : o[0])}</button>`).join('')}</div></div>`;
    if (mode === 'listen') { $('#play', box).onclick = () => say(w[0], { rate: .85 }); setTimeout(() => say(w[0], { rate: .85 }), 250); }
    $$('.opt', box).forEach(b => b.onclick = () => { $$('.opt', box).forEach(x => { x.disabled = true; if (x.dataset.v === w[0]) x.classList.add('right'); }); if (b.dataset.v === w[0]) { s++; P.words[w[0]] = 1; } else b.classList.add('wrong'); setTimeout(() => { i++; next(); }, 900); });
  };
  next();
}

/* ---------- reading ---------- */
function linkWords(text, m) {
  const vmap = {}; m.vocab.forEach(w => vmap[w[0].toLowerCase()] = w[2]);
  return esc(text).replace(/[A-Za-z’'-]+/g, t => { const k = t.toLowerCase().replace(/[’']s$/, ''); const tr = vmap[k] || GLOSS[k] || vmap[k.replace(/s$/, '')] || GLOSS[k.replace(/s$/, '')]; return tr ? `<span class="wd ${vmap[k] || vmap[k.replace(/s$/, '')] ? 'v' : ''}" data-tr="${esc(tr)}" data-wd="${esc(t)}">${t}</span>` : t; });
}
function bindGloss(root) {
  let pop = null; const hide = () => { pop && pop.remove(); pop = null; };
  $$('.wd', root).forEach(w => w.onclick = e => { hide(); pop = document.createElement('div'); pop.className = 'pop'; pop.innerHTML = `<b>${esc(w.dataset.wd)}</b><br><span class="kz">${esc(w.dataset.tr)}</span>`; document.body.appendChild(pop); const r = w.getBoundingClientRect(); pop.style.left = Math.min(innerWidth - 270, r.left) + 'px'; pop.style.top = (r.bottom + 8) + 'px'; say(w.dataset.wd, { rate: .9 }); e.stopPropagation(); setTimeout(hide, 3200); });
  const off = () => hide(); document.addEventListener('click', off); cleanup.push(() => { document.removeEventListener('click', off); hide(); });
}
function secReading(el, m, after, hub, onHub) {
  const R = m.reading; const scores = {};
  const tasks = [];
  tasks.push(['tfd', 'True / False / Doesn’t say', mcHTML(R.tfd.map(([q, a]) => ({ q, a })), 'tfd' + m.n, { tfd: true })]);
  const mcItems = prepMC(asItems(R.mc)); tasks.push(['mc', 'Multiple choice', mcHTML(mcItems, 'mc' + m.n)]);
  if (R.gaps) tasks.push(['gaps', 'Missing sentences', `<p class="mute">Choose the sentence that fits each gap. One sentence is extra.</p><div class="text" style="margin:12px 0;line-height:1.8">${esc(R.gaps.text).replace(/\[(\d)\]/g, (_, d) => `<select class="inp" data-gap="${d - 1}" style="display:inline-block;width:auto;min-height:38px;margin:4px 0"><option value="">— gap ${d} —</option>${R.gaps.opts.map((o, i) => `<option value="${i}">${String.fromCharCode(65 + i)}</option>`).join('')}</select>`)}</div><ol type="A" style="display:grid;gap:6px">${R.gaps.opts.map(o => `<li>${esc(o)}</li>`).join('')}</ol><div class="act"><button class="btn red" id="gchk">${ic('check')}Check Answer</button></div><div id="gres"></div>`]);
  if (R.headings) tasks.push(['head', 'Matching headings', `<p class="mute">Match each paragraph with the best heading.</p>${R.headings.paras.map((p, i) => `<div class="q"><div class="s" style="font-weight:500">${i + 1}. ${esc(p)}</div><select class="inp" data-h="${i}" style="max-width:340px"><option value="">— choose a heading —</option>${R.headings.opts.map((o, k) => `<option value="${k}">${esc(o)}</option>`).join('')}</select></div>`).join('')}<div class="act"><button class="btn red" id="hchk">${ic('check')}Check Answer</button></div><div id="hres"></div>`]);
  tasks.push(['open', 'Comprehension question', `<p style="font-weight:600">${esc(R.open[0])}</p><textarea class="inp" style="min-height:110px;margin-top:10px" id="opn" placeholder="Write your answer…"></textarea><div class="act"><button class="btn red" id="ochk">${ic('eye')}Compare with a model answer</button></div><div id="ores"></div>`]);
  el.innerHTML = `${hub || ''}<div class="mag"><article class="article"><div class="between"><span class="kind">${esc(R.kind)}</span><button class="btn sm line" id="lsn">${ic('volume')}Listen</button></div><h2>${esc(R.title)}</h2><div class="tx">${linkWords(R.text, m)}</div><p class="mute" style="font-size:13px;margin-top:18px">${SECTION_INFO.reading}</p></article>
   <div class="stack">${tasks.map(([k, t, h]) => `<div class="card" data-task="${k}"><span class="tag">${t}</span><div style="margin-top:8px">${h}</div></div>`).join('')}</div></div>`;
  bindGloss(el);
  let ctl = null; $('#lsn', el).onclick = () => { if (ctl) { ctl.stop(); ctl = null; $('#lsn', el).innerHTML = ic('volume') + 'Listen'; return; } $('#lsn', el).innerHTML = ic('pause') + 'Stop'; ctl = say(R.text, { rate: .95, onEnd: () => { ctl = null; const b = $('#lsn', el); if (b) b.innerHTML = ic('volume') + 'Listen'; } }); };
  const total = () => { const v = Object.values(scores); if (v.length >= (R.gaps || R.headings ? 3 : 2)) { const s = v.reduce((a, b) => a + b[0], 0), mx = v.reduce((a, b) => a + b[1], 0); done(m.n, 'r', s, mx); after(); } };
  const tf = R.tfd.map(([q, a]) => ({ q, a })); bindMC($('[data-mc="tfd' + m.n + '"]', el), tf, (s, mx) => { scores.tfd = [s, mx]; total(); }, { tfd: true });
  bindMC($('[data-mc="mc' + m.n + '"]', el), mcItems, (s, mx) => { scores.mc = [s, mx]; total(); });
  if (R.gaps) $('#gchk', el).onclick = () => { let s = 0; $$('[data-gap]', el).forEach(g => { const ok = +g.value === R.gaps.answer[+g.dataset.gap] && g.value !== ''; g.classList.add(ok ? 'right' : 'wrong'); if (ok) s++; }); $('#gres', el).innerHTML = resultHTML(s, R.gaps.answer.length); scores.gaps = [s, R.gaps.answer.length]; total(); };
  if (R.headings) $('#hchk', el).onclick = () => { let s = 0; $$('[data-h]', el).forEach(g => { const ok = g.value !== '' && +g.value === R.headings.answer[+g.dataset.h]; g.classList.add(ok ? 'right' : 'wrong'); if (ok) s++; }); $('#hres', el).innerHTML = resultHTML(s, R.headings.answer.length); scores.head = [s, R.headings.answer.length]; total(); };
  hubBind(el, onHub);
  $('#ochk', el).onclick = () => { if (words($('#opn', el).value) < 3) { toast('Write a short answer first'); return; } $('#ores', el).innerHTML = `<div class="why ok"><b>Model answer:</b> ${esc(R.open[1])}</div>`; };
}

/* ---------- grammar ---------- */
function grammarTopicHTML(m, i) {
  const g = m.grammar[i];
  return `<div class="card"><span class="tag">${m.n === 0 ? 'Starter' : 'Module ' + m.n} · Grammar</span><h2 style="font-size:32px;margin:10px 0 12px">${esc(g.t)}</h2>
   <div class="glass" style="padding:18px 20px"><b>Explanation.</b> ${esc(g.expl)}</div>
   <table class="rule"><thead><tr><th>Rule / form</th><th>Example</th></tr></thead><tbody>${g.rows.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>
   <h3 style="margin:26px 0 4px">Practice</h3><div id="gx"></div></div>`;
}
function secGrammar(el, m, i, after, hub, onHub) {
  el.innerHTML = `${hub || ''}<div class="glab"><div class="tlist">${m.grammar.map((g, k) => `<button class="tbtn ${k === i ? 'on' : ''}" data-k="${k}"><span>${esc(g.t)}</span>${P.act[m.n + ':g' + k] ? `<span style="color:var(--ok)">${ic('check')}</span>` : ic('arrow')}</button>`).join('')}</div><div id="gt"></div></div>`;
  $$('.tbtn', el).forEach(b => b.onclick = () => secGrammar(el, m, +b.dataset.k, after, hub, onHub));
  hubBind(el, onHub);
  $('#gt', el).innerHTML = grammarTopicHTML(m, i);
  const items = prepMC(asItems(m.grammar[i].ex));
  $('#gx', el).innerHTML = mcHTML(items, 'g' + m.n + i);
  bindMC($(`[data-mc="g${m.n}${i}"]`, el), items, (s, mx) => { done(m.n, 'g' + i, s, mx); after && after(); });
}

/* ---------- listening ---------- */
function secListening(el, m, after, hub, onHub) {
  const L = m.listening; const items = prepMC(asItems(L.q)); let ctl = null, playing = false, paused = false, rate = 1;
  el.innerHTML = `${hub || ''}<div class="g2" style="grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)"><div class="studio" id="st"><div class="between"><span class="badge">${esc(L.kind)}</span><span class="mute" style="font-size:13px">Listening Studio</span></div>
    <h2 style="font-size:30px;margin:14px 0 6px;color:#fff">${esc(L.title)}</h2><p class="mute" style="font-size:13px">${SECTION_INFO.listening}</p>
    <div class="eq">${Array.from({ length: 28 }, (_, i) => `<i style="animation-delay:${(i % 7) * .11}s"></i>`).join('')}</div>
    <div class="pbar" id="pb"><i></i></div><div class="between mute" style="font-size:12px;margin-top:6px"><span id="pt">0%</span><span>${words(L.script)} words</span></div>
    <div class="row" style="margin-top:18px;gap:12px"><button class="sbtn s" id="rp" aria-label="Replay">${ic('replay')}</button><button class="sbtn" id="pp" aria-label="Play">${ic('play')}</button>
     <select class="speed" id="sp" aria-label="Playback speed"><option value=".75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option></select>
     <button class="btn sm" id="tr" style="background:rgba(255,255,255,.1)">${ic('eye')}Transcript</button></div>
    <div class="transcript hidden" id="tx">${esc(L.script)}</div></div>
   <div class="card"><span class="tag">Listening questions</span><div style="margin-top:8px">${mcHTML(items, 'l' + m.n)}</div></div></div>`;
  const st = $('#st', el), pb = $('#pb i', el), pt = $('#pt', el), pp = $('#pp', el);
  const prog = p => { pb.style.width = (p * 100) + '%'; pt.textContent = Math.round(p * 100) + '%'; };
  const setBtn = () => { pp.innerHTML = ic(playing && !paused ? 'pause' : 'play'); st.classList.toggle('playing', playing && !paused); };
  const start = () => { playing = true; paused = false; setBtn(); prog(0); ctl = say(L.script, { rate, onProg: prog, onEnd: () => { playing = false; paused = false; setBtn(); } }); };
  pp.onclick = () => { if (!playing) return start(); if (paused) { ctl.resume(); paused = false; } else { ctl.pause(); paused = true; } setBtn(); };
  $('#rp', el).onclick = start; $('#sp', el).onchange = e => { rate = +e.target.value; if (playing) start(); };
  $('#tr', el).onclick = () => $('#tx', el).classList.toggle('hidden'); hubBind(el, onHub);
  bindMC($(`[data-mc="l${m.n}"]`, el), items, (s, mx) => { done(m.n, 'l', s, mx); after && after(); });
}

/* ---------- speaking ---------- */
function secSpeaking(el, m, after, hub, onHub) {
  el.innerHTML = `${hub || ''}<div class="stack">${m.speaking.map(([t, p], i) => { const key = m.n + ':' + i; return `<div class="card" data-sp="${i}"><div class="g2" style="grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);align-items:start"><div><span class="tag">${esc(t)}</span><p style="font-size:18px;font-weight:600;margin-top:10px">${esc(p)}</p><button class="btn sm line" style="margin-top:14px" data-hear="${i}">${ic('volume')}Hear the task</button></div>
   <div><div class="row"><button class="mic" data-mic="${i}" aria-label="Speak your answer">${ic('mic')}</button><div><b>Speak your answer</b><div class="mute" style="font-size:13px" data-ms="${i}">${DICT ? 'Press the microphone and speak. Your words appear below.' : 'Voice input is not available here — type your answer instead.'}</div></div></div>
   <textarea class="inp" style="min-height:120px;margin-top:12px" data-ta="${i}" placeholder="Your answer…">${esc(P.speaking[key] || '')}</textarea><div class="act"><button class="btn red sm" data-save="${i}">${ic('check')}Save answer</button><span class="counter" data-cnt="${i}">${words(P.speaking[key] || '')} words</span></div></div></div></div>`; }).join('')}
   <div class="glass"><b>Useful phrases.</b> <span class="mute">In my opinion… · I’d say that… · On the one hand… on the other hand… · What do you think about…? · I couldn’t agree more. · I see your point, but…</span></div></div>`;
  let active = null; hubBind(el, onHub);
  $$('[data-hear]', el).forEach(b => b.onclick = () => say(m.speaking[+b.dataset.hear][1]));
  $$('[data-ta]', el).forEach(t => t.oninput = () => { $(`[data-cnt="${t.dataset.ta}"]`, el).textContent = words(t.value) + ' words'; });
  $$('[data-save]', el).forEach(b => b.onclick = () => { const i = b.dataset.save, t = $(`[data-ta="${i}"]`, el).value.trim(); if (words(t) < 5) { toast('Say or write at least a few sentences'); return; } P.speaking[m.n + ':' + i] = t; done(m.n, 's', Object.keys(P.speaking).filter(k => k.startsWith(m.n + ':')).length, m.speaking.length); after && after(); toast('Answer saved'); });
  $$('[data-mic]', el).forEach(b => b.onclick = () => {
    const i = b.dataset.mic, ta = $(`[data-ta="${i}"]`, el), ms = $(`[data-ms="${i}"]`, el);
    if (!DICT) { ta.focus(); return; }
    if (active === i) { DICT.stop().catch(() => { }); return; }
    const base = ta.value ? ta.value.trim() + ' ' : ''; let finals = '';
    DICT.start().then(() => { }).catch(err => { ms.textContent = (err && err.code === 'not_granted') ? 'Microphone permission was not given — please type instead.' : 'Voice input could not start — please type instead.'; active = null; b.classList.remove('live'); });
    active = i; b.classList.add('live'); ms.textContent = 'Listening… press again to stop.';
    try { DICT.onPartial(({ text }) => { ta.value = base + finals + text; }); DICT.onFinal(({ text }) => { finals += text + ' '; ta.value = base + finals; ta.dispatchEvent(new Event('input')); }); DICT.onState(({ state }) => { if (state === 'idle') { active = null; b.classList.remove('live'); ms.textContent = 'Done. You can edit the text and save it.'; } }); } catch (e) { }
  });
  cleanup.push(() => { if (active && DICT) DICT.stop().catch(() => { }); });
}

/* ---------- writing ---------- */
function secWriting(el, m, after, hub, onHub) {
  const W = m.writing, saved = P.writing[m.n] || {};
  el.innerHTML = `${hub || ''}<div class="g2" style="grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);align-items:start"><div class="card"><span class="tag">Writing Studio · ${esc(W.type)}</span><h2 style="font-size:26px;margin:10px 0 14px">${esc(W.topic)}</h2>
   ${saved.grade != null ? `<div class="why ok" style="margin-bottom:12px"><b>Teacher’s grade: ${saved.grade}/10.</b> ${esc(saved.comment || '')}</div>` : saved.sent ? `<div class="why ok" style="margin-bottom:12px">Sent to your teacher on ${fmt(saved.sent)}.</div>` : ''}
   <textarea class="inp" id="wt" placeholder="Start writing here…">${esc(saved.text || '')}</textarea>
   <div class="between" style="margin-top:12px"><span class="counter" id="wc"></span><div class="row"><button class="btn line sm" id="wsave">${ic('check')}Save</button>${who.kind === 'student' ? `<button class="btn red sm" id="wsend">${ic('arrow')}Send to teacher</button>` : ''}</div></div></div>
   <div class="side"><div class="card"><b>Writing plan</b><ol class="list">${W.plan.map(p => `<li>${esc(p)}</li>`).join('')}</ol></div>
    <div class="card"><b>Useful vocabulary</b><div class="pills">${W.vocab.map(v => `<span data-ins="${esc(v)}">${esc(v)}</span>`).join('')}</div><b style="display:block;margin-top:16px">Linking words</b><div class="pills">${W.linkers.map(v => `<span data-ins="${esc(v)}">${esc(v)}</span>`).join('')}</div><p class="mute" style="font-size:12px;margin-top:8px">Tap a phrase to add it to your text.</p></div>
    <div class="card"><div class="between"><b>Example</b><button class="btn sm line" id="exb">${ic('eye')}Show</button></div><p class="hidden" id="ex" style="margin-top:12px;font-family:Georgia,serif;line-height:1.7">${esc(W.example)}</p></div></div></div>`;
  const ta = $('#wt', el), wc = $('#wc', el); const upd = () => wc.textContent = words(ta.value) + ' words'; ta.oninput = upd; upd();
  $$('[data-ins]', el).forEach(s => s.onclick = () => { const p = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, p) + (p && !/\s$/.test(ta.value.slice(0, p)) ? ' ' : '') + s.dataset.ins + ' ' + ta.value.slice(p); ta.focus(); upd(); });
  $('#exb', el).onclick = () => $('#ex', el).classList.toggle('hidden'); hubBind(el, onHub);
  const save = (send) => { if (words(ta.value) < 30) { toast('Write at least 30 words first'); return false; } P.writing[m.n] = { ...(P.writing[m.n] || {}), text: ta.value.trim(), at: Date.now(), ...(send ? { sent: Date.now(), grade: null } : {}) }; done(m.n, 'w', 1, 1); after && after(); return true; };
  $('#wsave', el).onclick = () => { if (save(false)) toast('Saved on this device'); };
  if ($('#wsend', el)) $('#wsend', el).onclick = () => { if (save(true)) { toast('Sent to your teacher'); secWriting(el, m, after, hub, onHub); } };
}

/* ---------- culture / curricular ---------- */
function secArticle(el, m, s, after) {
  const A = s === 'culture' ? m.culture : m.curricular; const items = prepMC(asItems(A.q));
  el.innerHTML = `<div class="mag"><article class="article"><div class="between"><span class="kind">${s === 'culture' ? 'Culture Corner' : 'Curricular · ' + esc(A.subject)}</span><button class="btn sm line" id="lsn">${ic('volume')}Listen</button></div><h2>${esc(A.title)}</h2><div class="tx">${linkWords(A.text, m)}</div></article><div class="card"><span class="tag">Check your understanding</span><div style="margin-top:8px">${mcHTML(items, s + m.n)}</div></div></div>`;
  bindGloss(el); $('#lsn', el).onclick = () => say(A.text, { rate: .95 });
  bindMC($(`[data-mc="${s}${m.n}"]`, el), items, (sc, mx) => { done(m.n, s === 'culture' ? 'c' : 'u', sc, mx); after(); });
}

/* ---------- language in use ---------- */
function secLiu(el, m, after) {
  el.innerHTML = `<div class="card" style="max-width:860px"><span class="tag">Language in Use</span><h2 style="font-size:28px;margin:10px 0 6px">Phrasal verbs & word formation</h2><p class="mute">Complete each sentence. The word in brackets helps you.</p>
   ${m.liu.map(([q, a, h], i) => `<div class="q"><div class="s" style="font-weight:500">${i + 1}. ${esc(q).replace('___', '<input class="inp" data-li="' + i + '" style="display:inline-block;width:180px;min-height:40px;margin:0 6px" autocomplete="off" aria-label="Answer ' + (i + 1) + '">')}</div><div data-lh="${i}"></div></div>`).join('')}
   <div class="act"><button class="btn red" id="lchk">${ic('check')}Check Answer</button><button class="btn line hidden" id="lre">${ic('refresh')}Try Again</button></div><div id="lres"></div></div>`;
  $('#lchk', el).onclick = () => { let s = 0; m.liu.forEach(([q, a, h], i) => { const inp = $(`[data-li="${i}"]`, el), ok = a.split('|').some(x => norm(x) === norm(inp.value)); inp.classList.add(ok ? 'right' : 'wrong'); inp.disabled = true; if (ok) s++; else $(`[data-lh="${i}"]`, el).innerHTML = `<div class="why">Answer: <b>${esc(a.split('|')[0])}</b> — ${esc(h)}</div>`; }); $('#lres', el).innerHTML = resultHTML(s, m.liu.length); done(m.n, 'liu', s, m.liu.length); after(); $('#lchk', el).classList.add('hidden'); $('#lre', el).classList.remove('hidden'); };
  $('#lre', el).onclick = () => secLiu(el, m, after);
}

/* ---------- progress check ---------- */
function buildCheck(m) {
  const q = [];
  pick(m.vocab, 3).forEach(w => q.push({ type: 'mc', q: `Which English word means “${w[2]}”?`, opts: shuffle([w[0], ...pick(m.vocab.filter(x => x !== w), 2).map(x => x[0])]), a: w[0], kz: true }));
  pick(m.grammar.flatMap(g => g.ex), 3).forEach(([s, o, a, why]) => q.push({ type: 'mc', q: s, opts: shuffle(o), a: o[a], why }));
  if (m.reading) pick(m.reading.tfd, 2).forEach(([s, a]) => q.push({ type: 'tf', q: s, opts: ['True', 'False', "Doesn't say"], a: { T: 'True', F: 'False', DS: "Doesn't say" }[a], src: m.reading.title }));
  else pick(m.extra, 2).forEach(([s, o, a]) => q.push({ type: 'mc', q: s, opts: shuffle(o), a: o[a] }));
  const mw = pick(m.vocab, 4); q.push({ type: 'match', q: 'Match the words with their Kazakh translations.', pairs: mw, kz: shuffle(mw.map(w => w[2])) });
  if (m.liu) pick(m.liu, 2).forEach(([s, a, h]) => q.push({ type: 'gap', q: s, a, why: h }));
  else pick(m.vocab, 2).forEach(w => q.push({ type: 'gap', q: w[3].replace(new RegExp('\\b' + w[0].replace(/[-]/g, '\\-') + '\\w*', 'i'), '___') + ` (${w[2]})`, a: w[0] + '|' + w[0] + 's|' + w[0] + 'd|' + w[0] + 'ed', why: '' }));
  return q;
}
function secCheck(el, m, after) {
  const q = buildCheck(m); const prev = P.tests[m.n];
  el.innerHTML = `<div class="card" style="max-width:900px"><div class="between"><div><span class="tag">Progress Check</span><h2 style="font-size:30px;margin-top:8px">${m.n === 0 ? 'Starter' : 'Module ' + m.n} test</h2></div>${prev ? `<span class="chip">Last result: ${prev.pct}%</span>` : ''}</div>
   <p class="mute" style="margin-top:8px">Vocabulary, grammar, reading and language in use — ${q.length} tasks.</p>
   ${q.map((it, i) => `<div class="q" data-ci="${i}"><div class="s">${i + 1}. ${it.type === 'tf' ? `<span class="mute">(${esc(it.src)})</span> ` : ''}${it.type === 'gap' ? esc(it.q).replace('___', `<input class="inp" data-cg="${i}" style="display:inline-block;width:170px;min-height:40px;margin:0 6px" autocomplete="off">`) : esc(it.q)}</div>
    ${it.type === 'mc' || it.type === 'tf' ? `<div class="opts">${it.opts.map(o => `<button class="opt" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : ''}
    ${it.type === 'match' ? it.pairs.map((w, k) => `<div class="row" style="margin:6px 0"><b style="width:160px">${esc(w[0])}</b><select class="inp kz" data-cm="${k}" style="max-width:300px"><option value="">— choose —</option>${it.kz.map(z => `<option>${esc(z)}</option>`).join('')}</select></div>`).join('') : ''}</div>`).join('')}
   <div class="act"><button class="btn red" id="cchk">${ic('check')}Finish test</button></div><div id="cres"></div></div>`;
  const ans = {};
  $$('[data-ci]', el).forEach(d => $$('.opt', d).forEach(b => b.onclick = () => { if (el.dataset.done) return; $$('.opt', d).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); ans[d.dataset.ci] = b.dataset.v; }));
  $('#cchk', el).onclick = () => {
    el.dataset.done = 1; let s = 0, max = 0;
    q.forEach((it, i) => { const d = $(`[data-ci="${i}"]`, el);
      if (it.type === 'mc' || it.type === 'tf') { max++; const v = ans[i]; $$('.opt', d).forEach(b => { b.disabled = true; if (b.dataset.v === it.a) b.classList.add('right'); else if (b.dataset.v === v) b.classList.add('wrong'); }); if (v === it.a) s++; else d.insertAdjacentHTML('beforeend', `<div class="why">${it.why ? esc(it.why) : 'Correct answer: <b>' + esc(it.a) + '</b>'}</div>`); }
      if (it.type === 'match') it.pairs.forEach((w, k) => { max++; const sel = $(`[data-cm="${k}"]`, d); const ok = sel.value === w[2]; sel.classList.add(ok ? 'right' : 'wrong'); sel.disabled = true; if (ok) s++; });
      if (it.type === 'gap') { max++; const inp = $(`[data-cg="${i}"]`, d); const ok = it.a.split('|').some(x => norm(x) === norm(inp.value)); inp.classList.add(ok ? 'right' : 'wrong'); inp.disabled = true; if (ok) s++; else d.insertAdjacentHTML('beforeend', `<div class="why">Answer: <b>${esc(it.a.split('|')[0])}</b>${it.why ? ' — ' + esc(it.why) : ''}</div>`); } });
    const pct = Math.round(s / max * 100); P.tests[m.n] = { s, m: max, pct, at: Date.now() }; done(m.n, 'chk', s, max); after();
    $('#cres', el).innerHTML = `<div class="res"><b style="color:${pct >= 60 ? 'var(--ok)' : 'var(--red)'}">${pct}%</b><div><div><b>Total score:</b> ${s} / ${max}</div><div><b>Correct:</b> ${s} · <b>Incorrect:</b> ${max - s}</div><div class="mute">${pct >= 85 ? 'Outstanding — you have mastered this module!' : pct >= 60 ? 'Well done — module completed. Review the red answers.' : 'Not yet — revise the module and retry the test (60% completes it).'}</div></div></div><div class="act"><button class="btn line" id="cre">${ic('refresh')}Retry Test</button></div>`;
    $('#cchk', el).classList.add('hidden'); $('#cre', el).onclick = () => { delete el.dataset.done; secCheck(el, m, after); };
  };
}

/* ================= HUB pages (Reading Zone etc.) ================= */
let hubSel = 1;
function hubBar(kind) { const list = MODULES.filter(m => modOpen(m) && (m.sections.includes(kind === 'grammar' ? 'grammar' : kind) || (kind === 'vocabulary'))); return `<div class="modes" style="margin-bottom:24px">${list.map(m => `<button data-hubm="${m.n}" class="${m.n === hubSel ? 'on' : ''}">${m.n === 0 ? 'Starter' : 'M' + m.n + ' · ' + esc(m.short)}</button>`).join('')}</div>`; }
function viewHub(v, kind) {
  const T = { reading: ['Reading Zone', 'Magazine-style texts with instant translations, read-aloud and five task types.'], listening: ['Listening Studio', 'Practise listening with original scripts, speed control and transcripts.'], speaking: ['Speaking Club', 'Answer, describe and discuss — speak into the microphone or type.'], writing: ['Writing Studio', 'Plan, write and save articles, stories, essays, emails and reviews.'] }[kind];
  let list = MODULES.filter(m => modOpen(m) && m.sections.includes(kind)); if (!list.length) list = [M(0)].filter(m => m.sections.includes(kind)).concat(MODULES.filter(m => m.sections.includes(kind))).slice(0, 1); if (!list.find(m => m.n === hubSel)) hubSel = list[0].n;
  v.innerHTML = `<div class="wrap"><div class="ph"><span class="tag">Skills</span><h1 style="font-size:clamp(40px,5vw,64px);margin-top:10px">${T[0]}</h1><p>${T[1]}</p></div><div class="panel" id="hp" style="padding-top:20px"></div></div>`;
  const draw = () => { const m = M(hubSel); const bar = `<div class="modes" style="margin-bottom:24px">${list.map(x => `<button data-hubm="${x.n}" class="${x.n === hubSel ? 'on' : ''}">M${x.n} · ${esc(x.short)}</button>`).join('')}</div>`; const el = $('#hp');
    ({ reading: secReading, listening: secListening, speaking: secSpeaking, writing: secWriting })[kind](el, m, () => { }, bar, n => { hubSel = n; stopSpeech(); draw(); }); };
  draw();
}

/* ================= GRAMMAR LAB ================= */
function viewGrammar(v) {
  v.innerHTML = `<div class="wrap"><div class="ph"><span class="tag">Grammar Lab</span><h1 style="font-size:clamp(40px,5vw,64px);margin-top:10px">Grammar Lab</h1><p>Every grammar point of the coursebook, module by module — with rules, examples and instant feedback.</p></div><div class="panel" id="gp" style="padding-top:20px"></div></div>`;
  const draw = () => { if (!modOpen(M(hubSel))) hubSel = (MODULES.find(modOpen) || M(0)).n; const m = M(hubSel); const el = $('#gp'); const bar = `<div class="modes" style="margin-bottom:24px">${MODULES.filter(modOpen).map(x => `<button data-hubm="${x.n}" class="${x.n === hubSel ? 'on' : ''}">${x.n === 0 ? 'Starter' : 'M' + x.n + ' · ' + esc(x.short)}</button>`).join('')}</div>`;
    secGrammar(el, m, 0, null, bar, n => { hubSel = n; draw(); }); };
  draw();
}
/* ================= VOCABULARY PAGE ================= */
function viewVocab(v) {
  v.innerHTML = `<div class="wrap"><div class="ph"><span class="tag">Word bank</span><h1 style="font-size:clamp(40px,5vw,64px);margin-top:10px">Vocabulary</h1><p>${MODULES.reduce((a, m) => a + m.vocab.length, 0)} key words with British pronunciation, transcription, Kazakh translation and examples. You have learned <b>${learned()}</b>.</p></div><div class="panel" id="vp" style="padding-top:20px"></div></div>`;
  const draw = () => { if (!modOpen(M(hubSel))) hubSel = (MODULES.find(modOpen) || M(0)).n; const m = M(hubSel); const el = $('#vp'); const bar = `<div class="modes" style="margin-bottom:10px">${MODULES.filter(modOpen).map(x => `<button data-hubm="${x.n}" class="${x.n === hubSel ? 'on' : ''}">${x.n === 0 ? 'Starter' : 'M' + x.n + ' · ' + esc(x.short)}</button>`).join('')}</div>`;
    secVocab(el, m, () => { }, bar, n => { hubSel = n; draw(); }); };
  draw();
}

/* ================= GAMES ================= */
const GAMES = [
  { id: 'bus', t: 'London Bus Race', d: 'Answer correctly to drive your red bus to the finish before the rival bus.', k: 'bus' },
  { id: 'bigben', t: 'Big Ben Challenge', d: 'Beat the clock: as many grammar questions as you can in 60 seconds.', k: 'bigben' },
  { id: 'space', t: 'Space Mission', d: 'Each correct answer flies your rocket to the next planet. Watch your fuel!', k: 'space' },
  { id: 'lab', t: 'Science Lab', d: 'Match words with their definitions to fill the flasks.', k: 'lab' },
  { id: 'quest', t: 'Vocabulary Quest', d: 'Three levels: translate, listen and spell. Collect all the stars.', k: 'quest' }
];
function gameArt(k) {
  if (has(ASSETS.games[k])) return `<img src="${ASSETS.games[k]}" alt=""${k === 'bigben' ? ' style="object-position:62% 40%"' : ''}>`;
  const A = {
    bus: `<svg viewBox="0 0 320 200"><rect width="320" height="200" fill="#dceeff"/><rect y="140" width="320" height="60" fill="#c9c1b2"/><path d="M0 170h320" stroke="#fff" stroke-width="3" stroke-dasharray="18 14"/><g fill="#D8C39A"><rect x="30" y="50" width="22" height="90"/><path d="M30 50l11-30 11 30z" fill="#3c4f6e"/><circle cx="41" cy="64" r="7" fill="#fbf7ea"/></g><g transform="translate(110 78)"><rect width="150" height="76" rx="12" fill="#C8102E"/><rect x="10" y="10" width="130" height="20" rx="4" fill="#1c2638"/><rect x="10" y="40" width="130" height="18" rx="4" fill="#1c2638"/><rect y="32" width="150" height="5" fill="#f4e9c8"/><circle cx="32" cy="78" r="12" fill="#1d2a40"/><circle cx="118" cy="78" r="12" fill="#1d2a40"/></g></svg>`,
    bigben: `<svg viewBox="0 0 320 200"><rect width="320" height="200" fill="#fbf3e4"/><g transform="translate(160 106)"><circle r="78" fill="#fff" stroke="#D4AF37" stroke-width="8"/><circle r="66" fill="none" stroke="#10264A" stroke-width="1.5"/>${Array.from({ length: 12 }, (_, i) => `<rect x="-2" y="-62" width="4" height="12" fill="#10264A" transform="rotate(${i * 30})"/>`).join('')}<rect x="-3" y="-44" width="6" height="44" rx="3" fill="#10264A" transform="rotate(40)"/><rect x="-2" y="-58" width="4" height="58" rx="2" fill="#C8102E" transform="rotate(-70)"/><circle r="7" fill="#D4AF37"/></g></svg>`,
    space: `<svg viewBox="0 0 320 200"><rect width="320" height="200" fill="#10264A"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 73) % 320}" cy="${(i * 37) % 200}" r="${i % 3 ? 1 : 1.8}" fill="#fff" opacity=".8"/>`).join('')}<circle cx="250" cy="60" r="34" fill="#e9a25a"/><ellipse cx="250" cy="60" rx="56" ry="10" fill="none" stroke="#f3dd8e" stroke-width="3"/><circle cx="60" cy="150" r="20" fill="#6aa8e8"/><g transform="translate(150 120) rotate(-35)"><path d="M0-40c14 10 18 34 14 54H-14c-4-20 0-44 14-54z" fill="#fff"/><circle cy="-10" r="7" fill="#6aa8e8"/><path d="M-14 14l-12 14h12zM14 14l12 14H14z" fill="#C8102E"/><path d="M-8 16l8 22 8-22z" fill="#D4AF37"/></g></svg>`,
    lab: `<svg viewBox="0 0 320 200"><rect width="320" height="200" fill="#eaf6f0"/>${[[70, '#C8102E'], [160, '#2f6fb5'], [250, '#D4AF37']].map(([x, c], i) => `<g transform="translate(${x} 110)"><path d="M-14-60h28M-10-60v30l-30 60a10 10 0 0 0 9 14h62a10 10 0 0 0 9-14l-30-60v-30" fill="#fff" stroke="#10264A" stroke-width="3"/><path d="M-30 20h60l8 14a10 10 0 0 1-9 14h-58a10 10 0 0 1-9-14z" fill="${c}" opacity=".85"/><circle cx="${-6 + i * 4}" cy="4" r="4" fill="${c}" opacity=".6"/></g>`).join('')}</svg>`,
    quest: `<svg viewBox="0 0 320 200"><rect width="320" height="200" fill="#fbf3e4"/>${[[-14, 90, '#10264A'], [0, 160, '#C8102E'], [14, 230, '#fff']].map(([r, x, c]) => `<g transform="translate(${x} 104) rotate(${r})"><rect x="-44" y="-62" width="88" height="124" rx="12" fill="${c}" stroke="#D4AF37" stroke-width="3"/><text y="10" text-anchor="middle" font-family="Playfair Display,Georgia" font-weight="800" font-size="40" fill="${c === '#fff' ? '#10264A' : '#fff'}">${x === 90 ? 'A' : x === 160 ? 'Z' : '?'}</text></g>`).join('')}</svg>`
  }; return A[k];
}
function viewGames(v) {
  v.innerHTML = `<div class="wrap"><div class="ph"><span class="tag">Play & learn</span><h1 style="font-size:clamp(40px,5vw,64px);margin-top:10px">Games</h1><p>Five games built on the vocabulary and grammar of all nine modules. Your best scores are saved.</p></div>
   <div class="g3" style="padding:20px 0 80px">${GAMES.map(g => `<button class="gcard" data-go="game-${g.id}"><div class="im">${gameArt(g.k)}</div><div class="bd"><div class="between"><h3>${g.t}</h3><span class="chip">${ic('trophy')} ${P.games[g.id] ?? 0}</span></div><p class="mute" style="margin-top:8px">${g.d}</p><div class="explore" style="margin-top:14px"><span>Play now</span>${ic('arrow')}</div></div></button>`).join('')}</div></div>`;
  bindGo(v);
}
const allMods = () => { const a = MODULES.filter(m => m.n > 0 && modOpen(m)); return a.length ? a : [M(1)]; };
function qPool(kind) {
  const g = allMods().flatMap(m => m.grammar.flatMap(t => t.ex.map(([q, o, a, why]) => ({ q, opts: o, a: o[a], why }))));
  const vq = allMods().flatMap(m => m.vocab.map(w => ({ q: `What does “${w[0]}” mean?`, opts: [w[2], ...pick(m.vocab.filter(x => x !== w), 2).map(x => x[2])], a: w[2], kz: 1 })));
  const r = allMods().filter(m => m.reading).flatMap(m => m.reading.tfd.filter(t => t[1] !== 'DS').map(([s, a]) => ({ q: `${m.reading.title}: “${s}”`, opts: ['True', 'False'], a: a === 'T' ? 'True' : 'False' })));
  return shuffle(kind === 'grammar' ? g : [...pick(g, 25), ...pick(vq, 25), ...pick(r, 10)]).map(x => ({ ...x, opts: shuffle(x.opts) }));
}
function gameShell(v, g, inner) { v.innerHTML = `<div class="wrap"><div class="ph"><div class="crumbs"><a href="#games">Games</a> / <span>${g.t}</span></div><h1 style="font-size:clamp(36px,4.4vw,56px)">${g.t}</h1><p>${g.d}</p></div><div class="arena" id="ar" style="margin:20px 0 80px">${inner}</div></div>`; return $('#ar'); }
function gameIntro(ar, g, start) { ar.innerHTML = `<div class="g2" style="align-items:center"><div class="gintro" style="border-radius:22px;overflow:hidden;aspect-ratio:16/10">${gameArt(g.k)}</div><div><h2 style="font-size:32px">${g.t}</h2><p class="mute" style="margin:10px 0 20px">${g.d}</p><div class="chip" style="margin-bottom:20px">${ic('trophy')} Best score: ${P.games[g.id] ?? 0}</div><div><button class="btn red xl" id="go">${ic('play')}Start</button></div></div></div>`; $('#go', ar).onclick = start; }
function gameEnd(ar, g, score, correct, total, extra = '') {
  const best = Math.max(P.games[g.id] || 0, score); P.games[g.id] = best; saveP();
  const st = total ? Math.round(correct / total * 3) : 0;
  ar.innerHTML = `<div class="final"><span class="tag">Final result</span><b>${score}</b><div class="mute">points</div><div class="stars">${[0, 1, 2].map(i => ic('star', i < st ? '' : 'off')).join('')}</div><p><b>Correct answers:</b> ${correct}${total ? ' / ' + total : ''} ${extra}</p><p class="mute">Best score: ${best}</p><div class="act" style="justify-content:center"><button class="btn red" id="re">${ic('refresh')}Restart</button><a class="btn line" href="#games">All games</a></div></div>`;
  $('#re', ar).onclick = () => viewGame($('#view'), g.id);
}
function qHTML(q) { return `<div class="bigq">${esc(q.q)}</div><div class="opts">${q.opts.map(o => `<button class="opt ${q.kz ? 'kz' : ''}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div><div id="gw"></div>`; }
function askQ(box, q, cb) { box.innerHTML = qHTML(q); let lock = false; $$('.opt', box).forEach(b => b.onclick = () => { if (lock) return; lock = true; const ok = b.dataset.v === q.a; $$('.opt', box).forEach(x => { if (x.dataset.v === q.a) x.classList.add('right'); }); if (!ok) { b.classList.add('wrong'); if (q.why) $('#gw', box).innerHTML = `<div class="why">${esc(q.why)}</div>`; } setTimeout(() => cb(ok), ok ? 600 : 1300); }); }
function viewGame(v, id) {
  const g = GAMES.find(x => x.id === id); if (!g) return go('games');
  const ar = gameShell(v, g, ''); const timers = []; cleanup.push(() => timers.forEach(clearInterval));
  const ok3d = !settings.lite && hasGL(); let G3 = null; const st3 = {};
  const s3 = o => { Object.assign(st3, o); if (G3) G3.set(o); };
  const swap3d = (sel, kind) => { const el = $(sel, ar); if (!ok3d || !el) return; const box = document.createElement('div'); box.className = 'g3d g3d-' + kind; const cv = document.createElement('canvas'); box.appendChild(cv); el.replaceWith(box);
    import('./game3d.js').then(({ createGame3D }) => { if (!document.body.contains(cv)) return; try { G3 = createGame3D(cv, kind); G3.set(st3); cleanup.push(() => { G3 && G3.dispose(); G3 = null; }); } catch (e) { box.remove(); } }).catch(() => box.remove()); };
  const hud = items => `<div class="hud">${items.map(([k, val, i]) => `<div><span>${k}</span><b id="${i}">${val}</b></div>`).join('')}</div>`;
  if (id === 'bus') gameIntro(ar, g, () => {
    const pool = qPool(); let me = 0, cpu = 0, s = 0, n = 0, t0 = Date.now(), over = false;
    const bus = c => `<svg viewBox="0 0 90 46" class="busx"><rect width="86" height="36" rx="7" fill="${c}"/><rect x="6" y="5" width="74" height="9" rx="2" fill="#1c2638"/><rect x="6" y="19" width="74" height="8" rx="2" fill="#1c2638"/><circle cx="20" cy="38" r="7" fill="#1d2a40"/><circle cx="68" cy="38" r="7" fill="#1d2a40"/></svg>`;
    ar.innerHTML = hud([['Score', 0, 'hs'], ['Correct', 0, 'hc'], ['Time', '0s', 'ht']]) + `<div class="track"><div class="lane" style="top:96px"></div><div class="finish"></div><div id="b1" style="position:absolute;top:58px;left:2%;width:86px;transition:left .6s">${bus('#C8102E')}</div><div id="b2" style="position:absolute;top:100px;left:2%;width:86px;transition:left .6s;opacity:.75">${bus('#6b7da3')}</div></div><div class="row mute" style="font-size:13px;margin-bottom:10px"><b style="color:var(--red)">Red bus — you</b> · <span>Blue bus — rival</span></div><div id="qb"></div>`;
    swap3d('.track', 'bus');
    const pos = () => { s3({ me, cpu }); if ($('#b1', ar)) { $('#b1', ar).style.left = `calc(${me}% * .88 + 2%)`; $('#b2', ar).style.left = `calc(${cpu}% * .88 + 2%)`; } };
    timers.push(setInterval(() => { if (over) return; cpu = Math.min(100, cpu + 4); pos(); $('#ht', ar).textContent = Math.round((Date.now() - t0) / 1000) + 's'; if (cpu >= 100) finish(); }, 2400));
    const finish = () => { if (over) return; over = true; const win = me >= 100; gameEnd(ar, g, s * 10 + (win ? 50 : 0), s, n, win ? '· <b style="color:var(--ok)">You won the race!</b>' : '· The rival bus won this time.'); };
    const next = () => { if (over) return; askQ($('#qb', ar), pool[n % pool.length], ok => { n++; if (ok) { s++; me = Math.min(100, me + 12.5); } $('#hs', ar).textContent = s * 10; $('#hc', ar).textContent = `${s}/${n}`; pos(); if (me >= 100) finish(); else next(); }); };
    next();
  });
  if (id === 'bigben') gameIntro(ar, g, () => {
    const pool = qPool('grammar'); let s = 0, n = 0, left = 60, over = false;
    ar.innerHTML = `<div class="g2" style="grid-template-columns:200px minmax(0,1fr);align-items:start"><svg viewBox="-60 -60 120 120" style="width:180px"><circle r="56" fill="#fff" stroke="#D4AF37" stroke-width="6"/>${Array.from({ length: 12 }, (_, i) => `<rect x="-1.5" y="-50" width="3" height="8" fill="#10264A" transform="rotate(${i * 30})"/>`).join('')}<rect id="hand" x="-1.5" y="-46" width="3" height="46" rx="1.5" fill="#C8102E"/><circle r="5" fill="#D4AF37"/></svg><div>${hud([['Time left', '60s', 'ht'], ['Score', 0, 'hs'], ['Answered', 0, 'hn']])}<div id="qb"></div></div></div>`;
    if (ok3d) { ar.firstElementChild.style.gridTemplateColumns = 'minmax(0,1fr) minmax(0,1.1fr)'; swap3d('svg', 'bigben'); }
    timers.push(setInterval(() => { if (over) return; left--; $('#ht', ar).textContent = left + 's'; s3({ left }); $('#hand', ar)?.setAttribute('transform', `rotate(${(60 - left) * 6})`); if (left <= 0) { over = true; gameEnd(ar, g, s * 10, s, n); } }, 1000));
    const next = () => { if (over) return; askQ($('#qb', ar), pool[n % pool.length], ok => { if (over) return; n++; if (ok) s++; $('#hs', ar).textContent = s * 10; $('#hn', ar).textContent = n; next(); }); };
    next();
  });
  if (id === 'space') gameIntro(ar, g, () => {
    const pool = qPool(); const PL = ['#b9b9b9', '#e9c46a', '#6aa8e8', '#d9653b', '#e3a76f', '#f3dd8e', '#9fd6e8', '#5a7dff']; const NM = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
    let at = 0, fuel = 3, s = 0, n = 0, over = false;
    ar.innerHTML = hud([['Planet', 'Launch pad', 'hp'], ['Fuel', '●●●', 'hf'], ['Score', 0, 'hs']]) + `<div class="space">${Array.from({ length: 50 }, (_, i) => `<i style="position:absolute;left:${(i * 37) % 100}%;top:${(i * 53) % 100}%;width:2px;height:2px;background:#fff;border-radius:50%;opacity:.7"></i>`).join('')}${PL.map((c, i) => `<div class="pl" title="${NM[i]}" style="left:${10 + i * 11}%;background:${c};${i === 5 ? 'box-shadow:0 0 0 3px rgba(243,221,142,.5),inset -6px -6px 0 rgba(0,0,0,.25)' : ''}"></div>`).join('')}<svg class="rk" id="rk" viewBox="0 0 60 44" style="left:1%"><g transform="rotate(90 30 22)"><path d="M30 2c9 7 12 22 9 34H21c-3-12 0-27 9-34z" fill="#fff"/><circle cx="30" cy="17" r="5" fill="#6aa8e8"/><path d="M21 30l-8 9h8zM39 30l8 9h-8z" fill="#C8102E"/><path d="M25 37l5 7 5-7z" fill="#D4AF37"/></g></svg></div><div id="qb"></div>`;
    swap3d('.space', 'space');
    const end = () => { over = true; gameEnd(ar, g, s * 10 + (at >= 8 ? 100 : 0) + fuel * 10, s, n, at >= 8 ? '· <b style="color:var(--ok)">Mission complete — you reached Neptune!</b>' : `· You reached ${at ? NM[at - 1] : 'orbit'}.`); };
    const next = () => { if (over) return; askQ($('#qb', ar), pool[n % pool.length], ok => { n++; if (ok) { s++; at++; s3({ at }); if ($('#rk', ar)) $('#rk', ar).style.left = `calc(${10 + (at - 1) * 11}% - 6px)`; $('#hp', ar).textContent = NM[at - 1]; } else { fuel--; $('#hf', ar).textContent = '●'.repeat(fuel) + '○'.repeat(3 - fuel); } $('#hs', ar).textContent = s * 10; if (at >= 8 || fuel <= 0) setTimeout(end, 700); else next(); }); };
    next();
  });
  if (id === 'lab') gameIntro(ar, g, () => {
    const all = Object.entries(DEFS).flatMap(([n, l]) => l); let round = 0, s = 0, mistakes = 0, t0 = Date.now(), over = false;
    ar.innerHTML = hud([['Round', '1 / 3', 'hr'], ['Matches', 0, 'hs'], ['Time', '0s', 'ht']]) + `<div class="flasks" id="fl"></div><div id="board"></div>`; swap3d('#fl', 'lab');
    timers.push(setInterval(() => { if (!over) $('#ht', ar).textContent = Math.round((Date.now() - t0) / 1000) + 's'; }, 1000));
    const flask = f => `<svg viewBox="0 0 48 64"><path d="M18 4h12M20 4v16L6 50a6 6 0 0 0 5 9h26a6 6 0 0 0 5-9L28 20V4" fill="#fff" stroke="#10264A" stroke-width="2.5"/><clipPath id="fc${f.i}"><path d="M20 20 6 50a6 6 0 0 0 5 9h26a6 6 0 0 0 5-9L28 20z"/></clipPath><rect clip-path="url(#fc${f.i})" x="0" y="${60 - f.v * 40}" width="48" height="64" fill="${f.c}" opacity=".85"/></svg>`;
    const drawFl = k => { s3({ fill: k }); if ($('#fl', ar)) $('#fl', ar).innerHTML = Array.from({ length: 6 }, (_, i) => flask({ i, v: i < k ? 1 : 0, c: ['#C8102E', '#2f6fb5', '#D4AF37', '#1f9d6b', '#7a5cff', '#e07a2f'][i] })).join(''); };
    const play = () => {
      if (round >= 3) { over = true; const secs = Math.round((Date.now() - t0) / 1000); gameEnd(ar, g, Math.max(10, s * 20 - mistakes * 5 - Math.max(0, secs - 90)), s, 18, `· ${mistakes} mistakes · ${secs}s`); return; }
      $('#hr', ar).textContent = `${round + 1} / 3`; const set = pick(all, 6); let sel = null, k = 0; drawFl(0);
      $('#board', ar).innerHTML = `<div class="pairs"><div class="stack" style="gap:10px">${shuffle(set).map(w => `<button data-l="${esc(w[0])}">${esc(w[0])}</button>`).join('')}</div><div class="stack" style="gap:10px">${shuffle(set).map(w => `<button data-r="${esc(w[0])}" style="font-weight:500;font-size:14px">${esc(w[1])}</button>`).join('')}</div></div>`;
      $$('[data-l]', ar).forEach(b => b.onclick = () => { $$('[data-l]', ar).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b; });
      $$('[data-r]', ar).forEach(b => b.onclick = () => { if (!sel) return; if (sel.dataset.l === b.dataset.r) { sel.classList.add('done'); b.classList.add('done'); sel = null; k++; s++; drawFl(k); $('#hs', ar).textContent = s; if (k === 6) { round++; setTimeout(play, 700); } } else { mistakes++; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 400); } });
    };
    play();
  });
  if (id === 'quest') gameIntro(ar, g, () => {
    const V = allMods().flatMap(m => m.vocab); let lvl = 0, s = 0, total = 0, stars = 0, i = 0, ok = 0; let set = [];
    const L = ['Level 1 · Choose the translation', 'Level 2 · Listen and select', 'Level 3 · Spell the word'];
    ar.innerHTML = hud([['Level', '1', 'hl'], ['Score', 0, 'hs'], ['Stars', '☆☆☆', 'hx']]) + `<div id="qb"></div>`;
    ar.insertAdjacentHTML('afterbegin', '<div id="q3"></div>'); swap3d('#q3', 'quest');
    const startLvl = () => { set = pick(V, 5); i = 0; ok = 0; s3({ level: lvl, stars }); $('#hl', ar).textContent = lvl + 1; step(); };
    const fin = () => { const got = ok >= 4; if (got) stars++; s3({ stars }); $('#hx', ar).textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars); lvl++; if (lvl >= 3) return gameEnd(ar, g, s * 10 + stars * 20, s, total, `· ${stars} of 3 stars`); $('#qb', ar).innerHTML = `<div class="final" style="padding:10px"><span class="tag">${L[lvl - 1]}</span><h3 style="margin:10px 0">${got ? 'Star earned!' : 'Level finished'}</h3><p class="mute">${ok} / 5 correct</p><button class="btn red" id="nx">${ic('arrow')}Next level</button></div>`; $('#nx', ar).onclick = startLvl; };
    const step = () => {
      if (i >= 5) return fin(); const w = set[i]; const box = $('#qb', ar); total++;
      const after = good => { if (good) { s++; ok++; P.words[w[0]] = 1; } $('#hs', ar).textContent = s * 10; i++; setTimeout(step, good ? 600 : 1300); };
      if (lvl < 2) { const opts = shuffle([w, ...pick(V.filter(x => x !== w), 3)]);
        box.innerHTML = `<span class="tag">${L[lvl]}</span><div class="bigq">${lvl === 0 ? esc(w[0]) : `<button class="btn red" id="pl">${ic('volume')}Play</button>`}</div><div class="opts">${opts.map(o => `<button class="opt ${lvl === 0 ? 'kz' : ''}" data-v="${esc(o[0])}">${esc(lvl === 0 ? o[2] : o[0])}</button>`).join('')}</div>`;
        if (lvl === 1) { $('#pl', box).onclick = () => say(w[0], { rate: .85 }); say(w[0], { rate: .85 }); }
        let lock = false; $$('.opt', box).forEach(b => b.onclick = () => { if (lock) return; lock = true; $$('.opt', box).forEach(x => { if (x.dataset.v === w[0]) x.classList.add('right'); }); const good = b.dataset.v === w[0]; if (!good) b.classList.add('wrong'); after(good); });
      } else {
        box.innerHTML = `<span class="tag">${L[2]}</span><p class="mute" style="margin-top:10px">Kazakh: <b class="kz" style="color:var(--navy)">${esc(w[2])}</b> · ${esc(w[1])}</p><div class="row" style="margin-top:12px"><input class="inp" id="sp" style="max-width:320px" autocomplete="off" placeholder="Type the English word"><button class="btn red" id="ok">${ic('check')}Check</button><button class="btn line" id="pl">${ic('volume')}</button></div><div id="fw"></div>`;
        $('#sp', box).focus(); $('#pl', box).onclick = () => say(w[0], { rate: .85 });
        const chk = () => { const good = norm($('#sp', box).value) === norm(w[0]); $('#sp', box).classList.add(good ? 'right' : 'wrong'); $('#fw', box).innerHTML = `<div class="why ${good ? 'ok' : ''}">${good ? 'Correct!' : 'Answer: <b>' + esc(w[0]) + '</b>'}</div>`; $('#ok', box).disabled = true; after(good); };
        $('#ok', box).onclick = chk; $('#sp', box).onkeydown = e => { if (e.key === 'Enter') chk(); };
      }
    };
    startLvl();
  });
}

/* ================= PROGRESS ================= */
function viewProgress(v) {
  const ov = overall(), C = 2 * Math.PI * 76;
  const exCount = Object.keys(P.act).length;
  v.innerHTML = `<div class="wrap"><div class="ph"><span class="tag">${who.kind === 'student' ? esc(who.name + ' ' + who.surname) + ' · Class ' + esc(who.cls) : 'Guest learner'}</span><h1 style="font-size:clamp(40px,5vw,64px);margin-top:10px">My Progress</h1><p>Progress is counted only from tasks you have actually completed. ${who.kind === 'guest' ? 'Log in as a student to share it with your teacher.' : ''}</p></div>
  <div class="card" style="display:flex;gap:30px;align-items:center;flex-wrap:wrap;margin:20px 0"><div class="ring"><svg viewBox="0 0 180 180"><circle cx="90" cy="90" r="76" stroke="#efe6d8" stroke-width="16" fill="none"/><circle cx="90" cy="90" r="76" stroke="#C8102E" stroke-width="16" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - ov / 100)}"/></svg><b>${ov}%</b></div>
   <div class="g4" style="flex:1;min-width:280px">${[[completedMods() + ' / 10', 'Completed modules'], [learned(), 'Learned words'], [exCount, 'Completed exercises'], [Object.keys(P.tests).length, 'Tests taken']].map(([a, b]) => `<div class="stat"><b>${a}</b><span>${b}</span></div>`).join('')}</div></div>
  <div class="card" style="margin-bottom:20px"><div class="between"><h3>Badges</h3><span class="mute">Pass a Progress Check with 60% or more to earn a badge</span></div><div class="badges">${MODULES.map(m => badge(m, (P.tests[m.n]?.pct ?? -1) >= 60)).join('')}</div></div>
  <div class="g2" style="margin-bottom:80px"><div class="card"><h3>Modules</h3>${MODULES.map(m => `<div class="mrow"><a href="#m${m.n}" style="color:inherit;font-weight:600;text-decoration:none">${m.n === 0 ? 'Starter' : 'M' + m.n + ' · ' + esc(m.short)}</a><div class="bar"><i style="width:${modPct(m)}%"></i></div><b style="text-align:right">${modPct(m)}%</b></div>`).join('')}</div>
   <div class="stack"><div class="card"><h3>Test results</h3>${Object.keys(P.tests).length ? `<table class="t" style="margin-top:12px"><thead><tr><th>Module</th><th>Score</th><th>%</th><th>Date</th></tr></thead><tbody>${Object.entries(P.tests).map(([n, t]) => `<tr><td>${+n === 0 ? 'Starter' : 'Module ' + n}</td><td>${t.s}/${t.m}</td><td><b style="color:${t.pct >= 60 ? 'var(--ok)' : 'var(--red)'}">${t.pct}%</b></td><td>${fmt(t.at)}</td></tr>`).join('')}</tbody></table>` : '<p class="mute" style="margin-top:8px">No tests yet — find the Progress Check at the end of each module.</p>'}</div>
   <div class="card"><h3>Game scores</h3><div class="g2" style="gap:10px;margin-top:12px">${GAMES.map(g => `<div class="between" style="padding:10px 14px;border-radius:14px;background:var(--cream)"><span>${g.t}</span><b>${P.games[g.id] ?? '—'}</b></div>`).join('')}</div></div>
   <div class="card"><h3>Writing</h3>${Object.keys(P.writing).length ? Object.entries(P.writing).map(([n, w]) => `<div class="between" style="padding:8px 0;border-bottom:1px solid var(--line)"><span>${'Module ' + n} · ${words(w.text)} words</span><span class="mute">${w.grade != null ? '<b style="color:var(--ok)">' + w.grade + '/10</b>' : w.sent ? 'sent' : 'saved'}</span></div>`).join('') : '<p class="mute" style="margin-top:8px">No texts yet.</p>'}</div>
   <button class="btn line" id="rst">${ic('refresh')}Reset my progress on this device</button></div></div></div>`;
  $('#rst').onclick = () => { const d = modal(`<h2 style="font-size:28px">Reset progress?</h2><p class="mute" style="margin:10px 0 20px">All results, learned words, game scores and texts saved on this device will be deleted.</p><div class="act"><button class="btn red" id="yes">Yes, reset</button><button class="btn line" data-close>Cancel</button></div>`); $('#yes', d).onclick = () => { P = blankP(); saveP(); closeModal(); route(); toast('Progress reset'); }; };
}

/* ================= TEACHER ================= */
let tf = { c: '', q: '' };
async function viewTeacher(v) {
  if (who.kind !== 'teacher') { v.innerHTML = `<div class="wrap"><div class="ph"><h1 style="font-size:48px">Teacher dashboard</h1><p>Please log in as a teacher from the profile menu.</p><div class="act"><button class="btn red" id="li">${ic('lock')}Log in</button></div></div></div>`; $('#li').onclick = () => openLogin('teacher'); return; }
  v.innerHTML = `<div class="wrap"><div class="ph"><span class="tag">Teacher</span><h1 style="font-size:clamp(40px,5vw,64px);margin-top:10px">Teacher dashboard</h1><p>Students’ results across every module. Data from students who logged in on this device or through the shared link.</p></div>
   <div class="row" style="margin:20px 0"><select class="inp" id="fc" style="max-width:200px"><option value="">All classes</option>${['10 A', '10 Ә', '10 Б', '10 В', '10 Г', '10 Ғ', '10 Д'].map(c => `<option ${tf.c === c ? 'selected' : ''}>${c}</option>`).join('')}</select><input class="inp" id="fq" style="max-width:280px" placeholder="Search students…" value="${esc(tf.q)}"><button class="btn line sm" id="rf">${ic('refresh')}Refresh</button><button class="btn line sm" id="csv">${ic('download')}Copy CSV</button><button class="btn line sm" id="spw">${ic('users')}Student password</button><button class="btn line sm" id="pw">${ic('lock')}Change password</button></div>
   <div class="card acc" id="acc"></div>
   <div id="tt"><div class="card mute">Loading…</div></div><h2 style="font-size:32px;margin:40px 0 16px">Writing to grade</h2><div id="tw"></div><div style="height:80px"></div></div>`;
  let S = [];
  const draw = () => {
    const list = S.filter(s => s.p && (!tf.c || s.cls === tf.c) && (!tf.q || (s.name + ' ' + s.surname).toLowerCase().includes(tf.q.toLowerCase()))).sort((a, b) => (a.cls || '').localeCompare(b.cls || '') || (a.surname || '').localeCompare(b.surname || ''));
    const col = p => p >= 80 ? '#e3f5ec' : p >= 50 ? '#fff3d6' : p > 0 ? '#fde7ea' : 'transparent';
    $('#tt').innerHTML = list.length ? `<div class="scroll"><table class="t"><thead><tr><th>Student</th><th>Class</th><th>Overall</th><th>Words</th><th>Tests</th>${MODULES.map(m => `<th>${m.n === 0 ? 'St' : 'M' + m.n}</th>`).join('')}<th>Last active</th></tr></thead><tbody>${list.map(s => { const p = Object.assign(blankP(), s.p); const tests = Object.values(p.tests); return `<tr data-sid="${esc(s.id)}"><td><b>${esc(s.surname)} ${esc(s.name)}</b></td><td>${esc(s.cls)}</td><td><b>${overall(p)}%</b></td><td>${learned(p)}</td><td>${tests.length ? Math.round(tests.reduce((a, t) => a + t.pct, 0) / tests.length) + '%' : '—'}</td>${MODULES.map(m => { const x = modPct(m, p); return `<td><span class="cell" style="background:${col(x)}">${x || '·'}</span></td>`; }).join('')}<td class="mute">${fmt(s.updated)}</td></tr>`; }).join('')}</tbody></table></div>` : `<div class="card mute">No students yet. Students appear here after they log in from the profile menu.</div>`;
    const pend = []; list.forEach(s => Object.entries(s.p.writing || {}).forEach(([n, w]) => { if (w.sent && w.grade == null) pend.push({ s, n, w }); }));
    $('#tw').innerHTML = pend.length ? `<div class="g3">${pend.map(x => `<button class="sectile" data-sid="${esc(x.s.id)}"><span class="b">${ic('pen')}</span><span>${esc(x.s.surname)} ${esc(x.s.name)}<small>Module ${x.n} · ${words(x.w.text)} words · ${fmt(x.w.sent)}</small></span></button>`).join('')}</div>` : `<div class="card mute">All writing is graded.</div>`;
    $$('[data-sid]', v).forEach(r => r.onclick = () => openStudent(S.find(s => s.id === r.dataset.sid), draw));
  };
  const load = async () => { S = await allStudents(); draw(); };
  $('#fc').onchange = e => { tf.c = e.target.value; draw(); }; $('#fq').oninput = e => { tf.q = e.target.value; draw(); }; $('#rf').onclick = load;
  $('#csv').onclick = () => { const rows = [['Surname', 'First name', 'Class', 'Overall %', 'Words', ...MODULES.map(m => m.n === 0 ? 'Starter %' : 'M' + m.n + ' %'), ...MODULES.filter(m => m.sections.includes('check')).map(m => (m.n === 0 ? 'Starter' : 'M' + m.n) + ' test %')]]; S.filter(s => s.p).forEach(s => { const p = Object.assign(blankP(), s.p); rows.push([s.surname, s.name, s.cls, overall(p), learned(p), ...MODULES.map(m => modPct(m, p)), ...MODULES.filter(m => m.sections.includes('check')).map(m => p.tests[m.n]?.pct ?? '')]); }); const txt = rows.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\n'); navigator.clipboard.writeText(txt).then(() => toast('Table copied — paste it into Excel'), () => { const d = modal(`<h3>CSV</h3><p class="mute">Select and copy the text.</p><textarea class="inp" readonly style="min-height:260px">${esc(txt)}</textarea>`, true); $('textarea', d).select(); }); };
  const accDraw = () => { const A = ACCESS.m; $('#acc').innerHTML = `<div class="between"><div><h3>${ic('lock')} Open for students</h3><p class="mute" style="margin:4px 0 0">Students see only the modules and topics you open. Tap a topic to open or close it.</p></div><span class="accst" id="accst"></span></div>
      <div class="accg">${MODULES.map(m => { const on = (A[m.n] || []), all = allTopicNums(m); return `<div class="accm ${on.length ? 'on' : ''}"><div class="acch"><b>${m.n === 0 ? 'Starter' : 'Module ' + m.n}</b><span>${esc(m.short)}</span><button class="acca" data-all="${m.n}">${on.length === all.length ? 'Close all' : 'Open all'}</button></div><div class="acct">${m.topics.map((t, i) => `<button class="${on.includes(i + 1) ? 'on' : ''}" data-m="${m.n}" data-t="${i + 1}">${on.includes(i + 1) ? ic('check') : ic('lock')}${i + 1}. ${esc(t)}</button>`).join('')}</div></div>`; }).join('')}</div>`;
    const save = async () => { localStorage.setItem('a10d_access', JSON.stringify(ACCESS)); $('#accst').textContent = 'Saving…'; await dbReady; if (DB) { try { await DB.doc('config/access').set(ACCESS); $('#accst').textContent = '✓ Saved for all students'; } catch (e) { $('#accst').textContent = 'Saved on this device only'; } } else $('#accst').textContent = 'Saved on this device'; };
    $$('#acc [data-t]').forEach(b => b.onclick = () => { const n = +b.dataset.m, t = +b.dataset.t; const a = new Set(ACCESS.m[n] || []); a.has(t) ? a.delete(t) : a.add(t); ACCESS = { m: { ...ACCESS.m, [n]: [...a].sort((x, y) => x - y) } }; accDraw(); save(); });
    $$('#acc [data-all]').forEach(b => b.onclick = () => { const m = M(+b.dataset.all), all = allTopicNums(m); const full = (ACCESS.m[m.n] || []).length === all.length; ACCESS = { m: { ...ACCESS.m, [m.n]: full ? [] : all } }; accDraw(); save(); }); };
  accDraw();
  $('#spw').onclick = () => { const d = modal(`<h2 style="font-size:28px">Class password for students</h2><p class="mute" style="margin-top:6px">Students enter their name, surname, class and this password to log in. Default password: <b>english10</b></p><form id="fsp" style="margin-top:16px"><div class="fld"><label>New class password</label><input class="inp" id="sp1" minlength="4" required></div><div class="err" id="spe"></div><button class="btn red" style="width:100%">Save</button></form>`);
    $('#fsp', d).onsubmit = async e => { e.preventDefault(); const h = await hash('s:' + $('#sp1').value); ls.set('a10d_shash', h); if (DB) { try { await DB.doc('config/student').set({ h }); } catch (er) { $('#spe').textContent = 'Saved on this device only.'; return; } } closeModal(); toast('Student password saved'); }; };
  $('#pw').onclick = () => { const d = modal(`<h2 style="font-size:28px">Change password</h2><form id="fp" style="margin-top:16px"><div class="fld"><label>New password</label><input class="inp" id="p1" type="password" minlength="5" required></div><div class="fld"><label>Repeat it</label><input class="inp" id="p2" type="password" required></div><div class="err" id="pe"></div><button class="btn red" style="width:100%">Save</button></form>`); $('#fp', d).onsubmit = async e => { e.preventDefault(); if ($('#p1').value !== $('#p2').value) { $('#pe').textContent = 'The passwords do not match.'; return; } const h = await hash('t:' + $('#p1').value); ls.set('a10d_thash', h); if (DB) { try { await DB.doc('config/teacher').set({ h }); } catch (er) { } } closeModal(); toast('Password changed'); }; };
  await dbReady; if (DB) { try { const un = DB.collection('students').onSnapshot(() => load(), () => { }); cleanup.push(un); } catch (e) { } }
  load();
}
function openStudent(s, redraw) {
  const p = Object.assign(blankP(), s.p);
  const d = modal(`<h2 style="font-size:30px;padding-right:40px">${esc(s.surname)} ${esc(s.name)}</h2><p class="mute">Class ${esc(s.cls)} · overall ${overall(p)}% · ${learned(p)} words · joined ${fmt(s.created)}</p>
   <div class="g2" style="margin-top:18px"><div><h3>Modules</h3>${MODULES.map(m => `<div class="mrow" style="grid-template-columns:120px minmax(0,1fr) 50px"><span>${m.n === 0 ? 'Starter' : 'Module ' + m.n}</span><div class="bar"><i style="width:${modPct(m, p)}%"></i></div><b>${modPct(m, p)}%</b></div>`).join('')}</div>
   <div><h3>Tests</h3>${Object.entries(p.tests).map(([n, t]) => `<div class="between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>${+n === 0 ? 'Starter' : 'Module ' + n}</span><b>${t.s}/${t.m} · ${t.pct}%</b></div>`).join('') || '<p class="mute">No tests yet.</p>'}
   <h3 style="margin-top:18px">Games</h3>${GAMES.map(g => `<div class="between" style="padding:4px 0"><span>${g.t}</span><b>${p.games[g.id] ?? '—'}</b></div>`).join('')}</div></div>
   <h3 style="margin-top:22px">Writing</h3>${Object.entries(p.writing).map(([n, w]) => `<div class="card" style="margin-top:10px"><div class="between"><b>Module ${n} · ${esc(M(+n).writing.type)}</b><span class="mute">${words(w.text)} words · ${fmt(w.at)}</span></div><p style="white-space:pre-wrap;margin:10px 0;font-family:Georgia,serif;line-height:1.7">${esc(w.text)}</p><div class="row" data-gn="${n}"><input class="inp" type="number" min="0" max="10" style="width:110px" placeholder="0–10" value="${w.grade ?? ''}"><input class="inp" style="flex:1;min-width:180px" placeholder="Feedback for the student" value="${esc(w.comment || '')}"><button class="btn red sm">Save grade</button></div></div>`).join('') || '<p class="mute">No writing yet.</p>'}`, true);
  $$('[data-gn]', d).forEach(r => $('button', r).onclick = async () => { const [g, c] = $$('input', r); const val = Math.round(+g.value); if (g.value === '' || val < 0 || val > 10) { toast('Enter a grade from 0 to 10'); return; }
    const fresh = await getStudent(s.id) || s; fresh.p = Object.assign(blankP(), fresh.p); fresh.p.writing[r.dataset.gn] = { ...fresh.p.writing[r.dataset.gn], grade: val, comment: c.value.trim() }; fresh.updated = Date.now();
    const all = ls.get('a10d_students', {}); all[fresh.id] = fresh; ls.set('a10d_students', all); if (DB) { try { await DB.doc('students/' + fresh.id).set(JSON.parse(JSON.stringify(fresh))); } catch (e) { } }
    Object.assign(s, fresh); toast('Grade saved'); redraw && redraw(); });
}

route();
