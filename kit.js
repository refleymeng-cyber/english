/* ACTION 10 — Lesson Kit: levelled worksheets, infographic posters and video lessons for every module */
import { MODULES } from './data.js';
import { DEFS, ICONS, WORD_ICON } from './extra.js';

let X = null; // helpers from app.js: { $, $$, esc, ic, say, stopSpeech, toast, modImg, cleanup, cap, decoratePH, siteURL }
const SITE = 'https://refleymeng-cyber.github.io/english/';
const LV = {
  A: { name: 'Foundation', stars: 1, col: '#1E7F86', soft: '#e3f3f1' },
  B: { name: 'Core', stars: 2, col: '#10264A', soft: '#e6ebf5' },
  C: { name: 'Challenge', stars: 3, col: '#C8102E', soft: '#fbe5e8' }
};
const KINDS = [
  { k: 'ws', t: 'Levelled worksheets', d: 'Three levels — Foundation, Core and Challenge — with an answer key. Print or download as PDF.', i: 'pen' },
  { k: 'info', t: 'Infographic poster', d: 'A one-page A4 colour poster: key words, grammar, writing plan and a QR code to practise online.', i: 'chart' },
  { k: 'video', t: 'Video lesson', d: 'An animated, narrated mini-lesson for the projector — vocabulary, grammar and a quiz. Download it as a video.', i: 'play' }
];

/* ---------- small utils ---------- */
const PAL = [['#C8102E', '#ff6b6b'], ['#10264A', '#3a6fd8'], ['#1E7F86', '#4fd1c5'], ['#B5893A', '#f6d27a'], ['#4B3FA8', '#9b8cff'], ['#2F7D4E', '#7bd88f'], ['#B04A6A', '#ff8fb1'], ['#1F5FA8', '#7cc4ff']];
const badgeSVG = (w, k, size = 46) => { const [a, b] = PAL[k % PAL.length], id = 'g' + Math.random().toString(36).slice(2, 7); return `<svg class="pb" width="${size}" height="${size}" viewBox="0 0 48 48"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></radialGradient></defs><circle cx="24" cy="24" r="22" fill="url(#${id})"/><circle cx="24" cy="24" r="22" fill="none" stroke="#D4AF37" stroke-width="2"/><ellipse cx="18" cy="13" rx="9" ry="4.5" fill="#fff" opacity=".28"/><g transform="translate(12 12)" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[WORD_ICON[w] || 'book'] || ICONS.book}</g></svg>`; };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuf = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const L = i => 'abcdefghijklmnop'[i];
const e = s => X.esc(s);
const blank = s => e(s).replace(/_{2,}/g, '<span class="bl"></span>');
const lines = n => '<div class="ln"></div>'.repeat(n);
function gapOf(word, sentence) {
  const w = word.toLowerCase().split(' ')[0], stem = w.replace(/e$/, '');
  const toks = sentence.split(/(\s+)/);
  for (let i = 0; i < toks.length; i++) { const t = toks[i].replace(/[^A-Za-z-]/g, '').toLowerCase(); if (t && (t === w || (t.startsWith(stem) && t.length - stem.length <= 3))) { const a = toks[i].match(/[A-Za-z-]+/)[0]; toks[i] = toks[i].replace(a, '____'); if (word.includes(' ')) { const rest = word.split(' ').slice(1); let j = i + 1, k = 0; while (k < rest.length && j < toks.length) { if (toks[j].trim()) { toks[j] = toks[j].replace(/[A-Za-z-]+/, ''); k++; } j++; } return { q: toks.join('').replace(/\s{2,}/g, ' '), a: word }; } return { q: toks.join(''), a }; } }
  return null;
}
function grammarEx(m) { const a = []; (m.grammar || []).forEach(g => g.ex.forEach(x => a.push({ ...x, t: g.t }))); return a.map(x => ({ q: x[0], opts: x[1], a: x[2], why: x[3], t: x.t })); }

/* ---------- worksheet generator (same format as the AI version) ---------- */
function genSheet(m, lv, seed) {
  const r = rng(seed * 97 + lv.charCodeAt(0) + m.n * 13), T = [];
  const V = shuf(m.vocab, r), G = shuf(grammarEx(m), r), D = shuf(DEFS[m.n] || [], r), R = m.reading, LIU = shuf(m.liu || [], r);
  const gaps = V.map(v => gapOf(v[0], v[3])).filter(Boolean);
  const mcq = n => G.slice(0, n).map(x => { const o = shuf(x.opts.map((t, i) => ({ t, ok: i === x.a })), r); return { q: x.q, opts: o.map(y => y.t), a: o.findIndex(y => y.ok) }; });
  if (lv === 'A') {
    T.push({ type: 'pic', title: 'Look at the pictures. Write the words — the first letter helps you!', items: V.slice(0, 8).map(v => ({ w: v[0], a: v[0], kz: v[2] })) });
    const left = V.slice(0, 8), right = shuf(left, r);
    T.push({ type: 'match', pics: true, title: 'Match the words with their Kazakh meanings', left: left.map(v => v[0]), right: right.map(v => v[2]), answer: left.map(v => right.indexOf(v)) });
    if (gaps.length >= 3) { const g = gaps.slice(0, 5); T.push({ type: 'gap', title: 'Complete the sentences with words from the box', bank: shuf(g.map(x => x.a), r), items: g }); }
    T.push({ type: 'mcq', title: 'Circle the correct answer', items: mcq(4) });
    if (R) { const it = R.tfd.filter(x => x[1] !== 'DS').map(x => ({ q: x[0], a: x[1] })); T.push({ type: 'tf', title: `Read the text “${R.title}”. Are the sentences True (T) or False (F)?`, text: R.text, opts: ['T', 'F'], items: it }); }
    else if (m.extra) T.push({ type: 'mcq', title: 'Choose the best answer', items: m.extra.map(x => ({ q: x[0], opts: x[1], a: x[2] })) });
  } else if (lv === 'B') {
    { const P8 = V.slice(0, 6), bank = shuf(P8.map(v => v[0]), r); T.push({ type: 'pic', noHint: true, title: 'Write the word under each picture. Use the box.', bank, items: P8.map(v => ({ w: v[0], a: v[0] })) }); }
    if (D.length) T.push({ type: 'gap', title: 'Read the definitions and write the words. The first letter is given.', items: D.map(([w, d]) => ({ q: `${d} → ${w[0]}${'_'.repeat(Math.max(4, w.length - 1)).replace(/_+/, '____')}`, a: w })) });
    if (gaps.length >= 3) T.push({ type: 'gap', title: 'Complete the sentences. The first letter of each word is given.', items: gaps.slice(0, 6).map(x => ({ q: x.q.replace('____', x.a[0] + '____'), a: x.a })) });
    T.push({ type: 'mcq', title: 'Choose the correct option', items: mcq(6) });
    if (R) { T.push({ type: 'tf', title: `Read “${R.title}”. True (T), False (F) or Doesn’t say (DS)?`, text: R.text, opts: ['T', 'F', 'DS'], items: R.tfd.map(x => ({ q: x[0], a: x[1] })) }); T.push({ type: 'mcq', title: 'Answer the questions about the text', items: R.mc.map(x => ({ q: x[0], opts: x[1], a: x[2] })) }); }
    if (LIU.length) T.push({ type: 'gap', title: 'Language in use: complete with one word', items: LIU.slice(0, 5).map(x => ({ q: /\)\s*$/.test(x[0]) ? x[0] : `${x[0]}  (${x[2].split('=')[0].trim()})`, a: x[1].split('|')[0] })) });
  } else {
    if (D.length) T.push({ type: 'open', title: 'Write the word for each definition, then use it in your own sentence', items: D.map(([w, d]) => ({ q: d, a: w })), lines: 1 });
    const wrong = G.slice(0, 5).map(x => { const bad = x.opts.find((_, i) => i !== x.a); return { q: x.q.replace(/_{2,}/, bad), a: `${bad} → ${x.opts[x.a]}` }; });
    if (wrong.length) T.push({ type: 'correct', title: 'Each sentence has ONE mistake. Find it and correct it.', items: wrong });
    if (LIU.length) T.push({ type: 'gap', title: 'Complete the sentences (no hints!)', items: LIU.slice(0, 6).map(x => ({ q: x[0].replace(/\s*\([^)]*\)\s*$/, ''), a: x[1].split('|')[0] })) });
    else if (G.length > 5) T.push({ type: 'mcq', title: 'Choose the correct option', items: mcq(8).slice(5) });
    if (R) T.push({ type: 'open', title: `Read “${R.title}” and answer in 2–3 sentences`, text: R.text, items: [{ q: R.open[0], a: R.open[1] }], lines: 4 });
    if (m.writing) T.push({ type: 'write', title: `Writing: ${m.writing.type}`, prompt: m.writing.topic, plan: m.writing.plan, words: m.writing.vocab, lines: 11 });
  }
  return { module: m.n, level: lv, title: 'Worksheet', tasks: T, ai: false };
}
const pts = t => t.type === 'pic' ? t.items.length : t.type === 'match' ? t.left.length : t.type === 'write' ? 10 : t.type === 'open' && t.items.length === 1 ? 5 : t.items.length;

async function aiSheet(m, lv) {
  const sample = await X.cap('sample'); if (!sample) throw { code: 'not_granted' };
  const g = (m.grammar || []).map(x => `${x.t}: ${x.expl}`).join('\n');
  const prompt = `You are an experienced EFL teacher in Kazakhstan writing a printable worksheet for Grade 10 (B1–B2) students.
Module: "${m.en}". Topics: ${m.topics.join(', ')}.
Key vocabulary (word – Kazakh): ${m.vocab.map(v => v[0] + ' – ' + v[2]).join('; ')}.
Grammar:\n${g}
Level: ${lv} = ${LV[lv].name} (${lv === 'A' ? 'easy, supported, choose/match tasks' : lv === 'B' ? 'standard, gap-fills and comprehension' : 'demanding: transformations, error correction, a short writing task'}).
Write 4 NEW tasks (not copied from any textbook). Return ONLY JSON:
{"tasks":[ task, ... ]} where each task is one of:
{"type":"match","title":str,"left":[6-8 English words],"right":[their meanings in Kazakh, SHUFFLED],"answer":[index in right for each left]}
{"type":"gap","title":str,"bank":[optional words],"items":[{"q":"sentence with ____ for the gap","a":"answer"}]}
{"type":"mcq","title":str,"items":[{"q":"sentence with ____","opts":[3 options],"a":index}]}
{"type":"tf","title":str,"text":"a short original text of 80-110 words","opts":["T","F"] or ["T","F","DS"],"items":[{"q":str,"a":"T"|"F"|"DS"}]}
{"type":"correct","title":str,"items":[{"q":"sentence with one mistake","a":"wrong → right"}]}
{"type":"open","title":str,"items":[{"q":str,"a":"model answer"}],"lines":2}
{"type":"write","title":str,"prompt":str,"plan":[3-5 steps],"words":[useful phrases],"lines":10}
Use 4-8 items per task. Instructions must be in English, clear and short.`;
  const out = await sample.json(prompt, { modelTier: 'default' });
  const tasks = (out && Array.isArray(out.tasks) ? out.tasks : []).filter(t => t && t.type && t.title && (t.items || t.left || t.prompt)).slice(0, 6);
  for (const t of tasks) { if (t.items && !Array.isArray(t.items)) throw { code: 'bad' }; if (t.type === 'match' && !(Array.isArray(t.left) && Array.isArray(t.right) && Array.isArray(t.answer))) throw { code: 'bad' }; if (t.type === 'tf' && !t.opts) t.opts = ['T', 'F', 'DS']; if (t.type === 'open' && !t.lines) t.lines = 2; if (t.type === 'write') { t.plan = t.plan || []; t.words = t.words || []; t.lines = t.lines || 10; } }
  if (tasks.length < 2) throw { code: 'bad' };
  return { module: m.n, level: lv, title: 'Worksheet', tasks, ai: true };
}

/* ---------- worksheet rendering ---------- */
function taskHTML(t, i) {
  let b = '';
  if (t.text) b += `<div class="txt">${e(t.text)}</div>`;
  if (t.bank) b += `<div class="bank">${t.bank.map(w => `<span>${e(w)}</span>`).join('')}</div>`;
  if (t.type === 'pic') b += `<div class="pics">${t.items.map((x, j) => `<div class="pc">${badgeSVG(x.w, j, 58)}<span class="pn">${j + 1}</span><span class="pw">${t.noHint ? '' : `<b>${e(x.a[0])}</b>`}${'<i></i>'.repeat(Math.min(10, Math.max(3, x.a.length - (t.noHint ? 0 : 1))))}</span>${x.kz ? `<small>${e(x.kz)}</small>` : ''}</div>`).join('')}</div>`;
  if (t.type === 'match') b += `<div class="mt"><div>${t.left.map((w, j) => `<div class="it"><b>${j + 1}</b>${t.pics ? badgeSVG(w, j, 26) : ''} ${e(w)} <span class="sl"></span></div>`).join('')}</div><div>${t.right.map((w, j) => `<div class="it"><b>${L(j)})</b> <span class="kz">${e(w)}</span></div>`).join('')}</div></div>`;
  if (t.type === 'gap') b += `<ol class="ol">${t.items.map(x => `<li>${blank(x.q)}</li>`).join('')}</ol>`;
  if (t.type === 'mcq') b += `<ol class="ol">${t.items.map(x => `<li>${blank(x.q)}<div class="op">${x.opts.map((o, j) => `<span><i>${L(j)}</i>${e(o)}</span>`).join('')}</div></li>`).join('')}</ol>`;
  if (t.type === 'tf') b += `<ol class="ol tf">${t.items.map(x => `<li><span>${e(x.q)}</span><span class="bx">${t.opts.map(o => `<i>${o}</i>`).join('')}</span></li>`).join('')}</ol>`;
  if (t.type === 'correct') b += `<ol class="ol">${t.items.map(x => `<li>${e(x.q)}<div class="ln s"></div></li>`).join('')}</ol>`;
  if (t.type === 'open') b += `<ol class="ol">${t.items.map(x => `<li>${e(x.q)}${lines(t.lines || 2)}</li>`).join('')}</ol>`;
  if (t.type === 'write') b += `<p class="pr">${e(t.prompt)}</p><div class="wp"><div><b>Plan</b><ol>${t.plan.map(p => `<li>${e(p)}</li>`).join('')}</ol></div>${t.words.length ? `<div><b>Useful language</b><div class="bank sm">${t.words.map(w => `<span>${e(w)}</span>`).join('')}</div></div>` : ''}</div>${lines(t.lines)}`;
  return `<section class="tk"><div class="th"><span class="no">${i + 1}</span><span class="tic">${X.ic({ pic: 'eye', match: 'refresh', gap: 'pen', mcq: 'target', tf: 'book', correct: 'check', open: 'chat', write: 'pen' }[t.type] || 'star')}</span><h3>${e(t.title)}</h3><span class="pt">/${pts(t)}</span></div>${b}</section>`;
}
function keyHTML(sh) {
  return sh.tasks.map((t, i) => {
    let a = '';
    if (t.type === 'match') a = t.left.map((w, j) => `${j + 1}–${L(t.answer[j])}`).join(' · ');
    else if (t.type === 'mcq') a = t.items.map((x, j) => `${j + 1} ${L(x.a)}) ${e(x.opts[x.a])}`).join(' · ');
    else if (t.type === 'tf') a = t.items.map((x, j) => `${j + 1} ${x.a}`).join(' · ');
    else if (t.type === 'pic') a = t.items.map((x, j) => `${j + 1} ${e(x.a)}`).join(' · ');
    else if (t.type === 'write') a = 'Teacher assessment: content 4 · organisation 2 · vocabulary 2 · grammar 2';
    else a = t.items.map((x, j) => `${j + 1} ${e(x.a)}`).join(' · ');
    return `<div class="ki"><span class="no">${i + 1}</span><div>${a}</div></div>`;
  }).join('');
}
function headHTML(m, sh, key) {
  const lv = LV[sh.level], total = sh.tasks.reduce((s, t) => s + pts(t), 0), img = X.modImg(m.n) || 'assets/hero-background.webp';
  return `<header class="wh"><div class="hb" style="--c:${lv.col}"><div class="hbimg" style="background-image:url('${img}')"></div>
   <div class="hbt"><span class="hm">ACTION 10 · ${m.n === 0 ? 'Starter' : 'Module ' + m.n}${sh.ai ? ' · ✦ AI version' : ''}</span><h1>${key ? 'Answer key' : 'Worksheet'}</h1><p>${e(m.en)}</p></div>
   <div class="lvb" style="--c:${lv.col};--s:${lv.soft}"><b>${sh.level}</b><span>Level ${sh.level} · ${lv.name}<i>${'★'.repeat(lv.stars)}${'☆'.repeat(3 - lv.stars)}</i></span></div><div class="flagbar"><i></i><i></i><i></i></div></div>
  ${key ? '' : `<div class="nm"><span>Name <i></i></span><span>Class <i class="s"></i></span><span>Date <i class="s"></i></span><span class="sc">Score <i class="s"></i> / ${total}</span></div>`}</header>`;
}
function paginate(box, m, sh, { sheet = true, key = false } = {}) {
  const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-12000px;top:0;zoom:1'; document.body.appendChild(host);
  const PIN_H = 1123 - 52 - 84, made = [];
  const mk = () => { const p = document.createElement('div'); p.className = 'a4'; p.innerHTML = `<div class="pin"></div><svg class="wm" viewBox="0 0 24 24">${ICONS[{ 1: 'dna', 2: 'mountain', 3: 'vr', 4: 'leaf', 5: 'book', 6: 'brain', 7: 'cpu', 8: 'planet', 9: 'atom' }[m.n] || 'globe']}</svg><footer><span>ACTION 10 · English Discovery</span><span class="pg"></span></footer>`; p.style.setProperty('--lc', LV[sh.level].col); host.appendChild(p); made.push(p); return p.firstChild; };
  const fill = (headerHTML, blocks) => {
    let inner = mk(); inner.insertAdjacentHTML('beforeend', headerHTML);
    for (const html of blocks) {
      inner.insertAdjacentHTML('beforeend', html);
      if (inner.offsetHeight > PIN_H && inner.children.length > 2) { inner.lastElementChild.remove(); inner = mk(); inner.insertAdjacentHTML('beforeend', html); }
    }
  };
  if (sheet) fill(headHTML(m, sh, false), sh.tasks.map(taskHTML));
  if (key) fill(headHTML(m, sh, true), [`<div class="key">${keyHTML(sh)}</div>`]);
  made.forEach((p, i) => p.querySelector('.pg').textContent = `${i + 1} / ${made.length}`);
  if (box) { box.innerHTML = ''; box.append(...made); }
  host.remove(); return made;
}

/* ---------- infographic ---------- */
function qrSVG(text) {
  try { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`; return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#10264A"/></svg>`; } catch (er) { return ''; }
}
function infoHTML(m) {
  const img = X.modImg(m.n) || 'assets/hero-background.webp';
  const ico = w => `<svg viewBox="0 0 24 24">${ICONS[WORD_ICON[w] || 'book'] || ICONS.book}</svg>`;
  const G = (m.grammar || []).slice(0, 3), R = m.reading;
  const fact = R ? R.text.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : 'English is spoken by about 1.5 billion people — and most of them learned it as a second language!';
  return `<div class="a4 ig">
  <div class="ih" style="background-image:linear-gradient(180deg,rgba(16,38,74,.05) 30%,rgba(16,38,74,.92)),url('${img}')"><span class="mt">${m.n === 0 ? 'STARTER' : 'MODULE ' + m.n}</span><h1>${e(m.en)}</h1><div class="tp">${m.topics.map(t => `<span>${e(t)}</span>`).join('')}</div></div>
  <div class="ib">
   <h2><i></i>Key words</h2>
   <div class="kw">${m.vocab.slice(0, 8).map(v => `<div><span class="ii">${ico(v[0])}</span><div><b>${e(v[0])}</b><small>${e(v[1])}</small><em>${e(v[2])}</em></div></div>`).join('')}</div>
   ${G.length ? `<h2><i></i>Grammar in a nutshell</h2><div class="gr c${G.length}">${G.map(g => `<div><h3>${e(g.t)}</h3>${g.rows.slice(0, 3).map(rw => `<p><b>${e(rw[0])}</b><span>${e(rw[1])}</span></p>`).join('')}</div>`).join('')}</div>` : ''}
   <div class="bt">
    ${m.writing ? `<div class="wpn"><h2><i></i>Writing: ${e(m.writing.type)}</h2><ol>${m.writing.plan.slice(0, 5).map(p => `<li>${e(p)}</li>`).join('')}</ol></div>` : `<div class="wpn"><h2><i></i>Goals</h2><ol>${m.goals.map(p => `<li>${e(p)}</li>`).join('')}</ol></div>`}
    <div class="sd"><div class="fct"><b>${R ? e(R.title) : 'Did you know?'}</b><p>${e(fact)}</p></div><div class="qr">${qrSVG(SITE + '#m' + m.n)}<span>Scan &amp; practise<br>online</span></div></div>
   </div>
  </div>
  <footer><span>ACTION 10 · English Discovery</span><span>${m.n === 0 ? 'Starter' : 'Module ' + m.n} · Infographic</span></footer></div>`;
}

/* ---------- export (PDF / PNG) ---------- */
const libs = {};
function lib(src, name) { return libs[src] || (libs[src] = new Promise((ok, no) => { if (window[name]) return ok(window[name]); const s = document.createElement('script'); s.src = src; s.onload = () => ok(window[name]); s.onerror = no; document.head.appendChild(s); })); }
async function saveBlob(blob, filename) {
  const dl = await X.cap('downloads');
  if (dl) { try { await dl.save({ filename, data: blob }); return; } catch (er) { if (er && er.code === 'declined') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function shots(pages, type = 'jpeg') {
  const H = await lib('lib/html-to-image.js', 'htmlToImage');
  const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-12000px;top:0;zoom:1'; document.body.appendChild(host);
  const out = [];
  try { for (const p of pages) { const c = p.cloneNode(true); host.appendChild(c); out.push(type === 'png' ? await H.toPng(c, { pixelRatio: 2, backgroundColor: '#fff' }) : await H.toJpeg(c, { pixelRatio: 2, quality: .93, backgroundColor: '#fff' })); c.remove(); } } finally { host.remove(); }
  return out;
}
async function toPDF(pages, filename) {
  const imgs = await shots(pages); await lib('lib/jspdf.umd.min.js', 'jspdf');
  const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  imgs.forEach((d, i) => { if (i) pdf.addPage(); pdf.addImage(d, 'JPEG', 0, 0, 210, 297); });
  await saveBlob(pdf.output('blob'), filename);
}
async function toPNG(page, filename) { const [d] = await shots([page], 'png'); await saveBlob(await (await fetch(d)).blob(), filename); }
async function busy(btn, label, fn) { const old = btn.innerHTML; btn.disabled = true; btn.innerHTML = `<span class="spin"></span>${label}`; try { await fn(); } catch (er) { console.warn(er); X.toast('Sorry — that did not work. Please try again.'); } finally { btn.disabled = false; btn.innerHTML = old; } }
function fitPaper(box) { const f = () => { const w = box.parentElement.clientWidth; box.style.zoom = Math.min(1, (w - 4) / 794); }; f(); addEventListener('resize', f); X.cleanup.push(() => removeEventListener('resize', f)); }

/* ---------- main view ---------- */
export function viewKit(v, helpers, n, kind) {
  X = helpers; const { ic } = X;
  const m = MODULES.find(x => x.n === n) || MODULES[1]; kind = KINDS.some(k => k.k === kind) ? kind : null;
  const mimg = x => X.modImg(x.n) || 'assets/hero-background.webp', MN = m.n === 0 ? 'Starter' : 'Module ' + m.n;
  v.innerHTML = `<section class="khero"><div class="wrap khw"><div class="kht"><span class="tag" style="color:#f3dd8e">For teachers</span><h1>Lesson Kit</h1><p>Print-ready worksheets in three levels, a colour A4 poster and an animated video lesson — for every module, in one click.</p>
     <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:22px"><a class="btn red" href="#kit-${m.n}-video">${ic('play')}Watch the video lesson</a><a class="btn line" href="#kit-${m.n}-ws">${ic('pen')}Worksheets</a></div></div>
    <div class="kstage" id="kst"><div class="kfloat k1" id="kfA"></div><div class="kfloat k2" id="kfB"></div><div class="kfloat k3" id="kfP"></div>
     <div class="kfloat kvid"><div class="kvimg" style="background-image:url('${mimg(m)}')"></div><span class="kvt">${MN}<b>${e(m.en)}</b></span><span class="kvp">${ic('play')}</span><span class="kvbar"><i></i></span></div>
     <span class="kspark s1"></span><span class="kspark s2"></span><span class="kspark s3"></span></div></div></section>
   <div class="wrap">
   <h2 class="ksec">1 · Choose a module</h2>
   <div class="kmods" id="kmods">${MODULES.map(x => `<button data-n="${x.n}" class="${x.n === m.n ? 'on' : ''}"><span class="ki" style="background-image:url('${mimg(x)}')"></span><span class="kl"><small>${x.n === 0 ? 'Starter' : 'Module ' + x.n}</small>${e(x.short)}</span></button>`).join('')}</div>
   <h2 class="ksec">2 · Choose the material for ${MN}</h2>
   <div class="g3 kitk" id="kk">${KINDS.map(k => `<button class="kcard ${kind === k.k ? 'on' : ''}" data-k="${k.k}"><div class="kpv kpv-${k.k}" data-pv="${k.k}"></div><div class="kcb"><span class="kb">${ic(k.i)}</span><h3>${k.t}</h3><p class="mute">${k.d}</p><span class="explore"><span>${kind === k.k ? 'Open below ↓' : 'Open'}</span>${ic('arrow')}</span></div></button>`).join('')}</div>
   <div id="kw" style="padding-bottom:80px"></div></div>`;
  // live previews of the real materials
  const mini = (el, nodes, z) => { nodes.forEach(n => { const d = document.createElement('div'); d.className = 'mini'; d.style.zoom = z; d.appendChild(n); el.appendChild(d); }); };
  mini(X.$('#kfA'), paginate(null, m, genSheet(m, 'A', 1)).slice(0, 1), .3);
  mini(X.$('#kfB'), paginate(null, m, genSheet(m, 'C', 1)).slice(0, 1), .3);
  lib('lib/qrcode.js', 'qrcode').catch(() => { }).then(() => {
    const t = document.createElement('div'); t.innerHTML = infoHTML(m); mini(X.$('#kfP'), [t.firstElementChild], .3);
    const t2 = document.createElement('div'); t2.innerHTML = infoHTML(m); mini(X.$('[data-pv="info"]'), [t2.firstElementChild], .34);
  });
  mini(X.$('[data-pv="ws"]'), ['A', 'B', 'C'].map(l => paginate(null, m, genSheet(m, l, 1))[0]), .26);
  X.$('[data-pv="video"]').innerHTML = `<div class="kvimg" style="background-image:url('${mimg(m)}')"></div><span class="kvt">${MN}<b>${e(m.en)}</b></span><span class="kvp">${ic('play')}</span><span class="kvbar"><i></i></span>`;
  const st = X.$('#kst'); if (st && matchMedia('(pointer:fine)').matches) { const mv = ev => { const b = st.getBoundingClientRect(); st.style.setProperty('--mx', ((ev.clientX - b.left) / b.width - .5).toFixed(3)); st.style.setProperty('--my', ((ev.clientY - b.top) / b.height - .5).toFixed(3)); }; addEventListener('pointermove', mv); X.cleanup.push(() => removeEventListener('pointermove', mv)); }
  X.$$('.kcard').forEach(c => { c.onpointermove = ev => { const b = c.getBoundingClientRect(); c.style.setProperty('--rx', ((ev.clientY - b.top) / b.height - .5) * -8 + 'deg'); c.style.setProperty('--ry', ((ev.clientX - b.left) / b.width - .5) * 10 + 'deg'); }; c.onpointerleave = () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); }; });
  X.$$('#kmods [data-n]').forEach(b => b.onclick = () => location.hash = `kit-${b.dataset.n}${kind ? '-' + kind : ''}`);
  X.$$('#kk [data-k]').forEach(b => b.onclick = () => location.hash = `kit-${m.n}-${b.dataset.k}`);
  const w = X.$('#kw');
  if (!kind) return;
  setTimeout(() => w.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  if (kind === 'ws') return wsView(w, m);
  if (kind === 'info') return infoView(w, m);
  if (kind === 'video') return videoView(w, m);
}

function wsView(w, m) {
  const { ic } = X; let lv = 'A', seed = 1, key = true, sheet = genSheet(m, lv, seed);
  w.innerHTML = `<div class="kbar"><div class="seg lvseg">${Object.keys(LV).map(k => `<button data-l="${k}" class="${k === lv ? 'on' : ''}" style="--c:${LV[k].col}"><b>${k}</b>${LV[k].name} <span>${'★'.repeat(LV[k].stars)}</span></button>`).join('')}</div>
   <div class="row" style="gap:10px;flex-wrap:wrap"><label class="chk"><input type="checkbox" id="wk" checked> Answer key</label><button class="btn line sm" id="wv">${ic('refresh')}New variant</button><button class="btn line sm hidden" id="wai">✦ AI version</button><button class="btn sm" id="wpdf">${ic('download')}PDF</button><button class="btn red sm" id="wall">${ic('download')}All 3 levels</button></div></div>
   <p class="mute kn" id="wn"></p><div class="paper"><div class="pages" id="wp"></div></div>`;
  const box = X.$('#wp'); fitPaper(box);
  const note = () => X.$('#wn').textContent = sheet.ai ? '✦ This version was written by AI just now. Check it before printing.' : 'Built from this module’s vocabulary, grammar and reading. “New variant” shuffles the items; the AI button writes brand-new tasks.';
  const draw = () => { paginate(box, m, sheet, { key }); note(); };
  draw();
  X.$$('.lvseg [data-l]').forEach(b => b.onclick = () => { lv = b.dataset.l; X.$$('.lvseg [data-l]').forEach(x => x.classList.toggle('on', x === b)); sheet = genSheet(m, lv, seed); draw(); });
  X.$('#wk').onchange = ev => { key = ev.target.checked; draw(); };
  X.$('#wv').onclick = () => { seed++; sheet = genSheet(m, lv, seed); draw(); X.toast('New variant ready'); };
  X.cap('sample').then(s => { if (s && X.$('#wai')) X.$('#wai').classList.remove('hidden'); });
  X.$('#wai').onclick = ev => busy(ev.currentTarget, 'Writing…', async () => { try { sheet = await aiSheet(m, lv); draw(); X.toast('AI version ready'); } catch (er) { if (er && er.code === 'not_granted') { X.$('#wai').classList.add('hidden'); X.toast('AI is not available here'); } else if (er && er.code === 'rate_limited') X.toast('AI is busy — try again in a minute'); else X.toast('The AI answer could not be used. Please try again.'); } });
  const fname = l => `Action10_${m.n === 0 ? 'Starter' : 'Module' + m.n}_Level${l}${sheet.ai ? '_AI' : ''}.pdf`;
  X.$('#wpdf').onclick = ev => busy(ev.currentTarget, 'Preparing…', () => toPDF([...box.children], fname(lv)));
  X.$('#wall').onclick = ev => busy(ev.currentTarget, 'Preparing…', async () => {
    const sh = l => l === lv ? sheet : genSheet(m, l, seed), all = [];
    for (const l of ['A', 'B', 'C']) all.push(...paginate(null, m, sh(l)));
    for (const l of ['A', 'B', 'C']) all.push(...paginate(null, m, sh(l), { sheet: false, key: true }));
    await toPDF(all, `Action10_${m.n === 0 ? 'Starter' : 'Module' + m.n}_Levels_ABC.pdf`);
  });
}

function infoView(w, m) {
  const { ic } = X;
  w.innerHTML = `<div class="kbar"><div><b style="font-size:18px">A4 poster · ${m.n === 0 ? 'Starter' : 'Module ' + m.n}</b><div class="mute" style="font-size:14px">Print it in colour for the classroom wall, or send the picture to the class chat.</div></div>
   <div class="row" style="gap:10px;flex-wrap:wrap"><button class="btn line sm" id="ipng">${ic('download')}Picture (PNG)</button><button class="btn red sm" id="ipdf">${ic('download')}PDF</button></div></div>
   <div class="paper"><div class="pages" id="ip"></div></div>`;
  const box = X.$('#ip'); fitPaper(box);
  lib('lib/qrcode.js', 'qrcode').catch(() => { }).then(() => { box.innerHTML = infoHTML(m); });
  const nm = `Action10_${m.n === 0 ? 'Starter' : 'Module' + m.n}_Infographic`;
  X.$('#ipng').onclick = ev => busy(ev.currentTarget, 'Preparing…', () => toPNG(box.firstElementChild, nm + '.png'));
  X.$('#ipdf').onclick = ev => busy(ev.currentTarget, 'Preparing…', () => toPDF([box.firstElementChild], nm + '.pdf'));
}

/* ---------- video lesson (canvas) ---------- */
function videoView(w, m) {
  const { ic } = X;
  w.innerHTML = `<div class="vplayer" id="vp"><canvas id="vc" width="1280" height="720"></canvas><button class="vbig" id="vbig" aria-label="Play">${ic('play')}</button>
   <div class="vctl"><button id="vpl" aria-label="Play">${ic('play')}</button><div class="vbar" id="vbar"><i id="vfill"></i><div id="vmarks"></div></div><span id="vtime">0:00</span><button id="vnar" title="Narration">${ic('volume')}</button><button id="vfs" title="Full screen">${ic('grid')}</button></div></div>
   <div class="kbar" style="margin-top:18px"><div class="row" style="gap:8px;flex-wrap:wrap" id="vch"></div><div class="row" style="gap:10px;flex-wrap:wrap"><button class="btn red sm" id="vrec">${ic('download')}Download video</button></div></div>
   <p class="mute kn">The video plays with a British voice-over on the projector. The downloaded file keeps the music and on-screen text, so you can share it in the class chat.</p>`;
  const cv = X.$('#vc'), c = cv.getContext('2d'), W = 1280, H = 720;
  const r = rng(m.n * 31 + 7);
  const img = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const icon = (name, col) => img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="240" height="240" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.book}</svg>`));
  const SER = '"Playfair Display", Georgia, serif', SAN = 'Inter, system-ui, sans-serif';
  const V = m.vocab.slice(0, 8), G = (m.grammar || []).slice(0, 3), Q = shuf(grammarEx(m), r).slice(0, 3).map(x => { const o = shuf(x.opts.map((t, i) => ({ t, ok: i === x.a })), r); return { q: x.q, opts: o.map(y => y.t), a: o.findIndex(y => y.ok), why: x.why }; });
  const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  const rr = (x, y, w, h, rad) => { c.beginPath(); c.roundRect(x, y, w, h, rad); };
  function wrap(text, x, y, maxW, lh, align = 'left') { const ws = String(text).split(' '); let line = '', yy = y; const out = []; for (const wd of ws) { const t = line ? line + ' ' + wd : wd; if (c.measureText(t).width > maxW && line) { out.push(line); line = wd; } else line = t; } out.push(line); c.textAlign = align; out.forEach((l, i) => c.fillText(l, x, yy + i * lh)); return out.length * lh; }
  function bg(t, dark) {
    if (A.blur) { const z = 1.12 + .04 * Math.sin(t * .3); c.drawImage(A.blur, -W * (z - 1) / 2 - t * 4, -H * (z - 1) / 2, W * z, H * z); c.fillStyle = dark ? 'rgba(9,22,49,.74)' : 'rgba(253,248,240,.86)'; c.fillRect(0, 0, W, H); }
    else { const g = c.createLinearGradient(0, 0, W, H); if (dark) { g.addColorStop(0, '#0b1d3d'); g.addColorStop(1, '#1a3a73'); } else { g.addColorStop(0, '#fdf8f0'); g.addColorStop(1, '#f3e6cf'); } c.fillStyle = g; c.fillRect(0, 0, W, H); }
    const vg = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .95); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, dark ? 'rgba(0,0,0,.45)' : 'rgba(181,137,58,.18)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = dark ? .12 : .18; c.strokeStyle = '#D4AF37'; c.lineWidth = 1.5; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(W * .85, H * .15, 80 + i * 70 + (t * 20 % 70), 0, Math.PI * 2); c.stroke(); } c.restore();
    for (let i = 0; i < 30; i++) { const x = (i * 211 + t * 18 * (1 + i % 3)) % W, y = (i * 137 - t * 12 * (1 + i % 2) + H * 3) % H; c.fillStyle = `rgba(246,210,122,${.3 + .3 * Math.sin(t * 2 + i)})`; c.beginPath(); c.arc(x, y, 1.5 + i % 3, 0, 7); c.fill(); }
  }
  function wipe(p) { if (p >= 1) return; const cols = ['#C8102E', '#ffffff', '#10264A', '#D4AF37']; cols.forEach((col, k) => { const q = ease(Math.min(1, Math.max(0, p * 1.6 - k * .14))); const x = -W * .3 + q * W * 1.9; c.fillStyle = col; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + W * 1.2, 0); c.lineTo(x + W * 1.2 - 260, H); c.lineTo(x - 260, H); c.closePath(); c.globalAlpha = 1; c.fill(); }); }
  function confetti(t, n = 70) { for (let i = 0; i < n; i++) { const r1 = (i * 9301 + 49297) % 233280 / 233280, r2 = (i * 4271 + 1234) % 1000 / 1000; const x = r1 * W + Math.sin(t * 3 + i) * 30, y = -30 + t * (260 + r2 * 260) - r2 * 120; if (y > H) continue; c.save(); c.translate(x, y); c.rotate(t * (3 + r2 * 4) + i); c.fillStyle = ['#C8102E', '#D4AF37', '#10264A', '#1f9d6b', '#fff'][i % 5]; c.fillRect(-6, -3, 12, 6); c.restore(); } }
  function header(label, idx, total, dark) { c.fillStyle = dark ? '#D4AF37' : '#10264A'; rr(40, 34, 300, 44, 22); c.fill(); c.fillStyle = dark ? '#10264A' : '#D4AF37'; c.font = `700 18px ${SAN}`; c.textAlign = 'left'; c.fillText(label.toUpperCase(), 64, 63); if (total) { c.fillStyle = dark ? '#fff' : '#10264A'; c.font = `700 22px ${SAN}`; c.textAlign = 'right'; c.fillText(`${idx} / ${total}`, W - 46, 66); } c.fillStyle = 'rgba(16,38,74,.5)'; c.font = `600 16px ${SAN}`; c.textAlign = 'right'; }
  function stars(t, cx, cy, n = 14) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t, d = 120 + 160 * ease(t * .8) + 30 * Math.sin(t * 3 + i); const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .6; c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.fillStyle = i % 3 ? '#D4AF37' : '#C8102E'; c.beginPath(); for (let k = 0; k < 10; k++) { const rad = k % 2 ? 6 : 15, an = k * Math.PI / 5; c.lineTo(Math.cos(an) * rad, Math.sin(an) * rad); } c.fill(); c.restore(); } }
  let A = {}; // assets
  const S = []; const add = (ch, dur, draw, speak) => S.push({ ch, dur, draw, speak });
  // scenes
  add('Intro', 6, (t) => {
    const im = A.mod; if (im) { const z = 1.08 + t * .02, iw = W * z, ih = iw * im.height / im.width; c.drawImage(im, (W - iw) / 2 - t * 6, (H - ih) / 2, iw, Math.max(ih, H * z)); } else bg(t, true);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(11,29,61,.15)'); g.addColorStop(.55, 'rgba(11,29,61,.55)'); g.addColorStop(1, 'rgba(11,29,61,.95)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const a = ease(t / 1.2); c.globalAlpha = a; c.fillStyle = '#D4AF37'; rr(80, 430 - 20 * (1 - a), 210, 44, 22); c.fill(); c.fillStyle = '#10264A'; c.font = `800 18px ${SAN}`; c.textAlign = 'left'; c.fillText(m.n === 0 ? 'STARTER' : 'MODULE ' + m.n, 104, 459 - 20 * (1 - a));
    const b = ease((t - .5) / 1.2); c.globalAlpha = b; c.fillStyle = '#fff'; c.font = `700 66px ${SER}`; wrap(m.en, 80, 540 + 30 * (1 - b), 1000, 74);
    const d = ease((t - 1.3) / 1); c.globalAlpha = d; c.fillStyle = 'rgba(255,255,255,.85)'; c.font = `500 22px ${SAN}`; c.fillText('Video lesson · ACTION 10 · English Discovery', 80, 650); c.globalAlpha = 1;
  }, `Welcome to ${m.n === 0 ? 'the Starter module' : 'Module ' + m.n}: ${m.en}.`);
  const title = (ch, big, sub, key) => add(ch, 3.6, (t) => {
    const im = A[key]; if (im) { const z = 1.05 + t * .035, iw = W * z, ih = iw * im.height / im.width; c.drawImage(im, (W - iw) / 2 + t * 8, (H - ih) / 2, iw, ih); } else bg(t, true);
    const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(9,22,49,.95)'); g.addColorStop(.55, 'rgba(9,22,49,.55)'); g.addColorStop(1, 'rgba(9,22,49,.05)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const a = ease((t - .25) / .8); c.globalAlpha = a; c.textAlign = 'left'; c.fillStyle = '#D4AF37'; c.font = `800 20px ${SAN}`; c.fillText(ch.toUpperCase(), 90, 290 - 20 * (1 - a));
    c.fillStyle = '#fff'; c.font = `700 96px ${SER}`; c.fillText(big, 90 - 40 * (1 - a), 390); c.fillStyle = '#C8102E'; c.fillRect(90, 420, 140 * a, 6); c.fillStyle = '#D4AF37'; c.fillRect(90 + 140 * a, 420, 60 * a, 6);
    c.fillStyle = 'rgba(255,255,255,.88)'; c.font = `500 28px ${SAN}`; wrap(sub, 90, 480, 620, 38); c.globalAlpha = 1;
  }, big + '.');
  title('Vocabulary', 'Key vocabulary', `${V.length} new words — listen and repeat!`, 'pv');
  V.forEach((v, i) => add('Vocabulary', 6, (t) => {
    bg(t, true); header('Key vocabulary', i + 1, V.length, true);
    const [ca, cb] = PAL[i % PAL.length], cx = 280, cy = 350, a = ease(t / .8), R = 150 * (.6 + .4 * a);
    c.globalAlpha = a;
    const glow = c.createRadialGradient(cx, cy, 20, cx, cy, 300); glow.addColorStop(0, cb + 'aa'); glow.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = glow; c.fillRect(0, 0, 620, H);
    const og = c.createRadialGradient(cx - 50, cy - 60, 10, cx, cy, R); og.addColorStop(0, cb); og.addColorStop(1, ca); c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 50; c.shadowOffsetY = 24; c.fillStyle = og; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(cx - 45, cy - 75, 70, 32, -.4, 0, 7); c.fill();
    c.strokeStyle = '#D4AF37'; c.lineWidth = 7; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
    c.save(); c.translate(cx, cy); c.rotate(t * .6); c.setLineDash([18, 14]); c.lineWidth = 3; c.strokeStyle = 'rgba(246,210,122,.8)'; c.beginPath(); c.arc(0, 0, R + 26, 0, 7); c.stroke(); c.restore(); c.setLineDash([]);
    for (let k = 0; k < 5; k++) { const an = t * 1.2 + k * 1.256, px = cx + Math.cos(an) * (R + 26), py = cy + Math.sin(an) * (R + 26); c.fillStyle = k % 2 ? '#fff' : '#f6d27a'; c.beginPath(); c.arc(px, py, 5 + 2 * Math.sin(t * 4 + k), 0, 7); c.fill(); }
    const ico = A['wi_' + v[0]]; if (ico) { c.save(); c.translate(cx, cy + Math.sin(t * 2) * 6); c.rotate(Math.sin(t * 1.5) * .06); const sz = 160 * a; c.drawImage(ico, -sz / 2, -sz / 2, sz, sz); c.restore(); }
    const b = ease((t - .35) / .7); c.globalAlpha = b; c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = `700 ${v[0].length > 12 ? 72 : 92}px ${SER}`; c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 20; c.fillText(v[0], 520 + 40 * (1 - b), 262); c.restore();
    c.fillStyle = '#c9d3e8'; c.font = `500 30px ${SAN}`; c.fillText(v[1], 524, 314);
    const kz = ease((t - .8) / .6); c.globalAlpha = kz; c.font = `700 34px ${SAN}`; const kw = c.measureText(v[2]).width; c.fillStyle = '#C8102E'; rr(516, 340, kw + 40, 56, 28); c.fill(); c.strokeStyle = '#D4AF37'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#fff'; c.fillText(v[2], 536, 380);
    const d = ease((t - 1.5) / .8); c.globalAlpha = d; c.fillStyle = 'rgba(255,255,255,.1)'; rr(510, 440 + 20 * (1 - d), 700, 160, 26); c.fill(); c.strokeStyle = 'rgba(212,175,55,.8)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#D4AF37'; c.font = `700 74px ${SER}`; c.fillText('“', 530, 516 + 20 * (1 - d)); c.fillStyle = '#fff'; c.font = `italic 500 30px ${SER}`; wrap(v[3], 584, 506 + 20 * (1 - d), 590, 42);
    c.globalAlpha = 1;
  }, `${v[0]}. ... ${v[3]}`));
  if (G.length) { title('Grammar', 'Grammar', G.map(g => g.t).join(' · ').slice(0, 90), 'pg');
    G.forEach((g, i) => add('Grammar', 9 + g.rows.length, (t) => {
      bg(t); header('Grammar', i + 1, G.length);
      const a = ease(t / .7); c.globalAlpha = a; c.textAlign = 'left'; c.fillStyle = '#10264A'; c.font = `700 52px ${SER}`; const hh = wrap(g.t, 80, 170, 1120, 60);
      c.fillStyle = '#C8102E'; c.fillRect(80, 170 + hh - 30, 90 * a, 5);
      c.fillStyle = '#3e4d6c'; c.font = `500 26px ${SAN}`; const eh = wrap(g.expl, 80, 200 + hh, 1120, 36);
      let y = 230 + hh + eh; g.rows.slice(0, 3).forEach((rw, k) => { const p = ease((t - 2.2 - k * 1.6) / .7); if (p <= 0) return; c.globalAlpha = p; const x = 80 + (1 - p) * 60;
        c.fillStyle = '#10264A'; rr(x, y, 1120, 92, 22); c.fill(); c.fillStyle = '#D4AF37'; c.font = `700 23px ${SAN}`; const l1 = c.measureText(rw[0]).width > 460 ? 2 : 1; wrap(rw[0], x + 30, y + 54 - (l1 - 1) * 14, 460, 28); c.fillStyle = '#fff'; c.font = `italic 500 26px ${SER}`; const l2 = c.measureText(rw[1]).width > 570 ? 2 : 1; wrap(rw[1], x + 520, y + 55 - (l2 - 1) * 15, 570, 30); c.fillStyle = '#C8102E'; c.beginPath(); c.arc(x + 500, y + 46, 7, 0, 7); c.fill(); y += 108; });
      c.globalAlpha = 1;
    }, `${g.t}. ${g.expl} For example: ${g.rows.slice(0, 3).map(r => r[1]).join(' ... ')}`)); }
  if (Q.length) { title('Quiz', 'Quick quiz', 'Choose the right answer before the time runs out!', 'pq');
    Q.forEach((q, i) => add('Quiz', 10, (t) => {
      bg(t); header('Quick quiz', i + 1, Q.length);
      c.textAlign = 'center'; c.fillStyle = '#10264A'; c.font = `700 46px ${SER}`; wrap(q.q.replace(/_{2,}/, '_____'), W / 2, 200, 1050, 56, 'center');
      const rev = t > 6.2, left = Math.max(0, 6 - t);
      q.opts.forEach((o, k) => { const p = ease((t - .4 - k * .25) / .6); c.globalAlpha = p; const x = 110 + k * 360, y = 330 + (1 - p) * 40, ok = k === q.a; c.save(); c.shadowColor = 'rgba(16,38,74,.2)'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fillStyle = rev ? (ok ? '#1f9d6b' : '#e9e3d8') : '#fff'; rr(x, y, 330, 130, 26); c.fill(); c.restore();
        c.fillStyle = rev ? (ok ? '#fff' : '#9aa3b5') : '#10264A'; c.beginPath(); c.arc(x + 46, y + 65, 24, 0, 7); c.fill(); c.fillStyle = rev ? (ok ? '#1f9d6b' : '#fff') : '#D4AF37'; c.font = `800 24px ${SAN}`; c.fillText(L(k).toUpperCase(), x + 46, y + 74);
        c.fillStyle = rev ? (ok ? '#fff' : '#9aa3b5') : '#10264A'; c.font = `700 ${o.length > 16 ? 24 : 30}px ${SAN}`; c.textAlign = 'left'; wrap(o, x + 86, y + (o.length > 16 ? 58 : 76), 220, 30); c.textAlign = 'center'; });
      c.globalAlpha = 1;
      if (!rev) { const cx = W / 2, cy = 590; c.strokeStyle = 'rgba(16,38,74,.12)'; c.lineWidth = 12; c.beginPath(); c.arc(cx, cy, 46, 0, 7); c.stroke(); c.strokeStyle = left < 2 ? '#C8102E' : '#D4AF37'; c.beginPath(); c.arc(cx, cy, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left / 6); c.stroke(); c.fillStyle = '#10264A'; c.font = `800 38px ${SAN}`; c.fillText(Math.ceil(left), cx, cy + 13); }
      else { confetti(t - 6.2); const p = ease((t - 6.2) / .6); c.globalAlpha = p; c.fillStyle = '#1f9d6b'; c.font = `800 30px ${SAN}`; c.fillText('✓  ' + q.opts[q.a], W / 2, 545); c.fillStyle = '#3e4d6c'; c.font = `500 24px ${SAN}`; wrap(q.why || '', W / 2, 595, 1000, 32, 'center'); c.globalAlpha = 1; }
    }, q.q.replace(/_{2,}/, 'blank') + ' ... ' + q.opts.map((o, k) => L(k) + ': ' + o).join('. ')));
  }
  add('Finish', 6, (t) => { bg(t, true); confetti(t, 90); stars(t, W / 2, 330); const a = ease(t / .8); c.globalAlpha = a; c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = `700 92px ${SER}`; c.fillText('Well done!', W / 2, 340 + 20 * (1 - a)); c.fillStyle = '#D4AF37'; c.font = `600 28px ${SAN}`; c.fillText(`You have finished the ${m.n === 0 ? 'Starter' : 'Module ' + m.n} video lesson`, W / 2, 410); c.fillStyle = 'rgba(255,255,255,.8)'; c.font = `500 22px ${SAN}`; c.fillText('Practise more on ACTION 10 · English Discovery', W / 2, 460); c.globalAlpha = 1; }, 'Well done! See you in the next lesson.');
  let start = 0; const starts = S.map(s => { const a = start; start += s.dur; return a; }); const TOTAL = start;
  // UI
  const chs = [...new Set(S.map(s => s.ch))];
  X.$('#vch').innerHTML = chs.map(ch => `<button class="chip vchip" data-ch="${ch}">${ch}</button>`).join('');
  X.$('#vmarks').innerHTML = chs.map(ch => `<span style="left:${starts[S.findIndex(s => s.ch === ch)] / TOTAL * 100}%"></span>`).join('');
  let T = 0, playing = false, narr = true, last = 0, cur = -1, raf = 0, rec = null, audio = null;
  const fmtT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function frame() {
    const i = Math.max(0, starts.findLastIndex(s => s <= T)), s = S[Math.min(i, S.length - 1)], lt = T - starts[i];
    c.save(); s.draw(lt); c.restore(); if (i > 0 && lt < .55) { c.save(); wipe(lt / .55); c.restore(); }
    if (i !== cur) { cur = i; if (playing && narr && !rec) { X.stopSpeech(); if (s.speak) X.say(s.speak, { rate: .92 }); } }
    X.$('#vfill').style.width = (T / TOTAL * 100) + '%'; X.$('#vtime').textContent = `${fmtT(T)} / ${fmtT(TOTAL)}`;
    X.$$('.vchip').forEach(b => b.classList.toggle('on', b.dataset.ch === s.ch));
  }
  function loop(now) { if (!playing) return; const dt = Math.min(.1, (now - last) / 1000); last = now; T += dt; if (T >= TOTAL) { T = TOTAL - .001; frame(); setPlay(false); if (rec) rec.stop(); return; } frame(); raf = requestAnimationFrame(loop); }
  function setPlay(p) { playing = p; X.$('#vpl').innerHTML = ic(p ? 'pause' : 'play'); X.$('#vbig').classList.toggle('hidden', p); if (p) { if (T >= TOTAL - .01) T = 0; cur = -1; last = performance.now(); music(true); raf = requestAnimationFrame(loop); } else { cancelAnimationFrame(raf); X.stopSpeech(); music(false); } }
  const seek = s => { T = Math.max(0, Math.min(TOTAL - .01, s)); cur = -1; X.stopSpeech(); if (!playing) frame(); };
  // soft background music (Web Audio), also routed into recordings
  function music(on) {
    try {
      if (!audio) { const ac = new (window.AudioContext || window.webkitAudioContext)(); const out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); const dest = ac.createMediaStreamDestination(); out.connect(dest); audio = { ac, out, dest, timer: 0, step: 0 }; }
      const { ac, out } = audio; if (ac.state === 'suspended') ac.resume();
      out.gain.cancelScheduledValues(ac.currentTime); out.gain.linearRampToValueAtTime(on ? (narr && !rec ? .05 : .11) : 0, ac.currentTime + .4);
      clearInterval(audio.timer); if (!on) return;
      const prog = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 52, 55, 60], [55, 59, 62, 67]];
      const note = (midi, t0, len, vol) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .02); g.gain.exponentialRampToValueAtTime(.001, t0 + len); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + len + .05); };
      const tick = () => { const ch = prog[Math.floor(audio.step / 8) % 4], t0 = ac.currentTime + .05; note(ch[audio.step % 4] + 12, t0, .5, .25); if (audio.step % 8 === 0) { note(ch[0] - 12, t0, 2.2, .35); note(ch[2], t0, 2, .12); } audio.step++; };
      tick(); audio.timer = setInterval(tick, 280);
    } catch (er) { }
  }
  X.$('#vpl').onclick = X.$('#vbig').onclick = () => setPlay(!playing);
  cv.onclick = () => setPlay(!playing);
  X.$('#vbar').onclick = ev => { const b = ev.currentTarget.getBoundingClientRect(); seek((ev.clientX - b.left) / b.width * TOTAL); };
  X.$$('.vchip').forEach(b => b.onclick = () => seek(starts[S.findIndex(s => s.ch === b.dataset.ch)] + .01));
  X.$('#vnar').onclick = ev => { narr = !narr; ev.currentTarget.classList.toggle('off', !narr); if (!narr) X.stopSpeech(); else cur = -1; X.toast(narr ? 'Narration on' : 'Narration off'); };
  X.$('#vfs').onclick = () => { const el = X.$('#vp'); (document.fullscreenElement ? document.exitFullscreen() : (el.requestFullscreen || el.webkitRequestFullscreen).call(el))?.catch?.(() => X.toast('Full screen is not allowed here')); };
  X.$('#vrec').onclick = ev => {
    if (!window.MediaRecorder || !cv.captureStream) return X.toast('Your browser cannot record video. Try Chrome or Edge.');
    const btn = ev.currentTarget; if (rec) return;
    const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
    const type = types.find(t => MediaRecorder.isTypeSupported(t)) || '';
    music(false); music(true); music(false);
    const stream = cv.captureStream(30); if (audio) audio.dest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr));
    const chunks = []; rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 3e6 } : undefined);
    rec.ondataavailable = d => d.data.size && chunks.push(d.data);
    rec.onstop = async () => { const ext = (rec.mimeType || type).includes('mp4') ? 'mp4' : 'webm'; const blob = new Blob(chunks, { type: rec.mimeType || type || 'video/webm' }); rec = null; clearInterval(pt); btn.disabled = false; btn.innerHTML = `${ic('download')}Download video`; X.$('#vp').classList.remove('rec'); await saveBlob(blob, `Action10_${m.n === 0 ? 'Starter' : 'Module' + m.n}_VideoLesson.${ext}`); };
    btn.disabled = true; X.$('#vp').classList.add('rec'); X.stopSpeech();
    const pt = setInterval(() => btn.innerHTML = `<span class="spin"></span>Recording ${Math.round(T / TOTAL * 100)}%`, 500);
    T = 0; cur = -1; rec.start(500); setPlay(true);
    X.toast(`Recording the video — it takes ${fmtT(TOTAL)}. Keep this tab open.`);
  };
  X.cleanup.push(() => { cancelAnimationFrame(raf); playing = false; try { rec && rec.state !== 'inactive' && rec.stop(); } catch (er) { } if (audio) { clearInterval(audio.timer); audio.ac.close().catch(() => { }); } });
  // load assets, then show the first frame
  (async () => {
    c.fillStyle = '#10264A'; c.fillRect(0, 0, W, H);
    try { await Promise.all([document.fonts.load(`700 60px "Playfair Display"`), document.fonts.load(`italic 500 30px "Playfair Display"`), document.fonts.load(`700 30px Inter`)]); } catch (er) { }
    A.mod = await img(X.modImg(m.n) || 'assets/hero-background.webp');
    for (const v of V) A['wi_' + v[0]] = await icon(WORD_ICON[v[0]] || 'book', '#ffffff');
    [A.pv, A.pg, A.pq] = await Promise.all(['assets/page-vocabulary.webp', 'assets/page-grammar.webp', 'assets/page-games.webp'].map(img));
    if (A.mod) { const bc = document.createElement('canvas'); bc.width = 640; bc.height = 360; const bx = bc.getContext('2d'); bx.filter = 'blur(14px) saturate(1.3)'; const r0 = Math.max(640 / A.mod.width, 360 / A.mod.height); bx.drawImage(A.mod, (640 - A.mod.width * r0) / 2 - 20, (360 - A.mod.height * r0) / 2 - 20, A.mod.width * r0 + 40, A.mod.height * r0 + 40); A.blur = bc; }
    for (const n of ['book', 'pen', 'target']) A['t_' + n] = await icon(n, '#D4AF37');
    frame();
  })();
}
