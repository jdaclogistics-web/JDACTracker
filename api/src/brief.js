// 26 Dec (Darshan): the tracker makes sure nobody misses a task.
//  • GET  /api/tasks/brief  → my tasks for today (new from whom, due today, late) + for Darshan / Nameera a "who is doing what" team summary
//  • POST /api/tasks/move   → move a pending task to today / tomorrow, or mark it done (from the morning / evening card)
//  • GET  /api/admin/app-versions → who uses which app version, who must update (HR desk)
//  • POST /api/admin/app-remind   → push "Please update the JDAC app" to the people chosen
//  • runDigests(env) (every 5 min from the cron): 9:15 am "today's tasks" and 6:30 pm "still pending — move or close" to every person,
//    and a team summary to Darshan + Nameera in the morning.
import { pushToEmployees } from './push.js'
import { inboxLog } from './webpush.js'
import { nextCycle } from './repeat.js'

const DONE = /done|closed|complete/i
const TOP_RE = /^\W*(darshan|nameera|namira)/i
const NOT_TOP_RE = /^\W*(mital|meetal|mittal)\b/i
export const isTop = (e) => !!e && !NOT_TOP_RE.test(String(e.name || '').trim()) && (['boss', 'hr', 'developer'].includes(e.role) || TOP_RE.test(String(e.name || '').trim()) || TOP_RE.test(String(e.username || '').trim()) || /director|\bmd\b|owner|founder/i.test(String(e.designation || '')))
const ist = (ms = Date.now()) => new Date(ms + 5.5 * 3600e3)
const istDay = (ms) => ist(ms).toISOString().slice(0, 10)
const addDay = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) }
const d10 = (s) => String(s || '').slice(0, 10)
const first = (n) => String(n || '').trim().split(/\s+/)[0] || ''

async function load(env) {
  const [{ results: T }, { results: C }, { results: E }] = await Promise.all([
    env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks'").all(),
    env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'task_checklist'").all(),
    env.DB.prepare('SELECT id, name, username, role, designation, department, active FROM employees').all(),
  ])
  // 26 Dec: Directors Team is private (Darshan + Meetal) — kept out of team summaries others get
  let dirIds = new Set(), dirMem = new Set()
  try { const { results: PR } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl IN ('projects','project_members')").all()
    const L = PR.map((r) => JSON.parse(r.data)); dirIds = new Set(L.filter((x) => x.name && /^directors?(\s*team)?$/i.test(String(x.name).trim())).map((x) => String(x.id)))
    for (const m of L) if (m.projectId != null && dirIds.has(String(m.projectId)) && m.emp_id != null) dirMem.add(Number(m.emp_id)) } catch { /* */ }
  let tasks = []
  for (const r of T) { try { const d = JSON.parse(r.data); if (d.deleted || DONE.test(String(d.status || ''))) continue; tasks.push({ ...d, _rid: r.legacy_id }) } catch { /* */ } }
  // one task per cid: newest copy wins (old duplicates)
  const best = {}; for (const t of tasks) { if (!t.cid) continue; const b = best[t.cid]; if (!b || String(t.updatedAt || t.createdAt || '') > String(b.updatedAt || b.createdAt || '')) best[t.cid] = t }
  tasks = tasks.filter((t) => !t.cid || best[t.cid] === t)
  const sub = {}; for (const r of C) { try { const c = JSON.parse(r.data); if (c.assignee_emp == null || String(c.done) === '1' || c.done === true) continue; (sub[String(c.taskId)] = sub[String(c.taskId)] || []).push(c) } catch { /* */ } }
  const emps = E.filter((e) => e.active)
  return { tasks, sub, emps, byId: Object.fromEntries(E.map((e) => [e.id, e])), dirIds, dirMem }
}
// people whose alerts and phone a non-director does not see (Directors Team is private)
async function hidden(env, me) {
  const L = [], put = (r) => { try { L.push(JSON.parse(r.data)) } catch { /* */ } }
  for (const r of (await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl IN ('projects','project_members')").all()).results) put(r)
  const dir = new Set(L.filter((x) => x.name && /^directors?(\s*team)?$/i.test(String(x.name).trim())).map((x) => String(x.id)))
  const mem = new Set(L.filter((m) => m.projectId != null && dir.has(String(m.projectId)) && m.emp_id != null).map((m) => Number(m.emp_id)))
  for (const e of (await env.DB.prepare("SELECT id FROM employees WHERE role = 'boss'").all()).results) mem.add(Number(e.id))
  return mem.has(Number(me.id)) || me.role === 'boss' ? [] : [...mem]
}
const isDirE = (data, e) => !!e && (e.role === 'boss' || /^\W*darshan/i.test(String(e.name || '')) || data.dirMem.has(Number(e.id)))
// what a non-director sees in a team summary: no Directors Team tasks, and no director-only people (Meetal)
function forViewer(data, viewer) {
  if (!data.dirIds.size || isDirE(data, viewer)) return data
  return { ...data, tasks: data.tasks.filter((t) => !data.dirIds.has(String(t.projectId))), emps: data.emps.filter((e) => !(data.dirMem.has(Number(e.id)) && !/^\W*darshan/i.test(String(e.name || '')) && e.role !== 'boss')) }
}
// everyone who works on a task: owner, people added with them, and anyone with an open subtask
function people(t, sub) {
  const s = new Set(); if (t.assignee_emp != null) s.add(Number(t.assignee_emp))
  const jp = t.jp || {}; if (Array.isArray(jp.withEmp)) jp.withEmp.forEach((x) => x != null && s.add(Number(x)))
  for (const c of sub[String(t._rid)] || []) s.add(Number(c.assignee_emp))
  return s
}
// 28 Dec fix: a daily task moved to a later day stays away until that day (it used to come back as "due today" at once)
const isDaily = (t) => /daily/i.test(String(t.type || ''))
const dueOf = (t, today) => (isDaily(t) ? (d10(t.due) > today ? d10(t.due) : today) : d10(t.due))
const giver = (t) => String(t.createdBy_name || '').trim() || 'JDAC'
const item = (t, today) => { const due = dueOf(t, today); return { rid: String(t._rid), cid: t.cid || '', t: String(t.title || 'Task').slice(0, 140), due: due || null, late: !!due && due < today, days: due && due < today ? Math.round((Date.parse(today) - Date.parse(due)) / 864e5) : 0, v: d10(t.due), pri: t.priority || 'Normal', by: giver(t), at: t.createdAt || '' } }

export function briefOf(data, empId, today, sinceIso) {
  const id = Number(empId), mine = data.tasks.filter((t) => people(t, data.sub).has(id))
  const L = mine.map((t) => item(t, today)), rank = (x) => (x.pri === 'Urgent' ? 0 : x.pri === 'High' ? 1 : 2)
  const byDue = (a, b) => rank(a) - rank(b) || String(a.due || '9').localeCompare(String(b.due || '9'))
  const myF = first((data.byId[id] || {}).name).toLowerCase()
  const fresh = mine.filter((t) => String(t.createdAt || '') > sinceIso && first(giver(t)).toLowerCase() !== myF).map((t) => item(t, today))
  return {
    today: L.filter((x) => x.due === today).sort(byDue),
    late: L.filter((x) => x.late).sort((a, b) => b.days - a.days),
    later: L.filter((x) => x.due && x.due > today).sort(byDue).slice(0, 8),
    nodate: L.filter((x) => !x.due).length,
    fresh: [...new Map(fresh.map((x) => [x.rid, x])).values()].slice(0, 10),
    open: L.length,
  }
}
export function teamOf(data, today, skip = new Set()) {
  const out = []
  for (const e of data.emps) {
    if (skip.has(e.id)) continue
    const b = briefOf(data, e.id, today, new Date(Date.now() - 864e5).toISOString())
    if (!b.open) continue
    out.push({ id: e.id, name: e.name, role: e.designation || e.department || '', open: b.open, today: b.today.length, late: b.late.length, worst: b.late[0] ? b.late[0].days : 0, top: (b.late[0] || b.today[0] || b.later[0] || {}).t || '' })
  }
  return out.sort((a, b) => b.late - a.late || b.today - a.today || b.open - a.open)
}

// ── morning + evening digests (cron, every 5 minutes) ─────────────────────────────
const AM = 9 * 60 + 15, PM = 18 * 60 + 30
export async function runDigests(env, force) {
  const now = ist(), mins = now.getUTCHours() * 60 + now.getUTCMinutes(), today = now.toISOString().slice(0, 10)
  const slot = force || (mins >= PM && mins < PM + 90 ? 'pm' : mins >= AM && mins < AM + 120 ? 'am' : null)
  if (!slot) return
  const key = `digest_${slot}_${today}`
  const got = await env.DB.prepare("INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)").bind(key, new Date().toISOString()).run()
  if (!got.meta || !got.meta.changes) return // another run already sent it
  const data = await load(env), since = new Date(Date.now() - 864e5).toISOString()
  const tops = data.emps.filter(isTop), sent = { people: 0 }
  for (const e of data.emps) {
    const b = briefOf(data, e.id, today, since), n = b.today.length, l = b.late.length
    if (slot === 'am') {
      if (!n && !l && !b.fresh.length) continue
      const lines = [...b.late.slice(0, 2).map((x) => `⚠ ${x.t} (late ${x.days}d)`), ...b.today.slice(0, 3).map((x) => `• ${x.t}`)]
      const head = [n ? `${n} due today` : '', l ? `${l} late` : '', b.fresh.length ? `${b.fresh.length} new` : ''].filter(Boolean).join(' · ')
      await pushToEmployees(env, [e.id], { title: `☀️ Good morning ${first(e.name)} — ${head}`, body: lines.join('\n') || 'Open JDAC Tracker to see your tasks', data: { tab: 'tasks', view: 'brief' }, tag: 'brief-am' })
    } else {
      if (!n && !l) continue
      const lines = [...b.late.slice(0, 2).map((x) => `⚠ ${x.t} (late ${x.days}d)`), ...b.today.slice(0, 3).map((x) => `• ${x.t}`)]
      await pushToEmployees(env, [e.id], { title: `🌙 Before you close — ${n + l} task${n + l > 1 ? 's' : ''} still open`, body: lines.join('\n') + '\nMark done, or move to tomorrow.', data: { tab: 'tasks', view: 'eod' }, tag: 'brief-pm' })
    }
    sent.people++
  }
  // Darshan + Nameera: who is doing what, every morning and evening
  for (const grp of [tops.filter((e) => isDirE(data, e)), tops.filter((e) => !isDirE(data, e))]) {
  if (!grp.length) continue
  const dv = forViewer(data, grp[0]), T = teamOf(dv, today, new Set(tops.map((e) => e.id)))
  if (T.length) {
    const late = T.filter((x) => x.late), lateN = T.reduce((s, x) => s + x.late, 0), todayN = T.reduce((s, x) => s + x.today, 0)
    const body = T.slice(0, 6).map((x) => `${first(x.name)}: ${x.today} today${x.late ? ` · ${x.late} late` : ''}${x.top ? ' — ' + x.top.slice(0, 50) : ''}`).join('\n')
    await pushToEmployees(env, grp.map((e) => e.id), { title: slot === 'am' ? `📋 Team today: ${todayN} due · ${lateN} late · ${late.length} people behind` : `📋 End of day: ${lateN + todayN} team tasks still open`, body, data: { tab: 'tasks', view: 'team' }, tag: 'team-' + slot })
  }
  }
  return sent
}

export function registerBrief(on, X) {
  const { json, body, bad, HttpError, authUser, nowIso, dropCache } = X
  const latestBuild = async () => { try { const r = await fetch('https://raw.githubusercontent.com/jdaclogistics-web/JDACTracker/live/version.json?t=' + Date.now(), { cf: { cacheTtl: 60 } }); if (r.ok) return String((await r.json()).version || '') } catch { /* */ } return '' }

  on('GET', '/api/tasks/brief', async (env, req) => {
    const me = await authUser(env, req), data = await load(env), today = istDay()
    const since = new Date(Date.now() - 864e5).toISOString()
    const b = briefOf(data, me.id, today, since)
    const out = { today, name: first(me.name), me: b, top: isTop(me), handled: await handled(env, me.id, today) }
    if (out.top) { const dv = forViewer(data, me); out.team = teamOf(dv, today, new Set(dv.emps.filter(isTop).map((e) => e.id))) }
    return json(out)
  })

  // 28 Dec: the morning / evening card pops up by itself once per PERSON, not once per device
  const hk = (id, day, slot) => `brief_done_${id}_${day}_${slot}`
  const handled = async (env, id, day) => { const { results } = await env.DB.prepare('SELECT key, value FROM app_settings WHERE key IN (?, ?)').bind(hk(id, day, 'am'), hk(id, day, 'pm')).all(); const o = {}; for (const r of results) o[r.key.slice(-2)] = r.value; return o }
  on('POST', '/api/tasks/brief/done', async (env, req) => {
    const me = await authUser(env, req), b = await body(req), slot = b.slot === 'pm' ? 'pm' : 'am', day = istDay()
    await env.DB.prepare('INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)').bind(hk(me.id, day, slot), nowIso()).run()
    return json({ ok: true })
  })

  on('POST', '/api/tasks/move', async (env, req) => {
    const me = await authUser(env, req), b = await body(req)
    const rid = String(b.rid || '').slice(0, 40); if (!rid) throw bad('Which task?')
    const r = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'tasks' AND legacy_id = ?").bind(rid).first()
    if (!r) throw new HttpError(404, 'Task not found')
    const d = JSON.parse(r.data), data = { sub: {} }
    const { results: C } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(rid).all()
    data.sub[rid] = C.map((x) => JSON.parse(x.data)).filter((c) => c.assignee_emp != null)
    if (!isTop(me) && !people({ ...d, _rid: rid }, data.sub).has(Number(me.id))) throw new HttpError(403, 'This task is not yours')
    const jp = d.jp || {}, log = Array.isArray(jp.log) ? jp.log : [], now = new Date(), by = first(me.name).toLowerCase()
    const ev = { id: 'lb' + now.getTime(), ts: now.getTime(), d: istDay(), at: ist().toISOString().slice(11, 16), by, k: 'ev' }
    // 28 Dec: already done or moved on another device (web / phone) → nothing is changed twice, the newer change stays
    const same = (x) => json({ ok: true, already: true, due: d10(d.due), status: d.status, msg: x })
    if (d.deleted) return same('This task was removed')
    if (DONE.test(String(d.status || ''))) return same('Already done')
    if (!b.done && b.v != null && String(b.v) !== d10(d.due)) return same('Already moved to ' + d10(d.due))
    if (b.done && isDaily(d) && !(jp.rep && typeof jp.rep === 'object') && jp.rep !== 'daily') {
      // a daily task ticked on the card is done for today and comes back on the next working day
      const nx = nextCycle({ f: 'daily' }, istDay()).due; d.due = nx; if (d.start && d10(d.start) > nx) d.start = nx; b.next = nx
      log.push({ ...ev, e: 'due', t: `${first(me.name)} done for today · next ${nx}` })
    } else if (b.done) {
      d.status = 'Done'; d.closedAt = nowIso(); jp.st = 'Done'; log.push({ ...ev, e: 'st', t: `${first(me.name)} marked it done (end-of-day card)` })
    } else {
      const to = b.to === 'tomorrow' ? addDay(istDay(), 1) : b.to === 'today' ? istDay() : /^\d{4}-\d{2}-\d{2}$/.test(String(b.to || '')) ? String(b.to) : null
      if (!to) throw bad('Move to which day?')
      const was = d10(d.due); d.due = to; if (d.start && d10(d.start) > to) d.start = to
      log.push({ ...ev, e: 'due', t: `${first(me.name)} moved the date ${was || '—'} → ${to}${b.why ? ' · ' + String(b.why).slice(0, 120) : ''}` })
    }
    d.jp = { ...jp, log }; d.updatedAt = nowIso(); d.updatedBy_name = me.name
    await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), rid).run()
    dropCache()
    return json({ ok: true, due: d.due, status: d.status, ...(b.next ? { next: b.next } : {}) })
  })

  // who uses which version — phone (APK + live update) and web
  on('GET', '/api/admin/app-versions', async (env, req) => {
    const me = await authUser(env, req); if (!isTop(me) && !['boss', 'hr', 'developer'].includes(me.role)) throw new HttpError(403, 'Only Darshan sir / HR')
    const latest = await latestBuild()
    const { results: E } = await env.DB.prepare('SELECT id, name, emp_code, designation, department, app_login_at, team, live_track FROM employees WHERE active = 1 ORDER BY name').all()
    let D = [], K = []
    try { D = (await env.DB.prepare('SELECT * FROM app_devices ORDER BY last_seen DESC').all()).results } catch { /* */ }
    try { K = (await env.DB.prepare('SELECT emp_id, platform, updated_at FROM push_tokens').all()).results } catch { /* */ }
    let SS = {}, LL = {}
    try { for (const r of (await env.DB.prepare('SELECT emp_id, start_at, end_at FROM day_sessions WHERE date = ? ORDER BY id').bind(istDay()).all()).results) SS[r.emp_id] = r } catch { /* */ }
    try { for (const r of (await env.DB.prepare('SELECT emp_id, recorded_at, kind FROM last_location').all()).results) LL[r.emp_id] = r } catch { /* */ }
    const hide = new Set(await hidden(env, me))
    const people = E.filter((e) => !hide.has(e.id)).map((e) => {
      const ph = D.filter((x) => x.emp_id === e.id && !/^web-/.test(x.device_id)), web = D.filter((x) => x.emp_id === e.id && /^web-/.test(x.device_id))
      const p = ph[0] || null, w = web[0] || null, tk = K.filter((k) => k.emp_id === e.id)
      const apkOk = p ? /push/i.test(p.apk || '') : null
      const bundleOk = p ? (!latest || !p.build || p.build === latest || String(p.build) >= latest) : null
      const alerts = tk.length > 0
      let need = []
      if (!p) need.push('Install the phone app')
      else { if (!apkOk) need.push('Install the new APK'); else if (!bundleOk) need.push('Open the app once on Wi-Fi to take the update') ; if (!alerts) need.push('Turn on notifications') ; if (p.loc === 'off') need.push('Turn on location') }
      const stale = p && Date.now() - Date.parse(p.last_seen) > 3 * 864e5
      if (stale) need.push(`App not opened for ${Math.round((Date.now() - Date.parse(p.last_seen)) / 864e5)} days`)
      const ss = SS[e.id], ll = LL[e.id], tr = e.team === 'Warehouse' || !!e.live_track
      const trace = { on: tr, day: ss ? (ss.end_at ? 'closed' : 'open') : 'none', at: ll ? ll.recorded_at : null, start: ss ? ss.start_at : null }
      return { id: e.id, name: e.name, code: e.emp_code, role: e.designation || e.department || '', trace, receipts: !!(p && /push2/i.test(p.apk || '')),
        phone: p && { model: [p.maker, p.model].filter(Boolean).join(' '), os: p.os_ver ? 'Android ' + p.os_ver : p.os, apk: p.apk, build: p.build, loc: p.loc, last: p.last_seen },
        web: w && { build: w.build, last: w.last_seen, model: w.model },
        alerts, phones: ph.length, ok: !need.length, need }
    })
    return json({ latest, people, at: nowIso() })
  })
  // HR desk → Sent alerts: ✓ sent · ✓✓ received · ✓✓ opened, with times
  const gate = (me) => { if (!isTop(me) && !['boss', 'hr', 'developer'].includes(me.role)) throw new HttpError(403, 'Only Darshan sir / HR') }
  on('GET', '/api/admin/alerts-log', async (env, req) => {
    const me = await authUser(env, req); gate(me); const q = new URL(req.url).searchParams
    return json(await inboxLog(env, { emp: q.get('emp'), before: q.get('before'), kind: q.get('kind'), limit: Math.min(50, Number(q.get('n')) || 50), hide: await hidden(env, me) }))
  })
  // a short message from Darshan sir / HR straight to people's phones
  on('POST', '/api/admin/notify', async (env, req) => {
    const me = await authUser(env, req); gate(me)
    const b = await body(req), text = String(b.text || '').trim().slice(0, 500), hide = await hidden(env, me)
    let ids = [...new Set((Array.isArray(b.ids) ? b.ids : []).map(Number).filter(Boolean))].slice(0, 100).filter((x) => !hide.includes(x))
    if (!text) throw bad('Write the message first')
    const { results: ok } = await env.DB.prepare('SELECT id FROM employees WHERE active = 1').all(), act = new Set(ok.map((x) => x.id)); ids = ids.filter((x) => act.has(x))
    if (!ids.length) throw bad('Nobody chosen')
    const n = await pushToEmployees(env, ids, { title: `💬 Message from ${first(me.name)}`, body: text, data: { tab: 'home', view: 'note' }, tag: 'note-' + Date.now(), by: me.id })
    return json({ ok: true, people: ids.length, phones: n })
  })
  on('POST', '/api/admin/app-remind', async (env, req) => {
    const me = await authUser(env, req); if (!isTop(me) && !['boss', 'hr', 'developer'].includes(me.role)) throw new HttpError(403, 'Only Darshan sir / HR')
    const b = await body(req), ids = (Array.isArray(b.ids) ? b.ids : []).map(Number).filter(Boolean).slice(0, 100)
    if (!ids.length) throw bad('Nobody chosen')
    const n = await pushToEmployees(env, ids, { title: '⬆️ Please update the JDAC Tracker app', body: `${first(me.name)} asks you to update: open the app, tap "Install update" if it shows, keep notifications ON. Every task now comes on your phone.`, data: { tab: 'home', view: 'update' }, tag: 'app-update', by: me.id })
    return json({ ok: true, people: ids.length, phones: n })
  })
}
