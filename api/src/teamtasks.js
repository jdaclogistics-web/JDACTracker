// ONE task system: JDAC Parent (web) and the phone app read and write the same tasks
// (legacy_records tbl 'tasks' + 'task_checklist' + 'projects' + 'project_members').
// Extra JDAC Parent fields ride along in data.jp; data.cid keeps the web id stable.
// The IT partner (Zenmeg) only sees and changes tasks of the XENMAG project.
const V1 = `CREATE TABLE IF NOT EXISTS team_tasks (id TEXT PRIMARY KEY, proj TEXT, data TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL, updated_by TEXT)`
const isXen = (p) => /xenmag|zenmeg/i.test(String(p && p.name || ''))
const DONE = /done|closed|complete/i
import { pushNewTask, pushToEmployees } from './push.js'

// 7 Dec 2026 (Darshan): projects are real cross-team missions only — no per-team "General", and these were removed
export const PJ_GONE = ['pj_vid10', 'pj_bahiram', 'pj_gb50']
export const pjDropped = (x) => !!x.gen || /^gen_/.test(String(x.id || '')) || PJ_GONE.includes(x.id) || /^(christmas campaign|goa reconciliation)$/i.test(String(x.n || '').trim())
let tvReady = false
async function tasksVer(env) {
  try {
    if (!tvReady) {
      await env.DB.prepare('CREATE TABLE IF NOT EXISTS app_conf (k TEXT PRIMARY KEY, v TEXT NOT NULL)').run()
      for (const ev of ['INSERT', 'UPDATE', 'DELETE']) {
        const R = ev === 'DELETE' ? 'OLD' : 'NEW'
        await env.DB.prepare(`CREATE TRIGGER IF NOT EXISTS tv_${ev.toLowerCase()} AFTER ${ev} ON legacy_records WHEN ${R}.tbl IN ('tasks','task_checklist','projects','project_members') BEGIN INSERT INTO app_conf (k, v) VALUES ('tv', CAST(abs(random()) AS TEXT)) ON CONFLICT(k) DO UPDATE SET v = excluded.v; END`).run()
      }
      await env.DB.prepare("INSERT OR IGNORE INTO app_conf (k, v) VALUES ('tv', CAST(abs(random()) AS TEXT))").run()
      tvReady = true
    }
    const r = await env.DB.prepare("SELECT v FROM app_conf WHERE k = 'tv'").first()
    return r ? String(r.v) : null
  } catch { return null }
}
const TT_CACHE = {}
export const isDirPj = (p) => /^directors?(\s*team)?$/i.test(String(p && (p.name || p.n) || '').trim())
// Darshan (boss role or his name) and every member of the Directors Team
export const isDirector = (w, members, dirIds) => !!w && !w.partner && !!w.me && (w.me.role === 'boss' || /^\W*darshan/i.test(String(w.me.name || '')) ||
  (members || []).some((m) => dirIds.has(String(m.projectId)) && Number(m.emp_id) === Number(w.me.id)))
// 26 Dec (Darshan): a task given to people rings each of their phones, and the giver gets a "sent to …" confirmation
// saying who has the app with alerts on (📱) and who does not (only sees it when they open the app).
async function notifyTasks(env, alerts, w, myId) {
  const ids = [...new Set(alerts.flatMap((a) => a.to))]; if (!ids.length) return []
  const ph = ids.map(() => '?').join(',')
  const { results: E } = await env.DB.prepare(`SELECT id, name FROM employees WHERE id IN (${ph})`).bind(...ids).all()
  let withApp = new Set(); try { withApp = new Set((await env.DB.prepare(`SELECT DISTINCT emp_id FROM push_tokens WHERE emp_id IN (${ph})`).bind(...ids).all()).results.map((x) => x.emp_id)) } catch { /* */ }
  const nm = (id) => { const e = E.find((x) => x.id === id); return e ? String(e.name).trim().split(/\s+/)[0] : 'someone' }
  const by = w.me && /^\W*darshan/i.test(String(w.me.name || '')) ? 'Darshan sir' : (w.name || 'JDAC')
  const out = []
  for (const a of alerts) {
    const t = a.t, due = t.due ? ` · due ${String(t.due).slice(8, 10)}/${String(t.due).slice(5, 7)}` : '', pri = /urgent|high/i.test(String(t.priority || '')) ? '🔴 ' : ''
    await pushToEmployees(env, a.to, { title: `${pri}📌 ${a.isNew ? 'New task' : 'Task added for you'} from ${by}`, body: `${t.title || 'Task'}${due}`, data: { tab: 'tasks', taskId: String(t.cid || t.id || '') }, tag: 'task-' + String(t.cid || t.id || '') })
    const list = a.to.map((id) => ({ id, name: nm(id), app: withApp.has(id) }))
    out.push({ cid: String(t.cid || ''), title: String(t.title || '').slice(0, 80), to: list })
    if (myId) await pushToEmployees(env, [myId], { title: `✅ Sent: ${String(t.title || 'Task').slice(0, 70)}`, body: list.map((x) => `${x.name} ${x.app ? '📱 notified' : '— no app alerts'}`).join(' · '), data: { tab: 'tasks', taskId: String(t.cid || t.id || ''), noInbox: true }, tag: 'sent-' + String(t.cid || t.id || '') })
  }
  return out
}

export function registerTeamTasks(on, X) {
  const { json, body, bad, HttpError, ADMIN_ROLES, verifyToken, nowIso, legacyPut, dropCache, audit } = X
  async function who(env, req) {
    const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')
    const p = await verifyToken(tok, env.TOKEN_SECRET)
    if (!p) throw new HttpError(401, 'Login again')
    if (p.pu) {
      const u = await env.DB.prepare('SELECT * FROM it_partner_users WHERE id = ?').bind(p.pu).first()
      if (!u || !u.active || u.token_version !== p.tv) throw new HttpError(401, 'Login again')
      const pkey = u.pkey || (/nayan/i.test(u.name) ? 'nayan' : /krisam|krishna/i.test(u.name) ? 'krishna' : 'rt_' + String(u.name).toLowerCase().replace(/[^a-z0-9]/g, ''))
      return { partner: u.partner, name: u.name, pkey }
    }
    const me = await env.DB.prepare('SELECT * FROM employees WHERE id = ?').bind(p.sub).first()
    if (!me || !me.active || me.token_version !== p.tv) throw new HttpError(401, 'Login again')
    return { me, name: me.name, admin: ADMIN_ROLES.includes(me.role) }
  }
  // one task per task id (cid): if old duplicates exist, show only the most recently changed copy
  const cidOne = (L) => { const best = {}; for (const t of L) { if (!t.cid) continue; const b = best[t.cid]; if (!b || String(t.updatedAt || t.createdAt || '') > String(b.updatedAt || b.createdAt || '')) best[t.cid] = t }
    return L.filter((t) => !t.cid || best[t.cid] === t) }
  const retMine = (t, k) => { const jp = (t && t.jp) || {}; return !!k && (jp.o === k || (Array.isArray(jp.with) && jp.with.includes(k))) }
  // 16 Dec (Darshan): WHO SEES WHICH TASK — decided on the server, so no screen, search or phone can show more.
  //  • Darshan and Nameera see every task.
  //  • A team owner (the team's manager) sees every task of that team only.
  //  • Everyone else sees a task only if they own it, work on it with someone, have a subtask in it, gave it, or were tagged in it.
  const TOP_RE = /^\W*(darshan|nameera|namira)/i
  // the boss login (Darshan) always sees everything, whatever name is on the login; Nameera by name
  // 16 Dec (fix): any admin login (boss / hr / developer — Darshan's and Nameera's logins are admin logins) gets EVERY task from the server.
  // The panel itself still shows other admins only their own tasks. Only staff logins are filtered on the server.
  // 21 Dec (Darshan): Mital is a Director but sees only her own tasks + the Directors Team
  const NOT_TOP_RE = /^\W*(mital|meetal|mittal)\b/i
  const isTopEmp = (me) => !!me && !NOT_TOP_RE.test(String(me.name || '').trim()) && (['boss', 'hr', 'developer'].includes(me.role) || TOP_RE.test(String(me.name || '').trim()) || TOP_RE.test(String(me.username || '').trim()) || /director|\bmd\b|owner|founder/i.test(String(me.designation || '')))
  const nmParts = (n) => String(n || '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean)
  const nameKeys = (n) => { const p = nmParts(n); if (!p.length) return []; const f = p[0], l = p[p.length - 1]; return [...new Set([f, p.join(''), p.length > 1 ? f + l[0] : f, p.length > 1 ? f + l : f])] }
  // the panel stores people by a short key (jp.o, jp.by, jp.cc…); every saved task also carries the owner's employee id,
  // so the tasks themselves tell which key belongs to which employee
  function keyMap(tasks, emps) {
    const cnt = {}, bump = (k, e) => { if (!k || e == null) return; const c = cnt[k] = cnt[k] || {}; c[e] = (c[e] || 0) + 1 }
    for (const t of tasks) { const jp = t.jp || {}; bump(jp.o, t.assignee_emp); const W = Array.isArray(jp.with) ? jp.with : [], E = Array.isArray(jp.withEmp) ? jp.withEmp : []; if (W.length && W.length === E.length) W.forEach((k, i) => bump(k, E[i])) }
    const m = {}, all = {}; for (const k in cnt) { const best = Object.entries(cnt[k]).sort((a, b) => b[1] - a[1])[0]; m[k] = Number(best[0]); all[k] = new Set(Object.keys(cnt[k]).map(Number)) }
    // keys never seen next to an id: match by name, only when exactly one active employee fits
    const byName = {}; for (const e of emps || []) if (e.active) for (const k of nameKeys(e.name)) (byName[k] = byName[k] || []).push(e.id)
    return { m, all, byName }
  }
  function myKeys(me, km) {
    const K = new Set(); for (const k in km.m) if (km.m[k] === me.id) K.add(k)
    // a person with two logins (e.g. Darshan's own + Director) — any login that owns tasks under that name counts
    for (const k of ['darshan', 'nameera', 'namira']) if (km.all[k] && km.all[k].has(Number(me.id))) K.add(k)
    for (const k of nameKeys(me.name)) { if (k in km.m) continue; const L = km.byName[k] || []; if (L.length === 1 && L[0] === me.id) K.add(k) }
    return K
  }
  function seeRule(me, tasks, projects, emps) {
    if (!me) return () => false
    if (isTopEmp(me)) return () => true
    const km = keyMap(tasks, emps), K = myKeys(me, km), id = me.id, has = (a) => Array.isArray(a) && a.some((x) => K.has(x))
    // 16 Dec: whoever the panel knows as Darshan or Nameera (the login that owns their tasks) sees everything — never decided by the name on the login
    if (K.has('darshan') || K.has('nameera') || K.has('namira')) return () => true
    const lead = new Set((projects || []).filter((p) => p.manager_emp != null && Number(p.manager_emp) === Number(id)).map((p) => String(p.id)))
    return (t, chk) => {
      const jp = t.jp || {}
      if (Number(t.assignee_emp) === Number(id) && t.assignee_emp != null) return true
      if (K.has(jp.o) || K.has(jp.by) || has(jp.with) || has(jp.cc)) return true
      if (Array.isArray(jp.withEmp) && jp.withEmp.some((x) => Number(x) === Number(id))) return true
      if (Array.isArray(jp.log) && jp.log.some((l) => l && (has(l.men) || has(l.to)))) return true
      if (Array.isArray(chk) && chk.some((c) => c.assignee_emp != null && Number(c.assignee_emp) === Number(id))) return true
      if (t.projectId != null && lead.has(String(t.projectId))) return true
      return false
    }
  }
  const rows = async (env, tbl) => (await env.DB.prepare('SELECT legacy_id, data FROM legacy_records WHERE tbl = ?').bind(tbl).all()).results.map((r) => ({ ...JSON.parse(r.data), _rid: r.legacy_id }))
  const d10 = (s) => String(s || '').slice(0, 10)

  // Shared Tasks settings (projects inside teams, team stages + automation, goals) — everyone reads, admins write.
  on('GET', '/api/team/settings', async (env, req) => {
    const w = await who(env, req); if (w.partner) return json({ settings: {} })
    const r = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first()
    return json({ settings: r ? JSON.parse(r.data) : {} })
  })
  on('POST', '/api/team/settings', async (env, req) => {
    const w = await who(env, req); const b = await body(req); const inp = b && b.settings
    if (!inp || typeof inp !== 'object' || Array.isArray(inp)) throw bad('settings?')
    // CRM message templates: managers like Nameera / Snehal also add and edit them (14 Dec); everything else is admin-only
    const tplOnly = Object.keys(inp).every((k) => k === 'cmTpl')
    if (!w.admin && !(tplOnly && w.me && (['hr', 'manager'].includes(w.me.role) || /^(nameera|namira|snehal)/i.test(w.me.name || '')))) throw new HttpError(403, 'Only admins change task settings')
    const KEYS = ['tkProj', 'tkCfg', 'goals', 'tkAppr', 'cmTpl', 'crmCfg']
    const r = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first()
    const cur = r ? JSON.parse(r.data) : {}
    for (const k of KEYS) if (k in inp) cur[k] = inp[k]
    if (Array.isArray(cur.tkProj)) cur.tkProj = cur.tkProj.filter((x) => x && !pjDropped(x))  // no 'General' or removed projects (7 Dec)
    cur.updatedAt = nowIso(); cur.updatedBy = w.name
    const t = JSON.stringify(cur); if (t.length > 400000) throw bad('Settings too large')
    if (r) await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'team_settings' AND legacy_id = 'main'").bind(t).run()
    else await env.DB.prepare("INSERT INTO legacy_records (tbl, legacy_id, data) VALUES ('team_settings', 'main', ?)").bind(t).run()
    return json({ ok: true, updatedAt: cur.updatedAt })
  })
  on('GET', '/api/team/tasks', async (env, req, url) => {
    const w = await who(env, req)
    // 15 Dec (D1 read limit): a version number changes on every task / subtask / team write (database triggers).
    // If the app already has this version, answer "same" — 1 row read instead of every task and subtask.
    const tv = await tasksVer(env), have = url && url.searchParams ? url.searchParams.get('v') : null
    const vOut = tv ? tv + '.s4' : null  // '.s1': per-person task lists (16 Dec) — older copies refetch once
    if (vOut && have && have === vOut) return json({ same: true, v: vOut })
    // 18 Dec: the full lists are read once per version and kept in memory — the next phones/PCs asking for the same version
    // get them without reading and decoding every task again (fewer "Server error"s when many screens sync together)
    let C = TT_CACHE.v === tv && tv ? TT_CACHE : null
    if (!C) { const [tasks, checks, projects, members] = await Promise.all([rows(env, 'tasks'), rows(env, 'task_checklist'), rows(env, 'projects'), rows(env, 'project_members')]); const allE = (await env.DB.prepare('SELECT id, legacy_id, name, role, active, department, designation FROM employees').all()).results; C = { v: tv, tasks, checks, projects, members, allE }; if (tv) Object.assign(TT_CACHE, C) }
    const { tasks, checks, projects, members } = C
    const emps = w.partner ? [] : C.allE
    const old = new Date(Date.now() - 45 * 864e5).toISOString().slice(0, 10)
    let P = projects.filter((p) => !/archiv|closed/i.test(String(p.status || '')))
    let T = tasks.filter((t) => !t.deleted && !(DONE.test(String(t.status || '')) && (d10(t.closedAt || t.updatedAt || t.createdAt) || '0') < old))
    T = cidOne(T)
    if (w.partner) {
      // a retainer sees the tasks given to them (main person or helper); XENMAG people also see the whole XENMAG team
      const xen = new Set(P.filter(isXen).map((p) => String(p.id)))
      // 16 Dec (Darshan): Nayan and Krisam too see only the tasks given to them — not the whole IT Team
      T = T.filter((t) => retMine(t, w.pkey))
      const ids = new Set(T.map((t) => String(t.projectId))); P = P.filter((p) => ids.has(String(p.id)))
    }
    const byTask = {}; for (const c of checks) (byTask[String(c.taskId)] = byTask[String(c.taskId)] || []).push(c)
    const total = T.length
    if (!w.partner) { const sees = seeRule(w.me, tasks, projects, emps); T = T.filter((t) => sees(t, byTask[String(t.id)])) }
    // 26 Dec (Darshan): the Directors Team is private — only Darshan and Meetal (its members) see it and its tasks; not Nameera, not anyone else
    { const dirIds = new Set(projects.filter(isDirPj).map((p) => String(p.id)))
      if (dirIds.size && !isDirector(w, members, dirIds)) { T = T.filter((t) => !dirIds.has(String(t.projectId))); P = P.filter((p) => !dirIds.has(String(p.id))) } }
    return json({
      v: vOut, now: nowIso(), emps,
      diag: { login: w.partner ? 'retainer ' + (w.pkey || '') : (w.me ? w.me.name : '?'), role: w.partner ? 'retainer' : (w.me ? w.me.role : ''), all: !w.partner && isTopEmp(w.me), total, sent: T.length },
      projects: P.map((p) => ({ id: String(p.id), name: p.name, manager_emp: p.manager_emp ?? null, members: w.partner ? [] : members.filter((m) => String(m.projectId) === String(p.id)).map((m) => ({ emp_id: m.emp_id ?? null, person_id: m.personId ?? null })) })),
      tasks: T.map((t) => ({ ...t, checklist: (byTask[String(t.id)] || []).sort((a, b) => (a.pos ?? 999) - (b.pos ?? 999) || String(a._rid).localeCompare(String(b._rid))).map((c) => ({ title: c.title, done: String(c.done) === '1' || c.done === true, due: c.due || null, emp: c.assignee_emp ?? null })) })),
    })
  })

  // Upsert tasks. Each item: { rid?, data:{title,status,...,cid,jp}, checklist?:[{title,done}], deleted? }
  on('POST', '/api/team/tasks', async (env, req) => {
    const w = await who(env, req); const b = await body(req)
    const list = Array.isArray(b.tasks) ? b.tasks.slice(0, 150) : []
    // 16 Dec (data-loss fix): 100 tasks were wiped by one screen in one go. A screen may delete at most 5 tasks per save;
    // a bigger batch of deletes is refused (the tasks stay) — real deletes are one or a few at a time.
    // 18 Dec: deletes chosen one by one in an admin's Exit plan (data.exitDel) do not count toward that limit
    const isAdmW = !!w?.admin
    const nDel = list.filter((x) => x && x.deleted && !(isAdmW && x.data && x.data.exitDel)).length
    if (nDel > 5) { for (const x of list) if (x && x.deleted && !(isAdmW && x.data && x.data.exitDel)) x.__skipDel = true }
    const projects = await rows(env, 'projects'); const xen = new Set(projects.filter(isXen).map((p) => String(p.id)))
    const all = await rows(env, 'tasks')
    const out = {}, alerts = [], stale = []
    const myId = w.me ? w.me.id : null
    let seeFn = null, chkAll = null
    for (const it of list) {
      const d = it && it.data && typeof it.data === 'object' ? it.data : {}
      const cid = String(d.cid || '').slice(0, 40)
      let cur = it.rid ? all.find((t) => String(t._rid) === String(it.rid)) : cid ? all.find((t) => t.cid === cid) : null
      if (!cur && !it.deleted && d.title) { const tw = all.find((t) => t.deleted && String(t.title || '') === String(d.title).slice(0, 200)); if (tw) cur = tw }
      if (w.partner) {
        const okT = (t) => retMine(t, w.pkey) || (!t.jp && w.partner === 'zenmeg' && xen.has(String(t.projectId)))
        if (it.deleted) throw new HttpError(403, 'Only JDAC can delete tasks')
        if (cur && !okT(cur)) throw new HttpError(403, 'You can only change the tasks given to you')
        if (!cur && !okT(d)) throw new HttpError(403, 'You can only add tasks for yourself')
      } else if (cur && !cur.deleted && w.me && !isTopEmp(w.me)) {
        // 16 Dec: staff change only tasks they can see (an old saved copy of someone else's task is ignored, never written)
        if (!seeFn) { seeFn = seeRule(w.me, all, projects, (await env.DB.prepare('SELECT id, name, active FROM employees').all()).results) }
        if (!seeFn(cur) && !seeFn(cur, (chkAll = chkAll || await rows(env, 'task_checklist')).filter((c) => String(c.taskId) === String(cur.id)))) { stale.push(cid || String(cur.cid || '')); continue }
      }
      if (it.deleted && it.__skipDel) { stale.push(cid); continue }
      if (it.deleted) {
        // delete every copy with the same task id (old duplicates used to come back one by one — 14 Dec)
        const key = (cur && cur.cid) || cid
        const del = key ? all.filter((t) => !t.deleted && t.cid === key) : cur ? [cur] : []
        if (cur && !del.includes(cur) && !cur.deleted) del.push(cur)
        for (const x of del) { const nd = { ...x, deleted: true, status: 'Closed', closedAt: nowIso(), updatedAt: nowIso(), updatedBy_name: w.name }; delete nd._rid; x.deleted = true
          await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(nd), String(x._rid)).run() }
        continue
      }
      const s = JSON.stringify(d); if (s.length > 40000) throw bad('Task is too large')
      const clean = {}; for (const k of ['title', 'status', 'priority', 'due', 'start', 'notes', 'projectId', 'assignee_emp', 'assigneeId', 'tags', 'type', 'cid', 'jp', 'closedAt']) if (k in d) clean[k] = d[k]
      clean.title = String(clean.title || '').slice(0, 200) || 'Untitled'
      // 15 Dec fix: a screen with an old copy used to save the WHOLE task and undo newer changes (e.g. a task moved to
      // Marketing went back to IT). The app now sends the version it last saw ("base"); fields it did not change keep
      // the server's current value, so only the person's real edits are saved.
      const base = it.base && typeof it.base === 'object' ? it.base : null
      // 15 Dec audit: an OLD copy of the app (opened before this fix, no "base") must never overwrite an existing task —
      // that is what kept putting due dates back and wiping the history. It reloads to the new version within minutes;
      // until then its edits to existing tasks are ignored (new tasks and subtasks still save).
      if (cur && !base && !cur.deleted) {
        // 15 Dec (2nd audit): an old app copy sends the whole task. Don't let it overwrite — but DO keep the real edit it made:
        // every edit adds a history entry, so take only the fields named by history entries the server doesn't have yet.
        const key = (e) => (e && (e.id || JSON.stringify(e)))
        const have = new Set(((cur.jp && cur.jp.log) || []).map(key)), inc = (clean.jp && Array.isArray(clean.jp.log)) ? clean.jp.log : []
        const fresh = inc.filter((e) => e && !have.has(key(e)))
        if (!fresh.length) { stale.push(String(cur.cid || cur.id)); continue }
        const ev = new Set(fresh.map((e) => e.e)), m = { ...cur, jp: { ...(cur.jp || {}) } }, cj = clean.jp || {}
        if (ev.has('due')) { m.due = clean.due ?? null; if ('start' in clean) m.start = clean.start }
        if (ev.has('st')) { m.status = clean.status; if ('st' in cj) m.jp.st = cj.st; if ('completedAt' in clean) m.completedAt = clean.completedAt }
        if (ev.has('own') || ev.has('o')) { for (const k of ['assigneeId', 'assignee_emp']) if (k in clean) m[k] = clean[k]; for (const k of ['o', 'with', 'withEmp']) if (k in cj) m.jp[k] = cj[k] }
        if (ev.has('team')) { m.projectId = clean.projectId; if ('pj' in cj) m.jp.pj = cj.pj; else delete m.jp.pj }
        if (ev.has('pj')) { if ('pj' in cj) m.jp.pj = cj.pj; else delete m.jp.pj }
        if (ev.has('cc')) { if ('cc' in cj) m.jp.cc = cj.cc }
        m.jp.log = [...((cur.jp && cur.jp.log) || []), ...fresh]
        for (const k of Object.keys(clean)) if (!(k in m)) m[k] = clean[k]
        Object.keys(clean).forEach((k) => delete clean[k]); Object.assign(clean, m)
      } else
      if (cur && base) {
        const eq = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
        for (const k of Object.keys(clean)) {
          if (k === 'jp' || k === 'title' && !clean.title) continue
          if (k in base && eq(clean[k], base[k]) && k in cur) clean[k] = cur[k]
        }
        if (clean.jp && typeof clean.jp === 'object' && base.jp && typeof base.jp === 'object' && cur.jp && typeof cur.jp === 'object') {
          const j = { ...cur.jp }
          for (const k of Object.keys(clean.jp)) if (!(k in base.jp) || !eq(clean.jp[k], base.jp[k])) j[k] = clean.jp[k]
          for (const k of Object.keys(base.jp)) if (!(k in clean.jp) && eq(cur.jp[k], base.jp[k])) delete j[k]
          clean.jp = j
        }
        // history is only ever added to, never lost: keep every entry from both copies
        const cl = cur.jp && Array.isArray(cur.jp.log) ? cur.jp.log : [], nl = clean.jp && Array.isArray(clean.jp.log) ? clean.jp.log : []
        if (cl.length && clean.jp) { const seen = new Set(); clean.jp.log = [...cl, ...nl].filter((e) => { const k = e && (e.id || JSON.stringify(e)); if (seen.has(k)) return false; seen.add(k); return true }).sort((a, b) => String(a.ts || '').localeCompare(String(b.ts || ''))) }
      }
      let rid, tid
      if (cur) {
        rid = String(cur._rid); tid = cur.id
        const nd = { ...cur, ...clean, id: cur.id, updatedAt: nowIso(), updatedBy_name: w.name }; delete nd._rid; delete nd.checklist
        if (DONE.test(String(nd.status)) && !cur.closedAt) nd.closedAt = nowIso()
        if (!DONE.test(String(nd.status))) nd.closedAt = null
        await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(nd), rid).run()
        if (!DONE.test(String(nd.status))) { // 26 Dec: tell every person newly put on the task (owner or added with them)
          const was = new Set([cur.assignee_emp, ...(((cur.jp || {}).withEmp) || [])].filter((x) => x != null).map(Number))
          const to = [nd.assignee_emp, ...(((nd.jp || {}).withEmp) || [])].filter((x) => x != null).map(Number).filter((x) => !was.has(x) && x !== Number(myId))
          if (to.length) alerts.push({ t: nd, to: [...new Set(to)], isNew: false }) }
      } else {
        rid = await legacyPut(env, 'tasks', { ...clean, createdAt: nowIso(), createdBy_name: w.name, ...(DONE.test(String(clean.status)) ? { closedAt: nowIso() } : {}) }); tid = rid
        all.push({ ...clean, id: rid, _rid: rid })
        if (!DONE.test(String(clean.status))) { const to = [clean.assignee_emp, ...(((clean.jp || {}).withEmp) || [])].filter((x) => x != null).map(Number).filter((x) => x !== Number(myId))
          if (to.length) alerts.push({ t: { ...clean, id: rid }, to: [...new Set(to)], isNew: true }) }
      }
      if (Array.isArray(it.checklist)) {
        // keep a subtask's date / person when an older app sends only title + done
        const T = String(tid), W = "tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?"
        const { results: oldCk } = await env.DB.prepare(`SELECT data FROM legacy_records WHERE ${W}`).bind(T).all()
        const prev = oldCk.map((r) => JSON.parse(r.data))
        // 14 Dec fix: two saves at the same moment (web + phone) used to leave both copies → repeated subtasks.
        // Now: exact repeats (same title + date) are dropped, and delete + insert run as ONE step.
        const seen = new Set(), L = []
        for (const x of it.checklist.slice(0, 60)) { const title = String(x.title || '').slice(0, 200), was = prev.find((p) => p.title === title) || {}
          const due = 'due' in x ? (/^\d{4}-\d{2}-\d{2}$/.test(String(x.due || '')) ? String(x.due) : null) : (was.due || null)
          const key = title + '|' + (due || ''); if (seen.has(key)) { const o = L.find((y) => y.title + '|' + (y.due || '') === key); if (o && x.done) o.done = 1; continue } seen.add(key)
          const emp = 'emp' in x ? (x.emp != null && Number.isFinite(Number(x.emp)) ? Number(x.emp) : null) : (was.assignee_emp ?? null)
          L.push({ taskId: tid, title, done: x.done ? 1 : 0, pos: L.length, due, assignee_emp: emp, createdAt: nowIso() }) }
        const st = [env.DB.prepare(`DELETE FROM legacy_records WHERE ${W}`).bind(T)]
        L.forEach((x, k) => { const id = 'c' + Date.now() + String(k).padStart(3, '0') + Math.floor(Math.random() * 1e6); st.push(env.DB.prepare('INSERT INTO legacy_records (tbl, legacy_id, data) VALUES (?, ?, ?)').bind('task_checklist', id, JSON.stringify({ id, ...x }))) })
        await env.DB.batch(st)
      }
      out[cid || rid] = rid
    }
    dropCache()
    const notified = alerts.length ? await notifyTasks(env, alerts.slice(0, 20), w, myId) : []
    return json({ ok: true, rids: out, now: nowIso(), ...(notified.length ? { notified } : {}), ...(stale.length ? { stale, reload: true } : {}) })
  })

  // New team (project) from JDAC Parent → a real project with members
  on('POST', '/api/team/projects', async (env, req) => {
    const w = await who(env, req); if (!w.admin) throw new HttpError(403, 'Only admins change teams')
    const b = await body(req); const name = String(b.name || '').trim().slice(0, 60); if (!name) throw bad('Team name?')
    const ex = (await rows(env, 'projects')).find((p) => String(p.name || '').trim().toLowerCase() === name.toLowerCase())
    const pid = ex ? String(ex.id) : await legacyPut(env, 'projects', { name, status: 'Active', createdAt: nowIso(), createdBy_name: w.name })
    if (!ex) for (const id of (Array.isArray(b.emp_ids) ? b.emp_ids : []).map(Number)) {
      const e = await env.DB.prepare('SELECT id, legacy_id FROM employees WHERE id = ?').bind(id).first()
      if (e) await legacyPut(env, 'project_members', { projectId: pid, personId: e.legacy_id ?? null, emp_id: e.id, role: 'Member', createdAt: nowIso() })
    }
    dropCache(); await audit(env, w.me.id, 'project_add', 'projects', pid, null, { name })
    return json({ ok: true, id: pid })
  })

  // Tasks saved on 25 Nov in the short-lived separate store: handed to JDAC Parent once, which moves them in
  on('GET', '/api/team/v1', async (env, req) => {
    const w = await who(env, req); if (!w.admin) throw new HttpError(403, 'Not allowed')
    await env.DB.prepare(V1).run()
    const done = await env.DB.prepare("SELECT 1 AS x FROM app_settings WHERE key = 'team_tasks_v1_moved'").first()
    const r = done ? [] : (await env.DB.prepare('SELECT data FROM team_tasks WHERE deleted = 0').all()).results.map((x) => JSON.parse(x.data))
    return json({ tasks: r })
  })
  on('POST', '/api/team/v1/done', async (env, req) => {
    const w = await who(env, req); if (!w.admin) throw new HttpError(403, 'Not allowed')
    await env.DB.prepare("INSERT OR IGNORE INTO app_settings (key, value) VALUES ('team_tasks_v1_moved', ?)").bind(nowIso()).run()
    return json({ ok: true })
  })
}

// 26 Nov 2026 (Darshan): Snehal Z (accountant) sits with Atmaram one day per month (Apr–Nov 2026) to reconcile
// GovaaBazaar Goa payments with the bank entries in Tally. One task per month, Accounts project, with a checklist.
export async function seedGoaRecon(env, legacyPut, nowIso) {
  const sn = (await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Snehal%' AND (department LIKE '%ccount%' OR designation LIKE '%ccount%') ORDER BY id LIMIT 1").first())
    || (await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Snehal Z%' OR name LIKE 'Snehal Za%') ORDER BY id LIMIT 1").first())
  if (!sn) return false
  const { results: pr } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const acc = pr.map((r) => JSON.parse(r.data)).find((p) => /^accounts?$/i.test(String(p.name || '').trim()))
  const pid = acc ? acc.id : await legacyPut(env, 'projects', { name: 'Accounts', status: 'Active', createdAt: nowIso(), createdBy_name: 'System' })
  if (!acc) await legacyPut(env, 'project_members', { projectId: pid, personId: sn.legacy_id ?? null, emp_id: sn.id, role: 'Member', createdAt: nowIso() })
  const months = [['04', 'April'], ['05', 'May'], ['06', 'June'], ['07', 'July'], ['08', 'August'], ['09', 'September'], ['10', 'October'], ['11', 'November']]
  const days = ['2026-11-27', '2026-11-28', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05']
  const CK = [
    'Get Atmaram\'s sales list for the month: every bill / order per shop with amount',
    'Get the bank statement entries for the month (already uploaded in Tally)',
    'Match every cash and cheque deposit by Atmaram to a bank entry',
    'Split bulk deposits shop-wise (e.g. ₹20,000 for 4 shops → ₹5,000 each) and note which shops',
    'Payments that went to Darshan sir\'s personal account (QR not working): list shop, date, amount',
    'Payments through company petty cash / shops paying into the petty cash account: list and map',
    'Update every Goa shop\'s ledger in Tally and confirm the balance',
    'List differences: unmatched, short or extra amounts, with reason',
    'Send the month summary to Darshan sir: closed / differences / outstanding per shop',
  ]
  for (let i = 0; i < months.length; i++) {
    const [mm, mon] = months[i]
    const notes = `Sit with Atmaram (one full day) and close ${mon} 2026 for GovaaBazaar Goa.\n\nMap every sale Atmaram made and every payment he collected (cash, cheque, UPI) to the bank entries uploaded in Tally.\n• Bulk deposits: split per shop (e.g. ₹20,000 deposited for 4 shops = ₹5,000 each).\n• If the QR was not working, money may have gone to Darshan sir's personal account.\n• Some payments may have gone through company petty cash, or shops may have paid into the petty cash account.\nEnd of the day: ${mon} ledgers of all Goa shops reconciled, differences listed, summary sent to Darshan sir.`
    const cid = `goarec-2026-${mm}`
    if (await env.DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()) continue
    const tid = await legacyPut(env, 'tasks', { title: `Goa reconciliation · ${mon} 2026 — Atmaram payments vs bank (Tally)`, status: 'To do', type: 'One-time', priority: 'High', due: days[i], start: days[i],
      notes, projectId: pid, assigneeId: sn.legacy_id ?? null, assignee_emp: sn.id, tags: [{ n: 'Goa reconciliation', c: '#7A2E8E' }], cid,
      jp: { co: 'gb', by: 'darshan', tags: ['Goa reconciliation', 'GovaaBazaar'], st: 'To do' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < CK.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: CK[k], done: 0, pos: k, createdAt: nowIso() })
  }
  return true
}

// CSE team = Neetu, Balaji and Imran (plus Darshan / Nameera if they were already in it)
export async function setCseMembers(env, legacyPut, nowIso) {
  const all = async (tbl) => (await env.DB.prepare('SELECT legacy_id, data FROM legacy_records WHERE tbl = ?').bind(tbl).all()).results.map((r) => ({ lid: r.legacy_id, ...JSON.parse(r.data) }))
  const pr = (await all('projects')).find((p) => /\bcse\b/i.test(String(p.name || '')))
  if (!pr) return false
  const pid = String(pr.id ?? pr.lid)
  const emps = (await env.DB.prepare('SELECT id, legacy_id, name, username FROM employees').all()).results
  const find = (n) => emps.find((e) => new RegExp('^' + n, 'i').test(String(e.name || '')) || String(e.username || '').toLowerCase() === n.toLowerCase())
  const want = ['Neetu', 'Balaji', 'Imran'].map(find).filter(Boolean)
  const keepTop = ['Darshan', 'Nameera'].map(find).filter(Boolean).map((e) => e.id)
  const mem = (await all('project_members')).filter((m) => String(m.projectId) === pid)
  for (const m of mem) if (m.emp_id != null && !want.some((e) => e.id === Number(m.emp_id)) && !keepTop.includes(Number(m.emp_id)))
    await env.DB.prepare("DELETE FROM legacy_records WHERE tbl = 'project_members' AND legacy_id = ?").bind(m.lid).run()
  for (const e of want) if (!mem.some((m) => Number(m.emp_id) === e.id))
    await legacyPut(env, 'project_members', { projectId: pid, personId: e.legacy_id ?? null, emp_id: e.id, role: 'Member', createdAt: nowIso() })
  return want.length > 0
}

// HR task (30 Nov 2026): Nameera sends Om Adsul the exit-process mail (notice period negotiation)
export async function seedOmExitMail(env, legacyPut, nowIso) {
  const cid = 'hr-om-adsul-exit-mail-2026-11-30'
  if (await env.DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()) return true
  const nm = await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Nameera%' OR name LIKE 'Namira%') ORDER BY id LIMIT 1").first()
  if (!nm) return false
  const { results: pr } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const hr = pr.map((r) => JSON.parse(r.data)).find((p) => /^hr\b|human resource/i.test(String(p.name || '').trim()) && !/consult/i.test(String(p.name || '')))
  const pid = hr ? hr.id : await legacyPut(env, 'projects', { name: 'HR', status: 'Active', createdAt: nowIso(), createdBy_name: 'System' })
  if (!hr) await legacyPut(env, 'project_members', { projectId: pid, personId: nm.legacy_id ?? null, emp_id: nm.id, role: 'Member', createdAt: nowIso() })
  const notes = `Om Adsul (Operations, JDAC Logistics) has applied for resignation and is asking for only one week of notice. That is not acceptable.\n\nDraft and send Om an exit-process mail today:\n• His notice period as per the offer letter is not being served with one week.\n• Negotiated offer: he works until 15 December 2026, completes his handover, and then his full and final payment is released.\n• If he leaves before 15 December, pending salary is forfeited as per policy (unless Darshan sir approves otherwise).\n• List the handover he must finish before leaving (Logistics operations, pickups, NDR/RTO, GovaaBazaar online orders, carrier panel access).\n\nCC Darshan sir. Attach Om's reply / confirmation here as proof.`
  const tid = await legacyPut(env, 'tasks', { title: 'Send exit-process mail to Om Adsul — notice period till 15 Dec 2026', status: 'To do', type: 'One-time', priority: 'High', due: '2026-11-30', start: '2026-11-30',
    notes, projectId: pid, assigneeId: nm.legacy_id ?? null, assignee_emp: nm.id, tags: [{ n: 'Exit', c: '#C0392B' }], cid,
    jp: { co: 'hr', by: 'darshan', tags: ['Exit', 'HR'], st: 'To do' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const CK = [
    'Check Om Adsul\'s resignation date and notice period in his offer letter',
    'Draft the exit mail: one week not possible, work until 15 Dec 2026 for full payment',
    'Add handover list (operations work, carrier panels, pending bookings, GovaaBazaar online orders)',
    'Send the mail to Om (CC Darshan sir)',
    'Record Om\'s reply / acceptance and attach it to this task',
  ]
  for (let k = 0; k < CK.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: CK[k], done: 0, pos: k, createdAt: nowIso() })
  return true
}

// Monthly payroll close (Darshan, 30 Nov 2026). On the last day of every month (IST) Nameera gets two tasks:
//   1) Close <Month> salaries  2) Submit <Month> billing MIS to Snehal Z (accounts)
// Both need Darshan sir's approval. When both are Done, Snehal Z gets "Pay <Month> salaries" (due the 10th).
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export async function monthlyPayrollTasks(env, legacyPut, nowIso, today) {
  const [y, m, d] = today.split('-').map(Number)
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const has = async (cid) => env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()
  const emp = (q) => env.DB.prepare(`SELECT id, legacy_id FROM employees WHERE active = 1 AND (${q}) ORDER BY id LIMIT 1`).first()
  const hrProject = async () => {
    const { results: pr } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'projects'").all()
    const hr = pr.map((r) => JSON.parse(r.data)).find((p) => /^hr\b|human resource/i.test(String(p.name || '').trim()) && !/consult/i.test(String(p.name || '')))
    return hr ? hr.id : null
  }
  const put = async (t, ck) => {
    const tid = await legacyPut(env, 'tasks', { status: 'To do', type: 'One-time', priority: 'High', createdAt: nowIso(), createdBy_name: 'Darshan Soni', ...t })
    for (let k = 0; k < ck.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: ck[k], done: 0, pos: k, createdAt: nowIso() })
    await pushNewTask(env, { ...t, id: tid }, 'Darshan sir')
  }
  // Which month: on the last day → this month. Check this month and last month for the Snehal hand-off.
  const keys = [[y, m], m === 1 ? [y - 1, 12] : [y, m - 1]]
  // 1) create Nameera's tasks on the last day of the month
  // 16 Dec (Darshan): these two are now listed under Menu → Repeating tasks (can be stopped there) and Nameera gets a
  // reminder the day before. A stopped series is not created again.
  const repStopped = async (sid) => { const r = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.jp.rep.sid') = ? ORDER BY json_extract(data, '$.due') DESC LIMIT 1").bind(sid).first(); return !!(r && JSON.parse(r.data).jp.rep.on === false) }
  if (d === last - 1) {
    const key = `rem-salmis-${y}-${m}`
    if (!(await env.DB.prepare('SELECT 1 AS x FROM app_settings WHERE key = ?').bind(key).first())) {
      const nm = await emp("name LIKE 'Nameera%' OR name LIKE 'Namira%'")
      if (nm && !(await repStopped('rep-salmis'))) { try { await pushToEmployees(env, [nm.id], { title: '⏰ Tomorrow: month-end salary MIS', body: `Tomorrow is the last day of ${MON[m - 1]} — lock attendance in HR Desk today, then prepare the salary MIS and billing MIS tomorrow for Darshan sir's review.`, data: {} }) } catch (e) {} }
      await env.DB.prepare('INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)').bind(key, nowIso()).run()
    }
  }
  if (d === last) {
    const ym = `${y}-${String(m).padStart(2, '0')}`, mon = `${MON[m - 1]} ${y}`
    const nm = await emp("name LIKE 'Nameera%' OR name LIKE 'Namira%'")
    const pid = await hrProject()
    if (nm && pid) {
      const base = { due: today, start: today, projectId: pid, assigneeId: nm.legacy_id ?? null, assignee_emp: nm.id, jp: { co: 'hr', by: 'darshan', tags: ['Payroll', 'Monthly'], st: 'To do' }, tags: [{ n: 'Payroll', c: '#1F6FB2' }] }
      const repJ = (sid) => ({ ...base.jp, rep: { on: true, sid, f: 'monthly', s: 'last', d: 'last', managed: 'payroll' } })
      if (!(await has(`pay-sal-${ym}`)) && !(await repStopped('rep-salmis'))) await put({ ...base, jp: repJ('rep-salmis'), cid: `pay-sal-${ym}`, title: `Close ${mon} salaries — calculate salary for all employees`,
        notes: `Monthly task (auto, last day of every month).\nCalculate ${mon} salary for every employee from tracker attendance: per-day salary on 30 days, late marks (3 lates = half day), missed clock-outs, unapproved leaves, TA/DA, approved incentives, advances.\nThen take Darshan sir's approval. After approval the payment task goes to Snehal Z automatically.` },
        ['Lock attendance for the month (fix missing punches / leaves)', 'Calculate salary per employee (30-day basis)', 'Add TA/DA and approved incentives, deduct advances', 'Send salary sheet to Darshan sir for approval', 'Darshan sir approved'])
      if (!(await has(`pay-mis-${ym}`)) && !(await repStopped('rep-billmis'))) await put({ ...base, jp: repJ('rep-billmis'), cid: `pay-mis-${ym}`, title: `Submit ${mon} billing MIS to Snehal Z (accounts)`,
        notes: `Monthly task (auto, last day of every month).\nPrepare the ${mon} billing MIS, get Darshan sir's approval, then submit it to Snehal Z (accountant) so she can make the payments.` },
        ['Prepare billing MIS for the month', 'Send to Darshan sir for approval', 'Darshan sir approved', 'Submit approved MIS to Snehal Z'])
    }
  }
  // 2) both done (approved) → Snehal Z pays
  for (const [yy, mm] of keys) {
    const ym = `${yy}-${String(mm).padStart(2, '0')}`, mon = `${MON[mm - 1]} ${yy}`
    const a = await has(`pay-sal-${ym}`), b = await has(`pay-mis-${ym}`)
    if (!a || !b || await has(`pay-snehal-${ym}`)) continue
    if (!DONE.test(String(JSON.parse(a.data).status || '')) || !DONE.test(String(JSON.parse(b.data).status || ''))) continue
    const sz = await emp("name LIKE 'Snehal Z%' OR (name LIKE 'Snehal%' AND (department LIKE '%ccount%' OR designation LIKE '%ccount%'))")
    const pid = await hrProject(); if (!sz || !pid) continue
    const n = mm === 12 ? [yy + 1, 1] : [yy, mm + 1]
    const due = `${n[0]}-${String(n[1]).padStart(2, '0')}-10`
    await put({ cid: `pay-snehal-${ym}`, title: `Pay ${mon} salaries — approved MIS from Nameera`, due, start: today, projectId: pid, assigneeId: sz.legacy_id ?? null, assignee_emp: sz.id,
      jp: { co: 'hr', by: 'darshan', tags: ['Payroll', 'Monthly'], st: 'To do' }, tags: [{ n: 'Payroll', c: '#1F6FB2' }],
      notes: `Nameera has closed ${mon} salaries and the billing MIS, approved by Darshan sir. Make the salary payments between the 5th and 10th and mark each employee paid.` },
      ['Check the approved salary sheet / MIS', 'Pay all employees', 'Mark payments done and share confirmation with Nameera'])
  }
}

// One-time (30 Nov 2026): add Snehal Z to the HR team so the payroll hand-off shows for her
export async function addSnehalToHr(env, legacyPut, nowIso) {
  const { results: pr } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'projects'").all()
  const hr = pr.map((r) => JSON.parse(r.data)).find((p) => /^hr\b|human resource/i.test(String(p.name || '').trim()) && !/consult/i.test(String(p.name || '')))
  const sz = await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Snehal Z%' OR (name LIKE 'Snehal%' AND (department LIKE '%ccount%' OR designation LIKE '%ccount%'))) ORDER BY id LIMIT 1").first()
  if (!hr || !sz) return false
  const { results: mem } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'project_members'").all()
  if (!mem.some((r) => { const x = JSON.parse(r.data); return String(x.projectId) === String(hr.id) && Number(x.emp_id) === sz.id }))
    await legacyPut(env, 'project_members', { projectId: hr.id, personId: sz.legacy_id ?? null, emp_id: sz.id, role: 'Member', createdAt: nowIso() })
  return true
}

// Tasks given by voice in Claude chat. Each runs once (by cid). project: regex on team/project name.
export async function seedChatTasks(env, legacyPut, nowIso, list) {
  const { results: pr } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'projects'").all()
  const projects = pr.map((r) => JSON.parse(r.data))
  for (const t of list) {
    if (await env.DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(t.cid).first()) continue
    const who = await env.DB.prepare(`SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1`).bind(t.who + '%').first()
    if (!who) continue
    const pj = t.who === 'Darshan' ? (projects.find((p) => /^admin$/i.test(String(p.name || '').trim())) || null) : t.project ? projects.find((p) => t.project.test(String(p.name || ''))) : null
    const tid = await legacyPut(env, 'tasks', { title: t.title, notes: t.notes || '', status: 'To do', type: 'One-time', priority: t.priority || 'Medium', due: t.due, start: t.start || t.due,
      projectId: pj ? pj.id : null, assigneeId: who.legacy_id ?? null, assignee_emp: who.id, cid: t.cid, tags: (t.tags || []).map((n) => ({ n, c: '#1F6FB2' })),
      jp: { co: t.co || '', by: 'darshan', tags: t.tags || [], st: 'To do' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    const ck = t.checklist || []
    for (let k = 0; k < ck.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: ck[k], done: 0, pos: k, createdAt: nowIso() })
  }
  return true
}
export const CHAT_TASKS_1DEC = [
  { cid: 'darshan-call-meg-fiberfit-2026-12-01', who: 'Darshan', due: '2026-12-01', priority: 'High', co: 'studios', project: /studio/i, tags: ['Studios', 'New client'],
    title: 'Call Meg (Fiber Fit) — onboard with JDAC Studios for brand marketing',
    notes: 'Call Meg of Fiber Fit and onboard the brand as a JDAC Studios client for marketing.',
    checklist: ['Call Meg', 'Understand the brand and what marketing they need', 'Share JDAC Studios plan / pricing', 'Confirm onboarding and add Fiber Fit as a Studios client'] },
  { cid: 'darshan-cctv-missing-o2-2026-12-01', who: 'Darshan', due: '2026-12-01', priority: 'High', co: 'jupiter', project: /jupiter|warehouse|camp/i, tags: ['Jupiter', 'Inventory'],
    title: 'Check CCTV — 2 portable oxygen concentrators missing at Pune Camp warehouse',
    notes: 'Two portable O2 (oxygen concentrators) are missing from the Pune Camp warehouse. Go through the camera recordings to find evidence of when and how they left.',
    checklist: ['Note the serial numbers of the 2 missing portable O2 units', 'Find the last date they were seen in stock', 'Review camera recordings from that date onwards', 'Save clips / screenshots as evidence', 'Decide next step with Zubair and Jupiter'] },
]

const HB_SPECS = [
  '1st entry pillar (right) — 87" height × 48" width — make content and design',
  '2nd entry pillar (left) — 95" height × 48" — 2nd wall — make content and design',
  'Storage — 119" width × 17.5" — upper shelf exactly same as Homecare, only logo to change',
  'Outside logo — 8 ft height × 3 ft — only Homeward logo with Jupiter',
  'Logo — 48" × 36" — make logo with Jupiter, Experience Store, Medical equipment buy and rent',
]
export const CHAT_TASKS_1DEC_B = [
  { cid: 'himanshu-jupiter-homeboard-artwork-2026-12-01', who: 'Himanshu', due: '2026-12-03', start: '2026-12-01', priority: 'High', co: 'jupiter', project: /studio|smm|market/i, tags: ['Jupiter', 'Store design'],
    title: 'Jupiter Homeboard store designing — artwork (5 pieces)',
    notes: 'Design all artwork for the Jupiter Homeboard experience store. Sizes for each piece are in the checklist. Send finals to Darshan sir for approval.\n\n' + HB_SPECS.map((x, i) => (i + 1) + '. ' + x).join('\n'),
    checklist: [...HB_SPECS, 'Send all 5 designs to Darshan sir for approval'] },
  { cid: 'darshan-jupiter-homeboard-artwork-2026-12-01', who: 'Darshan', due: '2026-12-03', start: '2026-12-01', priority: 'High', co: 'jupiter', project: /jupiter/i, tags: ['Jupiter', 'Store design'],
    title: 'Clear Jupiter Homeboard store artwork (Himanshu designing)',
    notes: 'Review and clear the 5 store artworks Himanshu is designing for the Jupiter Homeboard store.\n\n' + HB_SPECS.map((x, i) => (i + 1) + '. ' + x).join('\n'),
    checklist: ['Brief Himanshu on content for both entry pillars', 'Approve pillars (right + left)', 'Approve storage shelf', 'Approve outside logo and 48×36 logo', 'Send final files for printing'] },
]

// 1 Dec (b2): Homeward store gets 7 pieces (+ visiting card, trifold booklet); Om exit mail updated + Darshan's copy
export async function updateChatTasks1Dec(env, legacyPut, nowIso) {
  const get = async (cid) => env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()
  const set = (r, d) => env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
  const addCk = async (tid, items) => {
    const { results } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'task_checklist' AND json_extract(data, '$.taskId') = ?").bind(tid).all()
    const have = results.map((x) => JSON.parse(x.data)); let pos = have.reduce((m, x) => Math.max(m, Number(x.pos) || 0), -1) + 1
    for (const t of items) if (!have.some((x) => x.title === t)) await legacyPut(env, 'task_checklist', { taskId: tid, title: t, done: 0, pos: pos++, createdAt: nowIso() })
  }
  const extra = ['Visiting card — design', 'Trifold booklet — design']
  const hi = await get('himanshu-jupiter-homeboard-artwork-2026-12-01'), da = await get('darshan-jupiter-homeboard-artwork-2026-12-01')
  if (!hi || !da) return false
  for (const r of [hi, da]) {
    const d = JSON.parse(r.data)
    d.title = r === hi ? 'Jupiter Homeward store designing — artwork (7 pieces)' : 'Clear Jupiter Homeward store artwork (Himanshu designing, 7 pieces)'
    d.notes = /6\. Visiting card/.test(String(d.notes)) ? String(d.notes) : String(d.notes || '').replace(/Homeboard/g, 'Homeward').replace(/\n5\. Logo[^\n]*/, (m) => m + '\n6. Visiting card — design\n7. Trifold booklet — design')
    d.updatedAt = nowIso(); await set(r, d)
  }
  await addCk(hi.legacy_id, extra); await addCk(da.legacy_id, ['Approve visiting card and trifold booklet'])
  // Om Adsul exit mail
  const om = await get('hr-om-adsul-exit-mail-2026-11-30')
  const omNote = `UPDATE 1 Dec 2026: Om says he will not be able to serve the notice period.\nMail to Om (Nameera + Darshan sir): you have been a part of this team for a long time, so you are required to complete your 30-day notice period. If you are unable to do that, [wording on what he must submit / what happens to final settlement — confirm with Darshan sir].\n\n`
  if (om) { const d = JSON.parse(om.data); if (!String(d.notes || '').startsWith('UPDATE 1 Dec')) d.notes = omNote + (d.notes || ''); d.due = '2026-12-01'; d.priority = 'High'; d.updatedAt = nowIso(); await set(om, d) }
  await seedChatTasks(env, legacyPut, nowIso, [{ cid: 'darshan-om-exit-mail-2026-12-01', who: 'Darshan', due: '2026-12-01', priority: 'High', co: 'hr', project: /^hr\b|human resource/i, tags: ['Exit', 'HR'],
    title: 'Send exit mail to Om Adsul with Nameera — notice period',
    notes: omNote + 'Nameera has the same task; send it together.',
    checklist: ['Agree the wording with Nameera', 'Mail: long part of the team → complete 30-day notice', 'Mail: what happens if he cannot serve it', 'Send to Om and record his reply'] }])
  return true
}

// Admin team (1 Dec 2026): only Darshan + Nameera; Darshan's own tasks live here
export async function adminTeamMove(env, legacyPut, nowIso) {
  const { results: pr } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  let adm = pr.map((r) => JSON.parse(r.data)).find((p) => /^admin$/i.test(String(p.name || '').trim()))
  const pid = adm ? adm.id : await legacyPut(env, 'projects', { name: 'Admin', status: 'Active', color: '#1B2A6B', createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const { results: mem } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'project_members'").all()
  const M = mem.map((r) => JSON.parse(r.data)).filter((x) => String(x.projectId) === String(pid))
  for (const q of ["Darshan%", "Nameera%"]) {
    const e = await env.DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
    if (e && !M.some((x) => Number(x.emp_id) === e.id)) await legacyPut(env, 'project_members', { projectId: pid, personId: e.legacy_id ?? null, emp_id: e.id, role: 'Member', createdAt: nowIso() })
  }
  const cids = ['darshan-call-meg-fiberfit-2026-12-01', 'darshan-cctv-missing-o2-2026-12-01', 'darshan-jupiter-homeboard-artwork-2026-12-01', 'darshan-om-exit-mail-2026-12-01']
  for (const cid of cids) {
    const r = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()
    if (!r) continue
    const d = JSON.parse(r.data); d.projectId = pid; d.updatedAt = nowIso()
    await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
  }
  return true
}

export const CHAT_TASKS_1DEC_D = [
  { cid: 'shubham-jupiter-inventory-2026-12-01', who: 'Shubham', due: '2026-12-02', start: '2026-12-01', priority: 'High', co: 'jupiter', project: /jupiter|warehouse|operation/i, tags: ['Jupiter', 'Inventory'],
    title: 'Update Jupiter Pune inventory on the Zenmeg panel — warehouse + with customers',
    notes: 'Get access to the Jupiter panel made by Zenmeg. Update the full inventory there:\n1. Every unit in the Pune (Camp) warehouse\n2. Live inventory with customers in Pune — every rented unit, which customer has it\nUse serial numbers for every unit.',
    checklist: ['Get login / access to the Jupiter panel made by Zenmeg', 'Count every unit in the Pune Camp warehouse (with serial numbers)', 'Update warehouse stock on the panel', 'List every unit with customers in Pune (customer, serial number)', 'Update live "with customer" inventory on the panel', 'Tell Darshan sir it is done; note any mismatch (e.g. missing units)'] },
]

export const CHAT_TASKS_1DEC_E = [
  { cid: 'darshan-mohin-ops-handover-2026-12-01', who: 'Darshan', due: '2026-12-01', priority: 'High', co: 'logistics', tags: ['Operations', 'Handover'],
    title: 'Discuss with Mohin — his full day in Operations; he takes over Om Adsul\'s work',
    notes: 'Om Adsul is leaving, so Mohin takes over all Operations work. Sit with Mohin, understand his entire day, and make sure everything keeps running.',
    checklist: ['Walk through Mohin\'s full day hour by hour', 'List Om Adsul\'s work Mohin must take over (pickups, carrier panels, NDR/RTO, weight disputes, GovaaBazaar online orders)', 'Get Om\'s logins / carrier POC contacts handed to Mohin', 'Agree Mohin\'s daily checklist and targets (pickup %)', 'Check after 2–3 days that operations run fine'] },
]

// add vendor-onboarding plan to the Mohin discussion task
export async function mohinVendorAdd(env, legacyPut, nowIso) {
  const r = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'darshan-mohin-ops-handover-2026-12-01'").first()
  if (!r) return false
  const d = JSON.parse(r.data)
  if (!/vendor/i.test(d.notes || '')) { d.notes = (d.notes || '') + '\n\nVendors: JDAC Logistics must keep adding vendors (transporters / carriers). Mohin makes a time schedule for onboarding vendors to the company — discuss and agree it with him.'; d.updatedAt = nowIso()
    await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() }
  const { results } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'task_checklist' AND json_extract(data, '$.taskId') = ?").bind(r.legacy_id).all()
  const have = results.map((x) => JSON.parse(x.data)); let pos = have.reduce((m, x) => Math.max(m, Number(x.pos) || 0), -1) + 1
  for (const t of ['Mohin makes a vendor onboarding time schedule (how many vendors, by which dates)', 'Agree the schedule with Mohin and add it to his weekly targets'])
    if (!have.some((x) => x.title === t)) await legacyPut(env, 'task_checklist', { taskId: r.legacy_id, title: t, done: 0, pos: pos++, createdAt: nowIso() })
  return true
}

// Goa reconciliation re-dated (1 Dec 2026): one month per working day from today, Sunday 6 Dec skipped
export async function goaReconRedate(env, nowIso) {
  const plan = { '04': '2026-12-01', '05': '2026-12-02', '06': '2026-12-03', '07': '2026-12-04', '08': '2026-12-05', '09': '2026-12-07', '10': '2026-12-08', '11': '2026-12-09' }
  let n = 0
  for (const [mm, day] of Object.entries(plan)) {
    const r = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind('goarec-2026-' + mm).first()
    if (!r) continue
    const d = JSON.parse(r.data); if (DONE.test(String(d.status || ''))) continue
    d.due = day; d.start = day; d.updatedAt = nowIso()
    await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run(); n++
  }
  return n > 0
}

// Shubham also in the Operations team (1 Dec 2026)
export async function shubhamOps(env, legacyPut, nowIso) {
  const { results: pr } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'projects'").all()
  const ops = pr.map((r) => JSON.parse(r.data)).find((p) => /operation/i.test(String(p.name || '')))
  const e = await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Shubham%' ORDER BY id LIMIT 1").first()
  if (!ops || !e) return false
  const { results: mem } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'project_members'").all()
  if (!mem.some((r) => { const x = JSON.parse(r.data); return String(x.projectId) === String(ops.id) && Number(x.emp_id) === e.id }))
    await legacyPut(env, 'project_members', { projectId: ops.id, personId: e.legacy_id ?? null, emp_id: e.id, role: 'Member', createdAt: nowIso() })
  return true
}

// Goa reconciliation: 8 month tasks → ONE task with 8 dated subtasks (1 Dec 2026)
export async function goaReconMerge(env, legacyPut, nowIso) {
  const CID = 'goarec-2026-apr-nov'
  if (await env.DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(CID).first()) return true
  const months = [['04', 'April', '2026-12-01'], ['05', 'May', '2026-12-02'], ['06', 'June', '2026-12-03'], ['07', 'July', '2026-12-04'], ['08', 'August', '2026-12-05'], ['09', 'September', '2026-12-07'], ['10', 'October', '2026-12-08'], ['11', 'November', '2026-12-09']]
  const old = []
  for (const [mm] of months) { const r = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind('goarec-2026-' + mm).first(); old.push(r ? { lid: r.legacy_id, d: JSON.parse(r.data) } : null) }
  const base = old.find(Boolean); if (!base) return false
  const b = base.d
  const steps = ['Get Atmaram\'s sales list for the month: every bill / order per shop with amount', 'Get the bank statement entries for the month (already uploaded in Tally)', 'Match every cash and cheque deposit by Atmaram to a bank entry', 'Split bulk deposits shop-wise (e.g. ₹20,000 for 4 shops → ₹5,000 each) and note which shops', 'Payments to Darshan sir\'s personal account (QR not working): list shop, date, amount', 'Payments through company petty cash: list and map', 'Update every Goa shop\'s ledger in Tally and confirm the balance', 'List differences: unmatched, short or extra amounts, with reason', 'Send the month summary to Darshan sir: closed / differences / outstanding per shop']
  const notes = 'Close GovaaBazaar Goa accounts for April–November 2026 with Atmaram: one month per working day (Sunday off). Each month is a subtask with its own date.\n\nFor EVERY month, follow these steps:\n' + steps.map((x, i) => (i + 1) + '. ' + x).join('\n')
  const tid = await legacyPut(env, 'tasks', { title: 'Goa reconciliation · Apr–Nov 2026 — Atmaram payments vs bank (Tally)', status: 'To do', type: 'One-time', priority: 'High', due: '2026-12-09', start: '2026-12-01', notes,
    projectId: b.projectId, assigneeId: b.assigneeId ?? null, assignee_emp: b.assignee_emp ?? null, tags: b.tags || [{ n: 'Goa reconciliation', c: '#7A2E8E' }], cid: CID,
    jp: { ...(b.jp || {}), st: 'To do' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  for (let k = 0; k < months.length; k++) {
    const [, mon, day] = months[k], o = old[k], done = o && DONE.test(String(o.d.status || '')) ? 1 : 0
    await legacyPut(env, 'task_checklist', { taskId: tid, title: `${mon} 2026 — close with Atmaram`, done, pos: k, due: day, assignee_emp: b.assignee_emp ?? null, createdAt: nowIso() })
  }
  for (const o of old) if (o) {
    const dd = o.d; dd.deleted = true; dd.status = 'Closed'; dd.closedAt = nowIso(); dd.updatedAt = nowIso()
    await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(dd), o.lid).run()
  }
  return true
}

// Old Goa month tasks came back from browsers with a stale copy. Keep them as deleted rows (tombstones):
// a later push with the same cid then updates a deleted row and stays hidden, instead of creating a new task.
export async function goaReconTomb(env, nowIso) {
  let n = 0
  for (const mm of ['04', '05', '06', '07', '08', '09', '10', '11']) {
    const cid = 'goarec-2026-' + mm
    const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).all()
    if (!results.length) { await env.DB.prepare("INSERT INTO legacy_records (tbl, legacy_id, data) VALUES ('tasks', ?, ?)").bind('tomb-' + cid, JSON.stringify({ id: 'tomb-' + cid, cid, title: 'deleted', deleted: true, status: 'Closed', closedAt: nowIso() })).run(); n++; continue }
    for (const r of results) { const d = JSON.parse(r.data); if (d.deleted) continue; d.deleted = true; d.status = 'Closed'; d.closedAt = nowIso(); d.updatedAt = nowIso()
      await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run(); n++ }
  }
  return true
}

// 1 Dec 2026 evening: Mohin's day-plan task (reassigned to him) + 6:45 pm team meeting for CSEs, Nameera, Mohin, Darshan
export async function eveningTasks1Dec(env, legacyPut, nowIso) {
  const emp = (q) => env.DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const { results: pr } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'projects'").all()
  const projects = pr.map((r) => JSON.parse(r.data)), ops = projects.find((p) => /\bops\b|operation/i.test(String(p.name || ''))), adm = projects.find((p) => /^admin$/i.test(String(p.name || '').trim()))
  const setCk = async (tid, items) => { await env.DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND json_extract(data, '$.taskId') = ?").bind(String(tid)).run()
    for (let k = 0; k < items.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: items[k], done: 0, pos: k, createdAt: nowIso() }) }
  const mo = await emp('Mohin%'); if (!mo) return false
  // A. Mohin's task
  const r = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'darshan-mohin-ops-handover-2026-12-01'").first()
  if (r) { const d = JSON.parse(r.data)
    Object.assign(d, { title: 'Mohin: submit your full day work plan for Operations (taking over from Om Adsul)', assignee_emp: mo.id, assigneeId: mo.legacy_id ?? null, projectId: ops ? ops.id : d.projectId, due: '2026-12-02', start: '2026-12-01', priority: 'High', updatedAt: nowIso(),
      notes: 'Om Adsul is leaving, so you (Mohin) now run all of Operations.\n\nWrite down and submit to Darshan sir and Nameera ma\'am your full working day in Operations, hour by hour: what you do, when, and what you report.\n\nInclude:\n• Every booking after the Booking stage is yours: pickups, carrier follow-up, NDR / RTO, weight disputes, payment-pending follow-up with the CSE\n• From the second day after booking, YOU call the customer directly about their booking (on day 1 the CSE handles customer calls)\n• How you will give Operations updates every day (format and time)\n• Your vendor onboarding time schedule: how many new vendors, by which dates\n\nWe will go through it together and fix your daily checklist and targets.',
      jp: { ...(d.jp || {}), co: 'logistics', by: 'darshan', cc: [...new Set([...(d.jp && d.jp.cc || []), 'darshan', 'nameera'])], st: 'To do' } })
    await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
    await setCk(d.id ?? r.legacy_id, ['Write your full day plan hour by hour (Operations)', 'List all of Om Adsul\'s work you take over (pickups, carrier panels, NDR/RTO, weight disputes, GovaaBazaar online orders)', 'Get Om\'s logins and carrier POC contacts handed over', 'Daily Operations update: format and time', 'Customer calls about bookings from day 2 after booking — your process', 'Vendor onboarding time schedule (how many, by which dates)', 'Submit to Darshan sir and Nameera ma\'am'])
    await pushNewTask(env, { ...d, id: d.cid }, 'Darshan sir') }
  // B. 6:45 pm team meeting
  const CID = 'team-meeting-2026-12-01-1845'
  if (!(await env.DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(CID).first())) {
    const da = await emp('Darshan%')
    const notes = 'Physical meeting at the office today, 6:45 pm.\nWho: Darshan sir, Nameera ma\'am, Mohin, and all CSEs (Neetu, Balaji, Imran).\n\nAgenda:\n1. New campaigns start from tomorrow (2 Dec). Lead split changes:\n   • Neetu handles ONLY One Click Bookings\n   • All other leads go to Balaji and Imran — they manage them end to end\n2. Everyone aligned and positive — working together as one team\n3. Mohin takes over Operations from Om Adsul and will share Operations updates in a proper, fixed way\n4. After-booking process in the CRM (JDAC Logistics Sellers): once a lead is Booked, the task moves to Mohin. Mohin manages everything after the Booking stage.\n   • Day 1 after booking: if the customer calls, the CSE handles it\n   • From day 2: Mohin resolves the booking by speaking to the customer directly\n5. Open discussion'
    const tid = await legacyPut(env, 'tasks', { title: 'Team meeting today 6:45 pm (office) — new lead split + Mohin runs bookings after booking', status: 'To do', type: 'One-time', priority: 'High', due: '2026-12-01', start: '2026-12-01', notes,
      projectId: adm ? adm.id : null, assigneeId: da ? da.legacy_id ?? null : null, assignee_emp: da ? da.id : null, cid: CID, tags: [{ n: 'Meeting', c: '#1F6FB2' }],
      jp: { co: 'logistics', by: 'darshan', cc: ['nameera', 'mohin', 'neetu', 'balaji', 'imran'], tags: ['Meeting'], st: 'To do' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    await setCk(tid, ['From 2 Dec: Neetu = One Click Bookings only', 'From 2 Dec: all other leads → Balaji and Imran', 'Everyone aligned, positive, working together', 'Mohin: how he will give Operations updates', 'After Booking stage → Mohin owns the booking (CRM: JDAC Logistics Sellers)', 'Customer calls: day 1 CSE, from day 2 Mohin', 'Open discussion + note decisions here'])
    const ids = []; for (const q of ['Nameera%', 'Mohin%', 'Neetu%', 'Balaji%', 'Imran%']) { const e = await emp(q); if (e) ids.push(e.id) }
    await pushToEmployees(env, ids, { title: 'Team meeting today 6:45 pm · office', body: 'New lead split from tomorrow + Mohin runs bookings after booking. Darshan sir, Nameera ma\'am, Mohin, CSEs.' })
  }
  return true
}

// 2 Dec 2026: five "Ad set N" tasks → ONE task, one subtask per video (2 per ad set). Old ones kept as deleted (tombstones).
export async function adSetsMerge(env, legacyPut, nowIso) {
  const CID = 'dk_adsets_one'
  if (await env.DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(CID).first()) return true
  const ANG = [['House shifting', 'Send your household goods easily.'], ['Manufacturers', 'Compare 100+ transporters.'], ['Full truck vs PTL', 'Why book a full truck? Send PTL.'], ['Pickup delays', 'Booked a transporter, pickup not on time?'], ['Business growth', 'Out-of-city orders? Ship anywhere.']]
  const old = []
  for (let n = 1; n <= 5; n++) { const r = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ? ORDER BY COALESCE(json_extract(data, '$.deleted'), 0)").bind('dk_as' + n).first()
    let ck = []; if (r) { const { results } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'task_checklist' AND json_extract(data, '$.taskId') = ?").bind(String(JSON.parse(r.data).id ?? r.legacy_id)).all(); ck = results.map((x) => JSON.parse(x.data)) }
    old.push(r ? { lid: r.legacy_id, d: JSON.parse(r.data), ck } : null) }
  const base = old.find(Boolean)
  const sw = await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Swapnil%' ORDER BY id LIMIT 1").first()
  const b = base ? base.d : {}
  const notes = 'JDAC Logistics — One Campaign: 5 ad sets × 2 videos = 10 videos. Each video is a subtask below (AS1-Ad1 … AS5-Ad2).\n\nAngles:\n' + ANG.map((a, i) => `AS${i + 1} · ${a[0]} — hook: “${a[1]}”`).join('\n') +
    '\n\nFlow for every video:\n1. Script / brief — Swapnil (Ad 1 and Ad 2 of an ad set must look different: person, place or style)\n2. Shoot — Swapnil with the team. Raw files in “Videos & files” (Google Drive, anyone with the link), named AS{n}-Ad1 / AS{n}-Ad2\n3. Edit — Himanshu: 9:16, captions, hook in first 3 sec, logo at end\n4. Ads setup — Om: one ad set per angle, ₹500/day, WhatsApp code so leads show the ad set in the CRM\n5. Live · results — Om posts daily spend, leads, cost per lead (target ₹100 or less)\n\nTick a video subtask when it is edited and ready for ads.'
  const tid = await legacyPut(env, 'tasks', { title: 'JDAC Logistics One Campaign — 5 ad sets · 10 videos', status: b.status && !DONE.test(String(b.status)) ? b.status : 'Working', type: 'One-time', priority: 'High', due: '2026-12-05', start: '2026-12-02', notes,
    projectId: b.projectId ?? null, assigneeId: sw ? sw.legacy_id ?? null : b.assigneeId ?? null, assignee_emp: sw ? sw.id : b.assignee_emp ?? null, cid: CID, tags: [{ n: 'Ad sets', c: '#2F6BE0' }, { n: 'Video', c: '#0B8A8A' }],
    jp: { ...(b.jp || {}), tags: ['Ad sets', 'Video'], st: 'Working' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  let pos = 0
  for (let n = 1; n <= 5; n++) for (const k of [1, 2]) {
    const o = old[n - 1], edited = o && o.ck.some((c) => new RegExp('Ad ' + k + ' edited', 'i').test(c.title) && (c.done === 1 || c.done === true || c.done === '1'))
    await legacyPut(env, 'task_checklist', { taskId: tid, title: `AS${n}-Ad${k} · ${ANG[n - 1][0]} video`, done: edited ? 1 : 0, pos: pos++, due: null, assignee_emp: sw ? sw.id : null, createdAt: nowIso() })
  }
  for (const o of old) if (o) { const d = o.d; d.deleted = true; d.status = 'Closed'; d.closedAt = nowIso(); d.updatedAt = nowIso()
    await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), o.lid).run() }
  for (let n = 1; n <= 5; n++) if (!old[n - 1] && !(await env.DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind('dk_as' + n).first()))
    await env.DB.prepare("INSERT INTO legacy_records (tbl, legacy_id, data) VALUES ('tasks', ?, ?)").bind('tomb-dk_as' + n, JSON.stringify({ id: 'tomb-dk_as' + n, cid: 'dk_as' + n, title: 'deleted', deleted: true, status: 'Closed', closedAt: nowIso() })).run()
  return true
}

// 2 Dec 2026: title-based cleanup. Copies of the old Goa month tasks / Ad set tasks came back under new codes.
// Keep only the merged tasks; every other copy becomes a deleted row (so it can't be re-created).
export async function titleCleanup2Dec(env, legacyPut, nowIso) {
  const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks'").all()
  let n = 0, hasGoa = false, hasAds = false
  for (const r of results) { const d = JSON.parse(r.data); if (d.deleted) continue
    const t = String(d.title || '')
    if (d.cid === 'goarec-2026-apr-nov') { hasGoa = true; continue }
    if (d.cid === 'dk_adsets_one') { hasAds = true; continue }
    if (/^goa reconcil/i.test(t) || /^ad set\s*\d/i.test(t) || /^goarec-2026-\d\d$/.test(String(d.cid || '')) || /^dk_as\d$/.test(String(d.cid || ''))) {
      d.deleted = true; d.status = 'Closed'; d.closedAt = nowIso(); d.updatedAt = nowIso()
      await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run(); n++ } }
  // merged tasks missing (or deleted) → make them again
  if (!hasGoa) { await env.DB.prepare("DELETE FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'goarec-2026-apr-nov'").run(); await env.DB.prepare("DELETE FROM app_settings WHERE key = 'mig_goarec_merge_v1'").run() }
  if (!hasAds) { await env.DB.prepare("DELETE FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'dk_adsets_one'").run(); await env.DB.prepare("DELETE FROM app_settings WHERE key = 'mig_adsets_merge_v1'").run() }
  console.log('title cleanup', n, 'removed; goa merged present', hasGoa, '; ads merged present', hasAds)
  return true
}

// 2 Dec 2026: HR Consultancy — Fiber Fit wants a Medical Representative (Nameera)
export async function fiberFitHire(env, legacyPut, nowIso) {
  const CID = 'hr-fiberfit-mr-2026-12-02'
  if (await env.DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(CID).first()) return true
  const nm = await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Nameera%' OR name LIKE 'Namira%') ORDER BY id LIMIT 1").first(); if (!nm) return false
  const { results: pr } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'projects'").all()
  const P = pr.map((r) => JSON.parse(r.data)), hr = P.find((p) => /^hr\b|human resource/i.test(String(p.name || '').trim()) && !/consult/i.test(String(p.name || ''))) || P.find((p) => /hr/i.test(String(p.name || '')))
  const notes = 'Client: Fiber Fit (HR Consultancy client). Send them the employer onboarding link, then find and place the right person.\n\nRole: Medical Representative\n• Experience: about 2 years — medical store ordering and field work (proper product / market knowledge needed)\n• Salary: ₹18,000 – ₹30,000 per month\n• TA: ₹3 per km (nothing else) — OR a fixed TA+DA of about ₹150 per day (confirm which with Fiber Fit)\n• Timing: 9 am – 6 pm, Monday to Saturday (6 days)\n• Male preferred; own bike compulsory\n• Location: near Kalyani Nagar, Pune'
  const tid = await legacyPut(env, 'tasks', { title: 'Fiber Fit — hire a Medical Representative (send onboarding link + place candidate)', status: 'To do', type: 'One-time', priority: 'High', due: '2026-12-09', start: '2026-12-02', notes,
    projectId: hr ? hr.id : null, assigneeId: nm.legacy_id ?? null, assignee_emp: nm.id, cid: CID, tags: [{ n: 'HR Consultancy', c: '#7A2E8E' }, { n: 'Fiber Fit', c: '#1F6FB2' }],
    jp: { co: 'hr', by: 'darshan', cc: ['darshan'], tags: ['HR Consultancy', 'Fiber Fit'], st: 'To do' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const ck = [['Send the employer onboarding link to Fiber Fit', '2026-12-02'], ['Fiber Fit completes onboarding (fee / company details / requirement)', '2026-12-03'], ['Confirm TA option with Fiber Fit: ₹3 per km OR ₹150/day TA+DA', '2026-12-03'],
    ['Post the job and source candidates (2 yrs medical store ordering + field work, bike)', '2026-12-04'], ['Screen and shortlist 3–5 candidates near Kalyani Nagar', '2026-12-06'], ['Interviews with Fiber Fit', '2026-12-08'], ['Selected candidate joins — record joining date for billing', '2026-12-09']]
  for (let k = 0; k < ck.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: ck[k][0], done: 0, pos: k, due: ck[k][1], assignee_emp: nm.id, createdAt: nowIso() })
  await pushNewTask(env, { title: 'Fiber Fit — hire a Medical Representative', due: '2026-12-09', assignee_emp: nm.id, id: CID }, 'Darshan sir')
  return true
}

// 2 Dec 2026 ~5:50 pm: Darshan + Nameera meeting with the SMM team now
export async function smmMeeting2Dec(env, legacyPut, nowIso) {
  const CID = 'meet-smm-2026-12-02'
  if (await env.DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(CID).first()) return true
  const emp = (q) => env.DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const da = await emp('Darshan%'); if (!da) return false
  const { results: pr } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'projects'").all()
  const adm = pr.map((r) => JSON.parse(r.data)).find((p) => /^admin$/i.test(String(p.name || '').trim()))
  const tid = await legacyPut(env, 'tasks', { title: 'Meeting with SMM team — now (Darshan sir + Nameera ma\'am)', status: 'To do', type: 'One-time', priority: 'High', due: '2026-12-02', start: '2026-12-02',
    notes: 'Meeting today (2 Dec) with the SMM team: Swapnil, Om Parvate, Himanshu. With Darshan sir and Nameera ma\'am.\nNote decisions and action points here; turn each action point into a task.',
    projectId: adm ? adm.id : null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: CID, tags: [{ n: 'Meeting', c: '#1F6FB2' }],
    jp: { co: 'studios', by: 'darshan', cc: ['nameera', 'swapnil', 'omparvate', 'himanshu'], tags: ['Meeting'], st: 'To do' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const ck = ['Status of the One Campaign — 10 ad set videos', 'Homeward store artwork (Himanshu)', 'Content calendar and posting for all brands (Swapnil)', 'Ads: spend, leads, cost per lead (Om)', 'Action points → tasks with owner and date']
  for (let k = 0; k < ck.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: ck[k], done: 0, pos: k, createdAt: nowIso() })
  const ids = []; for (const q of ['Nameera%', 'Swapnil%', 'Om Parvate%', 'Himanshu%']) { const e = await emp(q); if (e) ids.push(e.id) }
  await pushToEmployees(env, ids, { title: 'Meeting with SMM team — now', body: 'Darshan sir and Nameera ma\'am with Swapnil, Om and Himanshu.' })
  return true
}

// SMM meeting agenda (Darshan, 2 Dec 5:49 pm)
export async function smmMeetingAgenda(env, legacyPut, nowIso) {
  const r = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'meet-smm-2026-12-02'").first(); if (!r) return false
  const d = JSON.parse(r.data)
  d.notes = 'Meeting today (2 Dec) with the SMM team: Swapnil, Om Parvate, Himanshu — with Darshan sir and Nameera ma\'am.\n\nPoints to agree:\n1. Swapnil + Himanshu: at least 4 videos EVERY day — created, edited and published (daily target from tomorrow)\n2. Om: SEO work, and keep improving results by talking directly to the people who handle the leads (CSEs and others) — what leads are coming, what converts, what to change\n3. Daily numbers posted by each person so progress is visible\n\nNote decisions here; every action point becomes a task with owner and date.'
  d.updatedAt = nowIso()
  await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
  const tid = String(d.id ?? r.legacy_id)
  await env.DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND json_extract(data, '$.taskId') = ?").bind(tid).run()
  const ck = ['Swapnil + Himanshu: 4 videos a day — created, edited, published', 'Agree how the 4 daily videos are tracked (posted links in the task / Creative Library)', 'Om: SEO plan and weekly targets', 'Om: daily check-in with CSEs / lead handlers on lead quality and conversions', 'Action points → tasks with owner and date']
  for (let k = 0; k < ck.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: ck[k], done: 0, pos: k, createdAt: nowIso() })
  return true
}

// SMM meeting agenda v2: 31 Dec target, 15 Dec milestone review
export async function smmMeetingAgenda2(env, legacyPut, nowIso) {
  const r = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'meet-smm-2026-12-02'").first(); if (!r) return false
  const d = JSON.parse(r.data)
  d.notes = 'Meeting today (2 Dec) with the SMM team: Swapnil, Om Parvate, Himanshu — with Darshan sir and Nameera ma\'am.\n\nPoints to agree:\n1. The team works towards the 31 December target. Fix a small, clear target right now in this meeting.\n2. Om owns the target: he makes sure the team reaches it, at any cost, with this team as it is now.\n3. 15 December = milestone. The team must reach an agreed part of the target by then.\n4. This team has its chance till 15 December. On 15 Dec, if Om finds it is not working, he can ask for a replacement or an extra team member.\n5. Swapnil + Himanshu: at least 4 videos EVERY day — created, edited and published.\n6. Om: SEO work, and keep improving results by talking directly to the people who handle the leads (CSEs and others).\n7. Daily numbers posted by each person so progress is visible.\n\nNote decisions here; every action point becomes a task with owner and date.'
  d.updatedAt = nowIso()
  await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
  const tid = String(d.id ?? r.legacy_id)
  await env.DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND json_extract(data, '$.taskId') = ?").bind(tid).run()
  const ck = [['Fix a small target now (towards 31 Dec) — write the number here', null], ['Om owns the target — agree how he reports progress daily', null], ['15 Dec milestone: agree what must be reached by then', '2026-12-15'],
    ['15 Dec review: Om decides — same team, replacement, or add a team member', '2026-12-15'], ['Swapnil + Himanshu: 4 videos a day — created, edited, published', null], ['Om: SEO plan + daily check-in with CSEs / lead handlers', null], ['Action points → tasks with owner and date', null]]
  for (let k = 0; k < ck.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: ck[k][0], done: 0, pos: k, due: ck[k][1], createdAt: nowIso() })
  return true
}

// SMM meeting agenda v3: company-wise targets, Om leads and answers for results
export async function smmMeetingAgenda3(env, legacyPut, nowIso) {
  const r = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'meet-smm-2026-12-02'").first(); if (!r) return false
  const d = JSON.parse(r.data)
  d.notes = 'Meeting today (2 Dec) with the SMM team: Swapnil, Om Parvate, Himanshu — with Darshan sir and Nameera ma\'am.\n\nPoints to agree:\n1. Company by company, set a target with the team, matching the milestones on the Dashboard: JDAC Logistics, GovaaBazaar (incl. Retailer / Distributor Bazaar), HR Consultancy, Jupiter, Bahiram.\n2. The team manages these targets properly. Om leads, and Om answers for the results.\n3. Swapnil and Himanshu work exactly as per the plan agreed with Om.\n4. Everything works towards 31 December. Fix a small, clear target right now.\n5. 15 December = milestone. The team must reach an agreed part of the target by then.\n6. This team has its chance till 15 December. On 15 Dec, if Om finds it is not working, he can ask for a replacement or an extra team member.\n7. Swapnil + Himanshu: at least 4 videos EVERY day — created, edited and published.\n8. Om: SEO work, and keep improving results by talking directly to the people who handle the leads (CSEs and others).\n9. Daily numbers posted by each person so progress is visible.\n\nNote decisions here; every action point becomes a task with owner and date.'
  d.updatedAt = nowIso()
  await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
  const tid = String(d.id ?? r.legacy_id)
  await env.DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND json_extract(data, '$.taskId') = ?").bind(tid).run()
  const ck = [['Target set — JDAC Logistics', null], ['Target set — GovaaBazaar (D2C + Retailer + Distributor Bazaar)', null], ['Target set — HR Consultancy', null], ['Target set — Jupiter', null], ['Target set — Bahiram', null],
    ['Om leads and answers for results — daily progress report agreed', null], ['Swapnil + Himanshu: work plan agreed with Om', null], ['Swapnil + Himanshu: 4 videos a day — created, edited, published', null], ['Om: SEO plan + daily check-in with CSEs / lead handlers', null],
    ['15 Dec milestone: agree what must be reached by then', '2026-12-15'], ['15 Dec review: Om decides — same team, replacement, or add a team member', '2026-12-15'], ['Action points → tasks with owner and date', null]]
  for (let k = 0; k < ck.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: ck[k][0], done: 0, pos: k, due: ck[k][1], createdAt: nowIso() })
  return true
}

// 4 Dec 2026: HR — Aman joining handover (Nameera owns; Darshan: visiting card + laptop; Satish: SIM)
export async function amanHandover(env, legacyPut, nowIso) {
  const CID = 'hr-aman-handover-2026-12-04'
  if (await env.DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(CID).first()) return true
  const nm = await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Nameera%' OR name LIKE 'Namira%') ORDER BY id LIMIT 1").first(); if (!nm) return false
  const ds = await env.DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Darshan%' ORDER BY id LIMIT 1").first()
  const st = await env.DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Satish%' ORDER BY id LIMIT 1").first()
  const { results: pr } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'projects'").all()
  const P = pr.map((r) => JSON.parse(r.data)), hr = P.find((p) => /^hr\b|human resource/i.test(String(p.name || '').trim()) && !/consult/i.test(String(p.name || ''))) || P.find((p) => /hr/i.test(String(p.name || '')))
  const notes = 'Handover checklist for Aman (new joinee).\n\n• Visiting card — Darshan sir\n• SIM card — Satish\n• Appointment letter — done\n• Offer letter — done\n• Laptop — tell Darshan sir the date it is needed; he will arrange it before that\n• Email ID — aman.jdac@gmail.com'
  const tid = await legacyPut(env, 'tasks', { title: 'Aman handover', status: 'To do', type: 'One-time', priority: 'High', due: '2026-12-07', start: '2026-12-04', notes,
    projectId: hr ? hr.id : null, assigneeId: nm.legacy_id ?? null, assignee_emp: nm.id, cid: CID, tags: [{ n: 'Onboarding', c: '#1F6FB2' }],
    jp: { co: 'hr', by: 'darshan', cc: ['darshan'], tags: ['Onboarding'], st: 'To do' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const ck = [['Visiting card — Darshan sir', ds ? ds.id : null, 0], [st ? 'SIM card — Satish' : 'SIM card — Satish (give to Aman)', st ? st.id : null, 0], ['Appointment letter', nm.id, 1], ['Offer letter', nm.id, 1],
    ['Laptop — tell Darshan sir the date it is needed; he will arrange it before that', nm.id, 0], ['Email ID created: aman.jdac@gmail.com — share login with Aman', nm.id, 0]]
  for (let k = 0; k < ck.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: ck[k][0], done: ck[k][2], pos: k, due: null, assignee_emp: ck[k][1], createdAt: nowIso() })
  await pushNewTask(env, { title: 'Aman handover', due: '2026-12-07', assignee_emp: nm.id, id: CID }, 'Darshan sir')
  return true
}

// 7 Dec 2026 (Darshan): Franchise Sales Kit → "Franchise Store Layout" (17 Dec); the kit made today becomes a done task "Franchise Creative kit" with its link
export async function franchiseKitSplit(env, legacyPut, nowIso) {
  const r = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'aman-dec-T15'").first(); if (!r) return false
  const d = JSON.parse(r.data), tid = String(d.id ?? r.legacy_id), LINK = 'https://jdacstudios.com/jdac-franchise-kit/'
  if (!(await env.DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'franchise-creative-kit'").first())) {
    const kid = await legacyPut(env, 'tasks', { title: 'Franchise Creative kit', status: 'Done', type: 'One-time', priority: 'High', due: '2026-12-07', start: '2026-12-05', closedAt: nowIso(), doneAt: nowIso(),
      notes: 'Done on 7 Dec 2026. Everything to pitch a JDAC franchise: presentation, catalog, creatives and a sample live website.\n\nLink: ' + LINK,
      projectId: d.projectId, assigneeId: d.assigneeId ?? null, assignee_emp: d.assignee_emp ?? null, cid: 'franchise-creative-kit', tags: d.tags || [], links: [{ n: 'JDAC Franchise Kit', u: LINK }],
      jp: { ...(d.jp || {}), st: 'Done', xid: 'T15K', link: LINK }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    const ck = ['Presentation', 'Catalog', 'Creatives', 'Sample live website — ' + LINK]
    for (let k = 0; k < ck.length; k++) await legacyPut(env, 'task_checklist', { taskId: kid, title: ck[k], done: 1, pos: k, due: '2026-12-07', assignee_emp: d.assignee_emp ?? null, createdAt: nowIso() })
  }
  d.title = 'Franchise Store Layout'; d.due = '2026-12-17'; d.updatedAt = nowIso()
  d.notes = 'Planned for 17 Dec. The standard JDAC franchise store: layout (500–600 sq ft — counter, packing area, parcel holding, branding wall) and JDAC-branded boxes in standard sizes with a fixed supplier.\n\nThe pitch material (presentation, catalog, creatives, sample website) is done — see the task "Franchise Creative kit": ' + LINK + (String(d.notes || '').match(/\n\nAssigned:[\s\S]*/) || [''])[0]
  await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
  // "Presentation & guide" moved to the Creative kit
  const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'task_checklist' AND json_extract(data, '$.taskId') = ?").bind(tid).all()
  for (const c of results) { const x = JSON.parse(c.data); if (/^presentation/i.test(String(x.title || ''))) await env.DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(c.legacy_id).run() }
  return true
}

// 7 Dec 2026 (Darshan, voice call): Franchise Development plan, step by step with one owner + date per task.
// Marketing tasks sit in T15's team (Marketing), Mohin/Aman tasks in T17's team (Alliances); all carry jp.pj = pj_franchise.
export async function franchisePlan7Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'fd-video-plan'").first()) return true
  const get = (cid) => DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()
  const r15 = await get('aman-dec-T15'), r17 = await get('aman-dec-T17'); if (!r15 || !r17) return false
  const d15 = JSON.parse(r15.data), d17 = JSON.parse(r17.data)
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const P = { om: await emp('Om Parvate%') || await emp('Om P%'), sw: await emp('Swapnil%'), hi: await emp('Himanshu%'), mo: await emp('Mohin%'), am: await emp('Aman%'), da: await emp('Darshan%') }
  const mkt = d15.projectId, ally = d17.projectId
  const { results: mm } = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'project_members'").all()
  const have = new Set(mm.map((r) => { const d = JSON.parse(r.data); return String(d.projectId) + ':' + d.emp_id }))
  const addMem = async (pid, e) => { if (!pid || !e) return; const k = String(pid) + ':' + e.id; if (have.has(k)) return; have.add(k); await legacyPut(env, 'project_members', { projectId: pid, personId: e.legacy_id ?? null, emp_id: e.id, role: 'Member', createdAt: nowIso() }) }
  const TAG = [{ n: 'Franchise plan', c: '#C0571B' }]
  const mk = async (cid, title, own, withK, pid, start, due, notes, subs) => {
    if (await get(cid)) return
    const o = P[own], W = withK.map((k) => P[k]).filter((e) => e && (!o || e.id !== o.id))
    for (const e of [o, ...W]) await addMem(pid, e)
    const names = [o, ...W].filter(Boolean).map((e) => e.name.split(' ')[0])
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start, due, notes: notes + (names.length ? '\n\nWho: ' + names.join(', ') : ''),
      projectId: pid, assigneeId: o ? o.legacy_id ?? null : null, assignee_emp: o ? o.id : null, cid, tags: TAG,
      jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['Franchise plan'], st: 'To do', pj: 'pj_franchise', withEmp: W.map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) { const [t, dd, w] = subs[k]; await legacyPut(env, 'task_checklist', { taskId: tid, title: t, done: 0, pos: k, due: dd, assignee_emp: P[w] ? P[w].id : (o ? o.id : null), createdAt: nowIso() }) }
    if (o) await pushNewTask(env, { title, due, assignee_emp: o.id, id: cid }, 'Darshan sir')
  }
  await mk('fd-video-plan', '1 · Franchise video — plan meeting + script', 'om', ['sw', 'da'], mkt, '2026-12-08', '2026-12-08',
    'Om holds the planning meeting with Swapnil and Darshan sir: what the franchise video must say (one-stop logistics store, 5 modes, 100+ carriers, year-end launch offer), how many videos, formats for ads. Swapnil writes the script the same day.',
    [['Planning meeting — Om, Swapnil, Darshan sir', '2026-12-08', 'om'], ['Write the video script', '2026-12-08', 'sw'], ['Script approved by Darshan sir', '2026-12-08', 'da']])
  await mk('fd-video-make', '2 · Franchise videos — shoot + edit', 'sw', ['om'], mkt, '2026-12-08', '2026-12-09',
    'Swapnil creates and edits the franchise videos from the approved script (2 days). Hand the final files to Om for the campaign.',
    [['Shoot / create the videos', '2026-12-08', 'sw'], ['Edit + final export (ad formats)', '2026-12-09', 'sw'], ['Hand final videos to Om', '2026-12-09', 'sw']])
  await mk('fd-campaign', '3 · Launch online franchise campaign — Pune', 'om', ['mo'], mkt, '2026-12-09', '2026-12-09',
    'Om launches the online franchise campaign for Pune with the new videos. Every lead goes to Mohin. Check everything before going live (targeting, budget, form, lead delivery).',
    [['Audience (Pune) + budget set', '2026-12-09', 'om'], ['Lead form — leads go to Mohin', '2026-12-09', 'om'], ['Go live — check targeting, form and lead delivery first', '2026-12-09', 'om']])
  await mk('fd-aman-brief', '4 · Brief + discussion with Aman (Aman in Pune)', 'mo', ['am'], ally, '2026-12-10', '2026-12-10',
    'Aman arrives in Pune on 10 Dec. Mohin walks him through the franchise plan, the campaign, the lead flow and the targets (3 branches by 17 Dec, 20 by 31 Dec).',
    [['Walk Aman through the plan, campaign and targets', '2026-12-10', 'mo']])
  await mk('fd-lead-calls', '5 · Call franchise leads + filter the interested list', 'mo', [], ally, '2026-12-11', '2026-12-12',
    'Mohin calls every campaign lead by phone on 11–12 Dec and keeps an "Interested" list. After that, calling new leads continues every day.',
    [['Call all leads received so far', '2026-12-11', 'mo'], ['Interested list ready', '2026-12-12', 'mo'], ['Book offline meetings for 14–15 Dec', '2026-12-12', 'mo']])
  await mk('fd-offline-meet', '7 · Offline franchise meetings', 'mo', ['am'], ally, '2026-12-14', '2026-12-15',
    'Mohin and Aman meet the interested leads in person on 14–15 Dec: explain the model, terms and store setup; close the first franchisee.',
    [['Meetings day 1', '2026-12-14', 'mo'], ['Meetings day 2', '2026-12-15', 'mo']])
  await mk('fd-first-onboard', '8 · Onboard the first franchisee', 'mo', ['am'], ally, '2026-12-15', '2026-12-17',
    'Within 3 days of the meetings: agreement signed, fee + deposit received, owner trained, panel login given.',
    [['Agreement + terms signed', '2026-12-16', 'am'], ['Fee + deposit received', '2026-12-16', 'mo'], ['Training + panel login', '2026-12-17', 'am']])
  await mk('fd-first-store', '9 · First franchise store live — layout done, material ordered', 'mo', ['hi', 'sw'], ally, '2026-12-15', '2026-12-17',
    'Store layout finalised for the first franchisee, all material ordered (boards, banners, boxes, printers, scale) and the store goes live on 17 Dec.',
    [['Store layout finalised for the branch', '2026-12-15', 'mo'], ['Material ordered', '2026-12-16', 'mo'], ['First franchise store live', '2026-12-17', 'mo']])
  // 6 · existing Franchise Store Layout: 11–12 Dec, Swapnil leads, Himanshu supports
  const tail = (s) => (String(s || '').match(/\n\nThe pitch material[\s\S]*?(?=\n\nAssigned:|$)/) || [''])[0]
  d15.title = '6 · Franchise Store Layout'; d15.start = '2026-12-11'; d15.due = '2026-12-12'; d15.updatedAt = nowIso()
  if (P.sw) { d15.assignee_emp = P.sw.id; d15.assigneeId = P.sw.legacy_id ?? null }
  d15.jp = { ...(d15.jp || {}), pj: 'pj_franchise', withEmp: P.hi ? [P.hi.id] : [], tags: [...new Set([...(d15.jp?.tags || []), 'Franchise plan'])] }
  d15.tags = [...(d15.tags || []).filter((t) => t && t.n !== 'Franchise plan'), ...TAG]
  d15.notes = 'Swapnil leads, Himanshu supports — 11–12 Dec. The standard JDAC franchise store and everything it needs: layout (500–600 sq ft — counter, packing area, parcel holding, branding wall), a checklist of every item a store needs, pamphlets, banners, store board, merchandising, and JDAC-branded boxes with a fixed supplier.' + tail(d15.notes) + '\n\nWho: Swapnil, Himanshu'
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d15), r15.legacy_id).run()
  for (const e of [P.sw, P.hi]) await addMem(mkt, e)
  const t15 = String(d15.id ?? r15.legacy_id)
  await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND json_extract(data, '$.taskId') IN (?, ?)").bind(t15, Number(t15) || t15).run()
  const ck15 = [['Store layout (500–600 sq ft)', '2026-12-11', 'sw'], ['Checklist of everything a store needs', '2026-12-11', 'sw'], ['Pamphlets', '2026-12-12', 'hi'], ['Banners', '2026-12-12', 'hi'], ['Store board', '2026-12-12', 'hi'], ['Merchandising', '2026-12-12', 'sw'], ['Box design + supplier', '2026-12-12', 'hi']]
  for (let k = 0; k < ck15.length; k++) await legacyPut(env, 'task_checklist', { taskId: r15.legacy_id, title: ck15[k][0], done: 0, pos: k, due: ck15[k][1], assignee_emp: P[ck15[k][2]] ? P[ck15[k][2]].id : null, createdAt: nowIso() })
  if (P.sw) await pushNewTask(env, { title: '6 · Franchise Store Layout', due: '2026-12-12', assignee_emp: P.sw.id, id: 'aman-dec-T15' }, 'Darshan sir')
  // 10 · FD Target 20: Mohin owns, with Aman
  d17.title = '10 · FD Target 20 — 20 franchise branches by 31 Dec'; d17.updatedAt = nowIso()
  if (P.mo) { d17.assignee_emp = P.mo.id; d17.assigneeId = P.mo.legacy_id ?? null }
  d17.jp = { ...(d17.jp || {}), pj: 'pj_franchise', withEmp: P.am ? [P.am.id] : [], forNames: [], tags: [...new Set([...(d17.jp?.tags || []), 'Franchise plan'])] }
  d17.tags = [...(d17.tags || []).filter((t) => t && t.n !== 'Franchise plan'), ...TAG]
  d17.notes = String(d17.notes || '').replace(/\n\nAssigned:[\s\S]*$/, '') + '\n\nMohin owns this with Aman; lead calling and meetings continue every day until 31 Dec.\n\nWho: Mohin, Aman'
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d17), r17.legacy_id).run()
  for (const e of [P.mo, P.am]) await addMem(ally, e)
  if (P.mo) { const t17 = String(d17.id ?? r17.legacy_id); const { results: c17 } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'task_checklist' AND json_extract(data, '$.taskId') IN (?, ?)").bind(t17, Number(t17) || t17).all()
    for (const c of c17) { const x = JSON.parse(c.data); if (/FDM/.test(String(x.title || '')) || !x.assignee_emp) { x.title = String(x.title || '').replace(/\s*\(FDM(, Aman)?\)/, (m, a) => a ? ' (Mohin, Aman)' : ''); x.assignee_emp = P.mo.id; await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(JSON.stringify(x), c.legacy_id).run() } } }
  // replaced by the plan above: old "Franchise Onboarding" (T16) and "Franchise Panel" (T14)
  for (const cid of ['aman-dec-T16', 'aman-dec-T14']) { const r = await get(cid); if (!r) continue; const d = JSON.parse(r.data); d.deleted = true; d.status = 'Closed'; d.closedAt = nowIso(); d.updatedAt = nowIso()
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() }
  return true
}

// 7 Dec 2026 7:17 pm (Darshan): no serial numbers in the franchise task titles; order is by due date
export async function franchiseTitleClean(env, nowIso) {
  const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND (json_extract(data, '$.cid') LIKE 'fd-%' OR json_extract(data, '$.cid') IN ('aman-dec-T15', 'aman-dec-T17'))").all()
  for (const r of results) { const d = JSON.parse(r.data), t = String(d.title || '').replace(/^\d+\s*·\s*/, ''); if (t === d.title) continue
    d.title = t; d.updatedAt = nowIso(); await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() }
  return true
}

// 7 Dec 2026 8:50 pm (Darshan): projects have an owner + deadline. Franchise Development → owner Aman, 31 Dec.
export async function franchiseOwner(env, nowIso) {
  const am = await env.DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Aman%' ORDER BY id LIMIT 1").first(); if (!am) return false
  const r = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first(); if (!r) return false
  const cur = JSON.parse(r.data), p = (cur.tkProj || []).find((x) => x.id === 'pj_franchise'); if (!p) return false
  p.ownEmp = am.id; delete p.own; p.due = '2026-12-31'; p.goal = p.goal || '20 JDAC franchise branches live in Pune by 31 Dec'; p.st = p.st || 'Active'
  cur.updatedAt = nowIso(); cur.updatedBy = 'Darshan Soni'
  await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'team_settings' AND legacy_id = 'main'").bind(JSON.stringify(cur)).run()
  return true
}

// 7 Dec 2026 9 pm (Darshan): no per-project tick list any more — strip old member lists from projects
export async function projectTicksOff(env, nowIso) {
  const r = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first(); if (!r) return true
  const cur = JSON.parse(r.data); let ch = false
  for (const p of cur.tkProj || []) if (p.m) { delete p.m; ch = true }
  if (ch) { cur.updatedAt = nowIso(); await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'team_settings' AND legacy_id = 'main'").bind(JSON.stringify(cur)).run() }
  return true
}

// 7 Dec 2026 9:45 pm (Darshan): teams = departments only; projects = cross-team missions only.
// • Bahiram + GovaaBazaar are not teams → their tasks go to the doer's own team; teams archived.
// • Alliances = Darshan, Nameera, Aman only; others' tasks there go to their own team (project stays).
// • XENMAG team gets the whole Marketing team.
// • Projects kept: Franchise Development, Regional Carriers, Business Development (owner Aman, 31 Dec).
//   Christmas campaign cancelled → its tasks deleted. Everything else (General, One Campaign, Vendor, Bahiram, Goa…)
//   becomes plain team tasks. Goa reconciliation → Accounts team.
export async function restructure7Dec(env, legacyPut, nowIso) {
  const DB = env.DB, all = async (tbl) => (await DB.prepare('SELECT legacy_id, data FROM legacy_records WHERE tbl = ?').bind(tbl).all()).results.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) }))
  const put = (tbl, x) => DB.prepare('UPDATE legacy_records SET data = ? WHERE tbl = ? AND legacy_id = ?').bind(JSON.stringify(x.d), tbl, x.rid).run()
  const emps = (await DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1').all()).results
  const E = (re) => emps.find((e) => re.test(e.name))
  const da = E(/^darshan/i), nm = E(/^nam(e|i)e?ra/i), am = E(/^aman/i)
  const P = await all('projects'), live = P.filter((x) => !/archiv|closed/i.test(String(x.d.status || '')))
  const T = (re) => live.find((x) => re.test(String(x.d.name || '').trim()))
  const bah = T(/^bahiram/i), gb = T(/^govaa/i), ally = T(/^alliances/i), xen = T(/^xenmag/i), mkt = T(/^marketing/i), acc = T(/^accounts?\b/i)
  const tid = (x) => x ? (Number(x.rid) || x.rid) : null, same = (a, b) => a != null && b != null && String(a) === String(b)
  let M = await all('project_members')
  const gone = [bah, gb].filter(Boolean)
  const skip = new Set([...gone, ally, xen, T(/^admin$/i)].filter(Boolean).map((x) => String(x.rid)))
  const order = [/^marketing/i, /^accounts?/i, /^operation/i, /^cse/i, /^hr/i, /^it/i, /^warehouse/i]
  const home = (empId) => { if (empId == null) return tid(mkt); const mine = M.filter((m) => same(m.d.emp_id, empId)).map((m) => String(m.d.projectId)).filter((id) => !skip.has(id))
    const C = live.filter((x) => mine.includes(String(x.rid))); for (const re of order) { const f = C.find((x) => re.test(x.d.name)); if (f) return tid(f) } return C.length ? tid(C[0]) : tid(mkt) }
  const tasks = await all('tasks')
  // 1 · Bahiram + GovaaBazaar teams → tasks to the doer's team, team archived
  for (const g of gone) {
    for (const t of tasks) if (!t.d.deleted && same(t.d.projectId, g.rid)) { t.d.projectId = home(t.d.assignee_emp); t.d.updatedAt = nowIso(); await put('tasks', t) }
    g.d.status = 'Archived'; g.d.archivedAt = nowIso(); await put('projects', g)
  }
  // 2 · Alliances = Darshan, Nameera, Aman
  if (ally) {
    const keepIds = [da, nm, am].filter(Boolean).map((e) => String(e.id))
    for (const m of M) if (same(m.d.projectId, ally.rid) && !keepIds.includes(String(m.d.emp_id))) await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'project_members' AND legacy_id = ?").bind(m.rid).run()
    M = await all('project_members')
    for (const e of [da, nm, am].filter(Boolean)) if (!M.some((m) => same(m.d.projectId, ally.rid) && same(m.d.emp_id, e.id))) await legacyPut(env, 'project_members', { projectId: tid(ally), personId: e.legacy_id ?? null, emp_id: e.id, role: 'Member', createdAt: nowIso() })
    for (const t of tasks) if (!t.d.deleted && same(t.d.projectId, ally.rid) && t.d.assignee_emp != null && !keepIds.includes(String(t.d.assignee_emp))) { t.d.projectId = home(t.d.assignee_emp); t.d.updatedAt = nowIso(); await put('tasks', t) }
  }
  // 3 · XENMAG gets the Marketing team
  if (xen && mkt) { M = await all('project_members'); for (const m of M.filter((m) => same(m.d.projectId, mkt.rid)))
    if (!M.some((x) => same(x.d.projectId, xen.rid) && same(x.d.emp_id, m.d.emp_id))) await legacyPut(env, 'project_members', { projectId: tid(xen), personId: m.d.personId ?? null, emp_id: m.d.emp_id, role: 'Member', createdAt: nowIso() }) }
  // 4 · projects: only the three of Aman
  const r = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first()
  const cur = r ? JSON.parse(r.data) : {}, KEEP = ['pj_franchise', 'pj_regional', 'pj_bizdev']
  const xmas = (cur.tkProj || []).filter((x) => /christmas/i.test(String(x.n || ''))).map((x) => x.id)
  cur.tkProj = (cur.tkProj || []).filter((x) => KEEP.includes(x.id))
  for (const x of cur.tkProj) { if (am && !x.ownEmp) { x.ownEmp = am.id; delete x.own } x.due = x.due || '2026-12-31'; x.st = x.st || 'Active'; delete x.m }
  cur.updatedAt = nowIso(); cur.updatedBy = 'Darshan Soni'
  if (r) await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'team_settings' AND legacy_id = 'main'").bind(JSON.stringify(cur)).run()
  for (const t of await all('tasks')) {
    if (t.d.deleted) continue
    const pj = t.d.jp && t.d.jp.pj; let ch = false
    if (pj && xmas.includes(pj)) { t.d.deleted = true; t.d.status = 'Closed'; t.d.closedAt = nowIso(); ch = true }
    else if (pj && !KEEP.includes(pj)) { delete t.d.jp.pj; ch = true }
    if (acc && /goa/i.test(String(t.d.title || '')) && /reconcil/i.test(String(t.d.title || '')) && !same(t.d.projectId, acc.rid)) { t.d.projectId = tid(acc); ch = true }
    if (ch) { t.d.updatedAt = nowIso(); await put('tasks', t) }
  }
  return true
}

// 7 Dec 2026 10:20 pm: a panel bug stripped the project from tasks (jp.pj). Put back the projects of the December
// plan tasks (Franchise / Regional / Business Development) from their source rows.
export async function restoreProjectLinks(env, nowIso, ROWS, PJ) {
  const keep = { 'Franchise Development': 'pj_franchise', 'Regional Carriers': 'pj_regional', 'Business Development': 'pj_bizdev' }
  const want = {}
  for (const r of ROWS || []) if (!r.par && r.pj && keep[r.pj]) want['aman-dec-' + r.id] = keep[r.pj]
  const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks'").all()
  for (const r of results) {
    const d = JSON.parse(r.data); if (d.deleted) continue
    const cid = String(d.cid || ''), pj = want[cid] || (/^fd-/.test(cid) || cid === 'franchise-creative-kit' ? 'pj_franchise' : null)
    if (!pj || (d.jp && d.jp.pj === pj)) continue
    d.jp = { ...(d.jp || {}), pj }; d.updatedAt = nowIso()
    await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
  }
  return true
}

// 8 Dec 2026 00:15 (Darshan): the task window showed "Regional Carriers" for tasks with no project (dropdown had no
// "None"), and it got saved on some tasks. Only the four carrier tasks of the December plan belong to Regional Carriers.
export async function regionalUnlink(env, nowIso) {
  const ok = new Set(['aman-dec-T3', 'aman-dec-T4', 'aman-dec-T5', 'aman-dec-T6'])
  const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.jp.pj') = 'pj_regional'").all()
  for (const r of results) { const d = JSON.parse(r.data); if (ok.has(String(d.cid || ''))) continue; delete d.jp.pj; d.updatedAt = nowIso()
    await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() }
  return true
}

// 8 Dec 2026 11:12 (Darshan): Vendor Development (local vendors in Pune) is Aman's 4th project — restored, removed by
// mistake on 7 Dec. Regional Carriers (ACPL etc.) stays separate.
export async function restoreVendorPj(env, nowIso, ROWS) {
  const DB = env.DB
  const am = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Aman%' ORDER BY id LIMIT 1").first()
  const r = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first(); if (!r) return false
  const cur = JSON.parse(r.data); cur.tkProj = Array.isArray(cur.tkProj) ? cur.tkProj : []
  let p = cur.tkProj.find((x) => x.id === 'pj_vendor')
  if (!p) { p = { id: 'pj_vendor', n: 'Vendor Development', team: 'ally', teams: ['ally', 'smm', 'it', 'acc'], co: 'log', by: 'darshan', at: '2026-12-05' }; cur.tkProj.push(p) }
  p.n = 'Vendor Development'; p.due = p.due || '2026-12-31'; p.goal = p.goal || '50+ local vendors in Pune onboarded by 31 Dec'; p.st = 'Active'; if (am) { p.ownEmp = am.id; delete p.own }
  cur.updatedAt = nowIso(); cur.updatedBy = 'Darshan Soni'
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'team_settings' AND legacy_id = 'main'").bind(JSON.stringify(cur)).run()
  const want = new Set((ROWS || []).filter((x) => !x.par && x.pj === 'Vendor Development').map((x) => 'aman-dec-' + x.id))
  const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks'").all()
  for (const row of results) { const d = JSON.parse(row.data); if (d.deleted || !want.has(String(d.cid || ''))) continue
    if (d.jp && d.jp.pj === 'pj_vendor') continue; d.jp = { ...(d.jp || {}), pj: 'pj_vendor' }; d.updatedAt = nowIso()
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), row.legacy_id).run() }
  return true
}

// 8 Dec 2026 11:22 (Darshan): Himanshu works in both Marketing and IT/Tech teams.
export async function himanshuTeams(env, legacyPut, nowIso) {
  const DB = env.DB
  const e = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first(); if (!e) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const teams = P.map((r) => ({ id: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && /^(marketing|it\b|it\/|it tech)/i.test(String(x.d.name || '').trim()))
  const { results: M } = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'project_members'").all()
  const have = new Set(M.map((r) => { const d = JSON.parse(r.data); return String(d.projectId) + ':' + d.emp_id }))
  for (const t of teams) { const pid = Number(t.id) || t.id; if (have.has(String(pid) + ':' + e.id)) continue
    await legacyPut(env, 'project_members', { projectId: pid, personId: e.legacy_id ?? null, emp_id: e.id, role: 'Member', createdAt: nowIso() }) }
  return true
}

// 8 Dec 2026 11:40 (Darshan): our IT work is done by XENMAG → IT/Tech team merges into XENMAG.
// All IT/Tech tasks move to XENMAG, the IT/Tech team is archived, projects that listed IT now list XENMAG.
// Himanshu stays in Marketing + XENMAG. People who only got into IT through tasks are not added to XENMAG.
export async function mergeItIntoXenmag(env, legacyPut, nowIso) {
  const DB = env.DB
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const live = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')))
  const it = live.find((x) => /^it\b/i.test(String(x.d.name || '').trim())), xen = live.find((x) => /^xenmag/i.test(String(x.d.name || '').trim()))
  if (!xen) return false
  const xid = Number(xen.rid) || xen.rid
  if (it) {
    const { results: T } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks'").all()
    for (const r of T) { const d = JSON.parse(r.data); if (String(d.projectId) !== String(it.rid)) continue; d.projectId = xid; d.updatedAt = nowIso()
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() }
    it.d.status = 'Archived'; it.d.archivedAt = nowIso(); it.d.mergedInto = 'XENMAG'
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'projects' AND legacy_id = ?").bind(JSON.stringify(it.d), it.rid).run()
  }
  const hi = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first()
  if (hi) { const m = await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'project_members' AND CAST(json_extract(data, '$.projectId') AS TEXT) = ? AND json_extract(data, '$.emp_id') = ?").bind(String(xid), hi.id).first()
    if (!m) await legacyPut(env, 'project_members', { projectId: xid, personId: hi.legacy_id ?? null, emp_id: hi.id, role: 'Member', createdAt: nowIso() }) }
  const r = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first()
  if (r) { const cur = JSON.parse(r.data); let ch = false
    for (const p of cur.tkProj || []) { if (Array.isArray(p.teams) && p.teams.includes('it')) { p.teams = [...new Set(p.teams.map((k) => k === 'it' ? 'xenmag' : k))]; ch = true } if (p.team === 'it') { p.team = 'xenmag'; ch = true } }
    if (ch) { cur.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'team_settings' AND legacy_id = 'main'").bind(JSON.stringify(cur)).run() } }
  return true
}

// 8 Dec — four IT Team tasks for Nayan (+ Krisam), due 9–12 Dec
export async function itTasks8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'it-wa'").first()) return true
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const xen = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || ''))).find((x) => /^xenmag/i.test(String(x.d.name || '').trim()))
  if (!xen) return false
  const xid = Number(xen.rid) || xen.rid
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ny = await emp('Nayan%'), kr = await emp('Krisam%') || await emp('Krisham%')
  for (const e of [ny, kr]) { if (!e) continue
    const m = await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'project_members' AND CAST(json_extract(data, '$.projectId') AS TEXT) = ? AND json_extract(data, '$.emp_id') = ?").bind(String(xid), e.id).first()
    if (!m) await legacyPut(env, 'project_members', { projectId: xid, personId: e.legacy_id ?? null, emp_id: e.id, role: 'Member', createdAt: nowIso() }) }
  const forNames = [ny ? null : 'Nayan', kr ? null : 'Krisam'].filter(Boolean)
  const TAG = [{ n: 'IT', c: '#1F3780' }]
  const mk = async (cid, title, due, notes, subs) => {
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-09', due, notes: notes + '\n\nWho: Nayan, Krisam',
      projectId: xid, assigneeId: ny ? ny.legacy_id ?? null : null, assignee_emp: ny ? ny.id : null, cid, tags: TAG,
      jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['IT'], st: 'To do', withEmp: kr ? [kr.id] : [], ...(forNames.length ? { forNames } : {}) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: subs[k], done: 0, pos: k, due, assignee_emp: ny ? ny.id : null, createdAt: nowIso() })
    for (const e of [ny, kr]) if (e) await pushNewTask(env, { title, due, assignee_emp: e.id, id: cid }, 'Darshan sir')
  }
  await mk('it-wa', 'Connect WhatsApp to the JDAC Tracker', '2026-12-09',
    'Connect our company WhatsApp number to the Tracker so the team can send and receive WhatsApp messages from inside the Tracker, and customers/leads who message us land in the Tracker automatically.\n\nScope:\n• Choose the route — Meta WhatsApp Cloud API directly or an approved partner (BSP); compare cost per conversation and setup effort.\n• Register and verify the business number (Meta Business verification, display name).\n• Incoming WhatsApp messages show in the Tracker (chat / CRM lead) against the right customer or lead.\n• Staff can reply from the Tracker; the message goes out from the company number.\n• Approved message templates for common messages (enquiry reply, quote sent, task alerts).\n• Test end to end with 2–3 staff before handing over.\n\nDone when: a message sent to our WhatsApp number appears in the Tracker and a reply from the Tracker reaches the customer.',
    ['Choose provider (Meta Cloud API / BSP) — cost + setup compared', 'Business number registered and verified', 'Incoming messages land in the Tracker (chat / CRM lead)', 'Reply from the Tracker goes out on WhatsApp', 'Message templates submitted and approved', 'End-to-end test with 2–3 staff'])
  await mk('it-call', 'Buy a calling service and add calling inside the Tracker', '2026-12-10',
    'Buy a business calling (cloud telephony) service and connect it to the Tracker so staff can call customers, leads and vendors directly from the app, with every call logged.\n\nScope:\n• Compare providers (e.g. Exotel, Knowlarity, MyOperator, Tata Tele) — cost per minute, monthly rent, virtual number, call recording, API for integration. Share the comparison with Darshan sir before buying.\n• Buy the chosen plan and a company virtual number.\n• Click-to-call from a lead / contact / task in the Tracker (web and phone app); the call connects through the company number, not the staff member\'s personal number.\n• Every call is logged on the lead/contact: who called, when, duration, recording link.\n• Test with 2–3 staff.\n\nDone when: a staff member taps Call in the Tracker, the customer sees the company number, and the call log + recording appear on that lead.',
    ['Compare providers — cost, number, recording, API', 'Comparison approved by Darshan sir', 'Plan + virtual number bought', 'Click-to-call from leads / contacts in web + app', 'Call log + recording saved on the lead', 'Test with 2–3 staff'])
  await mk('it-mail', 'Connect our mail server — company email inside the Tracker', '2026-12-11',
    'Connect the company mail server to the Tracker so every employee sends and receives company email inside the Tracker instead of using Gmail.\n\nScope:\n• Collect the mail server and domain details (IMAP/SMTP host, ports, SSL, DNS records — SPF, DKIM, DMARC) from the current provider.\n• Each employee\'s company mailbox linked to their Tracker login.\n• Inbox, read, reply, compose and attachments work in the Tracker Mail section (web and phone app).\n• Mail passwords / tokens stored securely on the server — never visible in the app.\n• Sent mail delivered without landing in spam (check SPF/DKIM).\n• Test with 3 staff, then roll out to everyone.\n\nDone when: 3 staff send and receive their company mail only from the Tracker for one full day with no problems.',
    ['Mail server + domain details collected (IMAP/SMTP, DNS)', 'Mailbox linked to each employee login', 'Inbox / reply / compose / attachments working in the Tracker', 'Credentials stored securely on the server', 'SPF / DKIM / DMARC checked — no spam', 'Test with 3 staff, then roll out to all'])
  await mk('it-server', 'Move the Tracker from GitHub to our own server and domain', '2026-12-12',
    'As advised by Krisam, move the JDAC Tracker (website, API and database) off GitHub/the current hosting onto our own cloud server and domain, so company data stays under our control — while keeping the same easy way of changing designs and pushing updates live.\n\nScope:\n• Choose the cloud server (provider, plan, region — India) and the domain/sub-domain for the Tracker; share cost with Darshan sir.\n• Take a full backup of all data before anything is moved.\n• Move the web panel, the API and the database to the new server; copy all data and files.\n• SSL certificate, firewall, daily automatic backups, access only for authorised people.\n• Keep the update flow working: a design or code change is pushed and goes live automatically, as it does today.\n• Point the phone app to the new address (and its live updates).\n• Switch over at a quiet time; check logins, tasks, chat, attendance and files after the move — no data lost.\n\nDone when: everyone uses the Tracker on our own domain, all old data is there, and a design change still goes live the same way.',
    ['Server + domain chosen, cost approved by Darshan sir', 'Full data backup taken', 'Web + API + database moved and data copied', 'SSL, firewall, daily backups set up', 'Update flow (push → live) working on the new server', 'Phone app pointed to the new address', 'Switch-over done — logins, tasks, chat, files checked'])
  return true
}

// 8 Dec 2026 12:54 (Darshan, after the Zenmac meeting): new project "JDAC Tracker" (no company — group-level work),
// team IT (XENMAG), assignees Nayan Zenmac + Krisam Zenmac, deadlines left for Darshan to set.
// Replaces this morning's 4 IT tasks (WhatsApp, calling, mail, server), which are soft-deleted.
export async function trackerProject8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'trk-live'").first()) return true
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const xen = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || ''))).find((x) => /^xenmag|^it team$/i.test(String(x.d.name || '').trim()))
  if (!xen) return false
  const xid = Number(xen.rid) || xen.rid
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ny = await emp('Nayan%'), kr = await emp('Krisam%') || await emp('Krisham%')
  // Show them as "Nayan Zenmac" / "Krisam Zenmac" (only when the name is a single word)
  for (const [e, n] of [[ny, 'Nayan Zenmac'], [kr, 'Krisam Zenmac']]) {
    if (e && !/\s/.test(String(e.name || '').trim())) { await DB.prepare('UPDATE employees SET name = ? WHERE id = ?').bind(n, e.id).run(); e.name = n } }
  for (const e of [ny, kr]) { if (!e) continue
    const m = await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'project_members' AND CAST(json_extract(data, '$.projectId') AS TEXT) = ? AND json_extract(data, '$.emp_id') = ?").bind(String(xid), e.id).first()
    if (!m) await legacyPut(env, 'project_members', { projectId: xid, personId: e.legacy_id ?? null, emp_id: e.id, role: 'Member', createdAt: nowIso() }) }
  // Project "JDAC Tracker" — no company
  const r = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first(); if (!r) return false
  const cur = JSON.parse(r.data); cur.tkProj = Array.isArray(cur.tkProj) ? cur.tkProj : []
  let p = cur.tkProj.find((x) => x.id === 'pj_tracker')
  if (!p) { p = { id: 'pj_tracker', by: 'darshan', at: '2026-12-08' }; cur.tkProj.push(p) }
  Object.assign(p, { n: 'JDAC Tracker', team: 'xenmag', teams: ['xenmag'], co: '', st: 'Active', goal: 'Tracker live on our own server, attendance working for all staff, then WhatsApp, calling, email and meetings inside the Tracker' })
  if (ny) { p.ownEmp = ny.id; delete p.own }
  cur.updatedAt = nowIso(); cur.updatedBy = 'Darshan Soni'
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'team_settings' AND legacy_id = 'main'").bind(JSON.stringify(cur)).run()
  // Old IT tasks from this morning are replaced by this project
  const { results: T } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks'").all()
  for (const row of T) { const d = JSON.parse(row.data); if (d.deleted || !['it-wa', 'it-call', 'it-mail', 'it-server'].includes(String(d.cid || ''))) continue
    d.deleted = true; d.status = 'Closed'; d.closedAt = nowIso(); d.updatedAt = nowIso(); d.replacedBy = 'pj_tracker'
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), row.legacy_id).run() }
  const forNames = [ny ? null : 'Nayan Zenmac', kr ? null : 'Krisam Zenmac'].filter(Boolean)
  const TAG = [{ n: 'IT', c: '#1F3780' }]
  const mk = async (cid, title, pri, notes, subs) => {
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: pri, notes: notes + '\n\nWho: Nayan Zenmac, Krisam Zenmac',
      projectId: xid, assigneeId: ny ? ny.legacy_id ?? null : null, assignee_emp: ny ? ny.id : null, cid, tags: TAG,
      jp: { co: 'none', pj: 'pj_tracker', by: 'darshan', cc: ['darshan'], tags: ['IT'], st: 'To do', withEmp: kr ? [kr.id] : [], ...(forNames.length ? { forNames } : {}) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: subs[k], done: 0, pos: k, assignee_emp: ny ? ny.id : null, createdAt: nowIso() })
    for (const e of [ny, kr]) if (e) await pushNewTask(env, { title, assignee_emp: e.id, id: cid }, 'Darshan sir')
  }
  await mk('trk-live', 'Go live and get attendance working for everyone', 'Urgent',
    'First task for Zenmac. Put the Tracker live on its own server, connected to GitHub so every change we make goes live automatically. Then fix attendance.\n\nAttendance issue: 17 people show "Not started" today and only 2 attendances (with selfie) are coming through, although everyone has clocked in. Find why and fix it so every employee\'s clock-in lands in the Tracker.\n\nDone when: the Tracker runs on our server, a pushed change goes live by itself, and all staff clock-ins show correctly.',
    ['Server set up and connected to GitHub, so changes go live automatically', 'Fix attendance: 17 people "Not started", only 2 attendances coming through'])
  await mk('trk-maps-ta', 'Google Maps and TA (travel allowance) calculation', 'High',
    'Add Google Maps to attendance so we can see where every employee marked attendance today (our team is scattered). For field staff travelling for company work, track the route during the day, count the kilometres and calculate TA from them.\n\nDone when: the attendance page shows a map with each employee\'s clock-in location, and field staff get a daily km count with TA calculated.',
    ['Google Maps on attendance: see where each employee marked attendance', 'Live location for field staff while travelling for company work', 'Daily kilometres counted from the route', 'TA calculated from the kilometres'])
  await mk('trk-crm', 'CRM: WhatsApp and calling number integration', 'High',
    'Get one business number for the CRM that works for both WhatsApp and calls, and connect both inside the Tracker CRM, so we stop depending on Superfone.\n\nWhatsApp: use the official WhatsApp Business (Meta Cloud) API, not unofficial GitHub tools, to avoid the number getting banned. Shared inbox inside the CRM.\nCalling: telephony API connected to the CRM so staff call from the Tracker; every call recorded and logged on the lead. Later this connects to the AI sales agent (Google LLM) that calls new leads and hands genuine ones to the CSEs.\n\nCompare cost (e.g. Wamira ₹20,000/month vs telephony API per minute) and share with Darshan sir before buying.',
    ['WhatsApp integration in the CRM (official API, shared inbox)', 'Calling integration in the CRM (call from Tracker, recording + call log)'])
  await mk('trk-email', 'Email integration', 'Normal',
    'Activate company email on the server and bring it inside the Tracker, so every employee sends and receives mail (e.g. darshan@jdac.in) from the Tracker itself, without logging in to the mail server.\n\nDone when: staff send and receive company mail from the Tracker.',
    ['Activate company mailboxes on the server', 'Send and receive mail inside the Tracker for each employee'])
  await mk('trk-meet', 'Meetings integration (Google Meet)', 'Normal',
    'Integrate Google Meet with the Tracker so every meeting is recorded and analysed properly for everyone: who attended, what was discussed, what was decided and who has to do what. Improve the current simple Meet section in the Tracker as far as possible.\n\nDone when: after a meeting, the recording, attendees, summary and action points are saved in the Tracker under the right project.',
    ['Google Meet connected to the Tracker', 'Every meeting recorded with the list of attendees', 'Meeting analysed: summary, decisions and action points', 'Improve the Meet section in the Tracker'])
  return true
}

// 8 Dec 2026 14:54 (Darshan, after the GovaaBazaar Meta ads review): five Marketing Team tasks, company GovaaBazaar,
// owner Om Parvate (performance marketing), Swapnil + Himanshu on creatives. Christmas = same 6 @ ₹999 offer, Christmas look.
export async function govaaAds8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'gb-ads-offer'").first()) return true
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const mkt = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || ''))).find((x) => /^marketing/i.test(String(x.d.name || '').trim()))
  if (!mkt) return false
  const mid = Number(mkt.rid) || mkt.rid
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const om = await emp('Om Parvate%') || await emp('Om P%'), sw = await emp('Swapnil%'), hi = await emp('Himanshu%')
  if (!om) return false
  const TAG = [{ n: 'Meta ads', c: '#E8772E' }]
  const mk = async (cid, title, pri, start, due, notes, subs, withEmp) => {
    const W = withEmp.filter(Boolean)
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: pri, start, due, notes,
      projectId: mid, assigneeId: om.legacy_id ?? null, assignee_emp: om.id, cid, tags: TAG,
      jp: { co: 'gb', by: 'darshan', cc: ['darshan'], tags: ['Meta ads', 'GovaaBazaar'], st: 'To do', withEmp: W.map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: subs[k][0], done: 0, pos: k, due: subs[k][1] || due, assignee_emp: (subs[k][2] || om).id, createdAt: nowIso() })
    for (const e of [om, ...W]) await pushNewTask(env, { title, due, assignee_emp: e.id, id: cid }, 'Darshan sir')
  }
  await mk('gb-ads-offer', 'GovaaBazaar: offer-focused creatives and new testing campaign', 'High', '2026-12-08', '2026-12-10',
    'In the 7-day trial, the "Buy 6 @ ₹999" offer creative brought the most orders. Build the next round of creatives around that offer and launch a fresh testing campaign.\n\nOm plans the ad sets (same way as the JDAC Logistics ad set plan) and briefs Swapnil and Himanshu; they make the creatives. Better shoot and more creative angles, since CTR is low today.\n\nNumbers now: ₹379 per order today, ₹450–500 average. Target: ₹300 per order (break-even) first, then ₹100.\n\nDone when: new offer creatives are live in a testing campaign and Om shares cost per order daily.',
    [['Ad set plan for the new testing campaign (Om)', '2026-12-09'], ['Creative brief to Swapnil + Himanshu: angles around Buy 6 @ ₹999', '2026-12-09'], ['Shoot + make offer creatives (statics + videos)', '2026-12-10', sw], ['Edit and hand over creatives to Om', '2026-12-10', hi], ['Launch testing campaign', '2026-12-10'], ['Report cost per order daily', '2026-12-15']], [sw, hi])
  await mk('gb-ads-retarget', 'GovaaBazaar: retargeting campaign for add-to-cart users', 'High', '2026-12-08', '2026-12-09',
    '320 people added to cart in the last ~10 days (about 32 a day) but did not buy. Run a retargeting campaign at ₹500/day on them with the offer creative.\n\nDone when: the retargeting campaign is live and its cost per order is reported with the others.',
    [['Custom audience: add-to-cart, no purchase (last 10–30 days)', '2026-12-09'], ['Retargeting ad set at ₹500/day with the offer creative', '2026-12-09'], ['Launch and report cost per order daily', '2026-12-09']], [])
  await mk('gb-ads-bidcap', 'GovaaBazaar: bid cap test campaign', 'High', '2026-12-09', '2026-12-15',
    'Test a bid cap campaign so Meta knows the cost per order we can bear. Do not drop straight to ₹100: start around ₹250–300 per order and step down as creatives and CTR improve (e.g. ₹220 → ₹200 → ₹180 → ₹160).\n\nShare learnings with Darshan sir: at which bid cap orders still come, and how spend behaves.\n\nDone when: results for each bid cap level are compared and the best level is chosen (review on the 15 Dec milestone).',
    [['Set up bid cap campaign starting at ₹250–300 per order', '2026-12-10'], ['Step the cap down level by level as results allow', '2026-12-14'], ['Compare levels and share learnings with Darshan sir', '2026-12-15']], [])
  await mk('gb-ads-xmas', 'GovaaBazaar: Christmas look on the 6 @ ₹999 offer', 'High', '2026-12-10', '2026-12-25',
    'No separate Christmas product or offer: the manufacturer cannot take small orders in the festive rush, and stock taken for Christmas would be stuck with us if orders are low.\n\nRun the SAME offer (Buy 6 @ ₹999) with Christmas-themed creatives and copy, live from 11 Dec until 25 Dec, and take Christmas orders through it.\n\nDone when: Christmas-styled offer creatives are live from 11 Dec and run until 25 Dec.',
    [['Christmas-styled creatives + copy for the 6 @ ₹999 offer', '2026-12-10', sw], ['Christmas creatives live in the campaigns', '2026-12-11'], ['Switch back to regular creatives after 25 Dec', '2026-12-25']], [sw, hi])
  await mk('gb-ads-valentine', 'GovaaBazaar: Valentine\'s Day marketing plan', 'Normal', '2026-12-14', '2026-12-19',
    'Valentine\'s Day is the best next occasion: bouquets and chocolates are ready with us. Make a 1–1.5 month marketing plan with a budget, so the campaign can start early January.\n\nDarshan sir will send the Valentine\'s calendar.\n\nDone when: the plan (campaigns, creatives, timeline, budget) is shared with Darshan sir and approved.',
    [['Get the Valentine\'s calendar from Darshan sir', '2026-12-14'], ['Draft 1–1.5 month plan: campaigns, creatives, timeline', '2026-12-17'], ['Budget for the plan', '2026-12-18'], ['Plan approved by Darshan sir', '2026-12-19']], [sw, hi])
  return true
}

// 8 Dec (Darshan, call): Swapnil's video plan for the week — one task per topic per day, one subtask per video.
const VID_STEPS = '\n\nFor every video:\n• Shoot it properly (good light, steady frame, clean background).\n• Edit properly — cuts, captions, brand look.\n• Audio clean and clear (no noise, level set).\n• Close it: final export in the ad/reel format.\n• Upload the final file to Google Drive and add the Drive link in this task (in the video\'s subtask or as a comment).\n\nDone when: every video below is closed and its Drive link is in this task.'
export async function swapnilVideos8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'sv-bahiram-8dec'").first()) return true
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const mkt = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || ''))).find((x) => /^marketing/i.test(String(x.d.name || '').trim()))
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const sw = await emp('Swapnil%'), hi = await emp('Himanshu%'), om = await emp('Om Parvate%') || await emp('Om P%')
  if (!sw) return false
  const mid = mkt ? (Number(mkt.rid) || mkt.rid) : null
  const TAG = [{ n: 'Daily videos', c: '#0796A6' }]
  const subs = (n, label, due) => Array.from({ length: n }, (_, i) => [`Video ${i + 1} — ${label}: shoot, edit, audio, close + Drive link`, due])
  const mk = async (cid, title, co, pj, day, n, label, notes, withEmp) => {
    if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()) return
    const W = withEmp.filter(Boolean)
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: day, due: day, notes: notes + VID_STEPS + '\n\nWho: ' + [sw, ...W].map((e) => e.name.split(' ')[0]).join(', '),
      projectId: mid, assigneeId: sw.legacy_id ?? null, assignee_emp: sw.id, cid, tags: TAG, qty: n,
      jp: { co, by: 'darshan', cc: ['darshan'], tags: ['Daily videos'], st: 'To do', ...(pj ? { pj } : {}), withEmp: W.map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    const S = subs(n, label, day)
    for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k][0], done: 0, pos: k, due: S[k][1], assignee_emp: sw.id, createdAt: nowIso() })
    await pushNewTask(env, { title, due: day, assignee_emp: sw.id, id: cid }, 'Darshan sir')
  }
  await mk('sv-bahiram-8dec', 'Videos · Tue 8 Dec — Bahiram influencer videos (4): edit + close', 'studios', null, '2026-12-08', 4, 'Bahiram influencer',
    'Swapnil shot the Bahiram videos with 4 influencers on 7 Dec. Today (8 Dec) Swapnil and Himanshu develop all 4 fully and close them — one finished video per influencer.', [hi])
  await mk('sv-franchise-9dec', 'Videos · Wed 9 Dec — Franchise videos (4): shoot + edit + close', 'log', 'pj_franchise', '2026-12-09', 4, 'Franchise',
    'The franchise videos planned today (8 Dec) in the meeting with Om and Darshan sir get shot, edited and closed tomorrow, 9 Dec. Quantity: 4 videos. They go to Om for the Pune franchise campaign, which goes live on 10 Dec.', [om])
  await mk('sv-hr-9dec', 'Videos · Wed 9 Dec — HR Consultancy videos (2)', 'hr', null, '2026-12-09', 2, 'HR Consultancy',
    'Plan and make 2 videos for JDAC HR Consultancy on 9 Dec, alongside the franchise videos. Quantity: 2 videos.', [])
  await mk('sv-gb-10dec', 'Videos · Thu 10 Dec — GovaaBazaar basic set videos (2)', 'gb', null, '2026-12-10', 2, 'GovaaBazaar basic set',
    'Make 2 GovaaBazaar videos about the basic set on 10 Dec. Quantity: 2 videos.', [])
  await mk('sv-comm-10dec', 'Videos · Thu 10 Dec — Community videos (2)', 'studios', null, '2026-12-10', 2, 'Community',
    'If there is room for more videos on 10 Dec after the GovaaBazaar ones, make 2 community videos the same day. Quantity: 2 videos.', [])
  await mk('sv-comm-11dec', 'Videos · Fri 11 Dec — Community videos (4)', 'studios', null, '2026-12-11', 4, 'Community',
    'After the first 2 community videos, make 4 more community videos on 11 Dec. Quantity: 4 videos.', [])
  // the older franchise shoot task is replaced by the 9 Dec task above
  const old = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'fd-video-make'").first()
  if (old) { const d = JSON.parse(old.data); if (!d.deleted) { d.deleted = 1; d.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), old.legacy_id).run() } }
  return true
}

// 8 Dec (Darshan, call): Himanshu — Firebase set up so task alerts reach every employee's phone.
export async function himanshuFirebase8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'hi-firebase'").first()) return true
  const hi = await DB.prepare("SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first(); if (!hi) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const xen = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || ''))).find((x) => /xenmag|zenmeg/i.test(String(x.d.name || '')))
  const title = 'Firebase — task notifications reach every employee\'s phone'
  const due = '2026-12-10'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-09', due,
    notes: 'Set up Firebase so the JDAC employee app gets instant notifications (new task, due today, overdue, messages) on every employee\'s phone.\n\nThe Tracker already has the code for it: the phone app registers itself for alerts, and the server sends them once the Firebase key is added (FCM service account). What is missing is the Firebase project and the key, and every phone being registered.\n\nWhere to check: HR Desk → devices list shows "alerts" on/off for each person.\n\nDone when: every active employee shows alerts ON, and a test notification reaches each phone.\n\nWho: Himanshu',
    projectId: xen ? (Number(xen.rid) || xen.rid) : null, assigneeId: hi.legacy_id ?? null, assignee_emp: hi.id, cid: 'hi-firebase', tags: [{ n: 'Notifications', c: '#2563C9' }],
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['Notifications'], st: 'To do', withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = [['Create the Firebase project for the JDAC employee app', '2026-12-09'], ['Add the Android app in Firebase (google-services) and share the service account key with Darshan sir to put on the server', '2026-12-09'], ['Every employee opens the new app and allows notifications', '2026-12-10'], ['Check HR Desk devices list: alerts ON for every active employee', '2026-12-10'], ['Send a test notification and confirm it reaches each phone', '2026-12-10']]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k][0], done: 0, pos: k, due: S[k][1], assignee_emp: hi.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due, assignee_emp: hi.id, id: 'hi-firebase' }, 'Darshan sir')
  return true
}

// 8 Dec (Darshan, call): Himanshu — HR Consultancy client payment link ₹499 → ₹999.
export async function himanshuHrLink8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'hi-hr-999'").first()) return true
  const hi = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first(); if (!hi) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const xen = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || ''))).find((x) => /xenmag|zenmeg/i.test(String(x.d.name || '')))
  const title = 'HR Consultancy: payment link ₹499 → ₹999'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-09', due: '2026-12-09',
    notes: 'HR Consultancy clients were charged ₹499 through the payment link. The price is now ₹999.\n\nChange the link (and the amount wherever it shows — website, settings, messages that carry the link) so clients pay ₹999.\n\nDone when: the new ₹999 link works end to end and the old ₹499 link is no longer used anywhere.\n\nWho: Himanshu',
    projectId: xen ? (Number(xen.rid) || xen.rid) : null, assigneeId: hi.legacy_id ?? null, assignee_emp: hi.id, cid: 'hi-hr-999', tags: [],
    jp: { co: 'hr', by: 'darshan', cc: ['darshan'], tags: [], st: 'To do', withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Make the new ₹999 payment link', 'Replace the ₹499 link everywhere (website, settings, message templates)', 'Test a payment through the new link', 'Turn off the old ₹499 link']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: '2026-12-09', assignee_emp: hi.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: '2026-12-09', assignee_emp: hi.id, id: 'hi-hr-999' }, 'Darshan sir')
  return true
}

// 8 Dec (Darshan, call): Himanshu — Diwali video pending since Diwali: 1 full video + 4 short clips for the profile page.
export async function himanshuDiwali8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'hi-diwali-clips'").first()) return true
  const hi = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first(); if (!hi) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const mkt = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || ''))).find((x) => /^marketing/i.test(String(x.d.name || '').trim()))
  const title = 'Diwali video — 1 full video + 4 short clips (30–45 sec)'
  const due = '2026-12-10'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-09', due,
    notes: 'Pending since Diwali. The Diwali video is long and has many good moments that show our corporate life — upload-ready pieces are needed for our profile page.\n\nMake exactly 5 videos, no more (do not spend days cutting every possible clip):\n• 1 full Diwali video.\n• 4 short clips — two of about 45 seconds and two of about 30 seconds — each on one strong moment or line.\n\nFor every video: clean edit, captions, good audio, final export. Upload each to Google Drive and add the Drive link in its subtask.\n\nDone when: all 5 videos are in Drive with links here, ready to upload on the profile page.\n\nWho: Himanshu',
    projectId: mkt ? (Number(mkt.rid) || mkt.rid) : null, assigneeId: hi.legacy_id ?? null, assignee_emp: hi.id, cid: 'hi-diwali-clips', tags: [{ n: 'Daily videos', c: '#0796A6' }], qty: 5,
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['Daily videos'], st: 'To do', withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Full Diwali video — edit + close + Drive link', 'Short clip 1 (~45 sec) + Drive link', 'Short clip 2 (~45 sec) + Drive link', 'Short clip 3 (~30 sec) + Drive link', 'Short clip 4 (~30 sec) + Drive link']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due, assignee_emp: hi.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due, assignee_emp: hi.id, id: 'hi-diwali-clips' }, 'Darshan sir')
  return true
}

// 8 Dec (Darshan): video task titles without day/date — the due date (with weekday) shows the day.
export async function videoTitles8Dec(env, nowIso) {
  const DB = env.DB
  const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') LIKE 'sv-%'").all()
  if (!results.length) return false
  for (const r of results) { const d = JSON.parse(r.data); const t = String(d.title || '').replace(/^Videos · \w{3} \d{1,2} Dec — /, '')
    if (t !== d.title) { d.title = t; d.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() } }
  return true
}

// 8 Dec (Darshan): community videos are a Logistics topic.
export async function communityToLog8Dec(env, nowIso) {
  const DB = env.DB
  const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') IN ('sv-comm-10dec', 'sv-comm-11dec')").all()
  if (!results.length) return false
  for (const r of results) { const d = JSON.parse(r.data); d.jp = { ...(d.jp || {}), co: 'log' }; d.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() }
  return true
}

// 8 Dec fix: Himanshu's Firebase + HR link tasks were saved without a team (the IT team is stored as XENMAG or "IT Team") — attach them to it.
export async function himanshuItFix8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const it = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || ''))).find((x) => /xenmag|zenmeg|^it\b|it team/i.test(String(x.d.name || '').trim()))
  if (!it) return false
  const pid = Number(it.rid) || it.rid
  if (!(await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'hi-firebase'").first())) await himanshuFirebase8Dec(env, legacyPut, nowIso)
  if (!(await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'hi-hr-999'").first())) await himanshuHrLink8Dec(env, legacyPut, nowIso)
  const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') IN ('hi-firebase', 'hi-hr-999')").all()
  for (const r of results) { const d = JSON.parse(r.data); if (String(d.projectId) === String(pid) && !d.deleted) continue
    d.projectId = pid; d.deleted = 0; d.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() }
  return results.length > 0
}

// 8 Dec (Aman's visit plan, sent to Darshan): Satara 9 Dec, Pune 10 Dec, Mumbai 11–12 Dec and back — Regional Carriers project.
export async function amanVisits8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'rc-visit-satara'").first()) return true
  const am = await DB.prepare("SELECT id, legacy_id, name FROM employees WHERE active = 1 AND (lower(name) = 'aman' OR lower(name) LIKE 'aman %') ORDER BY id LIMIT 1").first(); if (!am) return false
  const r17 = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'aman-dec-T17'").first()
  const ally = r17 ? JSON.parse(r17.data).projectId : null
  const mk = async (cid, title, start, due, notes, subs) => {
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start, due, notes: notes + '\n\nWho: Aman',
      projectId: ally, assigneeId: am.legacy_id ?? null, assignee_emp: am.id, cid, tags: [{ n: 'Regional visit', c: '#0E7490' }],
      jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['Regional visit'], st: 'To do', pj: 'pj_regional', withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: subs[k][0], done: 0, pos: k, due: subs[k][1], assignee_emp: am.id, createdAt: nowIso() })
    await pushNewTask(env, { title, due, assignee_emp: am.id, id: cid }, 'Darshan sir')
  }
  const steps = (d, place) => [[`Meetings in ${place} as planned`, d], [`Share visit report with Darshan sir (who you met, outcome, next step)`, d]]
  await mk('rc-visit-satara', 'Regional visit — Satara', '2026-12-09', '2026-12-09', 'Aman visits Satara on 9 Dec for the regional carrier work.', steps('2026-12-09', 'Satara'))
  await mk('rc-visit-pune', 'Regional visit — Pune', '2026-12-10', '2026-12-10', 'Aman is in Pune on 10 Dec.', steps('2026-12-10', 'Pune'))
  await mk('rc-visit-mumbai', 'Regional visit — Mumbai (and back)', '2026-12-11', '2026-12-12', 'Aman visits Mumbai on 11–12 Dec and travels back on 12 Dec.', [['Mumbai meetings — day 1', '2026-12-11'], ['Mumbai meetings — day 2, travel back', '2026-12-12'], ['Share visit report with Darshan sir (who you met, outcome, next step)', '2026-12-12']])
  return true
}

// 8 Dec (Darshan): kit links — VRL kit, new carrier kit, franchise kit — into the visit, Carrier Kits and franchise meeting tasks.
const KIT_VRL = 'https://jdacstudios.com/jdac-vrl-kit/', KIT_CAR = 'https://jdacstudios.com/jdac-carrier-kit/', KIT_FR = 'https://jdacstudios.com/jdac-franchise-kit/'
export async function kitLinks8Dec(env, nowIso) {
  const DB = env.DB
  const add = { 'rc-visit-satara': `\n\nMeetings: ACPL (Satara).\nCarrier kit to show: ${KIT_CAR}`,
    'rc-visit-pune': `\n\nCarrier kit: ${KIT_CAR}\nFranchise kit: ${KIT_FR}`,
    'rc-visit-mumbai': `\n\nCarriers: Om Logistics, Safexpress, Shree Maruti, Trackon.\nCarrier kit to show: ${KIT_CAR}`,
    'aman-dec-T3': `\n\nKits ready (links):\n• VRL creative kit: ${KIT_VRL}\n• New carrier kit (ACPL, Mumbai carriers, Prasanna): ${KIT_CAR}`,
    'fd-aman-brief': `\n\nFranchise creative kit: ${KIT_FR}`, 'fd-offline-meet': `\n\nFranchise creative kit to show: ${KIT_FR}` }
  let n = 0
  for (const [cid, txt] of Object.entries(add)) { const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first(); if (!r) continue
    const d = JSON.parse(r.data); if (String(d.notes || '').includes('jdacstudios.com/jdac-')) { n++; continue }
    d.notes = String(d.notes || '').replace(/\n\nWho:[\s\S]*$/, (m) => txt + m) ; if (!d.notes.includes('jdacstudios.com')) d.notes += txt
    d.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run(); n++ }
  return n >= 3
}

// 8 Dec (Darshan): Himanshu (+ Nameera this once) emails ACPL the supporting material before Aman's Satara visit on 9 Dec.
export async function acplMail8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'rc-acpl-mail'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const hi = await emp('Himanshu%'), na = await emp('Nameera%') || await emp('Namira%'); if (!hi) return false
  const r17 = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'aman-dec-T17'").first()
  const ally = r17 ? JSON.parse(r17.data).projectId : null
  const title = 'Email ACPL before Aman\'s Satara visit — carrier kit + supporting material'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-08', due: '2026-12-08',
    notes: 'Aman meets ACPL in Satara tomorrow (9 Dec). Today, send ACPL one email with everything they should see before the meeting: the JDAC carrier kit (https://jdacstudios.com/jdac-carrier-kit/), a short intro of JDAC and the partnership options, and the meeting date/time with Aman\'s contact. Copy Aman and Darshan sir.\n\nThis time Himanshu does it with Nameera ma\'am. From next time, whenever Aman asks for a carrier email like this, Himanshu sends it on his own.\n\nDone when: the email is sent to ACPL and a copy is in the IT/Alliances thread.\n\nWho: Himanshu, Nameera',
    projectId: ally, assigneeId: hi.legacy_id ?? null, assignee_emp: hi.id, cid: 'rc-acpl-mail', tags: [{ n: 'Regional visit', c: '#0E7490' }],
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['Regional visit'], st: 'To do', pj: 'pj_regional', withEmp: na ? [na.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = [['Get the ACPL contact email from Aman', hi], ['Draft the email: intro, carrier kit link, options, meeting details', hi], ['Check the draft', na || hi], ['Send to ACPL — cc Aman and Darshan sir', hi]]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k][0], done: 0, pos: k, due: '2026-12-08', assignee_emp: S[k][1].id, createdAt: nowIso() })
  for (const e of [hi, na].filter(Boolean)) await pushNewTask(env, { title, due: '2026-12-08', assignee_emp: e.id, id: 'rc-acpl-mail' }, 'Darshan sir')
  return true
}

// 8 Dec (Darshan, call): Aman's visits corrected — VRL today (as planned), ACPL Satara 9 Dec, Mumbai 10–11 Dec
// (no Pune visit). Mumbai: one task per carrier meeting, all on 10 Dec (Aman moves any delayed one to 11 Dec).
// Each visit waits on Himanshu's prep task the day before: carrier page + kit verified and sent to Aman.
export async function amanVisitsFix8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'rc-prep-mumbai'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const am = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (lower(name) = 'aman' OR lower(name) LIKE 'aman %') ORDER BY id LIMIT 1").first(), hi = await emp('Himanshu%')
  if (!am || !hi) return false
  const get = (cid) => DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()
  const r17 = await get('aman-dec-T17'), ally = r17 ? JSON.parse(r17.data).projectId : null
  const upd = async (r, f) => { const d = JSON.parse(r.data); f(d); d.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() }
  // no Pune visit; the single Mumbai task is replaced by one task per meeting
  for (const cid of ['rc-visit-pune', 'rc-visit-mumbai']) { const r = await get(cid); if (r) await upd(r, (d) => { d.deleted = 1 }) }
  const TAG = [{ n: 'Regional visit', c: '#0E7490' }], KIT = 'https://jdacstudios.com/jdac-carrier-kit/'
  const mk = async (cid, who, title, day, notes, subs, dep, withEmp) => {
    if (await get(cid)) return
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: day, due: day, notes,
      projectId: ally, assigneeId: who.legacy_id ?? null, assignee_emp: who.id, cid, tags: TAG,
      jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['Regional visit'], st: 'To do', pj: 'pj_regional', withEmp: (withEmp || []).map((e) => e.id), ...(dep ? { dep: [dep] } : {}) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: subs[k], done: 0, pos: k, due: day, assignee_emp: who.id, createdAt: nowIso() })
    await pushNewTask(env, { title, due: day, assignee_emp: who.id, id: cid }, 'Darshan sir')
  }
  // Himanshu's prep tasks (the day before each visit)
  await mk('rc-prep-acpl', hi, 'Prep for Aman\'s ACPL visit — carrier page + kit verified and sent to Aman', '2026-12-08',
    `Aman meets ACPL in Satara on 9 Dec. Today: open the carrier kit (${KIT}) and the ACPL carrier page, check every link, detail and number, fix anything wrong, then send the final links to Aman.\n\nAman's visit task waits on this one — it must be done the day before.\n\nWho: Himanshu`,
    ['Check the carrier kit link and ACPL page — all links, details, numbers', 'Fix anything wrong', 'Send the final links to Aman'])
  await mk('rc-prep-mumbai', hi, 'Prep for Aman\'s Mumbai meetings — carrier pages + kits for 4 carriers, verified and sent to Aman', '2026-12-09',
    `Aman meets 4 carriers in Mumbai on 10 Dec: Safexpress, Om Logistics, Trackon Logistics, Shree Maruti Courier. By 9 Dec: a carrier page and kit ready for each, every link checked, final links sent to Aman.\nCarrier kit: ${KIT}\n\nThe 4 meeting tasks wait on this one — it must be done the day before.\n\nWho: Himanshu`,
    ['Safexpress — page + kit checked', 'Om Logistics — page + kit checked', 'Trackon Logistics — page + kit checked', 'Shree Maruti Courier — page + kit checked', 'Send all final links to Aman'])
  // Satara visit waits on the ACPL prep
  const sat = await get('rc-visit-satara'); if (sat) await upd(sat, (d) => { d.title = 'ACPL Logistics meeting — Satara'; d.jp = { ...(d.jp || {}), dep: ['rc-prep-acpl'] } })
  // Mumbai: one meeting task per carrier, all on 10 Dec
  for (const [k, n] of [['safex', 'Safexpress'], ['om', 'Om Logistics'], ['trackon', 'Trackon Logistics'], ['maruti', 'Shree Maruti Courier']])
    await mk('rc-meet-' + k, am, `${n} meeting — Mumbai`, '2026-12-10',
      `Aman meets ${n} in Mumbai (Mumbai visit 10–11 Dec). Planned for 10 Dec — if it slips, move the due date to 11 Dec.\nCarrier kit to show: ${KIT}\n\nWaits on Himanshu's prep task (pages + kits ready on 9 Dec).\n\nWho: Aman`,
      [`Meeting with ${n}`, 'Share outcome with Darshan sir (who you met, interest, next step)'], 'rc-prep-mumbai')
  return true
}

// 8 Dec (Darshan, call): AI sales agent voice calls (Superfone) — trial with the team 8–9 Dec, live 10 Dec as first level on all calls. CSE team.
export async function salesAgent8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'cse-sales-agent'").first()) return true
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const cse = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || ''))).find((x) => /^cse/i.test(String(x.d.name || '').trim()))
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Darshan%' ORDER BY id LIMIT 1").first()
  const title = 'AI sales agent on Superfone — team trial, fix mistakes, go live 10 Dec'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-08', due: '2026-12-10',
    notes: 'The AI sales agent voice call is ready on Superfone. Before it goes live, test it with our own team and fix what it gets wrong.\n\n8–9 Dec (development + trial): the agent calls every team member\'s mobile; everyone notes what went wrong (wrong answers, tone, missing info, call flow). Discuss the mistakes with the whole CSE team and the Operations team, and fix them.\n\n10 Dec (go live): every incoming call is handled first by the AI sales agent; the team takes over after it.\n\nDone when: the agent is live on 10 Dec as the first level on all calls.',
    projectId: cse ? (Number(cse.rid) || cse.rid) : null, assigneeId: da ? da.legacy_id ?? null : null, assignee_emp: da ? da.id : null, cid: 'cse-sales-agent', tags: [{ n: 'AI sales agent', c: '#7C3AED' }],
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['AI sales agent'], st: 'To do', withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = [['Trial calls: the agent calls every team member\'s mobile', '2026-12-08'], ['Everyone lists the mistakes they heard', '2026-12-08'], ['Discussion with the CSE team + Operations team', '2026-12-09'], ['Fix the agent (answers, flow, tone)', '2026-12-09'], ['Final test call', '2026-12-09'], ['Go live: all calls handled first by the AI sales agent', '2026-12-10']]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k][0], done: 0, pos: k, due: S[k][1], assignee_emp: da ? da.id : null, createdAt: nowIso() })
  return true
}

// 8 Dec: everyone in the CSE + Operations teams (Neetu, Mohin…) is on the AI sales agent task; Om Adsul has left — never added.
export async function salesAgentPeople8Dec(env, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'cse-sales-agent'").first(); if (!r) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const pids = new Set(P.map((x) => ({ id: String(x.legacy_id), d: JSON.parse(x.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && /^(cse|operation|ops)/i.test(String(x.d.name || '').trim())).map((x) => x.id))
  const { results: M } = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'project_members'").all()
  const ids = new Set(M.map((x) => JSON.parse(x.data)).filter((m) => pids.has(String(m.projectId)) && m.emp_id != null).map((m) => m.emp_id))
  for (const q of ['Neetu%', 'Mohin%']) { const e = await DB.prepare('SELECT id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first(); if (e) ids.add(e.id) }
  const { results: E } = await DB.prepare('SELECT id, name, active FROM employees').all()
  const ok = E.filter((e) => ids.has(e.id) && Number(e.active) === 1 && !/^om adsul/i.test(String(e.name || '')) && !/^darshan/i.test(String(e.name || ''))).map((e) => e.id)
  const d = JSON.parse(r.data); d.jp = { ...(d.jp || {}), withEmp: ok }; d.notes = String(d.notes || '').replace(/\n\nWho:[\s\S]*$/, '') + '\n\nWho: ' + E.filter((e) => ok.includes(e.id)).map((e) => String(e.name).split(' ')[0]).join(', ')
  d.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
  for (const id of ok) await pushNewTask(env, { title: d.title, due: d.due, assignee_emp: id, id: 'cse-sales-agent' }, 'Darshan sir')
  return true
}

// 8 Dec (Darshan, call): Vendor Development kick-off meeting the day Aman is back in Pune (12 Dec).
export async function vendorMeet8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'vd-kickoff'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const am = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (lower(name) = 'aman' OR lower(name) LIKE 'aman %') ORDER BY id LIMIT 1").first()
  const om = await emp('Om Parvate%') || await emp('Om P%'), sw = await emp('Swapnil%'), ba = await emp('Balaji%'), da = await emp('Darshan%')
  const own = am || da; if (!own) return false
  const r = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'aman-dec-T18'").first()
  const pid = r ? JSON.parse(r.data).projectId : null
  const W = [da, om, sw, ba].filter((e) => e && e.id !== own.id)
  const title = 'Vendor Development meeting with Aman — videos, campaign, links, Balaji\'s calling + market visits'
  const day = '2026-12-12'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: day, due: day,
    notes: 'Meeting the day Aman is back in Pune. With Darshan sir, Om, Swapnil, Balaji and Aman.\n\nAgenda:\n1. What vendor videos we make (Om + Swapnil).\n2. How the Vendor Development project runs and how we explain it to vendors (the explanation process).\n3. Which links/pages are needed and who builds each one.\n4. Create the tasks for this team in the tracker, then start executing.\n5. Launch the vendor campaign.\n\nPlan after the meeting:\n• Balaji filters the campaign leads.\n• Balaji calls every vendor by phone for 3 days.\n• Then Balaji and Aman go to the market for 3 days and meet more vendors in person.\n\nGoal: 20 vendors live in Pune by 31 Dec.\n\nWho: Aman, Darshan sir, Om, Swapnil, Balaji',
    projectId: pid, assigneeId: own.legacy_id ?? null, assignee_emp: own.id, cid: 'vd-kickoff', tags: [{ n: 'Vendor plan', c: '#B54708' }],
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['Vendor plan'], st: 'To do', pj: 'pj_vendor', withEmp: W.map((e) => e.id), ...(ba ? {} : { forNames: ['Balaji'] }) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Agree which vendor videos to make', 'Agree the project flow + how we explain it to vendors', 'List the links/pages needed and who builds each', 'Create the tasks for this team', 'Campaign launch date fixed', 'Balaji: 3 days of vendor calls, then 3 days of market visits with Aman']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: day, assignee_emp: own.id, createdAt: nowIso() })
  for (const e of [own, ...W]) await pushNewTask(env, { title, due: day, assignee_emp: e.id, id: 'vd-kickoff' }, 'Darshan sir')
  return true
}

// 8 Dec (Darshan): Nameera's daily morning workload check in the admin panel — company → project → team → each employee.
export async function nameeraCheck8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'na-daily-check'").first()) return true
  const na = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Nameera%' OR name LIKE 'Namira%') ORDER BY id LIMIT 1").first(); if (!na) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const adm = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || ''))).find((x) => /^admin/i.test(String(x.d.name || '').trim()))
  const title = 'Every morning: team workload check — company, project, team, then each person'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'Daily', priority: 'High', start: '2026-12-09', due: '2026-12-09',
    notes: 'Every morning, in the admin panel (Tasks), check that work is moving and nobody is overloaded.\n\nCheck flow, in this order:\n1. Company-wise — Tasks → 🏢 Company: one company at a time (JDAC Logistics, HR Consultancy, GovaaBazaar, Jupiter, Studios). What is moving, what is late, what is stuck?\n2. Project-wise — 📁 Projects: each project (Franchise, Vendor Development, Regional Carriers…). Is every project on track for its goal and deadline?\n3. Team-wise — the team picker at the top: each team\'s board. Anything stuck or overdue?\n4. Person-wise — Menu → Today (Who\'s doing what) and My work → pick the person: how much each employee has today and this week.\n\nIf someone has too much (several tasks on the same day, many overdue): talk to that person first, then move a due date, split the task, or hand part of it to someone with less work. Write the reason in the task.\n\nIf something is stuck or late with no reason written: ask the person and note it in the task.\n\nDone each day when: all four checks are done and any overload is fixed or flagged to Darshan sir.',
    projectId: adm ? (Number(adm.rid) || adm.rid) : null, assigneeId: na.legacy_id ?? null, assignee_emp: na.id, cid: 'na-daily-check', tags: [{ n: 'Daily check', c: '#24408E' }],
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['Daily check'], st: 'To do', withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Company-wise check (all 5 companies)', 'Project-wise check (each project vs goal + deadline)', 'Team-wise check (each team board: stuck / overdue)', 'Person-wise check (Today + My work for each employee)', 'Fix overload: talk to the person, move dates / split / re-assign, note why', 'Flag anything serious to Darshan sir']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: '2026-12-09', assignee_emp: na.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: '2026-12-09', assignee_emp: na.id, id: 'na-daily-check' }, 'Darshan sir')
  return true
}

// 8 Dec (Darshan, team call): leave policy 1 paid leave/month from 1 Jan 2027 (carry forward, lapses at year end);
// revised appointment letters signed by every active employee at month end; Snehal first finds the PF/ESI enrolment
// format + monthly cost with Rachit (retainer) by 15 Dec — the appointment-letter task waits on it.
export async function hrPolicy8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'hr-reappoint'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const na = await emp('Nameera%') || await emp('Namira%'), sn = await emp('Snehal%'), da = await emp('Darshan%')
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const live = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')))
  const pidOf = (re) => { const x = live.find((p) => re.test(String(p.d.name || '').trim())); return x ? (Number(x.rid) || x.rid) : null }
  const hr = pidOf(/^hr\b/i), acc = pidOf(/^accounts?\b/i)
  const own = na || da; if (!own) return false
  const { results: E } = await DB.prepare("SELECT id, name FROM employees WHERE active = 1 AND (status IS NULL OR status = '' OR status = 'Active') AND (exit_date IS NULL OR exit_date = '') AND role != 'developer' ORDER BY name").all()
  const staff = E.filter((e) => !/^(darshan|nayan|krisam|krishna|sameer|om adsul)/i.test(String(e.name || '')))
  const TAG = [{ n: 'HR policy', c: '#6E0F7A' }]
  const mk = async (cid, who, title, pid, co, start, due, notes, subs, dep, withEmp) => {
    if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()) return
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start, due, notes, projectId: pid,
      assigneeId: who.legacy_id ?? null, assignee_emp: who.id, cid, tags: TAG,
      jp: { co, by: 'darshan', cc: ['darshan'], tags: ['HR policy'], st: 'To do', withEmp: (withEmp || []).filter(Boolean).map((e) => e.id), ...(dep ? { dep } : {}) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: subs[k][0], done: 0, pos: k, due: subs[k][1], assignee_emp: (subs[k][2] || who).id, createdAt: nowIso() })
    await pushNewTask(env, { title, due, assignee_emp: who.id, id: cid }, 'Darshan sir')
  }
  // 1 · Snehal: PF/ESI with Rachit, by 15 Dec
  if (sn) await mk('acc-pf-esi', sn, 'PF / ESI enrolment — format + monthly cost from Rachit, by 15 Dec', acc, 'log', '2026-12-09', '2026-12-15',
    'Meet Rachit (our retainer) on Google Meet and understand how we enrol the company and employees in PF and ESI: the process, documents, timelines and what it costs.\n\nThen explain it to Darshan sir with a simple formula: how much the company will pay every month (per employee and in total) if he approves.\n\nIf it is feasible, PF/ESI starts together with the new leave policy from 1 Jan 2027, in the revised appointment letters. The appointment-letter task waits on this one.\n\nDone when: Darshan sir has the format and the monthly cost, and has said yes or no.\n\nWho: Snehal',
    [['Google Meet with Rachit — PF/ESI enrolment format + documents', '2026-12-12'], ['Monthly cost formula: per employee + company total', '2026-12-14'], ['Explain to Darshan sir and get approval (yes / no)', '2026-12-15']], null, [])
  // 2 · Leave policy (HR team)
  await mk('hr-leave-policy', own, 'Leave policy: 1 paid leave per month from 1 Jan 2027 — write into the HR policy', hr, 'hr', '2026-12-09', '2026-12-20',
    'Agreed in the team discussion on 8 Dec: every employee gets 1 paid leave per month (asked for 1.75; the company gives 1). Unused leave carries forward month to month but lapses at year end (December). Starts 1 Jan 2027.\n\nWrite it into the company HR policy so it goes into the revised appointment letters.\n\nDone when: the clause is written, approved by Darshan sir and ready for the letters.\n\nWho: Nameera',
    [['Write the leave clause: 1/month, carry forward, lapses in December, from 1 Jan 2027', '2026-12-15'], ['Add it to the HR policy document', '2026-12-18'], ['Approved by Darshan sir', '2026-12-20', da]], null, [])
  // 3 · Revised appointment letters — every active employee (HR team), waits on 1 + 2
  await mk('hr-reappoint', own, 'Revised appointment letters — every employee signs at month end (team programme)', hr, 'hr', '2026-12-21', '2026-12-31',
    'At month end, every active employee signs a revised appointment letter, in a short team programme.\n\nIn the programme, remind everyone of:\n• the notice period\n• next year\'s holidays\n• our company policies\n• the new 1 paid leave per month from 1 Jan 2027 (carries forward, lapses at year end)\n• PF / ESI, if Darshan sir approves it\nand get the video/content consent signed.\n\nWaits on: the leave policy and Snehal\'s PF/ESI cost (by 15 Dec).\n\nDone when: every employee below has signed and the signed letters are filed.\n\nWho: HR team',
    [['Final letter draft (leave clause + PF/ESI if approved)', '2026-12-24'], ['Programme date fixed + everyone told', '2026-12-26'], ['Programme: notice period, holidays 2027, policies, 1 leave/month, video consent', '2026-12-31'],
      ...staff.map((e) => [`${e.name} — revised letter signed`, '2026-12-31'])], ['hr-leave-policy', ...(sn ? ['acc-pf-esi'] : [])], [])
  return true
}

// 8 Dec (Darshan): two cost calculators by 15 Dec, both before the month-end appointment letters:
// Nameera — paid/casual/sick leave cost; Snehal — PF/ESI cost. Leave policy decided by 15 Dec too.
export async function costCalcs8Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'hr-leave-calc'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const na = await emp('Nameera%') || await emp('Namira%'), sn = await emp('Snehal%'), da = await emp('Darshan%')
  const get = (cid) => DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()
  const pidOf = async (cid) => { const r = await get(cid); return r ? JSON.parse(r.data).projectId : null }
  const hr = await pidOf('hr-leave-policy'), acc = await pidOf('acc-pf-esi')
  const TAG = [{ n: 'HR policy', c: '#6E0F7A' }]
  const mk = async (cid, who, title, pid, co, notes, subs) => {
    if (!who || await get(cid)) return
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-09', due: '2026-12-15', notes, projectId: pid,
      assigneeId: who.legacy_id ?? null, assignee_emp: who.id, cid, tags: TAG, jp: { co, by: 'darshan', cc: ['darshan'], tags: ['HR policy'], st: 'To do', withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: subs[k][0], done: 0, pos: k, due: subs[k][1], assignee_emp: (subs[k][2] || who).id, createdAt: nowIso() })
    await pushNewTask(env, { title, due: '2026-12-15', assignee_emp: who.id, id: cid }, 'Darshan sir')
  }
  await mk('hr-leave-calc', na || da, 'Leave cost calculator — paid / casual / sick leave: what it adds to yearly CTC', hr, 'hr',
    'Build a calculator Darshan sir can play with: if we give paid leave (casual + sick) of X days per month (try 1, 1.75, 2), how much does it cost the company?\n\nIt must show: today\'s monthly salary bill and yearly CTC; the cost of the leave (per day = monthly salary ÷ working days); the new yearly CTC; the difference (₹ and %). Use the real salaries of every active employee. Leave carries forward but lapses in December — so also show the cost if only part of the leave is actually taken.\n\nA ready calculator page was made to start from — fill in the real salaries.\n\nDone when: Darshan sir has seen the numbers and decided the leave days per month, before 15 Dec.\n\nWho: Nameera',
    [['Put every active employee\'s monthly salary in the calculator', '2026-12-11'], ['Show the cost for 1, 1.75 and 2 days per month', '2026-12-12'], ['Walk Darshan sir through it — decision on leave days', '2026-12-15', da]])
  await mk('acc-pf-esi-calc', sn, 'PF / ESI cost calculator — monthly + yearly cost to the company', acc, 'log',
    'After the meeting with Rachit, put the PF/ESI rules into a calculator Darshan sir can play with: for every active employee, the company\'s PF share (12% of PF wages up to the ceiling, plus EDLI and admin charges) and ESI share (3.25% of gross for those earning up to ₹21,000), per month and per year, and the employee\'s own deductions.\n\nConfirm with Rachit: the current PF wage ceiling (₹25,000 from 17 Sep 2026), what counts as PF wages (basic + DA) in our salary structure, and whether we must register now or can choose.\n\nA ready calculator page was made to start from — fill in the real salaries.\n\nDone when: Darshan sir has seen the monthly and yearly cost and decided, before 15 Dec.\n\nWho: Snehal',
    [['Confirm rules + PF wage definition with Rachit', '2026-12-12'], ['Put every employee\'s salary in the calculator', '2026-12-13'], ['Walk Darshan sir through it — yes / no on PF + ESI', '2026-12-15', da]])
  const lp = await get('hr-leave-policy'); if (lp) { const d = JSON.parse(lp.data); d.due = '2026-12-15'; d.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), lp.legacy_id).run() }
  const ra = await get('hr-reappoint'); if (ra) { const d = JSON.parse(ra.data); const dep = new Set([...(d.jp?.dep || []), 'hr-leave-calc', 'acc-pf-esi-calc']); d.jp = { ...(d.jp || {}), dep: [...dep] }; d.notes = String(d.notes || '').replace('Waits on: the leave policy and Snehal\'s PF/ESI cost (by 15 Dec).', 'Waits on (all by 15 Dec): the leave policy, Nameera\'s leave cost calculator, Snehal\'s PF/ESI meeting and PF/ESI cost calculator. Once those are decided, HR prepares everything for the month-end programme.'); d.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), ra.legacy_id).run() }
  return true
}

// 9 Dec (Darshan, voice): Himanshu — redo the HR Consultancy WhatsApp messages to clients in the same good format as the Gmail emails; new clause + changed plan. Doubts → Snehal B (HR recruiter).
export async function himanshuHrWhatsapp9Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'hi-hr-wa-format'").first()) return true
  const hi = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first(); if (!hi) return false
  const sb = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Snehal%' AND (lower(coalesce(designation,'')) LIKE '%recruit%' OR lower(coalesce(department,'')) LIKE '%hr%') ORDER BY id LIMIT 1").first()
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const xen = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || ''))).find((x) => /xenmag|zenmeg/i.test(String(x.d.name || '')))
  const title = 'HR Consultancy: new WhatsApp message format for clients (same as Gmail)'
  const due = '2026-12-10'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-09', due,
    notes: 'The WhatsApp messages we send to HR Consultancy clients need a new, clean, professional format — the same look and content as the emails we send clients on Gmail.\n\nWhat changed:\n• A new clause has been added (Darshan sir will brief you).\n• The HR Consultancy plan has changed — the messages must show the new plan.\n\nDoubts: ask Snehal (HR recruiter).\n\nDone when: the new WhatsApp templates are ready, checked against the Gmail version, approved by Darshan sir, and in use.',
    projectId: xen ? (Number(xen.rid) || xen.rid) : null, assigneeId: hi.legacy_id ?? null, assignee_emp: hi.id, cid: 'hi-hr-wa-format', tags: [],
    jp: { co: 'hr', by: 'darshan', cc: ['darshan'], tags: [], st: 'To do', withEmp: sb ? [sb.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Get the new clause and the new plan from Darshan sir', 'Copy the Gmail client email format into WhatsApp templates', 'Add the new clause and the new plan', 'Check with Snehal (HR recruiter) if anything is unclear', 'Send to Darshan sir for approval, then use it for clients']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due, assignee_emp: hi.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due, assignee_emp: hi.id, id: 'hi-hr-wa-format' }, 'Darshan sir')
  return true
}

// 9 Dec (Darshan): Snehal Z is Accounts only — take her out of the HR team (an older step had put her there).
// Being given an HR task never makes anyone a member of the HR team.
export async function snehalZOutOfHr9Dec(env) {
  const DB = env.DB
  const { results: pr } = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'projects'").all()
  const hr = pr.map((r) => JSON.parse(r.data)).filter((p) => /^hr\b|human resource/i.test(String(p.name || '').trim()) && !/consult/i.test(String(p.name || '')))
  const sz = await DB.prepare("SELECT id FROM employees WHERE name LIKE 'Snehal Z%' OR (name LIKE 'Snehal%' AND (department LIKE '%ccount%' OR designation LIKE '%ccount%')) ORDER BY id LIMIT 1").first()
  if (!hr.length || !sz) return true
  for (const p of hr) await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'project_members' AND json_extract(data, '$.emp_id') = ? AND CAST(json_extract(data, '$.projectId') AS TEXT) = ?").bind(sz.id, String(p.id)).run()
  return true
}

// 10 Dec — Darshan's day plan (his own tasks, due today)
export async function dayPlan10Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'dp10-ai'").first()) return true
  const ds = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Darshan%' ORDER BY id LIMIT 1").first()
  if (!ds) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const T = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const team = (re) => { const x = T.find((t) => re.test(String(t.d.name || '').trim())); return x ? (Number(x.rid) || x.rid) : null }
  const cse = team(/^cse/i), ops = team(/^ops|operation/i), ally = team(/alliance/i)
  const D = '2026-12-10'
  const mk = async (cid, title, pid, pri, notes, subs, pj) => {
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: pri, start: D, due: D, notes, projectId: pid, assigneeId: ds.legacy_id ?? null, assignee_emp: ds.id, cid,
      jp: { co: 'log', by: 'darshan', st: 'To do', ...(pj ? { pj } : {}) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: subs[k], done: 0, pos: k, due: D, assignee_emp: ds.id, createdAt: nowIso() })
  }
  await mk('dp10-ai', 'Today\'s focus: AI sales agent — finish fixes and go live', cse, 'High',
    'Main focus for the day. Close the team-trial mistakes on the AI sales agent (Superfone) and take it live.',
    ['Go through the mistakes the team heard', 'Fix answers, flow and tone', 'Final test call', 'Go live'])
  await mk('dp10-orders', 'GOVAA orders — are today\'s orders packed and dispatched?', ops, 'Normal',
    'Get a short update: which orders are packed, which are dispatched today, and anything stuck.',
    ['Packed today', 'Dispatched today', 'Anything stuck — why'])
  await mk('dp10-train', 'Start operations training for the team', ops, 'Normal',
    'Begin training the team on how operations work.', ['Decide who attends', 'Cover the day-to-day operations flow', 'Plan the next sessions'])
  await mk('dp10-cse', 'CSE: add all the options and check each one works', cse, 'Normal',
    'Make sure every option the CSE team uses is added and working.', ['List every option CSEs need', 'Add the missing ones', 'Test each one works'])
  await mk('dp10-fr', 'Franchise shoot — start franchising aggressively', ally, 'High',
    'Do the shoot to kick off an aggressive franchise push.', ['Plan the shoot (script, location, people)', 'Shoot', 'Edit and post', 'Start franchise outreach'], 'pj_franchise')
  return true
}

// 10 Dec (Darshan): AI sales agent "Priya" training — 2 tasks for Neetu, Balaji, Imran, Mohin (CSE team, tag AI sales agent)
export async function salesAgentTrain10Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'priya-rec'").first()) return true
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const cse = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^cse/i.test(String(x.d.name || '').trim()))
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ppl = (await Promise.all(['Neetu%', 'Balaji%', 'Imran%', 'Mohin%'].map(emp))).filter(Boolean)
  if (!ppl.length) return false
  const main = ppl[0], first = (e) => String(e.name).split(' ')[0]
  const TAG = [{ n: 'AI sales agent', c: '#7C3AED' }]
  const intro = 'Our AI agent (Priya) on Superfone is live and calling leads. She learns only from our 6 training documents, so we have to keep improving them.\n\nPart of: AI sales agent on Superfone.'
  const mk = async (cid, title, type, due, pri, notes, sub) => {
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type, priority: pri, start: '2026-12-10', due, notes: notes + '\n\nWho: ' + ppl.map(first).join(', '),
      projectId: cse ? (Number(cse.rid) || cse.rid) : null, assigneeId: main.legacy_id ?? null, assignee_emp: main.id, cid, tags: TAG,
      jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['AI sales agent'], st: 'To do', withEmp: ppl.slice(1).map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < ppl.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: first(ppl[k]) + ' — ' + sub, done: 0, pos: k, due, assignee_emp: ppl[k].id, createdAt: nowIso() })
    for (const e of ppl) await pushNewTask(env, { title, due, assignee_emp: e.id, id: cid }, 'Darshan sir')
  }
  await mk('priya-rec', 'AI sales agent (Priya): send your 5 best past call recordings', 'One-time', '2026-12-12', 'High',
    intro + '\n\nTask 1 — Your best past recordings (by this Saturday, 12 Dec)\nFrom your call history of the last 4 months, pick 5 important calls each:\n• a booking you closed\n• a tough objection you handled\n• a household or shifting call\n• a rate negotiation\n• a complaint\n\nDownload each recording and write a short note:\n• Recording name:\n• Why it\'s important: (1–2 lines, simple words)\n• What the customer asked:\n• How you handled it:\n\nSend everything in our group by 7 PM. 🙏',
    '5 recordings + notes')
  await mk('priya-test', 'AI sales agent (Priya): 2 test calls every day + note her mistakes', 'Daily', '2026-12-10', 'High',
    intro + '\n\nTask 2 — Daily test calls (2 per person per day)\nCall Priya as a customer with real everyday problems: rates, pincode, household items, an urgent pickup, a delay complaint, payment, "call me tomorrow".\n\nAfter each call, note:\n• What you asked:\n• Where she went wrong: (wrong rate, wrong info, repeated herself, didn\'t collect details)\n• What she should have said:\n\nSend everything in our group by 7 PM daily. 🙏',
    '2 test calls + notes, sent by 7 PM')
  return true
}

// 10 Dec (Darshan): Superfone support questions — Admin task for Darshan + Nameera; update posted on the CSE AI sales agent task
export async function superfoneQs10Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'superfone-qs'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ds = await emp('Darshan%'), na = await emp('Nameera%') || await emp('Namira%')
  if (!ds) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const adm = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^admin/i.test(String(x.d.name || '').trim()))
  const Q = [
    ['Live pricing', 'How can the AI fetch approximate rates from jdac.in during a call (API, webhook or formula)?'],
    ['Pincode check', 'How can it check live whether a pincode is serviceable?'],
    ['Call transfer', 'Does our CSE get the call summary before picking up? In one test the transfer dropped — why?'],
    ['WhatsApp messages', 'Can the AI send free quick messages to existing users whose 24-hour window is open, and use a template only for new users? How do we set this up?'],
    ['CRM auto-update', 'How does the AI update our campaign tags, customer segment and lead stage after each call? How do we give it the rules?'],
    ['Auto-tagging', 'Can we give it keywords to tag leads directly, e.g. "trial" → Irrelevant, "not interested" → Lost?'],
    ['Follow-ups', 'If a customer says "call tomorrow", how does the AI tell our CSE, or does it make the follow-up call itself?'],
    ['Recordings', 'Where can we find the AI call recordings and transcripts, and can we download them in bulk?'],
    ['WhatsApp AI chat', 'Can the same AI agent also chat with customers on WhatsApp — answer rates and queries and collect booking details, like on calls?']]
  const notes = 'Why: we get 150–200 Meta leads a day (CTA → WhatsApp / calls) but only 6–10 turn into orders. Plan: the AI sales agent calls every lead instantly, and our CSEs get the call details before they call the customer — so CRM lead stage, tags and follow-ups must update automatically.\n\nAsk Superfone customer support these 9 questions (sent on WhatsApp on 10 Dec), get the steps or set up a quick call, and note each answer here:\n\n' + Q.map((q, i) => `${i + 1}. ${q[0]}: ${q[1]}`).join('\n') + '\n\nWho: Darshan, Nameera'
  const title = 'Superfone support: get answers on AI sales agent setup (9 questions)'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-10', due: '2026-12-11', notes,
    projectId: adm ? (Number(adm.rid) || adm.rid) : null, assigneeId: ds.legacy_id ?? null, assignee_emp: ds.id, cid: 'superfone-qs', tags: [{ n: 'AI sales agent', c: '#7C3AED' }],
    jp: { co: 'log', by: 'darshan', tags: ['AI sales agent'], st: 'To do', withEmp: na ? [na.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  for (let k = 0; k < Q.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: `${Q[k][0]} — ${Q[k][1]}`.slice(0, 240), done: 0, pos: k, due: '2026-12-11', assignee_emp: na ? na.id : ds.id, createdAt: nowIso() })
  if (na) await pushNewTask(env, { title, due: '2026-12-11', assignee_emp: na.id, id: 'superfone-qs' }, 'Darshan sir')
  /* update on the CSE team's AI sales agent task, so the whole team sees it in its chat */
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'cse-sales-agent'").first()
  if (r) {
    const d = JSON.parse(r.data); d.jp = d.jp || {}; const log = Array.isArray(d.jp.log) ? d.jp.log : []
    if (!log.some((m) => m && m.id === 'm-sf-10dec')) {
      log.push({ id: 'm-sf-10dec', k: 'msg', by: 'darshan', d: '2026-12-10', at: '12:40', t: 'Update — Priya (our AI agent on Superfone) is live and calling leads. We get 150–200 Meta leads a day but only 6–10 orders, so Priya calls every lead instantly and you get the call details before you call.\n\nYour part: 2 new tasks for Neetu, Balaji, Imran, Mohin — (1) your 5 best past call recordings with notes by Saturday, (2) 2 test calls to Priya every day, mistakes noted, in the group by 7 PM.\n\nNameera and I are getting answers from Superfone on live rates, pincode check, call transfer + summary, WhatsApp, CRM lead stage / tags and follow-ups. 🙏' })
      d.jp.log = log; d.updatedAt = nowIso()
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
    }
  }
  return true
}

// 10 Dec (Darshan, voice): Aman is with ACPL today, Mumbai tomorrow (3 meetings). Darshan is not in Pune on Saturday,
// so Aman stays in Mumbai on Sat 12 Dec too and does any other Mumbai meetings; the Pune meetings with Aman move to Mon 14 Dec.
export async function amanMumbaiSat10Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'rc-mumbai-sat'").first()) return true
  const am = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (lower(name) = 'aman' OR lower(name) LIKE 'aman %') ORDER BY id LIMIT 1").first()
  const get = (cid) => DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()
  const move = async (cid, day, note, title) => {
    const r = await get(cid); if (!r) return; const d = JSON.parse(r.data); if (/^(done|completed)$/i.test(String(d.status || ''))) return
    d.start = day; d.due = day; if (title) d.title = title; d.notes = note + '\n\n' + String(d.notes || ''); d.updatedAt = nowIso()
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
    const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(d.id ?? r.legacy_id)).all()
    for (const c of results) { const x = JSON.parse(c.data); if (x.done) continue; if (x.due && x.due < day) { x.due = day; await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(JSON.stringify(x), c.legacy_id).run() } }
  }
  const why = 'Moved to Mon 14 Dec (Darshan sir, 10 Dec): Darshan sir is not in Pune on Saturday, so Aman stays in Mumbai on 12 Dec and comes to Pune on Monday.'
  await move('vd-kickoff', '2026-12-14', why)
  await move('fd-aman-brief', '2026-12-14', why, '4 · Brief + discussion with Aman (Aman in Pune, Mon 14 Dec)')
  const own = am; if (!own) return true
  const r0 = await get('rc-visit-mumbai'), pid = r0 ? JSON.parse(r0.data).projectId : null
  const title = 'Stay in Mumbai on Sat 12 Dec — fix more Mumbai meetings'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-11', due: '2026-12-12',
    notes: 'Darshan sir is not in Pune on Saturday, so there is no need to come back on 12 Dec. Stay in Mumbai on Saturday too and use the day for any other meetings in Mumbai (carriers, vendors, franchise or business partners).\n\nCome to Pune on Monday 14 Dec — the Vendor Development meeting and the franchise brief with Mohin are moved to Monday.',
    projectId: pid, assigneeId: own.legacy_id ?? null, assignee_emp: own.id, cid: 'rc-mumbai-sat', tags: [{ n: 'Regional visit', c: '#0E7490' }],
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['Regional visit'], st: 'To do' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = [['After the 3 meetings on Fri 11 Dec, list who else you can meet in Mumbai', '2026-12-11'], ['Book Saturday meetings and tell Darshan sir the plan', '2026-12-11'], ['Saturday meetings in Mumbai', '2026-12-12'], ['Share the outcome of every meeting with Darshan sir (who, interest, next step)', '2026-12-12'], ['Back in Pune on Mon 14 Dec', '2026-12-14']]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k][0], done: 0, pos: k, due: S[k][1], assignee_emp: own.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: '2026-12-12', assignee_emp: own.id, id: 'rc-mumbai-sat' }, 'Darshan sir')
  return true
}

// 10 Dec (Darshan): Nameera finds a good hotel for Aman (breakfast included) — due tomorrow
export async function nameeraAmanHotel10Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'na-aman-hotel'").first()) return true
  const na = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Nameera%' ORDER BY id LIMIT 1").first(); if (!na) return false
  const am = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND (lower(name) = 'aman' OR lower(name) LIKE 'aman %') ORDER BY id LIMIT 1").first()
  const title = 'Book a good hotel for Aman in Mumbai — breakfast included'
  const due = '2026-12-11'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-10', due,
    notes: 'Aman stays in Mumbai for his meetings on Fri 11 and Sat 12 Dec and comes back to Pune on Mon 14 Dec. Find a good hotel for him — clean, safe, well rated, breakfast included, close to his meeting areas. Confirm the exact nights and area with Aman first.\n\nShortlist 2–3 options with price per night, then book the one Darshan sir approves and send the booking details to Aman.',
    projectId: null, assigneeId: na.legacy_id ?? null, assignee_emp: na.id, cid: 'na-aman-hotel', tags: [{ n: 'Travel', c: '#0E7490' }],
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['Travel'], st: 'To do', withEmp: am ? [am.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Confirm nights + meeting area with Aman', 'Shortlist 2–3 good hotels with breakfast included (price per night, rating)', 'Get Darshan sir\'s OK', 'Book it and send the booking to Aman']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due, assignee_emp: na.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due, assignee_emp: na.id, id: 'na-aman-hotel' }, 'Darshan sir')
  return true
}

// 10 Dec (Darshan, voice): Aman comes to Pune on Sunday — the hotel is a budget stay near Swargate for 15–20 days, breakfast included.
// Plus: Marketing plans Bahiram group (combo) orders from Ketan's input; Himanshu builds the combo-deal landing page.
export async function hotelBahiram10Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'bh-combo-plan'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const na = await emp('Nameera%'), om = await emp('Om Parvate%') || await emp('Om P%'), sw = await emp('Swapnil%'), hi = await emp('Himanshu%')
  // 1 · hotel → Pune, Swargate
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'na-aman-hotel'").first()
  if (r) {
    const d = JSON.parse(r.data)
    d.title = 'Find a budget stay for Aman near Swargate, Pune — 15–20 days, breakfast included'
    d.notes = 'Aman comes to Pune on Sunday and needs a place to stay for 15–20 days. Search Google for 2–3 small, decent hotels / guest houses near Swargate with a low cost. Call them and ask: "We need a room for 15–20 days — what is your best monthly / long-stay price, with breakfast included?"\n\nIt should be clean and safe. Share the shortlist with prices with Darshan sir, then book the one he approves before Sunday and send the details to Aman.'
    d.due = '2026-12-11'; d.updatedAt = nowIso()
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
    const tk = String(d.id ?? r.legacy_id)
    await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(tk).run()
    const S = ['Google: 2–3 small hotels / guest houses near Swargate with a low cost', 'Call each: price for 15–20 days, breakfast included', 'Share the shortlist with prices with Darshan sir', 'Book the approved one before Sunday + send details to Aman']
    for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: r.legacy_id, title: S[k], done: 0, pos: k, due: '2026-12-11', assignee_emp: na ? na.id : null, createdAt: nowIso() })
  }
  // 2 · Bahiram group orders — marketing plan, then Himanshu's combo landing page
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const mkt = P.map((x) => ({ rid: x.legacy_id, d: JSON.parse(x.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || ''))).find((x) => /^marketing/i.test(String(x.d.name || '').trim()))
  const mid = mkt ? (Number(mkt.rid) || mkt.rid) : null, TAG = [{ n: 'Bahiram', c: '#B54708' }]
  const mk = async (cid, own, withE, title, start, due, notes, steps, dep) => {
    if (!own) return null
    const W = withE.filter((e) => e && e.id !== own.id)
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start, due, notes, projectId: mid, assigneeId: own.legacy_id ?? null, assignee_emp: own.id, cid, tags: TAG,
      jp: { co: 'studios', by: 'darshan', cc: ['darshan'], tags: ['Bahiram'], st: 'To do', withEmp: W.map((e) => e.id), ...(dep ? { dep: [dep] } : {}) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: steps[k][0], done: 0, pos: k, due: steps[k][1], assignee_emp: (steps[k][2] || own).id, createdAt: nowIso() })
    for (const e of [own, ...W]) await pushNewTask(env, { title, due, assignee_emp: e.id, id: cid }, 'Darshan sir')
    return tid
  }
  const lead = om || sw || hi
  const t1 = await mk('bh-combo-plan', lead, [sw, hi], 'Bahiram: plan for group (combo) orders — from Ketan\'s details', '2026-12-10', '2026-12-12',
    'Ketan from the Bahiram team will share the details for group orders (combo deals). The marketing team plans the full group-order offer on that: which combos, prices, who it is for, how people order and pay, and how we promote it.\n\nThis plan is what Himanshu uses to build the combo-deal landing page.',
    [['Get the group-order / combo details from Ketan (Bahiram)', '2026-12-11'], ['Plan the combos: items, prices, minimum quantity, who it is for', '2026-12-11'], ['Order + payment flow: how a customer books a combo, start to finish', '2026-12-12'], ['Promotion plan for the combos', '2026-12-12'], ['Plan approved by Darshan sir → hand to Himanshu', '2026-12-12']])
  await mk('bh-combo-site', hi, [lead], 'Bahiram: combo-deal landing page — customers can book combo orders end to end', '2026-12-12', '2026-12-15',
    'Build a good-looking landing page (website) for the Bahiram combo deals from the marketing plan. A customer must be able to choose a combo, book it and complete the whole process on the page (details, quantity, payment / confirmation), and the order must reach us.',
    [['Page design from the approved combo plan', '2026-12-13'], ['Combo choice + booking form (details, quantity)', '2026-12-14'], ['Payment / confirmation step — the whole process completes', '2026-12-14'], ['Test a full booking on phone + laptop', '2026-12-15'], ['Darshan sir approves → page live', '2026-12-15']],
    'bh-combo-plan')
  return true
}

// 11 Dec (Darshan): Nameera's morning workload check becomes a daily repeating task — no due date, comes back fresh
// every day (the panel resets status + subtasks each morning). Subtasks: company, project, team and overdue-wise checks.
export async function naDailyRepeat11Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'na-daily-check'").first()
  if (!r) return true
  const d = JSON.parse(r.data), na = d.assignee_emp || null
  d.title = 'Daily: team workload check'
  d.type = 'Daily'; d.status = 'To do'; d.due = '2026-12-11'; d.start = null; d.updatedAt = nowIso()
  d.jp = { ...(d.jp || {}), rep: 'daily', repDay: '2026-12-11', st: 'To do' }
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
  await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(d.id ?? r.legacy_id)).run()
  if (String(d.id ?? r.legacy_id) !== String(r.legacy_id)) await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(r.legacy_id)).run()
  const S = ['Company-wise check', 'Project-wise check', 'Team-wise check', 'Overdue-wise check']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: r.legacy_id, title: S[k], done: 0, pos: k, assignee_emp: na, createdAt: nowIso() })
  return true
}

// 11 Dec: the daily-check update ran more than once → repeated subtasks. Keep one of each, in order.
export async function naDailyDedupe11Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'na-daily-check'").first()
  if (!r) return true
  const d = JSON.parse(r.data), ids = [...new Set([String(r.legacy_id), String(d.id ?? r.legacy_id)])]
  for (const k of ids) await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(k).run()
  const S = ['Company-wise check', 'Project-wise check', 'Team-wise check', 'Overdue-wise check']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: r.legacy_id, title: S[k], done: 0, pos: k, assignee_emp: d.assignee_emp || null, createdAt: nowIso() })
  return true
}

// 12 Dec (Darshan): two tasks for Nameera today — AI sales agent training with Neetu + Imran; Zolo booking
export async function nameera12Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'n12-priya'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const na = await emp('Nameera%') || await emp('Namira%'), ne = await emp('Neetu%'), im = await emp('Imran%')
  if (!na) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const T = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const team = (re) => { const x = T.find((t) => re.test(String(t.d.name || '').trim())); return x ? (Number(x.rid) || x.rid) : null }
  const D = '2026-12-12'
  const mk = async (cid, title, pid, notes, subs, withE, tags) => {
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D, notes, projectId: pid, assigneeId: na.legacy_id ?? null, assignee_emp: na.id, cid,
      tags: (tags || []).map((n) => ({ n, c: '#7C3AED' })), jp: { co: 'log', by: 'darshan', cc: ['darshan'], st: 'To do', tags: tags || [], withEmp: withE.map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: subs[k][0], done: 0, pos: k, due: D, assignee_emp: (subs[k][1] || na).id, createdAt: nowIso() })
    for (const e of [na, ...withE]) await pushNewTask(env, { title, due: D, assignee_emp: e.id, id: cid }, 'Darshan sir')
  }
  const two = [ne, im].filter(Boolean)
  await mk('n12-priya', 'AI sales agent (Priya): training today with Neetu and Imran', team(/^cse/i),
    'Important — today. Start the AI sales agent training with Neetu and Imran together and keep updating Priya through the day.\n\n• Neetu and Imran keep sending their call recordings to Nameera all day (best past calls + today\'s test calls with Priya).\n• Nameera updates Priya\'s training (the 6 training documents) from those recordings — today, not later.\n• Talk to the Superfone customer executive to understand exactly how we train and update the agent, and follow that.\n\nWho: Nameera, Neetu, Imran',
    [['Start the training session with Neetu and Imran', na], ['Talk to the Superfone customer executive — how do we train and update Priya?', na],
     ...(ne ? [['Neetu — keep sending recordings to Nameera today', ne]] : []), ...(im ? [['Imran — keep sending recordings to Nameera today', im]] : []),
     ['Update Priya\'s training documents from today\'s recordings', na], ['Test call after the update — is she better?', na]], two, ['AI sales agent'])
  await mk('n12-zolo', 'Zolo booking — talk to them and close it today', team(/^admin/i),
    'Talk to Zolo today and close the booking.\n\nWho: Nameera',
    [['Call Zolo — understand the booking (what, from–to, weight, date)', na], ['Share the rate and confirm', na], ['Booking closed — details in the Tracker', na]], [], [])
  return true
}

// 12 Dec (Darshan): Himanshu (Marketing) — connect Facebook ads to the CRM tracker: franchisee first, then HR
export async function himanshuFbCrm12Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'h12-fbcrm'").first()) return true
  const hi = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first()
  if (!hi) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const mk = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^marketing/i.test(String(x.d.name || '').trim()))
  const D = '2026-12-12', title = 'Connect the Facebook ads MCP to the CRM tracker — Franchisee first, then HR'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D,
    notes: 'Today. Integrate the Facebook (Meta) ads MCP with the CRM tracker so ad leads and campaign data come straight into the right CRM.\n\n1. Franchisee CRM first — franchise ad leads land in the Franchisee leads CRM automatically.\n2. Then HR — HR consultancy ad leads land in the HR CRM.\n\nCheck with a test lead in each, and tell Darshan sir when both are working.\n\nWho: Himanshu',
    projectId: mk ? (Number(mk.rid) || mk.rid) : null, assigneeId: hi.legacy_id ?? null, assignee_emp: hi.id, cid: 'h12-fbcrm', tags: [{ n: 'Meta ads', c: '#1877F2' }],
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['Meta ads'], st: 'To do' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Connect the Facebook ads MCP to the CRM tracker', 'Franchisee: franchise ad leads come into the Franchisee CRM', 'Franchisee: test lead checked', 'HR: HR ad leads come into the HR CRM', 'HR: test lead checked', 'Tell Darshan sir both are working']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: D, assignee_emp: hi.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: D, assignee_emp: hi.id, id: 'h12-fbcrm' }, 'Darshan sir')
  return true
}

// 13 Dec (Darshan): Snehal (Accounts) — URGENT company documents with the Goa (Porvorim) address → Google Business + Cashfree verification
export async function snehalCoi13Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 's13-coi'").first()) return true
  const sz = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Snehal Z%' ORDER BY id LIMIT 1").first()
    || await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Snehal%' AND name NOT LIKE 'Snehal B%' ORDER BY id LIMIT 1").first()
  if (!sz) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const acc = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^account/i.test(String(x.d.name || '').trim()))
  const D = '2026-12-14', title = 'URGENT: COI, MOA, AOA with our Goa (Porvorim) address — for Google Business + Cashfree verification'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-13', due: D,
    notes: 'Urgent. We need our company documents showing the Goa address (Porvorim) so we can complete:\n• Google Business verification\n• Cashfree payment gateway verification\n\nFirst step: get the COI (Certificate of Incorporation), MOA and AOA with the Porvorim address, together with the Panchayat file — whatever we have. Then use them for both verifications.\n\nWho: Snehal',
    projectId: acc ? (Number(acc.rid) || acc.rid) : null, assigneeId: sz.legacy_id ?? null, assignee_emp: sz.id, cid: 's13-coi', tags: [{ n: 'Urgent', c: '#DC2626' }],
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['Urgent'], st: 'To do' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['COI with the Porvorim (Goa) address', 'MOA with the Porvorim address', 'AOA with the Porvorim address', 'Panchayat file — collect whatever we have', 'Google Business verification — submit the documents', 'Cashfree payment gateway verification — submit the documents', 'Tell Darshan sir when both are verified']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: D, assignee_emp: sz.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: D, assignee_emp: sz.id, id: 's13-coi' }, 'Darshan sir')
  return true
}

// 14 Dec (Darshan): Nayan (IT Team / XENMAG) — Delhivery API into the panel now; Mohin (Operations) — DP World zones live
export async function apiZones14Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'n14-dlv'").first()) return true
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const T = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const team = (re) => { const x = T.find((t) => re.test(String(t.d.name || '').trim())); return x ? (Number(x.rid) || x.rid) : null }
  const ny = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Nayan%' ORDER BY id LIMIT 1").first()
  const mo = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Mohin%' ORDER BY id LIMIT 1").first()
  const D = '2026-12-14'
  const mk = async (cid, title, pid, e, key, notes, subs) => {
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D, notes, projectId: pid,
      assigneeId: e ? e.legacy_id ?? null : null, assignee_emp: e ? e.id : null, cid, jp: { co: 'log', by: 'darshan', cc: ['darshan'], st: 'To do', o: key }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: subs[k], done: 0, pos: k, due: D, assignee_emp: e ? e.id : null, createdAt: nowIso() })
    if (e) await pushNewTask(env, { title, due: D, assignee_emp: e.id, id: cid }, 'Darshan sir')
  }
  await mk('n14-dlv', 'Integrate the Delhivery API into the panel — now', team(/^xenmag/i), ny, 'nayan',
    'Urgent — today. Connect the Delhivery API to our panel so bookings go to Delhivery straight from the panel (create shipment / manifest, AWB, tracking), with live rates where the API gives them.\n\nWho: Nayan',
    ['Get the Delhivery API keys (staging + live)', 'Create shipment / manifest from the panel', 'AWB number and label back in the panel', 'Live tracking status in the panel', 'Test one real booking end to end', 'Go live and tell Darshan sir'])
  await mk('m14-dpw', 'Add the DP World zones in the panel and get it live', team(/^ops|operation/i), mo, 'mohin',
    'Today. Add DP World\'s zones (zone list, pincodes and zone-wise rates) in the panel so DP World rates show and can be booked, then make it live.\n\nWho: Mohin',
    ['Get the latest DP World zone list + pincodes', 'Enter the zones and zone-wise rates in the panel', 'Check a few pincodes show the right DP World rate', 'Make it live and tell Darshan sir'])
  return true
}

// 14 Dec (Darshan): Nayan + Krisam (IT Team / XENMAG) — all Meta ad leads come straight into the Tracker, team works only from there
export async function metaLeads14Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'n14-meta'").first()) return true
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const it = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^xenmag/i.test(String(x.d.name || '').trim()))
  const D = '2026-12-14'
  const tid = await legacyPut(env, 'tasks', { title: 'Meta ad leads straight into the Tracker — make sure it runs properly', status: 'To do', type: 'One-time', priority: 'High', start: D, due: D,
    notes: 'Make sure every Meta (Facebook / Instagram) ad lead now comes directly into the Tracker CRM, so the team works only from the Tracker — no sheets, no copying by hand.\n\n• All live lead-form campaigns connected: JDAC Logistics, Franchisee, HR consultancy, GOVAA.\n• Each lead lands in the right CRM within a minute, with name, phone, campaign and ad.\n• Nothing is missed or duplicated — check today\'s Meta lead count against the Tracker.\n• If a lead fails to come in, it is retried or flagged.\n\nHimanshu has a task today to connect the Franchisee and HR CRMs — work with him.\n\nWho: Nayan, Krisam',
    projectId: it ? (Number(it.rid) || it.rid) : null, assigneeId: null, assignee_emp: null, cid: 'n14-meta', tags: [{ n: 'Meta ads', c: '#1877F2' }],
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], st: 'To do', o: 'nayan', with: ['krishna'], tags: ['Meta ads'] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['List every live Meta lead-form campaign', 'Each campaign connected to its CRM in the Tracker', 'Test lead from each campaign arrives within a minute', 'Today\'s Meta lead count matches the Tracker (no missed, no duplicates)', 'Failed leads are retried or flagged', 'Tell Darshan sir it is running properly']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: D, assignee_emp: null, createdAt: nowIso() })
  return true
}

// 14 Dec (Darshan): Admin — Darshan + Mohin test the seller panel; KYC compulsory for every shipment we pick up
export async function kyc14Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'd14-kyc'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ds = await emp('Darshan%'), mo = await emp('Mohin%')
  if (!ds) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const adm = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^admin/i.test(String(x.d.name || '').trim()))
  const D = '2026-12-14', title = 'KYC compulsory for every shipment — test the seller panel (order, login, KYC)'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D,
    notes: 'Main goal: start the KYC process immediately for every shipment we pick up. KYC is compulsory — a one-time step for each customer, free for them (they pay nothing for it). No KYC, no pickup.\n\nFirst, check the seller panel ourselves: place an order, log in as a seller, and see whether the KYC step is there and works.\n\nWho: Darshan, Mohin',
    projectId: adm ? (Number(adm.rid) || adm.rid) : null, assigneeId: ds.legacy_id ?? null, assignee_emp: ds.id, cid: 'd14-kyc', tags: [{ n: 'KYC', c: '#0E7490' }],
    jp: { co: 'log', by: 'darshan', st: 'To do', tags: ['KYC'], withEmp: mo ? [mo.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = [['Place a test order on the seller panel', mo || ds], ['Log in as a seller — does it work?', mo || ds], ['Is the KYC step there? Does it work end to end?', mo || ds],
    ['Make KYC compulsory before pickup (one-time per customer, free)', ds], ['Tell the CSE + pickup team: no KYC, no pickup — from today', mo || ds]]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k][0], done: 0, pos: k, due: D, assignee_emp: S[k][1].id, createdAt: nowIso() })
  if (mo) await pushNewTask(env, { title, due: D, assignee_emp: mo.id, id: 'd14-kyc' }, 'Darshan sir')
  return true
}

// 14 Dec (Darshan): Snehal (Accounts) — outstanding list as per Atmaram; Shipmozo orders → billing for everything
export async function snehalBilling14Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 's14-out'").first()) return true
  const sz = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Snehal Z%' ORDER BY id LIMIT 1").first()
    || await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Snehal%' AND name NOT LIKE 'Snehal B%' ORDER BY id LIMIT 1").first()
  if (!sz) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const acc = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^account/i.test(String(x.d.name || '').trim()))
  const D = '2026-12-14', pid = acc ? (Number(acc.rid) || acc.rid) : null
  const mk = async (cid, title, notes, subs) => {
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D, notes, projectId: pid,
      assigneeId: sz.legacy_id ?? null, assignee_emp: sz.id, cid, jp: { co: 'log', by: 'darshan', cc: ['darshan'], st: 'To do' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: subs[k], done: 0, pos: k, due: D, assignee_emp: sz.id, createdAt: nowIso() })
    await pushNewTask(env, { title, due: D, assignee_emp: sz.id, id: cid }, 'Darshan sir')
  }
  await mk('s14-out', 'Show Darshan sir the outstanding list (as per Atmaram) — in the Accounts group today',
    'Today. Prepare the outstanding list as per Atmaram\'s records — who owes us, how much, since when — and share it with Darshan sir in the Accounts group.\n\nWho: Snehal',
    ['Get the outstanding figures from Atmaram', 'Make the list: customer · amount · since when', 'Share it in the Accounts group'])
  await mk('s14-smz', 'Shipmozo orders → billing: bill everything and list pending payments',
    'Take the logistics orders directly from Shipmozo (not from Mohin\'s list). For every order check whether it has been billed. Do all the pending billing together now — from today going back to the earliest unbilled order — and make a list of whose payment is still pending.\n\nWho: Snehal',
    ['Download all orders from Shipmozo (from the earliest to today)', 'Match each order: billed or not billed', 'Make bills for every unbilled order', 'List of pending payments: customer · bill · amount · days', 'Share the pending list with Darshan sir'])
  return true
}

// 14 Dec: remove repeated subtasks everywhere (same task + same title + same date) — keep the newest, ticked if any copy was ticked
export async function dedupeSubtasks14Dec(env) {
  const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'task_checklist'").all()
  const G = new Map()
  for (const r of results) { let d; try { d = JSON.parse(r.data) } catch { continue } const k = String(d.taskId) + '|' + String(d.title || '') + '|' + String(d.due || ''); (G.get(k) || G.set(k, []).get(k)).push({ lid: r.legacy_id, d }) }
  let n = 0
  for (const L of G.values()) { if (L.length < 2) continue
    L.sort((a, b) => String(a.d.createdAt || a.lid).localeCompare(String(b.d.createdAt || b.lid)))
    const keep = L[L.length - 1], done = L.some((x) => String(x.d.done) === '1' || x.d.done === true)
    if (done && !(String(keep.d.done) === '1' || keep.d.done === true)) { keep.d.done = 1; await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(JSON.stringify(keep.d), keep.lid).run() }
    for (const x of L.slice(0, -1)) { await env.DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(x.lid).run(); n++ } }
  console.log('subtask duplicates removed', n)
  return true
}

// 14 Dec (Darshan, voice): this week's plan — Priya daily loop, Snehal Z money tracking, 5 franchisees by Sat, Aman meeting, cards + catalog, Tejas, Snehal B
export async function weekPlan14Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'w14-priya'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const E = {}; for (const [k, q] of Object.entries({ na: 'Nameera%', ne: 'Neetu%', im: 'Imran%', sz: 'Snehal Z%', sb: 'Snehal B%', at: 'Atmaram%', am: 'Aman%', mo: 'Mohin%', ba: 'Balaji%', hi: 'Himanshu%', ds: 'Darshan%' })) E[k] = await emp(q)
  if (!E.na && !E.sz) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const T = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const team = (re) => { const x = T.find((t) => re.test(String(t.d.name || '').trim())); return x ? (Number(x.rid) || x.rid) : null }
  const tm = { cse: team(/^cse/i), acc: team(/^account/i), ally: team(/alliance/i), mkt: team(/^marketing/i), hr: team(/^hr/i) || team(/^admin/i) }
  const mk = async (cid, o, title, { pid, type = 'One-time', start, due, notes, subs = [], withE = [], pj, tags = [] }) => {
    if (!o) return
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type, priority: 'High', start: start || due, due, notes: notes + '\n\nWho: ' + [o, ...withE].filter(Boolean).map((e) => String(e.name).split(' ')[0]).join(', '),
      projectId: pid, assigneeId: o.legacy_id ?? null, assignee_emp: o.id, cid, tags: tags.map((n) => ({ n, c: '#24408E' })),
      jp: { co: 'log', by: 'darshan', cc: ['darshan'], st: 'To do', tags, withEmp: withE.filter(Boolean).map((e) => e.id), ...(pj ? { pj } : {}) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) { const [t, who, d] = Array.isArray(subs[k]) ? subs[k] : [subs[k]]; await legacyPut(env, 'task_checklist', { taskId: tid, title: t, done: 0, pos: k, due: d || due, assignee_emp: (who || o).id, createdAt: nowIso() }) }
    for (const e of [o, ...withE].filter(Boolean)) await pushNewTask(env, { title, due, assignee_emp: e.id, id: cid }, 'Darshan sir')
  }
  /* 1 — most important this week: Priya daily loop */
  await mk('w14-priya', E.na, 'Priya (AI sales agent) — daily: best recordings → document → update → verify', { pid: tm.cse, type: 'Daily', start: '2026-12-14', due: '2026-12-14', tags: ['AI sales agent'], withE: [E.ne, E.im],
    notes: 'The most important work this week — every day.\n\n1. Neetu and Imran pick today\'s best call recordings and send them to Nameera.\n2. Nameera documents them (what the customer asked, how it was handled, what Priya should say).\n3. That document is given to Superfone so Priya is updated.\n4. Next day we verify with a test call that the update really worked.',
    subs: [['Neetu — today\'s best recordings sent to Nameera', E.ne], ['Imran — today\'s best recordings sent to Nameera', E.im], 'Recordings documented', 'Document given to Superfone — Priya updated', 'Test call — verify the update worked'] })
  /* 2 — Snehal Z: three setup tasks, then a daily check; she is responsible for every pending payment */
  const own = 'From now Snehal is responsible for this money: if anyone\'s payment does not come, she follows up until it does.'
  await mk('w14-goaout', E.sz, 'Goa outstanding with Atmaram — nothing older than 30 days', { pid: tm.acc, due: '2026-12-15', withE: [E.at],
    notes: 'Different from the reconciliation (that was entering old months). This is monitoring: sit with Atmaram, take the current outstanding sheet for Goa (FMCG / GovaaBazaar), and get every payment older than 30 days cleared. From now no Goa outstanding stays more than 30 days.\n\n' + own,
    subs: ['Take the current Goa outstanding sheet with Atmaram', 'Mark every bill older than 30 days', 'Plan who collects which payment, and by when', 'Set up the daily check in Tally'] })
  await mk('w14-logmap', E.sz, 'Logistics bookings (Shipmozo + our panel) — every booking mapped to customer + payment', { pid: tm.acc, due: '2026-12-16',
    notes: 'Like the Goa FMCG outstanding with Atmaram, track ALL logistics money. Every booking on Shipmozo and on our panel must show whose it is, its bill, and whether the payment came. Then keep telling customers whose payment is pending.\n\nFirst understand the panels: get the logins, find where to download the booking logs, and how to match each booking to a customer and payment. If anything is not clear, ask Darshan sir and he will explain.\n\n' + own,
    subs: ['Get logins for Shipmozo and our panel', 'Learn where to download the booking logs', 'Map every booking → customer → bill → payment', 'List of pending payments, and chase each one'] })
  await mk('w14-jup', E.sz, 'Pune — Jupiter transportation charges tallied for all three companies', { pid: tm.acc, due: '2026-12-16',
    notes: 'The Pune transportation charges for Jupiter (₹1,000 / ₹1,500 / ₹2,000 per trip) must be tallied properly in Tally for all three companies, so each one is billed and paid correctly.\n\n' + own,
    subs: ['Collect all Pune transport trips and charges', 'Put each trip under the right company', 'Bills made and entered in Tally', 'Pending amounts listed and chased'] })
  await mk('w14-szdaily', E.sz, 'Every morning: check yesterday\'s money — Goa FMCG, logistics, Jupiter transport', { pid: tm.acc, type: 'Daily', start: '2026-12-15', due: '2026-12-15',
    notes: 'First thing every morning: check all of yesterday — Goa FMCG outstanding (with Atmaram), every logistics booking and its payment, and the Pune Jupiter transport charges. Chase every pending payment and close the task for the day.\n\n' + own,
    subs: ['Goa FMCG — yesterday checked, nothing over 30 days', 'Logistics — yesterday\'s bookings billed and mapped to payment', 'Jupiter Pune transport — tallied', 'Pending payments followed up'] })
  /* 3 — main job of the month: franchise onboarding, 5 this week (before Tejas joins on 21 Dec) */
  const days = [['Tue 15 Dec', '2026-12-15'], ['Wed 16 Dec', '2026-12-16'], ['Thu 17 Dec', '2026-12-17'], ['Fri 18 Dec', '2026-12-18'], ['Sat 19 Dec', '2026-12-19']]
  await mk('w14-fr5', E.am, 'Close 5 franchisees this week — one every day (meet, onboard, take payment)', { pid: tm.ally, pj: 'pj_franchise', start: '2026-12-14', due: '2026-12-19', withE: [E.mo, E.ba], tags: ['Franchise'],
    notes: 'The main job of this month is franchise onboarding. This week — before Tejas joins on 21 Dec — Aman, Mohin and Balaji together close at least 5 franchisees: one every day. Meet them, onboard them with the signed agreement, and take the payment.\n\nShubham is not part of this.',
    subs: days.map(([l, d], i) => [`Franchisee ${i + 1} — met, agreement signed, payment taken (${l})`, null, d]) })
  await mk('w14-frmeet', E.am, 'Franchise meeting with Aman + whole team — terms, agreement, SOP, store layout', { pid: tm.ally, pj: 'pj_franchise', due: '2026-12-15', withE: [E.ds, E.mo, E.ba, E.hi], tags: ['Franchise'],
    notes: 'Tomorrow morning, with the whole team.\n\n1. Terms & conditions — go through the franchise terms written in the document and fix every point: what percentage the franchisee gets and how, the process, pickup / delivery timelines, how many people they must have.\n2. Agreement — turn the final terms into a legal, JDAC Logistics-branded franchise onboarding agreement, to be signed on stamp paper by every franchisee.\n3. SOP — how we train a new franchisee.\n4. Store layout — what the store needs: shelves (which shelf for which city, city names), counter display, booking books, and anything else; list it all so it can be made.',
    subs: ['Terms & conditions final (percentage, process, timelines, manpower)', 'Branded franchise agreement drafted — stamp paper + signature', 'Training SOP for a new franchisee', 'Store layout: shelves + city names, counter display, books — full list'] })
  await mk('w14-cards', E.hi, 'Franchise team: visiting cards + printed catalog file (10–20 copies)', { pid: tm.mkt, start: '2026-12-15', due: '2026-12-17', tags: ['Franchise'],
    notes: 'For the franchise team (Aman, Mohin, Balaji). Do it after tomorrow\'s franchise meeting, once the terms are final.\n\n• Visiting cards — from Sachin (sent by courier).\n• A properly printed franchise file / catalog (the presentation we already have, updated with the final terms) — 10–20 copies, so they leave one with every franchisee they meet.',
    subs: ['Visiting cards ordered from Sachin', 'Catalog updated with the final terms', '10–20 printed copies ready', 'Cards + copies handed to Aman, Mohin, Balaji'] })
  await mk('w14-tejas', E.na, 'Tejas joins on 21 Dec — check in with him before', { pid: tm.hr, due: '2026-12-20',
    notes: 'Tejas has confirmed joining on 21 Dec. Message or call him a day before to say hi and check there is no issue, and keep his joining ready.', subs: ['Call / message Tejas — any issue?', 'Joining ready for 21 Dec'] })
  await mk('w14-sbhr', E.sb, 'Every day: at least 1 HR client onboarded from new leads + 1–2 franchise onboardings', { pid: tm.hr, type: 'Daily', start: '2026-12-14', due: '2026-12-14', tags: ['HR consultancy', 'Franchise'],
    notes: 'Your main task from now, every day.\n\n• At least one new HR consultancy client onboarded every day from the new leads.\n• If none is onboarded, look at why: what pain points customers are raising, and whether the ad video needs to be improved — tell Darshan sir.\n• Also focus on 1–2 franchise onboardings.',
    subs: ['1 HR client onboarded from today\'s new leads', 'If not — pain points noted / video change suggested', '1–2 franchise leads worked towards onboarding'] })
  return true
}

// 14 Dec: remove duplicate copies of the same task (same cid) left by migrations that ran twice at the same time.
// Keeps the copy changed most recently (that is the one people edited); the rest are hidden (not shown in Recovery).
// Darshan + Nameera: the old "Today's focus: AI sales agent" task (dp10-ai) is replaced by Nameera's new task → removed fully.
export async function dedupeCid14Dec(env, nowIso) {
  const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks'").all()
  const live = results.map((r) => ({ ...JSON.parse(r.data), _rid: r.legacy_id })).filter((t) => !t.deleted && t.cid)
  const g = {}; for (const t of live) (g[t.cid] = g[t.cid] || []).push(t)
  const st = []
  for (const [cid, L] of Object.entries(g)) {
    const kill = cid === 'dp10-ai' ? L : L.length > 1 ? L.sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')) || String(b._rid).localeCompare(String(a._rid))).slice(1) : []
    for (const x of kill) { const nd = { ...x, deleted: true, dupMerged: cid !== 'dp10-ai', status: 'Closed', closedAt: nowIso(), updatedAt: nowIso(), updatedBy_name: cid === 'dp10-ai' ? 'Nameera' : 'Cleanup (duplicate)' }; delete nd._rid
      st.push(env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(nd), String(x._rid))) }
  }
  for (let i = 0; i < st.length; i += 50) await env.DB.batch(st.slice(i, i + 50))
  return true
}

// 14 Dec (Darshan): the 5 AI sales agent (Priya) tasks were repeating each other → merged into ONE task.
// Every subtask keeps the person whose task it came from (Darshan / Nameera / Neetu); notes and chat are kept.
// The 5 old tasks are closed as deleted (not erased), with mergedInto = 'priya-all'. Nayan's CRM task is not touched.
export async function priyaMerge14Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'priya-all'").first()) return true
  const SRC = [['dp10-ai', 'Go live'], ['superfone-qs', 'Superfone'], ['w14-priya', 'Daily loop'], ['priya-test', 'Test calls'], ['priya-rec', 'Recordings']]
  const got = []
  for (const [cid, lab] of SRC) {
    const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).all()
    const L = results.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !x.d.deleted)
    if (L.length) got.push({ cid, lab, L, s: L[0] })
  }
  if (got.length < 2) return true
  const emps = new Map()
  const who = async (id) => { if (id == null) return null; if (!emps.has(id)) emps.set(id, await DB.prepare('SELECT id, legacy_id, name FROM employees WHERE id = ?').bind(id).first()); return emps.get(id) }
  const ds = await DB.prepare("SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE 'Darshan%' ORDER BY id LIMIT 1").first()
  const owner = ds || await who(got[0].s.d.assignee_emp)
  const subs = [], notes = [], log = [], withE = new Set()
  const cse = (got.find((g) => g.cid === 'w14-priya') || got.find((g) => g.cid === 'dp10-ai') || got[0]).s.d.projectId ?? null
  for (const g of got) {
    const d = g.s.d, o = await who(d.assignee_emp), first = o ? String(o.name).split(' ')[0] : '—'
    if (o && owner && o.id !== owner.id) withE.add(o.id)
    notes.push(`■ ${d.title} (${first})\n${String(d.notes || '').trim()}`)
    if (d.jp && Array.isArray(d.jp.log)) log.push(...d.jp.log)
    const keys = [...new Set([String(g.s.rid), String(d.id ?? g.s.rid)])]
    let ck = []
    for (const k of keys) { const { results } = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(k).all(); ck.push(...results.map((r) => JSON.parse(r.data))) }
    const seen = new Set(); ck = ck.sort((a, b) => (a.pos ?? 0) - (b.pos ?? 0)).filter((c) => { const t = String(c.title || ''); if (seen.has(t)) return false; seen.add(t); return true })
    for (const c of ck) subs.push({ title: `${g.lab}: ${c.title}`.slice(0, 200), done: c.done ? 1 : 0, due: c.due || d.due || null, emp: d.assignee_emp ?? null })
  }
  log.sort((a, b) => String((a && a.d) || '') + String((a && a.at) || '') < String((b && b.d) || '') + String((b && b.at) || '') ? -1 : 1)
  const title = 'AI sales agent (Priya) — all work in one task'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-10', due: '2026-12-14',
    notes: 'One task for everything on Priya (merged on 14 Dec from ' + got.length + ' tasks). Each subtask stays with its person.\n\n' + notes.join('\n\n'),
    projectId: cse, assigneeId: owner ? owner.legacy_id ?? null : null, assignee_emp: owner ? owner.id : null, cid: 'priya-all', tags: [{ n: 'AI sales agent', c: '#7C3AED' }],
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], tags: ['AI sales agent'], st: 'To do', withEmp: [...withE], log: log.slice(-200) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  for (let k = 0; k < subs.length && k < 60; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: subs[k].title, done: subs[k].done, pos: k, due: subs[k].due, assignee_emp: subs[k].emp, createdAt: nowIso() })
  for (const g of got) for (const x of g.L) {
    const nd = { ...x.d, deleted: true, status: 'Closed', closedAt: nowIso(), updatedAt: nowIso(), mergedInto: 'priya-all', updatedBy_name: 'Darshan Soni (merged)' }
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(nd), String(x.rid)).run()
  }
  return true
}

// 14 Dec (Darshan, Admin team): Rikesh Shashwat Enterprises to dispatch the choconut boxes to Prakash for the order already given
export async function choconutDispatch14Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'd14-choconut'").first()) return true
  const ds = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Darshan%' ORDER BY id LIMIT 1").first()
  if (!ds) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const adm = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^admin/i.test(String(x.d.name || '').trim()))
  const D = '2026-12-14', due = '2026-12-15', title = 'Rikesh Shashwat Enterprises to dispatch the choconut boxes to Prakash'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due,
    notes: 'Make sure Rikesh Shashwat Enterprises dispatches the choconut boxes to Prakash for the order already given to them.\n\nDarshan sir will add the PO (purchase order) we gave them to this task.\n\nDone when: the boxes are dispatched and Prakash confirms he has received them.',
    projectId: adm ? (Number(adm.rid) || adm.rid) : null, assigneeId: ds.legacy_id ?? null, assignee_emp: ds.id, cid: 'd14-choconut', tags: [{ n: 'GOVAA', c: '#7a4a26' }],
    jp: { co: 'gb', by: 'darshan', o: 'darshan', st: 'To do', tags: ['GOVAA'], with: [], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Add the PO given to Rikesh Shashwat Enterprises', 'Confirm the dispatch date with Rikesh Shashwat Enterprises', 'Share the dispatch details (LR / tracking) with Prakash', 'Prakash confirms the boxes are received']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due, assignee_emp: ds.id, createdAt: nowIso() })
  return true
}

// 14 Dec (Darshan): the KYC task becomes a meeting TODAY — Darshan with the CSE team (Mohin, Balaji, Imran, Neetu)
export async function kycMeeting14Dec(env, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'd14-kyc'").all()
  const L = r.results.map((x) => ({ rid: x.legacy_id, d: JSON.parse(x.data) })).filter((x) => !x.d.deleted)
  if (!L.length) return false
  const emp = (q) => DB.prepare('SELECT id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ds = await emp('Darshan%'), mo = await emp('Mohin%'), ba = await emp('Balaji%'), im = await emp('Imran%'), ne = await emp('Neetu%')
  const D = '2026-12-14', title = 'KYC meeting today — one-time KYC compulsory for every shipment (Darshan + CSE team)'
  const notes = 'Meeting today: Darshan sir with the CSE team — Mohin, Balaji, Imran and Neetu.\n\nDecision: from now on, every shipment needs a one-time KYC from the customer (free for them). No KYC, no delivery.\n\nIn the meeting we decide every step and who does what, then start right away:\n1. Seller account — check how it shows the KYC notification / "update KYC" message to the seller.\n2. jdac.in booking — as soon as a booking is made, an email goes to the customer\'s login email: "Complete your one-time KYC — it is compulsory to get the delivery done."\n3. What KYC needs (Aadhaar / GST / PAN …), where the customer uploads it, and who checks it.\n4. What the CSE team says on calls and WhatsApp, and what happens to a shipment without KYC.\n\nDone when: the steps are agreed, owners and dates are set, and the KYC mail + seller-panel notice are live.\n\nWho: Darshan, Mohin, Balaji, Imran, Neetu'
  const withK = ['mohin', 'balaji', 'imran', 'neetu'], withE = [mo, ba, im, ne].filter(Boolean).map((e) => e.id)
  const st = []
  for (const x of L) {
    const jp = { ...(x.d.jp || {}), o: 'darshan', with: withK, withEmp: withE, tags: ['KYC', 'Meeting'] }
    const nd = { ...x.d, title, notes, start: D, due: D, priority: 'High', assignee_emp: ds ? ds.id : x.d.assignee_emp, tags: [{ n: 'KYC', c: '#0E7490' }, { n: 'Meeting', c: '#7C3AED' }], jp, updatedAt: nowIso(), updatedBy_name: 'Darshan Soni' }
    st.push(DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(nd), String(x.rid)))
  }
  const tid = String(L[0].d.id || L[0].rid)
  const S = [['Seller account: check how the KYC notification / "update KYC" message shows', mo || ds], ['jdac.in: email to the customer right after booking — "complete your one-time KYC, compulsory for delivery"', ds],
    ['List the KYC documents (Aadhaar / GST / PAN), where they are uploaded and who checks them', mo || ds], ['CSE script for calls + WhatsApp: ask for KYC on every new shipment', ne || mo || ds],
    ['Rule: no KYC, no delivery — what happens to a shipment without KYC', ds], ['Set owners and dates for each step and start today', ds]]
  st.push(DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(tid))
  S.forEach((s, k) => { const id = 'c' + Date.now() + String(k).padStart(3, '0'); st.push(DB.prepare('INSERT INTO legacy_records (tbl, legacy_id, data) VALUES (?, ?, ?)').bind('task_checklist', id, JSON.stringify({ id, taskId: L[0].d.id || L[0].rid, title: s[0], done: 0, pos: k, due: D, assignee_emp: s[1] ? s[1].id : null, createdAt: nowIso() }))) })
  await DB.batch(st)
  for (const e of [ba, im, ne]) if (e) await pushNewTask(env, { title, due: D, assignee_emp: e.id, id: 'd14-kyc' }, 'Darshan sir')
  return true
}

// 14 Dec (Darshan): ONE main task for the 7 regional carriers (meetings done → awaiting quotations → negotiate → onboard).
// The separate meeting tasks are folded into it (their history is kept on the main task); Himanshu's prep / kit tasks are removed.
export async function carriersOne14Dec(env, nowIso) {
  const DB = env.DB
  const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks'").all()
  const T = results.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !x.d.deleted)
  const main = T.find((x) => x.d.cid === 'aman-dec-T5')
  if (!main) return false
  const fold = ['rc-visit-satara', 'rc-meet-safex', 'rc-meet-om', 'rc-meet-trackon', 'rc-meet-maruti', 'rc-mumbai-sat'], drop = ['rc-prep-acpl', 'rc-prep-mumbai', 'aman-dec-T3']
  const D = '2026-12-14', st = []
  const log = [...(((main.d.jp || {}).log) || [])]
  for (const x of T.filter((x) => fold.includes(x.d.cid))) for (const l of ((x.d.jp || {}).log) || []) if (l && l.k === 'msg') log.push({ ...l, t: '[from “' + x.d.title + '”] ' + (l.t || '') })
  log.push({ id: 'l' + Date.now(), k: 'ev', e: 'ev', t: 'All carrier meetings put in this one task (VRL, ACPL, Om Logistics, Safexpress, Shree Maruti, Trackon, Prasanna). Meetings done — waiting for quotations.', by: 'darshan', d: D, at: '12:40' })
  const title = 'Regional carriers (7) — meetings done · get quotations → negotiate → onboard'
  const notes = 'One task for all 7 regional carriers Aman met:\n• VRL — Hubli\n• ACPL — Satara\n• Om Logistics — Mumbai\n• Safexpress — Mumbai\n• Shree Maruti Courier — Mumbai\n• Trackon Logistics — Mumbai\n• Prasanna — Pune\n\nWhere we are: the meetings are done. Now we are waiting for the quotation from each carrier.\nNext: discuss and negotiate the rates, then complete onboarding (agreement, rates in the panel, first pickups).\n\nIf needed after the talk with Aman, Himanshu will update the carrier pages and kits — not for now.\n\nWho: Aman'
  const jp = { ...(main.d.jp || {}), log, tags: ['Carriers'] }
  st.push(DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...main.d, title, notes, status: 'Working', due: '2026-12-24', jp: { ...jp, st: 'Working' }, updatedAt: nowIso(), updatedBy_name: 'Darshan Soni' }), String(main.rid)))
  for (const x of T.filter((x) => fold.includes(x.d.cid) || drop.includes(x.d.cid)))
    st.push(DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...x.d, deleted: true, status: 'Closed', closedAt: nowIso(), updatedAt: nowIso(), updatedBy_name: 'Darshan Soni', mergedInto: fold.includes(x.d.cid) ? 'aman-dec-T5' : undefined }), String(x.rid)))
  const am = main.d.assignee_emp ?? null, tid = String(main.d.id || main.rid)
  const S = [['Meet all 7 carriers', 1, D], ...['VRL', 'ACPL', 'Om Logistics', 'Safexpress', 'Shree Maruti Courier', 'Trackon Logistics', 'Prasanna'].map((c) => ['Quotation received — ' + c, 0, '2026-12-17']),
    ['Discuss + negotiate rates with each carrier', 0, '2026-12-20'], ['Onboarding done — agreement signed, rates in the panel, first pickup', 0, '2026-12-24']]
  st.push(DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(tid))
  S.forEach((s, k) => { const id = 'c' + Date.now() + String(k).padStart(3, '0'); st.push(DB.prepare('INSERT INTO legacy_records (tbl, legacy_id, data) VALUES (?, ?, ?)').bind('task_checklist', id, JSON.stringify({ id, taskId: main.d.id || main.rid, title: s[0], done: s[1], pos: k, due: s[2], assignee_emp: am, createdAt: nowIso() }))) })
  for (let i = 0; i < st.length; i += 40) await DB.batch(st.slice(i, i + 40))
  return true
}

// 14 Dec (Darshan): jdac.in affiliate program — IT builds it first (Nayan, by 15 Dec); then Swapnil gets 10+ collaborators (3 working days)
export async function affiliate14Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'd14-aff-it'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const na = await emp('Nayan%'), hi = await emp('Himanshu%'), sw = await emp('Swapnil%')
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const live = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const it = live.find((x) => /^(it\b|it team|xenmag)/i.test(String(x.d.name || '').trim())), smm = live.find((x) => /^(smm|marketing)/i.test(String(x.d.name || '').trim()))
  const pid = (x) => x ? (Number(x.rid) || x.rid) : null
  const D = '2026-12-14'
  const t1 = 'Affiliate program on jdac.in — affiliate links, tracking and payouts working'
  const id1 = await legacyPut(env, 'tasks', { title: t1, status: 'To do', type: 'One-time', priority: 'High', start: D, due: '2026-12-15',
    notes: 'Get the affiliate program working on jdac.in, end to end, so collaborators (influencers) earn a payout for every customer they bring.\n\nWhat it must do:\n• Each collaborator gets their own affiliate link / code.\n• Bookings that come from that link are tracked to the collaborator.\n• A clear payout rule (how much per booking / per customer) and a payout report, so we pay them properly.\n• A simple page or login where the collaborator can see their clicks, bookings and earnings.\n\nHimanshu: affiliate landing page + the business presentation for collaborators (what JDAC is, how the link works, how and when they get paid).\nSwapnil: once this is live, he starts the next task — 10+ collaborators.\n\nDone when: a test affiliate link books a test shipment and it shows against that collaborator with the right payout.\n\nWho: Nayan (main), Himanshu, Swapnil',
    projectId: pid(it), assigneeId: na ? (na.legacy_id ?? null) : null, assignee_emp: na ? na.id : null, cid: 'd14-aff-it', tags: [{ n: 'Affiliate', c: '#7C3AED' }],
    jp: { co: 'log', by: 'darshan', o: 'nayan', st: 'To do', tags: ['Affiliate'], with: ['himanshu', 'swapnil'], withEmp: [hi, sw].filter(Boolean).map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S1 = [['Affiliate link / code for each collaborator on jdac.in', na], ['Track bookings from each link to the collaborator', na], ['Payout rule + payout report (per booking / per customer)', na],
    ['Collaborator page: clicks, bookings, earnings', na], ['Affiliate landing page on jdac.in', hi], ['Business presentation for collaborators (how it works, how they get paid)', hi], ['Test: book through a test link — booking + payout show correctly', na]]
  for (let k = 0; k < S1.length; k++) await legacyPut(env, 'task_checklist', { taskId: id1, title: S1[k][0], done: 0, pos: k, due: '2026-12-15', assignee_emp: S1[k][1] ? S1[k][1].id : null, createdAt: nowIso() })
  const t2 = 'Affiliate: 10+ collaborators onboarded with their links + videos'
  await legacyPut(env, 'tasks', { title: t2, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-16', due: '2026-12-18',
    notes: 'Starts when the IT task "Affiliate program on jdac.in" is done. Finish within 3 working days from then.\n\n• Find and sign up at least 10 collaborators (influencers / creators) for the jdac.in affiliate program.\n• Send each one the business presentation and their own affiliate link.\n• Each collaborator makes videos about JDAC with their link, using the proper update (rates on jdac.in, no login, no advance, pay after pickup).\n• Keep a list: name, platform, followers, link, videos posted, bookings, payout due.\n\nDone when: 10+ collaborators have their link and their first videos are live.\n\nWho: Swapnil',
    projectId: pid(smm), assigneeId: sw ? (sw.legacy_id ?? null) : null, assignee_emp: sw ? sw.id : null, cid: 'd14-aff-collab', tags: [{ n: 'Affiliate', c: '#7C3AED' }],
    jp: { co: 'log', by: 'darshan', o: 'swapnil', st: 'To do', tags: ['Affiliate'], with: [], withEmp: [], dep: ['d14-aff-it'] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  if (na) await pushNewTask(env, { title: t1, due: '2026-12-15', assignee_emp: na.id, id: 'd14-aff-it' }, 'Darshan sir')
  return true
}

// 15 Dec (Darshan): meeting with Nayan + Krisam — four IT Team tasks for jdac.in
export async function itMeeting15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'n15-login'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const na = await emp('Nayan%'), kr = (await emp('Kris%')) || (await emp('Krish%'))
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const it = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^(it\b|it team|xenmag)/i.test(String(x.d.name || '').trim()))
  const pid = it ? (Number(it.rid) || it.rid) : null
  const D = '2026-12-15'
  const T = [
    ['n15-login', 'Seller login on jdac.in — direct login to the seller panel from the website',
      'Right now the jdac.in website (landing page) has no direct login for sellers, so they cannot get into their seller panel from the site.\n\nAdd a clear "Login" on jdac.in (header and mobile menu) that takes sellers straight to their panel login.\n\nDone when: a seller opens jdac.in, taps Login and reaches their panel.\n\nWho: Nayan, Krisam',
      ['Add a Login button on jdac.in (header + mobile menu)', 'Link it to the seller panel login', 'Test with a real seller account on desktop and phone', 'Make it live and tell Darshan sir']],
    ['n15-wallet', 'Customer wallet: debits not showing in the wallet summary (Shivam\'s complaint)',
      'Customer Shivam added ₹500 twice (₹1,000) to his jdac.in wallet. He booked a shipment, which is already picked up. His current balance shows ₹140, but the wallet summary shows only the two ₹500 credits — the ₹860 debit for his booking is not shown.\n\nFix the wallet summary so every debit (bookings, charges) shows with date, booking / AWB and amount, and the running balance adds up.\n\nAlso: admin must be able to open any customer\'s bookings (e.g. Shivam\'s) properly in the admin panel.\n\nDone when: Shivam\'s wallet summary shows both credits, the booking debit and ₹140 balance, and admin can see his booking.\n\nWho: Nayan, Krisam',
      ['Check Shivam\'s wallet entries and booking in the database', 'Fix the wallet summary to show every debit with booking / AWB', 'Admin can open any customer\'s bookings (e.g. Shivam\'s) in the admin panel', 'Check a few other customers\' wallets add up', 'Make it live and tell Darshan sir']],
    ['n15-routx', 'RoutXMitra API Integration',
      'Link the RoutXMitra API to the JDAC panel so its services and rates show and can be booked.\n\nDone when: one real test booking goes through RoutXMitra from the panel with AWB and tracking.\n\nWho: Nayan, Krisam',
      ['Get RoutXMitra API keys and documents', 'Connect rates / serviceability to the panel', 'Create booking and get AWB + label back', 'Show tracking in the panel', 'Test one real booking end to end', 'Make it live and tell Darshan sir']],
    ['n15-insure', 'Insurance Functionality in the Franchise Panel',
      'Sort out the insurance option in the franchise panel so it works properly: a franchisee can add insurance for their customer\'s shipment, with the correct charge shown and saved on the booking.\n\nDone when: a franchisee books a test shipment with insurance and the insurance and its charge show correctly on the booking.\n\nWho: Nayan, Krisam',
      ['Check how insurance works in the franchise panel today', 'Fix insurance so the franchisee can add it against their customer\'s shipment', 'Correct insurance charge shown and saved on the booking', 'Test a franchise booking with insurance', 'Make it live and tell Darshan sir']],
  ]
  for (const [cid, title, notes, S] of T) {
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D, notes,
      projectId: pid, assigneeId: na ? (na.legacy_id ?? null) : null, assignee_emp: na ? na.id : null, cid,
      jp: { co: 'log', by: 'darshan', o: 'nayan', st: 'To do', tags: [], with: kr ? ['krisam'] : [], withEmp: kr ? [kr.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: D, assignee_emp: na ? na.id : null, createdAt: nowIso() })
    if (na) await pushNewTask(env, { title, due: D, assignee_emp: na.id, id: cid }, 'Darshan sir')
  }
  return true
}

// 15 Dec (Darshan, meeting with Nayan + Krisam): search-insights page; Delhivery API task (from 14 Dec) moved to today with Krisam
export async function itMeeting15DecB(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'n15-search'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const na = await emp('Nayan%'), kr = (await emp('Kris%')) || (await emp('Krish%'))
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const it = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^(it\b|it team|xenmag)/i.test(String(x.d.name || '').trim()))
  const D = '2026-12-15'
  const title = 'Search insights page — pincode-to-pincode searches from the landing page and home page'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D,
    notes: 'Build a page (admin) that shows what people search on jdac.in — the landing page and the home page — before they register.\n\nIt must show:\n• Every search: from pincode → to pincode, weight (kg), date and time.\n• Search volume: top routes (from where to where), top cities, weight ranges.\n• Which carriers people click on for each search.\n• Totals: searches, carrier clicks, how many went on to register / book (drop-off before registering).\n• Filters by date range and by page (landing page / home page).\n\nDone when: today\'s searches on jdac.in show on the page with route, kg and carrier clicks, and the totals add up.\n\nWho: Nayan, Krisam',
    projectId: it ? (Number(it.rid) || it.rid) : null, assigneeId: na ? (na.legacy_id ?? null) : null, assignee_emp: na ? na.id : null, cid: 'n15-search',
    jp: { co: 'log', by: 'darshan', o: 'nayan', st: 'To do', tags: [], with: kr ? ['krisam'] : [], withEmp: kr ? [kr.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Log every search on the landing page and home page (from / to pincode, kg, time)', 'Log carrier clicks for each search', 'Search insights page: top routes, cities, weight ranges', 'Totals and drop-off before registering / booking', 'Date and page filters', 'Check with today\'s real searches and tell Darshan sir']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: D, assignee_emp: na ? na.id : null, createdAt: nowIso() })
  if (na) await pushNewTask(env, { title, due: D, assignee_emp: na.id, id: 'n15-search' }, 'Darshan sir')
  const dl = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'n14-dlv' LIMIT 1").first()
  if (dl) {
    const d = JSON.parse(dl.data), jp = d.jp || {}
    const withE = new Set([...(jp.withEmp || []), ...(kr ? [kr.id] : [])]), withN = new Set([...(jp.with || []), ...(kr ? ['krisam'] : [])])
    const nd = { ...d, due: D, notes: String(d.notes || '') + '\n\n15 Dec meeting (Darshan with Nayan + Krisam): still open — finish and go live today. Krisam works on it with Nayan.', jp: { ...jp, with: [...withN], withEmp: [...withE] }, updatedAt: nowIso() }
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(nd), String(dl.legacy_id)).run()
  }
  return true
}

// 15 Dec (Darshan): (1) Mohin and Shubham out of the IT Team (XENMAG) — a task in a team never makes someone a member;
// (2) today's IT tasks: helpers come from withEmp (the app works out the right person), not a typed key;
// (3) two Admin tasks for Darshan: GovaaBazaar orders review with Mohin, BigShip onboarding.
export async function fix15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ds = await emp('Darshan%'), mo = await emp('Mohin%'), sh = await emp('Shubham%')
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const live = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const xen = live.find((x) => /^(xenmag|it team)/i.test(String(x.d.name || '').trim())), adm = live.find((x) => /^admin/i.test(String(x.d.name || '').trim()))
  if (xen) for (const e of [mo, sh].filter(Boolean)) {
    const xids = [String(xen.rid), String(xen.d.id ?? xen.rid)]
    await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'project_members' AND json_extract(data, '$.emp_id') = ? AND CAST(json_extract(data, '$.projectId') AS TEXT) IN (?, ?)").bind(e.id, xids[0], xids[1]).run()
  }
  for (const cid of ['n15-login', 'n15-wallet', 'n15-routx', 'n15-insure', 'n15-search', 'n14-dlv']) {
    const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).all()
    for (const x of r.results) { const d = JSON.parse(x.data); if (!d.jp || !Array.isArray(d.jp.with)) continue
      const jp = { ...d.jp }; delete jp.with
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, jp }), String(x.legacy_id)).run() }
  }
  if (!ds) return false
  const D = '2026-12-15', pid = adm ? (Number(adm.rid) || adm.rid) : null
  const mk = async (cid, title, co, withE, notes, S) => {
    if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()) return
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D, notes, projectId: pid,
      assigneeId: ds.legacy_id ?? null, assignee_emp: ds.id, cid, jp: { co, by: 'darshan', o: 'darshan', st: 'To do', tags: [], withEmp: withE.map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: D, assignee_emp: ds.id, createdAt: nowIso() })
    for (const e of withE) await pushNewTask(env, { title, due: D, assignee_emp: e.id, id: cid }, 'Darshan sir')
  }
  await mk('d15-gb-orders', 'Review GovaaBazaar orders with Mohin', 'gb', [mo].filter(Boolean),
    'Go through the GovaaBazaar orders with Mohin: status of each order, dispatch warehouse (Goa or Nashik), and anything pending or stuck.\n\nWho: Darshan, Mohin',
    ['Pull the list of open GovaaBazaar orders', 'Check status and dispatch warehouse (Goa / Nashik) for each', 'List pending / stuck orders with next step and owner'])
  await mk('d15-bigship', 'BigShip onboarding — negotiate rates, take their API and offer their carriers on our panel', 'log', [],
    'BigShip is an aggregator like us. Get rates for all their carriers, negotiate, complete our onboarding with them, then take their API so their services and rates show on our panel for customers.\n\nContact: Ashish Rawat (BigShip, ID BSDN793) — 84485 50482\n\nRate cards received so far: Delhivery LTL Rate Card (1 June 2026) and B2C Rate Cards (19 June 2026) — attach both PDFs here (Files → + File).\n\nWho: Darshan',
    ['Review the rate cards shared so far (Delhivery LTL, B2C)', 'Ask Ashish for rates from their other carriers', 'Negotiate the rates', 'Complete our onboarding with BigShip', 'Get API access and documents', 'Hand the integration to the IT Team (Nayan)'])
  return true
}

// 15 Dec (Darshan): Himanshu (Marketing Team) — build the Creative Library as discussed
export async function hiCreativeLib15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'hi15-crlib'").first()) return true
  const hi = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first()
  if (!hi) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const mkt = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^(marketing|smm)/i.test(String(x.d.name || '').trim()))
  const D0 = '2026-12-15', D = '2026-12-16', title = 'Creative Library — build it as discussed'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D0, due: D,
    notes: 'Build the Creative Library as discussed: one place for all final creatives of every company.\n\n• Every creative we have already made in the Google Drive must show here — pulled straight from the Drive, nothing re-uploaded by hand.\n• Final edited videos, statics, paid and organic creatives, landing page links.\n• Tagged by company / brand and platform (Instagram, Facebook, YouTube), with paid or organic.\n• Full preview with images and video thumbnails, very easy search and filters.\n• Linked with the JDAC Google Drive (design.jdac@gmail.com) so big files stay in Drive, opened through the tracker login.\n• Marketing team adds and edits; everyone else sees only their company\'s items.\n\nWho: Himanshu',
    projectId: mkt ? (Number(mkt.rid) || mkt.rid) : null, assigneeId: hi.legacy_id ?? null, assignee_emp: hi.id, cid: 'hi15-crlib',
    jp: { co: 'studios', by: 'darshan', o: 'himanshu', st: 'To do', tags: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['List every creative type and the tags (company, platform, paid / organic)', 'Connect the Google Drive folders so all existing creatives show in the library', 'Library screen with previews, search and filters', 'Upload today\'s and this month\'s final creatives', 'Show Darshan sir and take feedback']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: D, assignee_emp: hi.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: D, assignee_emp: hi.id, id: 'hi15-crlib' }, 'Darshan sir')
  return true
}

// 15 Dec (Darshan, follow-up): Creative Library task — full description, in the "JDAC Tracker" project too, detailed subtasks
export async function hiCreativeLib15DecB(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'hi15-crlib' LIMIT 1").first()
  if (!r) return false
  const hi = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first()
  const d = JSON.parse(r.data), D = '2026-12-16'
  const title = 'Creative Library in the Tracker — every creative from Google Drive in one place'
  const notes = 'This was given to Himanshu a few days back; now it must be done fully and properly.\n\n' +
    'GOAL: one Creative Library inside the JDAC Tracker where Darshan sir (owner) can see EVERYTHING we have made, in one single place — all reels and videos, all creatives (paid and organic statics), packaging designs, logos, brand files, landing page links, documents.\n\n' +
    'WHAT TO DO\n' +
    '• Take all the data we have in the JDAC Google Drive (design.jdac@gmail.com) and bring it into the Creative Library — every existing file, nothing left behind in Drive only.\n' +
    '• Upload / link all the documents and creatives, and organise them properly: by company / brand (JDAC Logistics, GovaaBazaar, Retailer Bazaar, Distributor Bazaar, HR Consultancy, Jupiter, Studios, Bahiram), by type (reel, video, static, packaging, logo, document, landing page) and by platform (Instagram, Facebook, YouTube), paid or organic.\n' +
    '• Every item shows a proper preview (image / video thumbnail), its name, company, type, date and a link to open or download.\n' +
    '• Easy search and filters so anyone finds a file in seconds.\n' +
    '• Shown properly to everyone: the Marketing team adds and edits; every other staff member sees their own company\'s items; Darshan sir sees all.\n' +
    '• Start now and show Darshan sir as you go — upload the first set and send him a reference of exactly how you are organising it before doing the rest.\n\n' +
    'DONE WHEN: Darshan sir opens Creative Library in the Tracker and sees all reels, creatives, packaging and logos from the Drive in one place, organised and searchable.\n\nWho: Himanshu'
  const nd = { ...d, title, notes, due: D, priority: 'High', jp: { ...(d.jp || {}), co: 'studios', pj: 'pj_tracker', tags: [...new Set([...((d.jp && d.jp.tags) || []), 'Creative Library'])] }, updatedAt: nowIso() }
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(nd), String(r.legacy_id)).run()
  await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ? AND COALESCE(json_extract(data, '$.done'), 0) = 0").bind(String(r.legacy_id)).run()
  const S = [
    ['List everything in the Google Drive: reels, videos, statics, packaging, logos, documents', '2026-12-15'],
    ['Decide the folders and tags (company, type, platform, paid / organic)', '2026-12-15'],
    ['Upload the first set and send Darshan sir a reference of how it is organised', '2026-12-15'],
    ['Bring in all remaining Drive files with previews', D],
    ['Search and filters working', D],
    ['Access: Marketing edits, staff see own company, Darshan sir sees all', D],
    ['Show Darshan sir the full library and take feedback', D],
  ]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: Number(r.legacy_id) || r.legacy_id, title: S[k][0], done: 0, pos: k, due: S[k][1], assignee_emp: hi ? hi.id : null, createdAt: nowIso() })
  return true
}

// 15 Dec (Darshan): Admin — Darshan + Mohin: branded B2B and B2C rate card / quotation PDFs, like BigShip's
export async function rateCards15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'd15-ratecards'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ds = await emp('Darshan%'), mo = await emp('Mohin%')
  if (!ds) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const adm = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^admin/i.test(String(x.d.name || '').trim()))
  const D = '2026-12-15', title = 'JDAC rate cards / quotations — B2B and B2C, properly branded PDFs'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D,
    notes: 'Make our own rate card / quotation PDFs for B2B and B2C, very properly and beautifully branded in JDAC Logistics style — the way BigShip (Ashish Rawat) shared theirs with us (see the Delhivery LTL and B2C rate cards on the BigShip task). We must be ready to send such PDFs to any customer, franchisee or partner.\n\n• B2B (LTL / cargo) rate card and B2C (courier) rate card, separately.\n• Zone-wise / weight-slab rates, minimum charges, extra charges (fuel, ODA, COD, insurance, docket), volumetric rule, terms.\n• JDAC branding: logo, colours, contact, website jdac.in, validity date.\n• A quotation format we can fill per customer quickly.\n\nWho: Darshan, Mohin',
    projectId: adm ? (Number(adm.rid) || adm.rid) : null, assigneeId: ds.legacy_id ?? null, assignee_emp: ds.id, cid: 'd15-ratecards',
    jp: { co: 'log', by: 'darshan', o: 'darshan', st: 'To do', tags: [], withEmp: mo ? [mo.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Collect our current B2B and B2C rates (per carrier, zone, weight slab)', 'Decide the selling rates and extra charges', 'Design the branded B2B rate card PDF', 'Design the branded B2C rate card PDF', 'Make a quick quotation format per customer', 'Final check by Darshan sir']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: D, assignee_emp: k < 2 && mo ? mo.id : ds.id, createdAt: nowIso() })
  if (mo) await pushNewTask(env, { title, due: D, assignee_emp: mo.id, id: 'd15-ratecards' }, 'Darshan sir')
  return true
}

// 15 Dec (Darshan, approved): Snehal Z — Cashfree gateway, Prakash Foods PO, D-U-N-S document; Himanshu — franchise panel prototype; rate cards task → 16 Dec
export async function batch15DecC(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'sz15-cashfree'").first()) return true
  const sn = (await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Snehal%' AND (department LIKE '%ccount%' OR designation LIKE '%ccount%') ORDER BY id LIMIT 1").first())
    || (await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Snehal Z%' OR name LIKE 'Snehal Za%') ORDER BY id LIMIT 1").first())
  const hi = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first()
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const live = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const team = (re) => { const x = live.find((y) => re.test(String(y.d.name || '').trim())); return x ? (Number(x.rid) || x.rid) : null }
  const acc = team(/^accounts/i), mkt = team(/^(marketing|smm)/i)
  const mk = async (cid, who, okey, pid, co, title, due, notes, S) => {
    if (!who) return
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-15', due, notes, projectId: pid,
      assigneeId: who.legacy_id ?? null, assignee_emp: who.id, cid, jp: { co, by: 'darshan', o: okey, st: 'To do', tags: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due, assignee_emp: who.id, createdAt: nowIso() })
    await pushNewTask(env, { title, due, assignee_emp: who.id, id: cid }, 'Darshan sir')
  }
  const T = '2026-12-15'
  await mk('sz15-cashfree', sn, 'snehalz', acc, 'log', 'Set up the Cashfree payment gateway for jdac.in', T,
    'Open and activate a Cashfree payment gateway account for JDAC Logistics so customers can pay on jdac.in.\n\nWho: Snehal Z',
    ['Apply and submit KYC documents to Cashfree', 'Get the account approved and the API keys', 'Hand the keys to the IT Team (Nayan) to connect to jdac.in', 'Test one payment and its settlement to the bank'])
  await mk('sz15-prakash-po', sn, 'snehalz', acc, 'gb', 'Send a PO to Prakash Foods for Choconuts we are out of', T,
    'Raise and send a purchase order to Prakash Foods (Nashik) for every Choconut item we are out of or short on.\n\nWho: Snehal Z',
    ['Check stock in the Goa warehouse and at Nashik', 'List the Choconut items and quantities that are short', 'Raise the PO and send it to Prakash Foods', 'Get confirmation and a dispatch date from Sameer'])
  await mk('sz15-duns', sn, 'snehalz', acc, 'log', 'Send the pending document for the D-U-N-S number (needed for the Android app release)', T,
    'Our D-U-N-S number application is verified, but they are asking for one more document before the number is issued. Google Play needs the D-U-N-S number to publish the Android app under the company name.\n\nWho: Snehal Z',
    ['Check the D-U-N-S email for exactly which document they want', 'Prepare the document', 'Send it to the address / email given', 'Get the D-U-N-S number issued and share it with Darshan sir and the IT Team'])
  await mk('hi15-fr-proto', hi, 'himanshu', mkt, 'log', 'Exact working prototype (clone) of the JDAC franchise panel', '2026-12-16',
    'Build an exact, working clone of the franchise panel — every screen, flow and field as it works today. Franchise panel only for now; the seller panel comes later.\n\nEnd goal: a live prototype of JDAC that Darshan sir can keep changing; the tech team then builds the next version from that prototype.\n\nWho: Himanshu',
    ['Walk through the live franchise panel and list every screen and flow (login, dashboard, booking, rates, wallet, insurance, bookings, KYC, profile)', 'Map the working wireframe of how each screen connects', 'Build the clickable clone with the same layout, fields and flows', 'Check it side by side with the live panel — nothing missing', 'Share the link with Darshan sir for changes'])
  const rc = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'd15-ratecards' LIMIT 1").first()
  if (rc) { const d = JSON.parse(rc.data); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, due: '2026-12-16', updatedAt: nowIso() }), String(rc.legacy_id)).run()
    await DB.prepare("UPDATE legacy_records SET data = json_set(data, '$.due', '2026-12-16') WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(rc.legacy_id)).run() }
  return true
}

// 15 Dec (Darshan): Aman's stay task was set to 16 Dec by Darshan but an old app copy put it back to 11 Dec — set it again
export async function amanStayDue15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'na-aman-hotel' LIMIT 1").first()
  if (!r) return true
  const d = JSON.parse(r.data); const log = Array.isArray(d.jp && d.jp.log) ? d.jp.log : []
  log.push({ id: 'l-fix15', ts: nowIso(), d: '2026-12-15', by: 'darshan', k: 'ev', e: 'due', t: 'Due date set back to Wed 16 Dec (Darshan sir had moved it; an old app copy had undone it)' })
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, due: '2026-12-16', jp: { ...(d.jp || {}), log }, updatedAt: nowIso() }), String(r.legacy_id)).run()
  return true
}

// 15 Dec (Darshan, voice): Shubham (Jupiter Pune) — by Saturday 19 Dec: clear pending equipment returns; collect pending renewal payments
export async function shubhamJupiter15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'sh15-returns'").first()) return true
  const sh = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Shubham%' ORDER BY id LIMIT 1").first()
  if (!sh) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const wh = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^warehouse/i.test(String(x.d.name || '').trim()))
  const D0 = '2026-12-15', D = '2026-12-19', pid = wh ? (Number(wh.rid) || wh.rid) : null
  const mk = async (cid, title, notes, S) => {
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D0, due: D, notes, projectId: pid,
      assigneeId: sh.legacy_id ?? null, assignee_emp: sh.id, cid, jp: { co: 'jupiter', by: 'darshan', o: 'shubham', st: 'To do', tags: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k][0], done: 0, pos: k, due: S[k][1], assignee_emp: sh.id, createdAt: nowIso() })
    await pushNewTask(env, { title, due: D, assignee_emp: sh.id, id: cid }, 'Darshan sir')
  }
  await mk('sh15-returns', 'Clear all pending returns by Saturday (19 Dec)',
    'Bring the pending Jupiter equipment returns down to zero by this Saturday, 19 Dec. From now on every return must be closed within 7 days.\n\n• List every return pending today, with customer, item and since when.\n• Plan pickups, oldest first.\n• Collect, check the item, put it back in the warehouse (or mark repair / damaged) and update the status.\n• Report the count left each evening until it is zero.\n\nWho: Shubham',
    [['List every pending return (customer, item, since when)', D0], ['Plan pickups, oldest first', '2026-12-16'], ['Collect, check and update each return in the tracker', '2026-12-18'], ['Zero pending returns — report to Darshan sir', D]])
  await mk('sh15-renewals', 'Collect all pending renewal payments by Saturday (19 Dec)',
    'Get every pending Jupiter renewal payment collected by this Saturday, 19 Dec.\n\n• List every customer whose renewal payment is pending: name, item, amount, since when.\n• Call / WhatsApp each customer and get the payment on Jupiter\'s QR; take the payment screenshot.\n• Update each renewal in the tracker with the screenshot so Jupiter can verify it.\n• If a customer will not renew, arrange the return pickup instead.\n• Report the pending amount left each evening until it is zero.\n\nWho: Shubham',
    [['List every pending renewal payment (customer, item, amount, since when)', D0], ['Call / WhatsApp each customer for payment', '2026-12-17'], ['Payment screenshots uploaded + renewals updated in the tracker', '2026-12-18'], ['Zero pending renewal payments — report to Darshan sir', D]])
  return true
}

// 15 Dec (Darshan): Shubham's two Jupiter tasks belong in the Operations Team (not Warehouse)
export async function shubhamToOps15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const ops = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^operation/i.test(String(x.d.name || '').trim()))
  if (!ops) return false
  const pid = Number(ops.rid) || ops.rid
  const { results: T } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') IN ('sh15-returns', 'sh15-renewals')").all()
  for (const r of T) { const d = JSON.parse(r.data); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, projectId: pid, updatedAt: nowIso() }), String(r.legacy_id)).run() }
  return T.length > 0
}

// 15 Dec (Darshan): Shubham's two Jupiter tasks back in the Warehouse Team; fix wrong company keys on tasks
// ('jupiter' → 'jup' Jupiter Pune, 'logistics' → 'log', 'studio' → 'studios') so the Company column shows them right
export async function shubhamWhCo15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const wh = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^warehouse/i.test(String(x.d.name || '').trim()))
  const FIX = { jupiter: 'jup', logistics: 'log', studio: 'studios' }
  const { results: T } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND (json_extract(data, '$.jp.co') IN ('jupiter', 'logistics', 'studio') OR json_extract(data, '$.cid') IN ('sh15-returns', 'sh15-renewals'))").all()
  for (const r of T) {
    const d = JSON.parse(r.data), jp = { ...(d.jp || {}) }
    if (FIX[jp.co]) jp.co = FIX[jp.co]
    const nd = { ...d, jp, updatedAt: nowIso() }
    if (wh && (d.cid === 'sh15-returns' || d.cid === 'sh15-renewals')) nd.projectId = Number(wh.rid) || wh.rid
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(nd), String(r.legacy_id)).run()
  }
  return true
}

// 15 Dec (Darshan): Shubham's returns + renewals tasks — work from the Jupiter Google Sheet
export async function shubhamSheet15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const URL = 'https://docs.google.com/spreadsheets/d/1fqPFn0AXDMxiQDz07Na-9UeQn44T32j8IDZhM4Z3w2Q/edit?gid=988846899#gid=988846899'
  const add = '\n\nWORK FROM THIS SHEET (Jupiter Pune — returns pending and renewal payments pending): ' + URL + '\nAbout 10 entries are on it; some are already done (settled by Tanmay) — mark those done first, then clear the rest by Saturday.'
  const { results: T } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') IN ('sh15-returns', 'sh15-renewals')").all()
  for (const r of T) { const d = JSON.parse(r.data); if (String(d.notes || '').includes(URL)) continue
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, notes: String(d.notes || '').replace(/\n\nWho: Shubham\s*$/, '') + add + '\n\nWho: Shubham', updatedAt: nowIso() }), String(r.legacy_id)).run() }
  return T.length > 0
}

// 15 Dec (Darshan): Shubham's renewal payments task — one subtask per customer from the RENEWAL PAYMENT PENDING sheet, amount in brackets
export async function shubhamRenewalSubs15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'sh15-renewals' LIMIT 1").first()
  if (!r) return false
  const sh = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Shubham%' ORDER BY id LIMIT 1").first()
  await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(r.legacy_id)).run()
  const D = '2026-12-19'
  const S = [
    ['7498607895 (₹47,000 — 8 renewals, Mar–Oct) · promised to pay on 28 Dec, wait till then', '2026-12-28', 0],
    ['Manipal Hospital Pvt Ltd (₹44,232 — Oct ₹867 + Nov ₹43,365)', D, 0],
    ['Kunal Dinkar Gaikwad · 8208748291 (₹25,000 — Jun–Oct)', D, 0],
    ['9175278919 (₹21,000 — Sep–Nov)', D, 0],
    ['Arnica Darius Watchmaker · 9834752669 (₹21,000 — May–Oct)', D, 0],
    ['Navnath Parameswar Tandale · 9702393164 (₹15,000 — May–Sep)', D, 0],
    ['Rishikesh Bhise · 8482889234 (₹12,000 — Sep–Nov)', D, 0],
    ['9823087251 (₹9,000 — Oct–Nov)', D, 0],
    ['Manda Kailash Bansode · 7743865368 / 8329034035 (₹9,000 — Sep–Nov)', D, 0],
    ['8888818415 (₹8,000 — Apr–May)', D, 0],
    ['8407992509 (₹4,000 — Aug)', D, 0],
    ['8421790176 (₹3,000 — Oct)', D, 0],
    ['Ravindra Sakharam Waghmare · 7263867063 (₹3,000 — marked "journal": confirm with accounts)', D, 0],
    ['Shadab Tamboli · 9767865558 (₹1,000 — marked "cash payment": confirm cash received)', D, 0],
    ['Tanmayee · 8897229404 (₹8,000) — already PAID', D, 1],
    ['All collected → screenshots in the tracker, report to Darshan sir', D, 0],
  ]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: Number(r.legacy_id) || r.legacy_id, title: S[k][0], done: S[k][2], pos: k, due: S[k][1], assignee_emp: sh ? sh.id : null, createdAt: nowIso() })
  const d = JSON.parse(r.data)
  const add = '\n\nTOTAL PENDING: ₹2,22,232 across 14 customers (Tanmayee already paid). 7498607895 has promised to pay on 28 Dec — follow up then; everyone else by Saturday 19 Dec.'
  if (!String(d.notes || '').includes('TOTAL PENDING')) await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, notes: String(d.notes || '').replace(/\n\nWho: Shubham\s*$/, '') + add + '\n\nWho: Shubham', updatedAt: nowIso() }), String(r.legacy_id)).run()
  return true
}

// 15 Dec (Darshan): Shubham's renewal/rent task uses ONLY the "updated rent pending sheet" tab — redo the subtasks
export async function shubhamRentSubs15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'sh15-renewals' LIMIT 1").first()
  if (!r) return false
  const sh = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Shubham%' ORDER BY id LIMIT 1").first()
  await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(r.legacy_id)).run()
  const D = '2026-12-19'
  const S = [
    ['Manipal Hospital Pvt Ltd (₹55,755 — bill PNBR/1204, 5 Sep) · PENDING — collect', D],
    ['7498607895 (₹45,000) · promised to pay on 28 Dec — wait, follow up on 28th', '2026-12-28'],
    ['9850675189 (₹6,000 — PNBR/1265) · received in Darshan sir a/c — confirm with Jupiter and close', D],
    ['9960832813 (₹3,000 — PNBR/1306) · received in Deepak sir a/c — confirm with Jupiter and close', D],
    ['Rupali Deshmukh · 9552597898 (₹4,500 — PNBR/1275) · received in Deepak sir a/c — confirm and close', D],
    ['8407992509 (₹4,000 — RN/1073) · cash collected by Shubham, given to Darshan sir — confirm and close', D],
    ['Suman Lashakare · 9067402416 / 8378098116 (₹1,500 — RN/1288) · cash received, Darshan bhai a/c — confirm and close', D],
    ['Shadab Tamboli · 9767865558 (₹1,000 — RN/856) · paid ₹1,000 cash on 23 Jul — need to confirm', D],
    ['All closed → update the sheet + tracker, report to Darshan sir', D],
  ]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: Number(r.legacy_id) || r.legacy_id, title: S[k][0], done: 0, pos: k, due: S[k][1], assignee_emp: sh ? sh.id : null, createdAt: nowIso() })
  const d = JSON.parse(r.data)
  const URL = 'https://docs.google.com/spreadsheets/d/1fqPFn0AXDMxiQDz07Na-9UeQn44T32j8IDZhM4Z3w2Q/edit?gid=988846899#gid=988846899'
  const notes = 'Clear every entry on the "updated rent pending sheet" tab by Saturday, 19 Dec — one subtask per customer below, amount in brackets.\n\n' +
    '• Still to collect: Manipal Hospital ₹55,755; 7498607895 ₹45,000 (promised on 28 Dec — wait till then).\n' +
    '• Already received (Darshan sir / Deepak sir a/c or cash): confirm each with Jupiter so it is closed in their records, then tick it.\n' +
    '• Shadab Tamboli ₹1,000 cash: confirm it was received.\n' +
    '• Upload the payment screenshot / proof on each, and report what is left each evening.\n\nSheet: ' + URL + '\n\nWho: Shubham'
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, title: 'Clear the rent / renewal pending sheet by Saturday (19 Dec)', notes, updatedAt: nowIso() }), String(r.legacy_id)).run()
  return true
}

// 15 Dec (Darshan): Shubham's returns task — one subtask per customer still to return, from the PUNE GOODS RETURN sheet
export async function shubhamReturnSubs15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'sh15-returns' LIMIT 1").first()
  if (!r) return false
  const sh = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Shubham%' ORDER BY id LIMIT 1").first()
  await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(r.legacy_id)).run()
  const D = '2026-12-19'
  const S = [
    '8888818415 · Chikhali (2F manual bed HSBD-63 — return was due 7 Jun)',
    'Rushikesh Biradar · 8329250375 · Tathawade (basic wheelchair WLCH-7 — due 30 Jun)',
    'Anupama Oak · 9689921917 · Ganeshwadi (5F Paramount bed — due 16 Nov)',
    'Kisan Magar · 7769934333 · Yewalewadi (BiPAP DreamStation — due 25 Nov; O2 concentrator — due 3 Dec)',
    'Gaurav Gaur · 9950829815 · Hinjewadi (motor recliner Frido — due 9 Dec)',
    'Dr. Nishant Shegaonkar · 9890388886 · Wadgaonsheri (2F manual bed HSBD-62 — due 10 Dec)',
    '7385418199 · Hinjewadi (2F manual bed + basic wheelchair — due 14 Dec)',
    '8070858686 · Hadapsar (walker without wheel WLKR-16 — due 15 Dec)',
    'Ekta Sen · 9454184699 · Niyati Elan (basic wheelchair — due 15 Dec)',
    'Chetan Shelar · 9921177209 (walker with wheel WLKR-3 — due 15 Dec)',
    'Extended rentals — confirm each extension is renewed and paid, else pick up: Arnica Watchmaker, Pranit Gade, Navnath Tandale (₹12,000 pending), Vasant Keskar, 7822810953, Sanket Gajabi',
    'All returned → items checked into the warehouse, sheet + tracker updated, report to Darshan sir',
  ]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: Number(r.legacy_id) || r.legacy_id, title: S[k], done: 0, pos: k, due: D, assignee_emp: sh ? sh.id : null, createdAt: nowIso() })
  const d = JSON.parse(r.data)
  const URL = 'https://docs.google.com/spreadsheets/d/1A8IDpQnBiHX_R88FjK3ptCXftt2wNVU72Nwt_rc47as/edit?gid=0#gid=0'
  const notes = 'Bring all pending Jupiter Pune equipment returns to zero by Saturday, 19 Dec — one subtask per customer below (items and the date the return was due). From now on every return must be closed within 7 days.\n\n' +
    '• Call each customer, fix the pickup, collect the item, check it and put it back in the warehouse (or mark repair / damaged).\n' +
    '• Update the PUNE GOODS RETURN sheet and the tracker the same day; tick the subtask.\n' +
    '• Extended rentals: make sure the extension is paid; if not, pick the item up.\n' +
    '• Report what is left each evening.\n\nSheet: ' + URL + '\n\nWho: Shubham'
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, notes, updatedAt: nowIso() }), String(r.legacy_id)).run()
  return true
}

// 15 Dec (Darshan): Shubham's renewal-payments task — from the "pending bills data" tab (Jupiter till Sep), one subtask per customer
export async function shubhamPendingBills15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'sh15-renewals' LIMIT 1").first()
  if (!r) return false
  const sh = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Shubham%' ORDER BY id LIMIT 1").first()
  await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(r.legacy_id)).run()
  const D = '2026-12-19'
  const S = [
    ['7498607895 (₹51,000 — 9 renewals, Mar–Dec) · ₹45k security cheque given but not deposited · con call done by Shubham + Iqbal: promised to pay on 28 Dec (Iqbal agreed)', '2026-12-28', 0],
    ['Manipal Hospital Pvt Ltd (₹44,232 — Oct ₹867 + Nov ₹43,365) · will pay at Dec month end', '2026-12-31', 0],
    ['Kunal Dinkar Gaikwad · 8208748291 (₹25,000 — Jun–Oct) · item returned 14 Oct · we hold his blank cheque · no answer', D, 0],
    ['Arnica Darius Watchmaker · 9834752669 (₹24,500 — May–Dec) · still on rent · no answer', D, 0],
    ['Rishikesh Bhise · 8482889234 (₹16,000 — Sep–Dec) · still on rent · no answer', D, 0],
    ['Navnath Parameswar Tandale · 9702393164 (₹15,000 — May–Sep) · item returned 21 Oct · keeps giving new dates', D, 0],
    ['Manda Kailash Bansode · 7743865368 / 8329034035 (₹9,000 — Sep–Nov) · following up', D, 0],
    ['8888818415 (₹6,000 — Apr–May) · bed not returned since 7 Jun · no answer — AT RISK', D, 0],
    ['9175278919 (₹6,000 — Oct ₹500 + Nov ₹5,500) · Samiya following up', D, 0],
    ['Ravindra Sakharam Waghmare · 7263867063 (₹3,000 — Jan) · item returned 6 Feb · no answer', D, 0],
    ['Tanmayee · 8897229404 (₹8,000) — already done', D, 1],
    ['All collected → payment screenshots in the tracker, Jupiter sheet updated, report to Darshan sir', D, 0],
  ]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: Number(r.legacy_id) || r.legacy_id, title: S[k][0], done: S[k][2], pos: k, due: S[k][1], assignee_emp: sh ? sh.id : null, createdAt: nowIso() })
  const d = JSON.parse(r.data)
  const URL = 'https://docs.google.com/spreadsheets/d/1fqPFn0AXDMxiQDz07Na-9UeQn44T32j8IDZhM4Z3w2Q/edit?gid=988846899#gid=988846899'
  const notes = 'Collect every pending Jupiter Pune renewal payment on the "pending bills data" tab (Jupiter till Sep sheet) — one subtask per customer below, amount in brackets.\n\n' +
    'TOTAL PENDING: ₹1,99,732 across 10 customers (Tanmayee already done).\n' +
    '• Iqbal (Jupiter Equipment) has assigned these follow-ups to Shubham, Pune warehouse manager. Do con calls with the customer + Iqbal, like the one already done for 7498607895.\n' +
    '• 7498607895 has promised 28 Dec (₹45k security cheque with us) and Manipal Hospital Dec month end — follow up on those dates; everyone else by Saturday 19 Dec.\n' +
    '• Payment goes to Jupiter\'s QR; upload the screenshot on the subtask and tick it.\n\nSheet: ' + URL + '\n\nWho: Shubham'
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, title: 'Collect all pending renewal payments (₹1,99,732) — by Saturday 19 Dec', notes, updatedAt: nowIso() }), String(r.legacy_id)).run()
  return true
}

// 15 Dec (Darshan): short subtasks (number · amount · remark) on Shubham's renewals task; new task for the
// "updated rent pending sheet" tab; returns task re-synced now in the short format
export async function shubhamShort15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const sh = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Shubham%' ORDER BY id LIMIT 1").first()
  if (!sh) return false
  const D0 = '2026-12-15', D = '2026-12-19'
  const subs = async (tid, S) => {
    await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(tid)).run()
    for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: Number(tid) || tid, title: S[k][0], done: S[k][2] || 0, pos: k, due: S[k][1] || D, assignee_emp: sh.id, createdAt: nowIso() })
  }
  const r = await DB.prepare("SELECT legacy_id FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'sh15-renewals' LIMIT 1").first()
  if (r) await subs(r.legacy_id, [
    ['7498607895 · ₹51,000 · ₹45k cheque with us — promised 28 Dec', '2026-12-28'],
    ['Manipal Hospital · ₹44,232 · paying Dec month end', '2026-12-31'],
    ['8208748291 (Kunal) · ₹25,000 · returned, blank cheque with us, no answer'],
    ['9834752669 (Arnica) · ₹24,500 · on rent, no answer'],
    ['8482889234 (Rishikesh) · ₹16,000 · on rent, no answer'],
    ['9702393164 (Navnath) · ₹15,000 · returned, keeps giving dates'],
    ['7743865368 (Manda) · ₹9,000 · following up'],
    ['8888818415 · ₹6,000 · bed not returned, no answer — AT RISK'],
    ['9175278919 · ₹6,000 · Samiya following up'],
    ['7263867063 (Ravindra) · ₹3,000 · returned, no answer'],
    ['8897229404 (Tanmayee) · ₹8,000 · done', D, 1],
    ['All collected → screenshots in tracker, sheet updated, report to Darshan sir'],
  ])
  if (!(await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'sh15-rentpend'").first())) {
    const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
    const wh = P.map((x) => ({ rid: x.legacy_id, d: JSON.parse(x.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^warehouse/i.test(String(x.d.name || '').trim()))
    const title = 'Updated rent pending sheet — collect Manipal ₹55,755, settle ₹19,000 received by JDAC with Jupiter — by Saturday 19 Dec'
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D0, due: D,
      notes: 'Clear the "updated rent pending sheet" tab in the Jupiter till Sep sheet.\n\n• Still to collect: Manipal Hospital ₹55,755 (rent bill, 5 Sep).\n• "yes" = the customer paid JDAC (Darshan sir / Deepak sir a/c or cash) and Darshan sir has accepted it: ₹19,000 in total. JDAC owes this to Jupiter — settle it with Jupiter (Iqbal) in the reconciliation so it is closed in their records, then tick each.\n• Shadab Tamboli ₹1,000 cash: confirm it was received.\n• Update the sheet; report to Darshan sir.\n\nSheet: https://docs.google.com/spreadsheets/d/1fqPFn0AXDMxiQDz07Na-9UeQn44T32j8IDZhM4Z3w2Q/edit?gid=1442225837#gid=1442225837\n\nWho: Shubham',
      projectId: wh ? (Number(wh.rid) || wh.rid) : null, assigneeId: sh.legacy_id ?? null, assignee_emp: sh.id, cid: 'sh15-rentpend',
      jp: { co: 'jup', by: 'darshan', o: 'shubham', st: 'To do', tags: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    await subs(tid, [
      ['Manipal Hospital · ₹55,755 · PENDING — collect'],
      ['9850675189 · ₹6,000 · came to JDAC (Darshan sir a/c) — accepted, settle with Jupiter'],
      ['9960832813 · ₹3,000 · came to JDAC (Deepak sir a/c) — accepted, settle with Jupiter'],
      ['9552597898 (Rupali) · ₹4,500 · came to JDAC (Deepak sir a/c) — accepted, settle with Jupiter'],
      ['8407992509 · ₹4,000 · cash by Shubham to Darshan sir — settle with Jupiter'],
      ['9067402416 (Suman) · ₹1,500 · cash to Darshan bhai a/c — settle with Jupiter'],
      ['9767865558 (Shadab) · ₹1,000 · cash 23 Jul — need to confirm'],
      ['Settle ₹19,000 received by JDAC with Jupiter in the reconciliation + update sheet, report to Darshan sir'],
    ])
    await pushNewTask(env, { title, due: D, assignee_emp: sh.id, id: 'sh15-rentpend' }, 'Darshan sir')
  }
  try { const { syncReturnsSheet } = await import('./sheetsync.js'); await syncReturnsSheet(env, legacyPut, nowIso, D0, true) } catch (e) { console.error('resync', e?.message) }
  return true
}

// 15 Dec (Darshan): rent-pending task = ONLY the 3 suspense payments Shubham must explain (Manipal already paid; 6000/3000/4500 accepted)
export async function shubhamSuspense15Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'sh15-rentpend' LIMIT 1").first()
  if (!r) return false
  const sh = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Shubham%' ORDER BY id LIMIT 1").first()
  const D = '2026-12-19', tk = String(r.legacy_id)
  await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(tk).run()
  const S = ['8407992509 · ₹4,000 · R&R payment received by Shubham — where is it? give history',
    '9067402416 (Suman) · ₹1,500 · cash for rental bill — where is it? give history',
    '9767865558 (Shadab) · ₹1,000 · cash 23 Jul — confirm received, give history',
    'Send the history to Jupiter (Iqbal) so they update the sheet and remove these 3; report to Darshan sir']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: Number(tk) || tk, title: S[k], done: 0, pos: k, due: D, assignee_emp: sh ? sh.id : null, createdAt: nowIso() })
  const d = JSON.parse(r.data)
  const notes = 'On the "updated rent pending sheet" tab (Jupiter till Sep sheet), three payments are sitting as suspense payments against your name. Jupiter is the admin of this sheet — they will remove them only when you explain them.\n\n' +
    'For each one, confirm to Darshan sir: where the money is (whose account / cash with whom), the date and the history. Then send it to Jupiter (Iqbal) so they update the sheet.\n\n' +
    '(Manipal Hospital is already paid. ₹6,000, ₹3,000 and ₹4,500 are accepted by Darshan sir — not part of this task.)\n\n' +
    'Sheet: https://docs.google.com/spreadsheets/d/1fqPFn0AXDMxiQDz07Na-9UeQn44T32j8IDZhM4Z3w2Q/edit?gid=1442225837#gid=1442225837\n\nWho: Shubham'
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, title: 'Explain 3 suspense payments (₹4,000 + ₹1,500 + ₹1,000) to Darshan sir and get Jupiter to clear them — by Saturday 19 Dec', notes, updatedAt: nowIso() }), tk).run()
  return true
}

// 16 Dec (Darshan, voice): (1) "Go live and get attendance working for everyone" (Krisam) — due today, no company,
// Krisam + Nayan + Nameera on it, description updated; (2) merge the two Aman stay tasks (budget stay + Zolo) into one.
export async function attendAmanMerge16Dec(env, legacyPut, nowIso) {
  const DB = env.DB, D = '2026-12-16'
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const kr = (await emp('Krisam%')) || (await emp('Kris%')), ny = await emp('Nayan%'), na = (await emp('Nameera%')) || (await emp('Namira%'))
  const save = (id, d) => DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), String(id)).run()
  const logAdd = (d, id, t) => { const log = Array.isArray(d.jp && d.jp.log) ? d.jp.log : []; log.push({ id, ts: nowIso(), d: D, by: 'darshan', k: 'ev', e: 'edit', t }); return log }
  // 1 · attendance
  const a = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'trk-live' LIMIT 1").first()
  if (a) {
    const d = JSON.parse(a.data), jp = d.jp || {}
    const owner = kr || (d.assignee_emp ? { id: d.assignee_emp, legacy_id: d.assigneeId } : null)
    const withE = [...new Set([...(jp.withEmp || []), ...[kr, ny, na].filter(Boolean).map((e) => e.id)])].filter((x) => !owner || x !== owner.id)
    const notes = 'Attendance is not working in the Tracker for the team: staff clock in, but their attendance does not reach the Tracker (people show "Not started" and only a few attendances with selfie come through).\n\n' +
      'Nameera (HR) and Nayan (IT Team) are looking into it today, with Krisam. Find why each clock-in is not landing and fix it so every employee\'s attendance (selfie + GPS) shows in the Tracker.\n\n' +
      'Done when: every active employee who clocks in today shows as present in the Tracker, and Nameera confirms it on the attendance page.\n\nWho: Krisam, Nayan, Nameera'
    const nd = { ...d, title: 'Go live and get attendance working for everyone', notes, due: D, start: d.start || D, priority: 'Urgent', status: d.status === 'Closed' ? 'To do' : d.status, deleted: false,
      assigneeId: owner ? (owner.legacy_id ?? d.assigneeId ?? null) : d.assigneeId, assignee_emp: owner ? owner.id : d.assignee_emp,
      jp: { ...jp, co: 'none', withEmp: withE, log: logAdd(d, 'l-att16', 'Due today (Wed 16 Dec); Krisam, Nayan and Nameera on it; description updated') }, updatedAt: nowIso() }
    delete nd.jp.forNames
    await save(a.legacy_id, nd)
    for (const e of [kr, ny, na]) if (e) await pushNewTask(env, { title: nd.title, due: D, assignee_emp: e.id, id: 'trk-live' }, 'Darshan sir')
  }
  // 2 · Aman stay: keep the budget-stay task, close the Zolo one into it
  const h = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'na-aman-hotel' LIMIT 1").first()
  const z = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'n12-zolo' LIMIT 1").first()
  if (h) {
    const d = JSON.parse(h.data), tk = String(h.legacy_id)
    const notes = 'Aman needs a budget stay near Swargate, Pune for his long stay (we keep him for the next 3 months if it works out). Zolo looks like the best option — good and clean — so talk to Zolo today and close the booking.\n\n' +
      'Check the Zolo options near Swargate, get the long-stay / monthly price, confirm with Darshan sir, book it today and send the details to Aman.\n\nWho: Nameera'
    await save(tk, { ...d, title: 'Find a budget stay for Aman near Swargate — Zolo booking, talk to them and close it today', notes, due: D, status: d.status === 'Closed' ? 'To do' : d.status,
      jp: { ...(d.jp || {}), co: 'none', log: logAdd(d, 'l-merge16', 'Merged with "Zolo booking — talk to them and close it today" (same work); due today') }, updatedAt: nowIso() })
    for (const k of [...new Set([tk, String(d.id ?? tk)])]) await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(k).run()
    const S = ['Call Zolo — rooms near Swargate, long-stay / monthly price', 'Confirm the option and price with Darshan sir', 'Book it today', 'Send the booking details to Aman']
    for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: Number(tk) || tk, title: S[k], done: 0, pos: k, due: D, assignee_emp: d.assignee_emp || (na ? na.id : null), createdAt: nowIso() })
  }
  if (z) {
    const d = JSON.parse(z.data)
    await save(z.legacy_id, { ...d, deleted: true, status: 'Closed', closedAt: nowIso(), mergedInto: 'na-aman-hotel', updatedAt: nowIso() })
  }
  return true
}

// 16 Dec (Darshan, voice): Priya task becomes "Execution" — Nameera owns it; simple description; subtasks = steps
// (learn → plan the document library → settings → test calls → daily training → real-call cases → franchise → Neetu/Imran → AI receptionist)
export async function priyaExecution16Dec(env, legacyPut, nowIso) {
  const DB = env.DB, D = '2026-12-16'
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'priya-all' LIMIT 1").first()
  if (!r) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const na = (await emp('Nameera%')) || (await emp('Namira%')), ne = await emp('Neetu%'), im = await emp('Imran%')
  if (!na) return false
  const d = JSON.parse(r.data), jp = d.jp || {}, tk = String(r.legacy_id)
  const log = Array.isArray(jp.log) ? jp.log : []
  log.push({ id: 'l-priya16', ts: nowIso(), d: D, by: 'darshan', k: 'ev', e: 'edit', t: 'Renamed to "AI sales agent (Priya) — Execution"; Nameera owns it; steps rewritten' })
  const notes = 'Priya (our AI calling agent on Superfone) and an AI receptionist are among our biggest jobs now. Yesterday Priya made 419 calls — before, we did not reach even 70–80. Every business we start (Retailer Bazaar, Distributor Bazaar, franchise…) will first get an AI sales agent and an AI receptionist.\n\n' +
    'Training them must be the team\'s everyday work, not Darshan sir\'s. Nameera leads it, and trains Neetu and Imran slowly, step by step.\n\n' +
    'How Priya learns: the Superfone agent is like a project. About company, Services and products, Pricing, Timings, Location are like chats inside it. Whatever you add anywhere (documents, photos, links), Priya reads it all together. You can switch each item on or off.\n\n' +
    'How we train: after a real call where the answer was wrong, download the recording → give it to ChatGPT with "this is how we should answer" → it writes a short question → right answer document → upload it → test again.\n\n' +
    'Done when: Priya answers our common questions right on test calls, every document is in one named list, and the team trains her every day.\n\nWho: Nameera (lead), Neetu, Imran'
  const nd = { ...d, title: 'AI sales agent (Priya) — Execution', notes, due: D, start: d.start || D, priority: 'High', status: d.status === 'Closed' ? 'To do' : d.status,
    assigneeId: na.legacy_id ?? null, assignee_emp: na.id,
    jp: { ...jp, withEmp: [...new Set([...(jp.withEmp || []), ...[ne, im].filter(Boolean).map((e) => e.id)])].filter((x) => x !== na.id), log: log.slice(-200) }, updatedAt: nowIso() }
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(nd), tk).run()
  for (const k of [...new Set([tk, String(d.id ?? tk)])]) await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(k).run()
  const S = [
    ['Learn how Priya works: the sections, how she reads all documents together, how to switch items on/off, how to check her answers', D, na],
    ['Plan first: one Google Drive folder for all Priya documents — upload every document there first, with a clear topic name (Company overview, Differentiation, Pricing, Franchise…), then add it to Superfone. No duplicates.', D, na],
    ['Keep the same documents in one Claude project too — when Priya answers wrong, ask Claude which document caused it and what to fix', D, na],
    ['Settings: which leads she calls (new WhatsApp leads + our Facebook lead forms), trigger, retries if no answer (2, 3 or 4) and gap (15 min or 1 hour) — confirm with Darshan sir', D, na],
    ['Test call to your own number ("Hi Priya, I have a logistics need…") — right answer → send Darshan sir a 👍; wrong answer → fix the document', D, na],
    ['Every day: take the real call recordings → ChatGPT → question / right-answer document → upload (Drive + Superfone + Claude) → test again', '2026-12-17', na],
    ['Teach real-call cases: rate objection → offer a discount and close the booking; not booking → ask why; after booking → labels come, stick them (invoice label for delivery, box label for the rest)', '2026-12-17', na],
    ['Add a Franchise section — franchise enquiries come on the same calls', '2026-12-17', na],
    ...(ne ? [['Neetu — own one section, add documents and check Priya\'s answers daily (Nameera shows you how)', '2026-12-17', ne]] : []),
    ...(im ? [['Imran — own one section, add documents and check Priya\'s answers daily (Nameera shows you how)', '2026-12-17', im]] : []),
    ['AI receptionist for incoming calls (24 hours): train on business + policies; route queries (franchise → Mohin); team busy → note it and raise a ticket; close repeat callers politely', '2026-12-19', na],
  ]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: Number(tk) || tk, title: S[k][0], done: 0, pos: k, due: S[k][1], assignee_emp: S[k][2].id, createdAt: nowIso() })
  for (const e of [na, ne, im]) if (e) await pushNewTask(env, { title: nd.title, due: D, assignee_emp: e.id, id: 'priya-all' }, 'Darshan sir')
  return true
}

// 16 Dec (Darshan + Nameera): record what is already done on Priya — Saturday upload + tests; Sunday and evening-pickup answers fixed; 6 documents live
export async function priyaDone16Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'priya-all' LIMIT 1").first()
  if (!r) return true
  const d = JSON.parse(r.data), tk = String(r.legacy_id)
  if (String(d.notes || '').includes('Done so far')) return true
  const add = '\n\nDone so far:\n• Saturday 12 Dec: training documents uploaded to Superfone and tested.\n• Fixed after that: the Sunday question and the evening pickup question — Priya now answers both right.\n• 6 documents are live in Priya now.\n• Next: put these same 6 documents in the Google Drive folder and the Claude project (steps 2–3).'
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, notes: String(d.notes || '') + add, updatedAt: nowIso() }), tk).run()
  const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(tk).all()
  for (const x of results) { const c = JSON.parse(x.data); c.pos = (c.pos ?? 0) + 1; await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(JSON.stringify(c), String(x.legacy_id)).run() }
  await legacyPut(env, 'task_checklist', { taskId: Number(tk) || tk, title: 'Done: 6 documents uploaded and tested (Sat 12 Dec); Sunday and evening pickup answers fixed', done: 1, pos: 0, due: '2026-12-12', assignee_emp: d.assignee_emp || null, createdAt: nowIso() })
  return true
}

// 16 Dec (Darshan, voice): four Accounts Team tasks for Snehal Z — GovaaBazaar inventory, Soni Foods ledger, Jupiter Pune matching, Jupiter serial numbers
export async function snehalZ16Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'sz16-gbinv'").first()) return true
  const sn = (await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Snehal%' AND (department LIKE '%ccount%' OR designation LIKE '%ccount%') ORDER BY id LIMIT 1").first())
    || (await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Snehal Z%' OR name LIKE 'Snehal Za%') ORDER BY id LIMIT 1").first())
  if (!sn) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const acc = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^accounts?\b/i.test(String(x.d.name || '').trim()))
  const pid = acc ? (Number(acc.rid) || acc.rid) : null, D0 = '2026-12-16'
  const mk = async (cid, title, co, due, notes, S) => {
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D0, due, notes: notes + '\n\nWho: Snehal Z', projectId: pid,
      assigneeId: sn.legacy_id ?? null, assignee_emp: sn.id, cid, jp: { co, by: 'darshan', cc: ['darshan'], st: 'To do', tags: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due, assignee_emp: sn.id, createdAt: nowIso() })
    await pushNewTask(env, { title, due, assignee_emp: sn.id, id: cid }, 'Darshan sir')
  }
  await mk('sz16-gbinv', 'GovaaBazaar inventory: tally and adjust', 'gb', '2026-12-21',
    'Make the GovaaBazaar (Goa) inventory live and correct. You have made the bills since that day; only the last 1–2 days are left.\n\nFinish those bills, tally the stock sheet, send it to Atmaram to check, and fix any mismatch the same day. We did not take an opening stock, so expect some difference — find it and adjust it.\n\nDone when: the stock in the tracker matches the stock in the Goa warehouse.',
    ['Finish the last 1–2 days of bills', 'Tally the inventory sheet against all bills', 'Send the sheet to Atmaram to check', 'Find and adjust every mismatch', 'Tell Darshan sir the stock is live'])
  await mk('sz16-soni', 'Soni Foods ledger tally', 'gb', '2026-12-19',
    'Soni Foods sent goods without bills in between, and we sold them on our bills. Now they will give one bill of about ₹14–15 lakh for all of it.\n\nUse the Soni Foods ledger link (Vyapar) that Amul sent — every purchase, bill and payment opens from it, so no need to keep asking for bills. Match it with what we have sold, then get the one final bill. Meet will help.\n\nDone when: the Soni Foods ledger matches our sales and the final bill is entered.',
    ['Open the Vyapar ledger link and list all purchases, bills and payments', 'Match with our sales bills', 'Agree the final bill amount (≈ ₹14–15 lakh) with Soni Foods — Meet helps', 'Enter the final bill as a purchase', 'Report to Darshan sir'])
  await mk('sz16-juppune', 'Jupiter Pune: expenses, payments, orders and bills matched to the inventory', 'jup', '2026-12-17',
    'For the Pune warehouse (Jupiter), set up the full structure: every expense, payment, order and bill we have made, matched against the inventory.\n\nSit with Abrar (or whoever is there) in the morning and check each payment posted in the groups — what it was for and which order it belongs to.\n\nDone when: every Pune expense, payment, order and bill is mapped and matches the inventory.',
    ['List all expenses and payments from the groups', 'Map each payment to its order (sit with Abrar in the morning)', 'Match the bills with the inventory', 'Show the structure to Darshan sir'])
  await mk('sz16-jupserial', 'Jupiter Pune: inventory tally with serial numbers', 'jup', '2026-12-26',
    'Tally the Jupiter Pune warehouse inventory by serial number. Use the stock we actually hold and update Jupiter\'s records with it — do not search old history.\n\nDone when: every unit in the warehouse has its serial number in the inventory and Jupiter agrees.',
    ['Check each unit in the warehouse and note its serial number', 'Update the inventory with the serial numbers', 'Send to Jupiter to agree', 'Report to Darshan sir'])
  return true
}

// 16 Dec (Darshan): Nayan (IT Team) — remove Sofeon from the JDAC Logistics panel
export async function naySofeon16Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'n16-sofeon'").first()) return true
  const na = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Nayan%' ORDER BY id LIMIT 1").first()
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const it = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^(xenmag|it team)/i.test(String(x.d.name || '').trim()))
  const D = '2026-12-16', title = 'Remove Sofeon from our panel'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D,
    notes: 'Remove Sofeon from the JDAC Logistics panel — every place it shows up (carrier / partner list, rates, booking options, logos or links), so customers, sellers and franchisees no longer see or book it.\n\nWho: Nayan',
    projectId: it ? (Number(it.rid) || it.rid) : null, assigneeId: na ? (na.legacy_id ?? null) : null, assignee_emp: na ? na.id : null, cid: 'n16-sofeon',
    jp: { co: 'log', by: 'darshan', o: 'nayan', st: 'To do', tags: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Find every place Sofeon appears in the panel', 'Remove / switch it off everywhere', 'Check booking and rates pages no longer show it', 'Tell Darshan sir it is done']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: D, assignee_emp: na ? na.id : null, createdAt: nowIso() })
  if (na) await pushNewTask(env, { title, due: D, assignee_emp: na.id, id: 'n16-sofeon' }, 'Darshan sir')
  return true
}

// 16 Dec (Darshan): first repeating tasks on the new repeat structure — GST for Snehal Z + Meet (Accounts Team)
export async function gstRepeat16Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.jp.rep.sid') = 'rep-gst5'").first()) return true
  const sz = (await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Snehal%' AND (department LIKE '%ccount%' OR designation LIKE '%ccount%') ORDER BY id LIMIT 1").first())
    || (await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Snehal Z%' ORDER BY id LIMIT 1").first())
  if (!sz) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const acc = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^accounts?\b/i.test(String(x.d.name || '').trim()))
  const pid = acc ? (Number(acc.rid) || acc.rid) : null
  const mk = async (sid, rule, start, due, title, notes, S) => {
    const cid = (sid + '-' + due).slice(0, 40)
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'Recurring', priority: 'High', start, due, notes, projectId: pid,
      assigneeId: sz.legacy_id ?? null, assignee_emp: sz.id, cid, jp: { co: 'log', by: 'darshan', o: 'snehalz', st: 'To do', tags: ['GST', 'Monthly'], with: ['rt_meet'], rep: { on: true, sid, ...rule } }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due, assignee_emp: sz.id, createdAt: nowIso() })
    await pushNewTask(env, { title, due, assignee_emp: sz.id, id: cid }, 'Darshan sir')
  }
  await mk('rep-gst5', { f: 'monthly', s: 5, d: 5 }, '2027-01-05', '2027-01-05', 'GST: monthly GSTR filing — 5th of every month',
    'Repeating task (every month on the 5th). File the GST return due on the 5th for every company, with Meet (Accounts retainer).\nWhen you mark it Done, next month\'s task appears automatically on the 5th.\n\nWho: Snehal Z, Meet',
    ['Collect the month\'s sales / purchase data for each company', 'Check with Meet and file', 'Save the filing acknowledgement in the tracker'])
  await mk('rep-gst3b', { f: 'monthly', s: 18, d: 20 }, '2026-12-18', '2026-12-20', 'GST: GSTR-2B check + GSTR-3B filing — start 18th, file by 20th',
    'Repeating task (every month: starts on the 18th, GSTR-3B due on the 20th). Match purchases with GSTR-2B, then file GSTR-3B for every company, with Meet (Accounts retainer).\nWhen you mark it Done, next month\'s task appears automatically on the 18th.\n\nWho: Snehal Z, Meet',
    ['Download GSTR-2B and match with purchase entries', 'Prepare GSTR-3B for each company (with Meet)', 'File GSTR-3B by the 20th and pay tax', 'Save the filing acknowledgement in the tracker'])
  return true
}

// 16 Dec (Darshan): GST/TDS repeats corrected — every one starts 2 days before its due date
//   GSTR-2B: 3rd → 5th · TDS payment: 5th → 7th · GSTR-3B: 18th → 20th (Snehal Z + Meet)
export async function gstFix16Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const upd = async (sid, f) => { const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.jp.rep.sid') = ?").bind(sid).all()
    for (const r of results) { const d = JSON.parse(r.data); if (/^(done|completed?)$/i.test(String(d.status || ''))) continue; const nd = f(d); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...nd, updatedAt: nowIso() }), String(r.legacy_id)).run() } }
  await upd('rep-gst5', (d) => ({ ...d, title: 'GST: GSTR-2B check — start 3rd, due 5th', start: '2027-01-03', due: '2027-01-05',
    notes: 'Repeating task (every month: starts on the 3rd, due on the 5th). Download GSTR-2B for every company and match it with our purchase entries; list mismatches to fix before GSTR-3B. With Meet (Accounts retainer).\nWhen you mark it Done, next month\'s task appears automatically on the 3rd.\n\nWho: Snehal Z, Meet',
    jp: { ...d.jp, rep: { ...d.jp.rep, s: 3, d: 5 } } }))
  await upd('rep-gst3b', (d) => ({ ...d, title: 'GST: GSTR-3B filing — start 18th, file by 20th',
    notes: 'Repeating task (every month: starts on the 18th, GSTR-3B due on the 20th). Prepare and file GSTR-3B for every company and pay the tax, with Meet (Accounts retainer).\nWhen you mark it Done, next month\'s task appears automatically on the 18th.\n\nWho: Snehal Z, Meet' }))
  if (!(await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.jp.rep.sid') = 'rep-tds'").first())) {
    const sz = (await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Snehal%' AND (department LIKE '%ccount%' OR designation LIKE '%ccount%') ORDER BY id LIMIT 1").first())
      || (await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Snehal Z%' ORDER BY id LIMIT 1").first())
    const g = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.jp.rep.sid') = 'rep-gst3b' LIMIT 1").first()
    if (sz) {
      const pid = g ? JSON.parse(g.data).projectId : null, title = 'TDS payment — start 5th, pay by 7th', due = '2027-01-07', cid = 'rep-tds-2027-01-07'
      const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'Recurring', priority: 'High', start: '2027-01-05', due, projectId: pid,
        notes: 'Repeating task (every month: starts on the 5th, TDS due on the 7th). Work out last month\'s TDS for every company (salaries, contractors, rent, professional fees), pay it by the 7th and save the challans. With Meet (Accounts retainer).\nWhen you mark it Done, next month\'s task appears automatically on the 5th.\n\nWho: Snehal Z, Meet',
        assigneeId: sz.legacy_id ?? null, assignee_emp: sz.id, cid, jp: { co: 'log', by: 'darshan', o: 'snehalz', st: 'To do', tags: ['TDS', 'Monthly'], with: ['rt_meet'], rep: { on: true, sid: 'rep-tds', f: 'monthly', s: 5, d: 7 } }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
      const S = ['List last month\'s TDS deductions for each company', 'Check the amounts with Meet', 'Pay TDS by the 7th', 'Save the challans in the tracker']
      for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due, assignee_emp: sz.id, createdAt: nowIso() })
      await pushNewTask(env, { title, due, assignee_emp: sz.id, id: cid }, 'Darshan sir')
    }
  }
  return true
}

// 16 Dec (Darshan): Mohin + Balaji — list of potential franchisees who want to invest in a JDAC franchise (today)
export async function franchList16Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm16-fr-list'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const mo = await emp('Mohin%'), ba = await emp('Balaji%')
  if (!mo) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const al = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^alliances?/i.test(String(x.d.name || '').trim()))
  const D = '2026-12-16', title = 'Potential franchisee list — everyone who wants to invest in a JDAC franchise (send to Darshan sir today)'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D,
    notes: 'Give Darshan sir today the list of potential franchisees who want to invest in a JDAC franchise.\n\nFor each person: name, mobile, city / area, current business, investment ready (amount), interest level (hot / warm / cold), last talk date and next step.\nSources: franchisee leads in the CRM (Meta ads), calls and meetings done so far, references.\n\nWho: Mohin, Balaji',
    projectId: al ? (Number(al.rid) || al.rid) : null, assigneeId: mo.legacy_id ?? null, assignee_emp: mo.id, cid: 'm16-fr-list',
    jp: { co: 'log', by: 'darshan', o: 'mohin', st: 'To do', pj: 'pj_franchise', tags: ['Franchise'], withEmp: ba ? [ba.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Pull every franchisee lead from the CRM + calls / meetings so far', 'Call to confirm interest and investment amount', 'Mark each hot / warm / cold with next step', 'Send the list to Darshan sir today']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: D, assignee_emp: k === 1 && ba ? ba.id : mo.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: D, assignee_emp: mo.id, id: 'm16-fr-list' }, 'Darshan sir')
  if (ba) await pushNewTask(env, { title, due: D, assignee_emp: ba.id, id: 'm16-fr-list' }, 'Darshan sir')
  return true
}

// 16 Dec (Darshan): AI Fiesta Pro plan is paid till 29 Dec — Marketing (Himanshu with Om and Swapnil) uses it for AI videos before it expires
export async function aiFiesta16Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm16-ai-fiesta'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const hi = await emp('Himanshu%'), om = await emp('Om Parvate%') || await emp('Om P%'), sw = await emp('Swapnil%')
  if (!hi) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const mk = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^(marketing|smm)/i.test(String(x.d.name || '').trim()))
  const S0 = '2026-12-16', D = '2026-12-29', title = 'Use AI Fiesta before it expires on 29 Dec — make AI videos for our brands'
  const W = [['omparvate', om], ['swapnil', sw]].filter((x) => x[1])
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: S0, due: D,
    notes: 'Our AI Fiesta Pro plan (₹6,999 for 3 months) is already paid and expires on 29 December 2026. Use it fully before then.\n\nMake AI videos and creatives for our brands (JDAC Logistics, Franchise, GovaaBazaar, HR Consultancy, Jupiter, JDAC Studios) — reels, ads, explainers, whatever works best.\nSave every finished video in the shared Drive and post the link in this task chat.\nSplit the work between Himanshu, Om and Swapnil so the plan is used every day till 29 Dec.',
    projectId: mk ? (Number(mk.rid) || mk.rid) : null, assigneeId: hi.legacy_id ?? null, assignee_emp: hi.id, cid: 'm16-ai-fiesta',
    jp: { co: 'studios', by: 'darshan', o: 'himanshu', st: 'To do', tags: ['AI video', 'Marketing'], with: W.map((x) => x[0]), withEmp: W.map((x) => x[1].id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['Plan the list of AI videos to make till 29 Dec (brand, idea, format)', hi], ['JDAC Logistics + Franchise AI videos', om || hi], ['GovaaBazaar + HR Consultancy AI videos', sw || hi], ['Jupiter + JDAC Studios AI videos', hi], ['Put all finished videos in Drive and share links here by 29 Dec', hi]]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: k === 0 ? '2026-12-17' : D, assignee_emp: C[k][1].id, createdAt: nowIso() })
  for (const e of [hi, ...W.map((x) => x[1])]) await pushNewTask(env, { title, due: D, assignee_emp: e.id, id: 'm16-ai-fiesta' }, 'Darshan sir')
  return true
}

// 18 Dec (Darshan): Nameera sends Aman a strict mail to return the advance paid to him, and follows it up till it is returned — HR team
export async function amanAdvance18Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm18-aman-advance'").first()) return true
  const na = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Nameera%' OR name LIKE 'Namira%') ORDER BY id LIMIT 1").first()
  if (!na) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const hr = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^hr\b|human/i.test(String(x.d.name || '').trim()))
  const S0 = '2026-12-18', D = '2026-12-22', title = 'Mail Aman to return the advance paid to him — strict mail and follow up till returned'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: S0, due: D,
    notes: 'Aman has left JDAC. Send him a firm, formal mail asking him to return the advance amount paid to him: state the amount, the date it was paid, a clear deadline to return it and the account to pay into, and that further action will follow if it is not returned. Keep Darshan sir in CC.\n\nFollow up on the mail (mail + call) until the full amount is back, and record each follow-up here.',
    projectId: hr ? (Number(hr.rid) || hr.rid) : null, assigneeId: na.legacy_id ?? null, assignee_emp: na.id, cid: 'm18-aman-advance',
    jp: { co: 'log', by: 'darshan', o: 'nameera', st: 'To do', cc: ['darshan'], tags: ['HR', 'Exit'], with: [], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['Confirm the advance amount and date paid (with Accounts)', S0], ['Send the strict mail to Aman (Darshan sir in CC)', S0], ['Follow-up 1 — mail + call if no reply', '2026-12-20'], ['Follow-up 2 — final reminder with deadline', D], ['Advance received — confirm with Accounts', '2026-12-31']]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: na.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: D, assignee_emp: na.id, id: 'm18-aman-advance' }, 'Darshan sir')
  return true
}

// 19 Dec (Darshan): Himanshu checks the new AWS Amplify free (Basic) plan properly — what it is, what it gives, whether we can use it
export async function amplify19Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm19-aws-amplify'").first()) return true
  const hi = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first()
  if (!hi) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const L = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const it = L.find((x) => /^(it\b|it team|xenmag)/i.test(String(x.d.name || '').trim())) || L.find((x) => /^admin/i.test(String(x.d.name || '').trim()))
  const S0 = '2026-12-19', D = '2026-12-23', title = 'Check AWS Amplify free plan — what it gives and whether we can host on it'
  const notes = 'AWS relaunched Amplify on 30 Nov 2026 with a free "Basic" plan (no time limit): website hosting + PostgreSQL database + user login + data API in one AWS account. Paid: Pro $20/month, Pro Plus $45/month.\n\n' +
    'Basic (free) per month: 5 vCPU-hours compute incl. builds, 400 GB-hours memory, 1 million CDN requests, 100 GB data transfer, 100 BCU-hours backend per backend, 2 GB database storage; up to 25 apps, 2 backends. No overage on Basic — when a limit runs out, the site or backend PAUSES till next month (site stops serving after 1M requests / 100 GB). Backends pause after 7 days of no use.\n\n' +
    'Separate offer: new AWS accounts also get up to $200 Free Tier credits ($100 at sign-up + $100 by trying services) for 6 months.\n\n' +
    'Not covered: custom domain DNS (Route 53), CloudWatch logs beyond 5 GB, other AWS services.\n\n' +
    'Check properly and report to Darshan sir: is it available in the Mumbai (India) region, does it fit our sites (Next.js / static / WordPress?), would 5 vCPU-hours and 1M requests be enough for jdac.in or our landing pages, and what it would cost us vs today (Hostinger / Cloudflare). Sources: docs.aws.amazon.com/amplify (Pricing and spend limits), aws.amazon.com/amplify/pricing'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Medium', start: S0, due: D, notes,
    projectId: it ? (Number(it.rid) || it.rid) : null, assigneeId: hi.legacy_id ?? null, assignee_emp: hi.id, cid: 'm19-aws-amplify',
    jp: { co: 'log', by: 'darshan', o: 'himanshu', st: 'To do', cc: ['darshan'], tags: ['Server', 'Research'], with: [], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['Read the Amplify Basic plan: allowances, limits, what pauses when a limit runs out', S0], ['Check Mumbai (India) region and which of our sites/tech it can host', '2026-12-20'], ['Try a free test deploy of one landing page (no card, Basic plan only)', '2026-12-22'], ['One-page summary to Darshan sir: fit or not, limits, cost vs Hostinger/Cloudflare', D]]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: hi.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: D, assignee_emp: hi.id, id: 'm19-aws-amplify' }, 'Darshan sir')
  return true
}

// 19 Dec (Darshan): Swapnil makes 2 home-care videos (podcast / news-influencer style), edited, by 12:30 pm today
export async function homeCare19Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm19-homecare-videos'").first()) return true
  const sw = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Swapnil%' ORDER BY id LIMIT 1").first()
  if (!sw) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const mk = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^(marketing|smm)/i.test(String(x.d.name || '').trim()))
  const T = '2026-12-19', title = 'Home care — 2 videos, podcast / news-influencer style, edited — give Darshan sir by 12:30 pm today'
  const notes = 'Make 2 short videos (Reels, 9:16, 30–60 sec, Hinglish) in a podcast or news-influencer style — one person talking to camera, natural, not like an ad. People should feel like SAVING the video.\n\n' +
    'Message: treatment has become very expensive, but most people do not know that home care can give hospital-like care at home — oxygen, hospital bed, monitor, nursing — at a very affordable cost, rentals from only ₹599 a month. So a patient can recover relaxed at home for 2–3 months.\n\n' +
    'RULE: never speak against hospitals or name any hospital. Hospitals are for emergencies and surgery; home care is for the long recovery after. Respect hospitals, show the USP of home care.\n\n' +
    '6 script angles — Darshan sir picks 2 (start with ★ if no reply):\n' +
    '1. ★ "Did you know?" news-style — "Hospital ka bill ₹5,000 a day… par recovery ghar pe bhi ho sakti hai." Fact → shock → ₹599/month → save this.\n' +
    '2. ★ Podcast clip — two people talking (host + guest), guest explains: after discharge, the same setup at home — bed, oxygen, monitor, nurse visits.\n' +
    '3. "3 things nobody tells you after discharge" — list format, very saveable.\n' +
    '4. Family story — son/daughter taking care of a parent at home, calm and relaxed instead of running to the hospital daily.\n' +
    '5. Cost comparison on screen — a month of recovery: hospital stay vs home care setup (no hospital names), ends with "from ₹599/month".\n' +
    '6. Myth vs fact — "Ghar pe hospital-level care possible nahi" → MYTH, with what equipment and nursing can do at home.\n\n' +
    'End both with a soft CTA: "Save this for your family" + our number / link. Proper editing: captions, cuts, B-roll of equipment, music low under voice.'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Urgent', start: T, due: T, notes,
    projectId: mk ? (Number(mk.rid) || mk.rid) : null, assigneeId: sw.legacy_id ?? null, assignee_emp: sw.id, cid: 'm19-homecare-videos',
    jp: { co: 'jupiter', by: 'darshan', o: 'swapnil', st: 'To do', cc: ['darshan'], tags: ['Home care', 'Video', 'Reels'], with: [], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['Pick 2 of the 6 angles (★ ones if no reply) and write the 2 scripts', T], ['Shoot both videos — natural, podcast / news style', T], ['Edit properly — captions, B-roll, music, CTA', T], ['Send both edited videos to Darshan sir by 12:30 pm', T]]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: sw.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: T, assignee_emp: sw.id, id: 'm19-homecare-videos' }, 'Darshan sir')
  return true
}

// 19 Dec (Darshan): Marketing team redesigns all ~6 Jupiter Equipment Google Ads landing pages to get more leads
export async function jupiterLP19Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm19-jupiter-lp'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const mk = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^marketing/i.test(String(x.d.name || '').trim()))
  let lead = null
  if (mk && mk.d.manager_emp != null) lead = await DB.prepare('SELECT id, legacy_id, name FROM employees WHERE id = ? AND active = 1').bind(Number(mk.d.manager_emp)).first()
  const sw = await emp('Swapnil%'), hi = await emp('Himanshu%'), om = await emp('Om Parvate%') || await emp('Om P%')
  const owner = lead || sw
  if (!owner) return false
  const key = (e) => String(e.name || '').trim().split(/\s+/)[0].toLowerCase() + (/^om\s+p/i.test(e.name || '') ? 'parvate' : '')
  const W = [sw, hi, om].filter((e) => e && e.id !== owner.id)
  const S0 = '2026-12-19', D = '2026-12-31', title = 'Redesign all Jupiter Equipment Google Ads landing pages (~6) to get more leads'
  const notes = 'All the landing pages we use for Jupiter Equipment Google Ads (about 6) must be properly redesigned — professional, standard, and planned to bring more and better leads.\n\n' +
    'For every page:\n• One clear offer above the fold (product + "rent from ₹…/month" + city), matching the Google ad keyword it gets traffic from\n• Big Call and WhatsApp buttons, sticky on mobile; short lead form (name, phone, equipment, area)\n• Trust: real photos of our equipment, delivery and setup, reviews, years in business, "delivered in hours"\n• Clear rental price list, what is included (delivery, installation, service), FAQs\n• Fast on mobile (under 3 sec), works on slow networks\n• Conversion tracking checked: form submit, call click, WhatsApp click → Google Ads\n\n' +
    'Plan first, then build. Show Darshan sir the plan and the first redesigned page before doing the rest.'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: S0, due: D, notes,
    projectId: mk ? (Number(mk.rid) || mk.rid) : null, assigneeId: owner.legacy_id ?? null, assignee_emp: owner.id, cid: 'm19-jupiter-lp',
    jp: { co: 'jupiter', by: 'darshan', o: key(owner), st: 'To do', cc: ['darshan'], tags: ['Jupiter', 'Landing page', 'Google Ads'], with: W.map(key), withEmp: W.map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['List all Jupiter Google Ads landing pages with their ad keywords, leads and cost per lead today', '2026-12-21'], ['Redesign plan: structure, offer, copy and design for each page — show Darshan sir', '2026-12-23'], ['Redesign the first page and get it approved', '2026-12-26'], ['Redesign the remaining pages', '2026-12-30'], ['Check tracking (form, call, WhatsApp) and go live; compare leads after 1 week', D]]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: owner.id, createdAt: nowIso() })
  for (const e of [owner, ...W]) await pushNewTask(env, { title, due: D, assignee_emp: e.id, id: 'm19-jupiter-lp' }, 'Darshan sir')
  return true
}

// 21 Dec (Darshan): Darshan gives XENMAG the task sheet for daily integration work + a bugs tab, sets 2 daily meetings, confirms and pays today
export async function xenmag21Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-xenmag-sheet'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const L = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const it = L.find((x) => /xenmag/i.test(String(x.d.name || ''))) || L.find((x) => /^(it\b|it team)/i.test(String(x.d.name || '').trim()))
  const T = '2026-12-21', title = 'XENMAG — give the task sheet, set the daily process and pay them today'
  const notes = 'XENMAG gives us a dedicated team that keeps integrating, every day:\n• AI calling agent\n• AI receptionist\n• WhatsApp chatbot and WhatsApp AI chatbot\n\n' +
    'Task sheet with 2 tabs:\n1. Integrations — what to build next, owner, status, date (continuous, every day)\n2. Bugs — every bug we find gets added here, with date, screen and status\n\n' +
    'Two meetings run side by side:\n• Daily bugs meeting — go through the Bugs tab, fix and close\n• Integrations meeting — progress and next steps, so the integration work never stops\n\n' +
    'Today: explain and show this process to XENMAG, confirm it with them, and get their payment done today itself.'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Urgent', start: T, due: T, notes,
    projectId: it ? (Number(it.rid) || it.rid) : null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm21-xenmag-sheet',
    jp: { co: 'log', by: 'darshan', o: 'darshan', st: 'To do', tags: ['XENMAG', 'AI agent', 'WhatsApp'], with: [], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = ['Make the task sheet: Integrations tab + Bugs tab', 'Explain and show the process to XENMAG (dedicated team, 2 daily meetings)', 'Fix the 2 meeting times: daily bugs meeting + integrations meeting', 'Confirm with XENMAG', 'Pay XENMAG today']
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k], done: 0, pos: k, due: T, assignee_emp: da.id, createdAt: nowIso() })
  return true
}

// 21 Dec (Darshan, after the 2 five-hour Jupiter meetings): project "Jupiter Pune — Warehouse Closure" + its tasks
// (Shubham termination, tell Jupiter the warehouse goes to a franchisee, staff hand-over decision, sales-partner offer,
// new model for the Camp warehouse) and the "one person, one campaign" pivot task.
export async function jupiterClose21Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-shubham-term'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const na = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Nameera%' OR name LIKE 'Namira%') ORDER BY id LIMIT 1").first()
  if (!da || !na) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const L = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const team = (re) => L.find((x) => re.test(String(x.d.name || '').trim()))
  const hr = team(/^hr\b|human/i), adm = team(/^admin/i), wh = team(/^warehouse/i)
  const tid = (x) => (x ? (Number(x.rid) || x.rid) : null)
  // the project
  const r = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first(); if (!r) return false
  const cur = JSON.parse(r.data); cur.tkProj = Array.isArray(cur.tkProj) ? cur.tkProj : []
  let p = cur.tkProj.find((x) => x.id === 'pj_jupclose')
  if (!p) { p = { id: 'pj_jupclose', by: 'darshan', at: '2026-12-21' }; cur.tkProj.push(p) }
  const tms = [adm, hr, wh].filter(Boolean).map((x) => String(x.rid))
  Object.assign(p, { n: 'Jupiter Pune — Warehouse Closure', team: tms[0] || '', teams: tms, co: 'jupiter', st: 'Active', due: '2027-01-31', ownEmp: da.id,
    goal: 'Close JDAC\'s Jupiter Pune warehouse operations on good terms by 31 Jan 2027 (1-month notice). Keep the Camp warehouse for JDAC (not handed to Jupiter), settle staff, and keep the Jupiter marketing retainership running.' })
  delete p.own
  cur.updatedAt = nowIso(); cur.updatedBy = 'Darshan Soni'
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'team_settings' AND legacy_id = 'main'").bind(JSON.stringify(cur)).run()

  const mk = async ({ cid, title, team: tm, owner, o, with: W = [], pri, start, due, notes, tags, subs, pj = 'pj_jupclose', co = 'jupiter' }) => {
    const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: pri, start, due, notes,
      projectId: tid(tm), assigneeId: owner.legacy_id ?? null, assignee_emp: owner.id, cid,
      jp: { co, pj, by: 'darshan', o, st: 'To do', cc: ['darshan'], tags, with: W.map((x) => x.k), withEmp: W.map((x) => x.e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: subs[k][0], done: 0, pos: k, due: subs[k][1], assignee_emp: owner.id, createdAt: nowIso() })
    for (const e of [owner, ...W.map((x) => x.e)]) if (e.id !== da.id) await pushNewTask(env, { title, due, assignee_emp: e.id, id: cid }, 'Darshan sir')
  }
  await mk({ cid: 'm21-shubham-term', title: 'Termination letter to Shubham — last working day 30 Dec 2026', team: hr, owner: na, o: 'nameera', with: [{ k: 'darshan', e: da }], pri: 'Urgent', start: '2026-12-21', due: '2026-12-22', tags: ['HR', 'Exit'],
    notes: 'Darshan sir has decided to end Shubham\'s job. Reason: he was told a day in advance to be at the Camp warehouse for the Jupiter visit (Sagar bhai and team, 20 Dec, 11 am) and to get it cleaned before they came; he refused and did not come.\n\nIssue a formal termination letter with last working day 30 Dec 2026. Before his exit, run the exit plan in the Tracker: his open tasks and Jupiter work (returns pickups, renewal follow-ups, inventory updates on the Jupiter panel) go to Zubair or whoever Darshan sir decides; company assets returned; final settlement as Darshan sir approves.',
    subs: [['Draft the termination letter (reason + last day 30 Dec 2026)', '2026-12-21'], ['Darshan sir approves the letter', '2026-12-22'], ['Send the letter to Shubham (mail + hard copy)', '2026-12-22'], ['Hand over his Jupiter work and open Tracker tasks (exit plan)', '2026-12-29'], ['Collect company assets (SIM, phone, keys etc.)', '2026-12-30'], ['Final settlement as approved by Darshan sir, then close his login', '2026-12-30']] })
  await mk({ cid: 'm21-jup-warehouse', title: 'Tell Jupiter: Camp warehouse is going to a franchisee — they must find their own warehouse', team: adm, owner: da, o: 'darshan', pri: 'Urgent', start: '2026-12-21', due: '2026-12-23', tags: ['Jupiter', 'Warehouse'],
    notes: 'After the meetings JDAC is backing out of running Jupiter Pune (Jupiter did not accept revised pricing). The Camp warehouse and its infrastructure (cameras etc.) are JDAC\'s and are NOT to be handed to Jupiter. Tell Jupiter that the warehouse is being given to a franchisee, so they need to find their own warehouse. JDAC runs operations for one more month (notice period) — closing 31 Jan 2027. Marketing retainership continues.',
    subs: [['Call/meet Jupiter: warehouse goes to a franchisee, not available to them', '2026-12-23'], ['Formal mail to Jupiter: backing out, operations close on 31 Jan 2027, find your own warehouse', '2026-12-23']] })
  await mk({ cid: 'm21-jup-staff', title: 'Decide Zubair, Abrar and Samadhan — keep for JDAC or hand over to Jupiter', team: adm, owner: da, o: 'darshan', pri: 'High', start: '2026-12-21', due: '2027-01-10', tags: ['Jupiter', 'Warehouse', 'Staff'],
    notes: 'Jupiter wants Zubair (Darshan sir quoted ₹25,000) and Samadhan. Plan kept pending: wait for Jupiter to ask for the team. If a Pune courier/pickup business at the Camp warehouse is set up, keep Zubair and Abrar for it. If not, hand them over to Jupiter on good terms: they resign from JDAC and accept Jupiter\'s offer letter and terms directly — JDAC takes nothing and stays out of it after that.',
    subs: [['Wait for Jupiter to ask for the team', '2027-01-05'], ['Decide: keep Zubair + Abrar for a Pune courier team, or hand over', '2027-01-08'], ['If handing over: share salaries, staff resign here, Jupiter gives offer letters directly', '2027-01-10']] })
  await mk({ cid: 'm21-jup-salespartner', title: 'Offer Jupiter a sales-partner deal — our telecaller converts the leads, on commission', team: adm, owner: da, o: 'darshan', pri: 'Medium', start: '2026-12-31', due: '2027-01-05', tags: ['Jupiter', 'Sales'],
    notes: 'Once Jupiter has finalised their own warehouse (10–15 days), offer: JDAC puts a telecaller (someone like Tanuja) on the leads our marketing already generates, only for sales conversion, for a percentage. Delivery, returns, pickup, maintenance and service stay fully with Jupiter. Every lead must be assigned to our caller in our CRM so conversions are credited clearly.',
    subs: [['Work out the commission % and how leads are credited (our CRM)', '2027-01-02'], ['Find the telecaller', '2027-01-04'], ['Make the offer to Jupiter', '2027-01-05']] })
  await mk({ cid: 'm21-camp-model', title: 'Set a new business model for the Camp warehouse before 31 Jan', team: adm, owner: da, o: 'darshan', pri: 'High', start: '2026-12-22', due: '2027-01-31', tags: ['Warehouse', 'Logistics'],
    notes: 'The Camp warehouse is in a good central Pune location, no tempo problems, JDAC\'s own setup, 2 years without problems. To avoid the rent loss after Jupiter leaves, set a model within the month: run it as a super-franchisee / small logistics work, or a Pune pickup-and-drop courier business, or give it to the franchisee (~₹1 lakh/month). If nothing works, give notice on the warehouse too.',
    co: 'log', subs: [['List options: own pickup/drop courier, super-franchisee, give to franchisee', '2026-12-31'], ['Pick one and plan team (Zubair/Abrar?) and cost', '2027-01-10'], ['Start it — or give notice on the warehouse', '2027-01-31']] })
  await mk({ cid: 'm21-pivot', title: 'Pivot: one person, one campaign — each person makes their campaign profitable', team: adm, owner: da, o: 'darshan', with: [{ k: 'nameera', e: na }], pri: 'High', start: '2026-12-22', due: '2026-12-26', tags: ['Pivot', 'Campaigns'], pj: null, co: 'log',
    notes: 'One person handles one campaign end to end and is responsible for making it profitable (more than their daily cost). Marketing (budget, videos), AI sales agent, WhatsApp AI bot, IT and CRM are given by Darshan sir and the team; the person only works the leads: listen to the AI calls, find potential customers, call, understand the pain point, close, and process the order. E.g. Balaji = vendors (onboarding), Snehal B = HR companies, Neetu = manufacturers, Mohin = e-commerce customers. If someone cannot make their campaign grow, replace them.',
    subs: [['Daily cost per person (salary + overheads) — with Nameera and Snehal Z', '2026-12-23'], ['Campaign for Mohin: e-commerce customers (Marketing team)', '2026-12-24'], ['Campaign for Neetu: manufacturers (Marketing team)', '2026-12-24'], ['Each campaign gets its CRM, AI agent call number and WhatsApp bot', '2026-12-26'], ['Daily 15-min one-to-one with each campaign owner: leads, closures, what they need', '2026-12-26'], ['Training funnel for campaign owners (with Nameera)', '2026-12-26']] })
  return true
}

// 21 Dec (Darshan): today — analyse Saturday (19 Dec) calls and leads of Neetu's campaign / AI sales agent; then start the
// "every person in profit" structure today: one-to-ones, targets, questions, what each person needs from us
export async function satAnalysis21Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-sat-analysis'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const na = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Nameera%' OR name LIKE 'Namira%') ORDER BY id LIMIT 1").first()
  if (!da || !na) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const adm = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^admin/i.test(String(x.d.name || '').trim()))
  const T = '2026-12-21', title = 'Saturday (19 Dec) analysis: calls and leads of Neetu\'s campaign, then start "every person in profit" today'
  const notes = 'Staff say the calls did not go out. Check Saturday 19 Dec for Neetu\'s campaign (AI sales agent on Superfone): how many leads came, how many calls the agent made, how many were answered, and which CRM stage each lead is in now.\n\n' +
    'Then, starting TODAY: talk to each person one by one, understand their problems, set their target (more than their daily cost), and give them what they need (campaign, CRM, AI agent, WhatsApp bot, training). Daily 15-min one-to-one with each from today.'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Urgent', start: T, due: T, notes,
    projectId: adm ? (Number(adm.rid) || adm.rid) : null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm21-sat-analysis',
    jp: { co: 'log', by: 'darshan', o: 'darshan', st: 'To do', cc: ['darshan'], tags: ['AI agent', 'Pivot', 'Analysis'], with: ['nameera'], withEmp: [na.id] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = ['Saturday 19 Dec: number of leads that came in (Neetu\'s campaign)', 'Calls made by the AI agent — how many answered, how many did not go out and why', 'Stage of every Saturday lead in the CRM now', 'One-to-one with each person: problems, questions, what they need', 'Set each person\'s target (above daily cost) and the daily 15-min one-to-one from today']
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k], done: 0, pos: k, due: T, assignee_emp: k < 3 ? na.id : da.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: T, assignee_emp: na.id, id: 'm21-sat-analysis' }, 'Darshan sir')
  return true
}

// 21 Dec (Darshan): Darshan sends Balaji the vendor document (for vendor onboarding)
export async function balajiVendorDoc21Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-balaji-vendor-doc'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const ba = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Balaji%' ORDER BY id LIMIT 1").first()
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const adm = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^admin/i.test(String(x.d.name || '').trim()))
  const T = '2026-12-21'
  await legacyPut(env, 'tasks', { title: 'Send the vendor document to Balaji', status: 'To do', type: 'One-time', priority: 'High', start: T, due: T,
    notes: 'Send Balaji the vendor document he needs for vendor (local transporter) onboarding.',
    projectId: adm ? (Number(adm.rid) || adm.rid) : null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm21-balaji-vendor-doc',
    jp: { co: 'log', by: 'darshan', o: 'darshan', st: 'To do', cc: ['darshan'], tags: ['Vendor'], with: ba ? ['balaji'] : [], withEmp: ba ? [ba.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  return true
}

// 21 Dec (Darshan): new carrier kit page — add it to the existing "Carrier Kits" task (Regional Carriers)
export async function carrierKit21Dec(env, legacyPut, nowIso) {
  const DB = env.DB, URL = 'https://jdacstudios.com/jdac-carrier-kit/', TAG = 'New carrier kit (21 Dec)'
  const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND (json_extract(data, '$.cid') = 'aman-dec-T3' OR lower(trim(json_extract(data, '$.title'))) = 'carrier kits')").all()
  const L = results.map((r) => ({ r, d: JSON.parse(r.data) })).filter((x) => !x.d.deleted)
  if (L.length) {
    for (const x of L) { if (String(x.d.notes || '').includes(TAG)) continue
      x.d.notes = String(x.d.notes || '') + `\n\n${TAG}: ${URL}`; x.d.updatedAt = nowIso()
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(x.d), x.r.legacy_id).run() }
    return true
  }
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  await legacyPut(env, 'tasks', { title: 'Carrier Kits', status: 'To do', type: 'One-time', priority: 'Medium', start: '2026-12-21', due: '2026-12-31',
    notes: `Carrier kit for the regional carrier meetings (ACPL and others).\n\n${TAG}: ${URL}`, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm21-carrier-kit',
    jp: { co: 'log', pj: 'pj_regional', by: 'darshan', o: 'darshan', st: 'To do', cc: ['darshan'], tags: ['Carriers'], with: [], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  return true
}

// 21 Dec (Darshan): Darshan makes a proper marketing kit for local vendor onboarding, so Balaji can send it to vendors
export async function vendorKit21Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-vendor-kit'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const ba = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Balaji%' ORDER BY id LIMIT 1").first()
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const adm = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^admin/i.test(String(x.d.name || '').trim()))
  const S0 = '2026-12-21', D = '2026-12-23'
  const tid = await legacyPut(env, 'tasks', { title: 'Make the local vendor onboarding marketing kit and give it to Balaji', status: 'To do', type: 'One-time', priority: 'High', start: S0, due: D,
    notes: 'Balaji onboards local vendors / transporters (₹999 listing fee to put their rates on the JDAC website, no guarantee of business; JDAC earns ~12% when the vendor gets business). He needs a proper onboarding marketing kit to send to vendors who respond to the vendor campaign.\n\nMake the kit (what JDAC is, how listing works, fee, what the vendor gets, steps to join) and hand it to Balaji so he can send it to every vendor lead.',
    projectId: adm ? (Number(adm.rid) || adm.rid) : null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm21-vendor-kit',
    jp: { co: 'log', by: 'darshan', o: 'darshan', st: 'To do', cc: ['darshan'], tags: ['Vendor', 'Marketing kit'], with: ba ? ['balaji'] : [], withEmp: ba ? [ba.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['Content: about JDAC, how listing works, ₹999 fee, what the vendor gets, steps to join', S0], ['Design the kit (page / PDF link)', '2026-12-22'], ['Give it to Balaji to send to every vendor lead', D]]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: da.id, createdAt: nowIso() })
  return true
}

// 21 Dec (Darshan): Darshan makes a creative for local transporters and adds it to the local transporters kit, for Balaji to send to his contacts
export async function transKit21Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-transporter-creative'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const ba = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Balaji%' ORDER BY id LIMIT 1").first()
  if (!da) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const ad = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^admin/i.test(String(x.d.name || '').trim()))
  const S0 = '2026-12-21', D = '2026-12-22', title = 'Creative for local transporters — add it to the local transporters kit for Balaji'
  const notes = 'Make a creative for local transporters (what JDAC offers them and why to join us) and add it to the local transporters kit, so Balaji can use it and send it to his transporter contacts any way he wants (WhatsApp, mail, print).\n\nKeep a short 4-line text version with it that Balaji can paste with the creative.'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: S0, due: D, notes,
    projectId: ad ? (Number(ad.rid) || ad.rid) : null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm21-transporter-creative',
    jp: { co: 'log', by: 'darshan', o: 'darshan', st: 'To do', tags: ['Vendor development', 'Transporters kit'], with: ba ? ['balaji'] : [], withEmp: ba ? [ba.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['Make the creative for local transporters', S0], ['Write the 4-line text to go with it', S0], ['Add both to the local transporters kit', D], ['Share the kit with Balaji', D]]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: da.id, createdAt: nowIso() })
  if (ba) await pushNewTask(env, { title, due: D, assignee_emp: ba.id, id: 'm21-transporter-creative' }, 'Darshan sir')
  return true
}

// 21 Dec (Darshan): Shubham is being let go — Nameera mails him (simple and sober); Shubham closes his work in 10 days: renewals + final Jupiter audit with sign-off
export async function shubhamExit21Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-shubham-close'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const sh = await emp('Shubham%') || await DB.prepare("SELECT id, legacy_id FROM employees WHERE name LIKE 'Shubham%' ORDER BY active DESC, id DESC LIMIT 1").first(), na = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Nameera%' OR name LIKE 'Namira%') ORDER BY id LIMIT 1").first()
  if (!sh || !na) { console.error('shubham exit: missing', !!sh, !!na); return false }
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const L = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const pj = (re) => { const x = L.find((y) => re.test(String(y.d.name || '').trim())); return x ? (Number(x.rid) || x.rid) : null }
  const T = '2026-12-21', END = '2026-12-30'
  // 1. Update Nameera's existing termination task (m21-shubham-term): by mail, simple and sober; reason; his 2 closing jobs; salary 5–10 Jan
  const r1 = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-shubham-term'").first()
  if (r1) { const d = JSON.parse(r1.data)
    d.notes = String(d.notes || '') + '\n\nUpdate 21 Dec (Darshan sir): send it BY MAIL — keep everything on mail, simple and sober. Say we are closing this up and, because of his indisciplined work, we are giving him a termination. Before leaving he must finish 2 things within 10 days: (1) clear all Jupiter renewal work, (2) do the final inventory audit with Jupiter and get Jupiter\'s sign that the inventory is matched — then he can close down his work. His salary for these last 10 days (about ₹16–17k pro-rata) will be cleared between 5 and 10 January.'
    d.updatedAt = nowIso(); d.jp = { ...(d.jp || {}), cc: [...new Set([...((d.jp || {}).cc || []), 'darshan'])] }
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r1.legacy_id).run()
    const { results: ck } = await DB.prepare("SELECT 1 FROM legacy_records WHERE tbl = 'task_checklist' AND json_extract(data, '$.taskId') = ? AND json_extract(data, '$.title') LIKE 'Pay Shubham%'").bind(r1.legacy_id).all()
    if (!ck.length) await legacyPut(env, 'task_checklist', { taskId: r1.legacy_id, title: 'Pay Shubham for his last 10 days (with Accounts) between 5 and 10 January', done: 0, pos: 20, due: '2027-01-10', assignee_emp: na.id, createdAt: nowIso() }) }
  // 2. Shubham — close down his work
  const t2 = 'Close your work before leaving — clear Jupiter renewals and final inventory audit with Jupiter sign-off'
  const id2 = await legacyPut(env, 'tasks', { title: t2, status: 'To do', type: 'One-time', priority: 'Urgent', start: T, due: END,
    notes: 'As soon as possible, within 10 days:\n1. Clear all Jupiter renewal work (every pending renewal and payment follow-up closed).\n2. Do the final inventory audit with Jupiter and get Jupiter\'s sign that the inventory is matched.\n\nAfter both are done you can close down your work.',
    projectId: pj(/^warehouse/i), assigneeId: sh.legacy_id ?? null, assignee_emp: sh.id, cid: 'm21-shubham-close',
    jp: { co: 'jupiter', by: 'darshan', o: 'shubham', st: 'To do', cc: ['darshan', 'nameera'], tags: ['Jupiter', 'Exit'], with: [], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C2 = [['Clear all Jupiter renewal work', '2026-12-26'], ['Final inventory audit with Jupiter', '2026-12-29'], ['Get Jupiter\'s sign: inventory matched', END], ['Hand over and close down your work', END]]
  for (let k = 0; k < C2.length; k++) await legacyPut(env, 'task_checklist', { taskId: id2, title: C2[k][0], done: 0, pos: k, due: C2[k][1], assignee_emp: sh.id, createdAt: nowIso() })
  await pushNewTask(env, { title: t2, due: END, assignee_emp: sh.id, id: 'm21-shubham-close' }, 'Darshan sir')
  return true
}

// 21 Dec (Darshan): vendor document task → Marketing Team, JDAC Logistics; Darshan with Himanshu and Balaji; due today
export async function vendorDocMkt21Dec(env, nowIso) {
  const DB = env.DB
  const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-balaji-vendor-doc'").all()
  const L = results.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !x.d.deleted)
  if (!L.length) return false
  const emp = (q) => DB.prepare('SELECT id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const hi = await emp('Himanshu%'), ba = await emp('Balaji%')
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const mk = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^(marketing|smm)/i.test(String(x.d.name || '').trim()))
  for (const x of L) {
    const jp = { ...(x.d.jp || {}), co: 'log', with: ['himanshu', 'balaji'], withEmp: [hi, ba].filter(Boolean).map((e) => e.id) }
    const nd = { ...x.d, title: 'Send the vendor document — Darshan, Himanshu, Balaji', due: '2026-12-21', projectId: mk ? (Number(mk.rid) || mk.rid) : x.d.projectId, jp, updatedAt: nowIso(), updatedBy_name: 'Darshan Soni' }
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(nd), String(x.rid)).run()
  }
  return true
}

// 21 Dec (Darshan, call): (1) vendor document + local vendor onboarding marketing kit → ONE task (Marketing, Darshan+Himanshu+Balaji, today)
// (2) ask Superfone whether Darshan must stay one of the 8 users  (3) outbound sales agent: vendor + seller campaigns, by 23 Dec
// (4) daily inbound development (receptionist + WhatsApp) with everyone's inputs
export async function calls21Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const E = { hi: await emp('Himanshu%'), ba: await emp('Balaji%'), na: await emp('Nameera%'), ne: await emp('Neetu%'), im: await emp('Imran%'), mo: await emp('Mohin%') }
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const PJ = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const pj = (re) => { const x = PJ.find((p) => re.test(String(p.d.name || '').trim())); return x ? (Number(x.rid) || x.rid) : null }
  const T = '2026-12-21', ids = (...a) => a.filter(Boolean).map((e) => e.id)
  const { results: R } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') IN ('m21-balaji-vendor-doc', 'm21-transporter-creative')").all()
  const L = R.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !x.d.deleted)
  // (1) merge
  const main = L.find((x) => x.d.cid === 'm21-balaji-vendor-doc'), kit = L.find((x) => x.d.cid === 'm21-transporter-creative')
  if (main) {
    const title = 'Vendor onboarding: send Balaji the vendor document + the local vendor onboarding marketing kit'
    const notes = 'One task for both:\n1. Send Balaji the vendor document he needs for vendor (local transporter) onboarding.\n2. Make the local vendor onboarding marketing kit (creative for local transporters — what JDAC offers them and why to join us — plus a short text) and give it to Balaji, so he can send it to his transporter contacts any way he wants (WhatsApp, mail, print).\n\nTeam: Marketing. Company: JDAC Logistics. Due today.\n\nWho: Darshan, Himanshu, Balaji'
    const jp = { ...(main.d.jp || {}), co: 'log', o: 'darshan', with: ['himanshu', 'balaji'], withEmp: ids(E.hi, E.ba), tags: ['Vendor development', 'Transporters kit'] }
    if (kit) for (const l of ((kit.d.jp || {}).log) || []) if (l && l.k === 'msg') (jp.log = jp.log || []).push({ ...l, t: '[from “' + kit.d.title + '”] ' + (l.t || '') })
    const st = [DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...main.d, title, notes, start: T, due: T, priority: 'High', projectId: pj(/^(marketing|smm)/i) ?? main.d.projectId, assignee_emp: da.id, jp, updatedAt: nowIso(), updatedBy_name: 'Darshan Soni' }), String(main.rid))]
    if (kit) st.push(DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...kit.d, deleted: true, mergedInto: 'm21-balaji-vendor-doc', status: 'Closed', closedAt: nowIso(), updatedAt: nowIso(), updatedBy_name: 'Darshan Soni' }), String(kit.rid)))
    const tid = String(main.d.id || main.rid)
    st.push(DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(tid))
    const C = [['Send the vendor document to Balaji', da], ['Make the creative for local transporters', E.hi || da], ['Write the short text to go with it', E.hi || da], ['Put the local vendor onboarding marketing kit together', E.hi || da], ['Give the kit to Balaji — Balaji confirms he has it', E.ba || da]]
    C.forEach((c, k) => { const id = 'c' + Date.now() + String(k).padStart(3, '0'); st.push(DB.prepare('INSERT INTO legacy_records (tbl, legacy_id, data) VALUES (?, ?, ?)').bind('task_checklist', id, JSON.stringify({ id, taskId: main.d.id || main.rid, title: c[0], done: 0, pos: k, due: T, assignee_emp: c[1].id, createdAt: nowIso() }))) })
    await DB.batch(st)
  }
  const have = async (cid) => !!(await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first())
  const mk = async (cid, o, oK, x) => { if (await have(cid)) return null
    return legacyPut(env, 'tasks', { title: x.title, status: 'To do', type: x.type || 'One-time', priority: 'High', start: T, due: x.due, notes: x.notes, projectId: x.pid, assigneeId: o.legacy_id ?? null, assignee_emp: o.id, cid,
      jp: { co: 'log', by: 'darshan', o: oK, st: 'To do', tags: x.tags, with: x.with.map((w) => w[0]).filter((k, i) => x.with[i][1]), withEmp: ids(...x.with.map((w) => w[1])) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' }) }
  const sub = async (tid, L2, due) => { if (tid) for (let k = 0; k < L2.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: L2[k][0], done: 0, pos: k, due, assignee_emp: (L2[k][1] || da).id, createdAt: nowIso() }) }
  // (2) Superfone users
  const t2 = await mk('m21-superfone-8users', E.na || da, E.na ? 'nameera' : 'darshan', { title: 'Ask Superfone support: does Darshan sir need to be one of our 8 users?', due: '2026-12-22', pid: pj(/^admin/i), tags: ['Superfone'], with: [['darshan', da]],
    notes: 'We bought the Superfone pack for 8 users, and Darshan sir is one of the 8 — so only 7 are left for the team.\n\nDarshan sir does not need to make calls. The AI only routes calls: a vendor call goes to Balaji, a seller call to the right person, an HR call to Snehal (Snehal is not in Superfone yet).\n\nAsk Superfone customer support: does the account owner (Darshan sir) have to stay as one of the 8 users, or can we remove him and use that seat for someone who takes calls (e.g. Snehal)?\n\nWho: Nameera, Darshan' })
  await sub(t2, [['Call / chat Superfone support with the question', E.na], ['Tell Darshan sir the answer', E.na], ['If allowed: free Darshan sir\'s seat and decide who gets it (e.g. Snehal for HR calls)', da]], '2026-12-22')
  // (3) outbound sales agent
  const t3 = await mk('m21-agent-outbound', da, 'darshan', { title: 'Sales agent (outbound): train one bot for 2 campaigns — vendor + seller', due: '2026-12-23', pid: pj(/^cse/i), tags: ['AI sales agent', 'Vendor development'], with: [['nameera', E.na], ['balaji', E.ba]],
    notes: 'Inbound is the receptionist (trained from our document). This task is OUTBOUND — calls the sales agent makes.\n\nWe get two kinds of people right now (franchise later):\n1. Sellers — to book orders. The agent pitches booking with JDAC.\n2. Vendors — local transporters who want to become JDAC vendors. Separate campaign; the agent starts the call differently.\n\nOne bot must be trained to handle both campaigns: a different opening and pitch for each, chosen by the campaign the contact comes from.\n\nWhere we are: discussion done, training done. Darshan sir will get the customer kit. Use the same inbound document / training as the base, then add the vendor and seller scripts. Contacts coming in from the vendor campaign go to Balaji.\n\nDone by 23 Dec.\n\nWho: Darshan, Nameera, Balaji' })
  await sub(t3, [['Give Darshan sir the customer kit', E.na], ['Vendor campaign script: opening + pitch for local transporters', E.ba], ['Seller campaign script: opening + pitch for order booking', E.na], ['Train the one bot with both campaigns (base = inbound document)', E.na], ['Test calls for both campaigns — fix mistakes', da], ['Vendor contacts from the campaign reach Balaji', E.ba]], '2026-12-23')
  // (4) daily inbound development
  const t4 = await mk('m21-inbound-daily', da, 'darshan', { title: 'Daily: inbound development — receptionist (calls) + WhatsApp, everyone\'s inputs', type: 'Daily', due: T, pid: pj(/^cse/i), tags: ['AI sales agent', 'Inbound'],
    with: [['balaji', E.ba], ['nameera', E.na], ['neetu', E.ne], ['imran', E.im], ['mohin', E.mo]],
    notes: 'Every day we improve INBOUND together: the AI receptionist on calls and the WhatsApp replies.\n\n• During the day: anyone with an idea, a mistake they heard, or a customer question the bot handled badly writes it in this task\'s chat.\n• Every evening: we go through the chat and update the inbound (receptionist script/document + WhatsApp) with everyone\'s opinions and observations.\n\nWho: Darshan, Balaji, Nameera, Neetu, Imran, Mohin' })
  await sub(t4, [['Everyone: post today\'s inputs in this task\'s chat', da], ['Evening: update the receptionist (calls) with today\'s inputs', E.na], ['Evening: update the WhatsApp replies with today\'s inputs', E.na]], T)
  for (const [t, title, list] of [[t3, 'Sales agent (outbound): vendor + seller campaigns', [E.na, E.ba]], [t4, 'Daily: inbound development', [E.ba, E.na, E.ne, E.im, E.mo]], [t2, 'Ask Superfone: is Darshan sir needed in the 8 users?', [E.na]]])
    if (t) for (const e of list) if (e) await pushNewTask(env, { title, due: T, assignee_emp: e.id, id: t }, 'Darshan sir')
  return true
}

// 21 Dec (Darshan, call): WhatsApp AI chatbot — how to build it, and run it inside our own CRM Tracker. IT Team, daily with XENMAG, due Fri 25 Dec
export async function waBot21Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-wa-aibot'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const ny = await emp('Nayan%'), na = await emp('Nameera%')
  const o = ny || da; if (!o) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const it = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^(it\b|it team|xenmag)/i.test(String(x.d.name || '').trim()))
  const S0 = '2026-12-21', D = '2026-12-25', title = 'WhatsApp AI chatbot — find how to build it and run it inside our CRM Tracker'
  const notes = 'Build a WhatsApp AI chatbot that answers whatever a customer asks, correctly, from our information.\n\nThis week (5 working days, daily with XENMAG — Krisam and Nayan):\n1. Identify how we can build the WhatsApp AI chatbot (which WhatsApp API / number, which AI, cost).\n2. How it will be executed: what it answers, when it hands over to a person, how it learns from our inbound document.\n3. Most important: how the chatbot can run directly inside our own CRM Tracker panel — chats come into the CRM, the bot replies from there, the team sees and takes over any chat.\n4. Agree the plan and start building.\n\nDue Friday 25 Dec.\n\nWho: Nayan, Krisam (XENMAG), Darshan, Nameera'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: S0, due: D, notes,
    projectId: it ? (Number(it.rid) || it.rid) : null, assigneeId: o.legacy_id ?? null, assignee_emp: o.id, cid: 'm21-wa-aibot', tags: [{ n: 'WhatsApp bot', c: '#16A34A' }],
    jp: { co: 'log', by: 'darshan', o: ny ? 'nayan' : 'darshan', st: 'To do', tags: ['WhatsApp bot', 'AI'], with: ['krishna', 'darshan', ...(na ? ['nameera'] : [])].filter((k) => k !== (ny ? 'nayan' : 'darshan')), withEmp: [da, na].filter(Boolean).map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['Mon 21: options to build the WhatsApp AI chatbot (API, number, AI, cost)', '2026-12-21'], ['Tue 22: how it works — what it answers, when it hands over to a person', '2026-12-22'],
    ['Wed 23: how it runs inside our CRM Tracker panel (chats in CRM, bot replies, team can take over)', '2026-12-23'], ['Thu 24: final plan + cost agreed with Darshan sir', '2026-12-24'], ['Fri 25: start building / first working test', '2026-12-25']]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: o.id, createdAt: nowIso() })
  if (na) await pushNewTask(env, { title, due: D, assignee_emp: na.id, id: tid }, 'Darshan sir')
  return true
}

// 21 Dec (Darshan, call): project "E-commerce Customers" — lead owner Mohin. Tasks: integration discussion (Nayan, Mohin, Darshan),
// marketing videos/creatives + campaign, customer kit, sales agent for e-commerce. Also: Google Meet integration task → Nayan (not Neetu).
export async function ecom21Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const mo = await emp('Mohin%')
  if (!da || !mo) return false
  const E = { ny: await emp('Nayan%'), na: await emp('Nameera%'), sw: await emp('Swapnil%'), om: await emp('Om Parvate%'), hi: await emp('Himanshu%') }
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const L = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const team = (re) => L.find((x) => re.test(String(x.d.name || '').trim())), tid = (x) => (x ? (Number(x.rid) || x.rid) : null)
  const cse = team(/^cse/i), mkt = team(/^(marketing|smm)/i), it = team(/^(it\b|it team|xenmag)/i)
  // the project
  const r = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first(); if (!r) return false
  const cur = JSON.parse(r.data); cur.tkProj = Array.isArray(cur.tkProj) ? cur.tkProj : []
  let p = cur.tkProj.find((x) => x.id === 'pj_ecom'); if (!p) { p = { id: 'pj_ecom', by: 'darshan', at: '2026-12-21' }; cur.tkProj.push(p) }
  const tms = [cse, mkt, it].filter(Boolean).map((x) => String(x.rid))
  Object.assign(p, { n: 'E-commerce Customers', team: tms[0] || '', teams: tms, co: 'log', st: 'Active', due: '2027-01-31', ownEmp: mo.id,
    goal: 'Bring e-commerce sellers onto JDAC: seller account, their website connected, rates shown, bookings flowing. Mohin owns it: leads into the CRM, talks to them, integrates them and reports every day.' })
  delete p.own
  cur.updatedAt = nowIso(); cur.updatedBy = 'Darshan Soni'
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'team_settings' AND legacy_id = 'main'").bind(JSON.stringify(cur)).run()
  const K = { da: 'darshan', mo: 'mohin', ny: 'nayan', na: 'nameera', sw: 'swapnil', om: 'omparvate', hi: 'himanshu' }, all = { da, mo, ...E }
  const have = async (cid) => !!(await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first())
  const mk = async ({ cid, title, tm, o, w, due, notes, tags, subs }) => {
    if (await have(cid)) return
    const owner = all[o], W = w.filter((k) => all[k])
    const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-21', due, notes, projectId: tid(tm), assigneeId: owner.legacy_id ?? null, assignee_emp: owner.id, cid,
      jp: { co: 'log', pj: 'pj_ecom', by: 'darshan', o: K[o], st: 'To do', tags, with: W.map((k) => K[k]), withEmp: W.map((k) => all[k].id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: subs[k][0], done: 0, pos: k, due: subs[k][2] || due, assignee_emp: (all[subs[k][1]] || owner).id, createdAt: nowIso() })
    for (const k of [o, ...W]) if (all[k].id !== da.id) await pushNewTask(env, { title, due, assignee_emp: all[k].id, id: cid }, 'Darshan sir')
  }
  await mk({ cid: 'ec21-integration', title: 'E-commerce: integration discussion with Mohin (Nayan + Darshan) — tomorrow', tm: it || cse, o: 'mo', w: ['ny', 'da'], due: '2026-12-22', tags: ['E-commerce'],
    notes: 'Discussion tomorrow (22 Dec): Nayan and Darshan sir explain the whole integration process to Mohin. This is Mohin\'s training.\n\n1. When an e-commerce customer comes: how we make their seller account.\n2. How Mohin attaches (connects) their website.\n3. How he shows them our rates.\n4. How he shows a sample booking.\n\nDone when: Mohin can do all four on his own.\n\nWho: Mohin, Nayan, Darshan',
    subs: [['How to make the customer\'s seller account', 'ny'], ['How to connect their website', 'ny'], ['How to show them our rates', 'ny'], ['How to show a sample booking', 'ny'], ['Mohin does all four once on his own', 'mo']] })
  await mk({ cid: 'ec21-campaign', title: 'E-commerce: videos + creatives + campaign for e-commerce customers (Mohin\'s leads)', tm: mkt || cse, o: 'da', w: ['na', 'sw', 'om', 'mo'], due: '2026-12-22', tags: ['E-commerce', 'Campaign'],
    notes: 'Discussion tomorrow (22 Dec) with the Marketing team.\n\nMake videos and creatives that target e-commerce customers on our website, and start a campaign specially for Mohin. The first videos go out tomorrow.\n\nMohin\'s job from the campaign: bring all the leads into the CRM, talk to them, integrate them and bring back the answers every day. Mohin works only on e-commerce customers.\n\nWho: Darshan, Nameera, Swapnil, Om Parvate, Mohin',
    subs: [['Discussion with the Marketing team — what to make', 'da'], ['Videos for e-commerce customers', 'sw'], ['Creatives for e-commerce customers', 'om'], ['Start the campaign — leads land in the CRM for Mohin', 'na'], ['Mohin: daily — call the leads, integrate, report answers', 'mo']] })
  await mk({ cid: 'ec21-customer-kit', title: 'E-commerce: customer kit for Mohin — creatives, documents, videos in one link', tm: mkt || cse, o: 'mo', w: ['da', 'na', 'hi'], due: '2026-12-23', tags: ['E-commerce', 'Customer kit'],
    notes: 'Make the customer kit Mohin sends to his e-commerce customers — like the kit we made for Balaji.\n\nEverything Mohin feels his customers need (merchandising): creatives, documents, videos, anything and everything — in one link he understands and can share.\n\n(The training for Mohin himself is the integration discussion with Nayan.)\n\nWho: Mohin, Darshan, Nameera, Himanshu',
    subs: [['Mohin: list what his customers need to see', 'mo'], ['Creatives', 'hi'], ['Documents (how it works, rates, steps)', 'hi'], ['Videos', 'hi'], ['One link with everything — share with Mohin', 'hi'], ['Mohin checks it and starts using it', 'mo']] })
  await mk({ cid: 'ec21-agent', title: 'E-commerce: sales agent (AI calling) — answers e-commerce customers, gives Mohin the analysis', tm: cse, o: 'na', w: ['mo', 'da'], due: '2026-12-23', tags: ['E-commerce', 'AI sales agent'],
    notes: 'Update the AI sales agent for e-commerce customers:\n1. Train it on how to answer e-commerce customers.\n2. Verify how it answers them (test calls).\n3. It gives Mohin an analysis of each lead.\n4. Mohin uses that analysis to give the customer a demo and execute (seller account, website, rates, first booking).\n\nWho: Nameera, Mohin, Darshan',
    subs: [['Train the agent for e-commerce customers', 'na'], ['Test calls — verify its answers', 'da'], ['Agent sends Mohin the analysis of each lead', 'na'], ['Mohin: demo + execution from the analysis', 'mo']] })
  // Google Meet integration task → Nayan
  if (E.ny) { const { results: G } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'trk-meet'").all()
    for (const g of G) { const d = JSON.parse(g.data); if (d.deleted) continue
      const jp = { ...(d.jp || {}), o: 'nayan', with: ((d.jp || {}).with || []).filter((k) => k !== 'neetu' && k !== 'nayan') }
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, assignee_emp: E.ny.id, assigneeId: E.ny.legacy_id ?? null, jp, updatedAt: nowIso(), updatedBy_name: 'Darshan Soni' }), String(g.legacy_id)).run() } }
  return true
}

// 21 Dec (Darshan, call — part 2): inbound receptionist training; Neetu daily money summary; Superfone AI agent → our Tracker (IT, 31 Dec);
// Jupiter Google Ads → CRM (Nayan); Neetu + Imran 60 regular customers; break-even + target incentives (Darshan + Nameera, before Sat 26 Dec);
// the IT task Darshan made (AI calling agent / receptionist / WhatsApp chatbot) given to Himanshu → Darshan, Nameera, Krisam, Nayan
export async function calls21DecB(env, legacyPut, nowIso) {
  const DB = env.DB
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const A = { da, na: await emp('Nameera%'), ne: await emp('Neetu%'), im: await emp('Imran%'), ny: await emp('Nayan%'), hi: await emp('Himanshu%'), ba: await emp('Balaji%'), mo: await emp('Mohin%') }
  const K = { da: 'darshan', na: 'nameera', ne: 'neetu', im: 'imran', ny: 'nayan', hi: 'himanshu', ba: 'balaji', mo: 'mohin', kr: 'krishna' }
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const PJ = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const team = (re) => { const x = PJ.find((p) => re.test(String(p.d.name || '').trim())); return x ? (Number(x.rid) || x.rid) : null }
  const T = '2026-12-21'
  const have = async (cid) => !!(await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first())
  const mk = async ({ cid, title, tm, o, w = [], due, notes, tags, subs = [], type = 'One-time', co = 'log', pj }) => {
    if (await have(cid)) return
    const owner = A[o] || da, W = w.filter((k) => k === 'kr' || A[k])
    const id = await legacyPut(env, 'tasks', { title, status: 'To do', type, priority: 'High', start: T, due, notes, projectId: tm, assigneeId: owner.legacy_id ?? null, assignee_emp: owner.id, cid,
      jp: { co, ...(pj ? { pj } : {}), by: 'darshan', o: A[o] ? K[o] : 'darshan', st: 'To do', tags, with: W.map((k) => K[k]), withEmp: W.filter((k) => A[k]).map((k) => A[k].id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: subs[k][0], done: 0, pos: k, due: subs[k][2] || due, assignee_emp: (A[subs[k][1]] || owner).id, createdAt: nowIso() })
    for (const k of [o, ...W]) if (A[k] && A[k].id !== da.id) await pushNewTask(env, { title, due, assignee_emp: A[k].id, id: cid }, 'Darshan sir')
  }
  const cse = team(/^cse/i), it = team(/^(it\b|it team|xenmag)/i), adm = team(/^admin/i)
  await mk({ cid: 'm21b-receptionist', title: 'Inbound receptionist training — AI receptionist routes every call to the right person', tm: cse, o: 'na', w: ['da'], due: '2026-12-23', tags: ['AI sales agent', 'Inbound'],
    notes: 'Train the AI receptionist (inbound calls) on Superfone. One number for everything — the receptionist first finds out what the caller wants, then transfers:\n• Vendor (local transporter wants to join) → Balaji\n• E-commerce seller → Mohin\n• Seller / order booking → Neetu / Imran\n• HR (jobs / HR consultancy) → Snehal\n\nBase: the inbound document we already made. Set the routing rule for each role.\n\nWho: Nameera, Darshan',
    subs: [['Write the routing rule for each role (vendor, e-commerce, seller, HR)', 'na'], ['Train the receptionist from the inbound document + routing', 'na'], ['Test calls for each kind of caller', 'da'], ['Fix mistakes from the daily inbound inputs', 'na']] })
  await mk({ cid: 'm21b-neetu-summary', title: 'Daily: Neetu posts today\'s summary in the group — payments received, orders booked, revenue', tm: cse, o: 'ne', due: T, type: 'Daily', tags: ['Daily report'],
    notes: 'Every evening Neetu posts a simple message in the group with what she closed today:\n• Money received today (₹)\n• Number of orders booked\n• Revenue of those orders (₹)\n\nThis is for now, while she uses the Superfone CRM. Later it comes straight from the Tracker once Superfone is in our CRM.\n\nWho: Neetu', subs: [['Post today\'s summary in the group: payments received, orders booked, revenue', 'ne']] })
  await mk({ cid: 'm21b-agent-tracker', title: 'Our own AI sales agent in the Tracker — learn from Superfone, then build it in our CRM (with XENMAG)', tm: it, o: 'da', w: ['na', 'kr', 'ny'], due: '2026-12-31', tags: ['AI sales agent', 'XENMAG'],
    notes: 'Right now we build the AI agent on Superfone. Goal: learn how Superfone does it (and its limits), then build our own AI sales agent inside our Tracker CRM — complete the agent and run it from the Tracker.\n\nHow these agents work: the voice bot only talks; the thinking comes from the AI connected behind it (it sends each customer question to the AI and speaks the answer).\n\nRoadmap with XENMAG, one chapter at a time (1–3 days each), each one built, explained to us and handed over:\n1. AI sales agent (calling) + the AI behind it\n2. WhatsApp bot — which one, how to connect, flows\n3. Calling numbers — which platform, inbound calls, routing to each person\nAlso find out: one person on many CRMs (Logistics, Jupiter …) — how calls are limited/routed so a person only gets the calls of their CRM.\n\nTwo separate daily meetings with XENMAG: one for development, one for bugs from the whole team — so new development and bugs don\'t block each other.\n\nTarget 31 Dec — if not possible, we extend.\n\nWho: Darshan, Nameera, Krisam, Nayan',
    subs: [['Understand how Superfone\'s agent works and its limits', 'na', '2026-12-23'], ['Roadmap with XENMAG — chapters and dates', 'da', '2026-12-23'], ['Chapter 1: AI sales agent in the Tracker (with the AI behind it)', 'ny'], ['Chapter 2: WhatsApp bot in the Tracker', 'ny'], ['Chapter 3: calling numbers + routing', 'ny'], ['Two daily meetings set with XENMAG: development + bugs', 'da', T]] })
  await mk({ cid: 'm21b-jup-gads-crm', title: 'Jupiter Google Ads leads straight into a Jupiter CRM in the Tracker (for Nadeem)', tm: it, o: 'ny', w: ['da'], due: '2026-12-24', co: 'jupiter', tags: ['Jupiter', 'Google Ads', 'CRM'],
    notes: 'Connect Jupiter Equipment\'s Google Ads leads directly into a Jupiter CRM in our Tracker (like Meta ads → Tracker). We make that CRM for Nadeem, and Nadeem works the leads from there.\n\n(Done so far: Delhivery API and Meta ads → Tracker — Darshan sir to review.)\n\nWho: Nayan, Darshan',
    subs: [['Jupiter CRM in the Tracker, ready for Nadeem', 'ny'], ['Google Ads lead form → Jupiter CRM, automatic', 'ny'], ['Test lead arrives in the CRM', 'ny'], ['Darshan sir reviews: Delhivery API + Meta ads → Tracker', 'da']] })
  await mk({ cid: 'm21b-regulars60', title: 'Sellers: 60 regular customers — Neetu + Imran (30 each), new leads → regulars', tm: cse, o: 'ne', w: ['im'], due: '2027-01-31', tags: ['Sellers', 'Regular customers'],
    notes: 'Neetu and Imran stay one sellers team (one WhatsApp number, so leads cannot be split by campaign; no territory split for now). Customer segments: Mohin = e-commerce, Balaji = vendors, Neetu + Imran = sellers.\n\nEach handles their own new leads and turns the good ones into REGULAR customers (order again and again). Tag them "Regular" in the CRM and keep talking to them every day.\n\nTarget: 60 regular customers together (30 each).\n\nLater, once the regulars bring enough revenue: one person works only regulars, a new CSE takes the new leads.\n\nWho: Neetu, Imran',
    subs: [['Neetu: tag regular customers daily (target 30)', 'ne'], ['Imran: tag regular customers daily (target 30)', 'im'], ['Talk to every regular customer for repeat orders', 'ne'], ['Weekly count of regulars to Darshan sir', 'ne']] })
  await mk({ cid: 'm21b-breakeven', title: 'Break-even per person + targets + incentives — set it up in the Tracker (before Sat 26 Dec)', tm: adm, o: 'da', w: ['na'], due: '2026-12-26', tags: ['Targets', 'Incentives', 'Accounts'],
    notes: 'Before any incentive, each person must reach their break-even. First stage: work out how much each person must bring in, and show it in the Tracker.\n\nPeople and segments: Mohin (e-commerce), Balaji (vendors), Neetu + Imran (sellers), Snehal (HR consultancy).\n\nRough numbers (to confirm with Accounts):\n• Monthly cost ≈ ₹6 lakh overheads (salaries ₹3.5–4 lakh + rent etc. ~₹2 lakh) + ₹1.5 lakh Meta ads ≈ ₹7.5 lakh\n• Shared equally — no partiality: ≈ ₹1,20,000 per person per month\n• 24 working days → ≈ ₹5,000 profit per person per day\n• Count PAYMENT RECEIVED (not orders) — what actually came in today.\n\nThen: each person\'s target to cover ₹5,000/day (e.g. how many vendors / sellers / placements that means), and target-based incentives that change each month with the target and segment (not always ₹200 or 1%).\n\nWho: Darshan, Nameera (+ Accounts for the monthly expense)',
    subs: [['Accounts: confirm the real monthly expense (salaries, rent, Meta, other)', 'na', '2026-12-23'], ['Break-even per person per day (payment received)', 'da'], ['What that means for each segment (vendors, sellers, e-commerce, HR)', 'da'], ['Show each person\'s daily target vs payment received in the Tracker', 'na'], ['Incentive structure on top of break-even, per segment, this month', 'da']] })
  // the IT task Darshan made himself, given to Himanshu by mistake
  if (A.hi) {
    const { results: R } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND CAST(json_extract(data, '$.assignee_emp') AS TEXT) = ? AND (lower(json_extract(data, '$.title')) LIKE '%chatbot%' OR lower(json_extract(data, '$.title')) LIKE '%receptionist%' OR lower(json_extract(data, '$.title')) LIKE '%calling agent%')").bind(String(A.hi.id)).all()
    for (const r of R) { const d = JSON.parse(r.data); if (d.deleted || String(d.projectId) !== String(it)) continue
      const jp = { ...(d.jp || {}), o: 'darshan', with: ['nameera', 'krishna', 'nayan'], withEmp: [A.na, A.ny].filter(Boolean).map((e) => e.id) }
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, assignee_emp: da.id, assigneeId: da.legacy_id ?? null, jp, updatedAt: nowIso(), updatedBy_name: 'Darshan Soni' }), String(r.legacy_id)).run() }
  }
  return true
}

// 21 Dec (Darshan): Swapnil owns the Social Media panel — daily paid + organic content for every company, festival wishes, nothing inactive
export async function swapnilSocial21Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-swapnil-social'").first()) return true
  const sw = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Swapnil%' ORDER BY id LIMIT 1").first()
  if (!sw) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const mk = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^marketing/i.test(String(x.d.name || '').trim()))
  const S0 = '2026-12-21', D = '2026-12-31', title = 'Social Media panel — you own it: daily paid + organic content for every company'
  const notes = 'Panels and owners: Social Media = Swapnil · Performance Marketing = Om · IT & Development = Himanshu.\n\n' +
    'You own the Social Media panel (Companies → Studios → Social Media). Give it 1–2 hours every day.\n\n' +
    'Every day:\n• 4–5 videos — for paid campaigns (always new videos and new scripts) and for organic growth, with the same aggression for both. You own the final video even when someone else edits it.\n• Statics, carousels, shorts and stories as many as you can (ChatGPT etc. is fine for statics/carousels).\n\n' +
    'Companies: JDAC Logistics, GovaaBazaar, Retailer Bazaar, Distributor Bazaar, JDAC HR Consultancy, JDAC Studios, Bahiram, Jupiter (one account for Pune + Mumbai).\n' +
    'Focus where Darshan sir says, but NO account stays inactive: for the companies not in focus (e.g. Distributor Bazaar, Retailer Bazaar) schedule posts ahead the way HR Consultancy runs on its own, and always post the festival wishes (Christmas, New Year) for all of them.\n\n' +
    'Adding a post in the panel: pick the brand → the platforms (Facebook, Instagram, LinkedIn, website — one post can go to many) → the type (static, carousel, reel/short, story) → tag the person in it (Neetu, Atmaram, Darshan sir…) → save. Everything you add shows in Tools → Creative Library, so staff (e.g. Balaji) can take a creative and send it to customers on WhatsApp themselves.'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: S0, due: D, notes,
    projectId: mk ? (Number(mk.rid) || mk.rid) : null, assigneeId: sw.legacy_id ?? null, assignee_emp: sw.id, cid: 'm21-swapnil-social',
    jp: { co: 'studios', by: 'darshan', o: 'swapnil', st: 'To do', cc: ['darshan'], tags: ['Social media', 'Content plan'], with: [], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['Daily content plan for paid + organic — 4–5 videos a day, show Darshan sir', '2026-12-22'], ['Christmas wishes posted for all companies', '2026-12-24'], ['Schedule posts ahead for the companies not in focus (Distributor Bazaar, Retailer Bazaar…)', '2026-12-27'], ['New Year wishes posted for all companies', D], ['Every post added in the Social Media panel with brand, platforms, type and person', D]]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: sw.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: D, assignee_emp: sw.id, id: 'm21-swapnil-social' }, 'Darshan sir')
  return true
}

// 21 Dec (Darshan): Darshan works out how to attach the Claude API to the tracker's chat section, so people can chat and develop right there
export async function claudeChat21Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-claude-chat'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const L = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const pj = L.find((x) => /^jdac tracker/i.test(String(x.d.name || '').trim())) || L.find((x) => /xenmag|^it\b|it team/i.test(String(x.d.name || '')))
  const S0 = '2026-12-21', D = '2026-12-24', title = 'Attach the Claude API to the tracker chat section — chat and develop right there'
  const notes = 'Goal: anyone who wants can chat with Claude inside the tracker\'s chat section and get work/development done there, without leaving the app.\n\n' +
    'How it would work (to decide):\n• Take a Claude API key from console.anthropic.com (paid per use) and keep it only on our server (Cloudflare worker secret) — never inside the app.\n' +
    '• The chat section sends the message to our server, the server asks Claude and sends the answer back into the chat.\n' +
    '• Decide who gets it (all staff or only some), a monthly spend limit, and what it can do: only answer/write, or also change the tracker (development needs XENMAG / our repo flow, with review before anything goes live).\n' +
    '• Decide the model and keep chats saved per person.\n\nOutcome: a short plan with cost per month and who can use it, then give the build to XENMAG.'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Medium', start: S0, due: D, notes,
    projectId: pj ? (Number(pj.rid) || pj.rid) : null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm21-claude-chat',
    jp: { co: '', by: 'darshan', o: 'darshan', st: 'To do', tags: ['Claude API', 'Chat', 'Tracker'], with: [], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = ['Get a Claude API key and set a monthly spend limit', 'Decide who can use it and what it may do (chat only, or also develop)', 'Plan with XENMAG: chat section → our server → Claude → reply in chat', 'Try it with one person, then open it to the team']
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k], done: 0, pos: k, due: D, assignee_emp: da.id, createdAt: nowIso() })
  return true
}

// 21 Dec (Darshan): daily CSE performance check — Om (performance marketing) owns the report, Nameera makes the team act on it, Darshan in for the first days
export async function cseDaily21Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-cse-daily'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const om = await emp('Om Parvate%') || await emp('Om P%')
  const na = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Nameera%' OR name LIKE 'Namira%') ORDER BY id LIMIT 1").first()
  const da = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!om) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const mk = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^marketing/i.test(String(x.d.name || '').trim()))
  const T = '2026-12-21', title = 'Daily CSE performance check — calls, talk time, lead stages, tags, revenue (per person, per campaign)'
  const notes = 'Why: on 21 Dec we found the team was not being checked after the monitoring moved away — Mohin made 2 calls on Saturday, Balaji 13, Neetu 25, Imran 32 against 250–300 leads a day; out of 1,554 leads (13–21 Dec) about 46% sit in Contacted / Chase / no stage, and not a single booking has revenue entered. This must never happen again.\n\n' +
    'Who: Om (performance marketing) owns this report every day. If the report or the data is not right, Om tells Nameera, and Nameera makes sure the people do the work. Darshan sir sits in for the first days, then it runs between Om and Nameera — it never stops as long as these positions exist.\n\n' +
    'Every day, per person (Neetu, Imran, Mohin, Balaji, and the AI agent Priya) from Superfone + CRM:\n' +
    '• Calls: outgoing, incoming, missed — and TALK TIME (the main target now: talk time per head goes up only when they really talk to customers, again and again).\n' +
    '• Lead stages: how many leads came, how many are stuck in Contacted / Chase 1 / Chase 2 / Open / no stage — nothing should stay without a stage.\n' +
    '• Tags and customer segment filled on every lead.\n' +
    '• Revenue entered against every booking (by number) — revenue per campaign and per person.\n' +
    '• Campaign-wise: leads, conversions and revenue per campaign (WhatsApp CTA and the others).\n' +
    '• Priya (AI agent): how many leads she called and how fast — potential leads must be called instantly by the team.\n\n' +
    'Targets per person (talk time, calls, conversions): set with Darshan sir and written here.'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'Recurring', priority: 'Urgent', start: T, due: T, notes,
    projectId: mk ? (Number(mk.rid) || mk.rid) : null, assigneeId: om.legacy_id ?? null, assignee_emp: om.id, cid: 'm21-cse-daily',
    jp: { co: 'log', by: 'darshan', o: 'om', st: 'To do', tags: ['CSE', 'Daily report', 'Targets'], with: ['nameera', 'darshan'].filter((k) => (k === 'nameera' ? na : da)), withEmp: [na && na.id, da && da.id].filter(Boolean), rep: { on: true, f: 'daily', sid: 'cse-daily-check' } }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = ['Pull yesterday\'s calls, talk time and missed calls per person (Superfone)', 'Lead stages: count stuck in Contacted / Chase / Open / no stage, per person', 'Check tags and revenue entered on every booking; revenue per campaign', 'Share the report with Nameera and Darshan sir — compare with each person\'s target', 'Nameera talks to anyone below target the same day']
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k], done: 0, pos: k, assignee_emp: k === 4 && na ? na.id : om.id, createdAt: nowIso() })
  for (const e of [om, na].filter(Boolean)) await pushNewTask(env, { title, due: T, assignee_emp: e.id, id: 'm21-cse-daily' }, 'Darshan sir')
  return true
}

// 21 Dec 2026 (Darshan): Mital Soni (Director, Darshan's wife) gets a login, and a "Directors Team" holds Darshan + Mital.
// Login: User ID = her Employee ID, password = her mobile. Directors don't mark attendance.
// Access: staff-style — she sees only her own tasks and the Directors Team (not every task like Darshan / Nameera).
export async function directors21Dec(env, legacyPut, nowIso) {
  const PHONE = '9137032085'
  // only on the real team database (not an empty/test one)
  const real = await env.DB.prepare("SELECT COUNT(*) AS n FROM employees WHERE active = 1 AND emp_code LIKE 'JD%'").first()
  if (!real || real.n < 10) return false
  let mi = await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE phone = ? OR lower(name) LIKE 'mital%'").bind(PHONE).first()
  if (!mi) {
    const r = await env.DB.prepare("SELECT MAX(CAST(SUBSTR(emp_code, 3) AS INTEGER)) AS n FROM employees WHERE emp_code LIKE 'JD%'").first()
    const code = 'JD' + ((r?.n || 1000) + 1)
    await env.DB.prepare("INSERT INTO employees (username, name, phone, pass_hash, role, team, designation, department, work_location, joining_date, emp_code, documents, status) VALUES (?, 'Mital Soni', ?, 'phone', 'employee', 'Office', 'Director', 'Directors', 'Pune HO', '2026-12-21', ?, ?, 'Active')")
      .bind(code, PHONE, code, 'Email: meetal.jdac@gmail.com').run()
    mi = await env.DB.prepare('SELECT id, legacy_id FROM employees WHERE phone = ?').bind(PHONE).first()
  }
  const da = await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Darshan%' ORDER BY id LIMIT 1").first()
  if (!mi || !da) return false
  const { results: pr } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'projects'").all()
  const ex = pr.map((r) => JSON.parse(r.data)).find((p) => /^directors?\s*team$/i.test(String(p.name || '').trim()))
  const pid = ex ? ex.id : await legacyPut(env, 'projects', { name: 'Directors Team', status: 'Active', color: '#24408E', createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const { results: mem } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'project_members'").all()
  const M = mem.map((r) => JSON.parse(r.data)).filter((x) => String(x.projectId) === String(pid))
  for (const e of [da, mi]) if (!M.some((x) => Number(x.emp_id) === e.id))
    await legacyPut(env, 'project_members', { projectId: pid, personId: e.legacy_id ?? null, emp_id: e.id, role: 'Member', createdAt: nowIso() })
  return true
}

// 22 Dec (Darshan): Nameera — experience letters + full & final settlement documents for everyone who has left; close every exit fully
export async function exitDocs22Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm22-exit-docs'").first()) return true
  const na = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Nameera%' OR name LIKE 'Namira%') ORDER BY id LIMIT 1").first()
  if (!na) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const hr = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^hr\b|human/i.test(String(x.d.name || '').trim()))
  const S0 = '2026-12-22', D = '2026-12-26', title = 'Exit process — experience letters + full & final settlement documents for everyone who has left'
  const notes = 'Finish the exit process completely for every person who has left JDAC — nothing pending.\n\n' +
    'First make the list: who has left, and for each one what is still pending — experience / relieving letter, full & final settlement sheet, pending documents (resignation/termination letter, handover, ID card, SIM, laptop and other company items returned, last attendance, salary dues or recoveries).\n' +
    'People to check (confirm with Darshan sir): Om Adsul, Aman (advance recovery is a separate task — no letter until the advance is settled), Shubham (last day 30 Dec), Cathrine, Jayashri, Tanuja, and anyone else marked Exited in the Employee Master.\n\n' +
    'For each person: prepare the letter and the F&F sheet, get Darshan sir\'s approval, send them by mail, and mark the person fully exited (login off, removed from teams and tasks).'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: S0, due: D, notes,
    projectId: hr ? (Number(hr.rid) || hr.rid) : null, assigneeId: na.legacy_id ?? null, assignee_emp: na.id, cid: 'm22-exit-docs',
    jp: { co: 'log', by: 'darshan', o: 'nameera', st: 'To do', cc: ['darshan'], tags: ['HR', 'Exit'], with: [], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['List everyone who has left and what is pending for each — share with Darshan sir', S0], ['Prepare experience / relieving letters', '2026-12-23'], ['Prepare full & final settlement sheets (dues and recoveries)', '2026-12-23'], ['Collect pending documents and company items from each person', '2026-12-24'], ['Get Darshan sir\'s approval and send letters + F&F by mail', '2026-12-26'], ['Close each exit in the tracker: login off, removed from teams and tasks', '2026-12-26']]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: na.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: D, assignee_emp: na.id, id: 'm22-exit-docs' }, 'Darshan sir')
  return true
}

// 22 Dec (Darshan): Darshan with Krisam + Nayan (XENMAG) — connect JDAC.in orders to the tracker by API, as a CRM: every order and its live stage, inbound + outbound
export async function ordersCrm22Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm22-orders-crm'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const L = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const it = L.find((x) => /xenmag|zenmeg|^it\b|it team/i.test(String(x.d.name || '').trim()))
  const S0 = '2026-12-22', D = '2026-12-29', title = 'Connect JDAC.in orders to the tracker by API — an Orders CRM with every shipment and its live stage'
  const notes = 'Goal: one CRM inside the tracker, like the other CRMs there, connected directly to JDAC.in by API (inbound and outbound). Every order created on JDAC.in shows up in it automatically with its full details and its current stage (booked → pickup → in transit → delivered / RTO / cancelled), updating live.\n\n' +
    'Why: anyone working in the CRM (CSEs, Darshan sir, Nameera) can see and sort out an order right there, without going to the JDAC.in admin panel.\n\n' +
    'Work out with Krisam and Nayan:\n• Inbound: JDAC.in sends each new order and every status change to the tracker (webhook / API).\n• Outbound: what the tracker may send back to JDAC.in (notes, follow-up, cancel request) — decide what is allowed.\n• Order details to carry: order id, AWB, customer name and phone, pickup and delivery, courier, amount, payment, stage and dates, which staff/login booked it.\n• Match each order to its lead by phone number so revenue per lead and per campaign is automatic.\n• Who can see the Orders CRM, and a secure API key between JDAC.in and the tracker.\n\nOutcome: a plan and timeline from XENMAG, then build and test with live orders.'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: S0, due: D, notes,
    projectId: it ? (Number(it.rid) || it.rid) : null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm22-orders-crm',
    jp: { co: 'log', by: 'darshan', o: 'darshan', st: 'To do', tags: ['API', 'CRM', 'JDAC.in', 'XENMAG'], with: ['krishna', 'nayan'], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['Call with Krisam and Nayan: is it possible, what JDAC.in can send (webhook / API)', '2026-12-23'], ['Agree the order fields and stages to show, and inbound / outbound rules', '2026-12-24'], ['XENMAG plan + timeline; secure API key between JDAC.in and the tracker', '2026-12-26'], ['Build the Orders CRM in the tracker and test with live orders', D]]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: da.id, createdAt: nowIso() })
  return true
}

// 22 Dec (Darshan, call): (1) Orders CRM task with Krisam — add the sales-view / Retailer Bazaar flow; (2) break-even task — campaigns when a target is short, targets rise with the Meta budget
export async function ordersCrmMore22Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const get = async (cid) => { const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).all(); return r.results.map((x) => ({ rid: x.legacy_id, d: JSON.parse(x.data) })).filter((x) => !x.d.deleted) }
  const o = await get('m22-orders-crm'), b = await get('m21b-breakeven')
  if (!o.length || !b.length || !da) return false
  const put = (x, d) => DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, updatedAt: nowIso(), updatedBy_name: 'Darshan Soni' }), String(x.rid)).run()
  const addSubs = async (x, L, due) => { const tid = x.d.id || x.rid; const { results: R } = await DB.prepare("SELECT count(*) AS n FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(tid)).all(); let pos = (R[0] && R[0].n) || 0
    for (const s of L) await legacyPut(env, 'task_checklist', { taskId: tid, title: s[0], done: 0, pos: pos++, due: s[2] || due, assignee_emp: (s[1] || da).id, createdAt: nowIso() }) }
  // (1) Orders CRM — the panel the sales team and agents will use
  for (const x of o) { if (/Sales view \(22 Dec call\)/.test(x.d.notes || '')) continue
    await put(x, { ...x.d, notes: (x.d.notes || '') + '\n\nSales view (22 Dec call):\n• Each CRM (e.g. a Retailer Bazaar CRM) gets a Sales stage with its own Sales view — only salespeople have access to it.\n• It works like New lead / New order today: the salesperson picks or adds the customer, books the order properly, and the order lands in the Orders stage.\n• Orders from the Retailer Bazaar website, and orders booked by salesmen, all land in the same Orders stage.\n• Same for sellers: orders sellers / franchisees create on JDAC.in come straight in here.\n• From Orders we process it (e.g. logistics → book the shipment). Because the JDAC.in API is connected, the stages after that (payment pending, pickup, in transit, delivered …) move by themselves, in real time.\n• Once this panel works, we start giving it to our agents.' }) }
  await addSubs(o[0], [['Sales stage + Sales view in a CRM (Retailer Bazaar first) — only salespeople can see it', null, '2026-12-26'], ['Salesperson flow: pick / add customer → book order → lands in Orders', null, '2026-12-27'], ['Retailer Bazaar website orders + salesmen orders + JDAC.in seller orders → same Orders stage', null, '2026-12-28'], ['Stages after booking move automatically from the JDAC.in API (payment pending → delivered)', null, '2026-12-29'], ['Give the panel to the agents', null, '2026-12-29']], '2026-12-29')
  // (2) break-even: campaigns when a target is short
  const om = await emp('Om Parvate%'), sw = await emp('Swapnil%')
  for (const x of b) { if (/If someone is short of target/.test(x.d.notes || '')) continue
    const jp = { ...(x.d.jp || {}) }; jp.with = [...new Set([...(jp.with || []), ...(om ? ['omparvate'] : []), ...(sw ? ['swapnil'] : [])])]; jp.withEmp = [...new Set([...(jp.withEmp || []), ...[om, sw].filter(Boolean).map((e) => e.id)])]
    await put(x, { ...x.d, jp, notes: (x.d.notes || '') + '\n\nIf someone is short of target (22 Dec call): set the targets from what is working today, then either add people or add a campaign for that person. Example: Balaji\'s ₹22,000 revenue is not coming — call Om and Swapnil and set up campaign ideas that bring him good leads, so ₹12,000–22,000 of bookings comes easily.\n• That means investing in campaigns → Meta ads spend goes up. Current Meta budget: ₹1.5 lakh a month.\n• Rule: every time we raise the campaign budget, the targets rise automatically with it (show this in the Tracker).' }) }
  await addSubs(b[0], [['Balaji: campaign ideas with Om + Swapnil to reach his revenue target', null, '2026-12-24'], ['Targets rise automatically when the Meta budget goes up (budget now ₹1.5 lakh/month)', null, '2026-12-26']], '2026-12-26')
  return true
}

// 22 Dec (Darshan, call): targets dashboard for CSEs (live targets in the CRM), Atmaram punches daily orders in the CRM, Superfone AI stopped (500 min used up)
export async function targets22Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const A = { da, na: await emp('Nameera%'), ny: await emp('Nayan%'), at: await emp('Atmaram%') }
  const K = { da: 'darshan', na: 'nameera', ny: 'nayan', at: 'atmaram', kr: 'krishna' }
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const PJ = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const team = (re) => { const x = PJ.find((p) => re.test(String(p.d.name || '').trim())); return x ? (Number(x.rid) || x.rid) : null }
  const T = '2026-12-22'
  const have = async (cid) => !!(await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first())
  const mk = async ({ cid, title, tm, o, w = [], due, notes, tags, subs = [], type = 'One-time' }) => {
    if (await have(cid)) return
    const owner = A[o] || da, W = w.filter((k) => k === 'kr' || A[k])
    const id = await legacyPut(env, 'tasks', { title, status: 'To do', type, priority: 'High', start: T, due, notes, projectId: tm, assigneeId: owner.legacy_id ?? null, assignee_emp: owner.id, cid,
      jp: { co: 'log', by: 'darshan', o: A[o] ? K[o] : 'darshan', st: 'To do', tags, with: W.map((k) => K[k]), withEmp: W.filter((k) => A[k]).map((k) => A[k].id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: subs[k][0], done: 0, pos: k, due: subs[k][2] || due, assignee_emp: (A[subs[k][1]] || owner).id, createdAt: nowIso() })
    for (const k of [o, ...W]) if (A[k] && A[k].id !== da.id) await pushNewTask(env, { title, due, assignee_emp: A[k].id, id: cid }, 'Darshan sir')
  }
  await mk({ cid: 'm22-targets-dash', title: 'Targets dashboard — live targets for every CSE in the CRM + business milestones (wireframe first)', tm: team(/^admin/i), o: 'da', w: ['na', 'ny', 'kr'], due: '2026-12-27', tags: ['Targets', 'Dashboard', 'CRM'],
    notes: 'First make the wireframe, then build it. Goal: the targets we set (break-even task) show live to each CSE in the CRM, and on our dashboard.\n\nWhat each CSE / salesman sees live in the CRM, every day:\n• Today you are expected to do: this much sales, these lead stages.\n• Today so far: calls made, WhatsApp conversions closed, lead stages pending, tags not added yet — so they keep working on them and keep everything updated.\n• AI judges the work from the answers and tells them where they stand.\n• Day end: "Today your sale was X" — if it was short, tomorrow\'s target goes up.\n• New salesman: training videos every day, sign up, mock test — his answers and results show here too.\n• Anything we change from our side shows live to them.\n\nOur dashboard (like the Milestones / "targets hit today" panel): each business — how much done, % of target / milestone achieved, targets hit today — tied to Accounts so the numbers are the real ones. Add GovaaBazaar.\n\nUse it to plan: if a business is not reaching its target, add a CSE or add a campaign. Break-even reached = survival stage; above it = growth stage (more people, more experiments, more revenue). Right now the gap is big.\n\nWho: Darshan, Nameera, Nayan, Krisam',
    subs: [['Wireframe: CSE live-target view in the CRM', 'da', '2026-12-23'], ['Wireframe: dashboard — milestones %, targets hit today, per business (add GovaaBazaar)', 'da', '2026-12-23'], ['Numbers tied to Accounts (payments received)', 'na', '2026-12-26'], ['Build the CSE view: expected sales, calls, WhatsApp conversions, pending stages, missing tags', 'ny'], ['Day-end message: today\'s sale vs target, tomorrow\'s target', 'ny'], ['Edit targets from our side → live for the CSE', 'ny'], ['Planning view: who is short → add a CSE or a campaign; survival vs growth stage', 'da']] })
  await mk({ cid: 'm22-atmaram-orders', title: 'Daily: Atmaram punches every day\'s orders in the CRM panel (compulsory)', tm: team(/^(accounts?|acc)/i), o: A.at ? 'at' : 'da', w: ['da'], due: T, type: 'Daily', tags: ['Orders', 'CRM'],
    notes: 'From today it is compulsory: Atmaram enters every day\'s orders inside the CRM panel (not outside it).\n\nOrders from JDAC.in will come in live by API (Orders CRM task with Krisam). Until then, and for anything that does not come in by itself, the CRM has an "add order" option — use it every day.\n\nWho: Atmaram', subs: [['Punch all of today\'s orders in the CRM panel', 'at']] })
  await mk({ cid: 'm22-superfone-ai-off', title: 'Superfone AI stopped — ask customer care why (500 minutes used up?), recharge, get reminders', tm: team(/^admin/i), o: 'na', w: ['da'], due: T, tags: ['Superfone', 'AI sales agent'],
    notes: 'For today\'s meeting with Nameera and Darshan sir.\n\nThe AI agent stopped — probably the 500 minutes are used up. Ask Superfone customer care:\n• Why did the AI stop? Is it the 500 minutes?\n• How do we recharge the AI agent and the AI receptionist (are they separate recharges)?\n• Can we get a reminder before minutes / balance run out?\n• Our plan was activated about 2 weeks ago, the day we made the AI, for 3 months — confirm the start date and what it includes.\n\nThe 3-month cycle is so we learn, execute, and then build it ourselves — after that we won\'t need Superfone.\n\nWho: Nameera, Darshan',
    subs: [['Call Superfone customer care: why did the AI stop?', 'na'], ['Recharge the AI agent + AI receptionist — turn the AI back on', 'na'], ['Ask for a low-balance reminder', 'na'], ['Confirm the plan start date and what the 3 months include', 'na']] })
  return true
}

// 22 Dec (Darshan, call — part 2): AI-run CRM (main IT task), Superfone WhatsApp Advanced 14-day trial, simpler lead stages; notes on Superfone minutes and today's revenue split
export async function aiCrm22Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const A = { da, na: await emp('Nameera%'), ny: await emp('Nayan%'), ne: await emp('Neetu%') }
  const K = { da: 'darshan', na: 'nameera', ny: 'nayan', ne: 'neetu', kr: 'krishna' }
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const PJ = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const team = (re) => { const x = PJ.find((p) => re.test(String(p.d.name || '').trim())); return x ? (Number(x.rid) || x.rid) : null }
  const T = '2026-12-22'
  const have = async (cid) => !!(await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first())
  const mk = async ({ cid, title, tm, o, w = [], due, notes, tags, subs = [] }) => {
    if (await have(cid)) return
    const owner = A[o] || da, W = w.filter((k) => k === 'kr' || A[k])
    const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: T, due, notes, projectId: tm, assigneeId: owner.legacy_id ?? null, assignee_emp: owner.id, cid,
      jp: { co: 'log', by: 'darshan', o: A[o] ? K[o] : 'darshan', st: 'To do', tags, with: W.map((k) => K[k]), withEmp: W.filter((k) => A[k]).map((k) => A[k].id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: subs[k][0], done: 0, pos: k, due: subs[k][2] || due, assignee_emp: (A[subs[k][1]] || owner).id, createdAt: nowIso() })
    for (const k of [o, ...W]) if (A[k] && A[k].id !== da.id) await pushNewTask(env, { title, due, assignee_emp: A[k].id, id: cid }, 'Darshan sir')
  }
  const it = team(/^(it\b|it team|xenmag)/i), cse = team(/^cse/i)
  await mk({ cid: 'm22-ai-crm', title: 'AI-run CRM — leads tagged by campaign, AI calls, updates stage + tags, campaign reports by themselves (Krisam\'s main job)', tm: it, o: 'da', w: ['kr', 'ny', 'na'], due: '2027-01-15', tags: ['AI', 'CRM', 'XENMAG'],
    notes: 'Updating the CRM is one of our biggest jobs. Today humans do the routine CRM work and make many mistakes we cannot control. Goal: AI does the routine work, people only close.\n\nThe flow we want:\n1. Lead comes in → campaign tag added AUTOMATICALLY (e.g. from the prefilled WhatsApp message of that campaign).\n2. AI calls the lead at once; WhatsApp messages update on the same lead.\n3. From the call the AI updates the lead stage, adds tags, marks HOT leads, and adds the customer segment (e-commerce / manufacturer / …).\n4. Campaign report builds itself: potential leads, bookings per campaign — so performance marketing knows by tomorrow which campaign worked.\n5. Sales agent (calls) and WhatsApp connected — one record per lead.\n\nAI sales agent cost: Superfone ≈ ₹7.5/min. Quotes so far ₹4/min and ₹2.70/min; Darshan sir gave Krisam 4–5 providers at ₹1–2/min. Price alone does not decide — test each on: does it update lead stages, add tags, give a proper call analysis.\n\nFirst check Superfone itself: take 20 of its calls and compare the stage/tags it set with what really happened. That is the bar the cheaper agents must beat.\n\nUntil it is live: Superfone data can only be downloaded and uploaded into the CRM (not live). JDAC.in orders come in live (Orders CRM task).\n\nKrisam: we pay a good amount — spend more time with us and close these one by one: calling, tagging, stages, reports.\n\nWho: Darshan, Krisam, Nayan, Nameera',
    subs: [['Check Superfone accuracy: 20 calls — stage + tags vs what really happened', 'na', '2026-12-24'], ['Test the cheaper AI agents (₹1–2/min): stages, tags, call analysis — score each', 'ny', '2026-12-29'], ['Auto campaign tag from the prefilled WhatsApp message', 'ny'], ['AI call → lead stage + tags + HOT lead + customer segment in the CRM', 'ny'], ['Sales agent + WhatsApp on one lead record', 'ny'], ['Campaign report: potential leads + bookings per campaign, automatic', 'ny'], ['Interim: Superfone data download → upload into the CRM', 'na', '2026-12-24']] })
  await mk({ cid: 'm22-wa-trial', title: 'Superfone WhatsApp Advanced — start the 14-day free trial and learn from it', tm: it, o: 'na', w: ['da', 'kr'], due: '2027-01-05', tags: ['WhatsApp', 'Superfone'],
    notes: 'Superfone offers WhatsApp Advanced free for 14 days: groups, a smarter chatbot, automatic follow-ups, and automations — assign to agent, change lead stage, add tag, add a note, create a task, webhook (sends each new lead / stage change to a link we give, e.g. our Tracker).\n\nIt would take a lot of the chat load off the CSEs, so they can attend calls.\n\nCost after the trial: ₹299 per user per month — 8 users ≈ ₹2,392 a month (+GST?). Decide before the trial ends.\n\nUse the trial to learn: note every feature we like so Krisam builds the same in our Tracker. Connect the sales agent with it.\n\nWho: Nameera, Darshan, Krisam',
    subs: [['Start the 14-day trial', 'na', T], ['Set up: auto follow-ups, chatbot, lead stage / tag automations', 'na', '2026-12-26'], ['Webhook → our Tracker (new leads + stage changes)', 'kr', '2026-12-29'], ['List every feature we like — for Krisam to build', 'na', '2027-01-02'], ['Decide: keep (₹299/user/month) or stop before day 14', 'da', '2027-01-05']] })
  await mk({ cid: 'm22-lead-stages', title: 'Seller CRM: fewer, clear lead stages — New lead → Contacted → Quoted → Follow-up → Booked → Paid → Won / Lost', tm: cse, o: 'na', w: ['da', 'ne'], due: '2026-12-24', tags: ['CRM'],
    notes: 'Neetu asked to cut the number of lead stages. Use these, in this order:\nNew lead → Contacted → Quoted → Follow-up (right after Quoted) → Booked → Paid → Won / Lost.\n\nLater the AI agent moves leads to the right stage after each call.\n\nWho: Nameera, Darshan, Neetu',
    subs: [['Agree the final stages with Neetu', 'na'], ['Change the seller CRM stages; move old leads to the new stages', 'na'], ['Tell the CSE team', 'ne']] })
  // notes on existing tasks
  const note = async (cid, mark, text) => { const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).all()
    for (const x of r.results) { const d = JSON.parse(x.data); if (d.deleted || String(d.notes || '').includes(mark)) continue
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, notes: (d.notes || '') + '\n\n' + text, updatedAt: nowIso(), updatedBy_name: 'Darshan Soni' }), String(x.legacy_id)).run() } }
  await note('m22-superfone-ai-off', 'paid for 1,500 minutes', 'Also ask: Darshan sir thinks we paid for 1,500 minutes, not 500 — check how many minutes we bought and how many are used.')
  await note('m22-targets-dash', 'Where the money comes from today', 'Where the money comes from today (22 Dec, Darshan sir): logistics orders ≈ ₹2–2.5 lakh; FMCG ≈ ₹1.5–1.75 lakh; Atmaram ≈ ₹4–5 lakh; Imran small; Mohin, Balaji — nothing yet. The business runs mostly on Atmaram — the dashboard must show this ratio.')
  return true
}

// 22 Dec (Darshan): automated emailer from the company email to part-truck loaders / local vendors across India, for jdac.in
export async function vendorMailer22Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm22-vendor-mailer'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const adm = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^admin/i.test(String(x.d.name || '').trim()))
  const S0 = '2026-12-22', D = '2026-12-29', title = 'Automated emailer to part-truck loaders + local vendors across India — from the company email, for jdac.in'
  const notes = 'Set up an automated email campaign that goes, in a proper and professional way, to part-truck loaders and local vendors (transporters) across India, inviting them onto the jdac.in platform.\n\n• Sent from the company email (proper JDAC domain + signature), not a personal Gmail.\n• Automatic: the emailer sends on its own in batches, with follow-ups.\n• Vendors reply to us by email — replies come to the company inbox and land as vendor leads (Balaji / Vendor Development).\n• Content: what JDAC offers part-truck and local vendors on jdac.in, how to join, contact details.\n• Keep it clean: real business contacts, an unsubscribe line, a sending limit per day so the domain does not get marked as spam.\n\nDone when: the first batch has gone out automatically from the company email and replies are coming into our inbox / CRM.\n\nWho: Darshan'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: S0, due: D, notes,
    projectId: adm ? (Number(adm.rid) || adm.rid) : null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm22-vendor-mailer',
    jp: { co: 'log', pj: 'pj_vendor', by: 'darshan', o: 'darshan', st: 'To do', tags: ['Vendor development', 'Emailer'], with: [], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['List of part-truck loaders + local vendors across India (emails)', '2026-12-23'], ['Write the email + 2 follow-ups (jdac.in offer for vendors, how to join)', '2026-12-24'], ['Set up the emailer on the company email (domain, signature, daily limit, unsubscribe)', '2026-12-26'], ['Replies → company inbox → vendor leads in the CRM (Balaji)', '2026-12-27'], ['Send the first batch automatically; check replies', D]]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: da.id, createdAt: nowIso() })
  return true
}

// 22 Dec (Darshan, call): Jupiter Pune — this week close the accounts with Jupiter; warehouse to a logistics franchisee; Shubham offered a logistics role (mail draft);
// CSE: leads that replied are not answered → more people; BigShip rates 30% lower live
export async function jupWeek22Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const A = { da, na: await emp('Nameera%'), sz: await emp('Snehal Z%') || await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Snehal%' AND (department LIKE '%ccount%' OR designation LIKE '%ccount%') ORDER BY id LIMIT 1").first(), ne: await emp('Neetu%'), im: await emp('Imran%'), mo: await emp('Mohin%'), sb: await emp('Snehal B%') }
  const K = { da: 'darshan', na: 'nameera', sz: 'snehalz', ne: 'neetu', im: 'imran', mo: 'mohin', sb: 'snehalb' }
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const PJ = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const team = (re) => { const x = PJ.find((p) => re.test(String(p.d.name || '').trim())); return x ? (Number(x.rid) || x.rid) : null }
  const T = '2026-12-22'
  const have = async (cid) => !!(await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first())
  const mk = async ({ cid, title, tm, o, w = [], due, notes, tags, subs = [], co = 'log', pj }) => {
    if (await have(cid)) return
    const owner = A[o] || da, W = w.filter((k) => A[k])
    const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: T, due, notes, projectId: tm, assigneeId: owner.legacy_id ?? null, assignee_emp: owner.id, cid,
      jp: { co, ...(pj ? { pj } : {}), by: 'darshan', o: A[o] ? K[o] : 'darshan', st: 'To do', tags, with: W.map((k) => K[k]), withEmp: W.map((k) => A[k].id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: subs[k][0], done: 0, pos: k, due: subs[k][2] || due, assignee_emp: (A[subs[k][1]] || owner).id, createdAt: nowIso() })
    for (const k of [o, ...W]) if (A[k] && A[k].id !== da.id) await pushNewTask(env, { title, due, assignee_emp: A[k].id, id: cid }, 'Darshan sir')
  }
  const note = async (cid, mark, text, extra = {}) => { const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).all()
    for (const x of r.results) { const d = JSON.parse(x.data); if (d.deleted || String(d.notes || '').includes(mark)) continue
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, ...extra, notes: (d.notes || '') + '\n\n' + text, updatedAt: nowIso(), updatedBy_name: 'Darshan Soni' }), String(x.legacy_id)).run() } }
  // Jupiter — final accounts this week
  await mk({ cid: 'm22-jup-accounts', title: 'Jupiter: send the final accounts — dispute amount + all pending amounts — and close the account this week', tm: team(/^(accounts?|acc)/i) || team(/^admin/i), o: 'sz', w: ['da'], due: '2026-12-26', co: 'jupiter', pj: 'pj_jupclose', tags: ['Jupiter', 'Accounts'],
    notes: 'This week\'s milestone: close the whole account with Jupiter.\n\n1. Snehal + Darshan sir prepare ONE final account for Jupiter: the dispute amount + every amount pending today.\n2. Send it to Jupiter and ask them to negotiate, pay, and accept our resignation (notice).\n3. The open issue (the item still under the police matter): if it is not cleared, put a settlement amount for it, close it, take our payment and close Pune.\n\nWho: Snehal (Accounts), Darshan',
    subs: [['Final account: dispute amount + all pending amounts', 'sz', '2026-12-23'], ['Darshan sir checks it', 'da', '2026-12-24'], ['Send to Jupiter: negotiate, pay, accept our notice', 'da', '2026-12-24'], ['Open police-matter item: settlement amount if not cleared', 'da', '2026-12-26'], ['Payment received — Jupiter account closed', 'sz', '2026-12-26']] })
  await note('m21-jup-warehouse', '22 Dec call', 'Update 22 Dec call (Darshan sir):\n• The Camp warehouse goes to a LOGISTICS franchisee: ₹1 lakh + 10% of his income; he also pays all the infrastructure cost. Token money ₹5,000 already received.\n• Tell Jupiter directly: we give 1 month notice. (May extend — about 90% likely — but that comes later; for now take it as our notice.) If they want to close earlier or reschedule, they tell us.\n• This week: close the accounts with Jupiter (task: Jupiter final accounts). In 1 month: set up the logistics team and process there without losses.')
  // Shubham — offer a logistics role instead of a termination letter
  const mail = 'Subject: Update on your role — Pune\n\nDear Shubham,\n\nFor now we cannot go ahead with the present work at the Pune warehouse.\n\nWe have a role in our Logistics team in the ₹20,000–25,000 salary slab (no allowances). Please tell us by [date] whether you would like to continue in this role, or whether you would prefer to look for new opportunities. If you decide to leave, tell us how many more days you would like to continue.\n\nThis is not a termination letter — it is a notice so that you can plan. Your salary and deposit will be settled (plus/minus) and paid between the 5th and 10th, once the full handover is done.\n\nRegards,\nNameera\nHR — JDAC Logistics'
  await note('m21-shubham-term', '22 Dec call', 'Update 22 Dec call (Darshan sir) — change of plan, NO termination letter:\n• Talk to Shubham this week. Pune warehouse closing is CONFIDENTIAL — if needed, say it only on the phone, not in the mail.\n• Mail: we cannot go ahead with the present work; we have a Logistics role (₹20–25k slab, no allowances) — continue, or look for new opportunities. Not a termination — a notice.\n• Deposit + salary settled (plus/minus) and paid between 5th–10th after full handover.\n\nMail draft (edit and send):\n\n' + mail, { title: 'Shubham: notice + offer of a Logistics role (₹20–25k) — mail + phone call this week' })
  // CSE — leads are knocking, we are not opening the door
  await mk({ cid: 'm22-cse-capacity', title: 'CSE: every lead that replies gets an answer the same day — and more people for the sellers team', tm: team(/^cse/i), o: 'na', w: ['da', 'ne', 'im', 'mo', 'sb'], due: '2026-12-29', tags: ['CSE', 'Leads', 'Hiring'],
    notes: 'Seen on Superfone today: many leads told us everything and got no reply — not once, all the time. In Chase 2, customers replied "yes, send the quotation" and the quotation was not sent, even though the quotation message is ready. Customers are knocking at the door; we are not opening it.\n\nToday\'s leads are being answered now; earlier ones were neglected.\n\nNeetu and Imran cannot handle the volume alone (Mohin too, for his part). And BigShip is live — our rates are now 30% lower — so more leads are coming.\n\n1. Rule from today: every lead that replies gets an answer the same day; quotation sent the moment the customer asks for it.\n2. Hire more people for the sellers team.\n3. Long term: the AI-run CRM takes over the routine replies (AI-run CRM task).\n\nWho: Nameera, Darshan, Neetu, Imran, Mohin, Snehal (HR — hiring)',
    subs: [['Clear all replied-but-unanswered leads on Superfone', 'ne', '2026-12-23'], ['Send every pending quotation where the customer said yes', 'im', '2026-12-23'], ['Daily check: no replied lead left unanswered at day end', 'na'], ['Hire 1–2 more CSEs for the sellers team', 'sb', '2026-12-29']] })
  await mk({ cid: 'm22-bigship', title: 'BigShip deal done — rates 30% lower: update jdac.in rates and tell the team + customers', tm: team(/^cse/i), o: 'da', w: ['na', 'ne', 'im', 'mo'], due: '2026-12-23', tags: ['Rates', 'BigShip'],
    notes: 'Darshan sir cracked the BigShip deal: our rates are now 30% lower than before. Going live within half an hour (22 Dec).\n\n• Check the new rates are live on jdac.in.\n• Tell the CSE team the new rates and use them in every quotation.\n• Message existing and pending customers: rates are now 30% lower.\n\nWho: Darshan, Nameera, Neetu, Imran, Mohin',
    subs: [['BigShip live — new rates on jdac.in checked', 'da', T], ['CSE team briefed on the new rates', 'na', T], ['Message pending + regular customers about the lower rates', 'ne', '2026-12-23']] })
  return true
}

// 22 Dec (Darshan, call): Shubham — mail first (simple, friendly), then a call; CRM lead window like the task window with an AI chat that makes quotations
export async function shubhamMailCrmAi22Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const ny = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Nayan%' ORDER BY id LIMIT 1").first()
  const mail = 'Subject: Update from JDAC\n\nHi Shubham,\n\nHope you are doing well. The meeting we had the day before yesterday did not go well at all, so right now we are not sure whether we will continue with the present work or not.\n\nWe do have a role for you in our Logistics team, in the ₹20,000–25,000 salary range (no allowances). Have a think and let us know whether you would like to continue with us in that role, or whether you would rather look for something new. If you would rather move on, just tell us how many more days you would like to continue.\n\nThis is not a termination — we just want you to have time to plan. Your salary and deposit will be settled and paid between the 5th and 10th once the handover is done.\n\nI will also call you to talk it over.\n\nRegards,\nNameera\nJDAC Logistics'
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-shubham-term'").all()
  for (const x of r.results) { const d = JSON.parse(x.data); if (d.deleted || String(d.notes || '').includes('FINAL mail (22 Dec, 5 pm)')) continue
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, due: '2026-12-22', notes: (d.notes || '') + '\n\nFINAL mail (22 Dec, 5 pm — use this one, not the earlier draft): send the mail first, then call him. Do NOT mention that Jupiter / Pune is closing. Mention only that the meeting the day before yesterday went very badly, so we may or may not continue. No talk about his performance, not too formal — keep it simple and friendly.\n\n' + mail, updatedAt: nowIso(), updatedBy_name: 'Darshan Soni' }), String(x.legacy_id)).run() }
  if (!(await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm22-crm-ai-chat'").first())) {
    const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
    const it = P.map((q) => ({ rid: q.legacy_id, d: JSON.parse(q.data) })).filter((q) => !/archiv|closed/i.test(String(q.d.status || '')) && !q.d.mergedInto).find((q) => /^(it\b|it team|xenmag)/i.test(String(q.d.name || '').trim()))
    const title = 'CRM lead window like the task window — Everything / comments panel + AI chat that makes quotations (WhatsApp + mail)'
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-22', due: '2026-12-31', projectId: it ? (Number(it.rid) || it.rid) : null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm22-crm-ai-chat',
      notes: 'Redesign the CRM lead window (seller CRM and the other CRMs) the same way as the task window: the same-size panel with Everything / Comments / history, so the whole story of the lead is in one place.\n\nThen make the chat an AI chat: type "quotation" (or anything the customer needs) and it makes it right there in the proper format — quotation for WhatsApp, quotation for mail — properly designed, and sends it straight to WhatsApp / mail.\n\nWhy: with this chapter done we are far ahead on infrastructure. After that it is only execution, brains, energy and loyalty in the team.\n\nWho: Darshan, Nayan, Krisam',
      jp: { co: 'log', by: 'darshan', o: 'darshan', st: 'To do', tags: ['CRM', 'AI', 'XENMAG'], with: ['nayan', 'krishna'], withEmp: ny ? [ny.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    const C = [['Lead window in the same two-pane layout as the task window (Everything / Comments / history)', '2026-12-24'], ['AI chat inside the lead: "quotation" → ready quotation', '2026-12-29'], ['Quotation formats: WhatsApp + mail, properly designed', '2026-12-29'], ['Send straight to WhatsApp / mail from the chat', '2026-12-31']]
    for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: da.id, createdAt: nowIso() })
  }
  return true
}

// 23 Dec: Darshan — JDAC Smart Surface real-time costing for franchisees (average of all carriers' rates)
export async function smartSurface23Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm23-smart-surface'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const tid = await legacyPut(env, 'tasks', { title: 'JDAC Smart Surface — real-time costing so franchisees see the rates (average of all our carriers)', status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-23', due: '2026-12-31', projectId: null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm23-smart-surface', tags: ['Smart Surface', 'Rates', 'Franchise'],
    notes: 'Work out how JDAC Smart Surface can calculate the costing in real time, so a franchisee can see the rate right there.\n\nThe Smart Surface rate = the average of the rates of all the carriers we have (for the same lane and weight), worked out live.\n\nDecide: which carriers go into the average, how the average is taken (lane / weight slab / volumetric), our margin on top, and where the franchisee sees it (franchisee panel / app / jdac.in).',
    jp: { co: 'log', by: 'darshan', o: 'darshan', st: 'To do', tags: ['Smart Surface', 'Rates', 'Franchise'] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['List all carriers and their current surface rate cards (lane, weight slab, volumetric)', '2026-12-26'], ['Decide the formula: average of all carriers + JDAC margin', '2026-12-27'], ['Real-time calculation from the carriers\' live rates (rate API)', '2026-12-30'], ['Show the Smart Surface rate to franchisees (panel / app)', '2026-12-31']]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: da.id, createdAt: nowIso() })
  return true
}

// 23 Dec (Darshan, voice): Claude API inside every task and CRM lead — update the existing Claude API task (no new task)
export async function claudeEverywhere23Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-claude-chat'").all()
  if (!r.results.length) return true
  const emp = (q) => DB.prepare('SELECT id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ny = await emp('Nayan%'), kr = await emp('Kris%')
  const da = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const add = '\n\nUPDATE 23 Dec (Darshan) — scope is now bigger: Claude inside EVERY task and EVERY CRM lead, not only the chat section.\n' +
    '1. One AI box in the right-hand Everything / comments panel of every task and lead.\n' +
    '2. Type or speak: mic button (dictation) — e.g. "make a quotation for 25 kg Pune to Delhi", "mail him the KYC steps".\n' +
    '3. Claude reads that task or lead (chat, history, notes) and writes the mail, WhatsApp message or quotation.\n' +
    '4. One-tap send: WhatsApp, Gmail or straight from company mail — every send logged on the timeline.\n' +
    '5. It can update the task too: tick subtasks, move the stage, post a comment.\n' +
    '6. Auto-summary at the top of every task / lead — 3 lines: what was done, what is pending — so anyone can see it at a glance.\n\n' +
    'Notes: the Claude subscription does not include the API — it is billed separately, pay per use (API key from console.anthropic.com). Key stays only on our server (Cloudflare secret), never in the app; set a monthly spend cap. The CRM AI tab already exists on Cloudflare\'s free AI — switch it to Claude and add the same to tasks. CRM side of this is also task "CRM lead window like the task window … AI chat" (m22-crm-ai-chat) — same build, do it once.'
  let tid = null
  for (const x of r.results) { const d = JSON.parse(x.data); if (d.deleted) continue; tid = tid || x.legacy_id
    if (String(d.notes || '').includes('UPDATE 23 Dec (Darshan) — scope is now bigger')) continue
    const jp = d.jp || {}, w = new Set([...(jp.with || []), 'nayan', 'krishna']), we = new Set([...(jp.withEmp || []), ...[ny, kr].filter(Boolean).map((e) => e.id)])
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d,
      title: 'Claude API inside every task and CRM lead — AI box (type or speak) that writes mail / WhatsApp / quotation, sends it, updates the task and keeps a summary',
      priority: 'High', due: '2026-12-31', notes: (d.notes || '') + add,
      jp: { ...jp, tags: [...new Set([...(jp.tags || []), 'AI', 'CRM', 'XENMAG'])], with: [...w], withEmp: [...we] } }), x.legacy_id).run()
  }
  if (tid) {
    const have = await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'task_checklist' AND json_extract(data, '$.taskId') = ? AND json_extract(data, '$.title') LIKE 'AI box in the right-hand panel%'").bind(tid).first()
    if (!have) {
      const C = [['AI box in the right-hand panel of every task and lead (next to comments)', '2026-12-26'], ['Mic / dictation button — speak instead of typing', '2026-12-26'], ['Claude reads the task/lead and drafts mail, WhatsApp, quotation', '2026-12-29'], ['One-tap send: WhatsApp / Gmail / company mail, logged on the timeline', '2026-12-29'], ['AI can tick subtasks, move the stage, post a comment', '2026-12-30'], ['Auto-summary (3 lines) at the top of every task and lead', '2026-12-31'], ['Switch the CRM AI tab from Cloudflare AI to Claude; monthly spend cap', '2026-12-31']]
      for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: Number(tid) || tid, title: C[k][0], done: 0, pos: 10 + k, due: C[k][1], assignee_emp: da ? da.id : null, createdAt: nowIso() })
    }
  }
  const c = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm22-crm-ai-chat'").all()
  for (const x of c.results) { const d = JSON.parse(x.data); if (d.deleted || String(d.notes || '').includes('Same build as the Claude API task')) continue
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, notes: (d.notes || '') + '\n\n23 Dec: Same build as the Claude API task ("Claude API inside every task and CRM lead") — the AI chat here will run on Claude; track the AI part there, keep this task for the lead-window layout.' }), x.legacy_id).run() }
  return true
}

// 23 Dec: Darshan + Nameera — ask the notice period for the Camp warehouse; we are closing it
export async function campNotice23Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm23-camp-notice'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const na = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Nameera%' LIMIT 1").first()
  if (!da) return false
  await legacyPut(env, 'tasks', { title: 'Camp warehouse — ask the notice period (we are closing this warehouse)', status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-23', due: '2026-12-24', projectId: null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm23-camp-notice', tags: ['Warehouse', 'Closure'],
    notes: 'We need to close the Camp warehouse. Ask the owner what notice period applies (as per the agreement), and the date from which it counts.\nThen: give the notice in writing, plan the shifting date, and settle the deposit / last rent.',
    jp: { co: 'log', by: 'darshan', o: 'darshan', st: 'To do', tags: ['Warehouse', 'Closure'], with: ['nameera'], withEmp: na ? [na.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  return true
}

// 23 Dec (Darshan): BigShip onboarding — B2B rates negotiated, panel KYC-verified, all done; only B2C rates pending (expected this evening); due 23 Dec
export async function bigship23Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'd15-bigship'").all()
  if (!r.results.length) return true
  const add = '\n\n23 Dec update (Darshan): B2B rates are negotiated. Our BigShip panel is KYC verified and everything else is done — nothing else pending. Only the B2C rates are left; they should come this evening.'
  for (const x of r.results) {
    const d = JSON.parse(x.data); if (d.deleted) continue
    if (!String(d.notes || '').includes('23 Dec update (Darshan): B2B rates are negotiated')) {
      const jp = d.jp || {}, log = [...(jp.log || []), { at: nowIso(), by: 'Darshan Soni', t: 'B2B rates negotiated · KYC verified · only B2C rates pending · due moved to 23 Dec' }]
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, due: '2026-12-23', notes: (d.notes || '') + add, jp: { ...jp, log } }), x.legacy_id).run()
    }
    const sub = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'task_checklist' AND (json_extract(data, '$.taskId') = ? OR json_extract(data, '$.taskId') = ?)").bind(String(x.legacy_id), Number(x.legacy_id) || -1).all()
    let has = false
    for (const c of sub.results) { const s = JSON.parse(c.data); if (/B2C rates/i.test(s.title || '') && /evening/i.test(s.title || '')) { has = true; continue }
      if (!s.done) await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(JSON.stringify({ ...s, done: 1 }), c.legacy_id).run() }
    if (!has) await legacyPut(env, 'task_checklist', { taskId: Number(x.legacy_id) || x.legacy_id, title: 'Get the final B2C rates from BigShip (expected this evening)', done: 0, pos: 99, due: '2026-12-23', assignee_emp: d.assignee_emp ?? null, createdAt: nowIso() })
  }
  return true
}

// 23 Dec (Darshan, voice call): (1) carrier-wise booking campaigns — Om + Swapnil, plan 24 Dec, live 25 Dec;
// (2) GovaaBazaar checkout page fix — Darshan with Nayan + Krisam, 24 Dec; (3) Swapnil checks every vendor video for the old ₹999 promise (fee is now ₹4,999)
export async function call23Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const has = (cid) => DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const om = (await emp('Om Parvate%')) || (await emp('Om P%')), sw = await emp('Swapnil%'), ny = await emp('Nayan%'), kr = await emp('Kris%')
  if (!da || !om || !sw) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const L = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const mk = L.find((x) => /^(marketing|smm)/i.test(String(x.d.name || '').trim()))
  const it = L.find((x) => /xenmag|zenmeg|^it\b|it team/i.test(String(x.d.name || '').trim()))
  const pid = (x) => (x ? (Number(x.rid) || x.rid) : null)
  const T1 = '2026-12-24', T2 = '2026-12-25'
  const subs = async (tid, C) => { for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: C[k][2], createdAt: nowIso() }) }

  if (!(await has('m23-carrier-campaigns'))) {
    const title = 'Carrier-wise booking campaigns — Gati, Delhivery, Ecart, TCI, Movin, DP World: one ad, one video and one landing page each'
    const notes = 'Plan and build on Thu 24 Dec, ads live on Fri 25 Dec.\n\n' +
      'Idea: the customer who wants Delhivery or Gati does not care about JDAC — he wants that carrier. So we advertise carrier by carrier: "Gati booking, now online in 60 seconds". Each carrier gets its own ad and its own landing page that shows only that carrier (same booking flow and pin-code check as the Safe Express page). Blue Dart is left out for now.\n\n' +
      'USPs — use these in every ad, video and page:\n' +
      '• New rates: about 30% lower than our earlier rates, and roughly half of the carrier\'s own card rate (their panel about ₹20/kg, ours about ₹10–11/kg).\n' +
      '• Booking in 60 seconds — online on One Click, or on WhatsApp.\n' +
      '• Pay after pickup — no payment while booking.\n' +
      '• The carrier\'s own vehicle picks up and delivers, and the carrier\'s own tracking message goes to the customer.\n' +
      '• Best fit: 20 kg to 200 kg shipments — furniture, electronics (fridge, oven, printer), wholesale sellers. Local transporters cannot match us in this range.\n' +
      '• Rate shows straight on the website — no bargaining, no waiting for a quotation.\n\n' +
      'Wording: "Gati booking now online in 60 seconds — through JDAC". Use the carrier\'s name and its trust, but keep a small "through JDAC / booking partner" line, and do not copy the carrier\'s own page design or logo layout. A look-alike page can get the Meta ad account restricted and can cost us these rates.\n\n' +
      'Per carrier: 1 static creative + 1 video, in one campaign with two ad sets (one video, one static). A different hook for each carrier; once one hook wins, make the others against it.\n\n' +
      'Also planned from the same call (separate, after this): WhatsApp the new rates to old leads who left on price; Delhi warehouse-to-warehouse / Safe Ship rate campaign.'
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Urgent', start: T1, due: T2, notes,
      projectId: pid(mk), assigneeId: om.legacy_id ?? null, assignee_emp: om.id, cid: 'm23-carrier-campaigns',
      jp: { co: 'log', by: 'darshan', o: 'omparvate', st: 'To do', cc: ['darshan'], tags: ['Carrier campaigns', 'One Click', 'Meta ads', 'Video'], with: ['swapnil'], withEmp: [sw.id] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    await subs(tid, [
      ['Plan: hook and ad angle for each carrier, campaign and ad set structure', T1, om.id],
      ['Scripts: one video script per carrier, using the USPs', T1, sw.id],
      ['Shoot and edit one video per carrier', T1, sw.id],
      ['One static creative per carrier', T1, sw.id],
      ['Landing page per carrier — only that carrier, same booking flow as the Safe Express page', T1, om.id],
      ['Ads live for every carrier — one ad set video, one ad set static', T2, om.id],
      ['Check day-one clicks and bookings, note the winning hook', T2, om.id]])
    await pushNewTask(env, { title, due: T2, assignee_emp: om.id, id: 'm23-carrier-campaigns' }, 'Darshan sir')
    await pushToEmployees(env, [sw.id], { title: 'New task with you', body: title }).catch(() => {})
  }

  if (!(await has('m23-gb-checkout'))) {
    const title = 'GovaaBazaar — fix the checkout page (with Nayan and Krisam)'
    const notes = 'Fix the GovaaBazaar checkout page tomorrow (24 Dec) with Nayan and Krisam.\n\n' +
      'Why: orders are being lost at checkout — the 50-order target for 31 Dec is slipping, and the site has let us down at Diwali and again now. The checkout must be solid well before the Valentine\'s campaign (awareness reels from mid-January, orders close 5 Feb).\n\n' +
      'Done when: a test order goes through end to end on phone and desktop (full payment and ₹49 COD confirm), the order reaches the JDAC Logistics seller account, and the page loads fast.'
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Urgent', start: T1, due: T1, notes,
      projectId: pid(it), assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm23-gb-checkout',
      jp: { co: 'gb', by: 'darshan', o: 'darshan', st: 'To do', tags: ['GovaaBazaar', 'Checkout', 'Website'], with: ['nayan', 'krishna'], withEmp: [ny, kr].filter(Boolean).map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    await subs(tid, [
      ['Sit with Nayan and Krisam: list what is breaking on checkout', T1, da.id],
      ['Fix it and place test orders on phone and desktop — prepaid and COD', T1, da.id],
      ['Confirm the order reaches the JDAC Logistics seller account and ads can run again', T1, da.id]])
    const w = [ny, kr].filter(Boolean).map((e) => e.id)
    if (w.length) await pushToEmployees(env, w, { title: 'New task with you', body: title }).catch(() => {})
  }

  if (!(await has('m23-vendor-999-check'))) {
    const title = 'Vendor videos — check every one for the old ₹999 promise (fee is now ₹4,999)'
    const notes = 'Vendor onboarding has moved from ₹999 to ₹4,999, with 12% commission for the first year (shown as 20% struck through to 12%; offer "worth ₹50,000").\n\n' +
      'Check and verify: does any vendor video or creative say or show ₹999 — spoken, in captions, on screen, in the ad text, or on the page it links to?\n\n' +
      'Look at: the 5 vendor campaign videos (campaign from 19 Dec), the local transporters creative, the vendor ads that are live, organic vendor posts, the vendor landing page and the vendor onboarding kit / mailer Balaji sends.\n\n' +
      'Give Darshan sir a list: each item, whether it mentions ₹999, and where (time in the video / caption / ad text). Nothing is to be changed or paused until he sees the list.'
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: T1, due: T1, notes,
      projectId: pid(mk), assigneeId: sw.legacy_id ?? null, assignee_emp: sw.id, cid: 'm23-vendor-999-check',
      jp: { co: 'log', by: 'darshan', o: 'swapnil', st: 'To do', cc: ['darshan'], tags: ['Vendor', 'Video', 'Pricing'], with: [], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    await subs(tid, [
      ['Watch all 5 vendor campaign videos — note any ₹999 said or shown', T1, sw.id],
      ['Check live vendor ads, ad text, organic posts and the local transporters creative', T1, sw.id],
      ['Check the vendor landing page and the onboarding kit / mailer', T1, sw.id],
      ['Send Darshan sir the list of what mentions ₹999 and where', T1, sw.id]])
    await pushNewTask(env, { title, due: T1, assignee_emp: sw.id, id: 'm23-vendor-999-check' }, 'Darshan sir')
  }
  return true
}

// 24 Dec (Darshan): clear Jupiter's outstanding ENTIRELY by 31 Dec — properly calculated (links to m22-jup-accounts, no duplicate of its steps)
export async function jupOutstanding24Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm24-jup-outstanding'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const sz = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Snehal%' LIMIT 1").first()
  if (!da) return false
  const pj = await DB.prepare("SELECT json_extract(data, '$.projectId') AS p FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm22-jup-accounts' LIMIT 1").first()
  const notes = 'Goal: by 31 Dec the full Jupiter outstanding is CLEARED — calculated properly, agreed with Jupiter, money received, books closed. Nothing left open.\n\n' +
    'How to calculate (one sheet, every line with proof):\n' +
    '1. Every unpaid JDAC invoice to Jupiter, month by month (warehouse, staff / HR billing, marketing retainer, any other services) — invoice no., date, amount, GST.\n' +
    '2. Minus every payment already received (date, UTR) and any credit notes.\n' +
    '3. Minus the agreed cut for the two missing items, and the settlement amount for the police-matter item if it is not cleared.\n' +
    '4. Plus / minus anything still open for December up to the notice date (pro-rata) and the deposit, if any.\n' +
    '5. = Final amount due. Snehal prepares it, Darshan checks it line by line, then it goes to Jupiter (Sagar) for sign-off.\n\n' +
    'Then: collect the payment, mark every invoice paid in Accounts, take Jupiter\'s written confirmation that nothing is due either way, and close the Jupiter account.\n\n' +
    'Related task: "Jupiter: send the final accounts — dispute amount + all pending amounts" (this one is the final close by 31 Dec).'
  const id = await legacyPut(env, 'tasks', { title: 'Jupiter: clear the entire outstanding by 31 Dec — properly calculated, agreed, received and closed', status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-24', due: '2026-12-31', projectId: pj && pj.p || null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm24-jup-outstanding', tags: ['Jupiter', 'Accounts', 'Collection'], notes,
    jp: { co: 'jupiter', pj: 'pj_jupclose', by: 'darshan', o: 'darshan', st: 'To do', tags: ['Jupiter', 'Accounts', 'Collection'], with: sz ? ['snehal'] : [], withEmp: sz ? [sz.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const subs = [['List every unpaid Jupiter invoice month by month (no., date, amount, GST)', sz, '2026-12-26'], ['Minus payments received (date, UTR) and credit notes', sz, '2026-12-26'], ['Apply the agreed cut (2 missing items) + police-matter settlement + December pro-rata / deposit', da, '2026-12-27'],
    ['Darshan checks the final calculation line by line', da, '2026-12-27'], ['Send the final statement to Jupiter (Sagar) and get sign-off on the amount', da, '2026-12-29'], ['Payment received in full (UTR noted)', sz, '2026-12-31'],
    ['Mark all Jupiter invoices paid in Accounts + written "nothing due" confirmation — account closed', sz, '2026-12-31']]
  for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: subs[k][0], done: 0, pos: k, due: subs[k][2], assignee_emp: (subs[k][1] || da).id, createdAt: nowIso() })
  return true
}

// 24 Dec (Darshan, voice): two subtasks for Himanshu inside the Bahiram combo landing-page task — subdomain + right photos (1 hour)
export async function bahiramFix24Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const hi = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first()
  let r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'bh-combo-site'").first()
  if (r && JSON.parse(r.data).deleted) r = null
  let tid
  const note = '24 Dec (Darshan sir): 1) Make the subdomain bahiram.jdac.in properly (DNS + SSL, the combo landing page opens on it). 2) Change the wrong photos on the landing page to the best ones and make the small changes the client asked for — within 1 hour today.'
  if (r) { const d = JSON.parse(r.data); tid = Number(r.legacy_id) || r.legacy_id
    if (String(d.notes || '').includes('24 Dec (Darshan sir): 1) Make the subdomain')) return true
    const jp = d.jp || {}, log = [...(jp.log || []), { at: nowIso(), by: 'Darshan Soni', t: '2 new subtasks: subdomain bahiram.jdac.in · fix the photos (1 hour) · due today' }]
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, due: '2026-12-24', status: d.status === 'Done' ? 'In progress' : d.status, notes: (d.notes || '') + '\n\n' + note, jp: { ...jp, st: jp.st === 'Done' ? 'In progress' : jp.st, log }, updatedAt: nowIso(), updatedBy_name: 'Darshan Soni' }), r.legacy_id).run()
  } else {
    if (!hi) return false
    tid = await legacyPut(env, 'tasks', { title: 'Bahiram: subdomain + fix the landing page photos', status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-24', due: '2026-12-24', notes: note, assigneeId: hi.legacy_id ?? null, assignee_emp: hi.id, cid: 'bh-fix-24dec', tags: [{ n: 'Bahiram', c: '#B54708' }],
      jp: { co: 'studios', by: 'darshan', o: 'himanshu', cc: ['darshan'], tags: ['Bahiram'], st: 'To do' }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  }
  const S = [['Make the subdomain bahiram.jdac.in properly — DNS, SSL, the landing page opens on it', '2026-12-24'], ['Landing page: replace the wrong photos with the best ones + the client\'s small changes (within 1 hour)', '2026-12-24']]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k][0], done: 0, pos: 90 + k, due: S[k][1], assignee_emp: hi ? hi.id : null, createdAt: nowIso() })
  if (hi) await pushNewTask(env, { title: 'Bahiram: subdomain bahiram.jdac.in + fix the landing page photos (1 hour)', due: '2026-12-24', assignee_emp: hi.id, id: 'bh-combo-site' }, 'Darshan sir')
  return true
}

// 24 Dec (Darshan, voice): Nayan — finish the GovaaBazaar checkout time-lapse (delay) today, top priority; notify him
export async function nayanCheckout24Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm24-gb-checkout'").first()) return true
  const ny = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Nayan%' ORDER BY id LIMIT 1").first()
  if (!ny) return false
  const title = 'GovaaBazaar: fix the checkout time lapse (delay) — finish TODAY, top priority'
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Urgent', start: '2026-12-24', due: '2026-12-24', assigneeId: ny.legacy_id ?? null, assignee_emp: ny.id, cid: 'm24-gb-checkout', tags: ['GovaaBazaar', 'Website', 'Urgent'],
    notes: 'Darshan sir (24 Dec): the checkout on govaabazaar.in has a time lapse — it takes too long. Finish it today, this is the priority.\n\nCheck the whole checkout: cart → address → payment → order confirmation, on phone and laptop. Find what is slow (plugins, payment gateway, scripts, server), fix it, and make one real test order to confirm it is fast and the order reaches us.',
    jp: { co: 'gb', by: 'darshan', o: 'nayan', cc: ['darshan'], st: 'To do', tags: ['GovaaBazaar', 'Website', 'Urgent'] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Find what makes the checkout slow (cart → address → payment → confirmation)', 'Fix it — plugins / payment gateway / scripts / server', 'Test a full order on phone + laptop — fast, and the order reaches us', 'Tell Darshan sir it is done']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: S[k], done: 0, pos: k, due: '2026-12-24', assignee_emp: ny.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: '2026-12-24', assignee_emp: ny.id, id: 'm24-gb-checkout' }, 'Darshan sir')
  return true
}

// 24 Dec (Darshan, talk with Om): HR Consultancy — charge the CANDIDATE a placement fee (~₹3,000–5,000 per job), only after he gets the job; offer letter goes through JDAC
export async function candFee24Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm24-cand-fee'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const om = await emp('Om Parvate%') || await emp('Om P%'), sb = await emp('Snehal B%'), da = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const own = om || sb; if (!own) return false
  const W = [sb, da].filter((e) => e && e.id !== own.id)
  const title = 'HR Consultancy: charge candidates a placement fee (₹3,000–5,000 per job) — paid only after they get the job'
  const notes = 'From the talk with Darshan sir (24 Dec):\n\n' +
    'New model for JDAC HR Consultancy — the CANDIDATE (employee) also pays us, as a consultancy:\n' +
    '• Fee: about ₹3,000 or ₹5,000 per job (final amount to be fixed with Darshan sir — maybe by salary slab).\n' +
    '• When we call candidates we tell them clearly: JDAC is a placement consultancy; there is NO fee now — you pay only when you get the job.\n' +
    '• Offer letter flow: the client company (the one that enrolled with us) does NOT give the offer letter to the selected candidate directly — it gives the offer letter to JDAC. We hand the offer letter to the candidate only after he pays our fee.\n\n' +
    'To do: fix the fee, write the call script + WhatsApp message for candidates, add the rule to the client agreement / proposal ("offer letters come through JDAC"), set up payment (Razorpay link / UPI QR of JDAC Sales Pvt Ltd) and a receipt, and track each candidate: selected → offer letter received → fee paid → offer letter handed over.'
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-24', due: '2026-12-27', notes, assigneeId: own.legacy_id ?? null, assignee_emp: own.id, cid: 'm24-cand-fee', tags: ['HR Consultancy', 'Revenue'],
    jp: { co: 'hr', by: 'darshan', o: om ? 'om' : 'snehal', cc: ['darshan'], st: 'To do', tags: ['HR Consultancy', 'Revenue'], withEmp: W.map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = [['Fix the candidate fee with Darshan sir (₹3,000 / ₹5,000, by salary slab?)', '2026-12-25', da], ['Call script + WhatsApp message for candidates: "no fee now, pay only when you get the job"', '2026-12-26', om], ['Client agreement / proposal: the offer letter comes to JDAC, not to the candidate', '2026-12-26', sb],
    ['Payment link / UPI QR (JDAC Sales Pvt Ltd) + receipt for the candidate fee', '2026-12-26', sb], ['Track each candidate: selected → offer letter with us → fee paid → offer letter handed over', '2026-12-27', sb]]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: S[k][0], done: 0, pos: k, due: S[k][1], assignee_emp: (S[k][2] || own).id, createdAt: nowIso() })
  for (const e of [own, ...W]) if (!da || e.id !== da.id) await pushNewTask(env, { title, due: '2026-12-27', assignee_emp: e.id, id: 'm24-cand-fee' }, 'Darshan sir')
  return true
}

// 24 Dec (Darshan, call): candidate fee model made clear — one payment per job, only after selection + joining; amount still being finalised (₹2,999 proposed)
export async function candFee24DecB(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm24-cand-fee'").first()
  if (!r) return false
  const d = JSON.parse(r.data); const M = 'Update (24 Dec call, Darshan sir)'
  if (String(d.notes || '').includes(M)) return true
  const add = M + ' — how the candidate fee works:\n' +
    '• ONE payment per job, no registration fee before. The candidate pays only when he is selected and joins — "you are on the company payroll, so we get paid". Not before the interview, and not from the first month\'s salary.\n' +
    '• Per job, not one-time per person: if he leaves and comes back for another job (e.g. WNS → Concentrix), he pays again for the new job.\n' +
    '• Keep it simple: one fixed amount that already includes the offer letter — no separate charges for letters.\n' +
    '• Amount: ₹2,999 proposed (not final). Market check: other consultancies take about ₹1,500 registration + separate charges for offer / appointment letters. Darshan sir is confirming the final amount (also checking with Sindhu).\n' +
    '• Example: the client (interior company) needs an interior sales person → we run the ad → filter candidates → interview → selected + joins → candidate pays the fee → we hand over the offer letter.'
  const jp = d.jp || {}, log = [...(jp.log || []), { at: nowIso(), by: 'Darshan Soni', t: 'Fee model: one payment per job after joining; ₹2,999 proposed, not final' }]
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, title: 'HR Consultancy: candidate placement fee — one payment per job, only after selection + joining (₹2,999 proposed)', notes: (d.notes || '') + '\n\n' + add, jp: { ...jp, log }, updatedAt: nowIso(), updatedBy_name: 'Darshan Soni' }), r.legacy_id).run()
  const sub = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'task_checklist' AND (json_extract(data, '$.taskId') = ? OR json_extract(data, '$.taskId') = ?)").bind(String(r.legacy_id), Number(r.legacy_id) || -1).all()
  for (const c of sub.results) { const s = JSON.parse(c.data); if (/^Fix the candidate fee/.test(s.title || '')) await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(JSON.stringify({ ...s, title: 'Final candidate fee — ₹2,999 proposed, one payment per job after joining (Darshan sir confirms, checking with Sindhu)' }), c.legacy_id).run() }
  return true
}

// 24 Dec (Darshan): Razorpay SMS / payment link shows our rates to self-booking customers and franchisees — stop sharing rates (Mohin, Darshan, Nayan)
export async function razorpaySms24Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm24-rzp-sms'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const mo = await emp('Mohin%'), ny = await emp('Nayan%'), da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const own = mo || da; if (!own) return false
  const W = [da, ny].filter((e) => e && e.id !== own.id)
  const title = 'Razorpay SMS / payment link shows our rates to customers — stop it'
  const notes = 'Darshan sir (24 Dec): when a customer self-books on jdac.in, or a franchisee books and sends the Razorpay payment link, the Razorpay SMS / link goes to the customer WITH the rates (our cost / carrier rates). We do not want any rates shared with the customer through Razorpay.\n\n' +
    'Check: which SMS / link text Razorpay sends (payment link description, notes, line items, notify SMS / email), for self-booking AND for franchisee bookings. Change it so the customer sees only the amount to pay + booking / AWB reference — no rate breakup, no carrier cost, no margin.\n\nNayan does the website / API side (what jdac.in sends to Razorpay), Mohin checks real bookings and confirms with test links, Darshan sir approves the final message.'
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Urgent', start: '2026-12-24', due: '2026-12-26', notes, assigneeId: own.legacy_id ?? null, assignee_emp: own.id, cid: 'm24-rzp-sms', tags: ['Razorpay', 'Website', 'Franchise'],
    jp: { co: 'log', by: 'darshan', o: mo ? 'mohin' : 'darshan', cc: ['darshan'], st: 'To do', tags: ['Razorpay', 'Website', 'Franchise'], withEmp: W.map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = [['Collect real examples: Razorpay SMS / link a self-booking customer and a franchisee customer received', '2026-12-25', mo], ['Find where the rates come from (payment link description / notes / line items sent by jdac.in)', '2026-12-25', ny],
    ['Change it: customer sees only the amount + booking / AWB reference — no rates', '2026-12-26', ny], ['Test links for self-booking + franchisee booking — confirm no rates show', '2026-12-26', mo], ['Darshan sir approves the final message', '2026-12-26', da]]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: S[k][0], done: 0, pos: k, due: S[k][1], assignee_emp: (S[k][2] || own).id, createdAt: nowIso() })
  for (const e of [own, ...W]) if (!da || e.id !== da.id) await pushNewTask(env, { title, due: '2026-12-26', assignee_emp: e.id, id: 'm24-rzp-sms' }, 'Darshan sir')
  return true
}

// 24 Dec (Darshan): Delhivery landing page live on delivery.jdac.in — Himanshu hands over the dummy page code, Nayan (owner) puts it live, showing only Delhivery rates
export async function delhiveryLp24Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm24-delhivery-lp'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ny = await emp('Nayan%'), hi = await emp('Himanshu%'), da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const own = ny || da; if (!own) return false
  const W = [hi, da].filter((e) => e && e.id !== own.id)
  const title = 'Delhivery landing page live on delivery.jdac.in — only Delhivery rates'
  const notes = 'Darshan sir (24 Dec): the landing page we built as a dummy page is only for Delhivery bookings.\n\n' +
    '1. Himanshu sends Nayan the full code / files of the dummy Delhivery landing page — first step, today.\n' +
    '2. Nayan (owner) puts it live on the subdomain delivery.jdac.in (DNS + SSL, booking flow connected to the jdac.in panel).\n' +
    '3. On this page the rate check / booking shows ONLY Delhivery rates — no other carriers.\n' +
    '4. Test a full booking on phone + laptop, then Darshan sir approves before the ads point to it.'
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-24', due: '2026-12-27', notes, assigneeId: own.legacy_id ?? null, assignee_emp: own.id, cid: 'm24-delhivery-lp', tags: ['Delhivery', 'Landing page', 'Website'],
    jp: { co: 'log', by: 'darshan', o: ny ? 'nayan' : 'darshan', cc: ['darshan'], st: 'To do', tags: ['Delhivery', 'Landing page', 'Website'], withEmp: W.map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = [['Send Nayan the full code / files of the dummy Delhivery landing page', '2026-12-24', hi], ['Put it live on delivery.jdac.in — subdomain, DNS, SSL', '2026-12-26', ny], ['Rates on the page: only Delhivery (rate check + booking from the jdac.in panel)', '2026-12-26', ny],
    ['Test a full booking on phone + laptop', '2026-12-27', ny], ['Darshan sir approves → page goes live for ads', '2026-12-27', da]]
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: S[k][0], done: 0, pos: k, due: S[k][1], assignee_emp: (S[k][2] || own).id, createdAt: nowIso() })
  for (const e of [own, ...W]) if (!da || e.id !== da.id) await pushNewTask(env, { title, due: '2026-12-27', assignee_emp: e.id, id: 'm24-delhivery-lp' }, 'Darshan sir')
  return true
}

// 25 Dec (Darshan): recover payments — Punji Distributor, RN Distributor, Fruitos (Satara jam manufacturer): payment, case, MSME + GST — first week of January
export async function recovery25Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm25-recovery'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const title = 'Recover payments: Punji Distributor, RN Distributor, Fruitos (Satara jam) — payment, case, MSME + GST'
  const notes = 'Darshan sir (25 Dec): get our payment from these three — Punji Distributor, RN Distributor and Fruitos (jam manufacturer, Satara). Due first week of January.\n\n' +
    'For each one:\n1. Final statement of what is due (invoices, dates, amounts) — last reminder for payment.\n2. If not paid: file a case against them (legal notice first, then the case).\n3. File the MSME complaint (MSME Samadhaan — delayed payment to a registered MSME).\n4. GST: file / check the GST returns for these invoices (what is reported and the GST to claim or reverse on the unpaid bills).'
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-26', due: '2027-01-07', notes, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm25-recovery', tags: ['Recovery', 'Legal', 'Accounts'],
    jp: { co: 'gb', by: 'darshan', o: 'darshan', st: 'To do', tags: ['Recovery', 'Legal', 'Accounts'] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = []
  for (const p of ['Punji Distributor', 'RN Distributor', 'Fruitos (Satara)']) S.push(['' + p + ': get the payment — final statement + last reminder', '2027-01-03'], [p + ': file the case (legal notice → case)', '2027-01-07'], [p + ': file the MSME complaint + GST returns', '2027-01-07'])
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: S[k][0], done: 0, pos: k, due: S[k][1], assignee_emp: da.id, createdAt: nowIso() })
  return true
}

// 26 Dec (Darshan): two priority tasks today for all CSEs + Nameera + Darshan — 1) yesterday's AI sales-agent calls → find potential buyers, call, book; 2) shift all pending ShipMozo bookings to BigShip
export async function cseToday26Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm26-ai-calls'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const na = await emp('Nameera%'), mo = await emp('Mohin%'), ne = await emp('Neetu%'), im = await emp('Imran%')
  const own = na || da; if (!own) return false
  const ppl = [mo, ne, im, da].filter((e) => e && e.id !== own.id)
  const cse = [mo, ne, im].filter(Boolean)
  const tm = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const cseTeam = tm.results.map((x) => ({ id: Number(x.legacy_id) || x.legacy_id, d: JSON.parse(x.data) })).find((x) => /^cse/i.test(String(x.d.name || '').trim()))
  const rule = '\n\nFrom today: we work from the AI sales agent\'s calls. If the AI has not called a customer, call him directly yourself.'
  const mk = async (cid, title, notes, steps) => {
    const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Urgent', start: '2026-12-26', due: '2026-12-26', notes: notes + rule, projectId: cseTeam ? cseTeam.id : null, assigneeId: own.legacy_id ?? null, assignee_emp: own.id, cid, tags: ['CSE', 'Priority'],
      jp: { co: 'log', by: 'darshan', o: na ? 'nameera' : 'darshan', cc: ['darshan'], st: 'To do', tags: ['CSE', 'Priority'], withEmp: ppl.map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: steps[k][0], done: 0, pos: k, due: '2026-12-26', assignee_emp: (steps[k][1] || own).id, createdAt: nowIso() })
    for (const e of [own, ...ppl]) if (!da || e.id !== da.id) await pushNewTask(env, { title, due: '2026-12-26', assignee_emp: e.id, id: cid }, 'Darshan sir')
  }
  const split = cse.map((e) => e)
  await mk('m26-ai-calls', 'FIRST today: yesterday\'s AI sales-agent calls — find the potential buyers, call them and book them',
    'Darshan sir (26 Dec) — task 1 of today, top priority. Check ONLY yesterday\'s (25 Dec) AI sales-agent calls. From them find the potential buyers (interested, asked rates, has a shipment), call each one and convert to a booking.',
    [['Pull the list of yesterday\'s (25 Dec) AI sales-agent calls', own], ['Mark the potential buyers (interested / asked rates / has a shipment)', own], ...split.map((e) => ['Call your share of the potential buyers and book them — note the result in the CRM', e]), ['Report to Darshan sir: how many called, how many booked', own]])
  await mk('m26-shipmozo-bigship', 'SECOND today: shift all pending ShipMozo bookings to BigShip',
    'Darshan sir (26 Dec) — task 2 of today, after the AI-call conversions. Every pending booking on ShipMozo moves to BigShip (B2B rates + KYC already done on BigShip).',
    [['List all pending ShipMozo bookings (customer, AWB, pickup status)', own], ...split.map((e) => ['Re-book your pending ShipMozo bookings on BigShip + tell the customer the new AWB', e]), ['Cancel the old ShipMozo bookings that moved (no double pickup)', mo || own], ['Report: all pending bookings now on BigShip', own]])
  return true
}

// 26 Dec: drop an unconfirmed line from the ShipMozo→BigShip task notes
export async function cseToday26DecFix(env) {
  const r = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm26-shipmozo-bigship'").first()
  if (!r) return false
  const d = JSON.parse(r.data); d.notes = String(d.notes || '').replace(' (B2B rates + KYC already done on BigShip)', '')
  await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
  return true
}

// 26 Dec (Darshan): BigShip API — check hyperlocal, and To Pay + Third Party in PTL (B2B) booking, for jdac.in (Darshan, Nayan, Krisam)
export async function bigshipServices26Dec(env, legacyPut, nowIso) {
  const DB = env.DB, CID = 'm26-bigship-services'
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(CID).first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const ny = await emp('Nayan%'), kr = await emp('Krisam%')
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const it = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /xenmag|^it\b|it team/i.test(String(x.d.name || '').trim()))
  const S0 = '2026-12-28', D = '2026-12-29', title = 'BigShip API: check hyperlocal, and To Pay + Third Party in PTL booking, for jdac.in'
  const notes = 'BigShip offers services that jdac.in does not have yet. Check if we can take them from the BigShip API and give them to our customers on our website.\n\n' +
    '1. Hyperlocal (same-city delivery)\n• Can we start it on jdac.in through the BigShip API?\n• Public API notes list "hyperlocal" as its own shipment type. It needs the map location (latitude / longitude) of pickup and delivery, and a package type.\n• To check: which cities are live (Pune, Mumbai, Goa, Delhi), our rates, and if the rate can be shown before the order is created.\n\n' +
    '2. PTL (B2B) booking: To Pay and Third Party\n• To Pay = the receiver pays the freight at delivery. Third Party = someone other than the sender or receiver pays.\n• Public API notes list payment modes 1 Prepaid, 2 COD, 3 To Pay. Third Party is not listed there, so ask BigShip.\n• To check: which carriers and pincodes allow it, the extra charge, how BigShip pays us our margin on To Pay, and who pays if the receiver refuses.\n\n' +
    'Confirm everything on our own BigShip account: the API notes above are from a public developer page, not from BigShip.\n\nDone when: Darshan sir has a clear yes / no for each service, with cost, margin and the days needed to put it live.\n\nWho: Darshan, Nayan, Krisam'
  const W = [ny, kr].filter(Boolean)
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: S0, due: D, notes,
    projectId: it ? (Number(it.rid) || it.rid) : null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: CID,
    jp: { co: 'log', by: 'darshan', o: 'darshan', st: 'To do', tags: ['BigShip', 'API', 'JDAC.in'], with: ['nayan', 'krishna'], withEmp: W.map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = [['Ask BigShip (Ashish Rawat): are hyperlocal, To Pay and Third Party open on our account and in the API? Get the documents', S0, da],
    ['Hyperlocal: test in the API — cities, rates, booking, tracking', S0, ny],
    ['To Pay in PTL: test in the API — carriers, pincodes, extra charge', S0, kr],
    ['Third Party in PTL: is it in the API, and how is it billed', S0, kr],
    ['Settle the money side: our margin on To Pay, and who pays if the receiver refuses', D, da],
    ['Yes / no for each service, with days needed to put it live on jdac.in', D, ny]]
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: (C[k][2] || da).id, createdAt: nowIso() })
  for (const e of W) await pushNewTask(env, { title, due: D, assignee_emp: e.id, id: CID }, 'Darshan sir')
  return true
}

// 26 Dec (Darshan): project "Mission: 60-second booking" — plan → build → test → campaign. Everything starts with Darshan sir as owner
// (no alerts to staff); he assigns each task from the Tracker once the plan is locked. Suggested person is in each task's notes.
export async function mission60_26Dec(env, legacyPut, nowIso) {
  const DB = env.DB, PJ = 'pj_book60'
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const L = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const team = (re) => L.find((x) => re.test(String(x.d.name || '').trim())), pid = (x) => (x ? (Number(x.rid) || x.rid) : null)
  const adm = team(/^admin/i), it = team(/xenmag|^it\b|it team/i), cse = team(/^cse/i), mkt = team(/^(marketing|smm)/i)
  const r = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first(); if (!r) return false
  const cur = JSON.parse(r.data); cur.tkProj = Array.isArray(cur.tkProj) ? cur.tkProj : []
  if (!cur.tkProj.some((x) => x.id === PJ)) {
    const tms = [adm, it, cse, mkt].filter(Boolean).map((x) => String(x.rid))
    cur.tkProj.push({ id: PJ, by: 'darshan', at: '2026-12-26', n: 'Mission: 60-second booking', team: tms[0] || '', teams: tms, co: 'log', st: 'Active', due: '2026-12-31', ownEmp: da.id,
      goal: 'A customer compares 100+ transporters, books in 60 seconds with a full pickup address, completes KYC and pays, without a CSE chasing him. Genuine orders only. Live and tested by 31 Dec, then the campaign.' })
    cur.updatedAt = nowIso(); cur.updatedBy = 'Darshan Soni'
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'team_settings' AND legacy_id = 'main'").bind(JSON.stringify(cur)).run()
  }
  const mk = async ({ cid, title, tm, start, due, pri = 'High', notes, tags, dep = [], subs }) => {
    if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()) return
    const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: pri, start, due, notes, projectId: pid(tm || adm), assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid,
      jp: { co: 'log', pj: PJ, by: 'darshan', o: 'darshan', st: 'To do', tags, with: [], withEmp: [], ...(dep.length ? { dep } : {}) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < subs.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: subs[k][0], done: 0, pos: k, due: subs[k][1] || due, assignee_emp: da.id, createdAt: nowIso() })
  }
  const D26 = '2026-12-26', D28 = '2026-12-28', D29 = '2026-12-29', D30 = '2026-12-30', D31 = '2026-12-31'
  await mk({ cid: 'ms60-plan', title: 'Plan: lock the rules for the 60-second booking', tm: adm, start: D26, due: D28, pri: 'Urgent', tags: ['Mission', 'Plan'],
    notes: 'Do this first. The other tasks wait for it.\n\nThe problem: people booked only as a trial, because nothing asked for a proper pickup address or KYC.\n\n' +
      'The idea: booking stays 60 seconds, but the carrier is sent for pickup only when the order is confirmed.\n\nA confirmed order = mobile OTP + full pickup address + KYC done.\nA genuine order = confirmed + picked up + paid.\n\n' +
      'Customer journey:\n• Compare rates and pick a transporter\n• Add details: invoice photo or type them, with the full pickup address\n• Choose prepaid or pay after pickup, then OTP\n• KYC on the next screen, one ID, one time\n• Pickup is booked with the carrier\n• Payment link goes by itself after pickup\n\n' +
      'Tick each decision below, then open the other tasks and assign them.',
    subs: [['Decide the 5%: prepaid gets 5% off, or pay after pickup costs 5% more', D26], ['Decide the KYC rule: pickup only after KYC, and cancel the booking if not done in how many hours', D26],
      ['Decide who checks the KYC (any one ID: Aadhaar, PAN or GST, as agreed on 17 Dec)', D26], ['Confirm unpaid orders: reminders at 6, 12 and 24 hours, then hold; decide when to call it back', D26],
      ['Decide the pass mark for the campaign and the test budget', D28], ['Assign the other tasks in this project', D28]] })
  await mk({ cid: 'ms60-page', title: 'Booking page: full pickup address, invoice photo, and two ways to pay', tm: it, start: D28, due: D30, pri: 'Urgent', tags: ['Mission', 'JDAC.in'], dep: ['ms60-plan'],
    notes: 'Suggested person: Nayan. Improve the current Shipment Booking on jdac.in; do not build a second booking system.\n\nSeen on the page on 26 Dec:\n• The first form asks only for city or pincode, not the full pickup address.\n• A guide pop-up covers the form when the page opens.\n• Prepaid, pay after pickup and KYC are not mentioned near the form.\n• One place says 100+ carriers, another says 12. Show one true number.\n\n' +
      'Pickup address must have: shop / building, area, landmark, pincode, contact name, mobile and pickup time.\n\nInvoice photo: the customer clicks the invoice, the page reads sender, receiver, item, value, boxes and weight, and he only fills what is missing. He must check and confirm the details before booking. If this is not ready by 30 Dec, go live with typing and add the photo next.\n\n' +
      'The item name must be the actual goods, never just "goods".\n\nDone when: a new customer books on a phone in about 60 seconds with a complete address.',
    subs: [['Clean page for ads: rates and booking first, no pop-up', D28], ['Full pickup address: required fields + map location', D28], ['Two payment options with the 5% shown clearly', D29], ['OTP, then "Booking received: complete KYC to confirm pickup"', D29],
      ['Invoice photo reads the details, customer confirms', D30], ['Track each step: rate checked, details added, OTP, KYC done, picked up, paid', D30]] })
  await mk({ cid: 'ms60-kyc-pay', title: 'KYC and payment run by themselves: links, reminders, pickup only after KYC', tm: it, start: D28, due: D30, pri: 'Urgent', tags: ['Mission', 'KYC', 'Payment'], dep: ['ms60-plan'],
    notes: 'Suggested person: Krisam. This is what removes the CSE from the chasing.\n\nKYC: shown on the screen right after booking, and sent by SMS and email. One ID, one time, free. When KYC is done, the pickup is booked with the carrier by itself. No KYC = no pickup.\n\n' +
      'Payment:\n• Prepaid: paid at booking.\n• Pay after pickup: when the carrier marks it picked up, the payment link goes by itself. Reminders at 6, 12 and 24 hours. Unpaid = shipment on hold.\n\n' +
      'Check first:\n• New SMS messages need approved templates. Apply on 28 Dec.\n• Our WhatsApp API is tied to Superfone, so automatic WhatsApp is not possible yet. Use SMS, email and an AI call.\n• The payment message must show only the amount and booking number, never our rates (see the Razorpay task).\n\n' +
      'Done when: one test order goes from booking to KYC to pickup to payment without anyone calling the customer.',
    subs: [['Apply for the SMS templates: KYC link, reminder, payment link', D28], ['KYC screen after booking + the same link by SMS and email', D28], ['KYC reminders, then auto-cancel as per the plan', D29], ['Pickup request goes to the carrier only after KYC', D29],
      ['Picked up → payment link → reminders → hold if unpaid', D30], ['Returning customer: KYC already done, no second KYC', D30]] })
  await mk({ cid: 'ms60-videos', title: 'Videos and winning ads: same promise, new link to the booking page', tm: mkt, start: D28, due: D30, tags: ['Mission', 'Video', 'Meta ads'], dep: ['ms60-plan'],
    notes: 'Suggested people: Swapnil (videos) and Om Parvate (ads).\n\nOne promise in every video: compare 100+ transporters, book in 60 seconds, pay after pickup. Say clearly that a one-time KYC is needed, so trial bookings drop.\n\nUse the ads that already win: keep the video, change only the button link to the new page. Change the link only after the test task passes.',
    subs: [['List the winning ads from the last campaigns', D28], ['Scripts for the new videos: compare, 60 seconds, pay after pickup, invoice photo', D28], ['Shoot and edit', D30], ['Ads prepared with the new link, kept off until the test passes', D30]] })
  await mk({ cid: 'ms60-test', title: 'Test: real bookings from start to payment before any ad money', tm: cse, start: D30, due: D31, pri: 'Urgent', tags: ['Mission', 'Testing'], dep: ['ms60-page', 'ms60-kyc-pay'],
    notes: 'Suggested people: Mohin and Nameera. Write every problem in this task\'s chat with a screenshot.\n\nTest on normal phones with mobile data, not only on the office laptop. Cancel test pickups before the carrier comes.\n\nDone when: every check below passes and Darshan sir says go.',
    subs: [['10 full bookings on different phones: time each one', D30], ['Prepaid booking: paid, KYC, pickup booked', D30], ['Pay after pickup booking: KYC, pickup, payment link, reminder', D30], ['Booking without KYC: no pickup goes to the carrier', D30], ['Wrong or half address is stopped', D30], ['5 invoice photos: are the details right?', D31], ['Darshan sir approves: ready for the campaign', D31]] })
  await mk({ cid: 'ms60-campaign', title: 'Campaign: small test first, then the good budget', tm: mkt, start: D31, due: D31, tags: ['Mission', 'Meta ads', 'Campaign'], dep: ['ms60-test', 'ms60-videos'],
    notes: 'Suggested person: Om Parvate.\n\nStart small. Raise the budget only when the pass mark from the Plan task is met.\n\nTell Meta to find people who complete KYC or pay, not people who only click or check rates. That is what brings genuine orders.\n\nWatch every day: ad spend, rates checked, bookings, KYC done, picked up, paid, cost per paid order.',
    subs: [['Meta tracks KYC done and paid as the result', D31], ['Test campaign live with the small budget', D31], ['Winning ads: button link changed to this page', D31], ['Daily numbers to Darshan sir: booked, KYC done, picked up, paid, cost per paid order', D31], ['Raise the budget only when the pass mark is met', D31]] })
  return true
}

// 26 Dec (Darshan): Snehal moves to Om's company laptop; Snehal's rented laptop goes back to the vendor (stop the rent)
export async function laptop26Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm26-laptop'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const na = await emp('Nameera%') || await emp('Namira%'), sn = await emp('Snehal%')
  const own = na || sn; if (!own) return false
  const title = 'Snehal to use the company laptop (Om\'s) · return Snehal\'s rented laptop to the vendor and stop the rent'
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-26', due: '2026-12-28',
    notes: 'Darshan sir (26 Dec): Snehal (Accounts) starts using the company laptop — Om\'s laptop, which is free now. The laptop Snehal uses today is on rent: hand it back to the vendor and stop the rent, so we don\'t pay for it any more.',
    assigneeId: own.legacy_id ?? null, assignee_emp: own.id, cid: 'm26-laptop', tags: [{ n: 'Admin', c: '#64748B' }],
    jp: { co: 'log', by: 'darshan', o: na ? 'nameera' : 'snehal', cc: ['darshan'], st: 'To do', tags: ['Admin'], withEmp: sn && sn.id !== own.id ? [sn.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const steps = [
    ['Get Om\'s laptop ready for Snehal: back up Om\'s files, new login, Tally / accounts software, email, printer', na || own],
    ['Move all of Snehal\'s accounts files from the rented laptop to Om\'s laptop — check nothing is left', sn || own],
    ['Clear the rented laptop (log out of email, bank, Tally; delete company data)', sn || own],
    ['Hand the rented laptop back to the vendor, take a return note, and confirm the rent stops from this month', na || own],
    ['Update the company laptop list: Om\'s laptop → Snehal', na || own],
  ]
  for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: steps[k][0], done: 0, pos: k, due: '2026-12-28', assignee_emp: steps[k][1].id, createdAt: nowIso() })
  for (const e of [na, sn].filter(Boolean)) await pushNewTask(env, { title, due: '2026-12-28', assignee_emp: e.id, id: 'm26-laptop' }, 'Darshan sir')
  return true
}

// 26 Dec (Darshan): JDAC admin panel booking problems — Nayan to fix, with Darshan
export async function adminBooking26Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm26-adminbook'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ny = await emp('Nayan%'), da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const own = ny || da; if (!own) return false
  const title = 'Fix booking in the JDAC admin panel: boxes, inches, add-on services, one price list, B2B error'
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Urgent', start: '2026-12-26', due: '2026-12-28',
    notes: 'Darshan sir (26 Dec): booking from the admin panel has these problems — fix all, test a real booking with Darshan sir, then close.',
    assigneeId: own.legacy_id ?? null, assignee_emp: own.id, cid: 'm26-adminbook', tags: [{ n: 'Tech', c: '#24408E' }],
    jp: { co: 'log', by: 'darshan', o: ny ? 'nayan' : 'darshan', cc: ['darshan'], st: 'To do', tags: ['Tech'], withEmp: da && da.id !== own.id ? [da.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const steps = [
    'Boxes: allow adding more than one box with different sizes (L × B × H, weight, count) in one booking',
    'Inches: when the size is entered in inches, convert to cm before sending to the API (today inches go as cm)',
    'Additional services: only 2 show — show all add-on services',
    'Prices: show ShipMozo and BigShip rates together in one list (cheapest first), not separately',
    'Booking error "needs to be booked in B2B": find why and fix so the booking goes through',
    'Test a real booking end-to-end with Darshan sir and close',
  ]
  for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: steps[k], done: 0, pos: k, due: '2026-12-28', assignee_emp: (k === 5 && da ? da : own).id, createdAt: nowIso() })
  if (ny) await pushNewTask(env, { title, due: '2026-12-28', assignee_emp: ny.id, id: 'm26-adminbook' }, 'Darshan sir')
  return true
}

// 26 Dec (Darshan): Monday — BigShip to switch off the OTP for adding / receiving a warehouse address in their panel (Ashish, WhatsApp)
export async function bigshipOtp26Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm26-bigship-otp'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const title = 'BigShip: get the warehouse-address OTP switched off in their panel — follow up with Ashish on WhatsApp'
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-28', due: '2026-12-28',
    notes: 'Darshan sir (26 Dec): already spoke to Ashish (BigShip). He said it will be done from Monday morning. On Monday check whether the OTP for adding / receiving the warehouse address is off in the BigShip panel; if not, message Ashish on WhatsApp.',
    assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm26-bigship-otp', tags: [{ n: 'BigShip', c: '#24408E' }],
    jp: { co: 'log', by: 'darshan', o: 'darshan', cc: [], st: 'To do', tags: ['BigShip'], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const steps = ['Monday morning: open the BigShip panel and add a warehouse address — does it still ask for an OTP?', 'If the OTP is still there, WhatsApp Ashish and get it switched off', 'Confirm it is done and close']
  for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: steps[k], done: 0, pos: k, due: '2026-12-28', assignee_emp: da.id, createdAt: nowIso() })
  return true
}

// 26 Dec (Darshan): switch off Razorpay's SMS to customers until franchisee prices can be managed for the customer — Nayan + Darshan
export async function rzpSmsOff26Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm26-rzp-smsoff'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ny = await emp('Nayan%'), da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const own = ny || da; if (!own) return false
  const title = 'Switch off Razorpay SMS to customers until franchisee prices can be managed'
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Urgent', start: '2026-12-26', due: '2026-12-26',
    notes: 'Darshan sir (26 Dec): the Razorpay SMS / payment link goes to the customer with the rates. Until we can manage franchisee prices shown to the customer, stop Razorpay from sending these SMS to customers. Linked to the 24 Dec task "Razorpay SMS/link showing rates".',
    assigneeId: own.legacy_id ?? null, assignee_emp: own.id, cid: 'm26-rzp-smsoff', tags: [{ n: 'Razorpay', c: '#24408E' }],
    jp: { co: 'log', by: 'darshan', o: ny ? 'nayan' : 'darshan', cc: ['darshan'], st: 'To do', tags: ['Razorpay'], withEmp: da && da.id !== own.id ? [da.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const steps = ['Turn off customer SMS / notifications for payment links in Razorpay (dashboard settings, or stop sending SMS from our code)', 'Book a test as a customer and confirm no Razorpay SMS with rates arrives', 'Keep it off until franchisee prices for the customer are ready — then switch back on']
  for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: steps[k], done: 0, pos: k, due: k === 2 ? null : '2026-12-26', assignee_emp: own.id, createdAt: nowIso() })
  if (ny) await pushNewTask(env, { title, due: '2026-12-26', assignee_emp: ny.id, id: 'm26-rzp-smsoff' }, 'Darshan sir')
  return true
}

// 26 Dec (Darshan): jdac.in booking — attach the invoice and every detail is read and linked to the right boxes (Nayan + Darshan, Monday)
export async function invoiceAuto26Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm26-invoice-auto'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ny = await emp('Nayan%'), da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const own = ny || da; if (!own) return false
  const title = 'jdac.in booking: attach the invoice → all details filled in automatically and linked to the right boxes'
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-28', due: '2026-12-28',
    notes: 'Darshan sir (26 Dec): in the jdac.in panel, while booking, when the invoice is attached, every detail should be read from it automatically and linked to the correct boxes — no typing again.',
    assigneeId: own.legacy_id ?? null, assignee_emp: own.id, cid: 'm26-invoice-auto', tags: [{ n: 'Tech', c: '#24408E' }],
    jp: { co: 'log', by: 'darshan', o: ny ? 'nayan' : 'darshan', cc: ['darshan'], st: 'To do', tags: ['Tech'], withEmp: da && da.id !== own.id ? [da.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const steps = [
    'Invoice upload in the booking form (PDF / photo)',
    'Read the invoice automatically: invoice no., date, value, GSTIN, consignor / consignee, items, quantities, E-way bill no.',
    'Fill these into the booking fields by themselves (editable before booking)',
    'Link the invoice items to the correct boxes (which items go in which box; box count matches)',
    'Send the invoice details with the booking to the carrier API',
    'Test with 3 real invoices with Darshan sir and close',
  ]
  for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: steps[k], done: 0, pos: k, due: '2026-12-28', assignee_emp: (k === 5 && da ? da : own).id, createdAt: nowIso() })
  if (ny) await pushNewTask(env, { title, due: '2026-12-28', assignee_emp: ny.id, id: 'm26-invoice-auto' }, 'Darshan sir')
  return true
}

// 26 Dec (Darshan): 60-second booking — price rule decided: 5% discount for paying right away; pay after pickup = normal price
export async function mission60Price26Dec(env, nowIso) {
  const DB = env.DB, at = nowIso(), M = 'Decided (Darshan sir, 26 Dec): '
  const LINE = {
    'ms60-plan': M + 'customers who pay right away get 5% off. Pay after pickup is at the normal price, with no extra charge.',
    'ms60-page': M + 'show the normal price for pay after pickup, and 5% off for paying right away. Show both amounts and the rupees saved next to each other. The discount is applied only when the payment is received.',
    'ms60-kyc-pay': M + 'pay right away = 5% off, collected at booking. Pay after pickup = normal price, and the payment link asks for the full normal amount.',
    'ms60-videos': M + 'say "Pay now and save 5%, or pay after pickup at the normal price".',
    'ms60-test': M + 'check that paying right away takes 5% off, and pay after pickup asks for the full normal price.' }
  const SUB = [['ms60-plan', /^Decide the 5%/, 'Decided: 5% off for paying right away; pay after pickup at the normal price', 1],
    ['ms60-page', /^Two payment options with the 5%/, 'Two payment options: pay now with 5% off, or pay after pickup at the normal price', null],
    ['ms60-test', /^Prepaid booking: paid/, 'Pay now booking: 5% taken off, paid, KYC, pickup booked', null],
    ['ms60-test', /^Pay after pickup booking: KYC/, 'Pay after pickup booking: normal price, KYC, pickup, payment link, reminder', null]]
  let n = 0
  for (const cid of Object.keys(LINE)) {
    const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first(); if (!r) continue
    const d = JSON.parse(r.data); if (d.deleted) continue
    n++
    if (!String(d.notes || '').includes(M)) await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, notes: LINE[cid] + '\n\n' + String(d.notes || ''), updatedAt: at, updatedBy_name: 'Darshan Soni' }), r.legacy_id).run()
    const { results: C } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) IN (?, ?)").bind(String(r.legacy_id), String(d.id ?? r.legacy_id)).all()
    for (const c of C) { const s = JSON.parse(c.data), hit = SUB.find((x) => x[0] === cid && x[1].test(String(s.title || ''))); if (!hit) continue
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(JSON.stringify({ ...s, title: hit[2], ...(hit[3] ? { done: 1 } : {}), updatedAt: at }), c.legacy_id).run() }
  }
  return n > 0
}

// 26 Dec (Darshan): new franchisee-panel booking UI — simple, good-looking, 60-second booking (Darshan himself, Admin team, tomorrow)
export async function franchiseBookUi26Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm26-franbook-ui'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const adm = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^admin/i.test(String(x.d.name || '').trim()))
  const D = '2026-12-27', title = 'New franchisee panel booking UI — simple, clean, 60-second booking'
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D,
    notes: 'Darshan sir (26 Dec): make a new UI for booking in the franchisee panel — very simple, with a good look, so a franchisee can book in 60 seconds (same goal as the jdac.in 60-second booking).',
    projectId: adm ? (Number(adm.rid) || adm.rid) : null, assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm26-franbook-ui', tags: [{ n: '60-sec booking', c: '#F15922' }, { n: 'Franchise', c: '#24408E' }],
    jp: { co: 'log', by: 'darshan', o: 'darshan', st: 'To do', tags: ['60-sec booking', 'Franchise'] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const steps = [
    'List today\'s franchisee booking steps and time it (where does it get slow?)',
    'Design the new flow: pickup & drop pincode → weight/boxes → carrier + price → confirm',
    'Make the screens simple and clean (phone + computer)',
    'Test a real booking end to end in under 60 seconds',
  ]
  for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: steps[k], done: 0, pos: k, due: D, assignee_emp: da.id, createdAt: nowIso() })
  return true
}

// 26 Dec (Darshan): jdac.in wallet — no statement for the customer + Razorpay auto-refunds uncaptured payments in 7 days.
// Fix path: Snehal opens Cashfree → activated → Nayan moves jdac.in payments to Cashfree.
export async function walletCashfree26Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm26-wallet'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const ny = await emp('Nayan%'), sn = await emp('Snehal%'), da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const mk = async (cid, owner, okey, title, notes, pri, due, withE, steps) => {
    const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: pri, start: '2026-12-26', due, notes,
      assigneeId: owner.legacy_id ?? null, assignee_emp: owner.id, cid, tags: [{ n: 'Payments', c: '#24408E' }],
      jp: { co: 'log', by: 'darshan', o: okey, cc: ['darshan'], st: 'To do', tags: ['Payments'], withEmp: withE.filter((e) => e && e.id !== owner.id).map((e) => e.id) }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: steps[k][0], done: 0, pos: k, due: steps[k][2] || due, assignee_emp: (steps[k][1] || owner).id, createdAt: nowIso() })
    if (owner.id !== da.id) await pushNewTask(env, { title, due, assignee_emp: owner.id, id: cid }, 'Darshan sir')
  }
  await mk('m26-wallet', da, 'darshan', 'jdac.in wallet: customer can\'t see a statement + Razorpay auto-refunds payments in 7 days',
    'Darshan sir (26 Dec): two problems in the jdac.in wallet. 1) The customer cannot see a statement of his recharges and the payments deducted from his wallet (there is an earlier task on this too). 2) Payments are refunded to the customer automatically within 7 days when they are not captured manually in Razorpay. The fix is moving jdac.in to Cashfree — Snehal opens and activates the Cashfree account first, then Nayan moves jdac.in to it.',
    'Urgent', '2026-12-28', [ny, sn],
    [['Customer wallet statement: show every recharge and every deduction (date, booking / AWB, amount, balance)', ny || da],
     ['Stop the 7-day auto-refund: capture payments automatically (Razorpay auto-capture) until we move to Cashfree', ny || da],
     ['Check which payments were already refunded / are about to be — capture or follow up', ny || da],
     ['Snehal: open the Cashfree account and get it activated (separate task)', sn || da, '2026-12-31'],
     ['Nayan: after Cashfree is active, move jdac.in payments to Cashfree (separate task)', ny || da, '2027-01-03']])
  if (sn) await mk('m26-cashfree-open', sn, 'snehal', 'Open the Cashfree account for jdac.in and get it activated',
    'Darshan sir (26 Dec): jdac.in payments will move from Razorpay to Cashfree. Nayan can only switch once the Cashfree account is active — tell Nayan and Darshan sir the day it is activated.',
    'High', '2026-12-31', [da, ny],
    [['Sign up for Cashfree Payments (company account)'], ['Submit KYC / company documents and bank details'], ['Follow up until the account is activated'], ['Share the activation with Nayan and Darshan sir (Nayan takes the API keys from the dashboard)']])
  if (ny) await mk('m26-cashfree-switch', ny, 'nayan', 'Move jdac.in payments to Cashfree (after Snehal\'s Cashfree account is active)',
    'Darshan sir (26 Dec): waiting on Snehal\'s task "Open the Cashfree account for jdac.in and get it activated". Once active: switch jdac.in recharge / payments from Razorpay to Cashfree so payments are captured and not auto-refunded, and the customer\'s wallet statement stays correct.',
    'High', '2027-01-03', [da, sn],
    [['Wait for Snehal: Cashfree account activated'], ['Connect Cashfree to jdac.in (wallet recharge + booking payments)'], ['Test recharge, booking deduction and refund; check the wallet statement'], ['Switch live and stop new Razorpay payments']])
  return true
}

// 26 Dec (Darshan): Monday — pick up ready stock at Anurag Foods and forward to the Goa warehouse (Darshan + Mohin)
export async function anuragPickup26Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm26-anurag-pickup'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const mo = await emp('Mohin%'), da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const title = 'Pickup from Anurag Foods → Goa warehouse: 10 Litchi + 15 Black Currant + 9 Mango (34 boxes)'
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-28', due: '2026-12-28',
    notes: 'Darshan sir (26 Dec): stock is ready at Anurag Foods. Arrange the pickup on Monday and forward it to the Goa warehouse.\n• Litchi — 10 boxes\n• Black Currant — 15 boxes\n• Mango — 9 boxes\nTotal 34 boxes.',
    assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm26-anurag-pickup', tags: [{ n: 'Pickup', c: '#24408E' }],
    jp: { co: 'gb', by: 'darshan', o: 'darshan', cc: [], st: 'To do', tags: ['Pickup'], withEmp: mo ? [mo.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const m = mo || da
  const steps = ['Call Anurag Foods: confirm 34 boxes ready (10 Litchi, 15 Black Currant, 9 Mango), pickup time, invoice + E-way bill', 'Book the pickup to the Goa warehouse (carrier / vehicle) and share AWB / vehicle no.', 'Pickup done — count 34 boxes and send photos', 'Goa warehouse receives and confirms all 34 boxes']
  for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: steps[k], done: 0, pos: k, due: '2026-12-28', assignee_emp: m.id, createdAt: nowIso() })
  if (mo) await pushNewTask(env, { title, due: '2026-12-28', assignee_emp: mo.id, id: 'm26-anurag-pickup' }, 'Darshan sir')
  return true
}

// 27 Dec (Darshan): Nameera — Jupiter HR recruitment bill (likely the last one), check manually, re-verify, send final to Darshan
export async function jupHrBill27Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm27-jup-hrbill'").first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const na = await emp('Nameera%') || await emp('Namira%'), da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const own = na || da; if (!own) return false
  const title = 'Jupiter: make the HR recruitment bill (likely the last one) — check manually, re-verify, send final to Darshan sir'
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-28', due: '2026-12-28',
    notes: 'Darshan sir (27 Dec): prepare the HR recruitment bill for Jupiter Equipment for the last period. This is probably the LAST HR recruitment bill, so check every line very carefully and manually, re-verify, then send the final bill to Darshan sir before it goes to Jupiter.',
    assigneeId: own.legacy_id ?? null, assignee_emp: own.id, cid: 'm27-jup-hrbill', tags: [{ n: 'Billing', c: '#24408E' }],
    jp: { co: 'jupiter', by: 'darshan', o: na ? 'nameera' : 'darshan', cc: ['darshan'], st: 'To do', tags: ['Billing'], withEmp: da && da.id !== own.id ? [da.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const steps = [
    'Make the bill: every candidate placed since the last bill (name, role, joining date, salary, fee)',
    'Check manually against offer letters / joining confirmations — nobody missed, nobody billed twice',
    'Re-verify all amounts, GST and the total once more',
    'Mark it as the final HR recruitment bill and send it to Darshan sir for approval',
  ]
  for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: steps[k], done: 0, pos: k, due: '2026-12-28', assignee_emp: own.id, createdAt: nowIso() })
  if (na) await pushNewTask(env, { title, due: '2026-12-28', assignee_emp: na.id, id: 'm27-jup-hrbill' }, 'Darshan sir')
  return true
}

// 28 Dec (Darshan): Nameera + Snehal B — start bulk CSE hiring through walk-in interviews (logistics & sales background only)
export async function cseWalkin28Dec(env, legacyPut, nowIso) {
  const DB = env.DB, cid = 'd28-cse-walkin-hiring'
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()) return true
  const nm = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Nameera%' ORDER BY id LIMIT 1").first()
  if (!nm) return false
  const sb = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND (name LIKE 'Snehal B%' OR (name LIKE 'Snehal%' AND (lower(COALESCE(department,'')) LIKE '%hr%' OR lower(COALESCE(designation,'')) LIKE '%recruit%'))) ORDER BY id LIMIT 1").first()
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const L = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const hr = L.find((x) => /^hr\b|human resource/i.test(String(x.d.name || '').trim())) || L.find((x) => /^admin$/i.test(String(x.d.name || '').trim()))
  const S = '2026-12-28', T = '2027-01-04'
  const title = 'Bulk CSE hiring — walk-in interviews (logistics & sales background only)'
  const notes = 'Start hiring Customer Support Executives (CSE) in bulk, run as walk-in interviews.\n\n' +
    'Who to hire: ONLY candidates with a logistics or sales background (courier, cargo, transport, field / inside sales, telecalling sales). Do not call others for interview.\n\n' +
    'How: post the walk-in openings, fix the walk-in days and time at the office, shortlist on the spot, and share the selected list with Darshan sir.'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: S, due: T, notes,
    projectId: hr ? (Number(hr.rid) || hr.rid) : null, assigneeId: nm.legacy_id ?? null, assignee_emp: nm.id, cid,
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], st: 'To do', tags: ['Hiring', 'CSE', 'Walk-in'], withEmp: sb ? [sb.id] : [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = ['Write the walk-in job post: CSE — logistics / sales background only', 'Fix walk-in interview days, time and office address', 'Post on job portals, WhatsApp groups and social media', 'Screen calls: invite only logistics or sales background candidates', 'Run the walk-in interviews and shortlist on the spot', 'Share the selected candidates list with Darshan sir', 'Send offer letters and fix joining dates']
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k], done: 0, pos: k, due: T, assignee_emp: nm.id, createdAt: nowIso() })
  return true
}

// 28 Dec (Darshan): Swapnil — offline marketing print template for JDAC sellers (printing from Jalgaon)
export async function swapnilPrint28Dec(env, legacyPut, nowIso) {
  const DB = env.DB, cid = 'd28-swapnil-seller-print-template'
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()) return true
  const sw = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Swapnil%' ORDER BY id LIMIT 1").first()
  if (!sw) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const L = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const mk = L.find((x) => /^smm\b|marketing/i.test(String(x.d.name || '').trim()))
  const S = '2026-12-28', T = '2026-12-30'
  const title = 'Offline marketing template for JDAC sellers — to be printed in Jalgaon'
  const notes = 'Create a print-ready offline marketing template (flyer / pamphlet) for JDAC sellers — to bring sellers on board offline.\n\n' +
    'It will be printed from Jalgaon, so make the final file print-ready: CMYK, 300 DPI, 3 mm bleed, fonts outlined, PDF + source file.\n\n' +
    'Show the draft to Darshan sir before sending it to the printer.'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: S, due: T, notes,
    projectId: mk ? (Number(mk.rid) || mk.rid) : null, assigneeId: sw.legacy_id ?? null, assignee_emp: sw.id, cid,
    jp: { co: 'log', by: 'darshan', cc: ['darshan'], st: 'To do', tags: ['Offline marketing', 'Sellers', 'Print'], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const C = ['Confirm size and paper with the Jalgaon printer (A5 / A4 flyer)', 'Write the seller message: why ship with JDAC, rates, pay after pickup, contact / QR', 'Design the template in JDAC colours with logo and QR code', 'Show the draft to Darshan sir and make changes', 'Export print-ready PDF (CMYK, 300 DPI, 3 mm bleed) + source file', 'Send the final file to the Jalgaon printer']
  for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k], done: 0, pos: k, due: T, assignee_emp: sw.id, createdAt: nowIso() })
  return true
}

// 28 Dec (Darshan): reminder — call tomorrow 12:45–1:00 pm about social media management
export async function smmCall28Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm28-smm-call'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  await legacyPut(env, 'tasks', { title: 'Call at 12:45–1:00 pm — social media management', status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-29', due: '2026-12-29', time: '12:45',
    notes: 'Darshan sir (28 Dec): call tomorrow 12:45 to 1:00 pm about social media management.',
    assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm28-smm-call', tags: [{ n: 'Call', c: '#24408E' }],
    jp: { co: 'studios', by: 'darshan', o: 'darshan', cc: [], st: 'To do', tags: ['Call'], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  return true
}

// 28 Dec (Darshan): ACPL meeting with Sunaina at 11 am — negotiate rates and onboard at once
export async function acpl28Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm28-acpl'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const id = await legacyPut(env, 'tasks', { title: 'ACPL meeting 11 am with Sunaina — negotiate rates and onboard', status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-29', due: '2026-12-29', time: '11:00',
    notes: 'Darshan sir (28 Dec): mail already sent to Sunaina (ACPL). Meeting at 11 am — call her, negotiate the rates and onboard ACPL straight away.',
    assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm28-acpl', tags: [{ n: 'Carrier', c: '#24408E' }],
    jp: { co: 'log', by: 'darshan', o: 'darshan', cc: [], st: 'To do', tags: ['Carrier'], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const steps = ['11 am: call Sunaina (mail already sent)', 'Negotiate the rates — get the final rate card in writing', 'Onboard ACPL right away (agreement, account / API, rates loaded)']
  for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: steps[k], done: 0, pos: k, due: '2026-12-29', assignee_emp: da.id, createdAt: nowIso() })
  return true
}

// 29 Dec (Darshan): priority — an AI "CRM manager" for each CRM with full access: stages, tags, summaries, calls + WhatsApp aligned, lead potential
export async function aiCrmManager29Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm29-ai-crm'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const id = await legacyPut(env, 'tasks', { title: 'AI with full access to each CRM: keeps stages, tags and summaries right, lines up calls + WhatsApp, shows lead potential', status: 'To do', type: 'One-time', priority: 'Urgent', start: '2026-12-29', due: '2026-12-29',
    notes: 'Darshan sir (29 Dec) — priority. Work out how the AI gets full access to every CRM and knows everything going on: which customer wants what, what each person said, where we are lacking.\n• It keeps every lead in the right stage and with the right tags, and writes the summaries.\n• It lines up the calls (AI sales agent + our CRM team) and the WhatsApp for each lead.\n• WhatsApp: inside the 24-hour window it uses quick messages; outside the window it uses an approved template.\n• The CRM team keeps working in the same CRM at the same time; the AI sees all of it.\n• Goal: know the real potential of the leads we are getting.\nToday: start the WhatsApp API onboarding, and start on how the AI can do this.',
    assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'm29-ai-crm', tags: [{ n: 'AI', c: '#7C3AED' }, { n: 'Priority', c: '#D92D20' }],
    jp: { co: 'log', by: 'darshan', o: 'darshan', cc: [], st: 'To do', tags: ['AI', 'Priority'], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const steps = [
    'Today: start the WhatsApp Business API onboarding',
    'Decide what the AI can read and change in each CRM (leads, stages, tags, notes, calls, WhatsApp, email)',
    'AI keeps lead stages and tags correct and writes a summary after every call / chat',
    'AI lines up calls (AI sales agent + CRM team) and WhatsApp per lead — quick messages inside 24 h, templates outside',
    'Daily AI report per CRM: lead potential (hot / warm / cold), what customers want, where the team is lacking',
    'Test on one CRM with the team, then roll out to every CRM',
  ]
  for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: steps[k], done: 0, pos: k, due: k === 0 ? '2026-12-29' : null, assignee_emp: da.id, createdAt: nowIso() })
  return true
}

// 29 Dec (Darshan): three tasks for Meetal in the Directors Team, all due today
export async function meetal29Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm29-meetal-shirt'").first()) return true
  const me = await DB.prepare("SELECT id, legacy_id FROM employees WHERE phone = '9137032085' OR lower(name) LIKE 'meetal%' OR lower(name) LIKE 'mital%' ORDER BY active DESC LIMIT 1").first()
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  const { results: pr } = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'projects'").all()
  const pj = pr.map((r) => JSON.parse(r.data)).find(isDirPj)
  if (!me || !da || !pj) return false
  const T = [
    ['m29-meetal-shirt', 'Get the brown shirt bought for Darshan, in 2 different options', 'Darshan sir (29 Dec): make sure the brown shirt is bought for him, with 2 different options/variants as well.'],
    ['m29-meetal-vu-tv', 'Call Vu customer care (or arrange someone) for the TV repair', 'Darshan sir (29 Dec): call Vu TV customer care, or arrange the repair through any other call, and get the TV repair done. Must be done today.'],
    ['m29-meetal-rian', 'Call the brand manager for Rian: portfolio updates and how we proceed', 'Darshan sir (29 Dec): call the brand manager for Rian, ask for the updates on the portfolio and how we can proceed with it.'],
  ]
  for (const [cid, title, notes] of T) {
    if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()) continue
    await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: '2026-12-29', due: '2026-12-29', notes,
      projectId: pj.id, assigneeId: me.legacy_id ?? null, assignee_emp: me.id, cid,
      jp: { by: 'darshan', cc: [], st: 'To do', tags: [], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni', createdBy_emp: da.id })
  }
  return true
}

// 29 Dec (Darshan): attach the explainer presentation to the AI-CRM task
export async function aiCrmDeck29Dec(env, legacyPut, nowIso) {
  const r = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm29-ai-crm'").first()
  if (!r) return false
  const url = 'https://claude.ai/artifact/HeKY9YRWnBxyxm5F1tV5Qi'
  const d = JSON.parse(r.data); if (String(d.notes || '').includes(url)) return true
  d.notes = `📽 Presentation — read this first: ${url}\n(14 slides: who Darshan is today, what the AI needs access to, the 10-second lead flow, one timeline, WhatsApp 24-hour rule, clean stages/tags, AI dashboard, giving the AI orders in the CRM, the redesigned Performance Marketing tab, who does what, what is live.)\n\n` + String(d.notes || '')
  const jp = d.jp || {}, log = Array.isArray(jp.log) ? jp.log : [], now = new Date(), ist = new Date(now.getTime() + 5.5 * 3600e3).toISOString()
  log.push({ id: 'lb' + now.getTime(), ts: now.getTime(), d: ist.slice(0, 10), at: ist.slice(11, 16), by: 'darshan', k: 'ev', e: 'note', t: 'Presentation attached: ' + url })
  d.jp = { ...jp, log }; d.updatedAt = nowIso()
  await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
  return true
}

// 29 Dec (Darshan, voice): AI-CRM task — add the team (Nameera, Nayan, Krisam, Om Parvate) and the new parts of the plan
export async function aiCrmTeam29Dec(env, legacyPut, nowIso) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm29-ai-crm'").first()
  if (!r) return false
  const d = JSON.parse(r.data); if (d.jp && d.jp.teamAdded29) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id, name FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const na = await emp('Nameera%') || await emp('Namira%'), ny = await emp('Nayan%'), kr = await emp('Krisam%') || await emp('Krisham%'), om = await emp('Om Parvate%') || await emp('Om P%')
  const add = [na, ny, kr, om].filter(Boolean)
  const jp = d.jp || {}, w = new Set((jp.withEmp || []).map(Number)); add.forEach((e) => w.add(e.id))
  const log = Array.isArray(jp.log) ? jp.log : [], now = new Date(), ist = new Date(now.getTime() + 5.5 * 3600e3).toISOString()
  log.push({ id: 'lb' + now.getTime(), ts: now.getTime(), d: ist.slice(0, 10), at: ist.slice(11, 16), by: 'darshan', k: 'ev', e: 'with', t: 'Added to the task: ' + add.map((e) => e.name.split(' ')[0]).join(', ') })
  d.jp = { ...jp, withEmp: [...w], log, teamAdded29: true }
  d.notes = String(d.notes || '').replace('(14 slides:', '(17 slides:') + `\n\nAdded 29 Dec (Darshan, voice):\n• One AI on calls + WhatsApp, connected to the jdac.in company CRM — gives status / tracking from the customer ID, hands anything else to a person.\n• Hand-over alert: when the AI transfers, the CSE is notified and the lead opens with the AI's summary.\n• Business knowledge per company (⚙ CRM → 📚 Business knowledge): upload terms, agreements, rate cards, policies, images; the AI reads them and sends "can send" files to customers. LIVE now.\n• CRM sub-panels like Orders → FMCG: JDAC Logistics with Sellers / Vendors / Franchisee as sub-teams on ONE number and ONE AI; the AI routes each call to the right sub-team; each sub-team sees only its own leads; All-companies view for Darshan.\n• Lead stages move automatically (AI) and by hand; every move is in the lead's history with who and when.`
  d.updatedAt = nowIso()
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
  const da = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') LIMIT 1").first()
  const steps = [
    ['One AI on calls + WhatsApp, connected to the jdac.in CRM (status + tracking by customer ID)', ny],
    ['Hand-over alert: CSE notified, lead opens with the AI summary', kr || ny],
    ['Business knowledge: upload each company\'s terms, agreements, rate cards, policies, brochures (section is live)', na],
    ['CRM sub-panels on one number: JDAC Logistics → Sellers · Vendors · Franchisee; AI routes calls to the right sub-team', ny],
    ['AI moves lead stages + tags automatically; every move in the history (who, when)', kr || ny],
    ['Redesigned Performance Marketing tab + suggestions inbox from the CRM AI', om],
    ['Team walk-through of the presentation, then daily review', na],
  ]
  const { results: C } = await DB.prepare("SELECT COUNT(*) AS n FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(r.legacy_id)).all()
  let pos = (C[0] && C[0].n) || 6
  for (const [t, e] of steps) await legacyPut(env, 'task_checklist', { taskId: r.legacy_id, title: t, done: 0, pos: pos++, due: null, assignee_emp: (e || da || {}).id ?? null, createdAt: nowIso() })
  for (const e of add) await pushNewTask(env, { title: d.title, due: d.due, assignee_emp: e.id, id: 'm29-ai-crm' }, 'Darshan sir')
  return true
}

// 1 Jan 2027 (Darshan): task for 2 Jan — start the emailer to the Google Extractor emails; build a Mail tab in the CRM where replies become leads
export async function mailCrm1Jan(env, legacyPut, nowIso) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'j01-mail-crm'").first()) return true
  const da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
  if (!da) return false
  const id = await legacyPut(env, 'tasks', { title: 'Start the emailer to the Google Extractor emails + build a Mail tab in the CRM (replies become leads)', status: 'To do', type: 'One-time', priority: 'High', start: '2027-01-02', due: '2027-01-02',
    notes: 'Darshan sir (1 Jan): start sending mails to the emails we have from Google Extractor.\n• Build the mailing inside the CRM itself: a new Mail tab / Mail view, next to WhatsApp and calling.\n• Extract a list (e.g. local transporters for Logistics, companies for HR Consultancy) and send one mail to everyone on it.\n• Whoever replies to the mail becomes a lead automatically in that CRM, with the mail thread in the lead\'s timeline.\n• Each CRM (Logistics, HR Consultancy, …) sends to its own lists.',
    assigneeId: da.legacy_id ?? null, assignee_emp: da.id, cid: 'j01-mail-crm', tags: [{ n: 'Email', c: '#2D5BD3' }, { n: 'CRM', c: '#7C3AED' }],
    jp: { co: 'log', by: 'darshan', o: 'darshan', cc: [], st: 'To do', tags: ['Email', 'CRM'], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const steps = [
    'Collect the Google Extractor email lists (local transporters, HR Consultancy companies) and import them per CRM',
    'Set up the sending email ID and domain (SPF / DKIM) so mails land in the inbox, not spam',
    'Build the Mail tab in the CRM: pick a list, write or AI-draft the mail, send to all, see sent / opened / replied',
    'Replies come back into the CRM: each reply creates a lead (or joins the existing one) with the mail in its timeline',
    'Send the first campaign and check the replies coming in as leads',
  ]
  for (let k = 0; k < steps.length; k++) await legacyPut(env, 'task_checklist', { taskId: id, title: steps[k], done: 0, pos: k, due: '2027-01-02', assignee_emp: da.id, createdAt: nowIso() })
  return true
}

// 2 Jan 2027 (Darshan, voice call): (1) Swapnil — Retailer Bazaar videos for the new CSE, today;
// (2) Om + Swapnil + Himanshu — Bahiram Meal Express landing page + campaign on party orders
export async function call2Jan(env, legacyPut, nowIso) {
  const DB = env.DB
  const has = (cid) => DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const om = (await emp('Om Parvate%')) || (await emp('Om P%')), sw = await emp('Swapnil%'), hi = await emp('Himanshu%')
  if (!om || !sw || !hi) return false
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const L = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
  const mk = L.find((x) => /^(marketing|smm)/i.test(String(x.d.name || '').trim()))
  const pid = mk ? (Number(mk.rid) || mk.rid) : null
  const subs = async (tid, C) => { for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: C[k][2], createdAt: nowIso() }) }
  const T = '2027-01-02'

  if (!(await has('j02-rb-cse-videos'))) {
    const title = 'Retailer Bazaar videos for the new CSE — make them today'
    const notes = 'Darshan sir (2 Jan): a new CSE is joining for Retailer Bazaar and starts work on Monday 4 Jan. Make the Retailer Bazaar videos today, so they are ready before she starts.\n\n' +
      'The videos are for the new CSE to work with: what Retailer Bazaar is, the products and offers for retailers, and how a retailer places an order.\n\n' +
      'Put the finished videos in Drive and share the links in this task today.'
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Urgent', start: T, due: T, notes,
      projectId: pid, assigneeId: sw.legacy_id ?? null, assignee_emp: sw.id, cid: 'j02-rb-cse-videos', tags: [{ n: 'Retailer Bazaar', c: '#B54708' }],
      jp: { co: 'gb', by: 'darshan', o: 'swapnil', cc: ['darshan'], st: 'To do', tags: ['Retailer Bazaar', 'CSE', 'Video'], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    await subs(tid, [
      ['List the videos needed and write the scripts', T, sw.id],
      ['Shoot the videos', T, sw.id],
      ['Edit and check the final videos', T, sw.id],
      ['Upload to Drive and share the links in this task', T, sw.id],
    ])
    await pushNewTask(env, { title, due: T, assignee_emp: sw.id, id: 'j02-rb-cse-videos' }, 'Darshan sir')
  }

  if (!(await has('j02-bahiram-meal-express'))) {
    const D = '2027-01-05'
    const title = 'Bahiram Meal Express — landing page + campaign on party orders'
    const notes = 'Darshan sir (2 Jan): create a Meal Express landing page for Bahiram and run a campaign on it. The campaign is on party orders.\n\n' +
      'Who does what: Om owns the campaign and the result, Swapnil makes the creatives and videos, Himanshu builds the landing page.'
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: T, due: D, notes,
      projectId: pid, assigneeId: om.legacy_id ?? null, assignee_emp: om.id, cid: 'j02-bahiram-meal-express', tags: [{ n: 'Bahiram', c: '#B54708' }],
      jp: { co: 'studios', by: 'darshan', o: 'omparvate', cc: ['darshan'], st: 'To do', tags: ['Bahiram', 'Meal Express', 'Party orders', 'Landing page', 'Meta ads'], with: ['swapnil', 'himanshu'], withEmp: [sw.id, hi.id] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    await subs(tid, [
      ['Plan the party-orders offer, audience and campaign structure', '2027-01-04', om.id],
      ['Build the Meal Express landing page for party orders', '2027-01-04', hi.id],
      ['Creatives and videos for the party-orders campaign', '2027-01-04', sw.id],
      ['Campaign live with the landing page', D, om.id],
    ])
    for (const e of [om, sw, hi]) await pushNewTask(env, { title, due: D, assignee_emp: e.id, id: 'j02-bahiram-meal-express' }, 'Darshan sir')
  }

  // (3) Nameera — remind Darshan next week about the pending company SIM card (Airtel postpaid, billing running)
  const na = (await emp('Nameera%')) || (await emp('Namira%'))
  if (na && !(await has('j02-sim-card'))) {
    const D = '2027-01-04'
    const hr = L.find((x) => /^hr\b|human resource/i.test(String(x.d.name || '').trim())) || L.find((x) => /^admin$/i.test(String(x.d.name || '').trim()))
    const title = 'Pending SIM card (Airtel postpaid) — ask Darshan sir who gets it'
    const notes = 'Darshan sir (2 Jan): one company SIM card is lying with us unused — the one Om Adsul had. It is Airtel postpaid, so the bill keeps running.\n\n' +
      'Next week, ask Darshan sir who to give it to. It will probably go to one of the new CSEs who are joining, not decided yet. Then hand it over and note who has it.'
    const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'Medium', start: D, due: D, notes,
      projectId: hr ? (Number(hr.rid) || hr.rid) : null, assigneeId: na.legacy_id ?? null, assignee_emp: na.id, cid: 'j02-sim-card', tags: [{ n: 'SIM card', c: '#24408E' }],
      jp: { co: 'none', by: 'darshan', o: 'nameera', cc: ['darshan'], st: 'To do', tags: ['SIM card', 'Assets'], withEmp: [] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
    await subs(tid, [
      ['Ask Darshan sir who gets the SIM card', D, na.id],
      ['Hand it over and note who has it', D, na.id],
    ])
    await pushNewTask(env, { title, due: D, assignee_emp: na.id, id: 'j02-sim-card' }, 'Darshan sir')
  }
  return true
}
