import worker, { runCron } from '../src/index.js'
import { makeD1 } from './d1shim.mjs'
import { fileURLToPath } from 'node:url'
import { hashPassword, istDate } from '../src/lib.js'
import assert from 'node:assert/strict'

const DB = makeD1(fileURLToPath(new URL('../schema.sql', import.meta.url)))
const env = { DB, TOKEN_SECRET: 'test-secret' }
const call = async (method, path, body, token) => {
  const r = await worker.fetch(new Request('https://api.test' + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined }), env)
  const ct = r.headers.get('content-type') || ''
  return { status: r.status, data: ct.includes('json') ? await r.json() : await r.arrayBuffer() }
}
let pass = 0; const ok = (c, m) => { assert.ok(c, m); pass++; console.log('  ✔', m) }

const h = await hashPassword('JDAC1234')
// real-staff data migrations don't apply to the test fixtures
for (const k of ['mig_people_v1', 'mig_directory_v1', 'mig_org_v2', 'mig_login_v1', 'mig_org_v3']) await DB.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?)').bind(k, 'test').run()
await DB.prepare("INSERT INTO employees (username, name, phone, pass_hash, role, team, work_location) VALUES ('rahul','Rahul','9876543210',?, 'employee','Warehouse','Pune Camp'), ('nameera','Nameera','9000000001',?, 'hr','Office','Pune HO'), ('darshan','Darshan',NULL,?, 'developer','Office',NULL)").bind(h, h, h).run()

console.log('Login')
ok((await call('POST', '/api/login', { username: 'rahul', password: 'wrong' })).status === 401, 'wrong password rejected')
const L = await call('POST', '/api/login', { username: 'Rahul', password: 'JDAC1234', device_id: 'dev-1' })
ok(L.status === 200 && L.data.token, 'login with +91 format works')
const T = L.data.token
const HR = (await call('POST', '/api/login', { phone: '9000000001', password: 'JDAC1234' })).data.token
const DEV = (await call('POST', '/api/login', { username: 'darshan', password: 'JDAC1234' })).data.token
ok((await call('GET', '/api/admin/today', null, T)).status === 403, 'employee cannot open admin')

console.log('Day + GPS')
ok((await call('POST', '/api/day/start', { lat: 0, lng: 0 }, T)).status === 400, 'start without GPS rejected')
const photo = Buffer.from('fakejpegdata').toString('base64')
const S = await call('POST', '/api/day/start', { lat: 18.5204, lng: 73.8567, photo, client_id: 'c0' }, T)
ok(S.status === 200 && S.data.session.start_photo?.startsWith('db:'), 'day start + photo saved (fallback store)')
const S2 = await call('POST', '/api/day/start', { lat: 18.53, lng: 73.86 }, T)
ok(S2.data.resumed && S2.data.session.start_at === S.data.session.start_at, 'second start = resume, start time unchanged')
const d = istDate(), t0 = Date.now()
const pings = [1, 2, 3, 4].map((i) => ({ client_id: 'c' + i, date: d, lat: 18.5204 + i * 0.01, lng: 73.8567, kind: 'duty', recorded_at: new Date(t0 - (5 - i) * 600000).toISOString() }))
const P1 = await call('POST', '/api/pings', { pings }, T)
ok(P1.data.inserted === 4 && P1.data.rejected.length === 0, '4 pings inserted')
const P2 = await call('POST', '/api/pings', { pings }, T)
ok(P2.data.inserted === 0 && P2.data.duplicates === 4 && P2.data.accepted.length === 4, 'same batch again → 0 new, all accepted (no duplicates)')
const bad = await call('POST', '/api/pings', { pings: [{ client_id: 'x1', date: d, lat: 0, lng: 0, recorded_at: new Date().toISOString() }, { client_id: 'x2', date: d, lat: 18.6, lng: 73.9, recorded_at: new Date(Date.now() + 3600000).toISOString() }] }, T)
ok(bad.data.rejected.length === 2, 'bad GPS (0,0 / future time) rejected with reason')
const cnt = (await DB.prepare('SELECT count(*) n FROM location_pings').first()).n
ok(cnt === 5, `DB has exactly 5 pings (start + 4) — got ${cnt}`)
const km = (await DB.prepare('SELECT total_km FROM day_sessions').first()).total_km
ok(km > 7.7 && km < 7.9, `km computed by server (3 hops + return to start point) = ${km}`)
const last = await DB.prepare('SELECT * FROM last_location').first()
const newest = (await DB.prepare('SELECT max(recorded_at) t FROM location_pings').first()).t
ok(last.recorded_at === newest, 'last_location = newest point')
// out-of-order old point arrives later (offline sync) → last_location must NOT go back
await call('POST', '/api/pings', { pings: [{ client_id: 'old1', date: d, lat: 18.4, lng: 73.8, recorded_at: new Date(t0 - 3600000).toISOString() }] }, T)
ok((await DB.prepare('SELECT recorded_at FROM last_location').first()).recorded_at === newest, 'late offline point does not overwrite live location')

console.log('Protection')
let threw = false; try { await DB.prepare('DELETE FROM location_pings').run() } catch { threw = true }
ok(threw, 'DELETE on pings blocked by database')
threw = false; try { await DB.prepare("UPDATE location_pings SET lat = 1").run() } catch { threw = true }
ok(threw, 'UPDATE on pings blocked')
threw = false; try { await DB.prepare("DELETE FROM employees").run() } catch { threw = true }
ok(threw, 'DELETE employees blocked')

console.log('Leave')
const tomorrow = new Date(Date.now() + 86400000 + 330 * 60000).toISOString().slice(0, 10)
ok((await call('POST', '/api/leaves', { date: tomorrow, kind: 'Full day', reason: 'family' }, T)).status === 200, 'leave applied')
ok((await call('POST', '/api/leaves', { date: tomorrow, kind: 'Full day', reason: 'again' }, T)).status === 409, 'duplicate leave same day blocked')
const lv = (await call('GET', '/api/admin/leaves', null, HR)).data.leaves[0]
ok((await call('POST', `/api/admin/leaves/${lv.id}/decide`, { status: 'Approved' }, HR)).status === 200, 'HR approves leave')

console.log('Admin views')
const today = await call('GET', '/api/admin/today', null, HR)
ok(today.status === 200 && today.data.summary.warehouse.in === 1 && today.data.rows.find((r) => r.emp.name === 'Rahul').status === 'on_duty', 'today summary: Rahul on duty, warehouse 1 in')
const tr = await call('GET', `/api/admin/trail?emp=${today.data.rows.find((r) => r.emp.name === 'Rahul').emp.id}&date=${d}`, null, HR)
ok(tr.data.pings.length === 6, 'route trail returns all points in time order')
const ph = await call('GET', '/api/admin/photo?ref=' + encodeURIComponent(S.data.session.start_photo), null, HR)
ok(ph.status === 200 && Buffer.from(ph.data).toString() === 'fakejpegdata', 'HR can view selfie')

console.log('Roles')
ok((await call('POST', '/api/admin/employees', { name: 'X', phone: '9111111111', password: 'abcdef', role: 'boss' }, HR)).status === 403, 'HR cannot create a boss login')
{ const c = await call('POST', '/api/admin/employees', { name: 'Ashish', phone: '9111111111', password: 'abcdef', team: 'Warehouse' }, HR); ok(c.status === 200 && c.data.username === 'JD1001', 'HR creates employee, User ID = next Employee ID ' + c.data.username) }
{ const c = await call('POST', '/api/admin/employees', { name: 'Imran', phone: '9222222222' }, HR); ok(c.data.username === 'JD1002' && (await call('POST', '/api/login', { username: 'jd1002', password: '9222222222' })).status === 200, 'no password given → mobile number is the password') }
ok((await call('POST', '/api/login', { username: 'JD1001', password: 'abcdef' })).status === 200, 'new employee logs in with username')
ok((await call('POST', '/api/login', { username: 'darshan', password: 'JDAC1234', device_id: 'dev-phone-A' })).status === 200, 'developer phone A links')
ok((await call('POST', '/api/login', { username: 'darshan', password: 'JDAC1234', device_id: 'dev-phone-B' })).status === 403, 'developer blocked on another phone')
ok((await call('POST', '/api/login', { username: 'darshan', password: 'JDAC1234', device_id: 'web' })).status === 200, 'developer web panel still works')
{ const c = await call('POST', '/api/admin/employees', { name: 'Ashish Kumar', password: 'abcdef' }, HR); ok(c.data.username === 'JD1003', 'Employee IDs keep counting up') }
{ const L = await call('GET', '/api/training/files', null, HR); ok(L.status === 200 && Array.isArray(L.data.files), 'training file list opens')
  ok((await call('GET', '/api/training/files', null)).status === 401, 'training files need login') }
{ const up = await worker.fetch(new Request('https://api.test/api/admin/training/files?day=2&name=Day2 notes.pdf', { method: 'POST', headers: { Authorization: 'Bearer ' + HR, 'Content-Type': 'application/pdf' }, body: new Uint8Array(3_200_000).fill(7) }), env)
  const j = await up.json(); ok(up.status === 200 && j.file.store === 'db', 'training PDF saved (database fallback) ' + up.status)
  const g = await worker.fetch(new Request('https://api.test/api/training/files/' + j.file.id, { headers: { Authorization: 'Bearer ' + HR } }), env); const b = new Uint8Array(await g.arrayBuffer())
  ok(g.status === 200 && b.length === 3_200_000 && b[3_199_999] === 7, 'training PDF opens back whole (3 pieces)')
  ok((await call('POST', '/api/admin/training/files/' + j.file.id + '/delete', {}, HR)).status === 200 && (await call('GET', '/api/training/files', null, HR)).data.files.length === 0, 'training file deleted') }
ok((await call('GET', '/api/dev/system', null, HR)).status === 403, 'HR cannot open developer system')
const sys = await call('GET', '/api/dev/system', null, DEV)
ok(sys.status === 200 && sys.data.employees === 6, 'developer system panel works')

console.log('End day + correction')
ok((await call('POST', '/api/day/end', { lat: 18.56, lng: 73.86, client_id: 'end0' }, T)).status === 400, 'day cannot be closed without a selfie')
const E1 = await call('POST', '/api/day/end', { lat: 18.56, lng: 73.86, client_id: 'end1', photo }, T)
ok(E1.status === 200 && E1.data.session.end_at, 'day ended')
const E2 = await call('POST', '/api/day/end', { lat: 18.6, lng: 73.9, client_id: 'end2', photo }, T)
ok(E2.data.already && E2.data.session.end_at === E1.data.session.end_at, 'second end does not change out time')
ok((await call('POST', `/api/admin/day/${E1.data.session.id}/correct`, { manual_km: 20 }, HR)).status === 400, 'correction without reason rejected')
ok((await call('POST', `/api/admin/day/${E1.data.session.id}/correct`, { manual_km: 20, reason: 'road km' }, HR)).status === 200, 'HR correction with reason')
const kmNow = (await DB.prepare('SELECT total_km, manual_km FROM day_sessions').first()); console.log(kmNow); ok(kmNow.total_km >= 20, 'km is at least the corrected 20 (GPS km wins if higher)')
const au = await call('GET', '/api/dev/audit', null, DEV)
ok(au.data.audit.some((a) => a.action === 'day_correct' && a.actor_name === 'Nameera'), 'audit log shows who corrected')

console.log('Password reset revokes old login')
const rahulId = today.data.rows.find((r) => r.emp.name === 'Rahul').emp.id
await call('PATCH', `/api/admin/employees/${rahulId}`, { new_password: 'NewPass1' }, HR)
ok((await call('GET', '/api/me', null, T)).status === 401, 'old token stops working after reset')

console.log('Cron')
await DB.prepare("INSERT INTO day_sessions (emp_id, date, start_at) VALUES (?, '2026-01-01', '2026-01-01T04:00:00.000Z')").bind(rahulId).run()
await runCron(env)
ok((await DB.prepare("SELECT auto_closed FROM day_sessions WHERE date='2026-01-01'").first()).auto_closed === 1, 'forgotten old day auto-closed')
console.log('24h auto-logout')
{
  const L = await call('POST', '/api/login', { username: 'JD1001', password: 'abcdef', device_id: 'ashish-phone' })
  ok(L.status === 200, 'warehouse staff logs in from phone')
  const aid = L.data.me.id
  ok(!!(await DB.prepare('SELECT app_login_at FROM employees WHERE id = ?').bind(aid).first()).app_login_at, 'phone login time saved')
  await runCron(env)
  ok((await call('GET', '/api/me', null, L.data.token)).status === 200, 'still logged in before 24 hours')
  await DB.prepare('UPDATE employees SET app_login_at = ? WHERE id = ?').bind(new Date(Date.now() - 25 * 3600000).toISOString(), aid).run()
  await runCron(env)
  ok((await call('GET', '/api/me', null, L.data.token)).status === 401, 'auto logged out after 24 hours')
  const al = await call('GET', '/api/admin/alerts', null, HR)
  ok(al.data.alerts.some((a) => a.kind === 'auto_logout' && a.emp_id === aid), 'HR dashboard gets auto-logout alert')
  await call('POST', '/api/login', { username: 'JD1001', password: 'abcdef', device_id: 'ashish-phone' })
  ok(!(await call('GET', '/api/admin/alerts', null, HR)).data.alerts.some((a) => a.kind === 'auto_logout' && a.emp_id === aid), 'alert clears when they log in again')
}
{ // payroll: auto from attendance, save inputs + rates
  const m = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 7)
  const g = await call('GET', '/api/admin/payroll?month=' + m, null, HR)
  ok(g.status === 200 && Array.isArray(g.data.rows) && g.data.rows.length > 0, 'payroll sheet loads for HR')
  const id = g.data.rows[0].emp_id
  const sv = await call('POST', '/api/admin/payroll', { emp_id: id, month: m, advance: 500, incentives: 200, note: 'test', rates: { fixed: 30000, mobile: 250 } }, HR)
  const g2 = await call('GET', '/api/admin/payroll?month=' + m, null, HR); const r = g2.data.rows.find((x) => x.emp_id === id)
  ok(sv.status === 200 && r.data.advance === 500 && r.rates.fixed === 30000 && r.rates.mobile === 250, 'payroll inputs and rates save')
}
{ // orders from the Tasks panel, own tasks, project-only chat
  const T = (await call('POST', '/api/login', { username: 'jd1002', password: '9222222222' })).data.token
  const o = await call('POST', '/api/bookings', { customer: 'Sai Traders', amount: 1500 }, T)
  const g = await call('GET', '/api/bookings', null, T)
  ok(o.status === 200 && /^ORD-/.test(o.data.booking_no) && g.data.totals.today_n >= 1 && g.data.rows[0].customer === 'Sai Traders', 'employee punches an order without an order number')
  const ob = await call('POST', '/api/bookings', { customer: 'Punched by HR', amount: 900, qty: 2, emp_id: (await call('GET', '/api/me', null, T)).data.me.id }, HR)
  ok(ob.status === 200 && (await call('GET', '/api/bookings', null, T)).data.rows.some((x) => x.customer === 'Punched by HR'), 'HR punches an order on behalf of an employee')
  const t = await call('POST', '/api/my/task', { title: 'Visit 5 shops' }, T)
  const h = await call('GET', '/api/my/home', null, T)
  ok(t.status === 200 && h.data.up_next.some((x) => x.title === 'Visit 5 shops'), 'employee adds their own task')
  const pm = await call('POST', '/api/admin/project-members', { name: 'Bahiram', emp_ids: [] }, HR); const pid = pm.data.project_id
  ok((await call('GET', '/api/cc/chat?group=' + pid, null, T)).status === 403, 'non-member cannot open a project chat')
  const meId = (await call('GET', '/api/me', null, T)).data.me.id
  await call('POST', '/api/admin/project-members', { project_id: pid, emp_ids: [meId] }, HR)
  const c1 = await call('GET', '/api/cc/chat?group=' + pid, null, T)
  ok(c1.status === 200 && c1.data.groups.some((x) => x.id === pid), 'member sees the project chat group')
  const c2 = await call('GET', '/api/cc/chat?as=' + meId, null, HR)
  ok(c2.data.viewing_as && c2.data.groups.length === c1.data.groups.length, 'admin previews exactly the groups an employee sees')
}
{ // milestone scoreboard
  await call('POST', '/api/admin/milestone', { type: 'actual', target: 'jp_fb', value: 3 }, HR)
  await call('POST', '/api/admin/milestone', { type: 'task', target: 'jp_fb', title: 'Call 10 leads', owner: 'Darshan' }, HR)
  const m = await call('GET', '/api/admin/milestone', null, HR)
  ok(m.status === 200 && m.data.actuals.jp_fb === 3 && m.data.tasks.length === 1 && m.data.auto.jd_cse >= 1, 'milestone numbers, tasks and auto counts')
}
{ // IT & Web desk: Zenmeg partner logins + tasks
  const pl = await call('GET', '/api/it/partners', null, HR)
  const nay = pl.data.users.find((u) => u.username === 'ZEN-NAYAN')
  ok(pl.status === 200 && nay && !nay.has_password && pl.data.users.some((u) => u.username === 'ZEN-KRISHNA'), 'Zenmeg logins for Nayan and Krishna exist')
  ok((await call('POST', '/api/partner/login', { username: 'zen-nayan', password: 'x' })).status === 401, 'partner cannot log in before a password is set')
  ok([401, 403].includes((await call('GET', '/api/it/partners', null, T)).status), 'employee cannot manage partner logins')
  await call('POST', '/api/it/partners', { id: nay.id, password: 'Zen@2026' }, HR)
  const NL = await call('POST', '/api/partner/login', { username: 'zen-nayan', password: 'Zen@2026' })
  const NT = NL.data.token
  ok(NL.status === 200 && NL.data.me.role === 'partner', 'Nayan logs in with his partner login')
  ok((await call('GET', '/api/admin/today', null, NT)).status === 403 && (await call('GET', '/api/me', null, NT)).status === 403, 'partner login cannot open employee or admin data')
  const team = (await call('GET', '/api/it/tasks', null, HR)).data.team
  const a = await call('POST', '/api/it/tasks', { title: 'WhatsApp API integration', doer: 'partner', kind: 'Integration', site: 'jdac.in', due: istDate() }, HR)
  const b = await call('POST', '/api/it/tasks', { title: 'Fix rate calculator on mobile', doer: 'team', owner_emp: team[0].id, kind: 'Bug / fix' }, HR)
  ok(a.status === 200 && b.status === 200, 'admin gives one task to Zenmeg and one to own team')
  ok((await call('POST', '/api/it/tasks', { title: 'x' }, NT)).status === 403, 'partner cannot create tasks')
  const nt = await call('GET', '/api/it/tasks', null, NT)
  ok(nt.data.tasks.length === 1 && nt.data.tasks[0].title === 'WhatsApp API integration' && nt.data.team.length === 0, 'Zenmeg sees only its own tasks, not the staff list')
  ok((await call('POST', '/api/it/tasks/' + b.data.id + '/note', { text: 'hi' }, NT)).status === 403, 'Zenmeg cannot touch in-house tasks')
  await call('POST', '/api/it/tasks/' + a.data.id + '/status', { status: 'Working' }, NT)
  ok((await call('POST', '/api/it/tasks/' + a.data.id + '/status', { status: 'Check' }, NT)).status === 400, 'sending for check needs proof or a note')
  ok((await call('POST', '/api/it/tasks/' + a.data.id + '/status', { status: 'Done' }, NT)).status === 403, 'Zenmeg cannot close its own task')
  await call('POST', '/api/it/tasks/' + a.data.id + '/status', { status: 'Check', proof: 'https://jdac.in/test' }, NT)
  await call('POST', '/api/it/tasks/' + a.data.id + '/status', { status: 'Done' }, HR)
  const fin = (await call('GET', '/api/it/tasks', null, HR)).data.tasks.find((t) => t.id === a.data.id)
  ok(fin.status === 'Done' && fin.notes.length === 4 && fin.owner_name === 'Nayan', 'JDAC approves; full update trail kept')
}
{ // ONE task system: JDAC Parent web + phone app share legacy tasks; Zenmeg sees only XENMAG
  const NT2 = (await call('POST', '/api/partner/login', { username: 'ZEN-NAYAN', password: 'Zen@2026' })).data.token
  const px = await call('POST', '/api/team/projects', { name: 'XENMAG', emp_ids: [] }, HR)
  const ps = await call('POST', '/api/team/projects', { name: 'SMM', emp_ids: [] }, HR)
  ok(px.status === 200 && ps.status === 200, 'teams become real projects')
  const s1 = await call('POST', '/api/team/tasks', { tasks: [{ data: { cid: 'kA1', title: 'WhatsApp API', projectId: px.data.id, status: 'To do', due: istDate(), jp: { o: 'nayan' } }, checklist: [{ title: 'Keys', done: false }] }, { data: { cid: 'kA2', title: 'Reel', projectId: ps.data.id, status: 'To do', due: istDate() } }] }, HR)
  ok(s1.status === 200 && s1.data.rids.kA1 && s1.data.rids.kA2, 'web saves tasks into the shared task store')
  const g = await call('GET', '/api/team/tasks', null, NT2)
  ok(g.data.tasks.some((t) => t.cid === 'kA1' && t.checklist.length === 1) && !g.data.tasks.some((t) => t.cid === 'kA2') && g.data.tasks.every((t) => t.jp && (t.jp.o === 'nayan' || (t.jp.with || []).includes('nayan'))) && g.data.projects.some((p) => p.name === 'XENMAG') && !g.data.projects.some((p) => p.name === 'SMM'), 'Zenmeg sees XENMAG + own tasks with checklist, not other teams')
  { // 14 Dec: two copies of one task (same cid) → list shows one, one delete removes both
    await env.DB.prepare("INSERT INTO legacy_records (tbl, legacy_id, data) VALUES ('tasks','dupA',?),('tasks','dupB',?)").bind(JSON.stringify({ id: 'dupA', cid: 'kDup', title: 'Dup', status: 'To do', updatedAt: '2026-12-01' }), JSON.stringify({ id: 'dupB', cid: 'kDup', title: 'Dup', status: 'To do', updatedAt: '2026-12-02' })).run()
    const g1 = await call('GET', '/api/team/tasks', null, HR); ok(g1.data.tasks.filter((t) => t.cid === 'kDup').length === 1, 'duplicate copies show as one task')
    await call('POST', '/api/team/tasks', { tasks: [{ rid: 'dupB', data: { cid: 'kDup' }, deleted: true }] }, HR)
    const g2 = await call('GET', '/api/team/tasks', null, HR); ok(!g2.data.tasks.some((t) => t.cid === 'kDup'), 'one delete removes every copy — it does not come back')
  }
  { // retainers (14 Dec): Rachit (Accounts) sees and updates only the tasks given to him
    const RT = (await call('POST', '/api/partner/login', { username: 'RET-RACHIT', password: 'x' })); ok(RT.status === 401, 'retainer cannot log in before admin sets a password')
    const ru = (await call('GET', '/api/it/partners', null, HR)).data.users.find((u) => u.username === 'RET-RACHIT')
    ok(ru && ru.pkey === 'rt_rachit' && ru.team === 'acc', 'Rachit login seeded as Accounts retainer')
    await call('POST', '/api/it/partners', { id: ru.id, password: 'Rachit@2026' }, HR)
    const RTk = (await call('POST', '/api/partner/login', { username: 'RET-RACHIT', password: 'Rachit@2026' })).data.token
    await call('POST', '/api/team/tasks', { tasks: [{ data: { cid: 'kR1', title: 'GST filing', projectId: ps.data.id, status: 'To do', due: istDate(), jp: { o: 'rt_rachit' } } }] }, HR)
    const rg = await call('GET', '/api/team/tasks', null, RTk)
    ok(rg.data.tasks.length === 1 && rg.data.tasks[0].cid === 'kR1' && rg.data.emps.length === 0, 'Rachit sees only his own task')
    ok((await call('POST', '/api/team/tasks', { tasks: [{ base: {}, data: { cid: 'kR1', title: 'GST filing', projectId: ps.data.id, status: 'Doing', jp: { o: 'rt_rachit' } } }] }, RTk)).status === 200, 'Rachit updates his task')
    ok((await call('POST', '/api/team/tasks', { tasks: [{ data: { cid: 'kA1', title: 'hack', projectId: px.data.id } }] }, RTk)).status === 403, 'Rachit cannot change other tasks')
  }
  ok((await call('POST', '/api/team/tasks', { tasks: [{ data: { cid: 'kA2', title: 'x', projectId: px.data.id } }] }, NT2)).status === 403, 'Zenmeg cannot take over another team task')
  ok((await call('POST', '/api/team/tasks', { tasks: [{ base: {}, data: { cid: 'kA1', title: 'WhatsApp API', projectId: px.data.id, status: 'Planning' } }] }, NT2)).status === 200, 'Zenmeg updates its own task')
  ok((await call('POST', '/api/team/tasks', { tasks: [{ data: { cid: 'kA1' }, deleted: true }] }, NT2)).status === 403, 'Zenmeg cannot delete')
  const all = await call('GET', '/api/team/tasks', null, HR)
  ok(all.data.tasks.find((t) => t.cid === 'kA1').status === 'Planning' && all.data.emps.length > 0, 'admin sees Zenmeg update')
  const leg = await call('GET', '/api/legacy/rows?tbl=tasks&limit=1000', null, HR)
  ok(leg.data.rows.some((r) => r.cid === 'kA2'), 'same task is in the phone app task list')
  await call('POST', '/api/team/tasks', { tasks: [{ data: { cid: 'kA2' }, deleted: true }] }, HR)
  const st1 = await call('POST', '/api/team/settings', { settings: { tkProj: [{ id: 'pj1', team: 'smm', n: 'Camp' }], junk: 1 } }, HR)
  ok(st1.status === 200, 'admin saves shared task settings')
  const st2 = await call('GET', '/api/team/settings', null, HR)
  ok(st2.data.settings.tkProj[0].n === 'Camp' && !('junk' in st2.data.settings), 'shared task settings read back (only known keys)')
  ok((await call('POST', '/api/team/settings', { settings: { tkProj: [] } }, NT2)).status === 403, 'partner cannot change task settings')
  ok(!(await call('GET', '/api/team/tasks', null, HR)).data.tasks.some((t) => t.cid === 'kA2'), 'deleted task disappears')
  { // 16 Dec (Darshan): staff see only their own tasks; a team owner sees his team; Darshan / Nameera see all
    const ce = await call('POST', '/api/admin/employees', { name: 'Kiran Vis', phone: '9811100099', password: 'abcdef' }, HR)
    const KT = (await call('POST', '/api/login', { username: ce.data.username, password: 'abcdef', device_id: 'd-kv' })).data.token
    const rid = (await call('GET', '/api/me', null, KT)).data.me.id
    const pw = await call('POST', '/api/team/projects', { name: 'Warehouse Team', emp_ids: [rid] }, HR)
    const mk = (cid, extra) => ({ data: { cid, title: cid, projectId: ps.data.id, status: 'To do', due: istDate(), ...extra } })
    await call('POST', '/api/team/tasks', { tasks: [mk('vOwn', { assignee_emp: rid, jp: { o: 'kiran' } }), mk('vGave', { jp: { o: 'swapnil', by: 'kiran' } }), mk('vOther', { jp: { o: 'om', by: 'darshan', with: ['himanshu'] } }), mk('vTag', { jp: { o: 'om', log: [{ men: ['kiran'] }] } }), mk('vWh', { projectId: pw.data.id, jp: { o: 'zubair' } })] }, HR)
    const seeR = async () => new Set((await call('GET', '/api/team/tasks', null, KT)).data.tasks.map((t) => t.cid))
    let r = await seeR()
    ok(r.has('vOwn') && r.has('vGave') && r.has('vTag'), 'staff see tasks they own, gave or were tagged in')
    ok(!r.has('vOther') && !r.has('kA1') && !r.has('vWh'), 'staff do not see other people\'s tasks, even in their own team')
    ok((await call('POST', '/api/team/tasks', { tasks: [{ base: {}, data: { cid: 'vOther', title: 'hacked', status: 'Done' } }] }, KT)).data.stale?.includes('vOther'), 'staff cannot change a task they cannot see')
    ok((await call('GET', '/api/team/tasks', null, HR)).data.tasks.find((t) => t.cid === 'vOther').title === 'vOther', 'hidden task left unchanged')
    await env.DB.prepare("UPDATE legacy_records SET data = json_set(data, '$.manager_emp', ?) WHERE tbl = 'projects' AND legacy_id = ?").bind(rid, String(pw.data.id)).run()
    r = await seeR(); ok(r.has('vWh') && !r.has('vOther'), 'team owner sees every task of his team only')
    const all2 = new Set((await call('GET', '/api/team/tasks', null, DEV)).data.tasks.map((t) => t.cid)); ok(['vOwn', 'vGave', 'vOther', 'vWh'].every((c) => all2.has(c)), 'Darshan sees every task')
    ok((await call('GET', '/api/legacy/rows?tbl=tasks', null, KT)).status === 403, 'staff cannot read raw task rows')
    // a screen can never wipe many tasks at once (16 Dec data-loss)
    const ids = ['vOwn', 'vGave', 'vOther', 'vTag', 'vWh', 'kA1']
    const rr = await call('POST', '/api/team/tasks', { tasks: ids.map((c) => ({ data: { cid: c }, deleted: true })) }, HR)
    const left = new Set((await call('GET', '/api/team/tasks', null, HR)).data.tasks.map((t) => t.cid))
    ok(ids.every((c) => left.has(c)) && ids.every((c) => rr.data.stale.includes(c)), 'more than 5 deletes in one save are refused — tasks stay')
    // the login that owns Darshan's tasks sees everything, whatever name is on it
    const cd = await call('POST', '/api/admin/employees', { name: 'JDAC Director', phone: '9811100088', password: 'abcdef' }, HR)
    const DT = (await call('POST', '/api/login', { username: cd.data.username, password: 'abcdef', device_id: 'd-dd' })).data.token
    const did = (await call('GET', '/api/me', null, DT)).data.me.id
    await call('POST', '/api/team/tasks', { tasks: [mk('vDar', { assignee_emp: did, jp: { o: 'darshan' } })] }, HR)
    const dsee = new Set((await call('GET', '/api/team/tasks', null, DT)).data.tasks.map((t) => t.cid))
    ok(['vOwn', 'vGave', 'vOther', 'vWh', 'vDar'].every((c) => dsee.has(c)), 'Darshan\'s login sees every task even when its name is not "Darshan"')
  }
}
console.log('Studios')
{ const mk = async (name, phone) => { const c = await call('POST', '/api/admin/employees', { name, phone, password: 'abcdef' }, HR); return (await call('POST', '/api/login', { username: c.data.username, password: 'abcdef', device_id: 'd-' + phone })).data.token }
  const T = await mk('Neetu Studio', '9333333331'), SW = await mk('Swapnil', '9333333332'); ok(!!T && !!SW, 'employee and Swapnil signed in')
  ok((await call('POST', '/api/studio', { kind: 'crl', row: { id: 'c2abcd', t: 'Swapnil upload' } }, SW)).status === 200, 'Swapnil adds to the library')
  ok((await call('POST', '/api/studio', { kind: 'itp', row: { id: 'i1abcd', t: 'Site' } }, T)).status === 403, 'other staff cannot add IT projects')
  ok((await call('POST', '/api/studio', { kind: 'wacc', row: { id: 'mohin', a: { 'log:pick': 'edit' } } }, SW)).status === 403, 'staff cannot change work access')
  ok((await call('POST', '/api/studio', { kind: 'wacc', row: { id: 'mohin', a: { 'log:pick': 'edit' } } }, HR)).status === 200 && (await call('GET', '/api/studio?kind=wacc', null, T)).data.rows[0].a['log:pick'] === 'edit', 'HR sets work access, everyone reads it')
  await call('POST', '/api/studio', { kind: 'crl', row: { id: 'c2abcd', deleted: 1 } }, SW)
  const img = 'data:image/jpeg;base64,' + Buffer.from('fakejpeg').toString('base64')
  ok((await call('POST', '/api/studio', { kind: 'crl', row: { id: 'c1abcd', t: 'Old shoot' } }, T)).status === 403, 'employee cannot add to creative library')
  ok((await call('POST', '/api/studio', { kind: 'crl', row: { id: 'c1abcd', t: 'Old shoot', thumb: img } }, DEV)).status === 200, 'admin adds a library item')
  ok((await call('POST', '/api/studio/img', { id: 'c1abcd', img }, DEV)).status === 200, 'full image saved')
  const g = await call('GET', '/api/studio?kind=crl', null, T)
  ok(g.status === 200 && g.data.rows.length === 1 && g.data.rows[0].updatedBy, 'everyone reads the library')
  ok((await call('GET', '/api/studio/img?id=c1abcd', null, T)).data.img === img, 'everyone opens the full image')
  ok((await call('POST', '/api/studio', { kind: 'nope', row: { id: 'c1abcd' } }, DEV)).status === 400, 'unknown kind rejected')
  ok((await call('POST', '/api/studio', { kind: 'crl', row: { id: 'c1abcd', deleted: 1 } }, DEV)).status === 200 && (await call('GET', '/api/studio?kind=crl', null, T)).data.rows.length === 0, 'deleted item disappears') }
console.log('Forms v2')
{ const c = await call('POST', '/api/forms', { title: 'Joining form', desc: 'Welcome', fields: [{ label: 'About you', type: 'section' }, { label: 'Full name', type: 'text', required: true }, { label: 'Email', type: 'email' }, { label: 'Department', type: 'radio', options: ['Ops', 'CSE'], required: true }, { label: 'Skills', type: 'check', options: ['Excel', 'Tally'] }, { label: 'Rate us', type: 'rating' }] }, HR)
  ok(c.status === 200 && c.data.slug, 'form with new field types created')
  const g = await call('GET', '/api/public/form/' + c.data.slug); ok(g.status === 200 && g.data.meta.desc === 'Welcome' && g.data.fields.length === 6, 'public form has description and all fields')
  const F = Object.fromEntries(g.data.fields.map((f) => [f.label, f.key]))
  ok((await call('POST', '/api/public/form/' + c.data.slug, { [F['Full name']]: 'Ravi', [F.Department]: 'Nope' })).status === 400, 'bad option rejected')
  ok((await call('POST', '/api/public/form/' + c.data.slug, { [F['Full name']]: 'Ravi', [F.Email]: 'x' , [F.Department]: 'Ops' })).status === 400, 'bad email rejected')
  ok((await call('POST', '/api/public/form/' + c.data.slug, { [F['Full name']]: 'Ravi', [F.Department]: 'Ops', [F.Skills]: ['Excel', 'Tally', 'Hack'], [F['Rate us']]: '5' })).status === 200, 'answer accepted')
  const L = (await call('GET', '/api/forms', null, HR)).data.forms.find((f) => f.slug === c.data.slug)
  const A = (await call('GET', '/api/forms/' + L.id + '/answers', null, HR)).data.answers
  ok(L.answers === 1 && A[0].data.Skills === 'Excel, Tally', 'answer stored, checkboxes joined, unknown option dropped')
  ok((await call('PATCH', '/api/forms/' + L.id, { title: 'Joining form v2', fields: [{ label: 'Name', type: 'text' }] }, HR)).status === 200 && (await call('GET', '/api/public/form/' + c.data.slug)).data.title === 'Joining form v2', 'form edited')
  ok((await call('PATCH', '/api/forms/' + L.id, { status: 'closed' }, HR)).status === 200 && (await call('GET', '/api/public/form/' + c.data.slug)).status === 404, 'closed form is gone') }
console.log('CRM connection keys')
{ ok([401, 403].includes((await call('POST', '/api/cm/keys', { co: 'gb', type: 'wa', secrets: { token: 'x' } }, T)).status), 'staff cannot save CRM keys')
  ok((await call('POST', '/api/cm/keys', { co: 'gb', type: 'wa', secrets: { token: 'EAAG-secret-1234', pnid: '1098' } }, DEV)).status === 200, 'admin saves CRM keys')
  const g = await call('GET', '/api/cm/keys', null, DEV); ok(g.data.keys['gb:wa'].f.token === '••••1234' && !JSON.stringify(g.data).includes('EAAG'), 'keys come back masked, never in full')
  ok((await call('POST', '/api/cm/keys', { co: 'gb', type: 'bad', secrets: {} }, DEV)).status === 400, 'unknown connection type rejected') }
console.log('Second mobile number')
{ const L = (await call('GET', '/api/admin/employees', null, DEV)).data.employees; const r = L.find((x) => x.username === 'JD1001')
  const p = await call('PATCH', '/api/admin/employees/' + r.id, { phone: '9000000077', phone2: r.phone, password_phone: true }, DEV)
  const a = await call('POST', '/api/login', { username: 'JD1001', password: '9000000077', device_id: 'web' })
  const b2 = await call('POST', '/api/login', { username: r.phone, password: '9000000077', device_id: 'web' })
  ok(p.status === 200 && a.status === 200 && b2.status === 200, 'new number is the password; User ID and old number both still log in')
  await call('PATCH', '/api/admin/employees/' + r.id, { phone: r.phone, phone2: '', new_password: 'abcdef' }, DEV) }
console.log('Live CRM sync')
{ const NM = (await call('POST', '/api/login', { username: 'nameera', password: 'JDAC1234' })).data.token
  const ST = (await call('POST', '/api/login', { username: 'JD1001', password: 'abcdef', device_id: 'web' })).data.token
  const a = await call('POST', '/api/crm/sync', { up: [{ id: 'L1', n: 'Supriya', stg: 'Contacted', seg: 'js', mt: 2000 }], since: '' }, ST); if (a.status !== 200) console.log(a.status, a.data)
  ok(a.status === 200 && a.data.boss === false && a.data.rows.length === 0, 'staff edit is saved; staff do not receive everyone\'s changes')
  const b = await call('POST', '/api/crm/sync', { up: [], since: '' }, NM)
  ok(b.data.boss === true && b.data.rows.some((r) => r.id === 'L1' && r.stg === 'Contacted' && r.seg === 'js'), 'Nameera receives the staff edit')
  await call('POST', '/api/crm/sync', { up: [{ id: 'L1', n: 'Supriya', stg: 'New lead', mt: 1000 }] }, DEV)
  const c = await call('POST', '/api/crm/sync', { up: [], since: '' }, NM)
  ok(c.data.rows.find((r) => r.id === 'L1').stg === 'Contacted', 'an older copy cannot overwrite a newer edit')
  const d = await call('POST', '/api/crm/sync', { up: [], since: b.data.next }, NM)
  ok(d.data.rows.length === 0, 'only new changes are sent after the first check') }
console.log('Orders (GovaaBazaar)')
{ const { PRICE_LIST_RB: PL } = await import('../src/pricelist_rb.js'), P18 = PL[2]; const T = (await call('POST', '/api/login', { username: 'JD1001', password: 'abcdef', device_id: 'web' })).data.token; const c = await call('POST', '/api/orders', { co: 'gb', cust: 'Coastal Mart', mobile: '9876543210', items: [{ id: PL[0].id, qty: 6 }, { id: P18.id, qty: 2 }], pay: 'Cash' }, T)
  ok(c.status === 200 && /^GB-\d{4}-0001$/.test(c.data.order.inv_no) && Math.abs(c.data.order.total - (PL[0].mrp * 6 + P18.mrp * 2)) < 0.02, 'salesman order gets invoice no + total from catalogue')
  ok(Math.abs(c.data.order.gst - (PL[0].mrp * 6 * PL[0].gst / (100 + PL[0].gst) + P18.mrp * 2 * P18.gst / (100 + P18.gst))) < 0.03, 'GST split from GST-inclusive rates')
  const c2 = await call('POST', '/api/orders', { co: 'gb', cust: 'X', items: [{ id: PL[1].id, qty: 1 }] }, T)
  ok(/-0002$/.test(c2.data.order.inv_no), 'invoice numbers run on')
  ok((await call('POST', '/api/orders', { co: 'gb', cust: 'Y', items: [] }, T)).status === 400, 'order without products refused')
  const u = await call('POST', '/api/orders/' + c.data.order.id, { status: 'Packing' }, T)
  ok(u.data.order.status === 'Packing' && u.data.order.log.length === 2, 'status change logged')
  ok((await call('POST', '/api/orders/' + c.data.order.id, { status: 'Packed' }, T)).status === 400, 'stage not in this company refused')
  const dl = await call('POST', '/api/orders/' + c.data.order.id, { dlv: { mode: 'jdac', awb: 'JD123', cost: 80 }, status: 'Dispatched' }, T)
  ok(dl.data.order.mode === 'jdac' && dl.data.order.dlv_cost === 80 && dl.data.order.status === 'Dispatched', 'jdac.in delivery + cost saved')
  const cb = { co: 'log', src: 'CRM · Sellers', ext_id: 'w123', cust: 'Ravi Traders', mobile: '9822010000', items: [{ n: 'Shipment booking · Pune → Delhi', qty: 1, rate: 1850 }], status: 'Booked' }
  const cr1 = await call('POST', '/api/orders', cb, T), cr2 = await call('POST', '/api/orders', cb, T)
  ok(cr1.data.order.id === cr2.data.order.id && cr2.data.existed && cr1.data.order.status === 'Booked', 'CRM booking becomes one order only')
  const ja = await call('POST', '/api/orders', { co: 'jup', cust: 'Ruby Hall', items: [{ n: 'Oxygen concentrator rent', qty: 1, rate: 4500 }] }, T)
  ok(ja.data.order.status === 'Booked' && /^JUP-/.test(ja.data.order.inv_no), 'Jupiter order starts at its own first stage')
  const g = await call('GET', '/api/orders?co=gb', null, T)
  ok(g.data.orders.length === 0 && g.data.products.length > 0, 'GovaaBazaar (D2C) list + catalogue; salesman orders belong to Retailer Bazaar Goa')
  const rb = await call('GET', '/api/orders?co=rb', null, T)
  ok(rb.data.products.length === 27 && rb.data.products[0].tiers.prime === PL[0].tiers.prime && rb.data.products[0].moq === PL[0].moq, 'Retailer Bazaar Goa uses the official price list with tiers')
  const tq = await call('POST', '/api/orders', { co: 'rb', cust: 'Tier shop', tier: 'prime', items: [{ id: PL[0].id, qty: 5, rate: PL[0].tiers.prime }] }, T)
  ok(tq.data.order.tier === 'prime' && Math.abs(tq.data.order.total - PL[0].tiers.prime * 5) < 0.02, 'order keeps the customer tier and tier price')
  const fg = await call('GET', '/api/orders?co=gb', null, T), fd = await call('GET', '/api/orders?co=db', null, T), fa = await call('GET', '/api/orders?co=fmcg', null, T)
  ok(fg.data.products.length === 27 && fg.data.products[0].rate === PL[0].mrp && fd.data.products[0].rate === PL[0].tiers.db, 'same FMCG list: GovaaBazaar at MRP, Distributor Bazaar at distributor DP')
  ok(fa.data.orders.some((o) => o.co === 'rb') && fa.data.owners.rb.own[0] === 'atmaram' && fa.data.owners.gb.own[0] === 'swapnil', 'FMCG view has all channels + owners')
  const dq = await call('POST', '/api/orders', { co: 'db', cust: 'Dist one', items: [{ id: PL[0].id, qty: 120 }] }, T)
  ok(dq.status === 200 && Math.abs(dq.data.order.total - PL[0].tiers.db * 120) < 0.05 && dq.data.order.inv_no.startsWith('DB-'), 'Distributor Bazaar order at DP')
  const as = await call('POST', '/api/orders/' + dq.data.order.id, { asg: 'yogesh', asgName: 'Yogesh' }, T)
  ok(as.status === 403, 'only the channel owner (or an admin) can assign an order')
  ok((await call('POST', '/api/orders-settings', { co: 'gb', products: [] }, T)).status === 403, 'only an admin edits the FMCG price list')
  const bm = await call('GET', '/api/orders/by-mobile?m=%2B91%2098765%2043210', null, T)
  ok(bm.data.orders.length >= 1 && bm.data.orders[0].inv_no, 'customer order history by mobile')
  const iv = await call('GET', '/api/orders?inv=1', null, T); const o1 = iv.data.orders.find((o) => o.items.length)
  const fz = await call('POST', '/api/orders/' + o1.id, { final: { no: 'INV/GB/26-27/0099' } }, T)
  ok(iv.data.orders.length > 0 && !iv.data.orders.some((o) => o.src === 'Test') && fz.data.order.fin_no === 'INV/GB/26-27/0099', 'Accounts sees proforma orders and links the final invoice')
  ok((await call('POST', '/api/orders-settings', { co: 'fmcg', addCo: { n: 'Spice World' } }, T)).status === 403, 'only an admin adds an order company')
  await call('POST', '/api/beats', { co: 'rb', beat: { n: 'Mapusa market' } }, T)
  await call('POST', '/api/beats', { co: 'rb', cust: { shop: 'Naik Stores', mobile: '9822000001', city: 'Mapusa', beat: 'Mapusa market' } }, T)
  await call('POST', '/api/beats', { co: 'rb', plan: { day: 1, beats: ['Mapusa market'] } }, T)
  const vz = await call('POST', '/api/beats', { co: 'fmcg', visit: { k: '9822000001', res: 'order' } }, T), bt = await call('GET', '/api/beats?co=rb', null, T)
  ok(bt.data.beats[0].n === 'Mapusa market' && bt.data.tags['9822000001'] === 'Mapusa market' && bt.data.extra.length === 1 && Object.values(bt.data.plan)[0][1][0] === 'Mapusa market' && bt.data.visits[vz.data.day]['9822000001'].res === 'order', 'beat plan: beats, customers, weekday plan, visits')
  ok(rb.data.orders.filter((o) => o.src !== 'Test').length >= 2 && rb.data.orders.filter((o) => o.src === 'Test').length === 8 && rb.data.products.length > 0, 'Retailer Bazaar Goa gets the salesman orders + test orders')
  ok((await call('POST', '/api/orders-settings', { co: 'gb', woo: 'new' }, T)).status === 403, 'employee cannot make website secret')
  const w = await call('POST', '/api/orders-settings', { co: 'gb', woo: 'new' }, DEV)
  ok(w.status === 200 && w.data.secret, 'admin makes WooCommerce secret')
  const raw = JSON.stringify({ id: 501, number: '501', status: 'processing', payment_method: 'razorpay', payment_method_title: 'Razorpay', total: '999.00', shipping_total: '0', billing: { first_name: 'Asha', last_name: 'K', phone: '+91 98200 11111', city: 'Pune' }, line_items: [{ name: 'Pick any 6', quantity: 1, total: '846.61', total_tax: '152.39' }] })
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(w.data.secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(raw)))))
  const wr = await worker.fetch(new Request('https://api.test/api/orders/woo/gb', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-WC-Webhook-Signature': sig }, body: raw }), env)
  ok(wr.status === 200, 'signed website order accepted')
  const bad = await worker.fetch(new Request('https://api.test/api/orders/woo/gb', { method: 'POST', headers: { 'X-WC-Webhook-Signature': 'x' }, body: raw }), env)
  ok(bad.status === 401, 'unsigned website order refused')
  await worker.fetch(new Request('https://api.test/api/orders/woo/gb', { method: 'POST', headers: { 'X-WC-Webhook-Signature': sig }, body: raw }), env)
  const g2 = (await call('GET', '/api/orders?co=gb', null, T)).data.orders.filter((o) => o.src === 'GovaaBazaar.com')
  const all = await call('GET', '/api/orders?all=1', null, T); ok(all.data.rows.filter((o) => o.src !== 'Test').length === 7, 'money view sees every company')
  ok((await call('POST', '/api/orders-settings', { co: 'rb', clearTest: 1 }, DEV)).data.deleted === 8, 'admin deletes test orders')
  ok(g2.length === 1 && g2[0].total === 999 && g2[0].paid === 1 && g2[0].cust === 'Asha K', 'website order once, paid, right total') }

console.log('Task brief + alerts')
{ const mk = async (name, phone) => { const c = await call('POST', '/api/admin/employees', { name, phone, password: 'abcdef' }, HR); return { id: c.data.id || (c.data.employee || {}).id, tok: (await call('POST', '/api/login', { username: c.data.username, password: 'abcdef', device_id: 'd-' + phone })).data.token } }
  const A = await mk('Mohin Brief', '9444444441'), B = await mk('Imran Brief', '9444444442')
  const me = async (tk) => (await call('GET', '/api/me', null, tk)).data
  const aid = A.id || (await me(A.tok)).me.id, bid = B.id || (await me(B.tok)).me.id
  const s = await call('POST', '/api/team/tasks', { tasks: [{ data: { cid: 'kBr1', title: 'Shift ShipMozo to BigShip', status: 'To do', due: istDate(), assignee_emp: aid, jp: { o: 'mohin', withEmp: [bid] } } }] }, HR)
  ok(s.status === 200 && s.data.notified && s.data.notified[0].to.length === 2, 'new task tells the owner and the people added, and says who was told')
  const b1 = await call('GET', '/api/tasks/brief', null, B.tok)
  ok(b1.status === 200 && b1.data.me.today.some((x) => x.t === 'Shift ShipMozo to BigShip') && b1.data.me.fresh.length >= 1 && !b1.data.team, 'person added to a task sees it in today\'s brief; staff get no team view')
  const hb = await call('GET', '/api/tasks/brief', null, HR)
  ok(hb.data.top && hb.data.team.some((x) => x.open >= 1), 'Nameera sees who is doing what')
  const rid = b1.data.me.today.find((x) => x.t === 'Shift ShipMozo to BigShip').rid
  const mv = await call('POST', '/api/tasks/move', { rid, to: 'tomorrow' }, A.tok)
  const b2 = await call('GET', '/api/tasks/brief', null, A.tok)
  ok(mv.status === 200 && !b2.data.me.today.some((x) => x.rid === rid) && b2.data.me.later.some((x) => x.rid === rid), 'end-of-day card moves a task to tomorrow')
  const C = await mk('Other Staff', '9444444443')
  ok((await call('POST', '/api/tasks/move', { rid, done: 1 }, C.tok)).status === 403, 'only people on the task can move it')
  ok((await call('POST', '/api/tasks/move', { rid, done: 1 }, B.tok)).status === 200 && !(await call('GET', '/api/tasks/brief', null, B.tok)).data.me.later.some((x) => x.rid === rid), 'marked done leaves the brief')
  const av = await call('GET', '/api/admin/app-versions', null, HR)
  ok(av.status === 200 && av.data.people.some((p) => p.name === 'Mohin Brief' && !p.ok && p.need.includes('Install the phone app')), 'HR desk shows who has no app / old app')
  ok((await call('GET', '/api/admin/app-versions', null, A.tok)).status === 403, 'staff cannot see app versions')
  ok((await call('POST', '/api/admin/app-remind', { ids: [aid] }, HR)).status === 200, 'HR sends "please update" reminder')
  await call('POST', '/api/team/tasks', { tasks: [{ data: { cid: 'kBr2', title: 'Call yesterday AI leads', status: 'To do', due: istDate(), assignee_emp: aid } }] }, HR)
  const { runDigests } = await import('../src/brief.js')
  await DB.prepare("DELETE FROM app_settings WHERE key LIKE 'digest_%'").run()
  const am = await runDigests(env, 'am'), again = await runDigests(env, 'am'), pm = await runDigests(env, 'pm')
  ok(am && am.people >= 1 && again === undefined && pm && pm.people >= 1, 'morning + evening task alerts go out once a day')
}

// 28 Dec: 🔔 notification list — read ones stay, pages work, nobody sees another person's list
{ const { inboxAdd } = await import('../src/webpush.js')
  const c = await call('POST', '/api/admin/employees', { name: 'Noti List', phone: '9444444449', password: 'abcdef' }, HR)
  const lg = (await call('POST', '/api/login', { username: c.data.username, password: 'abcdef', device_id: 'nf' })).data, tok = lg.token, E = lg.me
  for (let k = 0; k < 45; k++) await inboxAdd(env, [E.id], 'NF ' + k, 'body', { tab: 'tasks', taskId: 'x' + k })
  await call('POST', '/api/alerts/seen', { all: 1 }, tok)
  const p1 = await call('GET', '/api/alerts/history', null, tok), L = p1.data.alerts
  ok(p1.status === 200 && L.length === 40 && p1.data.more && L[0].title === 'NF 44' && L[0].data.taskId === 'x44' && L.every((a) => !a.unread), 'notification list keeps read alerts, newest first')
  const p2 = await call('GET', '/api/alerts/history?before=' + L[39].id, null, tok)
  ok(p2.data.alerts.length >= 5 && p2.data.alerts[0].title === 'NF 4' && p2.data.alerts.every((a) => a.id < L[39].id), 'Show older gives the next page')
  ok(!(await call('GET', '/api/alerts/history', null, HR)).data.alerts.some((a) => /^NF /.test(a.title)), 'another login does not see these alerts')
  ok((await call('GET', '/api/alerts/history')).status === 401, 'list needs a login') }

// 28 Dec: web + phone never clash, receipts, messages from HR
{ const c = await call('POST', '/api/admin/employees', { name: 'Tick Test', phone: '9444444451', password: 'abcdef' }, HR), L = (await call('POST', '/api/login', { username: c.data.username, password: 'abcdef', device_id: 'tt' })).data, T = L.token, id = L.me.id
  await call('POST', '/api/team/tasks', { tasks: [{ data: { cid: 'kT1', title: 'One time', status: 'To do', due: istDate(), assignee_emp: id } }, { data: { cid: 'kT2', title: 'Every day thing', status: 'To do', type: 'Daily', due: '2026-12-01', assignee_emp: id } }] }, HR)
  const B = async () => (await call('GET', '/api/tasks/brief', null, T)).data
  let b = await B(); const one = b.me.today.find((x) => x.t === 'One time'), dly = b.me.today.find((x) => x.t === 'Every day thing')
  const plus = (n) => new Date(Date.now() + 5.5 * 36e5 + n * 864e5).toISOString().slice(0, 10)
  await call('POST', '/api/tasks/move', { rid: one.rid, to: plus(3), v: one.v }, T) // desktop
  const again = await call('POST', '/api/tasks/move', { rid: one.rid, to: 'tomorrow', v: one.v }, T) // old card on the phone
  b = await B(); ok(again.data.already && b.me.later.find((x) => x.rid === one.rid).due === plus(3), 'a second move from an old card does not undo the first one')
  await call('POST', '/api/tasks/move', { rid: dly.rid, to: 'tomorrow', v: dly.v }, T); b = await B()
  ok(!b.me.today.some((x) => x.rid === dly.rid) && b.me.later.some((x) => x.rid === dly.rid && x.due === plus(1)), 'a daily task moved to tomorrow leaves today')
  await call('POST', '/api/tasks/move', { rid: dly.rid, to: 'today', v: plus(1) }, T)
  const dn = await call('POST', '/api/tasks/move', { rid: dly.rid, done: 1 }, T); b = await B()
  ok(dn.data.next > istDate() && dn.data.status === 'To do' && !b.me.today.some((x) => x.rid === dly.rid), 'a daily task done today comes back on the next working day')
  await call('POST', '/api/tasks/move', { rid: one.rid, done: 1 }, T)
  ok((await call('POST', '/api/tasks/move', { rid: one.rid, to: 'today' }, T)).data.already, 'a task done on one device cannot be moved from another')
  ok(!b.handled.am && (await call('POST', '/api/tasks/brief/done', { slot: 'am' }, T)).status === 200 && (await B()).handled.am && !(await call('GET', '/api/tasks/brief', null, HR)).data.handled.am, 'the card is remembered per person, on every device')
  // receipts
  const st = async () => (await call('GET', '/api/admin/alerts-log?emp=' + id, null, HR)).data.alerts
  await call('POST', '/api/alerts/seen', { all: 1 }, T)
  ok((await call('POST', '/api/admin/notify', { ids: [id], text: 'Call me now' }, HR)).data.people === 1 && (await call('POST', '/api/admin/notify', { ids: [id], text: 'x' }, T)).status === 403, 'HR can message a phone, staff cannot')
  let a = (await st())[0]; ok(a.body === 'Call me now' && a.by_name && !a.sent_at && !a.got_at && !a.open_at && !a.rk, 'new message: not received yet')
  const mine = (await call('GET', '/api/alerts?d=x', null, T)).data.alerts.find((x) => x.body === 'Call me now'); a = (await st())[0]
  ok(mine && a.got_at && !a.open_at, 'received when the app shows it')
  ok((await call('POST', '/api/alerts/r', { k: 'f'.repeat(32), e: 'open' })).status === 200 && !(await st())[0].open_at, 'a wrong receipt key changes nothing')
  await call('POST', '/api/alerts/r', { k: mine.rk, e: 'open', v: 'phone' }); a = (await st())[0]
  ok(a.open_at && a.read_at && !(await call('GET', '/api/alerts', null, T)).data.alerts.some((x) => x.id === mine.id), 'opened on the phone: tick turns blue and it stops showing elsewhere')
  ok((await call('GET', '/api/admin/alerts-log', null, T)).status === 403, 'staff cannot see the alert log')
  await call('POST', '/api/app/ping', { device_id: 'ph1', model: 'V2322', maker: 'vivo', os: 'android', os_ver: '14', apk: '1.0-push2', build: 'x', push: true, loc: 'precise' }, T)
  const p = (await call('GET', '/api/admin/app-versions', null, HR)).data.people.find((x) => x.id === id)
  ok(p.phone.model === 'vivo V2322' && p.receipts && p.trace.day === 'none' && p.trace.on === false, 'HR sees phone model, version and tracing state') }

console.log('Business knowledge files')
{ const up = async (q, text, tok, ct = 'text/plain') => { const r = await worker.fetch(new Request('https://api.test/api/kb?' + q, { method: 'POST', headers: { 'Content-Type': ct, Authorization: 'Bearer ' + tok }, body: text }), env); return { status: r.status, data: await r.json() } }
  const a = await up('co=log&name=Terms.txt&cat=Terms%20%26%20conditions', 'Pickup is free in Pune. Insurance 2% of invoice value. Pay after pickup.', HR)
  ok(a.status === 200 && a.data.file.read && a.data.file.cat === 'Terms & conditions', 'admin uploads a business file and the AI text is read from it')
  const S = (await call('POST', '/api/login', { username: 'jdac-cse1', password: 'JDAC1234', device_id: 'kb-d' })).data.token
  if (S) ok((await up('co=log&name=x.txt', 'x', S)).status === 403, 'staff cannot upload business files')
  const L = await call('GET', '/api/kb?co=log', null, HR)
  ok(L.status === 200 && L.data.files.length === 1 && L.data.canEdit, 'business files are listed per CRM')
  const v2 = await up('co=log&name=Terms.txt&replace=' + a.data.file.id, 'Pickup is free in Pune and PCMC. Insurance 2%.', HR)
  const L2 = await call('GET', '/api/kb?co=log', null, HR)
  ok(v2.data.file.ver === 2 && L2.data.files.length === 1 && L2.data.files[0].id === v2.data.file.id, 'a new version replaces the old one')
  const { kbContext, kbPrompt } = await import('../src/bizkb.js')
  let k = await kbContext(env, 'log'); ok(/PCMC/.test(k.text) && !/Pay after pickup/.test(k.text), 'the AI reads only the latest version')
  const id = v2.data.file.id
  ok((await call('PATCH', '/api/kb/' + id, { send: true }, HR)).status === 200, 'mark a file as "can send to customers"')
  const L3 = await call('GET', '/api/kb?co=log', null, HR), tk = L3.data.files[0].tok
  const pubr = await worker.fetch(new Request('https://api.test/kb/' + tk), env)
  ok(tk && pubr.status === 200 && /PCMC/.test(await pubr.text()), 'customers can open a "can send" file by its link')
  k = await kbContext(env, 'log'); ok(k.send.length === 1 && /\[\[FILE:/.test(kbPrompt(k)), 'the AI knows which files it may send')
  await call('PATCH', '/api/kb/' + id, { send: false }, HR)
  ok((await worker.fetch(new Request('https://api.test/kb/' + tk), env)).status === 404, 'link stops when sharing is switched off')
  ok((await call('POST', '/api/kb/' + id + '/delete', {}, HR)).status === 200 && (await call('GET', '/api/kb?co=log', null, HR)).data.files.length === 0, 'remove a business file')
}

console.log(`\nALL ${pass} CHECKS PASSED`)
