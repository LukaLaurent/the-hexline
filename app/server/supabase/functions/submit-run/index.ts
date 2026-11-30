const SITE = 'https://lukalaurent.github.io/the-hexline/src/';
const URL_ = Deno.env.get('SUPABASE_URL')!;
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const db = (path: string, init: RequestInit = {}) => fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...(init.headers || {}) } });

let loaded: Promise<any> | null = null, loadedAt = 0;
async function engine(force = false) {
  if (!loaded || force) {
    loaded = (async () => {
      const g = globalThis as any;
      g.HX = {};
      for (const f of ['data.js', 'engine.js', 'ranked.js']) {
        const r = await fetch(SITE + f + '?t=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) throw new Error('load ' + f);
        (0, eval)(await r.text());
      }
      loadedAt = Date.now();
      return g.HX;
    })();
    loaded.catch(() => { loaded = null; });
  }
  return loaded;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
  const auth = req.headers.get('Authorization') || '';
  const who = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: KEY, Authorization: auth } });
  if (!who.ok) return json({ ok: false, error: 'auth' }, 401);
  const user = await who.json();
  let body: any;
  try { body = await req.json(); } catch { return json({ ok: false, error: 'body' }, 400); }
  let HX: any;
  try {
    HX = await engine();
    if (body.version !== HX.VERSION && Date.now() - loadedAt > 60000) HX = await engine(true);
  } catch { return json({ ok: false, error: 'engine' }, 503); }
  if (body.version !== HX.VERSION) return json({ ok: false, error: 'version', server: HX.VERSION }, 409);
  const ev = HX.Ranked.board(body.board);
  if (!ev || !ev.open) return json({ ok: false, error: 'board' }, 400);
  const res = HX.Ranked.replay(body.board, body.log, !!body.auto, typeof body.end === 'number' ? body.end : undefined);
  if (!res) return json({ ok: false, error: 'log' }, 400);
  const prevR = await db(`scores?user_id=eq.${user.id}&board=eq.${encodeURIComponent(body.board)}&select=score`);
  const prev = prevR.ok ? (await prevR.json())[0] : null;
  if (!prev || res.score > prev.score) {
    const up = await db('scores?on_conflict=user_id,board', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: user.id, board: body.board, ...res, version: HX.VERSION, created_at: new Date().toISOString() }) });
    if (!up.ok) return json({ ok: false, error: 'store' }, 500);
  }
  const best = Math.max(prev ? prev.score : 0, res.score);
  const c = await db(`scores?board=eq.${encodeURIComponent(body.board)}&score=gt.${best}&select=user_id`, { method: 'HEAD', headers: { Prefer: 'count=exact' } });
  const rank = (+(c.headers.get('content-range') || '*/0').split('/')[1] || 0) + 1;
  return json({ ok: true, ...res, best, rank, server: HX.VERSION });
});
