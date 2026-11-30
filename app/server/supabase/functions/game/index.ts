const SITE = 'https://hexline.novafox.fr/src/';
const FILES = ['data.js', 'engine.js', 'meta.js', 'ranked.js', 'player.js', 'server.js'];
const URL_ = Deno.env.get('SUPABASE_URL')!;
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const db = (path: string, init: RequestInit = {}) => fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...(init.headers || {}) } });

let loaded: Promise<any> | null = null, loadedAt = 0;
function engine(force = false) {
  if (!loaded || force) {
    loaded = (async () => {
      const g = globalThis as any;
      g.HX = {};
      for (const f of FILES) {
        const r = await fetch(SITE + f + '?t=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) throw new Error('load ' + f);
        (0, eval)(await r.text());
      }
      g.HX.Meta.save = () => {};
      loadedAt = Date.now();
      return g.HX;
    })();
    loaded.catch(() => { loaded = null; });
  }
  return loaded;
}

const io = {
  async loadSave(uid: string) { const r = await db(`saves?user_id=eq.${uid}&select=data,rev`); const rows = r.ok ? await r.json() : []; return rows[0] || null; },
  async saveSave(uid: string, data: unknown, rev: number | null) {
    if (rev === null) { const r = await db('saves', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ user_id: uid, data, rev: 1 }) }); return r.ok; }
    const r = await db(`saves?user_id=eq.${uid}&rev=eq.${rev}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ data, rev: rev + 1, updated_at: new Date().toISOString() }) });
    return r.ok && (await r.json()).length === 1;
  },
  async getProfile(uid: string) { const r = await db(`profiles?id=eq.${uid}&select=name,title,frame`); const rows = r.ok ? await r.json() : []; return rows[0] || null; },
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
    if (!prev || res.score > prev.score) await db('scores?on_conflict=user_id,board', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: uid, board, score: res.score, wave: res.wave, lives: res.lives, kills: res.kills, version: (globalThis as any).HX.VERSION, created_at: new Date().toISOString() }) });
    return Math.max(prev ? prev.score : 0, res.score);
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
  try {
    const out = await HX.Server.route(user.id, String(body.action || ''), body, io);
    return json(out, out && out.status ? out.status : 200);
  } catch (e) {
    return json({ error: 'server', detail: String(e && (e as Error).message || e).slice(0, 200) }, 500);
  }
});
