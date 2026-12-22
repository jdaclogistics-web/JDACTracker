// 15 Dec (Darshan approved): read-only look at live data for fixing problems, without anything readable leaving the server.
// The answer is encrypted (AES-GCM, key wrapped with RSA-OAEP) to a public key kept here; only the matching private key,
// held outside the repo, can open it. Also keeps the last server errors so "Server error" toasts can be traced.
const PUB = 'MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAm6joRDgUYaP62H25QOIWWxdmphM7358E47hyr1VIfD3DVVahJpM9DPvfpq9f5Tvjd9tXfiS4yvWdHYAuTriJU3mT2ZDtyAJbrAn3kBwyxyTO3BDMGVjPIZczgj2hPSGKOEMMuO+FEpVFFmwy2Mu52H65wsFPeL0g+pZ3nYk0r8L/bes6XhBm+vPs1yb0xblJDHsAPai+R8ka98c/0JxRbnV4bzksdiblJIgePtqSrV4sTr0L3kvY7lJG2OM0hh76SQ/U9zwoi3KUyAC4LPNbJwBXbCuRmllc+jLS2LGZ3x563uyyjtSdHHFSeQnn96VF+0VQ1ti61pq3Br+IGKVzmaWEYPkdCK1lg4IOVWbCZOwHdW9pyObLrUp9Sdmb7Wsjh0XIX/VNMLnHVCINS4snqEBIQUp9nh07fhsB10ht1uDROOZ7nrh4kjMn3RfZVyHEleKaMv0Q1DenXVTHk7ouJIjc6dTcKBulfe4KtTvF2A1h9fn++SYB+t/RoFeRCPpXAgMBAAE='
const b64 = (u8) => { let s = ''; const a = new Uint8Array(u8); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s) }
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
async function seal(obj) {
  const pk = await crypto.subtle.importKey('spki', unb64(PUB), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt'])
  const raw = crypto.getRandomValues(new Uint8Array(32)), iv = crypto.getRandomValues(new Uint8Array(12))
  const k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt'])
  const d = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify(obj)))
  return { k: b64(await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, pk, raw)), iv: b64(iv), d: b64(d) }
}
export async function logErr(env, path, e) {
  try {
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS app_conf (k TEXT PRIMARY KEY, v TEXT NOT NULL)').run()
    const r = await env.DB.prepare("SELECT v FROM app_conf WHERE k = 'errlog'").first()
    const L = r ? JSON.parse(r.v) : []
    L.unshift({ at: new Date().toISOString(), path, msg: String(e?.message || e).slice(0, 300), stack: String(e?.stack || '').slice(0, 900) })
    await env.DB.prepare("INSERT INTO app_conf (k, v) VALUES ('errlog', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify(L.slice(0, 30))).run()
  } catch { /* never break the request */ }
}
const CSE = "active = 1 AND (name LIKE 'Mohin%' OR name LIKE 'Mohsin%' OR name LIKE 'Balaji%' OR name LIKE 'Imran%' OR name LIKE 'Neetu%')"
export function registerEncRead(on) {
  on('GET', '/api/dev/encread', async (env, req, url) => {
    const what = url.searchParams.get('what') || ''
    let out = {}
    if (what === 'errs') {
      const r = await env.DB.prepare("SELECT v FROM app_conf WHERE k = 'errlog'").first().catch(() => null)
      out = { errs: r ? JSON.parse(r.v) : [] }
    } else if (what === 'cse') {
      const { results: emps } = await env.DB.prepare('SELECT id, name, username FROM employees WHERE ' + CSE).all()
      const ids = new Set(emps.map((e) => Number(e.id)))
      const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks'").all()
      const tasks = []
      for (const r of results) {
        let d; try { d = JSON.parse(r.data) } catch { continue }
        if (d.deleted || /^(done|completed|closed)$/i.test(String(d.status || ''))) continue
        const W = (d.jp && Array.isArray(d.jp.withEmp) ? d.jp.withEmp : []).map(Number)
        if (!ids.has(Number(d.assignee_emp)) && !W.some((x) => ids.has(x))) continue
        tasks.push({ rid: r.legacy_id, cid: d.cid || null, title: d.title, notes: d.notes || '', status: d.status, due: d.due || null, ae: d.assignee_emp ?? null, w: W, upd: d.updatedAt || null })
      }
      out = { emps, tasks }
    } else if (what === 'emp') {
      // one employee's login / app / attendance state (by first name), for fixing "can't log in / can't mark attendance"
      const nm = String(url.searchParams.get('n') || '').slice(0, 30)
      const { results: E } = await env.DB.prepare("SELECT id, name, username, active, role, team, designation, (phone IS NOT NULL AND phone <> '') has_phone, length(phone) phone_len, device_id IS NOT NULL dev_locked, app_login_at, token_version, status, exit_date, joining_date, shift_start FROM employees WHERE name LIKE ?").bind(nm + '%').all().catch((e) => ({ results: [{ err: e.message }] }))
      const ids = E.map((e) => e.id).filter(Boolean)
      const q = async (sql) => { try { return (await env.DB.prepare(sql).bind(...ids).all()).results } catch (e) { return [{ err: e.message }] } }
      const ph = ids.map(() => '?').join(',') || 'NULL'
      out = { emps: E,
        devices: await q(`SELECT emp_id, model, maker, os, os_ver, apk, build, push, first_seen, last_seen, substr(device_id,1,8) dev FROM app_devices WHERE emp_id IN (${ph})`),
        sessions: await q(`SELECT id, date, start_at, end_at FROM day_sessions WHERE emp_id IN (${ph}) ORDER BY rowid DESC LIMIT 5`),
        marks: await q(`SELECT date, status, reason FROM attendance_marks WHERE emp_id IN (${ph}) ORDER BY rowid DESC LIMIT 5`),
        audit: await (async () => { try { return (await env.DB.prepare(`SELECT at, actor, action, tbl, row_id FROM audit_log WHERE actor IN (${ph}) OR (tbl = 'employees' AND row_id IN (${ph})) ORDER BY rowid DESC LIMIT 20`).bind(...ids, ...ids).all()).results } catch (e) { return [{ err: e.message }] } })(),
        pings: await q(`SELECT emp_id, count(*) n, max(recorded_at) last, min(recorded_at) first FROM location_pings WHERE emp_id IN (${ph}) AND recorded_at >= date('now','-1 day') GROUP BY emp_id`),
        lastloc: await q(`SELECT emp_id, kind, recorded_at, synced_at FROM last_location WHERE emp_id IN (${ph})`) }
    } else if (what === 'tasks2') {
      const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND (json_extract(data, '$.title') LIKE 'Call Meg%' OR json_extract(data, '$.title') LIKE 'Find a budget stay for Aman%')").all()
      out = { rows: results.map((r) => ({ rid: r.legacy_id, size: r.data.length, data: r.data.slice(0, 6000) })) }
    } else return new Response(JSON.stringify({ error: 'what?' }), { status: 400, headers: { 'content-type': 'application/json' } })
    return new Response(JSON.stringify(await seal(out)), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })
  })
}
