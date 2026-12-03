const SITE = 'https://hexline.novafox.fr/src/';
const FILES = ['data.js', 'engine.js', 'meta.js', 'ranked.js', 'player.js', 'server.js'];
const URL_ = Deno.env.get('SUPABASE_URL')!;
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const db = (path: string, init: RequestInit = {}) => fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...(init.headers || {}) } });

const TAGS = 'https://raw.githubusercontent.com/LukaLaurent/the-hexline/v';
async function build(base: string, bust: boolean) {
  const scope: any = { HX: {} };
  for (const f of FILES) {
    const r = await fetch(base + f + (bust ? '?t=' + Date.now() : ''), { cache: 'no-store' });
    if (!r.ok) throw new Error('load ' + f);
    new Function('globalThis', await r.text())(scope);
  }
  scope.HX.Meta.save = () => {};
  return scope.HX;
}
let loaded: Promise<any> | null = null, loadedAt = 0;
function engine(force = false) {
  if (!loaded || force) {
    loaded = build(SITE, true).then(h => { loadedAt = Date.now(); return h; });
    loaded.catch(() => { loaded = null; });
  }
  return loaded;
}
const old = new Map<string, Promise<any>>();
const touched = new Map<string, number>();
function oldEngine(v: string) {
  if (!/^[0-9a-z.]{1,20}$/.test(v)) return Promise.reject(new Error('ver'));
  if (!old.has(v)) {
    if (old.size >= 3) old.delete(old.keys().next().value!);
    const p = build(TAGS + v + '/app/src/', false);
    p.catch(() => old.delete(v));
    old.set(v, p);
  }
  return old.get(v)!;
}

const io = {
  async loadSave(uid: string) { const r = await db(`saves?user_id=eq.${uid}&select=data,rev`); const rows = r.ok ? await r.json() : []; return rows[0] || null; },
  async saveSave(uid: string, data: unknown, rev: number | null) {
    if (rev === null) { const r = await db('saves', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ user_id: uid, data, rev: 1 }) }); return r.ok; }
    const r = await db(`saves?user_id=eq.${uid}&rev=eq.${rev}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ data, rev: rev + 1, updated_at: new Date().toISOString() }) });
    return r.ok && (await r.json()).length === 1;
  },
  async getProfile(uid: string) { const r = await db(`profiles?id=eq.${uid}&select=name,title,frame,muted_until`); const rows = r.ok ? await r.json() : []; return rows[0] || null; },
  async setProfile(uid: string, p: any) {
    const r = await db('profiles?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ id: uid, name: p.name, title: p.title || 'rookie', frame: p.frame || 'basic' }) });
    if (r.ok) return 'ok';
    const t = await r.text();
    return t.includes('23505') ? 'taken' : 'name';
  },
  async openRuns(uid: string) { const r = await db(`runs?user_id=eq.${uid}&done=eq.false&select=*`); return r.ok ? await r.json() : []; },
  async getRun(uid: string, id: string) { if (!/^[0-9a-f-]{36}$/.test(String(id))) return null; const r = await db(`runs?id=eq.${id}&user_id=eq.${uid}&select=*`); const rows = r.ok ? await r.json() : []; return rows[0] || null; },
  async putRun(uid: string, run: any) {
    const row = { kind: run.kind, level: run.level, board: run.board, seed: run.seed, opts: run.opts, state: run.state, step: run.step, done: run.done, result: run.result || null, updated_at: new Date().toISOString() };
    if (run.id) { await db(`runs?id=eq.${run.id}&user_id=eq.${uid}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(row) }); return run.id; }
    const r = await db('runs', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ ...row, user_id: uid }) });
    return (await r.json())[0].id;
  },
  async putScore(uid: string, board: string, res: any) {
    const p = await db(`scores?user_id=eq.${uid}&board=eq.${encodeURIComponent(board)}&select=score`);
    const prev = p.ok ? (await p.json())[0] : null;
    if (!prev || res.score > prev.score) await db('scores?on_conflict=user_id,board', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: uid, board, score: res.score, wave: res.wave, lives: res.lives, kills: res.kills, version: res.ver || null, created_at: new Date().toISOString() }) });
    return Math.max(prev ? prev.score : 0, res.score);
  },
  async addReport(uid: string, r: any) { await db('reports', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ user_id: uid, kind: r.kind, text: r.text, version: r.version, info: r.info }) }); },
  async lastReport(uid: string) { const r = await db(`reports?user_id=eq.${uid}&select=created_at&order=created_at.desc&limit=1`); const rows = r.ok ? await r.json() : []; return rows[0] ? rows[0].created_at : null; },
  async addMessages(list: any[]) { if (list.length) await db('messages', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(list.map(m => ({ user_id: m.uid, text: m.text || '', gift: m.gift || null, meta: m.meta || null }))) }); },
  async getMessages(uid: string) { const r = await db(`messages?user_id=eq.${uid}&select=id,text,gift,meta,read,created_at&order=id.desc&limit=30`); return r.ok ? await r.json() : []; },
  async touch(uid: string) { const t = touched.get(uid) || 0; if (Date.now() - t < 60000) return; touched.set(uid, Date.now()); if (touched.size > 5000) touched.clear(); await db(`profiles?id=eq.${uid}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ seen_at: new Date().toISOString() }) }); },
  async online() { const since = new Date(Date.now() - 10 * 60000).toISOString(); const r = await db(`profiles?seen_at=gt.${since}&select=id,name,title,seen_at&order=seen_at.desc&limit=300`); return r.ok ? await r.json() : []; },
  async chatList(lim: number) { const r = await db(`chat?select=id,user_id,name,title,frame,text,meta,created_at&order=id.desc&limit=${lim | 0}`); return r.ok ? (await r.json()).reverse() : []; },
  async addChat(row: any) { await db('chat', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(row) }); },
  async lastChat(uid: string) { const r = await db(`chat?user_id=eq.${uid}&meta=is.null&select=created_at&order=id.desc&limit=1`); const rows = r.ok ? await r.json() : []; return rows[0] ? rows[0].created_at : null; },
  async delChat(id: number) { if (Number.isFinite(id)) await db(`chat?id=eq.${id}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } }); },
  async newDuel(row: any) { const r = await db('duels', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(row) }); return (await r.json())[0]; },
  async getDuel(id: string) { if (!/^[0-9a-f-]{36}$/.test(String(id))) return null; const r = await db(`duels?id=eq.${id}&select=*`); const rows = r.ok ? await r.json() : []; return rows[0] || null; },
  async duelsFor(uid: string) { const r = await db(`duels?or=(from_id.eq.${uid},to_id.eq.${uid})&select=*&order=created_at.desc&limit=30`); return r.ok ? await r.json() : []; },
  async patchDuel(id: string, p: any, cond: string | null) { const r = await db(`duels?id=eq.${id}${cond ? '&status=eq.' + cond : ''}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(p) }); return r.ok && (await r.json()).length === 1; },
  async setMute(uid: string, until: string | null) { await db(`profiles?id=eq.${uid}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ muted_until: until }) }); },
  async getScore(uid: string, board: string) { const r = await db(`scores?user_id=eq.${uid}&board=eq.${encodeURIComponent(board)}&select=score`); const rows = r.ok ? await r.json() : []; return rows[0] ? rows[0].score : null; },
  async findProfile(name: string) { if (!/^[A-Za-z0-9 _-]{3,16}$/.test(name)) return null; const r = await db(`profiles?name=ilike.${encodeURIComponent(name.replace(/_/g, '\\_'))}&select=id,name&limit=5`); const rows = r.ok ? await r.json() : []; return rows.find((x: any) => x.name.toLowerCase() === name.toLowerCase()) || null; },
  async markRead(uid: string) { await db(`messages?user_id=eq.${uid}&read=eq.false`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ read: true }) }); },
  async listPlayers() {
    const r = await db('saves?select=user_id,data,updated_at&order=updated_at.desc&limit=500');
    const rows = r.ok ? await r.json() : [];
    const p = await db('profiles?select=id,name&limit=1000');
    const names = p.ok ? await p.json() : [];
    return rows.map((x: any) => ({ id: x.user_id, name: (names.find((n: any) => n.id === x.user_id) || {}).name, data: x.data, updated: x.updated_at }));
  },
  async levelScores() {
    const r = await db('scores?board=like.l:*&select=user_id,board,score&limit=50000');
    const rows = r.ok ? await r.json() : [];
    return rows.map((x: any) => ({ uid: x.user_id, board: x.board, score: x.score }));
  },
  async setGlobal(list: any[], board = 'g:all') {
    if (!list.length) return;
    await db('scores?on_conflict=user_id,board', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(list.map(x => ({ user_id: x.uid, board, score: x.score | 0, wave: x.score | 0, lives: 0, kills: 0, version: 'global' }))) });
    await db(`scores?board=eq.${encodeURIComponent(board)}&score=lte.0`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
  },
  async top(board: string, lim: number) {
    const r = await db(`scores?board=eq.${encodeURIComponent(board)}&select=user_id,score,wave&order=score.desc,created_at.asc&limit=${lim | 0}`);
    return r.ok ? await r.json() : [];
  },
  async claimPayout(id: string) {
    const r = await db('payouts', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ id }) });
    return r.ok;
  },
  async deleteUser(id: string) {
    if (!/^[0-9a-f-]{36}$/.test(String(id))) return;
    for (const [t, f] of [['runs', 'user_id'], ['scores', 'user_id'], ['messages', 'user_id'], ['chat', 'user_id'], ['reports', 'user_id'], ['saves', 'user_id'], ['profiles', 'id']]) await db(`${t}?${f}=eq.${id}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
    await db(`duels?or=(from_id.eq.${id},to_id.eq.${id})`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
    await fetch(`${URL_}/auth/v1/admin/users/${id}`, { method: 'DELETE', headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
  },
  async sumLevels(uid: string) {
    const r = await db(`scores?user_id=eq.${uid}&board=like.l:*&select=wave`);
    const rows = r.ok ? await r.json() : [];
    return rows.reduce((a: number, x: any) => a + (x.wave || 0), 0);
  },
  async rank(board: string, score: number) {
    const c = await db(`scores?board=eq.${encodeURIComponent(board)}&score=gt.${score}&select=user_id`, { method: 'HEAD', headers: { Prefer: 'count=exact' } });
    return (+(c.headers.get('content-range') || '*/0').split('/')[1] || 0) + 1;
  }
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const who = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: KEY, Authorization: req.headers.get('Authorization') || '' } });
  if (!who.ok) return json({ error: 'auth' }, 401);
  const user = await who.json();
  let body: any;
  try { body = await req.json(); } catch { return json({ error: 'body' }, 400); }
  let HX: any;
  try {
    HX = await engine();
    if (body.version !== HX.VERSION && Date.now() - loadedAt > 30000) HX = await engine(true);
  } catch { return json({ error: 'engine' }, 503); }
  if (body.version !== HX.VERSION) {
    if (!['step', 'gem'].includes(body.action)) return json({ error: 'version' }, 409);
    try { HX = await oldEngine(String(body.version)); } catch { return json({ error: 'version' }, 409); }
  }
  try {
    const out = await HX.Server.route(user.id, String(body.action || ''), body, io);
    return json(out, out && out.status ? out.status : 200);
  } catch (e) {
    return json({ error: 'server', detail: String(e && (e as Error).message || e).slice(0, 200) }, 500);
  }
});
