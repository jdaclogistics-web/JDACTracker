// 16 Dec 2026 (Darshan): repeating tasks, done properly.
// A repeating task is ONE task at a time. Its rule lives in jp.rep = { on, f, s, d, w, gap, sid }:
//   f: 'daily' | 'weekly' | 'monthly'
//   monthly: s = start day (1–31 or 'last'), d = due day (1–31 or 'last'; if d < s the due falls next month)
//   weekly:  w = weekday the task starts (0 = Sun … 6 = Sat), gap = days from start to due (0–6)
//   daily:   every working day (Sunday skipped)
// When the current one is marked Done, the NEXT one is created automatically on its start date (not before) —
// same title, notes, people, team, company, subtasks (unticked). Turning repeat off on the open task (on:false)
// stops the series for good: nothing more is created. Runs from the server's scheduled job, never twice.

const pad = (n) => String(n).padStart(2, '0')
const iso = (dt) => `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`
const lastDay = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate() // m: 0-based
const dayIn = (y, m, d) => (d === 'last' ? lastDay(y, m) : Math.min(Number(d) || 1, lastDay(y, m)))
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d) }

// the cycle (start, due) that comes after the cycle whose due date is `prevDue`
export function nextCycle(rule, prevDue) {
  const p = new Date((prevDue || '2000-01-01') + 'T00:00:00Z')
  if (rule.f === 'daily') { let n = addDays(iso(p), 1); if (new Date(n + 'T00:00:00Z').getUTCDay() === 0) n = addDays(n, 1); return { start: n, due: n } }
  if (rule.f === 'weekly') {
    const w = Number(rule.w) || 1, gap = Math.max(0, Math.min(6, Number(rule.gap) || 0))
    let s = addDays(iso(p), 1); while (new Date(s + 'T00:00:00Z').getUTCDay() !== w) s = addDays(s, 1)
    return { start: s, due: addDays(s, gap) }
  }
  // monthly: the start day of the month after the previous due's cycle month
  const sDay = rule.s ?? rule.d ?? 1, dDay = rule.d ?? rule.s ?? 1
  // find the month whose cycle due is after prevDue
  for (let k = 0; k < 3; k++) {
    const y = p.getUTCFullYear(), m = p.getUTCMonth() + k
    const sy = y + Math.floor(m / 12), sm = ((m % 12) + 12) % 12
    const start = iso(new Date(Date.UTC(sy, sm, dayIn(sy, sm, sDay))))
    const sNum = sDay === 'last' ? 99 : Number(sDay), dNum = dDay === 'last' ? 99 : Number(dDay)
    let dy = sy, dm = sm; if (dNum < sNum) { dm += 1; if (dm > 11) { dm = 0; dy += 1 } }
    const due = iso(new Date(Date.UTC(dy, dm, dayIn(dy, dm, dDay))))
    if (due > iso(p) && start > iso(p).slice(0, 7) + '-00' && !(start <= iso(p) && due <= iso(p))) { if (due > iso(p) && start !== iso(p)) return { start, due } }
  }
  return { start: addDays(iso(p), 28), due: addDays(iso(p), 30) }
}

// the first cycle that is not over yet, counting from `today`
export function currentCycle(rule, today) {
  const c = nextCycle(rule, addDays(today, -1) < today ? addDays(today, -40) : today)
  let x = c; for (let i = 0; i < 60 && x.due < today; i++) x = nextCycle(rule, x.due)
  return x
}

export function repLabel(r) {
  if (!r || !r.f) return ''
  const D = (d) => (d === 'last' ? 'last day' : d + (['th', 'st', 'nd', 'rd'][((d % 100) - 20) % 10] || ['th', 'st', 'nd', 'rd'][d % 100] || 'th'))
  if (r.f === 'daily') return 'Every working day'
  if (r.f === 'weekly') return 'Every ' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][Number(r.w) || 1] + (Number(r.gap) ? ` (due +${r.gap} days)` : '')
  return 'Every month' + (String(r.s) === String(r.d) ? ` on the ${D(r.s)}` : `, ${D(r.s)} → ${D(r.d)}`)
}

const DONE = /^(done|completed?|closed)$/i
export async function repeatSweep(env, legacyPut, nowIso, today, pushNewTask, force) {
  const DB = env.DB
  if (!force) {
    const last = await DB.prepare("SELECT value FROM app_settings WHERE key = 'rep_sweep_at'").first()
    if (last && Date.now() - Date.parse(last.value) < 55 * 60000) return 'skip'
  }
  await DB.prepare("INSERT OR REPLACE INTO app_settings (key, value) VALUES ('rep_sweep_at', ?)").bind(nowIso()).run()
  const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.jp.rep.sid') IS NOT NULL").all()
  const bySid = new Map()
  for (const r of results) { const d = JSON.parse(r.data); if (d.deleted) continue; const sid = d.jp.rep.sid; (bySid.get(sid) || bySid.set(sid, []).get(sid)).push({ rid: r.legacy_id, d }) }
  let made = 0
  for (const [sid, L] of bySid) {
    if (L.some((x) => !DONE.test(String(x.d.status || '')))) continue // one open at a time
    L.sort((a, b) => String(a.d.due || '').localeCompare(String(b.d.due || '')))
    const cur = L[L.length - 1], rule = cur.d.jp.rep
    if (!rule || rule.on === false) continue // stopped
    if (rule.managed) continue // created by its own monthly job (salary / billing MIS)
    const nx = nextCycle(rule, cur.d.due || today)
    let c = nx; for (let i = 0; i < 60 && c.due < today; i++) c = nextCycle(rule, c.due) // missed cycles: jump to the current one
    if (c.start > today) continue // appears on its start date
    const cid = (sid + '-' + c.due).slice(0, 40)
    if (L.some((x) => x.d.cid === cid)) continue
    const src = cur.d, jp = { ...(src.jp || {}) }
    delete jp.log; jp.st = 'To do'
    const nd = { title: src.title, status: 'To do', type: 'Recurring', priority: src.priority || 'Normal', start: c.start, due: c.due, notes: src.notes || '',
      projectId: src.projectId ?? null, assignee_emp: src.assignee_emp ?? null, assigneeId: src.assigneeId ?? null, tags: src.tags, cid, jp, createdAt: nowIso(), createdBy_name: 'Repeat' }
    const tid = await legacyPut(env, 'tasks', nd)
    const { results: ck } = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(cur.rid)).all()
    const items = ck.map((x) => JSON.parse(x.data)).sort((a, b) => (a.pos || 0) - (b.pos || 0))
    for (let k = 0; k < items.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: items[k].title, done: 0, pos: k, due: c.due, assignee_emp: items[k].assignee_emp ?? null, createdAt: nowIso() })
    if (nd.assignee_emp && pushNewTask) { try { await pushNewTask(env, { title: nd.title, due: c.due, assignee_emp: nd.assignee_emp, id: cid }, 'Repeat') } catch (e) {} }
    made++
  }
  return 'made ' + made
}
