/* Supabase adapter — gives the GitHub version a shared database.
   It mimics the small part of the artifact `db` API that app.js uses:
   DB.doc(path).get() / .set(obj) / .onSnapshot(fn), DB.collection('students').get() / .onSnapshot(fn),
   plus DB.checkTeacher(hash) and DB.setAuth(hash) for teacher-only writes (done through a secure RPC). */
export function createSupabaseDB(url, key) {
  url = url.replace(/\/+$/, '');
  const H = { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };
  let auth = sessionStorage.getItem('a10d_tph') || '';
  const rest = async (path, opt = {}) => { const r = await fetch(url + '/rest/v1/' + path, { ...opt, headers: { ...H, ...(opt.headers || {}) } }); if (!r.ok) throw new Error('supabase ' + r.status); const t = await r.text(); return t ? JSON.parse(t) : null; };
  const rpc = (fn, args) => rest('rpc/' + fn, { method: 'POST', body: JSON.stringify(args) });
  const snap = v => ({ exists: v !== null && v !== undefined, data: () => v });
  const poll = (fn, load, ms = 12000) => { let live = true; const tick = async () => { if (!live) return; try { fn(await load()); } catch (e) { } setTimeout(tick, ms); }; tick(); return () => { live = false; }; };
  function doc(path) {
    const [col, id] = path.split('/');
    if (col === 'students') {
      const get = async () => { const r = await rest(`students?id=eq.${encodeURIComponent(id)}&select=data`); return snap(r && r[0] ? r[0].data : null); };
      return { get, set: async v => rest('students', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ id, data: v, updated_at: new Date().toISOString() }) }), onSnapshot: (fn, err) => poll(fn, get) };
    }
    if (col === 'config') {
      const get = async () => { if (id === 'teacher') return snap(null); const r = await rest(`config?key=eq.${encodeURIComponent(id)}&select=value`); return snap(r && r[0] ? r[0].value : null); };
      const set = async v => { const ok = await rpc('set_config', { p_key: id, p_value: v, p_auth: auth }); if (!ok) throw new Error('not allowed'); if (id === 'teacher' && v.h) { auth = v.h; sessionStorage.setItem('a10d_tph', auth); } };
      return { get, set, onSnapshot: (fn, err) => poll(fn, get, 15000) };
    }
    throw new Error('unknown path ' + path);
  }
  function collection(name) {
    const get = async () => { const r = await rest(`${name}?select=data&order=updated_at.desc&limit=2000`); return { docs: (r || []).map(x => ({ data: () => x.data })) }; };
    return { get, onSnapshot: (fn, err) => poll(fn, get, 15000) };
  }
  return {
    kind: 'supabase', doc, collection,
    async checkTeacher(h) { try { const ok = await rpc('teacher_ok', { p_auth: h }); if (ok) { auth = h; sessionStorage.setItem('a10d_tph', h); } return !!ok; } catch (e) { return null; } },
    async ping() { await rest('config?select=key&limit=1'); return true; }
  };
}
