/* English Reactor — "words are made of elements" */
import { ELEMENTS, CATS, WORDS, BY_KEY, EL, MISSIONS } from './reactor-data.js';

let X;
const KEY = 'a10d_reactor';
const load = () => { try { return Object.assign({ found: [], mission: 0, stars: 0 }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { found: [], mission: 0, stars: 0 }; } };
const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } };

function cellPos(el) {
  const i = ELEMENTS.filter(e => e.cat === el.cat).indexOf(el);
  if (el.cat === 'p') return [1 + i % 2, 1 + Math.floor(i / 2)];
  if (el.cat === 'r') return [3 + i % 10, 4 + Math.floor(i / 10)];
  if (el.cat === 's') return i < 12 ? [13 + i % 6, 2 + Math.floor(i / 6)] : [13 + (i - 12), 4];
  return [3 + i % 9, 10 + Math.floor(i / 9)];
}

export function viewReactor(v, helpers) {
  X = helpers; const { ic, esc } = X; const st = load(); let mode = 'lab', sel = [], R = null, busy = false;
  v.innerHTML = `<section class="rhero"><div class="wrap rhw">
    <div><span class="tag" style="color:#8feaff">Science × English</span><h1>English Reactor</h1><p>Words are built from elements — just like molecules. Combine prefixes, roots and suffixes in the reactor and discover new compounds.</p>
      <div class="rstats"><div><b id="rsF">0</b><span>compounds discovered</span></div><div><b>${ELEMENTS.length}</b><span>elements</span></div><div><b id="rsM">0</b><span>missions done</span></div></div>
      <div class="seg rmode" style="margin-top:22px"><button data-m="lab" class="on">${ic('star')}Free lab</button><button data-m="mission">${ic('target')}Missions</button></div></div>
    <div class="rlab"><canvas id="rc"></canvas><div class="rflat hidden" id="rflat"></div>
      <div class="rcham"><div class="rslots" id="rslots"></div><div class="rbtns"><button class="btn line sm" id="rclr">${ic('refresh')}Clear</button><button class="btn red" id="rgo">⚗ React!</button></div></div>
      <div class="rres hidden" id="rres"></div><div class="rhint">Drag to rotate · click elements below to add them (max 4)</div></div>
  </div></section>
  <div class="wrap">
    <div class="rmis hidden" id="rmis"></div>
    <div class="rhow"><div><b>1</b><span><strong>Click an element</strong> in the table — a prefix (red), a root (blue), a suffix (gold) or a science form (green).<em>Кестеден элементті басыңыз.</em></span></div>
      <div><b>2</b><span><strong>Add 2–4 elements.</strong> The order does not matter. Glowing gold cells show what can bond with your choice.<em>2–4 элемент қосыңыз. Алтынмен жанғандар — сәйкес келетіндер.</em></span></div>
      <div><b>3</b><span><strong>Press ⚗ React!</strong> If the elements make a real word, a new compound appears in your notebook.<em>React! басыңыз — сөз пайда болады.</em></span></div>
      <div class="rex"><small>Example</small><span class="c-p">re</span>+<span class="c-r">use</span>+<span class="c-s">able</span>=<b>reusable</b></div></div>
    <div class="rhead"><h2>The Periodic Table of English</h2><label class="chk"><input type="checkbox" id="rglow" checked> Show possible bonds</label></div>
    <div class="ptwrap"><div class="ptable" id="pt"></div></div>
    <div class="rnote"><div class="rnh"><h2>Lab notebook</h2><span class="mute" id="rnc"></span></div><div class="rnotes" id="rnotes"></div></div>
    <div class="rbook"><div class="rnh"><div><h2>Recipe book</h2><p class="mute" style="margin:4px 0 0">All ${WORDS.length} words you can make. Read the clue, then press <b>Try</b> to put the elements into the reactor.<br><span style="color:#B5893A">Барлық ${WORDS.length} сөз. Анықтаманы оқып, <b>Try</b> басыңыз — элементтер реакторға өзі түседі.</span></p></div>
      <div class="row" style="gap:8px"><input class="inp" id="rbq" placeholder="Search…" style="max-width:180px"><label class="chk"><input type="checkbox" id="rball"> Show all recipes</label></div></div><div class="rbg" id="rbg"></div></div>
  </div>`;
  const $ = X.$, pt = $('#pt');
  // table
  pt.innerHTML = ELEMENTS.map(el => { const [c, r] = cellPos(el); const k = CATS[el.cat]; return `<button class="pe c-${el.cat}" data-id="${el.id}" style="grid-column:${c};grid-row:${r};--c:${k.col};--s:${k.soft}"><i>${el.n}</i><b>${esc(el.sym)}</b><span>${esc(el.cat === 'p' ? el.id + '-' : el.cat === 's' ? '-' + el.id : el.id)}</span><small>${esc(el.en)}</small></button>`; }).join('')
    + `<div class="pinsp" id="pinsp" style="grid-column:3/13;grid-row:1/4"></div>
       <div class="ptitle" style="grid-column:13/19;grid-row:1"><b>ENGLISH</b> · ${ELEMENTS.length} elements · ${WORDS.length} known compounds</div>
       <div class="plegend" style="grid-column:3/19;grid-row:7/9">${Object.entries(CATS).map(([k, c]) => `<div style="--c:${c.col};--s:${c.soft}"><i></i><b>${c.name}</b><span>${c.block} · ${c.desc}</span></div>`).join('')}</div>
       <div class="pflab" style="grid-column:1/3;grid-row:10/12"><b>f-block</b><span>Science forms</span></div>`;
  const insp = el => { const k = CATS[el.cat]; const ex = WORDS.filter(w => w.parts.includes(el.id)).slice(0, 4).map(w => w.w); $('#pinsp').innerHTML = `<div class="pbig" style="--c:${k.col}"><i>${el.n}</i><b>${esc(el.sym)}</b><span>${esc(el.id)}</span></div><div class="pinf"><small style="color:${k.col}">${k.name} · ${k.block}</small><h3>${esc(el.cat === 'p' ? el.id + '-' : el.cat === 's' ? '-' + el.id : el.id)}</h3><p><b>${esc(el.en)}</b> · ${esc(el.kz)}</p><p class="mute">Found in: ${ex.map(esc).join(', ') || '—'}</p></div>`; };
  insp(EL.bio);
  // 3D
  const canvas = $('#rc');
  if (X.hasGL()) import('./reactor3d.js').then(m => { R = m.createReactor(canvas, { reduce: matchMedia('(prefers-reduced-motion: reduce)').matches }); X.cleanup.push(() => R.dispose()); sel.forEach(e => R.add(e)); }).catch(() => { canvas.classList.add('hidden'); $('#rflat').classList.remove('hidden'); });
  else { canvas.classList.add('hidden'); $('#rflat').classList.remove('hidden'); }

  const drawSlots = () => {
    $('#rslots').innerHTML = [0, 1, 2, 3].map(i => { const el = sel[i]; return el ? `<button class="rsl on" data-i="${i}" style="--c:${CATS[el.cat].col}"><b>${esc(el.sym)}</b><span>${esc(el.id)}</span><em>×</em></button>` : `<span class="rsl">${i + 1}</span>`; }).join('<span class="rplus">+</span>');
    $('#rflat').innerHTML = sel.map(el => `<span style="--c:${CATS[el.cat].col}">${esc(el.sym)}</span>`).join('') || '<em>Add elements…</em>';
    X.$$('#rslots [data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; sel.splice(i, 1); R && R.remove(i); drawSlots(); glow(); });
    $('#rgo').disabled = sel.length < 2;
  };
  const glow = () => {
    const on = $('#rglow').checked && sel.length; const ids = sel.map(e => e.id);
    const ok = new Set(); if (on) WORDS.forEach(w => { const rest = w.parts.slice(); if (ids.every(id => { const j = rest.indexOf(id); if (j < 0) return false; rest.splice(j, 1); return true; })) rest.forEach(id => ok.add(id)); });
    X.$$('.pe').forEach(b => { b.classList.toggle('bond', ok.has(b.dataset.id)); b.classList.toggle('dim', !!on && !ok.has(b.dataset.id) && !ids.includes(b.dataset.id)); b.classList.toggle('in', ids.includes(b.dataset.id)); });
  };
  let notebook = () => {
    $('#rsF').textContent = st.found.length; $('#rsM').textContent = Math.min(st.mission, MISSIONS.length);
    $('#rnc').textContent = `${st.found.length} / ${WORDS.length} compounds`;
    $('#rnotes').innerHTML = st.found.length ? st.found.map(w => { const x = WORDS.find(y => y.w === w); return x ? `<button class="rnw" data-w="${x.w}">${x.parts.map(p => `<i style="background:${CATS[EL[p].cat].col}"></i>`).join('')}<b>${esc(x.w)}</b><span>${esc(x.kz)}</span></button>` : ''; }).join('') : '<p class="mute">Your discoveries will appear here. Try <b>bio + logy</b> or <b>un + believe + able</b>!</p>';
    X.$$('.rnw').forEach(b => b.onclick = () => { const x = WORDS.find(y => y.w === b.dataset.w); showRes(x, false); X.say(x.w); });
  };
  const mission = () => {
    const box = $('#rmis'); box.classList.toggle('hidden', mode !== 'mission'); if (mode !== 'mission') return;
    if (st.mission >= MISSIONS.length) { box.innerHTML = `<div class="rmc done"><span class="rmb">🏆</span><div><small>All missions complete</small><h3>You are a Word Chemist!</h3><p class="mute">You synthesised all ${MISSIONS.length} target words.</p></div><button class="btn line sm" id="rmr">${ic('refresh')}Start again</button></div>`; $('#rmr').onclick = () => { st.mission = 0; save(st); mission(); notebook(); }; return; }
    const w = WORDS.find(y => y.w === MISSIONS[st.mission]);
    box.innerHTML = `<div class="rmc"><span class="rmb">${st.mission + 1}</span><div style="flex:1"><small>Mission ${st.mission + 1} of ${MISSIONS.length} · synthesise this word</small><h3>“${esc(w.d)}”</h3><p class="mute">${esc(w.kz)} · ${w.parts.length} elements</p></div><div class="rmp">${MISSIONS.map((_, i) => `<i class="${i < st.mission ? 'ok' : i === st.mission ? 'now' : ''}"></i>`).join('')}</div><button class="btn line sm" id="rmh">💡 Hint</button></div>`;
    $('#rmh').onclick = () => { const first = EL[w.parts[0]]; X.toast(`Start with “${first.cat === 'p' ? first.id + '-' : first.id}” (${CATS[first.cat].name.slice(0, -1).toLowerCase()})`); };
  };
  const showRes = (x, isNew, fail) => {
    const box = $('#rres'); box.classList.remove('hidden');
    if (fail) { box.className = 'rres fail'; box.innerHTML = `<b>⚠ Unstable reaction</b><p>${esc(fail)}</p>`; clearTimeout(showRes.t); showRes.t = setTimeout(() => box.classList.add('hidden'), 4200); return; }
    box.className = 'rres ok'; box.innerHTML = `<div class="rrw"><small>${isNew ? '✦ New compound discovered!' : 'Compound'}</small><h3>${esc(x.w)}</h3><div class="rrf">${x.parts.map(p => `<span style="--c:${CATS[EL[p].cat].col}">${esc(p)}</span>`).join('<em>+</em>')}</div><p><b>${esc(x.kz)}</b> — ${esc(x.d)}</p></div><button class="rsay" id="rsay" aria-label="Listen">${ic('volume')}</button>`;
    $('#rsay').onclick = () => X.say(x.w + '. ' + x.d);
  };
  X.$$('.pe').forEach(b => {
    b.onmouseenter = () => insp(EL[b.dataset.id]);
    b.onclick = () => { if (busy) return; const el = EL[b.dataset.id]; insp(el); if (sel.length >= 4) return X.toast('The reactor holds 4 elements'); if (sel.includes(el)) return X.toast('This element is already in the reactor'); sel.push(el); R && R.add(el); $('#rres').classList.add('hidden'); drawSlots(); glow(); };
  });
  $('#rglow').onchange = glow;
  $('#rclr').onclick = () => { sel = []; R && R.clear(); $('#rres').classList.add('hidden'); drawSlots(); glow(); };
  $('#rgo').onclick = async () => {
    if (busy || sel.length < 2) return; busy = true; $('#rgo').disabled = true;
    const keyS = sel.map(e => e.id).sort().join('+'), x = BY_KEY[keyS];
    let hint = '';
    if (!x) { const ids = sel.map(e => e.id); const near = WORDS.find(w => w.parts.length > ids.length && ids.every(id => w.parts.includes(id))); hint = near ? `Almost! Add ${near.parts.length - ids.length} more element${near.parts.length - ids.length > 1 ? 's' : ''} — look at the glowing cells.` : 'These elements do not bond. Try a different combination!'; }
    if (R) await R.react(!!x, x ? x.w : '', x ? x.parts : []); else await new Promise(r => setTimeout(r, 600));
    if (x) {
      const isNew = !st.found.includes(x.w); if (isNew) st.found.push(x.w);
      showRes(x, isNew); X.say(x.w); sel = [];
      if (mode === 'mission' && MISSIONS[st.mission] === x.w) { st.mission++; X.toast('🏆 Mission complete!'); X.confetti && X.confetti(); setTimeout(mission, 1200); }
      save(st); notebook();
    } else { showRes(null, false, hint); }
    drawSlots(); glow(); busy = false; $('#rgo').disabled = sel.length < 2;
  };
  X.$$('.rmode [data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; X.$$('.rmode [data-m]').forEach(y => y.classList.toggle('on', y === b)); mission(); if (mode === 'mission') $('#rmis').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  const book = () => {
    const q = $('#rbq').value.trim().toLowerCase(), all = $('#rball').checked;
    const groups = {}; WORDS.forEach(w => { if (q && !(w.w.includes(q) || w.kz.toLowerCase().includes(q) || w.d.toLowerCase().includes(q))) return; const root = w.parts.find(p => EL[p].cat === 'r' || EL[p].cat === 'x') || w.parts[0]; (groups[root] = groups[root] || []).push(w); });
    $('#rbg').innerHTML = Object.entries(groups).map(([root, ws]) => `<div class="rbgrp"><h4 style="--c:${CATS[EL[root].cat].col}">${esc(EL[root].sym)} · ${esc(root)}</h4>${ws.map(w => { const f = st.found.includes(w.w), show = f || all; return `<div class="rbw ${f ? 'found' : ''}"><div class="rbf">${show ? w.parts.map(p => `<span style="--c:${CATS[EL[p].cat].col}">${esc(p)}</span>`).join('<em>+</em>') + `<em>=</em><b>${esc(w.w)}</b>` : w.parts.map(p => `<i style="background:${CATS[EL[p].cat].col}"></i>`).join('') + `<b class="q">${w.parts.length} elements · ${esc(w.w[0].toUpperCase())}…</b>`}</div><p>${esc(w.d)} <span>· ${esc(w.kz)}</span></p><div class="rbb">${show ? '' : `<button class="rbs" data-s="${w.w}">👁 Recipe</button>`}<button class="rbt" data-t="${w.w}">⚗ Try</button></div></div>`; }).join('')}</div>`).join('') || '<p class="mute">Nothing found.</p>';
    X.$$('.rbs').forEach(b => b.onclick = () => { const w = WORDS.find(y => y.w === b.dataset.s); b.closest('.rbw').querySelector('.rbf').innerHTML = w.parts.map(p => `<span style="--c:${CATS[EL[p].cat].col}">${esc(p)}</span>`).join('<em>+</em>') + `<em>=</em><b>${esc(w.w)}</b>`; b.remove(); });
    X.$$('.rbt').forEach(b => b.onclick = () => { if (busy) return; const w = WORDS.find(y => y.w === b.dataset.t); sel = []; R && R.clear(); w.parts.forEach(p => { sel.push(EL[p]); R && R.add(EL[p]); }); $('#rres').classList.add('hidden'); drawSlots(); glow(); document.querySelector('.rlab').scrollIntoView({ behavior: 'smooth', block: 'center' }); X.toast('Now press ⚗ React!'); });
  };
  $('#rbq').oninput = book; $('#rball').onchange = book;
  const nb0 = notebook; notebook = () => { nb0(); book(); };
  drawSlots(); notebook(); mission();
}
