/* Innovative learning modes — one for every section of a module */
import { DEFS, ICONS, WORD_ICON } from './extra.js';

export const INNOV = {
  vocabulary: { name: 'Swipe Duel', icon: '⇆', tag: 'Swipe right if the word and the meaning match — as fast as you can!' },
  reading: { name: 'Speed Reader', icon: '⚡', tag: 'Read the text one word at a time at lightning speed, then answer.' },
  grammar: { name: 'Sentence Builder', icon: '▦', tag: 'Put the word tiles in the right order to build correct sentences.' },
  listening: { name: 'Dictation Studio', icon: '♫', tag: 'Hear a sentence and type it — every letter is checked live.' },
  speaking: { name: 'Shadowing Karaoke', icon: '🎤', tag: 'Follow the British voice word by word, then say it yourself.' },
  writing: { name: 'Power Writer', icon: '⚡', tag: 'Your text gains power with every smart word and linker you use.' },
  culture: { name: 'Time Machine', icon: '⏳', tag: 'Guess the year or the number hidden in the story.' },
  curricular: { name: 'Text Puzzle', icon: '🧩', tag: 'The sentences are mixed up — put the text back in order.' },
  liu: { name: 'Word Bomb', icon: '💣', tag: 'Write the right word form before the fuse burns down!' },
  check: { name: 'Boss Battle', icon: '⚔', tag: 'Defeat the module monster with correct answers.' }
};

let X;
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[“”"]/g, '').replace(/[^a-z0-9' -]/g, '').replace(/\s+/g, ' ').trim();
const sentences = t => String(t).match(/[^.!?]+[.!?]+["”’]?/g)?.map(s => s.trim()).filter(Boolean) || [t];
const toks = s => s.split(/\s+/).filter(Boolean);
let AC = null; function tone(kind) { try { FX.react(kind); } catch (e) { } try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t0 = AC.currentTime; const T = (f, d, v = .12, w = 'triangle', at = 0) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = w; o.frequency.value = f; g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(v, t0 + at + .01); g.gain.exponentialRampToValueAtTime(.001, t0 + at + d); o.connect(g); g.connect(AC.destination); o.start(t0 + at); o.stop(t0 + at + d + .05); };
  if (kind === 'ok') { T(660, .12); T(880, .18, .12, 'triangle', .08); } else if (kind === 'no') T(150, .25, .16, 'sawtooth'); else if (kind === 'win') [523, 659, 784, 1047].forEach((f, i) => T(f, .35, .12, 'triangle', i * .1)); else if (kind === 'boom') { T(80, .6, .3, 'sawtooth'); T(55, .8, .25, 'square', .05); } else T(1200, .03, .04, 'square'); } catch (e) { } }
const endCard = (el, { icon, title, sub, list = '', again }) => { el.innerHTML = `<div class="iend"><div class="ibig">${icon}</div><h3>${title}</h3><p>${sub}</p>${list}<button class="btn red" id="iag">${X.ic('refresh')}Play again</button></div>`; X.$('#iag', el).onclick = again; tone('win'); };

const BG = { vocabulary: 'page-vocabulary', reading: 'page-reading', grammar: 'page-grammar', listening: 'page-listening', speaking: 'page-speaking', writing: 'page-writing', culture: 'page-modules', curricular: null, liu: 'page-games', check: null };
const SAY = { ok: ['Brilliant!', 'Well done!', 'Spot on!', 'Excellent!', 'You nailed it!', 'Superb!'], no: ['Oops! Try again.', 'Not quite…', 'Almost!', 'Keep going!'], win: ['Fantastic! 🎉', 'You are a star! ⭐', 'Amazing work!'], boom: ['Boom! Never mind…', 'Ouch!'], hi: ['Hello! Let’s play!', 'Ready? Let’s go!', 'You can do it!'] };
const pickS = a => a[Math.random() * a.length | 0];
const OWL = `<svg viewBox="0 0 120 130" class="owl"><defs><radialGradient id="ob" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#3a6fd8"/><stop offset="1" stop-color="#10264A"/></radialGradient></defs>
 <g class="owb"><ellipse cx="60" cy="122" rx="30" ry="5" fill="rgba(0,0,0,.18)" class="osh"/>
 <path class="owing l" d="M22 70 Q6 88 20 108 Q30 96 32 80Z" fill="#0b1d45"/><path class="owing r" d="M98 70 Q114 88 100 108 Q90 96 88 80Z" fill="#0b1d45"/>
 <ellipse cx="60" cy="78" rx="38" ry="42" fill="url(#ob)"/><ellipse cx="60" cy="92" rx="24" ry="24" fill="#f6ead2"/>
 <path d="M48 86 q4 4 8 0 M58 92 q4 4 8 0 M48 98 q4 4 8 0 M64 84 q4 4 8 0" stroke="#d4a12a" stroke-width="2" fill="none"/>
 <g class="oeyes"><circle cx="45" cy="62" r="14" fill="#fff"/><circle cx="75" cy="62" r="14" fill="#fff"/><circle class="op" cx="47" cy="63" r="7" fill="#10264A"/><circle class="op" cx="77" cy="63" r="7" fill="#10264A"/><circle cx="49" cy="60" r="2.5" fill="#fff"/><circle cx="79" cy="60" r="2.5" fill="#fff"/>
  <rect class="olid" x="30" y="47" width="60" height="0" fill="#1d3f9a"/></g>
 <path class="ohap" d="M36 62 q9 -10 18 0 M66 62 q9 -10 18 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
 <path d="M56 72 L60 80 L64 72Z" fill="#e0a81c"/>
 <g class="ocap"><path d="M28 38 L60 26 L92 38 L60 50Z" fill="#10264A" stroke="#d4a12a" stroke-width="2"/><rect x="48" y="40" width="24" height="10" fill="#10264A"/><path d="M88 38 v16" stroke="#d4a12a" stroke-width="2.5"/><circle cx="88" cy="56" r="3.5" fill="#C8102E"/></g>
 <path d="M48 118 l-4 6 M52 118 v6 M68 118 v6 M72 118 l4 6" stroke="#e0a81c" stroke-width="3" stroke-linecap="round"/></g></svg>`;
const FX = { react() { } };

export function renderInnov(el, m, s, helpers) {
  X = helpers; const I = { vocabulary: 'Swipe Duel', reading: 'Speed Reader', grammar: 'Sentence Builder', listening: 'Dictation Studio', speaking: 'Shadowing Karaoke', writing: 'Power Writer', culture: 'Time Machine', curricular: 'Text Puzzle', liu: 'Word Bomb', check: 'Boss Battle' }[s];
  const img = BG[s] && X.has && X.has('assets/' + BG[s] + '.webp') ? 'assets/' + BG[s] + '.webp' : (X.modImg(m.n) || 'assets/hero-background.webp');
  const mimg = X.modImg(m.n) || 'assets/hero-background.webp';
  el.innerHTML = `<div class="ilive il-${s}" style="--img:url('${img}');--mimg:url('${mimg}')">
    <div class="ihead"><div class="ihimg"></div><div class="ihtxt"><small>${m.n === 0 ? 'Starter' : 'Module ' + m.n} · ✦ Innovative mode</small><h3>${I}</h3></div><div class="ihdeco">${Array.from({ length: 14 }, (_, i) => `<i style="--d:${(i * .37) % 4}s;--x:${(i * 53) % 100}%;--s:${.5 + (i % 4) * .25}"></i>`).join('')}</div></div>
    <div class="ibody"></div><canvas class="ifx"></canvas>
    <div class="mascot"><div class="mbub">${pickS(SAY.hi)}</div>${OWL}</div></div>`;
  const root = X.$('.ilive', el), body = X.$('.ibody', el), cv = X.$('.ifx', el), mas = X.$('.mascot', el), bub = X.$('.mbub', el);
  // confetti / sparkle canvas
  const ctx = cv.getContext('2d'); let parts = [], raf = 0, last = { x: .5, y: .4 };
  root.addEventListener('pointerdown', e => { const r = root.getBoundingClientRect(); last = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; }, true);
  const fit = () => { cv.width = root.clientWidth; cv.height = root.clientHeight; };
  const loop = () => { raf = requestAnimationFrame(loop); if (!parts.length) { ctx.clearRect(0, 0, cv.width, cv.height); return; } if (cv.width !== root.clientWidth || cv.height !== root.clientHeight) fit(); ctx.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter(p => (p.life -= .016) > 0); parts.forEach(p => { p.vy += p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.globalAlpha = Math.min(1, p.life * 1.5); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      if (p.t === 'star') { ctx.beginPath(); for (let k = 0; k < 10; k++) { const rad = k % 2 ? p.sz * .45 : p.sz, a = k * Math.PI / 5; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } ctx.fill(); } else if (p.t === 'txt') { ctx.font = `800 ${p.sz}px Inter`; ctx.textAlign = 'center'; ctx.fillText(p.txt, 0, 0); } else ctx.fillRect(-p.sz / 2, -p.sz / 4, p.sz, p.sz / 2); ctx.restore(); }); };
  raf = requestAnimationFrame(loop); X.cleanup.push(() => cancelAnimationFrame(raf));
  const COLS = ['#C8102E', '#f6d27a', '#1d3f9a', '#1f9d6b', '#8a4dd8', '#ffffff'];
  const burst = (n, kind) => { fit(); const W = cv.width, H = cv.height; for (let i = 0; i < n; i++) { if (kind === 'confetti') parts.push({ x: Math.random() * W, y: -20 - Math.random() * H * .3, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 3, g: .05, r: Math.random() * 6, vr: (Math.random() - .5) * .3, sz: 8 + Math.random() * 8, c: COLS[i % COLS.length], life: 3.2, t: i % 4 ? 'rect' : 'star' });
      else { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5; parts.push({ x: last.x * W, y: last.y * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: .15, r: 0, vr: .2, sz: 6 + Math.random() * 7, c: kind === 'no' ? '#ff5a6e' : COLS[i % 5], life: 1, t: 'star' }); } } };
  const pop = txt => { fit(); parts.push({ x: last.x * cv.width, y: last.y * cv.height - 10, vx: 0, vy: -1.6, g: .02, r: 0, vr: 0, sz: 30, c: '#1f9d6b', life: 1.2, t: 'txt', txt }); };
  let bt = 0; const talk = (kind, txt) => { mas.className = 'mascot ' + kind; bub.textContent = txt; bub.classList.add('show'); clearTimeout(bt); bt = setTimeout(() => { mas.className = 'mascot'; bub.classList.remove('show'); }, 1800); };
  FX.react = kind => { if (!document.body.contains(root)) return; if (kind === 'ok') { burst(18, 'ok'); pop('✓'); talk('happy', pickS(SAY.ok)); } else if (kind === 'no') { talk('sad', pickS(SAY.no)); } else if (kind === 'win') { burst(140, 'confetti'); talk('cheer', pickS(SAY.win)); } else if (kind === 'boom') { root.classList.remove('quake'); void root.offsetWidth; root.classList.add('quake'); talk('sad', pickS(SAY.boom)); } };
  setTimeout(() => bub.classList.add('show'), 300); setTimeout(() => bub.classList.remove('show'), 2600);
  mas.onclick = () => talk('happy', pickS(SAY.hi));
  const f = { vocabulary: swipe, reading: speed, grammar: builder, listening: dictation, speaking: shadow, writing: power, culture: timeMachine, curricular: puzzle, liu: bomb, check: boss }[s];
  f(body, m);
}
const orb = (w, k, size = 64) => { const P = [['#C8102E', '#ff6b6b'], ['#10264A', '#3a6fd8'], ['#1E7F86', '#4fd1c5'], ['#B5893A', '#f6d27a'], ['#4B3FA8', '#9b8cff'], ['#2F7D4E', '#7bd88f']][k % 6], id = 'o' + Math.random().toString(36).slice(2, 7);
  return `<svg class="orb" width="${size}" height="${size}" viewBox="0 0 48 48"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${P[1]}"/><stop offset="1" stop-color="${P[0]}"/></radialGradient></defs><circle cx="24" cy="24" r="22" fill="url(#${id})" stroke="#f6d27a" stroke-width="2"/><ellipse cx="18" cy="13" rx="9" ry="4.5" fill="#fff" opacity=".3"/><g transform="translate(12 12)" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[WORD_ICON[w] || 'book'] || ICONS.book}</g></svg>`; };

/* 1 ─ Swipe Duel */
function swipe(el, m) {
  const { esc, ic } = X; const V = m.vocab; let deck = shuf(V).concat(shuf(V)).slice(0, 14).map(v => { const ok = Math.random() < .5; const other = shuf(V.filter(x => x !== v))[0]; return { w: v[0], ipa: v[1], mean: ok ? v[2] : other[2], ok, real: v[2] }; });
  let i = 0, score = 0, streak = 0, best = 0, left = 45, missed = [];
  el.innerHTML = `<div class="iwrap swp"><div class="ihud"><span>⏱ <b id="st">45</b>s</span><span>Score <b id="ss">0</b></span><span class="istreak" id="sk">🔥 0</span></div>
    <div class="sdeck" id="sd"></div><div class="sbtns"><button class="sno" id="sn">${ic('x')}<span>No match</span></button><button class="syes" id="sy">${ic('check')}<span>Match</span></button></div><p class="mute ic2">Tip: drag the card, or use ← and → keys</p></div>`;
  const $ = q => X.$(q, el);
  const timer = setInterval(() => { if (!$('#st')) return clearInterval(timer); left--; $('#st').textContent = left; if (left <= 0) finish(); }, 1000); X.cleanup.push(() => clearInterval(timer));
  const key = e => { if (e.key === 'ArrowRight') answer(true); if (e.key === 'ArrowLeft') answer(false); }; addEventListener('keydown', key); X.cleanup.push(() => removeEventListener('keydown', key));
  function card() {
    if (i >= deck.length) return finish(); const c = deck[i];
    $('#sd').innerHTML = `<div class="scard" id="sc"><span class="stag yes">MATCH</span><span class="stag no">NO</span><small>${i + 1} / ${deck.length}</small>${orb(c.w, i, 74)}<h3>${esc(c.w)}</h3><p class="sipa">${esc(c.ipa)}</p><div class="smean">${esc(c.mean)}</div></div><div class="scard back"></div>`;
    const sc = $('#sc'); let x0 = null, dx = 0;
    sc.onpointerdown = e => { x0 = e.clientX; sc.setPointerCapture(e.pointerId); sc.style.transition = 'none'; };
    sc.onpointermove = e => { if (x0 === null) return; dx = e.clientX - x0; sc.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; sc.classList.toggle('ly', dx > 40); sc.classList.toggle('ln', dx < -40); };
    sc.onpointerup = () => { if (x0 === null) return; x0 = null; sc.style.transition = ''; if (Math.abs(dx) > 90) answer(dx > 0); else { sc.style.transform = ''; sc.classList.remove('ly', 'ln'); } dx = 0; };
  }
  function answer(yes) {
    const c = deck[i]; if (!c || left <= 0) return; const sc = $('#sc'); const right = yes === c.ok;
    if (right) { streak++; best = Math.max(best, streak); score += 10 * Math.min(5, 1 + Math.floor(streak / 3)); tone('ok'); } else { streak = 0; missed.push(c); tone('no'); }
    sc.style.transform = `translateX(${yes ? 600 : -600}px) rotate(${yes ? 30 : -30}deg)`; sc.style.opacity = 0; sc.classList.add(right ? 'good' : 'bad');
    $('#ss').textContent = score; $('#sk').textContent = `🔥 ${streak}${streak >= 3 ? ' ×' + Math.min(5, 1 + Math.floor(streak / 3)) : ''}`; $('#sk').classList.toggle('hot', streak >= 3);
    i++; setTimeout(card, 260);
  }
  function finish() { clearInterval(timer); removeEventListener('keydown', key); endCard(el, { icon: score >= 100 ? '🏆' : '⭐', title: `${score} points`, sub: `Best streak: ${best} · Cards: ${i}`, list: missed.length ? `<div class="imiss"><b>Review these:</b>${missed.map(c => `<span>${esc(c.w)} — ${esc(c.real)}</span>`).join('')}</div>` : '<p>Perfect — no mistakes!</p>', again: () => swipe(el, m) }); }
  $('#sy').onclick = () => answer(true); $('#sn').onclick = () => answer(false);
  card();
}

/* 2 ─ Speed Reader */
function speed(el, m) {
  const { esc, ic } = X; const R = m.reading; const W = toks(R.text); let wpm = 220, idx = 0, tmr = 0, run = false;
  el.innerHTML = `<div class="iwrap spr"><div class="sprbox"><div class="sprguide"></div><div class="sprw" id="sw"><span class="mute">Press ▶ to start</span></div><div class="sprbar"><i id="sb"></i></div></div>
    <div class="sprctl"><button class="btn red" id="sgo">${ic('play')}Start</button><label>Speed <input type="range" id="sv" min="120" max="480" step="20" value="220"><b id="svl">220</b> wpm</label><button class="btn line sm" id="sr">${ic('refresh')}Restart</button></div>
    <p class="mute">Keep your eyes on the <b style="color:#C8102E">red letter</b>. Your brain reads faster when your eyes do not move!</p><div id="sq"></div></div>`;
  const $ = q => X.$(q, el);
  const orp = w => { const p = Math.max(0, Math.min(w.length - 1, Math.floor(w.length * .35) - (w.length > 6 ? 0 : 0))); return `${esc(w.slice(0, p))}<b>${esc(w[p] || '')}</b>${esc(w.slice(p + 1))}`; };
  const step = () => { if (idx >= W.length) { stop(); questions(); return; } const w = W[idx]; const sw = $('#sw'); if (!sw) return stop(); sw.innerHTML = `<span class="o">${orp(w)}</span>`; const o = sw.firstChild; const b = o.querySelector('b'); if (b) o.style.transform = `translateX(${-(b.offsetLeft + b.offsetWidth / 2)}px)`; $('#sb').style.width = (idx + 1) / W.length * 100 + '%'; idx++; tmr = setTimeout(step, 60000 / wpm * (/[.,;:!?]$/.test(w) ? 1.8 : w.length > 8 ? 1.3 : 1)); };
  const stop = () => { run = false; clearTimeout(tmr); if ($('#sgo')) $('#sgo').innerHTML = `${ic('play')}${idx && idx < W.length ? 'Continue' : 'Start'}`; };
  X.cleanup.push(() => clearTimeout(tmr));
  $('#sgo').onclick = () => { if (run) return stop(); if (idx >= W.length) idx = 0; run = true; $('#sgo').innerHTML = `${ic('pause')}Pause`; $('#sq').innerHTML = ''; step(); };
  $('#sv').oninput = e => { wpm = +e.target.value; $('#svl').textContent = wpm; };
  $('#sr').onclick = () => { stop(); idx = 0; $('#sb').style.width = 0; $('#sw').innerHTML = '<span class="mute">Press ▶ to start</span>'; $('#sq').innerHTML = ''; };
  function questions() {
    const Q = R.mc.concat(R.tfd.filter(t => t[1] !== 'DS').slice(0, 2).map(t => [t[0], ['True', 'False'], t[1] === 'T' ? 0 : 1])); let ok = 0, n = 0;
    $('#sq').innerHTML = `<h3 style="margin:18px 0 8px">How much did you understand at ${wpm} words per minute?</h3>${Q.map((q, i) => `<div class="iq" data-q="${i}"><p>${esc(q[0])}</p><div>${q[1].map((o, j) => `<button data-j="${j}">${esc(o)}</button>`).join('')}</div></div>`).join('')}<p class="ires" id="sres"></p>`;
    X.$$('.iq', el).forEach(d => d.querySelectorAll('button').forEach(b => b.onclick = () => { if (d.dataset.done) return; d.dataset.done = 1; const q = Q[+d.dataset.q], r = +b.dataset.j === q[2]; b.classList.add(r ? 'ok' : 'no'); d.querySelectorAll('button')[q[2]].classList.add('ok'); n++; if (r) ok++; tone(r ? 'ok' : 'no'); if (n === Q.length) $('#sres').innerHTML = `Comprehension: <b>${Math.round(ok / n * 100)}%</b> at <b>${wpm} wpm</b>. ${ok / n >= .8 ? 'Try a higher speed! 🚀' : 'Try a slower speed and read again.'}`; }));
  }
}

/* 3 ─ Sentence Builder */
function builder(el, m) {
  const { esc, ic } = X; const ex = shuf((m.grammar || []).flatMap(g => g.ex.map(x => ({ s: x[0].replace(/_{2,}/, x[1][x[2]]), why: x[3], t: g.t })))).filter(x => toks(x.s).length <= 14).slice(0, 6);
  let k = 0, score = 0;
  const draw = () => {
    if (k >= ex.length) return endCard(el, { icon: '🏗', title: `${score} / ${ex.length} sentences`, sub: 'Great building! Word order is the skeleton of English grammar.', again: () => builder(el, m) });
    const x = ex[k], words = toks(x.s); let pool = shuf(words.map((w, i) => ({ w, i }))); if (pool.every((p, i) => p.i === i)) pool = pool.reverse(); let line = [];
    el.innerHTML = `<div class="iwrap bld"><div class="ihud"><span>${esc(x.t)}</span><span>Sentence <b>${k + 1} / ${ex.length}</b></span><span>Score <b>${score}</b></span></div>
      <div class="bline" id="bl"><span class="mute">Tap the tiles below to build the sentence…</span></div><div class="bpool" id="bp"></div>
      <div class="row" style="gap:10px;justify-content:center;margin-top:16px"><button class="btn line sm" id="bc">${ic('refresh')}Clear</button><button class="btn red" id="bk">${ic('check')}Check</button></div><p class="ires" id="br"></p></div>`;
    const $ = q => X.$(q, el);
    const paint = () => { $('#bl').innerHTML = line.length ? line.map((t, i) => `<button class="tile in" data-l="${i}">${esc(t.w)}</button>`).join('') : '<span class="mute">Tap the tiles below to build the sentence…</span>'; $('#bp').innerHTML = pool.map((t, i) => `<button class="tile" data-p="${i}">${esc(t.w)}</button>`).join('');
      X.$$('[data-p]', el).forEach(b => b.onclick = () => { tone(); line.push(pool.splice(+b.dataset.p, 1)[0]); paint(); }); X.$$('[data-l]', el).forEach(b => b.onclick = () => { pool.push(line.splice(+b.dataset.l, 1)[0]); paint(); }); };
    paint();
    $('#bc').onclick = () => { pool = pool.concat(line); line = []; paint(); };
    $('#bk').onclick = () => { if (pool.length) return X.toast('Use all the tiles first'); const ok = line.map(t => t.w).join(' ') === words.join(' ');
      X.$$('#bl .tile', el).forEach((b, i) => b.classList.add(line[i].w === words[i] ? 'ok' : 'no'));
      if (ok) { score++; tone('ok'); $('#br').innerHTML = `✓ Correct! <span class="mute">${esc(x.why || '')}</span>`; } else { tone('no'); $('#br').innerHTML = `The correct sentence: <b>${esc(x.s)}</b><br><span class="mute">${esc(x.why || '')}</span>`; }
      $('#bk').outerHTML = `<button class="btn red" id="bn">Next ${ic('arrow')}</button>`; $('#bn').onclick = () => { k++; draw(); }; };
  };
  draw();
}

/* 4 ─ Dictation Studio */
function dictation(el, m) {
  const { esc, ic } = X; const src = m.listening ? sentences(m.listening.script) : m.vocab.map(v => v[3]);
  const S = shuf(src.filter(s => toks(s).length >= 5 && toks(s).length <= 16)).slice(0, 5); let k = 0, total = 0;
  const draw = () => {
    if (k >= S.length) return endCard(el, { icon: '🎧', title: `Accuracy ${Math.round(total / S.length)}%`, sub: 'Dictation trains your ears, spelling and grammar at the same time.', again: () => dictation(el, m) });
    const t = S[k], T = toks(t);
    el.innerHTML = `<div class="iwrap dic"><div class="ihud"><span>Sentence <b>${k + 1} / ${S.length}</b></span><span>${T.length} words</span><span>Accuracy <b id="da">0%</b></span></div>
      <div class="deq" id="deq">${Array.from({ length: 24 }, (_, i) => `<i style="--d:${(i * .13) % 1}s"></i>`).join('')}</div><div class="dplay"><button class="dbtn" id="d1">${ic('volume')}<span>Listen</span></button><button class="dbtn slow" id="d2">🐢<span>Slowly</span></button></div>
      <div class="dslots" id="ds">${T.map(() => '<i></i>').join('')}</div>
      <textarea id="dt" rows="2" placeholder="Type what you hear…" autocapitalize="off" spellcheck="false"></textarea>
      <div class="row" style="gap:10px;justify-content:center;margin-top:12px"><button class="btn line sm" id="dr">${ic('eye')}Show the answer</button><button class="btn red" id="dn">Next ${ic('arrow')}</button></div></div>`;
    const $ = q => X.$(q, el); let acc = 0;
    const sp = r => { $('#deq').classList.add('on'); X.say(t, { rate: r, onEnd: () => $('#deq') && $('#deq').classList.remove('on') }); setTimeout(() => $('#deq') && $('#deq').classList.remove('on'), toks(t).length * 600 / r + 800); }; $('#d1').onclick = () => sp(.95); $('#d2').onclick = () => sp(.65);
    const check = () => { const U = toks($('#dt').value); let good = 0; $('#ds').innerHTML = T.map((w, i) => { const u = U[i]; if (!u) return '<i></i>'; const ok = norm(u) === norm(w); if (ok) good++; return `<i class="${ok ? 'ok' : 'no'}">${esc(ok ? w : u)}</i>`; }).join(''); acc = Math.round(good / T.length * 100); $('#da').textContent = acc + '%'; if (acc === 100 && !$('#ds').dataset.w) { $('#ds').dataset.w = 1; tone('win'); } };
    $('#dt').oninput = check; $('#dr').onclick = () => { $('#ds').innerHTML = T.map(w => `<i class="rev">${esc(w)}</i>`).join(''); acc = Math.min(acc, 50); };
    $('#dn').onclick = () => { total += acc; k++; draw(); }; setTimeout(() => sp(.95), 400);
  };
  draw();
}

/* 5 ─ Shadowing Karaoke */
function shadow(el, m) {
  const { esc, ic } = X; const S = shuf(m.vocab.map(v => v[3]).concat(m.listening ? sentences(m.listening.script).filter(s => toks(s).length <= 14) : [])).slice(0, 6); let k = 0, scores = [];
  const getDict = X.getDict; const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const draw = () => {
    if (k >= S.length) return endCard(el, { icon: '🎤', title: `Average ${Math.round(scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length))}%`, sub: 'Shadowing is how actors and interpreters learn natural rhythm and intonation.', again: () => shadow(el, m) });
    const t = S[k], T = toks(t);
    el.innerHTML = `<div class="iwrap kar"><div class="ihud"><span>Sentence <b>${k + 1} / ${S.length}</b></span><span>1 · Listen &nbsp; 2 · Repeat</span></div>
      <div class="kstage"><div class="kspot"></div><div class="deq on k">${Array.from({ length: 30 }, (_, i) => `<i style="--d:${(i * .11) % 1}s"></i>`).join('')}</div></div><div class="kline" id="kl">${T.map(w => `<span>${esc(w)}</span>`).join(' ')}</div>
      <div class="row" style="gap:12px;justify-content:center;flex-wrap:wrap"><button class="btn line" id="kp">${ic('volume')}Listen</button><button class="kmic" id="km">${ic('mic')}</button><button class="btn red" id="kn">Next ${ic('arrow')}</button></div>
      <p class="kst" id="ks">Press <b>Listen</b>, then the microphone and say the sentence.</p><textarea id="kt" rows="2" class="hidden" placeholder="Voice input is not available here — type what you said"></textarea><div class="kscore" id="kc"></div></div>`;
    const $ = q => X.$(q, el); const spans = X.$$('#kl span', el);
    const idxAt = p => { const c = Math.floor(p * t.length); let acc = 0; for (let i = 0; i < T.length; i++) { acc += T[i].length + 1; if (acc > c) return i; } return T.length - 1; };
    $('#kp').onclick = () => { spans.forEach(s => s.className = ''); X.say(t, { rate: .9, onProg: p => { const n = idxAt(p); spans.forEach((s, i) => s.className = i < n ? 'done' : i === n ? 'now' : ''); }, onEnd: () => spans.forEach(s => s.className = 'done') }); };
    const grade = said => { const U = toks(norm(said)); const bag = U.slice(); let hit = 0; spans.forEach((s, i) => { const w = norm(T[i]); const j = bag.indexOf(w); if (j >= 0) { bag.splice(j, 1); hit++; s.className = 'hit'; } else s.className = 'miss'; }); const sc = Math.round(hit / T.length * 100); scores[k] = sc; $('#kc').innerHTML = `<b>${sc}%</b> ${sc >= 90 ? 'Excellent! 🌟' : sc >= 70 ? 'Good — try once more!' : 'Listen again and repeat slowly.'}<div class="mute">You said: “${esc(said)}”</div>`; tone(sc >= 70 ? 'ok' : 'no'); };
    const dict = getDict();
    $('#km').onclick = () => {
      const b = $('#km');
      if (dict) { if (b.classList.contains('live')) { dict.stop().catch(() => { }); return; } let fin = ''; b.classList.add('live'); $('#ks').textContent = 'Listening… speak now, then press the microphone again.'; try { dict.onFinal(({ text }) => { fin += text + ' '; }); dict.onState(({ state }) => { if (state === 'idle') { b.classList.remove('live'); if (fin.trim()) grade(fin); else $('#ks').textContent = 'I did not hear anything — try again.'; } }); } catch (e) { } dict.start().catch(() => { b.classList.remove('live'); useType(); }); return; }
      if (SR) { const r = new SR(); r.lang = 'en-GB'; r.interimResults = false; b.classList.add('live'); $('#ks').textContent = 'Listening… speak now.'; r.onresult = e => grade(e.results[0][0].transcript); r.onend = () => b.classList.remove('live'); r.onerror = () => { b.classList.remove('live'); useType(); }; r.start(); return; }
      useType();
    };
    const useType = () => { $('#kt').classList.remove('hidden'); $('#ks').textContent = 'Voice input is not available — type the sentence from memory and press Enter.'; $('#kt').focus(); $('#kt').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); grade($('#kt').value); } }; };
    $('#kn').onclick = () => { if (scores[k] === undefined) scores[k] = 0; k++; draw(); };
    setTimeout(() => $('#kp') && $('#kp').click(), 400);
  };
  draw();
}

/* 6 ─ Power Writer */
function power(el, m) {
  const { esc } = X; const W = m.writing; const key = 'a10d_pw_' + m.n; let txt = ''; try { txt = localStorage.getItem(key) || ''; } catch (e) { }
  const target = +(W.topic.match(/(\d+)\s*[–-]\s*(\d+)/) || [0, 0, 150])[2] || 150;
  el.innerHTML = `<div class="iwrap pwr"><div class="pwl"><p class="pwt"><b>${esc(W.type)}:</b> ${esc(W.topic)}</p><textarea id="pt" placeholder="Start writing here…">${esc(txt)}</textarea><div class="pwc"><span id="pc">0 words</span><span class="mute">Saved automatically</span></div></div>
    <div class="pwr2"><div class="pmeter"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50"/><circle id="pa" cx="60" cy="60" r="50"/></svg><div><b id="pp">0</b><span id="pl">Start!</span></div></div>
      <div class="pgrp"><h4>⚡ Power words <span id="pv"></span></h4><div class="pchips">${W.vocab.map(v => `<span data-v="${esc(v)}">${esc(v)}</span>`).join('')}</div></div>
      <div class="pgrp"><h4>🔗 Linkers <span id="pk"></span></h4><div class="pchips">${W.linkers.map(v => `<span data-k="${esc(v)}">${esc(v)}</span>`).join('')}</div></div>
      <div class="pgrp"><h4>📐 Checklist</h4><ul class="pchk"><li id="c1">${target - 30}–${target} words</li><li id="c2">3+ paragraphs</li><li id="c3">Varied sentences (avg 10+ words)</li><li id="c4">A question or exclamation</li></ul></div></div></div>`;
  const $ = q => X.$(q, el); const ta = $('#pt');
  const has = (t, phrase) => { const T = toks(norm(t)); const P = toks(norm(phrase)).filter(w => w.length > 3); if (!P.length) return (' ' + norm(t) + ' ').includes(' ' + norm(phrase) + ' '); const pre = w => w.slice(0, Math.max(3, w.length - 2)); const key = P.reduce((a, b) => b.length > a.length ? b : a);
    return T.some((w, i) => { if (!w.startsWith(pre(key))) return false; const win = T.slice(Math.max(0, i - 4), i + 4); return P.filter(p => win.some(x => x.startsWith(pre(p)))).length >= Math.ceil(P.length / 2); }); };
  const upd = () => { const t = ta.value; try { localStorage.setItem(key, t); } catch (e) { } const wc = toks(t).length; const ss = sentences(t).filter(s => toks(s).length > 1); const avg = ss.length ? wc / ss.length : 0; const paras = t.split(/\n\s*\n|\n/).filter(p => toks(p).length > 3).length;
    let v = 0; X.$$('[data-v]', el).forEach(c => { const on = has(t, c.dataset.v); c.classList.toggle('on', on); if (on) v++; }); let k = 0; X.$$('[data-k]', el).forEach(c => { const on = has(t, c.dataset.k); c.classList.toggle('on', on); if (on) k++; });
    const c1 = wc >= target - 30, c2 = paras >= 3, c3 = avg >= 10, c4 = /[?!]/.test(t); [c1, c2, c3, c4].forEach((c, i) => $('#c' + (i + 1)).classList.toggle('on', c));
    const p = Math.round(Math.min(1, wc / target) * 35 + v / W.vocab.length * 25 + k / W.linkers.length * 20 + (c2 ? 8 : 0) + (c3 ? 8 : 0) + (c4 ? 4 : 0));
    $('#pc').textContent = `${wc} words`; $('#pp').textContent = p; $('#pv').textContent = `${v}/${W.vocab.length}`; $('#pk').textContent = `${k}/${W.linkers.length}`;
    $('#pa').style.strokeDashoffset = 314 * (1 - p / 100); const lv = p >= 85 ? ['Brilliant ⚡', '#1f9d6b'] : p >= 60 ? ['Strong 💪', '#1d3f9a'] : p >= 30 ? ['Getting there', '#e0a81c'] : ['Start!', '#C8102E']; $('#pl').textContent = lv[0]; $('#pa').style.stroke = lv[1];
    const pr = upd.prev || 0; if (p >= 85 && pr < 85) tone('win'); else if (v + k > (upd.vk || 0)) tone('ok'); upd.prev = p; upd.vk = v + k; };
  ta.oninput = upd; upd();
}

/* 7 ─ Time Machine */
function timeMachine(el, m) {
  const { esc, ic } = X; const A = m.culture; const S = sentences(A.text).map(s => ({ s, n: (s.match(/\b(1[0-9]{3}|20[0-9]{2}|\d{1,3}(?:,\d{3})*)\b/) || [])[0] })).filter(x => x.n);
  if (S.length < 2) return puzzle(el, m, A);
  let k = 0, pts = 0;
  const draw = () => {
    if (k >= S.length) return endCard(el, { icon: '⏳', title: `${pts} points`, sub: `You travelled through “${esc(A.title)}”.`, again: () => timeMachine(el, m) });
    const x = S[k], val = +x.n.replace(/,/g, ''), year = /^(1[5-9]|20)\d\d$/.test(x.n); const lo = year ? 1800 : 0, hi = year ? 2030 : Math.max(10, Math.ceil(val * 2.5 / 10) * 10); let g = Math.round((lo + hi) / 2);
    el.innerHTML = `<div class="iwrap tm"><div class="ihud"><span>${esc(A.title)}</span><span>Clue <b>${k + 1} / ${S.length}</b></span><span>Points <b>${pts}</b></span></div>
      <div class="tmring"><div class="tmv" id="tv">${g}</div><small>${year ? 'Which year?' : 'Which number?'}</small></div>
      <p class="tmq">${esc(x.s).replace(esc(x.n), '<span class="xbl">???</span>')}</p>
      <input type="range" id="tr" min="${lo}" max="${hi}" value="${g}" step="1"><div class="tmsc"><span>${lo}</span><span>${hi}</span></div>
      <div class="row" style="justify-content:center"><button class="btn red" id="tg">${ic('clock')}Travel!</button></div><p class="ires" id="tres"></p></div>`;
    const $ = q => X.$(q, el);
    $('#tr').oninput = e => { g = +e.target.value; $('#tv').textContent = g; tone(); };
    $('#tg').onclick = () => { const d = Math.abs(g - val), span = hi - lo; const p = Math.round(100 * Math.exp(-d / (year ? 25 : Math.max(2, val * .2)))); pts += p; X.$('.tm', el).classList.add('warp'); tone(p > 70 ? 'win' : p > 0 ? 'ok' : 'no');
      setTimeout(() => { $('#tv').textContent = x.n; X.$('.tmq', el).innerHTML = esc(x.s).replace(esc(x.n), `<b class="tmhit">${esc(x.n)}</b>`); $('#tres').innerHTML = `${d === 0 ? '🎯 Exactly right!' : `You were ${d} away.`} <b>+${p}</b>`; $('#tg').outerHTML = `<button class="btn red" id="tn">Next ${ic('arrow')}</button>`; $('#tn').onclick = () => { k++; draw(); }; }, 700); };
  };
  draw();
}

/* 8 ─ Text Puzzle */
function puzzle(el, m, art) {
  const { esc, ic } = X; const A = art || m.curricular; const S = sentences(A.text); let order = shuf(S.map((_, i) => i)); if (order.every((v, i) => v === i)) order.reverse(); let sel = null, moves = 0;
  el.innerHTML = `<div class="iwrap pz"><div class="ihud"><span>${esc(A.subject ? A.subject + ' · ' : '')}${esc(A.title)}</span><span>Moves <b id="pm">0</b></span></div>
    <p class="mute" style="text-align:center">Drag the sentences, or tap one sentence and then another to swap them. Make the text logical again!</p><div class="pzl" id="pl"></div>
    <div class="row" style="justify-content:center;gap:10px"><button class="btn line sm" id="ph">💡 Show the first sentence</button><button class="btn red" id="pk">${ic('check')}Check the order</button></div><p class="ires" id="pr"></p></div>`;
  const $ = q => X.$(q, el);
  const paint = () => { $('#pl').innerHTML = order.map((si, i) => `<div class="pzs ${sel === i ? 'sel' : ''}" draggable="true" data-i="${i}"><b>${i + 1}</b><span>${esc(S[si])}</span><i>⋮⋮</i></div>`).join('');
    X.$$('.pzs', el).forEach(d => { d.onclick = () => { const i = +d.dataset.i; if (sel === null) sel = i; else { [order[sel], order[i]] = [order[i], order[sel]]; sel = null; moves++; $('#pm').textContent = moves; tone(); } paint(); };
      d.ondragstart = e => { e.dataTransfer.setData('text', d.dataset.i); d.classList.add('drag'); }; d.ondragover = e => e.preventDefault(); d.ondrop = e => { e.preventDefault(); const a = +e.dataTransfer.getData('text'), b = +d.dataset.i; const [it] = order.splice(a, 1); order.splice(b, 0, it); sel = null; moves++; $('#pm').textContent = moves; tone(); paint(); }; }); };
  paint();
  $('#ph').onclick = () => { const j = order.indexOf(0); [order[0], order[j]] = [order[j], order[0]]; paint(); X.$$('.pzs', el)[0].classList.add('ok'); };
  $('#pk').onclick = () => { let good = 0; X.$$('.pzs', el).forEach((d, i) => { const ok = order[i] === i; d.classList.toggle('ok', ok); d.classList.toggle('no', !ok); if (ok) good++; });
    if (good === S.length) { tone('win'); $('#pr').innerHTML = `🧩 Perfect! Solved in ${moves} moves.`; const qs = A.q || []; if (qs.length) $('#pr').insertAdjacentHTML('afterend', `<div>${qs.map((q, i) => `<div class="iq" data-q="${i}"><p>${esc(q[0])}</p><div>${q[1].map((o, j) => `<button data-j="${j}">${esc(o)}</button>`).join('')}</div></div>`).join('')}</div>`); X.$$('.iq', el).forEach(d => d.querySelectorAll('button').forEach(b => b.onclick = () => { const q = qs[+d.dataset.q]; d.querySelectorAll('button')[q[2]].classList.add('ok'); if (+b.dataset.j !== q[2]) b.classList.add('no'); })); }
    else { tone('no'); $('#pr').textContent = `${good} of ${S.length} sentences are in the right place. Keep going!`; } };
}

/* 9 ─ Word Bomb */
function bomb(el, m) {
  const { esc, ic } = X; let Q = (m.liu || []).map(x => ({ q: x[0], a: x[1].split('|'), h: x[2] }));
  if (Q.length < 3) Q = m.vocab.map(v => { const re = new RegExp('\\b' + v[0].split(' ')[0].replace(/e$/, '') + '\\w*', 'i'); const mt = v[3].match(re); return mt ? { q: v[3].replace(mt[0], '___') + ` (${v[0].toUpperCase()})`, a: [mt[0]], h: v[2] } : null; }).filter(Boolean);
  Q = shuf(Q).slice(0, 6); let k = 0, saved = 0, tm = 0; const FUSE = 20;
  const draw = () => {
    if (k >= Q.length) return endCard(el, { icon: saved === Q.length ? '🦸' : '💣', title: `${saved} / ${Q.length} bombs defused`, sub: saved === Q.length ? 'Bomb squad hero!' : 'Practise word formation and try again!', again: () => bomb(el, m) });
    const x = Q[k]; let left = FUSE, over = false;
    el.innerHTML = `<div class="iwrap bm"><div class="ihud"><span>Bomb <b>${k + 1} / ${Q.length}</b></span><span>Defused <b>${saved}</b></span></div>
      <div class="bstage" id="bs"><div class="bomb" id="bb"><div class="bfuse"><i id="bf"></i><span class="bspark" id="bk"></span></div><div class="bbody"><b id="bt">${FUSE}</b></div></div></div>
      <p class="bmq">${esc(x.q).replace(/_{2,}/, '<span class="xbl">?</span>')}</p>
      <div class="xin2" style="max-width:520px;margin:0 auto"><input id="bi" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the word…"><button class="btn red" id="bg">✂ Cut the wire</button></div><p class="ires" id="br"></p></div>`;
    const $ = q => X.$(q, el); $('#bi').focus();
    const end = ok => { if (over) return; over = true; clearInterval(tm); const bs = $('#bs'); if (ok) { saved++; bs.classList.add('safe'); tone('win'); $('#br').innerHTML = `✅ Defused! <b>${esc(x.a[0])}</b> <span class="mute">${esc(x.h || '')}</span>`; } else { bs.classList.add('boom'); tone('boom'); X.$('.iwrap', el).classList.add('shake'); $('#br').innerHTML = `💥 BOOM! The answer was <b>${esc(x.a[0])}</b>. <span class="mute">${esc(x.h || '')}</span>`; }
      $('#bg').outerHTML = `<button class="btn red" id="bn">Next ${ic('arrow')}</button>`; $('#bn').onclick = () => { k++; draw(); }; };
    const go = () => { const v = norm($('#bi').value); if (!v) return; if (x.a.some(a => norm(a) === v)) end(true); else { tone('no'); left = Math.max(1, left - 3); $('#bi').classList.add('shake'); setTimeout(() => $('#bi') && $('#bi').classList.remove('shake'), 400); } };
    $('#bg').onclick = go; $('#bi').onkeydown = e => { if (e.key === 'Enter') go(); };
    tm = setInterval(() => { if (!$('#bt')) return clearInterval(tm); left -= .1; $('#bt').textContent = Math.ceil(left); $('#bf').style.width = Math.max(0, left / FUSE * 100) + '%'; $('#bk').style.left = Math.max(0, left / FUSE * 100) + '%'; $('#bb').classList.toggle('panic', left < 6); if (left <= 0) end(false); }, 100);
    X.cleanup.push(() => clearInterval(tm));
  };
  draw();
}

/* 10 ─ Boss Battle */
const BOSS = { 0: 'The Homework Goblin', 1: 'The Gene Monster', 2: 'The Lava Lord', 3: 'The Glitch King', 4: 'The Plastic Kraken', 5: 'The Bookworm Dragon', 6: 'The Forgetful Ghost', 7: 'The Rogue Robot', 8: 'The Black Hole Beast', 9: 'The Deadline Demon' };
function boss(el, m) {
  const { esc, ic } = X; const V = m.vocab, D = DEFS[m.n] || [];
  const Q = shuf([...shuf(V).slice(0, 5).map(v => ({ q: `What does “${v[0]}” mean?`, o: shuf([v[2], ...shuf(V.filter(x => x !== v)).slice(0, 2).map(x => x[2])]), a: v[2] })),
    ...shuf((m.grammar || []).flatMap(g => g.ex)).slice(0, 5).map(x => ({ q: x[0], o: x[1], a: x[1][x[2]] })),
    ...shuf(D).slice(0, 3).map(d => ({ q: `Which word means: “${d[1]}”?`, o: shuf([d[0], ...shuf(V.map(v => v[0]).filter(w => w !== d[0])).slice(0, 2)]), a: d[0] }))]);
  let hp = 100, hearts = 3, k = 0; const dmg = Math.ceil(100 / Math.max(6, Q.length - 2)); const col = m.color || '#8a4dd8';
  el.innerHTML = `<div class="iwrap bb"><div class="barena"><div class="bossw"><div class="bossn">${esc(BOSS[m.n] || 'The Monster')}</div><div class="bhp"><i id="bh"></i></div>
      <div class="boss" id="bo" style="--c:${col}"><div class="beye l"></div><div class="beye r"></div><div class="bmouth"></div><div class="bhorn l"></div><div class="bhorn r"></div></div><span class="bdmg" id="bd"></span></div>
      <div class="bplayer"><div class="hearts" id="hh"></div><span>You</span></div></div><div id="bqz"></div></div>`;
  const $ = q => X.$(q, el);
  const hud = () => { $('#bh').style.width = hp + '%'; $('#hh').innerHTML = [0, 1, 2].map(i => `<span class="${i < hearts ? '' : 'lost'}">❤</span>`).join(''); };
  const ask = () => {
    if (hp <= 0) return setTimeout(() => endCard(el, { icon: '🏆', title: 'Victory!', sub: `You defeated ${esc(BOSS[m.n])} with ${hearts} heart${hearts === 1 ? '' : 's'} left.`, again: () => boss(el, m) }), 900);
    if (hearts <= 0 || k >= Q.length) return setTimeout(() => endCard(el, { icon: '💀', title: 'The monster won…', sub: 'Review the module and come back stronger!', again: () => boss(el, m) }), 900);
    const q = Q[k];
    $('#bqz').innerHTML = `<div class="bqq"><p>${esc(q.q).replace(/_{2,}/, '<span class="xbl">?</span>')}</p><div class="bqo">${q.o.map((o, j) => `<button data-j="${j}">⚔ ${esc(o)}</button>`).join('')}</div></div>`;
    X.$$('.bqo button', el).forEach(b => b.onclick = () => { X.$$('.bqo button', el).forEach(x => x.disabled = true); const ok = q.o[+b.dataset.j] === q.a;
      if (ok) { b.classList.add('ok'); hp = Math.max(0, hp - dmg); const bo = $('#bo'); bo.classList.remove('hit'); void bo.offsetWidth; bo.classList.add('hit'); $('#bd').textContent = '-' + dmg; $('#bd').className = 'bdmg show'; tone('ok'); if (hp <= 0) bo.classList.add('dead'); }
      else { b.classList.add('no'); X.$$('.bqo button', el).find(x => q.o[+x.dataset.j] === q.a)?.classList.add('ok'); hearts--; X.$('.barena', el).classList.remove('ouch'); void X.$('.barena', el).offsetWidth; X.$('.barena', el).classList.add('ouch'); tone('boom'); }
      hud(); k++; setTimeout(() => { $('#bd').className = 'bdmg'; ask(); }, 1100); });
  };
  hud(); ask();
}
