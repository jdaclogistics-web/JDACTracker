// 15 Dec (Darshan): Shubham's "Pune returns" task stays in step with the PUNE GOODS RETURN Google Sheet.
// Every 30 minutes the server reads the sheet (shared "anyone with the link can view"), takes the rows whose STATUS is
// blank (= pickup still pending) and rebuilds the task's open subtasks — one per customer, items + the date Jupiter
// asked for the pickup. Ticked subtasks are kept. The title shows the live count. EXTEND rows go in one check subtask.
const SHEET = '1A8IDpQnBiHX_R88FjK3ptCXftt2wNVU72Nwt_rc47as'
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET}/export?format=csv&gid=0`

export function parseCsv(t) {
  const rows = []; let row = [], f = '', q = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c; continue }
    if (c === '"') q = true
    else if (c === ',') { row.push(f); f = '' }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = '' }
    else if (c !== '\r') f += c
  }
  if (f || row.length) { row.push(f); rows.push(row) }
  return rows
}

const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim()
function toDate(s) { // 7/6/26, 16-11-26, 14-Aug-26 → Date (or null)
  const m = clean(s).match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})$/); if (!m) return null
  const y = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]); return new Date(Date.UTC(y, Number(m[2]) - 1, Number(m[1])))
}

export function pendingFromSheet(rows, todayIso) {
  const today = new Date(todayIso + 'T00:00:00Z'), byParty = new Map(), ext = new Map()
  for (const r of rows.slice(1)) {
    const item = clean(r[2]), due = clean(r[3]), party = clean(r[4]), addr = clean(r[5]), st = clean(r[7])
    if (!party || !item) continue
    if (/^ext/i.test(st)) { ext.set(party, true); continue }
    if (st) continue // a date or anything else = done
    const short = item.replace(/\s*(FA-|Batch|\().*$/i, '').slice(0, 40) || item.slice(0, 40)
    const d = toDate(due), late = d ? Math.floor((today - d) / 86400000) : 0
    const p = byParty.get(party) || { party, addr: addr.split(',').slice(-2).join(',').slice(0, 40), items: [], worst: -1e9 }
    p.items.push(`${short.split(' ').slice(0, 4).join(' ')} (due ${due})`); p.worst = Math.max(p.worst, late); byParty.set(party, p)
  }
  const list = [...byParty.values()].sort((a, b) => b.worst - a.worst)
  return { list, items: list.reduce((n, p) => n + p.items.length, 0), ext: [...ext.keys()].filter((k) => !byParty.has(k)) }
}

export async function syncReturnsSheet(env, legacyPut, nowIso, todayIso, force) {
  const DB = env.DB
  const last = await DB.prepare("SELECT value FROM app_settings WHERE key = 'sheet_returns_at'").first()
  if (!force && last && Date.now() - Date.parse(last.value) < 30 * 60000) return 'skip'
  await DB.prepare("INSERT OR REPLACE INTO app_settings (key, value) VALUES ('sheet_returns_at', ?)").bind(nowIso()).run()
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'sh15-returns' LIMIT 1").first()
  if (!r) return 'no task'
  const d = JSON.parse(r.data); if (d.deleted) return 'deleted'
  const res = await fetch(CSV_URL, { redirect: 'follow' }); if (!res.ok) return 'sheet ' + res.status
  const txt = await res.text(); if (!/PARTY NAME/i.test(txt.slice(0, 400))) return 'not the sheet (is it still shared?)'
  const { list, items, ext } = pendingFromSheet(parseCsv(txt), todayIso)
  const sh = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Shubham%' ORDER BY id LIMIT 1").first()
  const tk = String(r.legacy_id), due = d.due || '2026-12-19'
  // short subtasks (15 Dec, Darshan): contact number · items · pickup due — no long names/addresses/batch numbers
  const num = (p) => (p.match(/\d[\d\s]{8,}\d/g) || []).map((x) => x.replace(/\s/g, '')).join(' / ') || p
  const want = list.map((p) => `${p.worst > 30 ? '⚠ AT RISK · ' : ''}${num(p.party)} · ${p.items.join(' + ')}`)
  if (ext.length) want.push('Extended rentals — confirm paid, else pick up: ' + ext.map(num).join(', '))
  want.push('All returned → items checked into the warehouse, sheet + tracker updated, report to Darshan sir')
  const { results: C } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(tk).all()
  const cur = C.map((x) => ({ rid: x.legacy_id, d: JSON.parse(x.data) }))
  const open = cur.filter((x) => !x.d.done), same = open.map((x) => x.d.title).join('\n') === want.join('\n')
  if (!same) {
    for (const x of open) await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(String(x.rid)).run()
    const base = cur.filter((x) => x.d.done).length
    for (let k = 0; k < want.length; k++) await legacyPut(env, 'task_checklist', { taskId: Number(tk) || tk, title: want[k], done: 0, pos: base + k, due, assignee_emp: sh ? sh.id : null, createdAt: nowIso() })
  }
  const title = `Pune returns pending: ${items} item${items === 1 ? '' : 's'} (${list.length} customers) — clear by Saturday 19 Dec`
  const line = `\n\nLIVE FROM THE SHEET (updated every 30 min, last ${todayIso} ${new Date().toISOString().slice(11, 16)} UTC): ${items} items with ${list.length} customers still to pick up.`
  const notes = String(d.notes || '').replace(/\n\nLIVE FROM THE SHEET[^\n]*/, '') .replace(/\n\nWho: Shubham\s*$/, '') + line + '\n\nWho: Shubham'
  if (d.title !== title || d.notes !== notes || !same) {
    await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, title, notes, updatedAt: nowIso() }), tk).run()
  }
  return `ok ${items}/${list.length}`
}
