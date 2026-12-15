// JDAC Parent Team chat on the server (2 Dec 2026).
// Until now the panel's chat (groups + messages) lived only in each browser. Now:
//  • every new / changed message and group is sent here and handed back to every member's panel
//  • each new message rings the members' phones ("Name · Group" + text) on the Chat messages channel
// Panel keys (e.g. "neetu") are bound to an employee the first time that employee's panel syncs.
import { pushToEmployees } from './push.js'

const T = [
  `CREATE TABLE IF NOT EXISTS pchat_groups (id TEXT PRIMARY KEY, data TEXT NOT NULL, srv TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS pchat_msgs (id TEXT PRIMARY KEY, g TEXT NOT NULL, data TEXT NOT NULL, srv TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS pchat_msgs_srv ON pchat_msgs (srv)`,
  `CREATE INDEX IF NOT EXISTS pchat_groups_srv ON pchat_groups (srv)`,
  `CREATE TABLE IF NOT EXISTS pchat_keys (emp_id INTEGER PRIMARY KEY, k TEXT NOT NULL)`,
]
let ready = false
async function tables(env) { if (ready) return; for (const q of T) await env.DB.prepare(q).run(); ready = true }

export function registerPChat(on, X) {
  const { json, body, bad, HttpError, ADMIN_ROLES, verifyToken } = X
  async function who(env, req) {
    const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')
    const p = await verifyToken(tok, env.TOKEN_SECRET)
    if (!p || p.pu) throw new HttpError(401, 'Login again')
    const me = await env.DB.prepare('SELECT * FROM employees WHERE id = ?').bind(p.sub).first()
    if (!me || !me.active || me.token_version !== p.tv) throw new HttpError(401, 'Login again')
    await tables(env)
    const kr = await env.DB.prepare('SELECT k FROM pchat_keys WHERE emp_id = ?').bind(me.id).first()
    return { me, admin: ADMIN_ROLES.includes(me.role), key: kr ? kr.k : null }
  }
  const now = () => new Date().toISOString()
  const canSee = (w, g) => w.admin || g.id === 'ann' || g.all || (Array.isArray(g.m) && w.key && g.m.includes(w.key)) || (Array.isArray(g.who) && w.key && g.who.includes(w.key))

  // my panel key (first claim wins; admins may re-bind)
  on('POST', '/api/pchat/me', async (env, req) => {
    const w = await who(env, req); const b = await body(req); const k = String(b.key || '').trim().slice(0, 40)
    if (!/^[a-z0-9_]+$/i.test(k)) throw bad('key?')
    const other = await env.DB.prepare('SELECT emp_id FROM pchat_keys WHERE k = ? AND emp_id != ?').bind(k, w.me.id).first()
    if (other && !w.admin) throw new HttpError(409, 'This chat name belongs to someone else')
    if (!w.key || w.admin) await env.DB.prepare('INSERT INTO pchat_keys (emp_id, k) VALUES (?, ?) ON CONFLICT(emp_id) DO UPDATE SET k = excluded.k').bind(w.me.id, k).run()
    return json({ ok: true, key: w.key || k })
  })

  // everything new since `since` (ISO) for the groups I can see
  on('GET', '/api/pchat', async (env, req, url) => {
    const w = await who(env, req); const since = String(url.searchParams.get('since') || '')
    // 15 Dec (D1 read limit): with "since", read only what changed — not every group on every 5-second check
    const { results: M } = since
      ? await env.DB.prepare('SELECT data, srv, g FROM pchat_msgs WHERE srv > ? ORDER BY srv LIMIT 800').bind(since).all()
      : await env.DB.prepare('SELECT data, srv, g FROM pchat_msgs ORDER BY srv DESC LIMIT 1500').all()
    let G
    if (since) {
      const gids = [...new Set(M.map((r) => r.g).filter(Boolean))]
      const { results: G1 } = await env.DB.prepare('SELECT data FROM pchat_groups WHERE srv > ?').bind(since).all()
      const have = new Set(G1.map((r) => { try { return JSON.parse(r.data).id } catch { return '' } }))
      const need = gids.filter((x) => !have.has(x))
      const G2 = need.length ? (await env.DB.prepare(`SELECT data FROM pchat_groups WHERE id IN (${need.map(() => '?').join(',')})`).bind(...need).all()).results : []
      G = [...G1, ...G2]
    } else G = (await env.DB.prepare('SELECT data FROM pchat_groups').all()).results
    const groups = G.map((r) => JSON.parse(r.data)).filter((g) => canSee(w, g))
    const ids = new Set(groups.map((g) => g.id))
    const msgs = M.map((r) => ({ ...JSON.parse(r.data), _srv: r.srv })).filter((m) => ids.has(m.g))
    return json({ now: now(), key: w.key, groups: since ? groups.filter((g) => (g._srv || '') > since) : groups, msgs })
  })

  // upsert groups / messages; new messages ring the other members' phones
  on('POST', '/api/pchat/push', async (env, req) => {
    const w = await who(env, req); const b = await body(req)
    const G = Array.isArray(b.groups) ? b.groups.slice(0, 60) : [], M = Array.isArray(b.msgs) ? b.msgs.slice(0, 100) : []
    const t = now(), alerts = []
    const { results: GR } = await env.DB.prepare('SELECT id, data FROM pchat_groups').all()
    const gmap = Object.fromEntries(GR.map((r) => [r.id, JSON.parse(r.data)]))
    for (const g of G) {
      if (!g || !g.id) continue; const id = String(g.id).slice(0, 60), cur = gmap[id]
      if (cur && !w.admin && !canSee(w, cur)) continue // not mine to change
      if (!cur && !w.admin && !(Array.isArray(g.m) && g.m.includes(w.key))) continue
      const s = JSON.stringify({ ...g, id, _srv: t }); if (s.length > 60000) continue
      await env.DB.prepare('INSERT INTO pchat_groups (id, data, srv) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, srv = excluded.srv').bind(id, s, t).run()
      gmap[id] = JSON.parse(s)
    }
    for (const m of M) {
      if (!m || !m.id || !m.g) continue; const id = String(m.id).slice(0, 60), g = gmap[String(m.g)]
      if (g && !canSee(w, g)) continue
      const d = { ...m, id }; delete d._srv
      if (d.src && String(d.src).length > 400000) { d.src = undefined; d.big = 1 } // very large image: name only
      const s = JSON.stringify(d); if (s.length > 450000) continue
      const ex = await env.DB.prepare('SELECT 1 AS x FROM pchat_msgs WHERE id = ?').bind(id).first()
      await env.DB.prepare('INSERT INTO pchat_msgs (id, g, data, srv) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, srv = excluded.srv').bind(id, String(m.g), s, t).run()
      if (!ex && !m.sys && d.kind !== 'del') alerts.push({ m: d, g, to: Array.isArray(m.to) ? m.to : [] })
    }
    // phone alerts (sender excluded). Members come from the group (keys → employees) plus ids the panel sent.
    if (alerts.length) {
      const { results: K } = await env.DB.prepare('SELECT emp_id, k FROM pchat_keys').all(); const byK = {}; K.forEach((r) => { byK[r.k] = r.emp_id })
      const { results: act } = await env.DB.prepare('SELECT id FROM employees WHERE active = 1').all(); const A = new Set(act.map((r) => r.id))
      for (const a of alerts.slice(0, 10)) {
        const g = a.g || {}, mem = new Set([...(g.m || []), ...(g.who || [])].map((k) => byK[k]).filter(Boolean))
        if (g.id === 'ann' || g.all) act.forEach((r) => mem.add(r.id))
        a.to.forEach((x) => { if (A.has(Number(x))) mem.add(Number(x)) })
        mem.delete(w.me.id)
        const txt = a.m.kind === 'voice' ? '🎤 Voice message' : a.m.kind === 'img' ? '📷 Photo' : a.m.kind === 'file' ? '📎 ' + (a.m.name || 'File') : a.m.kind === 'poll' ? '📊 Poll: ' + (a.m.q || '') : String(a.m.t || '')
        const gn = g.n || 'Chat', dm = /^dm|^d_/i.test(String(g.id || '')) || g.dm
        await pushToEmployees(env, [...mem], { title: dm ? w.me.name : `${w.me.name} · ${gn}`, body: txt.slice(0, 200), data: { tab: 'chat', group: String(g.id || '') }, channel: 'chat_msgs', tag: 'pchat-' + (g.id || '') })
      }
    }
    return json({ ok: true, now: t })
  })
}
