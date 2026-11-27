/* Live Class Battle — teams race from Astana to London. Students join from their phones (WebRTC via PeerJS). */
import { MODULES } from './data.js';
import { DEFS } from './extra.js';
import { WORDS } from './reactor-data.js';

let X;
const SITE = 'https://refleymeng-cyber.github.io/english/';
const PFX = 'action10-battle-';
const TEAMS = [{ name: 'London Lions', col: '#d0101f', sh: '▲' }, { name: 'Oxford Owls', col: '#1d3f9a', sh: '◆' }, { name: 'Astana Eagles', col: '#e0a81c', sh: '●' }, { name: 'Almaty Snow Leopards', col: '#16a5a0', sh: '■' }];
const OPT = [{ col: '#d0101f', sh: '▲' }, { col: '#1d3f9a', sh: '◆' }, { col: '#e0a81c', sh: '●' }, { col: '#16a5a0', sh: '■' }];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n, not) => shuf(a.filter(x => x !== not)).slice(0, n);

function lib(src, name) { return new Promise((ok, no) => { if (window[name]) return ok(window[name]); const s = document.createElement('script'); s.src = src; s.onload = () => ok(window[name]); s.onerror = no; document.head.appendChild(s); }); }
function peerOpts() {
  const q = new URLSearchParams(location.search), ph = q.get('ph');
  const o = { debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] } };
  if (ph) { const [host, port] = ph.split(':'); Object.assign(o, { host, port: +port || 9000, path: '/', secure: false }); }
  return o;
}
const joinURL = code => { const ph = new URLSearchParams(location.search).get('ph'); const base = /github\.io$/.test(location.hostname) || ph ? location.origin + location.pathname : SITE; return `${base}${ph ? '?ph=' + ph : ''}#join-${code}`; };

/* ---------- questions ---------- */
function makeQuestions(mods, n) {
  const pool = [];
  mods.forEach(m => {
    const V = m.vocab; V.forEach(v => { const others = pick(V.map(x => x[2]), 3, v[2]); if (others.length === 3) pool.push({ q: `What does “${v[0]}” mean?`, opts: shuf([v[2], ...others]), a: v[2], tag: 'Vocabulary' }); });
    (DEFS[m.n] || []).forEach(([w, d]) => { const others = pick(V.map(x => x[0]).concat((DEFS[m.n] || []).map(x => x[0])), 3, w).filter(x => x !== w); if (others.length >= 3) pool.push({ q: `Which word means: “${d}”?`, opts: shuf([w, ...others.slice(0, 3)]), a: w, tag: 'Definitions' }); });
    (m.grammar || []).forEach(g => g.ex.forEach(x => pool.push({ q: x[0], opts: shuf(x[1]), a: x[1][x[2]], tag: g.t, why: x[3] })));
  });
  const words = shuf(WORDS).slice(0, Math.max(2, Math.round(n / 5)));
  words.forEach(w => pool.push({ q: `Word chemistry ⚗ Which word is made of ${w.parts.join(' + ')}?`, opts: shuf([w.w, ...pick(WORDS.map(x => x.w), 3, w.w)]), a: w.w, tag: 'English Reactor' }));
  const types = {}; shuf(pool).forEach(p => (types[p.tag] = types[p.tag] || []).push(p));
  const out = [], keys = shuf(Object.keys(types)); let k = 0; while (out.length < n && keys.some(t => types[t].length)) { const t = keys[k++ % keys.length]; if (types[t].length) out.push(types[t].pop()); }
  return out.map(p => ({ ...p, ai: p.opts.indexOf(p.a) }));
}

/* ================= HOST (projector) ================= */
export function viewBattle(v, helpers) {
  X = helpers; const { ic, esc, $ } = X;
  let mods = [1], N = 10, DUR = 20, mode = 'phones';
  v.innerHTML = `<section class="bhero"><div class="wrap bhw"><div>
    <span class="tag" style="color:#f6d27a">Whole class · live</span><h1>Live Class Battle</h1>
    <p>Four teams race their buses from <b>Astana</b> to <b>London</b>. Students join with their phones by scanning a QR code — every correct, fast answer moves the team bus forward.</p>
    <div class="bsteps"><span><b>1</b>Scan the QR</span><span><b>2</b>Pick a team</span><span><b>3</b>Answer fast</span><span><b>4</b>Win the race</span></div></div>
    <div class="bpreview"><canvas id="bprev"></canvas></div></div></section>
   <div class="wrap bset"><div class="card">
    <h3>Modules</h3><div class="bchips" id="bmods">${MODULES.map(m => `<button data-n="${m.n}" class="${mods.includes(m.n) ? 'on' : ''}">${m.n === 0 ? 'Starter' : 'M' + m.n + ' · ' + esc(m.short)}</button>`).join('')}</div>
    <div class="g3" style="margin-top:18px;gap:18px">
     <div><h3>Questions</h3><div class="seg" id="bn">${[6, 10, 15].map(x => `<button data-v="${x}" class="${x === N ? 'on' : ''}">${x}</button>`).join('')}</div></div>
     <div><h3>Time per question</h3><div class="seg" id="bt">${[15, 20, 30].map(x => `<button data-v="${x}" class="${x === DUR ? 'on' : ''}">${x} s</button>`).join('')}</div></div>
     <div><h3>How do teams answer?</h3><div class="seg" id="bm"><button data-v="phones" class="on">${ic('phone')}Phones</button><button data-v="screen">${ic('users')}One screen</button></div></div>
    </div>
    <p class="mute" id="bmnote" style="margin:14px 0 0;font-size:14px">Students open a link on their phones. Works best on the same Wi-Fi.</p>
    <div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn red" id="bgo">${ic('bolt')}Open the lobby</button></div></div></div>`;
  const seg = (id, set) => X.$$(`#${id} [data-v]`).forEach(b => b.onclick = () => { X.$$(`#${id} [data-v]`).forEach(y => y.classList.toggle('on', y === b)); set(b.dataset.v); });
  seg('bn', x => N = +x); seg('bt', x => DUR = +x); seg('bm', x => { mode = x; $('#bmnote').textContent = x === 'phones' ? 'Students open a link on their phones. Works best on the same Wi-Fi.' : 'No phones needed: teams answer aloud or on cards, and you mark which teams were right.'; $('#bgo').innerHTML = `${ic('bolt')}${x === 'phones' ? 'Open the lobby' : 'Start the race'}`; });
  X.$$('#bmods [data-n]').forEach(b => b.onclick = () => { const n = +b.dataset.n; mods = mods.includes(n) ? mods.filter(x => x !== n) : [...mods, n]; if (!mods.length) mods = [n]; X.$$('#bmods [data-n]').forEach(y => y.classList.toggle('on', mods.includes(+y.dataset.n))); });
  let prev = null; if (X.hasGL()) import('./battle3d.js').then(m => { if (!document.getElementById('bprev')) return; prev = m.createRace($('#bprev'), TEAMS); X.cleanup.push(() => prev.dispose()); let t = 0; const iv = setInterval(() => { t += .06; prev && prev.set(TEAMS.map((_, i) => (t * (0.6 + ((i * 37) % 10) / 20)) % 1)); }, 900); X.cleanup.push(() => clearInterval(iv)); });
  $('#bgo').onclick = () => { prev && prev.dispose(); prev = null; startGame(v, { mods: MODULES.filter(m => mods.includes(m.n)), N, DUR, mode }); };
}

function startGame(v, cfg) {
  const { ic, esc, $ } = X; const Q = makeQuestions(cfg.mods, cfg.N); const phones = cfg.mode === 'phones';
  const code = String(10000 + Math.floor(Math.random() * 89999));
  const players = new Map(); // pid -> {name, team, score, conn, ans:{}}
  const teamPts = [0, 0, 0, 0]; let qi = -1, state = 'lobby', tEnd = 0, timer = 0, race = null, peer = null, screenOk = [false, false, false, false];
  document.body.classList.add('battling');
  v.innerHTML = `<div class="bgame"><div class="brace"><canvas id="brc"></canvas><div class="bscore" id="bscore"></div><button class="bexit" id="bexit" title="End">${ic('x')}</button></div><div class="bpanel" id="bp"></div></div>`;
  X.cleanup.push(() => { document.body.classList.remove('battling'); clearInterval(timer); try { peer && peer.destroy(); } catch (e) { } race && race.dispose(); });
  $('#bexit').onclick = () => { location.hash = 'battle'; };
  if (X.hasGL()) import('./battle3d.js').then(m => { race = m.createRace($('#brc'), TEAMS); posRace(); });
  const send = (p, msg) => { try { p.conn && p.conn.open && p.conn.send(msg); } catch (e) { } };
  const broadcast = fn => players.forEach(p => send(p, fn(p)));
  const members = t => [...players.values()].filter(p => p.team === t);
  const teamScore = t => phones ? (members(t).length ? members(t).reduce((s, p) => s + p.score, 0) / members(t).length : 0) : teamPts[t];
  const maxScore = () => Math.max(1, Q.length * 1000);
  const posRace = () => { const sc = TEAMS.map((_, t) => teamScore(t)); race && race.set(sc.map(s => s / maxScore())); $('#bscore').innerHTML = TEAMS.map((tm, t) => `<div style="--c:${tm.col}"><i>${tm.sh}</i><b>${esc(tm.name)}</b><span>${Math.round(sc[t])}</span>${phones ? `<small>${members(t).length} 👤</small>` : ''}</div>`).join(''); };
  const ranked = () => [...players.values()].sort((a, b) => b.score - a.score);

  // ---------- networking ----------
  function onData(conn, d) {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'hello') {
      const pid = String(d.pid || conn.peer).slice(0, 40), name = String(d.name || 'Player').replace(/[<>]/g, '').slice(0, 18) || 'Player';
      let team = Number.isInteger(d.team) && d.team >= 0 && d.team < 4 ? d.team : [0, 1, 2, 3].sort((a, b) => members(a).length - members(b).length)[0];
      let p = players.get(pid); if (p) { p.conn = conn; p.name = name; } else { p = { pid, name, team, score: 0, ans: {}, conn }; players.set(pid, p); }
      conn.pid = pid; send(p, { t: 'welcome', team: p.team, teamName: TEAMS[p.team].name, name: p.name, score: p.score });
      if (state === 'q') send(p, qMsg()); lobbyDraw(); posRace();
    } else if (d.t === 'ans') {
      const p = players.get(conn.pid); if (!p || state !== 'q' || d.n !== qi || p.ans[qi] !== undefined) return;
      const i = +d.i; if (!(i >= 0 && i < Q[qi].opts.length)) return; p.ans[qi] = { i, left: Math.max(0, tEnd - Date.now()) };
      send(p, { t: 'got' }); qDrawCount(); if ([...players.values()].every(x => x.ans[qi] !== undefined || !(x.conn && x.conn.open))) reveal();
    }
  }
  async function net() {
    try { await lib('lib/peerjs.min.js', 'Peer'); } catch (e) { return netFail('Could not load the connection library.'); }
    peer = new window.Peer(PFX + code, peerOpts());
    peer.on('open', () => { $('#bnet') && ($('#bnet').innerHTML = `<span class="ok">●</span> Ready — waiting for players`); });
    peer.on('connection', conn => { conn.on('data', d => onData(conn, d)); conn.on('close', () => { lobbyDraw(); }); });
    peer.on('error', e => { if (e && e.type === 'unavailable-id') return netFail('This game code is busy — please open the lobby again.'); if (e && /network|server|socket|browser-incompatible/.test(e.type)) netFail('The live connection is not available on this network. Use “One screen” mode instead.'); });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { } });
  }
  function netFail(msg) { const n = $('#bnet'); if (n) n.innerHTML = `<span class="bad">●</span> ${esc(msg)} <button class="btn line sm" id="bswitch">Switch to one screen</button>`; const b = $('#bswitch'); if (b) b.onclick = () => { location.hash = 'battle'; }; }

  // ---------- screens ----------
  function lobbyDraw() {
    if (state !== 'lobby') return; const url = joinURL(code);
    $('#bp').innerHTML = `<div class="blobby"><div class="bqr"><div id="bqrc"></div><div><small>Scan or open</small><b class="burl">${esc(url.replace(/^https?:\/\//, ''))}</b><div class="bcode">Game code <b>${code}</b></div><div class="bnet" id="bnet">${peer && peer.open ? '<span class="ok">●</span> Ready — waiting for players' : '<span class="spin"></span> Connecting…'}</div></div></div>
      <div class="bteams">${TEAMS.map((tm, t) => `<div class="bteam" style="--c:${tm.col}"><h4><i>${tm.sh}</i>${esc(tm.name)}<span>${members(t).length}</span></h4><div>${members(t).map(p => `<span class="bpl ${p.conn && p.conn.open ? '' : 'off'}">${esc(p.name)}</span>`).join('') || '<em>waiting…</em>'}</div></div>`).join('')}</div>
      <div class="bfoot"><span class="mute">${players.size} player${players.size === 1 ? '' : 's'} · ${Q.length} questions · ${cfg.DUR} s each</span><button class="btn red" id="bstart" ${players.size ? '' : 'disabled'}>${ic('play')}Start the race</button></div></div>`;
    lib('lib/qrcode.js', 'qrcode').then(() => { const q = window.qrcode(0, 'M'); q.addData(url); q.make(); const el = $('#bqrc'); if (el) el.innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); }).catch(() => { });
    $('#bstart').onclick = () => next();
  }
  const qMsg = () => ({ t: 'q', n: qi, total: Q.length, q: Q[qi].q, opts: Q[qi].opts, left: Math.max(0, tEnd - Date.now()) });
  function next() {
    qi++; if (qi >= Q.length) return finish();
    state = 'q'; screenOk = [false, false, false, false]; const q = Q[qi]; tEnd = Date.now() + cfg.DUR * 1000;
    $('#bp').innerHTML = `<div class="bq"><div class="bqh"><span class="tag">${esc(q.tag)}</span><span class="bqn">Question ${qi + 1} / ${Q.length}</span><div class="bring" id="bring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="bringc" cx="22" cy="22" r="19"/></svg><b id="btime">${cfg.DUR}</b></div></div>
      <h2 class="bqt">${esc(q.q).replace(/_{2,}/, '<span class="bblank"></span>')}</h2>
      <div class="bopts n${q.opts.length}">${q.opts.map((o, i) => `<div class="bopt" style="--c:${OPT[i].col}" data-i="${i}"><i>${OPT[i].sh}</i><b>${esc(o)}</b><span class="bcnt"></span></div>`).join('')}</div>
      <div class="bfoot"><span class="mute" id="bans">${phones ? `0 / ${players.size} answered` : 'Teams: show your answer!'}</span><button class="btn line" id="brev">${ic('eye')}Reveal answer</button></div></div>`;
    $('#brev').onclick = reveal; X.say(q.q.replace(/_{2,}/, 'blank'), { rate: .95 });
    if (phones) broadcast(() => qMsg());
    clearInterval(timer); timer = setInterval(() => { const left = Math.max(0, tEnd - Date.now()); const t = $('#btime'); if (!t) return; t.textContent = Math.ceil(left / 1000); $('#bringc').style.strokeDashoffset = 119.4 * (1 - left / (cfg.DUR * 1000)); $('#bring').classList.toggle('low', left < 5000); if (left <= 0) reveal(); }, 200);
  }
  function qDrawCount() { const n = [...players.values()].filter(p => p.ans[qi] !== undefined).length; const el = $('#bans'); if (el) el.textContent = `${n} / ${players.size} answered`; }
  function reveal() {
    if (state !== 'q') return; state = 'rev'; clearInterval(timer); const q = Q[qi];
    const counts = q.opts.map(() => 0); players.forEach(p => { const a = p.ans[qi]; if (a) { counts[a.i]++; if (a.i === q.ai) { const pts = Math.round(600 + 400 * a.left / (cfg.DUR * 1000)); p.score += pts; a.pts = pts; } } });
    X.$$('.bopt').forEach((b, i) => { b.classList.add(i === q.ai ? 'right' : 'wrong'); if (phones) b.querySelector('.bcnt').textContent = counts[i]; });
    if (phones) { posRace(); const rk = ranked(); broadcast(p => ({ t: 'res', ok: !!(p.ans[qi] && p.ans[qi].i === q.ai), pts: (p.ans[qi] && p.ans[qi].pts) || 0, score: p.score, rank: rk.indexOf(p) + 1, of: rk.length, right: q.a })); }
    X.say('The answer is: ' + q.a);
    const foot = $('#bp .bfoot');
    foot.innerHTML = phones ? `<span class="mute">${q.why ? '💡 ' + esc(q.why) : 'Correct: ' + esc(q.a)}</span><button class="btn red" id="bnext">${qi + 1 < Q.length ? 'Next question' : 'See the winners'}${ic('arrow')}</button>`
      : `<div class="bmark"><span>Which teams were right?</span>${TEAMS.map((tm, t) => `<button style="--c:${tm.col}" data-t="${t}"><i>${tm.sh}</i>${esc(tm.name)}</button>`).join('')}</div><button class="btn red" id="bnext">${qi + 1 < Q.length ? 'Next' : 'Winners'}${ic('arrow')}</button>`;
    X.$$('.bmark [data-t]').forEach(b => b.onclick = () => { const t = +b.dataset.t; screenOk[t] = !screenOk[t]; b.classList.toggle('on', screenOk[t]); });
    $('#bnext').onclick = () => { if (!phones) { screenOk.forEach((ok, t) => { if (ok) teamPts[t] += 1000; }); posRace(); } next(); };
  }
  function finish() {
    state = 'end'; clearInterval(timer); posRace(); race && race.celebrate();
    const order = TEAMS.map((tm, t) => ({ tm, t, s: teamScore(t) })).sort((a, b) => b.s - a.s); const rk = ranked();
    if (phones) broadcast(p => ({ t: 'end', rank: rk.indexOf(p) + 1, of: rk.length, score: p.score, teamRank: order.findIndex(o => o.t === p.team) + 1, team: TEAMS[p.team].name, winner: order[0].tm.name }));
    X.say(`The winner is ${order[0].tm.name}! Congratulations!`);
    $('#bp').innerHTML = `<div class="bend"><div class="bpod">${[1, 0, 2].map(k => order[k] ? `<div class="bpd p${k + 1}" style="--c:${order[k].tm.col}"><i>${order[k].tm.sh}</i><b>${esc(order[k].tm.name)}</b><span>${Math.round(order[k].s)}</span><div class="bpb">${k + 1}</div></div>` : '').join('')}</div>
      ${phones && rk.length ? `<div class="btop"><h3>⭐ Top players</h3>${rk.slice(0, 5).map((p, i) => `<div><b>${i + 1}</b><span>${esc(p.name)}</span><i style="background:${TEAMS[p.team].col}"></i><em>${p.score}</em></div>`).join('')}</div>` : ''}
      <div class="bfoot" style="grid-column:1/-1"><span class="mute">Congratulations, ${esc(order[0].tm.name)}! 🏆</span><div class="row" style="gap:10px"><button class="btn line" id="bagain">${ic('refresh')}Play again</button></div></div></div>`;
    $('#bagain').onclick = () => { location.hash = 'battle'; };
  }
  if (phones) { lobbyDraw(); net(); } else { next(); }
  posRace();
}

/* ================= PLAYER (phone) ================= */
export function viewJoin(v, helpers, code) {
  X = helpers; const { esc, $ } = X;
  document.body.classList.add('joinmode'); X.cleanup.push(() => document.body.classList.remove('joinmode'));
  let pid = ''; try { pid = localStorage.getItem('a10d_bpid') || ''; if (!pid) { pid = Math.random().toString(36).slice(2, 12); localStorage.setItem('a10d_bpid', pid); } } catch (e) { pid = Math.random().toString(36).slice(2, 12); }
  let name = ''; try { name = localStorage.getItem('a10d_bname') || ''; } catch (e) { }
  let team = -1, conn = null, peer = null, cur = -1, alive = true;
  X.cleanup.push(() => { alive = false; try { peer && peer.destroy(); } catch (e) { } });
  const scr = html => { v.innerHTML = `<div class="jp">${html}</div>`; };
  const form = () => {
    scr(`<div class="jhead"><span>English in Action · Live Battle</span><b>Game ${esc(code)}</b></div><h1>Join the race!</h1>
      <label class="jl">Your name<input id="jn" maxlength="18" value="${esc(name)}" placeholder="e.g. Aruzhan" autocomplete="off"></label>
      <p class="jl">Choose your team</p><div class="jteams">${TEAMS.map((tm, t) => `<button data-t="${t}" style="--c:${tm.col}" class="${t === team ? 'on' : ''}"><i>${tm.sh}</i>${esc(tm.name)}</button>`).join('')}</div>
      <button class="jgo" id="jgo">Join</button><p class="jmsg" id="jmsg"></p>`);
    X.$$('.jteams [data-t]').forEach(b => b.onclick = () => { team = +b.dataset.t; X.$$('.jteams [data-t]').forEach(y => y.classList.toggle('on', y === b)); });
    $('#jgo').onclick = () => { name = $('#jn').value.trim(); if (!name) { $('#jmsg').textContent = 'Please write your name.'; return; } try { localStorage.setItem('a10d_bname', name); } catch (e) { } connect(); };
  };
  const wait = (title, sub, col) => scr(`<div class="jwait" style="--c:${col || '#10264A'}"><div class="jbadge">${team >= 0 ? TEAMS[team].sh : '⏳'}</div><h2>${title}</h2><p>${sub}</p></div>`);
  async function connect() {
    wait('Connecting…', 'Please wait a moment');
    try { await lib('lib/peerjs.min.js', 'Peer'); } catch (e) { return fail(); }
    try { peer && peer.destroy(); } catch (e) { }
    peer = new window.Peer(peerOpts());
    peer.on('open', () => { conn = peer.connect(PFX + code, { reliable: true }); conn.on('open', () => conn.send({ t: 'hello', pid, name, team: team >= 0 ? team : undefined })); conn.on('data', onMsg); conn.on('close', () => alive && setTimeout(() => alive && connect(), 1500)); });
    peer.on('error', e => { if (e && e.type === 'peer-unavailable') fail('Game not found. Check the code on the screen.'); else if (alive) fail(); });
  }
  function fail(msg) { scr(`<div class="jwait"><div class="jbadge">!</div><h2>Can't connect</h2><p>${esc(msg || 'Check your internet connection and try again.')}</p><button class="jgo" id="jre">Try again</button></div>`); $('#jre').onclick = connect; }
  function onMsg(d) {
    if (!d || typeof d !== 'object') return; const tm = TEAMS[team] || TEAMS[0];
    if (d.t === 'welcome') { team = d.team; wait(`You're in, ${esc(d.name)}!`, `Team <b>${esc(TEAMS[team].name)}</b><br>Look at the big screen 👀`, TEAMS[team].col); }
    else if (d.t === 'q') { cur = d.n; scr(`<div class="jq"><div class="jqh" style="--c:${tm.col}"><span>${tm.sh} ${esc(tm.name)}</span><b>${d.n + 1} / ${d.total}</b></div><p class="jqt">${esc(d.q)}</p><div class="jopts n${d.opts.length}">${d.opts.map((o, i) => `<button data-i="${i}" style="--c:${OPT[i].col}"><i>${OPT[i].sh}</i><span>${esc(o)}</span></button>`).join('')}</div></div>`);
      X.$$('.jopts [data-i]').forEach(b => b.onclick = () => { conn.send({ t: 'ans', n: cur, i: +b.dataset.i }); X.$$('.jopts button').forEach(y => { y.disabled = true; y.classList.toggle('pick', y === b); }); navigator.vibrate && navigator.vibrate(30); }); }
    else if (d.t === 'got') { const el = document.querySelector('.jq'); if (el && !el.querySelector('.jsent')) el.insertAdjacentHTML('beforeend', '<p class="jsent">Answer sent ✓ Wait for the result…</p>'); }
    else if (d.t === 'res') { scr(`<div class="jres ${d.ok ? 'ok' : 'no'}"><div class="jbig">${d.ok ? '✓' : '✗'}</div><h2>${d.ok ? 'Correct!' : 'Not this time'}</h2><p class="jpts">${d.ok ? '+' + d.pts : 'Answer: ' + esc(d.right)}</p><div class="jsc"><span>Score <b>${d.score}</b></span><span>Place <b>${d.rank} / ${d.of}</b></span></div></div>`); navigator.vibrate && navigator.vibrate(d.ok ? [40, 60, 40] : 200); }
    else if (d.t === 'end') { scr(`<div class="jres ok"><div class="jbig">🏆</div><h2>${esc(d.winner)} win!</h2><p class="jpts">Your team: ${d.teamRank} place</p><div class="jsc"><span>Your score <b>${d.score}</b></span><span>Place <b>${d.rank} / ${d.of}</b></span></div><p style="opacity:.8">Thank you for playing!</p></div>`); }
  }
  form();
}
