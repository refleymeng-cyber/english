/* Escape Room — every module is a locked room; five English puzzles open five padlocks, the code opens the door */
import { DEFS } from './extra.js';

const ROOMS = {
  0: { t: 'The Locked Classroom', s: 'The bell has rung, everybody has gone home… and the classroom door is locked! The caretaker left five padlocks with English puzzles on them.', kz: 'Сынып бөлмесінде қамалып қалдыңыз — бес құлыпты ашыңыз!' },
  1: { t: 'Marie Curie’s Laboratory', s: 'You are visiting a famous scientist’s laboratory in Paris. The door slams shut behind you — and only a true scientist can open the five padlocks.', kz: 'Мари Кюридің зертханасында қамалып қалдыңыз!' },
  2: { t: 'The Volcano Observatory', s: 'You are at an observatory on the side of a volcano. The ground is shaking! Open the five padlocks on the emergency door before the eruption.', kz: 'Жанартау оянып жатыр — тезірек шығыңыз!' },
  3: { t: 'Trapped in the Game', s: 'You put on a VR headset… and now you cannot take it off! You are inside the game. Solve five levels to find the EXIT.', kz: 'Виртуалды ойынның ішінде қалдыңыз!' },
  4: { t: 'The Secret Greenhouse', s: 'A botanist’s greenhouse is full of strange plants. The door has five locks — and the plants are growing very fast…', kz: 'Құпия жылыжайдан шығыңыз!' },
  5: { t: 'The Midnight Library', s: 'It is midnight in an old library. The lights go off and the doors close. The books whisper five riddles to you.', kz: 'Түнгі кітапханада қамалып қалдыңыз!' },
  6: { t: 'The Memory Palace', s: 'You are inside a giant human brain! To wake up, you must open five doors of memory before the signal stops.', kz: 'Адам миының ішіндесіз — оянуыңыз керек!' },
  7: { t: 'The Robot Factory', s: 'The robots in this factory have taken control! The factory gate has five digital locks. Reboot the system with your English.', kz: 'Роботтар зауытты басып алды!' },
  8: { t: 'Space Station Baikonur', s: 'Your space station is losing oxygen! Five panels must be repaired before you can open the hatch to the escape capsule.', kz: 'Ғарыш станциясында оттегі азайып барады!' },
  9: { t: 'The Inventor’s Workshop', s: 'A brilliant inventor has locked her workshop. Only someone who can plan, research and present a project can open it.', kz: 'Өнертапқыштың шеберханасынан шығыңыз!' }
};
const SYM = [['▲', '#d0101f'], ['◆', '#1d3f9a'], ['●', '#e0a81c'], ['■', '#16a5a0'], ['★', '#8a4dd8']];
const TIME = 8 * 60;
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' -]/g, '').replace(/\s+/g, ' ').trim();
const scramble = w => { let s; let k = 0; do { s = shuf(w.split('')).join(''); } while ((s === w) && k++ < 9); return s; };
const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

let AC = null; function beep(type) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t0 = AC.currentTime; const tone = (f, d, v = .15, w = 'triangle', at = 0) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = w; o.frequency.value = f; g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(v, t0 + at + .01); g.gain.exponentialRampToValueAtTime(.001, t0 + at + d); o.connect(g); g.connect(AC.destination); o.start(t0 + at); o.stop(t0 + at + d + .05); };
  if (type === 'ok') { tone(523, .15); tone(659, .15, .15, 'triangle', .1); tone(784, .3, .15, 'triangle', .2); tone(1568, .2, .05, 'sine', .3); }
  else if (type === 'no') { tone(140, .25, .2, 'sawtooth'); tone(110, .3, .15, 'sawtooth', .12); }
  else if (type === 'door') { [392, 494, 587, 784, 988].forEach((f, i) => tone(f, .5, .12, 'triangle', i * .12)); }
  else tone(880, .05, .05, 'square'); } catch (e) { } }

function puzzles(m) {
  const V = shuf(m.vocab), D = shuf(DEFS[m.n] || []), G = shuf((m.grammar || []).flatMap(g => g.ex)), R = m.reading;
  const P = [];
  const w1 = V.find(v => !v[0].includes(' ') && v[0].length >= 5) || V[0];
  P.push({ kind: 'Word scramble', ask: 'Unscramble the letters to make a word from this module.', show: `<div class="xsc">${scramble(w1[0].toUpperCase()).split('').map(c => `<span>${c}</span>`).join('')}</div>`, hint: `Kazakh: ${w1[2]}`, type: 'text', a: [w1[0]], help: `It starts with “${w1[0][0]}”.` });
  const g1 = G[0]; if (g1) P.push({ kind: 'Grammar lock', ask: 'Choose the correct option to complete the sentence.', show: `<p class="xq">${g1[0].replace(/_{2,}/, '<span class="xbl">?</span>')}</p>`, type: 'opts', opts: g1[1], ai: g1[2], why: g1[3] });
  if (D[0]) P.push({ kind: 'Definition lock', ask: 'Read the definition. Write the word.', show: `<p class="xq">“${D[0][1]}”</p>`, hint: `${D[0][0].length} letters · starts with “${D[0][0][0]}”`, type: 'text', a: [D[0][0]], help: `It ends with “${D[0][0].slice(-2)}”.` });
  else { const v = V[1]; P.push({ kind: 'Translation lock', ask: 'Translate the word into English.', show: `<p class="xq">${v[2]}</p>`, hint: `${v[0].length} letters · starts with “${v[0][0]}”`, type: 'text', a: [v[0]], help: `It ends with “${v[0].slice(-2)}”.` }); }
  if (R) { const t = shuf(R.tfd.filter(x => x[1] !== 'DS'))[0]; P.push({ kind: 'Reading lock', ask: `Remember the text “${R.title}”. Is this sentence True or False?`, show: `<p class="xq">${t[0]}</p><details class="xtx"><summary>Read the text again</summary><p>${R.text}</p></details>`, type: 'opts', opts: ['True', 'False'], ai: t[1] === 'T' ? 0 : 1 }); }
  else { const g2 = G[1] || G[0]; P.push({ kind: 'Grammar lock II', ask: 'Choose the correct option.', show: `<p class="xq">${g2[0].replace(/_{2,}/, '<span class="xbl">?</span>')}</p>`, type: 'opts', opts: g2[1], ai: g2[2], why: g2[3] }); }
  const w5 = V.find(v => v !== w1 && v[0].length >= 6 && !v[0].includes(' ')) || V[2];
  const masked = w5[0].split('').map((c, i) => i % 2 ? '_' : c.toUpperCase()).join(' ');
  P.push({ kind: 'Missing letters', ask: 'Some letters have disappeared! Complete the word.', show: `<div class="xsc ms">${masked.split(' ').map(c => `<span class="${c === '_' ? 'e' : ''}">${c === '_' ? '' : c}</span>`).join('')}</div><p class="xq sm">“${w5[3].replace(new RegExp(w5[0], 'i'), '______')}”</p>`, hint: `Kazakh: ${w5[2]}`, type: 'text', a: [w5[0]], help: `The missing letters are: ${w5[0].split('').filter((_, i) => i % 2).join(', ')}` });
  return P;
}

export function secEscape(el, m, X, done) {
  const { ic, esc } = X; const room = ROOMS[m.n] || ROOMS[0], img = X.modImg(m.n) || 'assets/hero-background.webp';
  const best = (() => { try { return JSON.parse(localStorage.getItem('a10d_esc') || '{}')[m.n]; } catch (e) { return null; } })();
  el.innerHTML = `<div class="xroom" style="--img:url('${img}')"><div class="xbg"></div><div class="xin xintro">
     <span class="xtag">${ic('lock')} Escape Room · ${m.n === 0 ? 'Starter' : 'Module ' + m.n}</span><h2>${esc(room.t)}</h2><p class="xstory">${esc(room.s)}</p><p class="xkz">${esc(room.kz)}</p>
     <div class="xrules"><span>🔒 5 padlocks</span><span>⏱ ${TIME / 60} minutes</span><span>💡 3 hints</span>${best ? `<span>🏆 Best: ${fmt(best)}</span>` : ''}</div>
     <button class="btn red xstart" id="xgo">${ic('play')}Enter the room</button></div></div>`;
  X.$('#xgo', el).onclick = () => play(el, m, X, room, img, done);
}

function play(el, m, X, room, img, done) {
  const { ic, esc } = X; const P = puzzles(m).slice(0, 5); const n = P.length;
  const digits = P.map(() => Math.floor(Math.random() * 10)); const order = shuf(P.map((_, i) => i));
  const solved = P.map(() => false); let left = TIME, hints = 3, cur = -1, over = false;
  el.innerHTML = `<div class="xroom playing" style="--img:url('${img}')"><div class="xbg"></div><div class="xlight"></div>
    <div class="xhud"><span class="xtt">${esc(room.t)}</span><span class="xtime" id="xtime">${fmt(left)}</span><span class="xhint" id="xhn">💡 ${hints}</span></div>
    <div class="xwall"><div class="xlocks">${P.map((p, i) => `<button class="xlock" data-i="${i}" style="--c:${SYM[i][1]}"><span class="xsh"></span><span class="xbody"><b>${SYM[i][0]}</b><small>${esc(p.kind)}</small><i class="xd">?</i></span></button>`).join('')}</div>
      <div class="xdoor" id="xdoor"><div class="xdl"></div><div class="xdr"></div><div class="xglow"></div>
        <div class="xpad"><div class="xorder">Enter the code in this order: ${order.map(i => `<b style="color:${SYM[i][1]}">${SYM[i][0]}</b>`).join(' ')}</div><div class="xscr" id="xscr">${'<i></i>'.repeat(n)}</div><div class="xkeys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, 'OK'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div></div></div></div>
    <div class="xpanel hidden" id="xp"></div></div>`;
  const $ = s => X.$(s, el), $$ = s => X.$$(s, el);
  let code = '';
  const timer = setInterval(() => { if (!$('#xtime')) { clearInterval(timer); return; } if (over) return; left--; $('#xtime').textContent = fmt(Math.max(0, left)); $('#xtime').classList.toggle('low', left <= 60); if (left <= 0) lose(); }, 1000);
  X.cleanup.push(() => clearInterval(timer));
  const scr = () => { $('#xscr').innerHTML = Array.from({ length: n }, (_, i) => `<i>${code[i] ?? ''}</i>`).join(''); };
  function open(i) {
    if (over) return; cur = i; const p = P[i]; beep('tick');
    if (solved[i]) return;
    $('#xp').classList.remove('hidden');
    $('#xp').innerHTML = `<div class="xcard" style="--c:${SYM[i][1]}"><button class="xclose" id="xcl">${ic('x')}</button><span class="xk">${SYM[i][0]} ${esc(p.kind)}</span><h3>${esc(p.ask)}</h3>${p.show}${p.hint ? `<p class="xhi">${esc(p.hint)}</p>` : ''}
      ${p.type === 'text' ? `<div class="xin2"><input id="xa" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the word…"><button class="btn red" id="xok">${ic('lock')}Unlock</button></div>` : `<div class="xopts">${p.opts.map((o, j) => `<button data-j="${j}">${esc(o)}</button>`).join('')}</div>`}
      <div class="xrow"><button class="xuse" id="xh" ${hints ? '' : 'disabled'}>💡 Use a hint (−30 s)</button><span class="xmsg" id="xmsg"></span></div></div>`;
    $('#xcl').onclick = () => $('#xp').classList.add('hidden');
    const fail = () => { beep('no'); const lk = $(`.xlock[data-i="${i}"]`); lk.classList.remove('shake'); void lk.offsetWidth; lk.classList.add('shake'); $('.xcard').classList.remove('shake'); void $('.xcard').offsetWidth; $('.xcard').classList.add('shake'); $('#xmsg').textContent = 'Wrong — try again!'; left = Math.max(1, left - 10); };
    if (p.type === 'text') { const go = () => { const v = norm($('#xa').value); if (!v) return; if (p.a.some(a => norm(a) === v)) win(i); else fail(); }; $('#xok').onclick = go; $('#xa').onkeydown = e => { if (e.key === 'Enter') go(); }; setTimeout(() => $('#xa') && $('#xa').focus(), 50); }
    else $$('.xopts [data-j]').forEach(b => b.onclick = () => { if (+b.dataset.j === p.ai) win(i); else { b.disabled = true; fail(); } });
    $('#xh').onclick = () => { if (!hints) return; hints--; left = Math.max(1, left - 30); $('#xhn').textContent = '💡 ' + hints; $('#xh').disabled = true;
      if (p.type === 'text') $('#xmsg').textContent = p.help; else { const wrong = $$('.xopts [data-j]').filter(b => +b.dataset.j !== p.ai && !b.disabled); if (wrong[0]) { wrong[0].disabled = true; wrong[0].classList.add('gone'); } $('#xmsg').textContent = 'One wrong answer removed.'; } };
  }
  function win(i) {
    solved[i] = true; beep('ok'); const lk = $(`.xlock[data-i="${i}"]`); lk.classList.add('open'); lk.querySelector('.xd').textContent = digits[i];
    const p = P[i]; $('#xp').innerHTML = `<div class="xcard ok" style="--c:${SYM[i][1]}"><div class="xbigd">${SYM[i][0]} = ${digits[i]}</div><h3>Unlocked!</h3><p>${p.why ? esc(p.why) : 'Remember this digit — you will need it for the door.'}</p><button class="btn red" id="xcont">${solved.every(Boolean) ? 'Go to the door' : 'Next padlock'}${ic('arrow')}</button></div>`;
    $('#xcont').onclick = () => { $('#xp').classList.add('hidden'); if (solved.every(Boolean)) { $('#xdoor').classList.add('ready'); X.toast('All padlocks are open! Enter the code on the door.'); } else { const nx = solved.findIndex(s => !s); open(nx); } };
  }
  $$('.xlock').forEach(b => b.onclick = () => open(+b.dataset.i));
  $$('.xkeys [data-k]').forEach(b => b.onclick = () => {
    if (over) return; const k = b.dataset.k; beep('tick');
    if (!solved.every(Boolean) && k !== 'C') { X.toast('Open all five padlocks first!'); return; }
    if (k === 'C') code = ''; else if (k === 'OK') { if (code === order.map(i => digits[i]).join('')) escape(); else { beep('no'); $('#xscr').classList.add('shake'); setTimeout(() => $('#xscr').classList.remove('shake'), 500); code = ''; X.toast('Wrong code — check the order of the symbols!'); } } else if (code.length < n) code += k;
    scr();
  });
  function escape() {
    over = true; clearInterval(timer); beep('door'); $('#xdoor').classList.add('open');
    const used = TIME - left, stars = left > TIME * .5 ? 3 : left > TIME * .2 ? 2 : 1;
    try { const all = JSON.parse(localStorage.getItem('a10d_esc') || '{}'); if (!all[m.n] || used < all[m.n]) all[m.n] = used; localStorage.setItem('a10d_esc', JSON.stringify(all)); } catch (e) { }
    done && done(stars, 3);
    setTimeout(() => { $('#xp').classList.remove('hidden'); $('#xp').innerHTML = `<div class="xcard win"><div class="xstars">${[1, 2, 3].map(k => `<span class="${k <= stars ? 'on' : ''}" style="animation-delay:${k * .25}s">★</span>`).join('')}</div><h3>You escaped!</h3><p>${esc(room.t)} · time <b>${fmt(used)}</b></p><p class="mute">${stars === 3 ? 'Brilliant — a real escape artist!' : stars === 2 ? 'Great job! Can you be faster next time?' : 'You made it! Try again for more stars.'}</p><div class="row" style="gap:10px;justify-content:center"><button class="btn line" id="xag">${ic('refresh')}Play again</button></div></div>`; $('#xag').onclick = () => play(el, m, X, room, img, done); X.say('Congratulations! You escaped!'); }, 1600);
  }
  function lose() { over = true; clearInterval(timer); beep('no'); $('#xp').classList.remove('hidden'); $('#xp').innerHTML = `<div class="xcard"><div class="xbigd">⏰</div><h3>Time is up!</h3><p>You opened ${solved.filter(Boolean).length} of ${n} padlocks. The answers change every time — try again!</p><button class="btn red" id="xag">${ic('refresh')}Try again</button></div>`; $('#xag').onclick = () => play(el, m, X, room, img, done); }
  setTimeout(() => open(0), 600);
}
