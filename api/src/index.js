import { registerCompanyMail } from './company-mail.js'
import { registerOrders } from './orders.js'
import { aiAsk, aiStt } from './aiask.js'
// JDAC Tracker API — Cloudflare Worker + D1
// Mobile ऐप और Web panels दोनों यही API use करते हैं.
import { registerTrips } from './trips.js'
import { repeatSweep } from './repeat.js'
import { syncReturnsSheet } from './sheetsync.js'
import { amanDecember, ROWS as AMAN_ROWS } from './amandec.js'
import { voiceTask, crmAi } from './voicetask.js'
import { istDate, istMinutes, nowIso, hashPassword, verifyPassword, signToken, verifyToken, computeKm, phone10 } from './lib.js'
import { loadAll, dropCache, homeSummary, companyPage, myHome, cargoDesk, COMPANIES, journeyOf } from './cc.js'
import { DESK_TABLES, migrateDesks, registerDesks, seedHrOnboardForm, seedHrCompanyForm, shortenHrCompanyForm, payInHrCompanyForm, walletNoteHrCompanyForm, walletStartHrCompanyForm } from './desks.js'
import { registerIt } from './it.js'
import { registerGdrive } from './gdrive.js'
import { savePushToken, pushToEmployees, pushNewTask } from './push.js'
import { registerBrief, runDigests } from './brief.js'
import { registerKb, kbContext } from './bizkb.js'
import { registerEncRead, logErr } from './encread.js'
import { cseNotes16Dec, seedKycDocTask18Dec } from './csenotes.js'
import { vapidKeys, inboxList, inboxSeen, inboxHistory, inboxReceipt } from './webpush.js'
import { registerPChat } from './pchat.js'
import { registerLeads, pollMetaLeads, leadSummary } from './leads.js'
import { jupOutstanding24Dec, bahiramFix24Dec, nayanCheckout24Dec, candFee24Dec, candFee24DecB, razorpaySms24Dec, delhiveryLp24Dec, recovery25Dec, cseToday26Dec, cseToday26DecFix, bigshipServices26Dec, mission60_26Dec, mission60Price26Dec, laptop26Dec, adminBooking26Dec, bigshipOtp26Dec, rzpSmsOff26Dec, franchiseBookUi26Dec, invoiceAuto26Dec, walletCashfree26Dec, anuragPickup26Dec, jupHrBill27Dec, smmCall28Dec, acpl28Dec, aiCrmManager29Dec, meetal29Dec , aiCrmDeck29Dec, aiCrmTeam29Dec, mailCrm1Jan } from './teamtasks.js'
import { cseWalkin28Dec, swapnilPrint28Dec, call2Jan } from './teamtasks.js'
import { ordersCrm22Dec, exitDocs22Dec, directors21Dec, cseDaily21Dec, claudeChat21Dec, swapnilSocial21Dec, shubhamExit21Dec, transKit21Dec, vendorKit21Dec, carrierKit21Dec, balajiVendorDoc21Dec, vendorDocMkt21Dec, calls21Dec, waBot21Dec, ecom21Dec, calls21DecB, ordersCrmMore22Dec, targets22Dec, aiCrm22Dec, vendorMailer22Dec, jupWeek22Dec, shubhamMailCrmAi22Dec, smartSurface23Dec, claudeEverywhere23Dec, campNotice23Dec, bigship23Dec, call23Dec, satAnalysis21Dec, jupiterClose21Dec, xenmag21Dec, jupiterLP19Dec, homeCare19Dec, amplify19Dec, amanAdvance18Dec, aiFiesta16Dec, snehalZ16Dec, priyaDone16Dec, priyaExecution16Dec, attendAmanMerge16Dec, priyaMerge14Dec, naDailyDedupe11Dec, naDailyRepeat11Dec, hotelBahiram10Dec, nameeraAmanHotel10Dec, amanMumbaiSat10Dec, snehalZOutOfHr9Dec, himanshuHrWhatsapp9Dec, registerTeamTasks, seedGoaRecon, setCseMembers, seedOmExitMail, monthlyPayrollTasks, addSnehalToHr, seedChatTasks, CHAT_TASKS_1DEC, CHAT_TASKS_1DEC_B, updateChatTasks1Dec, adminTeamMove, CHAT_TASKS_1DEC_D, CHAT_TASKS_1DEC_E, mohinVendorAdd, goaReconRedate, shubhamOps, goaReconMerge, goaReconTomb, eveningTasks1Dec, adSetsMerge, titleCleanup2Dec, fiberFitHire, smmMeeting2Dec, smmMeetingAgenda, smmMeetingAgenda2, smmMeetingAgenda3, amanHandover, franchiseKitSplit, franchisePlan7Dec, franchiseTitleClean, franchiseOwner, projectTicksOff, restructure7Dec, restoreProjectLinks, regionalUnlink, restoreVendorPj, himanshuTeams, mergeItIntoXenmag, itTasks8Dec, dayPlan10Dec, salesAgentTrain10Dec, superfoneQs10Dec, nameera12Dec, himanshuFbCrm12Dec, snehalCoi13Dec, apiZones14Dec, metaLeads14Dec, kyc14Dec, snehalBilling14Dec, dedupeSubtasks14Dec, weekPlan14Dec, dedupeCid14Dec, choconutDispatch14Dec, kycMeeting14Dec, carriersOne14Dec, affiliate14Dec, itMeeting15Dec, itMeeting15DecB, fix15Dec, hiCreativeLib15Dec, hiCreativeLib15DecB, rateCards15Dec, batch15DecC, amanStayDue15Dec, shubhamJupiter15Dec, shubhamToOps15Dec, shubhamWhCo15Dec, shubhamSheet15Dec, shubhamRenewalSubs15Dec, shubhamRentSubs15Dec, shubhamReturnSubs15Dec, shubhamPendingBills15Dec, shubhamShort15Dec, shubhamSuspense15Dec, trackerProject8Dec, govaaAds8Dec, swapnilVideos8Dec, himanshuFirebase8Dec, himanshuHrLink8Dec, himanshuDiwali8Dec, videoTitles8Dec, communityToLog8Dec, himanshuItFix8Dec, amanVisits8Dec, kitLinks8Dec, acplMail8Dec, amanVisitsFix8Dec, salesAgent8Dec, salesAgentPeople8Dec, vendorMeet8Dec, nameeraCheck8Dec, hrPolicy8Dec, costCalcs8Dec, naySofeon16Dec, gstRepeat16Dec, gstFix16Dec, franchList16Dec } from './teamtasks.js'
import { savePhoto, readPhoto, flushPendingPhotos, bytesToB64, saveFile, readFile, deleteFile } from './photos.js'

const ADMIN_ROLES = ['hr', 'boss', 'developer']
const NO_SIGNAL_MIN = 10
const TOKEN_DAYS = 90
const AUTO_LOGOUT_HOURS = 24

// ── HTTP helpers ─────────────────────────────────────────────────────────
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status } }
const bad = (msg) => new HttpError(400, msg)
function cors(env, req) {
  const origin = req.headers.get('Origin') || '*'
  const allow = (env.ALLOWED_ORIGINS || '*').split(',').map((s) => s.trim())
  const ok = allow.includes('*') || allow.includes(origin) || origin.startsWith('capacitor://') || origin === 'https://localhost' || origin === 'http://localhost'
  return {
    'Access-Control-Allow-Origin': ok ? origin : allow[0],
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
}
const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...extra } })
async function body(req) { try { return await req.json() } catch { return {} } }
const tracked = (e) => e.team === 'Warehouse' || !!e.live_track
const pub = (e) => e && ({ id: e.id, legacy_id: e.legacy_id ?? null, username: e.username, live_track: !!e.live_track, name: e.name, phone: e.phone, phone2: e.phone2 || null, role: e.role, team: e.team, designation: e.designation, department: e.department, work_location: e.work_location, shift_start: e.shift_start, shift_end: e.shift_end, joining_date: e.joining_date, active: !!e.active, device_linked: !!e.device_id, status: e.status || (e.active ? 'Active' : 'Inactive'), exit_date: e.exit_date || null, salary_inhand: e.salary_inhand ?? null, emp_code: e.emp_code || null, offer_letter: e.offer_letter || null, appointment_letter: e.appointment_letter || null, documents: e.documents || null, login_mode: e.pass_hash === 'phone' ? 'phone' : e.pass_hash === 'locked' ? 'locked' : 'custom' })

async function audit(env, actor, action, tbl, rowId, oldData, newData) {
  await env.DB.prepare('INSERT INTO audit_log (actor, action, tbl, row_id, old_data, new_data) VALUES (?,?,?,?,?,?)')
    .bind(actor ?? null, action, tbl, rowId == null ? null : String(rowId), oldData ? JSON.stringify(oldData) : null, newData ? JSON.stringify(newData) : null).run()
}

// ── Auth ────────────────────────────────────────────────────────────────
async function authUser(env, req) {
  const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')
  const p = await verifyToken(tok, env.TOKEN_SECRET)
  if (!p) { await authFail(env, req, null, tok ? 'token invalid or expired' : 'no token'); throw new HttpError(401, 'Login again') }
  // 16 Dec: a retainer (XENMAG / Shipians / Accounts) login is valid — it just can't use staff-only screens. 403, not 401,
  // so the app does not log them out (Nayan was logged out every time a screen asked for staff data).
  if (p.pu) throw new HttpError(403, 'Not available for retainer logins')
  const me = await env.DB.prepare('SELECT * FROM employees WHERE id = ?').bind(p.sub).first()
  if (!me || !me.active || me.token_version !== p.tv) {
    await authFail(env, req, p.sub, !me ? 'employee not found' : !me.active ? 'employee is inactive' : `session ended (login version ${p.tv}, now ${me.token_version})`)
    throw new HttpError(401, 'Login again')
  }
  return me
}
// Why did someone get logged out? Every refused request is noted (kept 7 days) — HR Desk → Today → Login problems.
async function authFail(env, req, empId, reason) {
  try {
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS auth_fail (id INTEGER PRIMARY KEY AUTOINCREMENT, emp_id INTEGER, reason TEXT, path TEXT, ua TEXT, at TEXT)').run()
    const u = new URL(req.url)
    await env.DB.prepare('INSERT INTO auth_fail (emp_id, reason, path, ua, at) VALUES (?,?,?,?,?)').bind(empId, reason, req.method + ' ' + u.pathname, String(req.headers.get('User-Agent') || '').slice(0, 120), new Date().toISOString()).run()
    if (Math.random() < 0.05) await env.DB.prepare("DELETE FROM auth_fail WHERE at < ?").bind(new Date(Date.now() - 7 * 86400000).toISOString()).run()
  } catch {}
}
const needAdmin = (me) => { if (!ADMIN_ROLES.includes(me.role)) throw new HttpError(403, 'Not allowed') }
const needDev = (me) => { if (me.role !== 'developer') throw new HttpError(403, 'Developer only') }

// ── KM recompute for (emp, date) ─────────────────────────────────────────
async function recompute(env, empId, date) {
  const s = await env.DB.prepare('SELECT id, manual_km FROM day_sessions WHERE emp_id = ? AND date = ?').bind(empId, date).first()
  if (!s) return null
  const { results } = await env.DB.prepare('SELECT id, lat, lng, kind, recorded_at FROM location_pings WHERE emp_id = ? AND date = ? ORDER BY recorded_at, id').bind(empId, date).all()
  const km = computeKm(results, s.manual_km)
  await env.DB.prepare('UPDATE day_sessions SET total_km = ? WHERE id = ?').bind(km, s.id).run()
  return km
}

function validPing(p, me) {
  const lat = Number(p.lat), lng = Number(p.lng)
  if (!p.client_id || typeof p.client_id !== 'string' || p.client_id.length > 64) return 'bad client_id'
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) return 'bad lat/lng'
  const t = Date.parse(p.recorded_at)
  if (!Number.isFinite(t)) return 'bad time'
  if (t > Date.now() + 10 * 60000) return 'time in future — check phone clock'
  if (t < Date.now() - 45 * 86400000) return 'too old'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date || '')) return 'bad date'
  if (p.kind && !['duty', 'field'].includes(p.kind)) return 'bad kind'
  return null
}

// ── Usage tracking (free plan: 1,00,000 requests/day, D1 500 MB) ─────────────
export const USAGE_LIMITS = { requests_per_day: 100000, db_bytes: 500 * 1024 * 1024, warn_pct: 70 }
let usagePending = 0
async function flushUsage(env) {
  const n = usagePending; usagePending = 0
  if (!n) return
  try {
    await env.DB.prepare('INSERT INTO usage_daily (day, requests) VALUES (?, ?) ON CONFLICT (day) DO UPDATE SET requests = requests + excluded.requests').bind(istDate(), n).run()
  } catch { usagePending += n }
}
async function usageSummary(env) {
  const today = istDate()
  const { results: days } = await env.DB.prepare('SELECT day, requests FROM usage_daily ORDER BY day DESC LIMIT 14').all()
  let dbBytes = null
  try { const p = await env.DB.prepare('SELECT page_count * page_size AS b FROM pragma_page_count(), pragma_page_size()').first(); dbBytes = p?.b ?? null } catch { /* pragma blocked */ }
  const t = await env.DB.prepare('SELECT (SELECT count(*) FROM location_pings WHERE date = ?) pings_today, (SELECT count(*) FROM photos) photos, (SELECT count(*) FROM photos WHERE moved = 0) photos_in_db').bind(today).first()
  const reqToday = (days.find((d) => d.day === today)?.requests || 0) + usagePending
  const L = USAGE_LIMITS
  const req_pct = Math.round((reqToday / L.requests_per_day) * 100)
  const db_pct = dbBytes == null ? null : Math.round((dbBytes / L.db_bytes) * 100)
  const warnings = []
  if (req_pct >= L.warn_pct) warnings.push(`Requests today ${reqToday.toLocaleString('en-IN')} = ${req_pct}% of free daily limit`)
  if (db_pct != null && db_pct >= L.warn_pct) warnings.push(`Database ${(dbBytes / 1048576).toFixed(0)} MB = ${db_pct}% of 500 MB`)
  return { ok: warnings.length === 0, at: nowIso(), today, requests_today: reqToday, requests_limit: L.requests_per_day, req_pct,
    db_bytes: dbBytes, db_limit_bytes: L.db_bytes, db_pct, warn_pct: L.warn_pct, ...t, last_14_days: days, warnings }
}

// ═════════════════════════════ ROUTES ═════════════════════════════════════
const routes = []
const on = (method, path, fn) => routes.push({ method, re: new RegExp('^' + path.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn })

// Attendance check for the HR Desk (admin login): who punched when, which day the server thinks it is, when each app last opened
on('GET', '/api/admin/att-diag', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const d = istDate(), all = async (q, ...b) => (await env.DB.prepare(q).bind(...b).all()).results
  let dev = []; try { await env.DB.prepare(APPDEV).run(); dev = await all("SELECT emp_id, build, apk, last_seen, device_id FROM app_devices ORDER BY last_seen DESC") } catch (e) { dev = [] }
  const emps = await all('SELECT id, name, role, active, username, phone IS NOT NULL AS has_phone FROM employees ORDER BY name')
  const last = await all('SELECT emp_id, MAX(date) AS d, COUNT(*) AS n FROM day_sessions GROUP BY emp_id')
  const today = await all('SELECT emp_id, started_at, ended_at, date FROM day_sessions WHERE date = ?', d)
  return json({ today: d, now: nowIso(),
    per_day: await all("SELECT date, COUNT(*) n FROM day_sessions WHERE date >= date(?, '-6 day') GROUP BY date ORDER BY date", d),
    newest: await all('SELECT s.id, s.emp_id, e.name, s.date, s.started_at, s.ended_at FROM day_sessions s LEFT JOIN employees e ON e.id = s.emp_id ORDER BY s.id DESC LIMIT 30'),
    marks: await all('SELECT emp_id, status FROM attendance_marks WHERE date = ?', d),
    people: emps.map((e) => { const l = last.find((x) => x.emp_id === e.id), t = today.find((x) => x.emp_id === e.id), v = dev.filter((x) => x.emp_id === e.id), ph = v.find((x) => !/^web-/.test(x.device_id)), wb = v.find((x) => /^web-/.test(x.device_id))
      return { id: e.id, name: e.name, role: e.role, active: e.active, login: e.username, has_phone: e.has_phone, today: t ? t.started_at : null, last_day: l ? l.d : null, days: l ? l.n : 0, phone_app: ph ? { seen: ph.last_seen, build: ph.build, apk: ph.apk } : null, web: wb ? wb.last_seen : null } }) })
})

// Health (keep-alive + developer panel)
// 16 Dec (Darshan): phone app download from our own server (Cloudflare) — GitHub's file server stalls on some Indian networks
on('GET', '/app.apk', async () => {
  const r = await fetch('https://github.com/jdaclogistics-web/JDACTracker/releases/download/apk-latest/JDAC-Tracker.apk', { redirect: 'follow', cf: { cacheTtl: 300, cacheEverything: true } })
  if (!r.ok || !r.body) throw new HttpError(502, 'App file not reachable right now — try again in a minute')
  const h = new Headers({ 'Content-Type': 'application/vnd.android.package-archive', 'Content-Disposition': 'attachment; filename="JDAC-Tracker.apk"', 'Cache-Control': 'public, max-age=300' })
  const len = r.headers.get('content-length'); if (len) h.set('Content-Length', len)
  return new Response(r.body, { status: 200, headers: h })
})
// 16 Dec: phone app live updates through our own server — GitHub's file server (raw.githubusercontent.com) fails on some Indian networks
const GH_LIVE = 'https://raw.githubusercontent.com/jdaclogistics-web/JDACTracker/live/'
on('GET', '/app/version.json', async (env, req, url) => {
  const r = await fetch(GH_LIVE + 'version.json?t=' + Date.now(), { cf: { cacheTtl: 0 } })
  if (!r.ok) throw new HttpError(502, 'Update info not reachable')
  const v = await r.json()
  const name = String(v.url || '').split('/').pop()
  return new Response(JSON.stringify({ version: v.version, url: url.origin + '/app/' + name }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' } })
})
on('GET', '/app/:file', async (env, req, url, prm) => {
  const f = String((prm && prm.file) || url.pathname.split('/').pop())
  if (!/^bundle-[\w-]+\.zip$/.test(f)) throw new HttpError(404, 'Not found')
  const r = await fetch(GH_LIVE + f, { cf: { cacheTtl: 86400, cacheEverything: true } })
  if (!r.ok || !r.body) throw new HttpError(502, 'Update file not reachable — try again')
  const h = new Headers({ 'Content-Type': 'application/zip', 'Cache-Control': 'public, max-age=86400', 'Access-Control-Allow-Origin': '*' })
  const len = r.headers.get('content-length'); if (len) h.set('Content-Length', len)
  return new Response(r.body, { headers: h })
})
on('GET', '/api/health', async (env) => {
  const r = await env.DB.prepare("SELECT (SELECT count(*) FROM employees WHERE active=1) employees, (SELECT count(*) FROM location_pings) pings, (SELECT count(*) FROM legacy_records WHERE tbl = 'tasks' AND COALESCE(json_extract(data, '$.deleted'), 0) IN (0, 'false')) tasks, (SELECT count(*) FROM legacy_records WHERE tbl = 'tasks' AND COALESCE(json_extract(data, '$.deleted'), 0) IN (0, 'false') AND COALESCE(json_extract(data, '$.status'), '') NOT IN ('Done', 'Completed', 'Closed')) open_tasks").first() // 16 Dec: task counts only (no names) to check sync
  let chk = null
  try { chk = await env.DB.prepare("WITH t AS (SELECT legacy_id, json_extract(data, '$.cid') cid, COALESCE(json_extract(data, '$.status'), '') st, substr(COALESCE(json_extract(data, '$.closedAt'), json_extract(data, '$.updatedAt'), json_extract(data, '$.createdAt'), ''), 1, 10) d FROM legacy_records WHERE tbl = 'tasks' AND COALESCE(json_extract(data, '$.deleted'), 0) IN (0, 'false')) SELECT (SELECT count(*) FROM t WHERE st IN ('Done','Completed','Closed') AND d < date('now', '-45 days')) old_done, (SELECT count(*) - count(DISTINCT cid) FROM t WHERE cid IS NOT NULL AND cid <> '') dup_copies, (SELECT count(*) FROM t WHERE cid IS NULL OR cid = '') no_cid").first() } catch (e) { chk = e.message }
  let ms = null
  try { const { results: M } = await env.DB.prepare("SELECT key, value FROM app_settings WHERE key IN ('mig_lock', 'mig_last_full') OR (key LIKE 'mig_%' AND key LIKE '%' || strftime('%d', 'now') || 'dec%') OR key LIKE 'mig_%jan'").all(); ms = Object.fromEntries(M.map((x) => [x.key, String(x.value).slice(0, 30)])) } catch (e) {}
  return json({ ok: true, at: nowIso(), ...r, check: chk, mig: migErr || 'ok', ms })
})

// Usage summary (सिर्फ गिनती, कोई personal data नहीं) — GitHub usage-watch इसे हर घंटे पढ़ता है
on('GET', '/api/usage', async (env) => json(await usageSummary(env)))

// ── Login ───────────────────────────────────────────────────────────────
on('POST', '/api/login', async (env, req) => {
  const b = await body(req)
  const id = String(b.username ?? b.phone ?? '').trim()
  if (!id || !b.password) throw bad('Enter User ID and password')
  // username (JDAC1013) से login; पुराने app के लिए 10 अंक mobile भी चलेगा
  const ph = phone10(id)
  const me = await env.DB.prepare('SELECT * FROM employees WHERE username = ? COLLATE NOCASE OR (? <> \'\' AND (phone = ? OR phone2 = ?)) ORDER BY active DESC').bind(id, ph.length === 10 ? ph : '', ph, ph).first()
  const pw = String(b.password).trim()
  // pass_hash 'phone' = password is the employee's own 10-digit mobile number
  const okPw = me && (me.pass_hash === 'phone' ? !!me.phone && phone10(pw) === me.phone : await verifyPassword(pw, me.pass_hash))
  if (!me || !me.active || !okPw) throw new HttpError(401, 'User ID or password is wrong')
  // Phone lock: app login पहली बार जिस phone से हुआ उसी से चलेगा (developer login पर हमेशा लागू).
  // Web panel (device_id 'web') पर lock नहीं; दूसरा phone चाहिए तो Developer panel → Unlink phone.
  const dev = b.device_id ? String(b.device_id).slice(0, 100) : ''
  if (dev && dev !== 'web') {
    if (!me.device_id) await env.DB.prepare('UPDATE employees SET device_id = ? WHERE id = ?').bind(dev, me.id).run()
    else if (me.device_id !== dev && me.role === 'developer') throw new HttpError(403, 'This developer login works only on the registered phone')
  }
  // GPS वाले staff (Warehouse / live GPS): phone login 24 घंटे बाद अपने आप logout (cron देखता है)
  if (dev && dev !== 'web' && (me.team === 'Warehouse' || me.live_track)) {
    await env.DB.prepare('UPDATE employees SET app_login_at = ? WHERE id = ?').bind(nowIso(), me.id).run()
    await env.DB.prepare("UPDATE alerts SET closed_at = ? WHERE emp_id = ? AND kind = 'auto_logout' AND closed_at IS NULL").bind(nowIso(), me.id).run()
  }
  const token = await signToken({ sub: me.id, tv: me.token_version, exp: Date.now() + TOKEN_DAYS * 86400000 }, env.TOKEN_SECRET)
  return json({ token, me: pub(me) })
})
on('GET', '/api/me', async (env, req) => json({ me: pub(await authUser(env, req)), today: istDate() }))

// ── Employee: day ───────────────────────────────────────────────────────
on('GET', '/api/day/today', async (env, req) => {
  const me = await authUser(env, req)
  const s = await env.DB.prepare('SELECT * FROM day_sessions WHERE emp_id = ? AND date = ?').bind(me.id, istDate()).first()
  return json({ session: s || null, today: istDate() })
})

on('POST', '/api/day/start', async (env, req) => {
  const me = await authUser(env, req)
  const b = await body(req)
  const lat = Number(b.lat), lng = Number(b.lng)
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) throw bad('Location is required — turn on GPS')
  const date = istDate()
  const existing = await env.DB.prepare('SELECT * FROM day_sessions WHERE emp_id = ? AND date = ?').bind(me.id, date).first()
  if (existing?.end_at) throw new HttpError(409, 'Today\'s day is already closed')
  const photo = b.photo ? await savePhoto(env, `${me.id}/${date}-in-${Date.now()}.jpg`, b.photo) : null
  if (existing) {
    // ऐप दोबारा खुला / पिछली कोशिश अधूरी → resume, start time वही रहता है
    if (photo) await env.DB.prepare('UPDATE day_sessions SET start_photo = COALESCE(start_photo, ?) WHERE id = ?').bind(photo, existing.id).run()
    return json({ session: await env.DB.prepare('SELECT * FROM day_sessions WHERE id = ?').bind(existing.id).first(), resumed: true })
  }
  const at = nowIso()
  await env.DB.prepare('INSERT INTO day_sessions (emp_id, date, start_at, start_lat, start_lng, start_photo) VALUES (?,?,?,?,?,?)')
    .bind(me.id, date, at, lat, lng, photo).run()
  if (b.client_id) {
    await env.DB.prepare('INSERT OR IGNORE INTO location_pings (client_id, emp_id, date, lat, lng, accuracy, kind, recorded_at) VALUES (?,?,?,?,?,?,?,?)')
      .bind(String(b.client_id), me.id, date, lat, lng, b.accuracy ?? null, 'duty', at).run()
  }
  return json({ session: await env.DB.prepare('SELECT * FROM day_sessions WHERE emp_id = ? AND date = ?').bind(me.id, date).first() })
})

on('POST', '/api/admin/day-start', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  const emp = await env.DB.prepare('SELECT * FROM employees WHERE id = ? AND active = 1').bind(Number(b.emp_id)).first()
  if (!emp) throw new HttpError(404, 'Employee not found')
  const lat = Number(b.lat), lng = Number(b.lng)
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) throw bad('Location is required — turn on GPS')
  if (!b.photo) throw bad('Take the selfie first')
  const date = istDate()
  if (await env.DB.prepare('SELECT 1 AS x FROM day_sessions WHERE emp_id = ? AND date = ?').bind(emp.id, date).first()) throw new HttpError(409, 'Their day has already started today')
  const photo = await savePhoto(env, `${emp.id}/${date}-in-${Date.now()}.jpg`, b.photo)
  await env.DB.prepare('INSERT INTO day_sessions (emp_id, date, start_at, start_lat, start_lng, start_photo) VALUES (?,?,?,?,?,?)').bind(emp.id, date, nowIso(), lat, lng, photo).run()
  await audit(env, me.id, 'day_start_for', 'day_sessions', `${emp.id}:${date}`, null, { by: me.name, lat, lng })
  return json({ ok: true })
})
on('POST', '/api/admin/day-end', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  const date = istDate()
  const s = await env.DB.prepare('SELECT * FROM day_sessions WHERE emp_id = ? AND date = ?').bind(Number(b.emp_id), date).first()
  if (!s) throw new HttpError(404, 'Their day has not started')
  if (s.end_at) throw new HttpError(409, 'Their day is already closed')
  if (!b.photo) throw bad('Take the closing selfie first')
  const photo = await savePhoto(env, `${s.emp_id}/${date}-out-${Date.now()}.jpg`, b.photo)
  await recompute(env, s.emp_id, date)
  await env.DB.prepare('UPDATE day_sessions SET end_at = ?, end_lat = ?, end_lng = ?, end_photo = ? WHERE id = ? AND end_at IS NULL').bind(nowIso(), Number(b.lat) || null, Number(b.lng) || null, photo, s.id).run()
  await audit(env, me.id, 'day_end_for', 'day_sessions', `${s.emp_id}:${date}`, null, { by: me.name })
  return json({ ok: true })
})
on('POST', '/api/day/end', async (env, req) => {
  const me = await authUser(env, req)
  const b = await body(req)
  const date = b.date || istDate()
  const s = await env.DB.prepare('SELECT * FROM day_sessions WHERE emp_id = ? AND date = ?').bind(me.id, date).first()
  if (!s) throw new HttpError(404, 'Day has not started')
  if (s.end_at) return json({ session: s, already: true }) // दोबारा भेजा → वही जवाब, कुछ नहीं बदलता
  if (!b.photo) throw bad('Take the closing selfie to close your day') // a day cannot be closed without a selfie
  const at = nowIso()
  const photo = await savePhoto(env, `${me.id}/${date}-out-${Date.now()}.jpg`, b.photo)
  if (b.client_id && Number.isFinite(Number(b.lat))) {
    await env.DB.prepare('INSERT OR IGNORE INTO location_pings (client_id, emp_id, date, lat, lng, accuracy, kind, recorded_at) VALUES (?,?,?,?,?,?,?,?)')
      .bind(String(b.client_id), me.id, date, Number(b.lat), Number(b.lng), b.accuracy ?? null, 'duty', at).run()
  }
  await recompute(env, me.id, date)
  await env.DB.prepare('UPDATE day_sessions SET end_at = ?, end_lat = ?, end_lng = ?, end_photo = ? WHERE id = ? AND end_at IS NULL')
    .bind(at, Number(b.lat) || null, Number(b.lng) || null, photo, s.id).run()
  return json({ session: await env.DB.prepare('SELECT * FROM day_sessions WHERE id = ?').bind(s.id).first() })
})

on('POST', '/api/day/manual-km', async (env, req) => {
  const me = await authUser(env, req)
  const b = await body(req)
  const km = Number(b.km)
  if (!Number.isFinite(km) || km < 0 || km > 500) throw bad('KM must be between 0 and 500')
  if (!b.note || String(b.note).trim().length < 3) throw bad('Write the reason')
  const s = await env.DB.prepare('SELECT * FROM day_sessions WHERE emp_id = ? AND date = ?').bind(me.id, istDate()).first()
  if (!s) throw new HttpError(404, 'Start your day first')
  await env.DB.prepare('UPDATE day_sessions SET manual_km = ?, manual_km_note = ? WHERE id = ?').bind(km, String(b.note).trim().slice(0, 300), s.id).run()
  await audit(env, me.id, 'manual_km', 'day_sessions', s.id, { manual_km: s.manual_km }, { manual_km: km, note: b.note })
  const total = await recompute(env, me.id, s.date)
  return json({ total_km: total })
})

// ── GPS batch (offline queue से) — idempotent ─────────────────────────────
on('POST', '/api/pings', async (env, req) => {
  const me = await authUser(env, req)
  const b = await body(req)
  const list = Array.isArray(b.pings) ? b.pings.slice(0, 500) : []
  const rejected = []
  const ok = []
  for (const p of list) {
    const why = validPing(p, me)
    if (why) rejected.push({ client_id: p.client_id, reason: why })
    else ok.push(p)
  }
  let inserted = 0
  for (let i = 0; i < ok.length; i += 50) {
    const chunk = ok.slice(i, i + 50)
    const res = await env.DB.batch(chunk.map((p) => env.DB.prepare(
      'INSERT OR IGNORE INTO location_pings (client_id, emp_id, date, lat, lng, accuracy, kind, recorded_at) VALUES (?,?,?,?,?,?,?,?)',
    ).bind(p.client_id, me.id, p.date, Number(p.lat), Number(p.lng), p.accuracy == null ? null : Number(p.accuracy), p.kind || 'duty', new Date(p.recorded_at).toISOString())))
    inserted += res.reduce((n, r) => n + (r.meta?.changes || 0), 0)
  }
  const dates = [...new Set(ok.map((p) => p.date))]
  for (const d of dates) await recompute(env, me.id, d)
  if (ok.length) await env.DB.prepare("UPDATE alerts SET closed_at = ? WHERE emp_id = ? AND kind = 'no_signal' AND closed_at IS NULL").bind(nowIso(), me.id).run()
  // accepted = server पर पक्के (नए + पहले से मौजूद duplicate) → phone इन्हें queue से हटा सकता है
  return json({ accepted: ok.map((p) => p.client_id), inserted, duplicates: ok.length - inserted, rejected })
})

// ── Employee: history + leave ─────────────────────────────────────────────
// ── Profile photos: everyone sets their own; everyone signed in can see them ──
on('GET', '/api/photos', async (env, req) => {
  await authUser(env, req)
  const { results } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'photos'").all()
  return json({ photos: results.map((r) => JSON.parse(r.data)).filter((p) => p.img) })
})
on('POST', '/api/me/photo', async (env, req) => {
  const me = await authUser(env, req), b = await body(req)
  const key = String(b.key || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 40), img = String(b.img || '')
  if (!key) throw bad('key?')
  if (img && (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(img) || img.length > 120000)) throw bad('Photo too large or not an image')
  const t = JSON.stringify({ key, img, at: nowIso() }), id = String(me.id)
  const old = await env.DB.prepare("SELECT 1 FROM legacy_records WHERE tbl = 'photos' AND legacy_id = ?").bind(id).first()
  if (old) await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'photos' AND legacy_id = ?").bind(t, id).run()
  else await env.DB.prepare("INSERT INTO legacy_records (tbl, legacy_id, data) VALUES ('photos', ?, ?)").bind(id, t).run()
  return json({ ok: true })
})
// ── Settings: change my own password (current password needed) ──
on('POST', '/api/me/password', async (env, req) => {
  const me = await authUser(env, req), b = await body(req)
  const cur = String(b.current || '').trim(), nw = String(b.password || '').trim()
  const row = await env.DB.prepare('SELECT * FROM employees WHERE id = ?').bind(me.id).first()
  const ok = row && (row.pass_hash === 'phone' ? !!row.phone && phone10(cur) === row.phone : await verifyPassword(cur, row.pass_hash))
  if (!ok) throw bad('Current password is wrong')
  if (nw.length < 6) throw bad('New password needs at least 6 characters')
  await env.DB.prepare('UPDATE employees SET pass_hash = ? WHERE id = ?').bind(await hashPassword(nw), me.id).run()
  await audit(env, me.id, 'own_password_change', 'employees', String(me.id), null, null)
  return json({ ok: true })
})
on('GET', '/api/me/month', async (env, req, url) => {
  const me = await authUser(env, req)
  const m = url.searchParams.get('month') || istDate().slice(0, 7)
  const { results } = await env.DB.prepare('SELECT * FROM day_sessions WHERE emp_id = ? AND date LIKE ? ORDER BY date DESC').bind(me.id, `${m}-%`).all()
  const marks = await env.DB.prepare('SELECT date, status FROM attendance_marks WHERE emp_id = ? AND date LIKE ?').bind(me.id, `${m}-%`).all()
  return json({ sessions: results, marks: marks.results })
})
on('GET', '/api/leaves/mine', async (env, req) => {
  const me = await authUser(env, req)
  const { results } = await env.DB.prepare('SELECT * FROM leave_requests WHERE emp_id = ? ORDER BY date DESC LIMIT 50').bind(me.id).all()
  return json({ leaves: results })
})
on('POST', '/api/leaves', async (env, req) => {
  const me = await authUser(env, req)
  const b = await body(req)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date || '') || b.date < istDate()) throw bad('Choose a valid date')
  if (!b.reason || String(b.reason).trim().length < 3) throw bad('Write the reason')
  const kind = b.kind === 'Half day' ? 'Half day' : 'Full day'
  try {
    await env.DB.prepare('INSERT INTO leave_requests (emp_id, date, kind, reason) VALUES (?,?,?,?)').bind(me.id, b.date, kind, String(b.reason).trim().slice(0, 300)).run()
  } catch (e) {
    if (/UNIQUE/i.test(String(e))) throw new HttpError(409, 'Leave already exists for this date')
    throw e
  }
  return json({ ok: true })
})

// Sunday = weekly off (JDAC rule) — session न हो तो absent नहीं गिनते
const isSunday = (d) => new Date(d + 'T12:00:00Z').getUTCDay() === 0

// ═══════════════════════════ ADMIN (HR / Boss / Developer) ═════════════════
on('GET', '/api/admin/today', async (env, req, url) => {
  const me = await authUser(env, req); needAdmin(me)
  const date = url.searchParams.get('date') || istDate()
  const [emps, sess, last, leaves, marks] = await Promise.all([
    // directors (Darshan) don't mark attendance — keep them out of the daily list and counts
    env.DB.prepare("SELECT * FROM employees WHERE active = 1 AND role NOT IN ('boss','developer') AND lower(name) NOT LIKE 'darshan%' AND lower(COALESCE(designation,'')) NOT LIKE '%director%' AND lower(COALESCE(designation,'')) NOT LIKE '%retainer%' ORDER BY team, name").all(),
    env.DB.prepare('SELECT * FROM day_sessions WHERE date = ?').bind(date).all(),
    env.DB.prepare('SELECT * FROM last_location').all(),
    env.DB.prepare("SELECT * FROM leave_requests WHERE date = ? AND status = 'Approved'").bind(date).all(),
    env.DB.prepare('SELECT * FROM attendance_marks WHERE date = ?').bind(date).all(),
  ])
  const sBy = new Map(sess.results.map((s) => [s.emp_id, s]))
  const lBy = new Map(last.results.map((l) => [l.emp_id, l]))
  const lvBy = new Map(leaves.results.map((l) => [l.emp_id, l]))
  const mBy = new Map(marks.results.map((m) => [m.emp_id, m]))
  const now = Date.now()
  const rows = emps.results.map((e) => {
    const s = sBy.get(e.id), loc = lBy.get(e.id)
    const [sh, sm] = (e.shift_start || '10:00').split(':').map(Number)
    const late = s ? istMinutes(s.start_at) > sh * 60 + sm + 15 : false
    const mins = loc ? Math.round((now - Date.parse(loc.recorded_at)) / 60000) : null
    let status = isSunday(date) ? 'off' : 'absent'
    if (mBy.get(e.id)) status = mBy.get(e.id).status === 'Week Off' ? 'off' : 'marked'
    if (lvBy.get(e.id)) status = 'leave'
    if (s && s.end_at) status = 'closed'
    if (s && !s.end_at) status = tracked(e) && (mins == null || mins > NO_SIGNAL_MIN) ? 'no_signal' : 'on_duty'
    return { emp: pub(e), session: s || null, last: loc && loc.recorded_at.slice(0, 10) >= date ? loc : null, last_min: mins, late, leave: lvBy.get(e.id) || null, mark: mBy.get(e.id) || null, status }
  })
  // why someone shows "not started": when their app last opened (and which build), and their last marked day
  try {
    await env.DB.prepare(APPDEV).run()
    const { results: dv } = await env.DB.prepare('SELECT emp_id, build, apk, last_seen, device_id FROM app_devices ORDER BY last_seen DESC').all()
    const { results: ld } = await env.DB.prepare('SELECT emp_id, MAX(date) AS d FROM day_sessions GROUP BY emp_id').all()
    const lastD = new Map(ld.map((x) => [x.emp_id, x.d]))
    for (const r of rows) { const d = dv.find((x) => x.emp_id === r.emp.id && !/^web-/.test(x.device_id)) || dv.find((x) => x.emp_id === r.emp.id); r.app = d ? { build: d.build, apk: d.apk, seen: d.last_seen, web: /^web-/.test(d.device_id) } : null; r.last_day = lastD.get(r.emp.id) || null }
  } catch (e) { console.error('today app info', e?.message) }
  const count = (k) => rows.filter((r) => r.status === k).length
  return json({ date, rows, summary: { total: rows.length, in: rows.filter((r) => r.session).length, late: rows.filter((r) => r.late).length, leave: count('leave'), absent: count('absent'), off: count('off'), no_signal: count('no_signal'),
    warehouse: { total: rows.filter((r) => r.emp.team === 'Warehouse').length, in: rows.filter((r) => r.emp.team === 'Warehouse' && r.session).length },
    office: { total: rows.filter((r) => r.emp.team === 'Office').length, in: rows.filter((r) => r.emp.team === 'Office' && r.session).length } } })
})

on('GET', '/api/admin/trail', async (env, req, url) => {
  const me = await authUser(env, req); needAdmin(me)
  const emp = Number(url.searchParams.get('emp')), date = url.searchParams.get('date') || istDate()
  const [pings, s, e] = await Promise.all([
    env.DB.prepare('SELECT lat, lng, kind, recorded_at, created_at FROM location_pings WHERE emp_id = ? AND date = ? ORDER BY recorded_at').bind(emp, date).all(),
    env.DB.prepare('SELECT * FROM day_sessions WHERE emp_id = ? AND date = ?').bind(emp, date).first(),
    env.DB.prepare('SELECT * FROM employees WHERE id = ?').bind(emp).first(),
  ])
  return json({ emp: pub(e), session: s, pings: pings.results })
})

// own attendance selfie (in / out) for today or ?date= — shown on the phone after marking attendance
on('GET', '/api/my/selfie', async (env, req, url) => {
  const me = await authUser(env, req)
  const date = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('date') || '') ? url.searchParams.get('date') : istDate()
  const s = await env.DB.prepare('SELECT start_photo, end_photo FROM day_sessions WHERE emp_id = ? AND date = ?').bind(me.id, date).first()
  const ref = s && (url.searchParams.get('which') === 'out' ? s.end_photo : s.start_photo)
  const p = ref ? await readPhoto(env, ref) : null
  if (!p) throw new HttpError(404, 'No selfie')
  return new Response(p.body, { headers: { 'Content-Type': p.mime, 'Cache-Control': 'private, max-age=3600' } })
})
on('GET', '/api/admin/photo', async (env, req, url) => {
  const me = await authUser(env, req); needAdmin(me)
  const p = await readPhoto(env, url.searchParams.get('ref'))
  if (!p) throw new HttpError(404, 'Photo not found')
  return new Response(p.body, { headers: { 'Content-Type': p.mime, 'Cache-Control': 'private, max-age=3600' } })
})

on('GET', '/api/admin/leaves', async (env, req, url) => {
  const me = await authUser(env, req); needAdmin(me)
  const st = url.searchParams.get('status')
  const q = st ? env.DB.prepare('SELECT l.*, e.name, e.designation FROM leave_requests l JOIN employees e ON e.id = l.emp_id WHERE l.status = ? ORDER BY l.date DESC LIMIT 200').bind(st)
    : env.DB.prepare('SELECT l.*, e.name, e.designation FROM leave_requests l JOIN employees e ON e.id = l.emp_id ORDER BY l.created_at DESC LIMIT 200')
  return json({ leaves: (await q.all()).results })
})
on('POST', '/api/admin/leaves/:id/decide', async (env, req, url, params) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  const status = b.status === 'Approved' ? 'Approved' : b.status === 'Rejected' ? 'Rejected' : null
  if (!status) throw bad('status?')
  const old = await env.DB.prepare('SELECT * FROM leave_requests WHERE id = ?').bind(params.id).first()
  if (!old) throw new HttpError(404, 'Not found')
  await env.DB.prepare('UPDATE leave_requests SET status = ?, decided_by = ?, decided_at = ? WHERE id = ?').bind(status, me.id, nowIso(), old.id).run()
  await audit(env, me.id, 'leave_' + status.toLowerCase(), 'leave_requests', old.id, { status: old.status }, { status })
  return json({ ok: true })
})

// HR adds a leave request for someone (from–to), one row per day — Pending until Nameera decides
on('POST', '/api/admin/leaves', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  const e = await env.DB.prepare('SELECT id FROM employees WHERE id = ?').bind(Number(b.emp_id)).first()
  if (!e) throw new HttpError(404, 'Employee?')
  const from = b.from, to = b.to || b.from
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from || '') || !/^\d{4}-\d{2}-\d{2}$/.test(to) || to < from) throw bad('Date?')
  const reason = String(b.reason || '').trim().length >= 3 ? String(b.reason).trim().slice(0, 300) : 'Leave request'
  const kind = b.kind === 'Half day' ? 'Half day' : 'Full day'
  let n = 0
  for (let d = new Date(from + 'T00:00:00Z'); d.toISOString().slice(0, 10) <= to && n < 45; d.setUTCDate(d.getUTCDate() + 1)) {
    const r = await env.DB.prepare("INSERT OR IGNORE INTO leave_requests (emp_id, date, kind, reason) VALUES (?,?,?,?)").bind(e.id, d.toISOString().slice(0, 10), kind, reason).run()
    n += r.meta?.changes ? 1 : 0
  }
  await audit(env, me.id, 'leave_add', 'leave_requests', e.id, null, { from, to, reason })
  return json({ ok: true, days: n })
})
// Everyone: who is on leave (pending or approved) from yesterday on — so nobody gives them work on those days
on('GET', '/api/leaves/upcoming', async (env, req) => {
  await authUser(env, req)
  const { results } = await env.DB.prepare("SELECT l.emp_id, l.date, l.kind, l.status, e.name, e.username FROM leave_requests l JOIN employees e ON e.id = l.emp_id WHERE l.status IN ('Pending','Approved') AND l.date >= date('now','-1 day') ORDER BY l.date LIMIT 1000").all()
  return json({ leaves: results })
})
on('POST', '/api/admin/marks', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date || '') || !b.emp_id) throw bad('date / employee?')
  if (!b.reason || String(b.reason).trim().length < 3) throw bad('Write the reason')
  const old = await env.DB.prepare('SELECT * FROM attendance_marks WHERE emp_id = ? AND date = ?').bind(b.emp_id, b.date).first()
  if (!['Present', 'Half Day', 'Absent', 'Leave', 'Week Off'].includes(b.status)) throw bad('status?')
  await env.DB.prepare('INSERT INTO attendance_marks (emp_id, date, status, reason, set_by) VALUES (?,?,?,?,?) ON CONFLICT (emp_id, date) DO UPDATE SET status = excluded.status, reason = excluded.reason, set_by = excluded.set_by, set_at = excluded.set_at')
    .bind(b.emp_id, b.date, b.status, String(b.reason).trim(), me.id).run()
  await audit(env, me.id, 'attendance_mark', 'attendance_marks', `${b.emp_id}:${b.date}`, old, { status: b.status, reason: b.reason })
  return json({ ok: true })
})

// HR correction of a day (forgot to close etc.) — हमेशा audit के साथ
on('POST', '/api/admin/day/:id/correct', async (env, req, url, params) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  if (!b.reason || String(b.reason).trim().length < 3) throw bad('Write the reason')
  const s = await env.DB.prepare('SELECT * FROM day_sessions WHERE id = ?').bind(params.id).first()
  if (!s) throw new HttpError(404, 'Not found')
  const patch = {}
  if (b.end_at) { if (Date.parse(b.end_at) < Date.parse(s.start_at)) throw bad('Out time cannot be before In time'); patch.end_at = new Date(b.end_at).toISOString() }
  if (b.manual_km != null) patch.manual_km = Number(b.manual_km)
  const keys = Object.keys(patch)
  if (!keys.length) throw bad('Nothing changed')
  await env.DB.prepare(`UPDATE day_sessions SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`).bind(...keys.map((k) => patch[k]), s.id).run()
  await audit(env, me.id, 'day_correct', 'day_sessions', s.id, Object.fromEntries(keys.map((k) => [k, s[k]])), { ...patch, reason: b.reason })
  if ('manual_km' in patch) await recompute(env, s.emp_id, s.date)
  return json({ ok: true })
})

on('GET', '/api/admin/report', async (env, req, url) => {
  const me = await authUser(env, req); needAdmin(me)
  const m = url.searchParams.get('month') || istDate().slice(0, 7)
  const [sess, marks, leaves, emps] = await Promise.all([
    env.DB.prepare('SELECT emp_id, date, start_at, end_at, total_km, manual_km_note FROM day_sessions WHERE date LIKE ? ORDER BY date').bind(`${m}-%`).all(),
    env.DB.prepare('SELECT emp_id, date, status FROM attendance_marks WHERE date LIKE ?').bind(`${m}-%`).all(),
    env.DB.prepare("SELECT emp_id, date, kind FROM leave_requests WHERE status = 'Approved' AND date LIKE ?").bind(`${m}-%`).all(),
    env.DB.prepare('SELECT * FROM employees ORDER BY team, name').all(),
  ])
  return json({ month: m, employees: emps.results.map(pub), sessions: sess.results, marks: marks.results, leaves: leaves.results })
})

// ── Milestone 1 daily scoreboard (dashboard) ───────────────────────────────
// One small table: kind = actual | task | focus, per date.
on('GET', '/api/admin/milestone', async (env, req, url) => {
  const me = await authUser(env, req); needAdmin(me)
  const date = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('date') || '') ? url.searchParams.get('date') : istDate()
  const { results } = await env.DB.prepare('SELECT kind, key, data FROM milestone WHERE date = ?').bind(date).all()
  const actuals = {}, tasks = []; let focus = {}
  for (const r of results) { const d = JSON.parse(r.data || '{}'); if (r.kind === 'actual') actuals[r.key] = Number(d.value) || 0; else if (r.kind === 'task') tasks.push({ id: r.key, ...d }); else if (r.kind === 'focus') focus = d }
  // numbers the tracker already knows: bookings punched by the logistics team, and Govaa Bazaar orders (₹)
  const auto = {}
  try {
    const { results: bk } = await env.DB.prepare('SELECT company, COALESCE(SUM(COALESCE(qty,1)),0) n, COALESCE(SUM(amount),0) s FROM daily_bookings WHERE date = ? GROUP BY company').bind(date).all()
    for (const b of bk) { if ((b.company || 'JDAC Logistics') === 'JDAC Logistics') auto.jd_cse = (auto.jd_cse || 0) + b.n; else if (b.company === 'GovaaBazaar') auto.gb_offline = (auto.gb_offline || 0) + b.s }
  } catch { /* */ }
  return json({ date, actuals, auto, tasks: tasks.sort((a, b) => (a.at || 0) - (b.at || 0)), focus })
})
on('POST', '/api/admin/milestone', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  const date = /^\d{4}-\d{2}-\d{2}$/.test(b.date || '') ? b.date : istDate()
  const put = (kind, key, data) => env.DB.prepare('INSERT INTO milestone (date, kind, key, data, updated_by, updated_at) VALUES (?,?,?,?,?,?) ON CONFLICT (date, kind, key) DO UPDATE SET data = excluded.data, updated_by = excluded.updated_by, updated_at = excluded.updated_at').bind(date, kind, key, JSON.stringify(data), me.id, nowIso()).run()
  const getTask = async (id) => { const r = await env.DB.prepare("SELECT data FROM milestone WHERE date = ? AND kind = 'task' AND key = ?").bind(date, String(id)).first(); return r ? JSON.parse(r.data) : null }
  if (b.type === 'actual') await put('actual', String(b.target).slice(0, 40), { value: Math.max(0, Number(b.value) || 0) })
  else if (b.type === 'task') await put('task', 't' + Date.now() + Math.floor(Math.random() * 1000), { target: String(b.target || '').slice(0, 40), title: String(b.title || '').trim().slice(0, 200), owner: String(b.owner || 'Unassigned').trim().slice(0, 60), done: false, at: Date.now() })
  else if (b.type === 'task_done') { const t = await getTask(b.id); if (t) await put('task', String(b.id), { ...t, done: !!b.done }) }
  else if (b.type === 'task_del') await env.DB.prepare("DELETE FROM milestone WHERE date = ? AND kind = 'task' AND key = ?").bind(date, String(b.id)).run()
  else if (b.type === 'focus') await put('focus', 'focus', b.focus && typeof b.focus === 'object' ? JSON.parse(JSON.stringify(b.focus).slice(0, 6000)) : {})
  else if (b.type === 'carry') { // copy yesterday's open tasks to this day
    const y = new Date(Date.parse(date + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10)
    const { results } = await env.DB.prepare("SELECT data FROM milestone WHERE date = ? AND kind = 'task'").bind(y).all()
    const left = results.map((r) => JSON.parse(r.data)).filter((t) => !t.done); let i = 0
    for (const t of left) await put('task', 't' + Date.now() + (i++), { ...t, done: false, at: Date.now() + i })
    return json({ ok: true, copied: left.length })
  } else throw bad('type?')
  return json({ ok: true })
})

// ── Payroll (monthly sheet) ────────────────────────────────────────────────
// Rates live on the employee (fixed = salary_inhand, da_local, da_hq, da_up, mobile_allow, ta_rate per km).
// Month inputs are auto-filled from attendance and can be overridden; saved per employee per month.
const PAY_KEYS = ['working_days', 'half_days', 'da_local_days', 'da_hq_days', 'da_up_days', 'km', 'incentives', 'last_month', 'advance', 'paid', 'note']
on('GET', '/api/admin/payroll', async (env, req, url) => {
  const me = await authUser(env, req); needAdmin(me)
  const m = /^\d{4}-\d{2}$/.test(url.searchParams.get('month') || '') ? url.searchParams.get('month') : istDate().slice(0, 7)
  const [sess, marks, emps, saved] = await Promise.all([
    env.DB.prepare('SELECT emp_id, date, total_km FROM day_sessions WHERE date LIKE ?').bind(`${m}-%`).all(),
    env.DB.prepare('SELECT emp_id, date, status FROM attendance_marks WHERE date LIKE ?').bind(`${m}-%`).all(),
    env.DB.prepare("SELECT * FROM employees WHERE role NOT IN ('developer', 'boss')").all(),
    env.DB.prepare('SELECT * FROM payroll WHERE month = ?').bind(m).all(),
  ])
  const [y, mo] = m.split('-').map(Number), dim = new Date(Date.UTC(y, mo, 0)).getUTCDate(), today = istDate()
  const S = new Map(sess.results.map((x) => [`${x.emp_id}|${x.date}`, x])), M = new Map(marks.results.map((x) => [`${x.emp_id}|${x.date}`, x.status]))
  const P = new Map(saved.results.map((x) => [x.emp_id, x]))
  const first = `${m}-01`, last = `${m}-${String(dim).padStart(2, '0')}`
  const rows = emps.results.filter((e) => (!e.joining_date || e.joining_date <= last) && (!e.exit_date || e.exit_date >= first) && (e.active || P.has(e.id) || sess.results.some((x) => x.emp_id === e.id)))
    .map((e) => {
      let full = 0, half = 0, daLocal = 0, km = 0
      for (let d = 1; d <= dim; d++) {
        const ds = `${m}-${String(d).padStart(2, '0')}`
        if (ds > today || (e.joining_date && ds < e.joining_date) || (e.exit_date && ds > e.exit_date)) continue
        const sun = new Date(ds + 'T12:00:00Z').getUTCDay() === 0, k = `${e.id}|${ds}`, mk = M.get(k), s = S.get(k)
        if (s) km += s.total_km || 0
        if (mk === 'Half Day') { half++; continue }
        if (mk === 'Absent' || mk === 'Leave') continue
        if (mk === 'Present' || mk === 'Week Off' || s || sun) { full++; if (!sun && mk !== 'Week Off') daLocal++ }
      }
      const auto = { working_days: full, half_days: half, da_local_days: e.da_local ? daLocal : 0, da_hq_days: 0, da_up_days: 0, km: Math.round(km), incentives: 0, last_month: 0, advance: 0, paid: 0, note: '' }
      const sv = P.get(e.id); const data = sv ? { ...auto, ...JSON.parse(sv.data || '{}') } : auto
      return { emp_id: e.id, emp_code: e.emp_code, name: e.name, designation: e.designation, department: e.department, phone: e.phone, joining_date: e.joining_date, active: !!e.active,
        rates: { fixed: e.salary_inhand || 0, da_local: e.da_local || 0, da_hq: e.da_hq || 0, da_up: e.da_up || 0, mobile: e.mobile_allow || 0, ta: e.ta_rate || 0 },
        auto, data, saved: !!sv, updated_at: sv?.updated_at || null }
    }).sort((a, b) => String(a.emp_code || 'ZZ').localeCompare(String(b.emp_code || 'ZZ')) || a.name.localeCompare(b.name))
  return json({ month: m, days_in_month: dim, rows })
})
on('POST', '/api/admin/payroll', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  if (!/^\d{4}-\d{2}$/.test(b.month || '') || !b.emp_id) throw bad('month / employee?')
  const d = {}; for (const k of PAY_KEYS) if (b[k] !== undefined && b[k] !== '') d[k] = k === 'note' ? String(b[k]).slice(0, 300) : Number(b[k]) || 0
  const old = await env.DB.prepare('SELECT data FROM payroll WHERE emp_id = ? AND month = ?').bind(Number(b.emp_id), b.month).first()
  const merged = { ...(old ? JSON.parse(old.data) : {}), ...d }
  await env.DB.prepare('INSERT INTO payroll (emp_id, month, data, updated_by, updated_at) VALUES (?,?,?,?,?) ON CONFLICT (emp_id, month) DO UPDATE SET data = excluded.data, updated_by = excluded.updated_by, updated_at = excluded.updated_at')
    .bind(Number(b.emp_id), b.month, JSON.stringify(merged), me.id, nowIso()).run()
  // rates are saved on the employee
  const r = b.rates || {}, rp = {}
  for (const [k, col] of [['fixed', 'salary_inhand'], ['da_local', 'da_local'], ['da_hq', 'da_hq'], ['da_up', 'da_up'], ['mobile', 'mobile_allow'], ['ta', 'ta_rate']]) if (r[k] !== undefined && r[k] !== '') rp[col] = Math.max(0, Number(r[k]) || 0)
  if (Object.keys(rp).length) await env.DB.prepare(`UPDATE employees SET ${Object.keys(rp).map((k) => `${k} = ?`).join(', ')} WHERE id = ?`).bind(...Object.values(rp), Number(b.emp_id)).run()
  await audit(env, me.id, 'payroll_edit', 'payroll', `${b.emp_id}:${b.month}`, old ? JSON.parse(old.data) : null, { ...merged, rates: rp })
  return json({ ok: true })
})

// ── Staff / logins ─────────────────────────────────────────────────────────
// ── Training library: Day 1–6 induction files (PDF, mock tests…). HR / Boss upload, every logged-in user opens ──
const TR_KEY = 'training_files'
const TRC_SQL = 'CREATE TABLE IF NOT EXISTS training_chunks (fid TEXT NOT NULL, n INTEGER NOT NULL, data BLOB, PRIMARY KEY (fid, n))'
const trList = async (env) => { const r = await env.DB.prepare('SELECT value FROM app_settings WHERE key = ?').bind(TR_KEY).first(); return r ? JSON.parse(r.value) : [] }
const trSave = (env, L) => env.DB.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(TR_KEY, JSON.stringify(L)).run()
on('GET', '/api/training/files', async (env, req) => { await authUser(env, req); return json({ files: await trList(env) }) })
on('POST', '/api/admin/training/files', async (env, req, url) => {
  const me = await authUser(env, req); needAdmin(me)
  const dq = Number(url.searchParams.get('day')), day = Number.isFinite(dq) ? Math.max(0, Math.min(6, Math.round(dq))) : 1 // 0 = Library
  const name = String(url.searchParams.get('name') || 'file').replace(/[^\w .()\-]/g, '_').slice(0, 120)
  const mime = (req.headers.get('content-type') || 'application/octet-stream').slice(0, 100)
  const bytes = new Uint8Array(await req.arrayBuffer())
  if (!bytes.length) throw bad('Empty file')
  if (bytes.length > 25 * 1024 * 1024) throw bad('File too large (max 25 MB)')
  const id = 't' + Date.now() + Math.floor(Math.random() * 1000)
  const key = `training/day${day}/${id}-${name.replace(/\s+/g, '_')}`
  let store = 'sb'
  try { await saveFile(env, key, bytes, mime) } catch (e) {
    // Supabase refused → keep the file in our own database, split into 1.5 MB pieces
    store = 'db'
    await env.DB.prepare(TRC_SQL).run()
    const CH = 1_500_000
    for (let n = 0, o = 0; o < bytes.length; n++, o += CH) await env.DB.prepare('INSERT OR REPLACE INTO training_chunks (fid, n, data) VALUES (?, ?, ?)').bind(id, n, bytes.slice(o, o + CH)).run()
  }
  const L = await trList(env)
  const f = { id, day, name, size: bytes.length, mime, key, store, at: nowIso(), by: me.name }
  L.push(f); await trSave(env, L)
  await audit(env, me.id, 'training_upload', 'training', id, null, { day, name })
  return json({ ok: true, file: f })
})
on('GET', '/api/training/files/:id', async (env, req, url, p) => {
  await authUser(env, req)
  const f = (await trList(env)).find((x) => x.id === p.id)
  if (!f) throw new HttpError(404, 'File not found')
  let body
  if (f.store === 'db') {
    const parts = (await env.DB.prepare('SELECT data FROM training_chunks WHERE fid = ? ORDER BY n').bind(f.id).all()).results.map((r) => new Uint8Array(r.data))
    if (!parts.length) throw new HttpError(404, 'File not found in storage')
    body = new Uint8Array(parts.reduce((a, b) => a + b.length, 0)); let o = 0; for (const p2 of parts) { body.set(p2, o); o += p2.length }
  } else { const o = await readFile(env, f.key); if (!o) throw new HttpError(404, 'File not found in storage'); body = o.body }
  return new Response(body, { headers: { 'Content-Type': f.mime || o.mime, 'Content-Disposition': `inline; filename="${f.name.replace(/"/g, '')}"`, 'Cache-Control': 'private, max-age=3600' } })
})
// ── Task files (anyone logged in can attach to a task; everyone on the task can open them) ──
const TF_SQL = 'CREATE TABLE IF NOT EXISTS task_files (id TEXT PRIMARY KEY, task TEXT, name TEXT, size INTEGER, mime TEXT, key TEXT, store TEXT, at TEXT, by_name TEXT)'
on('POST', '/api/task-files', async (env, req, url) => {
  const me = await authUser(env, req)
  const task = String(url.searchParams.get('task') || '').slice(0, 80)
  const name = String(url.searchParams.get('name') || 'file').replace(/[^\w .()\-]/g, '_').slice(0, 120)
  const mime = (req.headers.get('content-type') || 'application/octet-stream').slice(0, 100)
  const bytes = new Uint8Array(await req.arrayBuffer())
  if (!bytes.length) throw bad('Empty file')
  if (bytes.length > 25 * 1024 * 1024) throw bad('File too large (max 25 MB)')
  const id = 'f' + Date.now() + Math.floor(Math.random() * 1000)
  const key = `tasks/${id}-${name.replace(/\s+/g, '_')}`
  let store = 'sb'
  try { await saveFile(env, key, bytes, mime) } catch (e) {
    store = 'db'
    await env.DB.prepare(TRC_SQL).run()
    const CH = 1_500_000
    for (let n = 0, o = 0; o < bytes.length; n++, o += CH) await env.DB.prepare('INSERT OR REPLACE INTO training_chunks (fid, n, data) VALUES (?, ?, ?)').bind(id, n, bytes.slice(o, o + CH)).run()
  }
  await env.DB.prepare(TF_SQL).run()
  await env.DB.prepare('INSERT INTO task_files (id, task, name, size, mime, key, store, at, by_name) VALUES (?,?,?,?,?,?,?,?,?)').bind(id, task, name, bytes.length, mime, key, store, nowIso(), me.name || '').run()
  return json({ ok: true, file: { id, name, size: bytes.length, mime } })
})
on('GET', '/api/task-files/:id', async (env, req, url, p) => {
  await authUser(env, req)
  await env.DB.prepare(TF_SQL).run()
  const f = await env.DB.prepare('SELECT * FROM task_files WHERE id = ?').bind(p.id).first()
  if (!f) throw new HttpError(404, 'File not found')
  let body
  if (f.store === 'db') {
    const parts = (await env.DB.prepare('SELECT data FROM training_chunks WHERE fid = ? ORDER BY n').bind(f.id).all()).results.map((r) => new Uint8Array(r.data))
    if (!parts.length) throw new HttpError(404, 'File not found in storage')
    body = new Uint8Array(parts.reduce((a, b) => a + b.length, 0)); let o = 0; for (const p2 of parts) { body.set(p2, o); o += p2.length }
  } else { const o = await readFile(env, f.key); if (!o) throw new HttpError(404, 'File not found in storage'); body = o.body }
  return new Response(body, { headers: { 'Content-Type': f.mime || 'application/octet-stream', 'Content-Disposition': `inline; filename="${String(f.name).replace(/"/g, '')}"`, 'Cache-Control': 'private, max-age=3600' } })
})
// ── 2 Jan 2027 (Darshan): Daily reports — CSE end-of-day report (Neetu, Balaji, Imran, Mohin) and HR recruiter report
// (Snehal B). Staff save / edit only their own; Darshan sir and Nameera (boss) read everyone's and edit the CSE lead stages.
const EOD_SQL = 'CREATE TABLE IF NOT EXISTS daily_reports (id TEXT PRIMARY KEY, emp_id INTEGER NOT NULL, kind TEXT NOT NULL, date TEXT NOT NULL, data TEXT NOT NULL, at TEXT NOT NULL)'
const eodBoss = (me) => /^(darshan|nameera|namira)\b/i.test(String(me.name || '')) // only Darshan sir and Nameera see everyone's reports (not other boss-role logins)
const EOD_KINDS = ['cse', 'hr']
on('GET', '/api/eod', async (env, req) => {
  const me = await authUser(env, req); await env.DB.prepare(EOD_SQL).run()
  const u = new URL(req.url), from = String(u.searchParams.get('from') || '0000'), to = String(u.searchParams.get('to') || '9999')
  const all = eodBoss(me) && u.searchParams.get('all') === '1'
  const q = all ? env.DB.prepare('SELECT r.*, e.name AS emp_name FROM daily_reports r LEFT JOIN employees e ON e.id = r.emp_id WHERE r.date >= ? AND r.date <= ? ORDER BY r.date DESC, r.at DESC LIMIT 2000').bind(from, to)
    : env.DB.prepare('SELECT r.*, ? AS emp_name FROM daily_reports r WHERE r.emp_id = ? AND r.date >= ? AND r.date <= ? ORDER BY r.date DESC LIMIT 400').bind(me.name, me.id, from, to)
  const { results } = await q.all()
  const cfg = await env.DB.prepare('SELECT value FROM app_settings WHERE key = ?').bind('eod_cfg').first()
  return json({ rows: results.map((r) => ({ id: r.id, emp_id: r.emp_id, emp: r.emp_name || '', kind: r.kind, date: r.date, at: r.at, data: (() => { try { return JSON.parse(r.data) } catch { return {} } })() })), cfg: cfg ? JSON.parse(cfg.value) : {}, boss: eodBoss(me) })
})
on('POST', '/api/eod', async (env, req) => {
  const me = await authUser(env, req); await env.DB.prepare(EOD_SQL).run(); const b = await body(req)
  const kind = String(b.kind || ''), date = String(b.date || '')
  if (!EOD_KINDS.includes(kind)) throw new HttpError(400, 'Unknown report')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > istDate()) throw new HttpError(400, 'Choose a date that is today or earlier')
  const data = JSON.stringify(b.data || {}); if (data.length > 20000) throw new HttpError(400, 'Report is too long')
  const id = me.id + ':' + kind + ':' + date
  await env.DB.prepare('INSERT INTO daily_reports (id, emp_id, kind, date, data, at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, at = excluded.at').bind(id, me.id, kind, date, data, nowIso()).run()
  return json({ ok: true, id })
})
on('POST', '/api/eod/cfg', async (env, req) => {
  const me = await authUser(env, req); if (!eodBoss(me)) throw new HttpError(403, 'Only Darshan sir and Nameera can change the report')
  const b = await body(req), stages = (Array.isArray(b.stages) ? b.stages : []).slice(0, 20).map((x) => ({ id: String(x.id || '').slice(0, 12), label: String(x.label || '').slice(0, 40), off: !!x.off })).filter((x) => x.id && x.label)
  await env.DB.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind('eod_cfg', JSON.stringify({ stages })).run()
  return json({ ok: true })
})
// ── Employee documents: offer letter, appointment letter, Aadhaar, PAN, other. HR / Boss only (never shown to staff) ──
const ED_KEY = 'emp_docs'
const EDC_SQL = 'CREATE TABLE IF NOT EXISTS emp_doc_chunks (fid TEXT NOT NULL, n INTEGER NOT NULL, data BLOB, PRIMARY KEY (fid, n))'
const edList = async (env) => { const r = await env.DB.prepare('SELECT value FROM app_settings WHERE key = ?').bind(ED_KEY).first(); return r ? JSON.parse(r.value) : [] }
const edSave = (env, L) => env.DB.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(ED_KEY, JSON.stringify(L)).run()
const ED_KINDS = ['offer', 'appt', 'exp', 'appr', 'desig', 'reliev', 'hrl', 'aadhaar', 'pan', 'bank', 'photo', 'edu', 'other']
// 28 Dec (Darshan): employee documents — only Darshan sir and Nameera
const needDocs = (me) => { if (!(me.role === 'boss' || /^(darshan|nameera)\b/i.test(String(me.name || '')))) throw new HttpError(403, 'Only Darshan sir and Nameera can see employee documents') }
on('GET', '/api/admin/emp-docs', async (env, req) => { const me = await authUser(env, req); needDocs(me); return json({ docs: await edList(env) }) })
on('POST', '/api/admin/emp-docs', async (env, req, url) => {
  const me = await authUser(env, req); needDocs(me)
  const eid = String(url.searchParams.get('eid') || '').replace(/[^\w-]/g, '').slice(0, 30), kind = String(url.searchParams.get('kind') || 'other')
  if (!eid || !ED_KINDS.includes(kind)) throw bad('Pick the employee and the document type')
  const name = String(url.searchParams.get('name') || 'file').replace(/[^\w .()\-]/g, '_').slice(0, 120)
  const mime = (req.headers.get('content-type') || 'application/octet-stream').slice(0, 100)
  const bytes = new Uint8Array(await req.arrayBuffer())
  if (!bytes.length) throw bad('Empty file')
  if (bytes.length > 15 * 1024 * 1024) throw bad('File too large (max 15 MB)')
  const id = 'd' + Date.now() + Math.floor(Math.random() * 1000), key = `empdocs/${eid}/${id}-${name.replace(/\s+/g, '_')}`
  let store = 'sb'
  try { await saveFile(env, key, bytes, mime) } catch (e) {
    store = 'db'; await env.DB.prepare(EDC_SQL).run()
    const CH = 1_500_000
    for (let n = 0, o = 0; o < bytes.length; n++, o += CH) await env.DB.prepare('INSERT OR REPLACE INTO emp_doc_chunks (fid, n, data) VALUES (?, ?, ?)').bind(id, n, bytes.slice(o, o + CH)).run()
  }
  const L = await edList(env), f = { id, eid, kind, name, size: bytes.length, mime, key, store, at: nowIso(), by: me.name }
  L.push(f); await edSave(env, L)
  await audit(env, me.id, 'emp_doc_upload', 'employee', eid, null, { kind, name })
  return json({ ok: true, doc: f })
})
on('GET', '/api/admin/emp-docs/:id', async (env, req, url, p) => {
  const me = await authUser(env, req); needDocs(me)
  const f = (await edList(env)).find((x) => x.id === p.id)
  if (!f) throw new HttpError(404, 'File not found')
  let body
  if (f.store === 'db') {
    const parts = (await env.DB.prepare('SELECT data FROM emp_doc_chunks WHERE fid = ? ORDER BY n').bind(f.id).all()).results.map((r) => new Uint8Array(r.data))
    if (!parts.length) throw new HttpError(404, 'File not found in storage')
    body = new Uint8Array(parts.reduce((a, b) => a + b.length, 0)); let o = 0; for (const p2 of parts) { body.set(p2, o); o += p2.length }
  } else { const o = await readFile(env, f.key); if (!o) throw new HttpError(404, 'File not found in storage'); body = o.body }
  return new Response(body, { headers: { 'Content-Type': f.mime || 'application/octet-stream', 'Content-Disposition': `inline; filename="${f.name.replace(/"/g, '')}"`, 'Cache-Control': 'private, no-store' } })
})
on('POST', '/api/admin/emp-docs/:id/delete', async (env, req, url, p) => {
  const me = await authUser(env, req); needDocs(me)
  const L = await edList(env), f = L.find((x) => x.id === p.id)
  if (!f) throw new HttpError(404, 'File not found')
  try { if (f.store === 'db') { await env.DB.prepare(EDC_SQL).run(); await env.DB.prepare('DELETE FROM emp_doc_chunks WHERE fid = ?').bind(f.id).run() } else await deleteFile(env, f.key) } catch {}
  await edSave(env, L.filter((x) => x.id !== p.id))
  await audit(env, me.id, 'emp_doc_delete', 'employee', f.eid, null, { kind: f.kind, name: f.name })
  return json({ ok: true })
})
on('POST', '/api/admin/training/files/:id/delete', async (env, req, url, p) => {
  const me = await authUser(env, req); needAdmin(me)
  const L = await trList(env), f = L.find((x) => x.id === p.id)
  if (!f) throw new HttpError(404, 'File not found')
  try { if (f.store === 'db') { await env.DB.prepare(TRC_SQL).run(); await env.DB.prepare('DELETE FROM training_chunks WHERE fid = ?').bind(f.id).run() } else await deleteFile(env, f.key) } catch {}
  await trSave(env, L.filter((x) => x.id !== p.id))
  await audit(env, me.id, 'training_delete', 'training', p.id, null, { name: f.name })
  return json({ ok: true })
})
on('GET', '/api/admin/employees', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  return json({ employees: (await env.DB.prepare('SELECT * FROM employees ORDER BY active DESC, team, name').all()).results.map((e) => ({ ...pub(e), pw_phone: e.pass_hash === 'phone' })) })
})
function roleAllowed(me, role) {
  if (role === 'developer') return me.role === 'developer'
  if (role === 'boss') return ['boss', 'developer'].includes(me.role)
  return true
}
on('POST', '/api/admin/employees', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  const phone = b.phone ? phone10(b.phone) : ''
  if (phone && phone.length !== 10) throw bad('Mobile must be 10 digits')
  if (!b.name) throw bad('Enter the name')
  if (b.password && String(b.password).length < 6) throw bad('Password must be at least 6 characters')
  // Employee ID: next JD number unless given; login User ID = Employee ID
  let empCode = String(b.emp_code || '').trim().toUpperCase()
  if (!empCode) { const r = await env.DB.prepare("SELECT MAX(CAST(SUBSTR(emp_code, 3) AS INTEGER)) AS n FROM employees WHERE emp_code LIKE 'JD%'").first(); empCode = 'JD' + ((r?.n || 1000) + 1) }
  if (!b.username) b.username = empCode
  const role = b.role || 'employee'
  if (!roleAllowed(me, role)) throw new HttpError(403, 'You cannot give this role')
  // username = नाम से (Atmaram Sambhaji Malik → atmaram), पहले से हो तो atmaram2, atmaram3…
  let username = String(b.username || '').trim().replace(/\s+/g, '')
  if (!username) {
    const base = String(b.name).trim().toLowerCase().split(/\s+/)[0].replace(/[^a-z0-9]/g, '') || 'user'
    username = base
    for (let i = 2; await env.DB.prepare('SELECT 1 FROM employees WHERE username = ? COLLATE NOCASE').bind(username).first(); i++) username = base + i
  }
  if (!/^[a-zA-Z0-9._-]{3,30}$/.test(username)) throw bad('Username can only have English letters/numbers (no spaces)')
  try {
    const sal = b.salary_inhand === '' || b.salary_inhand == null ? null : Math.max(0, Number(b.salary_inhand) || 0)
    await env.DB.prepare("INSERT INTO employees (username, name, phone, pass_hash, role, team, designation, department, work_location, shift_start, shift_end, joining_date, emp_code, salary_inhand, offer_letter, appointment_letter, documents, status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'Active')")
      .bind(username, String(b.name).trim(), phone || null, b.password ? await hashPassword(String(b.password)) : 'phone', role, b.team === 'Warehouse' ? 'Warehouse' : 'Office', b.designation || null, b.department || null, b.work_location || null, b.shift_start || '10:00', b.shift_end || '19:00', b.joining_date || null, empCode, sal, b.offer_letter || null, b.appointment_letter || null, b.documents || null).run()
  } catch (e) { if (/UNIQUE/i.test(String(e))) throw new HttpError(409, 'This username or mobile already exists'); throw e }
  if (b.dob) { try { await env.DB.prepare('UPDATE employees SET dob = ? WHERE username = ? COLLATE NOCASE').bind(String(b.dob).slice(0, 10), username).run() } catch {} }
  await audit(env, me.id, 'employee_create', 'employees', username, null, { username, name: b.name, role, team: b.team })
  try { await amanJoin(env) } catch (e) { console.error('aman join', e?.message) }
  return json({ ok: true, username, emp_code: empCode })
})
// Team directory: upload an Excel / CSV sheet → update or add people (matched by Employee ID, then name)
on('POST', '/api/admin/directory-import', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  const rows = Array.isArray(b.rows) ? b.rows.slice(0, 300) : []
  if (!rows.length) throw bad('No rows found in the sheet')
  let updated = 0, added = 0; const skipped = []
  const t = (x) => (x == null ? '' : String(x).trim())
  for (const r of rows) {
    const code = t(r.emp_code).toUpperCase(), name = t(r.name)
    if (!code && !name) continue
    let e = code ? await env.DB.prepare('SELECT * FROM employees WHERE emp_code = ? COLLATE NOCASE').bind(code).first() : null
    if (!e && name) e = await env.DB.prepare('SELECT * FROM employees WHERE lower(name) = lower(?)').bind(name).first()
    const ph = t(r.phone) ? phone10(t(r.phone)) : ''
    const patch = {}
    if (name) patch.name = name
    if (code) patch.emp_code = code
    for (const k of ['designation', 'department', 'work_location', 'joining_date', 'exit_date', 'offer_letter', 'appointment_letter', 'documents', 'shift_start', 'shift_end']) if (t(r[k])) patch[k] = t(r[k])
    if (t(r.salary_inhand)) patch.salary_inhand = Number(String(r.salary_inhand).replace(/[^\d.]/g, '')) || null
    if (ph.length === 10 && !(await env.DB.prepare('SELECT 1 AS x FROM employees WHERE phone = ? AND id != ?').bind(ph, e?.id ?? 0).first())) patch.phone = ph
    else if (t(r.phone)) skipped.push(`${name || code}: mobile "${t(r.phone)}" not saved`)
    if (t(r.status)) { const st = /drop/i.test(r.status) ? 'Dropped' : /inact|left|exit/i.test(r.status) ? 'Inactive' : 'Active'; patch.status = st; patch.active = st === 'Active' ? 1 : 0 }
    if (!e) {
      if (!name) { skipped.push(`${code}: no name`); continue }
      const c = code || 'JD' + (((await env.DB.prepare("SELECT MAX(CAST(SUBSTR(emp_code, 3) AS INTEGER)) AS n FROM employees WHERE emp_code LIKE 'JD%'").first())?.n || 1000) + 1)
      if (await env.DB.prepare('SELECT 1 AS x FROM employees WHERE username = ? COLLATE NOCASE').bind(c).first()) { skipped.push(`${name}: ID ${c} already used`); continue }
      await env.DB.prepare("INSERT INTO employees (username, name, pass_hash, emp_code, status) VALUES (?, ?, 'phone', ?, 'Active')").bind(c, name, c).run()
      e = await env.DB.prepare('SELECT * FROM employees WHERE username = ?').bind(c).first(); added++
    } else updated++
    if (e.active && patch.active === 0) patch.token_version = e.token_version + 1
    const keys = Object.keys(patch)
    if (keys.length) await env.DB.prepare(`UPDATE employees SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`).bind(...keys.map((k) => patch[k]), e.id).run()
  }
  await audit(env, me.id, 'directory_upload', 'employees', null, null, { rows: rows.length, updated, added })
  return json({ ok: true, updated, added, skipped })
})
on('PATCH', '/api/admin/employees/:id', async (env, req, url, params) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  const e = await env.DB.prepare('SELECT * FROM employees WHERE id = ?').bind(params.id).first()
  if (!e) throw new HttpError(404, 'Not found')
  if (!roleAllowed(me, e.role)) throw new HttpError(403, 'You cannot change this login')
  const patch = {}
  if ('username' in b && b.username) { const u = String(b.username).trim().replace(/\s+/g, ''); if (!/^[a-zA-Z0-9._-]{3,30}$/.test(u)) throw bad('Username can only have English letters/numbers (no spaces)'); patch.username = u }
  if ('phone' in b) { const ph = b.phone ? phone10(b.phone) : ''; if (ph && ph.length !== 10) throw bad('Mobile must be 10 digits'); patch.phone = ph || null }
  if ('phone2' in b) { const ph = b.phone2 ? phone10(b.phone2) : ''; if (ph && ph.length !== 10) throw bad('Second mobile must be 10 digits'); patch.phone2 = ph || null }
  for (const k of ['phone', 'phone2']) if (patch[k]) { const u = await env.DB.prepare('SELECT name FROM employees WHERE id <> ? AND active = 1 AND (phone = ? OR phone2 = ?)').bind(e.id, patch[k], patch[k]).first(); if (u) throw bad('This mobile is already used by ' + u.name) }
  for (const k of ['name', 'designation', 'department', 'work_location', 'shift_start', 'shift_end', 'joining_date', 'exit_date', 'emp_code', 'offer_letter', 'appointment_letter', 'documents', 'dob']) if (k in b) patch[k] = b[k] === '' ? null : b[k]
  if ('salary_inhand' in b) patch.salary_inhand = b.salary_inhand === '' || b.salary_inhand == null ? null : Math.max(0, Number(b.salary_inhand) || 0)
  if ('status' in b && Number(params.id) !== me.id) {
    const st = ['Active', 'Inactive', 'Dropped'].includes(b.status) ? b.status : 'Active'
    patch.status = st; patch.active = st === 'Active' ? 1 : 0
    if (st !== 'Active' && e.active) patch.token_version = (patch.token_version ?? e.token_version) + 1
  }
  if ('team' in b) patch.team = b.team === 'Warehouse' ? 'Warehouse' : 'Office'
  if ('live_track' in b) patch.live_track = b.live_track ? 1 : 0
  if ('role' in b && b.role !== e.role) {
    if (Number(params.id) === me.id) throw bad('You cannot change your own role')
    if (!roleAllowed(me, b.role)) throw new HttpError(403, 'You cannot give this role')
    patch.role = b.role; patch.token_version = e.token_version + 1
  }
  if ('active' in b && Number(params.id) !== me.id) { patch.active = b.active ? 1 : 0; if (!b.active) patch.token_version = (patch.token_version ?? e.token_version) + 1 }
  if (b.new_password) { if (String(b.new_password).length < 6) throw bad('Password must be at least 6 characters'); patch.pass_hash = await hashPassword(String(b.new_password)); patch.token_version = (patch.token_version ?? e.token_version) + 1 }
  if (b.password_phone) patch.pass_hash = 'phone'
  if (b.unlink_device) patch.device_id = null
  const keys = Object.keys(patch)
  if (!keys.length) return json({ ok: true })
  await env.DB.prepare(`UPDATE employees SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`).bind(...keys.map((k) => patch[k]), e.id).run()
  const safe = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'pass_hash'))
  await audit(env, me.id, 'employee_update', 'employees', e.id, safe(Object.fromEntries(keys.map((k) => [k, e[k]]))), { ...safe(patch), ...(b.new_password ? { password: 'reset' } : b.password_phone ? { password: 'mobile number' } : {}) })
  try { await amanJoin(env) } catch (e) { console.error('aman join', e?.message) }
  return json({ ok: true })
})

// ── Developer: पुराने tracker का data import (दोबारा चलाना safe — legacy_id/client_id से duplicate नहीं) ──
// One-time import window: /api/setup/import बिना login चलता है जब तक 'legacy_import_done' set नहीं होता.
// kind:'done' भेजते ही हमेशा के लिए बंद. उसके बाद सिर्फ developer login से /api/dev/import.
on('POST', '/api/setup/import', async (env, req) => {
  const done = await env.DB.prepare("SELECT 1 AS x FROM app_settings WHERE key = 'legacy_import2_done'").first()
  if (done) throw new HttpError(403, 'Import window closed')
  const b = await body(req)
  if (b.kind === 'done') {
    await env.DB.prepare("INSERT OR IGNORE INTO app_settings (key, value) VALUES ('legacy_import2_done', ?)").bind(nowIso()).run()
    await audit(env, null, 'legacy_import_done', 'app_settings', null, null, null)
    return json({ ok: true, closed: true })
  }
  return importRows(env, b)
})
// पुराने modules का one-time import (अलग window — 'legacy_modules_done')
on('POST', '/api/setup/import-modules', async (env, req) => {
  if (await env.DB.prepare("SELECT 1 AS x FROM app_settings WHERE key = 'legacy_modules_done'").first()) throw new HttpError(403, 'Import window closed')
  const b = await body(req)
  if (b.kind === 'done') {
    await env.DB.prepare("INSERT OR IGNORE INTO app_settings (key, value) VALUES ('legacy_modules_done', ?)").bind(nowIso()).run()
    await audit(env, null, 'legacy_modules_done', 'app_settings', null, null, null)
    return json({ ok: true, closed: true })
  }
  if (b.kind !== 'legacy') throw bad('kind must be legacy')
  return importRows(env, b)
})

// ── Old data (पुराने system के modules) ─────────────────────────────────────────
// Boss/Developer: सब modules. HR: HR वाले modules (finance/P&L नहीं). दोनों नया record जोड़ और बदल सकते हैं (audit के साथ).
const HR_TABLES = new Set(['jdw_acc', 'jdw_tx', 'hr_companies', 'hr_employees', 'hr_invoices', 'hr_invoice_lines', 'hr_activity_log', 'salary_records', 'notices', 'notice_reads', 'daily_reports', 'day_entries', 'tasks', 'task_checklist', 'task_events', 'task_comments', 'projects', 'project_members', 'expense_claims', 'employee_desks', 'desks', 'quiz_attempts', 'salary_slips'])
// 16 Dec: raw task rows only for Darshan / Nameera (task visibility rule)
const canTable = (me, tbl) => (/^(tasks|task_checklist)$/.test(tbl) ? (me.role === 'boss' || /^\W*(darshan|nameera|namira)/i.test(String(me.name || '').trim())) : true) && (['boss', 'developer'].includes(me.role) || (me.role === 'hr' && HR_TABLES.has(tbl)))
on('GET', '/api/legacy/tables', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const { results } = await env.DB.prepare('SELECT tbl, count(*) AS n FROM legacy_records GROUP BY tbl ORDER BY tbl').all()
  return json({ tables: results.filter((t) => canTable(me, t.tbl)) })
})
on('GET', '/api/legacy/rows', async (env, req, url) => {
  const me = await authUser(env, req); needAdmin(me)
  const tbl = url.searchParams.get('tbl') || ''
  if (!canTable(me, tbl)) throw new HttpError(403, 'This data is not for you')
  const q = (url.searchParams.get('q') || '').trim()
  const offset = Math.max(0, Number(url.searchParams.get('offset')) || 0)
  const limit = Math.min(1000, Math.max(1, Number(url.searchParams.get('limit')) || 200))
  const where = q ? 'tbl = ? AND data LIKE ?' : 'tbl = ?'
  const args = q ? [tbl, `%${q}%`] : [tbl]
  const total = (await env.DB.prepare(`SELECT count(*) AS n FROM legacy_records WHERE ${where}`).bind(...args).first()).n
  const { results } = await env.DB.prepare(`SELECT legacy_id, data FROM legacy_records WHERE ${where} ORDER BY CASE WHEN legacy_id LIKE 'n%' THEN 1 ELSE 0 END DESC, legacy_id DESC, CAST(legacy_id AS INTEGER) DESC LIMIT ? OFFSET ?`).bind(...args, limit, offset).all()
  return json({ tbl, total, offset, rows: results.map((r) => ({ ...JSON.parse(r.data), _rid: r.legacy_id })) })
})
const cleanData = (d) => {
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw bad('data?')
  const o = {}
  for (const [k, v] of Object.entries(d)) { if (k === '_rid' || !/^[A-Za-z0-9_]{1,40}$/.test(k)) continue; o[k] = v === '' ? null : v }
  const t = JSON.stringify(o); if (t.length > 20000) throw bad('Record too large')
  return o
}
on('POST', '/api/ai/crm', async (env, req) => {
  await authUser(env, req)
  try { return json(await crmAi(env, await body(req))) } catch (e) { console.error('crm-ai', e?.message); const st = e.status && e.status !== 500 ? e.status : 502; throw new HttpError(st, String(e?.message || 'AI failed').slice(0, 220)) }
})
on('POST', '/api/ai/ask', async (env, req) => {
  await authUser(env, req)
  try { return json(await aiAsk(env, await body(req))) } catch (e) { console.error('ai-ask', e?.message); const st = e.status && e.status !== 500 ? e.status : 502; throw new HttpError(st, String(e?.message || 'AI failed').slice(0, 220)) }
})
on('POST', '/api/ai/stt', async (env, req) => {
  await authUser(env, req)
  try { return json(await aiStt(env, await body(req))) } catch (e) { console.error('ai-stt', e?.message); const st = e.status && e.status !== 500 ? e.status : 502; throw new HttpError(st, String(e?.message || 'Could not hear that').slice(0, 220)) }
})
on('POST', '/api/ai/voice-task', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  try { return json(await voiceTask(env, await body(req))) } catch (e) { console.error('voice-task', e?.message); const st = e.status && e.status !== 500 ? e.status : 502; throw new HttpError(st, String(e?.message || 'Voice task failed').slice(0, 220)) }
})

on('POST', '/api/legacy/rows', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  if (!/^[a-z_]{2,40}$/.test(b.tbl || '') || !canTable(me, b.tbl)) throw new HttpError(403, 'This data is not for you')
  const id = 'n' + Date.now() + Math.floor(Math.random() * 1000)
  const d = { ...cleanData(b.data), id, createdAt: nowIso(), createdBy_name: me.name }
  await env.DB.prepare('INSERT INTO legacy_records (tbl, legacy_id, data) VALUES (?, ?, ?)').bind(b.tbl, id, JSON.stringify(d)).run()
  await audit(env, me.id, 'record_add', b.tbl, id, null, d); dropCache()
  return json({ ok: true, id })
})
on('PATCH', '/api/legacy/rows', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  if (!canTable(me, b.tbl || '')) throw new HttpError(403, 'This data is not for you')
  const old = await env.DB.prepare('SELECT data FROM legacy_records WHERE tbl = ? AND legacy_id = ?').bind(b.tbl, String(b.id)).first()
  if (!old) throw new HttpError(404, 'Record not found')
  const prev = JSON.parse(old.data)
  const d = { ...prev, ...cleanData(b.data), id: prev.id, updatedAt: nowIso(), updatedBy_name: me.name }
  await env.DB.prepare('UPDATE legacy_records SET data = ? WHERE tbl = ? AND legacy_id = ?').bind(JSON.stringify(d), b.tbl, String(b.id)).run()
  await audit(env, me.id, 'record_edit', b.tbl, String(b.id), prev, d); dropCache()
  return json({ ok: true })
})


// ── Communication: companies / CRMs added from the panel (everyone reads, admins write) ──
on('GET', '/api/cm/lines', async (env, req) => {
  await authUser(env, req)
  const { results } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'cm_lines'").all()
  return json({ lines: results.map((r) => JSON.parse(r.data)).filter((l) => !l.deleted) })
})
on('POST', '/api/cm/lines', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req), l = b.line || {}
  if (!/^x[a-z0-9]{3,20}$/.test(l.k || '') || !l.n) throw bad('line?')
  const t = JSON.stringify({ ...l, updatedBy: me.name, updatedAt: nowIso() }); if (t.length > 20000) throw bad('Too large')
  const old = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'cm_lines' AND legacy_id = ?").bind(l.k).first()
  if (old) await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'cm_lines' AND legacy_id = ?").bind(t, l.k).run()
  else await env.DB.prepare("INSERT INTO legacy_records (tbl, legacy_id, data) VALUES ('cm_lines', ?, ?)").bind(l.k, t).run()
  await audit(env, me.id, l.deleted ? 'cm_line_remove' : 'cm_line_save', 'cm_lines', l.k, old ? JSON.parse(old.data) : null, JSON.parse(t)); dropCache()
  return json({ ok: true })
})

// ── CRM connections: API keys / tokens for WhatsApp, calling, Meta, Google Ads, JustDial, IndiaMART …
// Admins write. Secrets are never sent back to the browser — reads return only which fields are filled (last 4 characters).
const CM_KEY_TYPES = /^(wa|call|meta|igdm|gads|web|jd|im|mail)$/
on('GET', '/api/cm/keys', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'cm_keys'").all()
  const out = {}
  results.forEach((r) => { const d = JSON.parse(r.data); out[r.legacy_id] = { at: d.at, by: d.by, f: Object.fromEntries(Object.entries(d.s || {}).filter(([, v]) => v).map(([k, v]) => [k, '••••' + String(v).slice(-4)])) } })
  return json({ keys: out })
})
on('POST', '/api/cm/keys', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req)
  if (!/^[a-z0-9:_-]{2,40}$/i.test(b.co || '') || !CM_KEY_TYPES.test(b.type || '')) throw bad('co / type?')
  const id = b.co + ':' + b.type
  const old = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'cm_keys' AND legacy_id = ?").bind(id).first()
  const prev = old ? JSON.parse(old.data) : { s: {} }
  const s = { ...(prev.s || {}) }
  Object.entries(b.secrets || {}).forEach(([k, v]) => { if (/^[a-z0-9_]{1,30}$/i.test(k) && typeof v === 'string' && v.length <= 2000) { if (v === '') delete s[k]; else s[k] = v } })
  const t = JSON.stringify({ s, at: nowIso(), by: me.name })
  if (old) await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'cm_keys' AND legacy_id = ?").bind(t, id).run()
  else await env.DB.prepare("INSERT INTO legacy_records (tbl, legacy_id, data) VALUES ('cm_keys', ?, ?)").bind(id, t).run()
  await audit(env, me.id, 'cm_keys_save', 'cm_keys', id, null, { fields: Object.keys(s) })
  return json({ ok: true, fields: Object.keys(s) })
})

// ── JDAC Studios: creative library (crl), IT projects (itp), campaign plans (pmp) ──
// everyone signed in reads; library = admins + Swapnil write; IT projects / campaign plans = admins + studios team write
const ST_KINDS = { wacc: /^$/, crl: /^(swapnil|om parvate|himanshu)\b/i, itp: /^(swapnil|om parvate|himanshu)\b/i, pmp: /^(swapnil|om parvate|himanshu)\b/i }
const stCanWrite = (me, kind) => ADMIN_ROLES.includes(me.role) || ST_KINDS[kind].test(String(me.name || '').trim())
on('GET', '/api/studio', async (env, req, url) => {
  await authUser(env, req)
  const kind = url.searchParams.get('kind') || ''
  if (!ST_KINDS[kind]) throw bad('kind?')
  const { results } = await env.DB.prepare('SELECT data FROM legacy_records WHERE tbl = ?').bind('st_' + kind).all()
  return json({ rows: results.map((r) => JSON.parse(r.data)).filter((r) => !r.deleted) })
})
on('POST', '/api/studio', async (env, req) => {
  const me = await authUser(env, req), b = await body(req), kind = String(b.kind || ''), r = b.row || {}
  if (!ST_KINDS[kind]) throw bad('kind?')
  if (!stCanWrite(me, kind)) throw new HttpError(403, 'Not allowed')
  if (!/^[a-z0-9]{4,24}$/i.test(r.id || '')) throw bad('id?')
  if (r.thumb && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(r.thumb)) throw bad('thumb?')
  const t = JSON.stringify({ ...r, updatedBy: me.name, updatedAt: nowIso() }); if (t.length > 90000) throw bad('Too large')
  const tbl = 'st_' + kind, old = await env.DB.prepare('SELECT data FROM legacy_records WHERE tbl = ? AND legacy_id = ?').bind(tbl, r.id).first()
  if (old) await env.DB.prepare('UPDATE legacy_records SET data = ? WHERE tbl = ? AND legacy_id = ?').bind(t, tbl, r.id).run()
  else await env.DB.prepare('INSERT INTO legacy_records (tbl, legacy_id, data) VALUES (?, ?, ?)').bind(tbl, r.id, t).run()
  if (r.deleted && kind === 'crl') await env.DB.prepare("DELETE FROM legacy_records WHERE tbl = 'st_img' AND legacy_id = ?").bind(r.id).run()
  await audit(env, me.id, r.deleted ? 'studio_remove' : 'studio_save', tbl, r.id, null, null)
  return json({ ok: true })
})
on('GET', '/api/studio/img', async (env, req, url) => {
  await authUser(env, req)
  const row = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'st_img' AND legacy_id = ?").bind(url.searchParams.get('id') || '').first()
  return json({ img: row ? JSON.parse(row.data).img : '' })
})
on('POST', '/api/studio/img', async (env, req) => {
  const me = await authUser(env, req), b = await body(req), id = String(b.id || ''), img = String(b.img || '')
  if (!stCanWrite(me, 'crl')) throw new HttpError(403, 'Not allowed')
  if (!/^[a-z0-9]{4,24}$/i.test(id)) throw bad('id?')
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(img) || img.length > 900000) throw bad('Image too large or not an image')
  const t = JSON.stringify({ img }), old = await env.DB.prepare("SELECT 1 FROM legacy_records WHERE tbl = 'st_img' AND legacy_id = ?").bind(id).first()
  if (old) await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'st_img' AND legacy_id = ?").bind(t, id).run()
  else await env.DB.prepare("INSERT INTO legacy_records (tbl, legacy_id, data) VALUES ('st_img', ?, ?)").bind(id, t).run()
  return json({ ok: true })
})

// ── Command Centre (Boss / Developer) + company pages ─────────────────────────
const cargoCses = async (env) => (await env.DB.prepare("SELECT e.id, e.name, e.legacy_id, e.team FROM desk_access a JOIN desks d ON d.id = a.desk_id JOIN employees e ON e.id = a.emp_id WHERE d.module = 'cargo' AND a.enabled = 1 AND e.active = 1 ORDER BY e.name").all()).results
const myDesks = async (env, id) => (await env.DB.prepare('SELECT d.* FROM desk_access a JOIN desks d ON d.id = a.desk_id WHERE a.emp_id = ? AND a.enabled = 1 AND d.active = 1 ORDER BY d.company, d.id').bind(id).all()).results
const activeEmps = async (env) => (await env.DB.prepare('SELECT id, name, team, role, designation, legacy_id, active FROM employees').all()).results
on('GET', '/api/cc/home', async (env, req, url) => {
  const me = await authUser(env, req); needAdmin(me)
  if (me.role === 'hr') throw new HttpError(403, 'Boss / Developer only')
  const [D, emps] = await Promise.all([loadAll(env), activeEmps(env)])
  const range = ['today', 'week', 'month'].includes(url.searchParams.get('range')) ? url.searchParams.get('range') : 'month'
  return json(homeSummary(D, emps, istDate(), range, url.searchParams.get('company') || 'All', await cargoCses(env)))
})
on('GET', '/api/cc/company', async (env, req, url) => {
  const me = await authUser(env, req); needAdmin(me)
  if (me.role === 'hr') throw new HttpError(403, 'Boss / Developer only')
  const name = url.searchParams.get('name') || ''
  if (!COMPANIES.includes(name)) throw bad('company?')
  const [D, emps] = await Promise.all([loadAll(env), activeEmps(env)])
  const range = ['today', 'week', 'month'].includes(url.searchParams.get('range')) ? url.searchParams.get('range') : 'month'
  const { results: desks } = await env.DB.prepare("SELECT d.id, d.name, d.icon, d.description, d.kind, d.module, (SELECT COUNT(*) FROM desk_access a JOIN employees e ON e.id = a.emp_id WHERE a.desk_id = d.id AND a.enabled = 1 AND e.active = 1) people FROM desks d WHERE d.company = ? AND d.active = 1 ORDER BY d.kind = 'later', d.id").bind(name).all()
  return json(companyPage(D, emps, istDate(), name, range, desks, await cargoCses(env)))
})
// Chat groups: 📢 Announcements (सब देखते हैं, सिर्फ admin लिखते हैं), 💬 General, हर project
const projectIdsOf = (D, e) => new Set(D.project_members.filter((m) => (e.legacy_id != null && String(m.personId) === String(e.legacy_id)) || String(m.emp_id || '') === String(e.id)).map((m) => String(m.projectId)))
on('GET', '/api/cc/chat', async (env, req, url) => {
  const me = await authUser(env, req)
  const D = await loadAll(env)
  let group = url.searchParams.get('group') || 'general'
  // employees only see project groups they are members of; Boss / HR / Developer see all.
  // ?as=<employee id> (admins only) shows exactly the groups that employee sees — read-only preview.
  const asId = ADMIN_ROLES.includes(me.role) && url.searchParams.get('as') ? Number(url.searchParams.get('as')) : null
  const viewer = asId ? (await env.DB.prepare('SELECT * FROM employees WHERE id = ?').bind(asId).first()) || me : me
  const seeAll = ADMIN_ROLES.includes(viewer.role)
  const mine = projectIdsOf(D, viewer)
  const projects = D.projects.filter((p) => !/archiv|closed/i.test(String(p.status)) && (seeAll || mine.has(String(p.id)))).map((p) => ({ id: String(p.id), name: p.name }))
  if (!['ann', 'general'].includes(group) && !projects.some((p) => p.id === group)) { if (asId) group = 'general'; else throw new HttpError(403, 'You are not in this project group') }
  const groups = [{ id: 'ann', name: 'Announcements', icon: '📢', everyone: true }, { id: 'general', name: 'General', icon: '💬' }, ...projects.map((p) => ({ ...p, icon: '📁' }))]
  const inGroup = (m) => (group === 'ann' ? m.channel === 'ann' : group === 'general' ? m.channel !== 'ann' && !m.projectId : m.channel !== 'ann' && String(m.projectId || '') === group)
  const msgs = D.chat_messages.filter((m) => (!m.deletedAt || m.deletedAt === 'None') && inGroup(m)).sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt))).slice(-200)
  const counts = {}; for (const m of D.chat_messages) { const k = m.channel === 'ann' ? 'ann' : m.projectId ? String(m.projectId) : 'general'; counts[k] = (counts[k] || 0) + 1 }
  return json({ me: me.name, me_id: me.id, can_announce: ADMIN_ROLES.includes(me.role), viewing_as: asId ? viewer.name : null, group, groups: groups.map((g) => ({ ...g, count: counts[g.id] || 0 })),
    messages: msgs.map((m) => ({ id: m._rid, sender: m.senderName, sender_emp: m.emp_id || null, body: m.body, kind: m.kind || 'text', file: m.fileId || null, file_name: m.fileName || null, file_mime: m.fileMime || null, file_size: m.fileSize || null, at: m.createdAt })) })
})
on('POST', '/api/cc/chat', async (env, req) => {
  const me = await authUser(env, req); const b = await body(req)
  const group = String(b.group || 'general')
  if (group === 'ann' && !ADMIN_ROLES.includes(me.role)) throw new HttpError(403, 'Only Boss / HR can post in Announcements')
  if (!['ann', 'general'].includes(group) && !ADMIN_ROLES.includes(me.role) && !projectIdsOf(await loadAll(env), me).has(group)) throw new HttpError(403, 'You are not in this project group')
  const text = String(b.body || '').replace(/\r/g, '').trim().slice(0, 4000)
  let file = null
  if (b.file && b.file.data) {
    const data = String(b.file.data)
    if (data.length > 950000) throw bad('File too large — send up to 700 KB')
    const mime = String(b.file.mime || 'application/octet-stream').slice(0, 80), name = String(b.file.name || 'file').slice(0, 120)
    const r = await env.DB.prepare('INSERT INTO chat_files (name, mime, size, data, by_emp) VALUES (?,?,?,?,?) RETURNING id').bind(name, mime, Math.round(data.length * 0.75), data, me.id).first()
    file = { id: r.id, name, mime, size: Math.round(data.length * 0.75) }
  }
  if (!text && !file) throw bad('Write a message')
  const id = 'n' + Date.now() + Math.floor(Math.random() * 1000)
  const kind = file ? (b.kind === 'voice' ? 'voice' : 'file') : 'text'
  const d = { id, projectId: group !== 'ann' && group !== 'general' ? (Number(group) || group) : null, channel: group === 'ann' ? 'ann' : null, senderId: me.legacy_id || null, senderName: me.name, body: text, kind,
    fileId: file?.id || null, fileName: file?.name || null, fileMime: file?.mime || null, fileSize: file?.size || null, createdAt: nowLocal(), emp_id: me.id }
  await env.DB.prepare('INSERT INTO legacy_records (tbl, legacy_id, data) VALUES (?, ?, ?)').bind('chat_messages', id, JSON.stringify(d)).run()
  dropCache()
  // WhatsApp-style alert to everyone in this chat (not the sender): own "Chat messages" channel, stacked per chat
  try {
    const { results: E } = await env.DB.prepare('SELECT id, legacy_id, role FROM employees WHERE active = 1 AND id != ?').bind(me.id).all()
    let to = E
    if (!['ann', 'general'].includes(group)) { const D2 = await loadAll(env); to = E.filter((e) => ADMIN_ROLES.includes(e.role) || projectIdsOf(D2, e).has(group))
      var gname = (D2.projects.find((p) => String(p.id) === group) || {}).name || 'Team' }
    const where = group === 'ann' ? '📢 Announcements' : group === 'general' ? 'General' : gname
    const what = kind === 'voice' ? '🎤 Voice message' : kind === 'file' ? '📎 ' + (file?.name || 'File') + (text ? ' · ' + text : '') : text
    await pushToEmployees(env, to.map((e) => e.id), { title: `${me.name} · ${where}`, body: what.slice(0, 200), data: { tab: 'chat', group }, channel: 'chat_msgs', tag: 'chat-' + group })
  } catch (e) { console.error('chat push', e?.message) }
  return json({ ok: true })
})
on('GET', '/api/cc/chat/file/:id', async (env, req, url, p) => {
  await authUser(env, req)
  const f = await env.DB.prepare('SELECT name, mime, data FROM chat_files WHERE id = ?').bind(Number(p.id)).first()
  if (!f) throw new HttpError(404, 'File not found')
  const bin = Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0))
  return new Response(bin, { headers: { 'Content-Type': f.mime, 'Content-Disposition': `inline; filename="${encodeURIComponent(f.name)}"`, 'Cache-Control': 'private, max-age=86400' } })
})

// ── Employee: home, desks, Cargo Sales desk ─────────────────────────────────
on('GET', '/api/my/home', async (env, req, url) => {
  const me = await authUser(env, req)
  // Boss / HR / Developer can open any employee's page (read-only) with ?as=<id>; employees only ever see their own
  let who = me
  const as = url.searchParams.get('as')
  if (as && ADMIN_ROLES.includes(me.role)) who = await env.DB.prepare('SELECT * FROM employees WHERE id = ?').bind(Number(as)).first() || me
  const out = myHome(await loadAll(env), who, istDate(), await myDesks(env, who.id))
  try { const td = istDate(); const q = (f) => env.DB.prepare('SELECT COALESCE(SUM(amount),0) s, COALESCE(SUM(COALESCE(qty,1)),0) n FROM daily_bookings WHERE emp_id = ? AND date BETWEEN ? AND ?').bind(who.id, f, td).first()
    const [a, m] = await Promise.all([q(td), q(td.slice(0, 8) + '01')]); out.orders = { today_n: a.n, today: a.s, month_n: m.n, month: m.s } } catch { out.orders = { today_n: 0, today: 0, month_n: 0, month: 0 } }
  // CSE / logistics staff punch "bookings"; Govaa Bazaar and others punch "orders"
  out.order_word = /govaa/i.test(who.department || '') ? 'order' : /customer success|cse|logistic|operation/i.test(`${who.department || ''} ${who.designation || ''}`) ? 'booking' : 'order'
  if (who !== me) {
    const day = await env.DB.prepare('SELECT start_at, end_at, total_km FROM day_sessions WHERE emp_id = ? AND date = ?').bind(who.id, istDate()).first()
    Object.assign(out, { viewing: true, emp_id: who.id, emp_code: who.emp_code || null, team: who.team, phone: who.phone || null, joining_date: who.joining_date || null, day: day || null })
  }
  return json(out)
})
on('GET', '/api/my/cargo', async (env, req, url) => {
  const me = await authUser(env, req)
  let who = me
  const as = url.searchParams.get('as')
  if (as && ADMIN_ROLES.includes(me.role)) who = await env.DB.prepare('SELECT * FROM employees WHERE id = ?').bind(Number(as)).first() || me
  const [D, emps] = await Promise.all([loadAll(env), activeEmps(env)])
  return json({ for: who.name, ...cargoDesk(D, who, emps, istDate(), await cargoCses(env), ADMIN_ROLES.includes(me.role)) })
})
let legacySeq = 0
const legacyPut = async (env, tbl, d) => {
  // unique even when many rows are added in the same millisecond (retry if a clash still happens)
  for (let i = 0; ; i++) {
    const id = 'n' + Date.now() + String(legacySeq++ % 1000).padStart(3, '0') + Math.floor(Math.random() * 10)
    try { await env.DB.prepare('INSERT INTO legacy_records (tbl, legacy_id, data) VALUES (?, ?, ?)').bind(tbl, id, JSON.stringify({ id, ...d })).run(); dropCache(); return id }
    catch (e) { if (i >= 4 || !/UNIQUE/i.test(String(e && e.message))) throw e }
  }
}
const legacyGet = async (env, tbl, id) => {
  const r = await env.DB.prepare('SELECT data FROM legacy_records WHERE tbl = ? AND legacy_id = ?').bind(tbl, String(id)).first()
  return r ? JSON.parse(r.data) : null
}
const legacySet = async (env, tbl, id, d) => { await env.DB.prepare('UPDATE legacy_records SET data = ? WHERE tbl = ? AND legacy_id = ?').bind(JSON.stringify(d), tbl, String(id)).run(); dropCache() }
const nowLocal = () => new Date(Date.now() + 330 * 60000).toISOString().replace('T', ' ').slice(0, 19)
on('POST', '/api/my/lead-log', async (env, req) => {
  const me = await authUser(env, req); const b = await body(req)
  const lead = await legacyGet(env, 'ad_leads', b.leadId); if (!lead) throw new HttpError(404, 'Lead not found')
  const outcome = String(b.outcome || '').slice(0, 60); if (!outcome) throw bad('Choose a result')
  await legacyPut(env, 'cse_call_logs', { personId: me.legacy_id || null, emp_id: me.id, leadId: lead.id, outcome, note: String(b.note || '').slice(0, 500), nextFollowUp: b.next || null, createdAt: nowLocal() })
  const stage = String(b.stage || '').slice(0, 60)
  const upd = { ...lead, lastActivityAt: nowLocal(), updatedAt: nowLocal(), ...(b.next ? { nextFollowUp: b.next } : {}), ...(stage ? { stage, stageChangedAt: nowLocal() } : {}) }
  await legacySet(env, 'ad_leads', b.leadId, upd)
  await audit(env, me.id, 'lead_log', 'ad_leads', String(b.leadId), { stage: lead.stage }, { stage: upd.stage, outcome })
  return json({ ok: true })
})
on('POST', '/api/my/cargo-quote', async (env, req) => {
  const me = await authUser(env, req); const b = await body(req)
  const name = String(b.customerName || '').trim(); if (!name) throw bad('Customer name')
  const L = Number(b.lengthCm) || 0, W = Number(b.breadthCm) || 0, H = Number(b.heightCm) || 0, kg = Number(b.actualKg) || 0
  const vol = Math.round((L * W * H / 5000) * 100) / 100, charge = Math.max(kg, vol), rate = Number(b.rate) || 0
  const id = await legacyPut(env, 'cargo_quotes', { date: istDate(), personId: me.legacy_id || null, emp_id: me.id, cseName: me.name, leadId: b.leadId || null, customerName: name, phone: String(b.phone || ''),
    pickupPincode: String(b.pickupPincode || ''), dropPincode: String(b.dropPincode || ''), actualKg: kg, lengthCm: L, breadthCm: W, heightCm: H, volumetricKg: vol, chargeableKg: charge, rate, total: Math.round(charge * rate), status: 'Sent', createdAt: nowLocal() })
  if (b.leadId) { const l = await legacyGet(env, 'ad_leads', b.leadId); if (l) await legacySet(env, 'ad_leads', b.leadId, { ...l, stage: 'Quotation Sent', lastActivityAt: nowLocal(), stageChangedAt: nowLocal() }) }
  return json({ ok: true, id, volumetricKg: vol, chargeableKg: charge, total: Math.round(charge * rate) })
})
on('POST', '/api/my/cargo-order', async (env, req) => {
  const me = await authUser(env, req); const b = await body(req)
  const name = String(b.customerName || '').trim(); if (!name) throw bad('Customer name')
  const amount = Number(b.amount) || 0; if (amount <= 0) throw bad('Enter amount')
  const vendorCost = Number(b.vendorCost) || 0
  if (vendorCost <= 0) throw bad('Vendor cost is required')
  const markupPct = Math.round(((amount - vendorCost) / vendorCost) * 100)
  const needApproval = amount < vendorCost * 1.4
  const id = await legacyPut(env, 'cargo_orders', { date: istDate(), customerName: name, phone: String(b.phone || ''), mode: String(b.mode || 'Road Cargo'), kg: Number(b.kg) || 0, amount,
    personId: me.legacy_id || null, emp_id: me.id, cseName: me.name, leadId: b.leadId || null, notes: String(b.notes || '').slice(0, 500), pickupAddress: String(b.pickupAddress || ''), consigneeName: String(b.consigneeName || ''),
    vendorName: String(b.vendorName || ''), vendorCost, markupPct, approvalStatus: needApproval ? 'pending' : '', stage: 'Booked', createdAt: nowLocal() })
  if (b.leadId) { const l = await legacyGet(env, 'ad_leads', b.leadId); if (l) await legacySet(env, 'ad_leads', b.leadId, { ...l, stage: 'Booking', converted: 1, revenue: amount, lastActivityAt: nowLocal(), stageChangedAt: nowLocal() }) }
  await audit(env, me.id, 'cargo_order', 'cargo_orders', id, null, { amount, markupPct })
  return json({ ok: true, id, markupPct, pending: needApproval, min_price: Math.ceil(vendorCost * 1.4) })
})
// App installs: every phone reports its model + app version on open; admins see who has which phone/app.
const APPDEV = `CREATE TABLE IF NOT EXISTS app_devices (emp_id INTEGER NOT NULL, device_id TEXT NOT NULL, model TEXT, maker TEXT, os TEXT, os_ver TEXT, apk TEXT, build TEXT, push INTEGER, loc TEXT, first_seen TEXT NOT NULL, last_seen TEXT NOT NULL, PRIMARY KEY (emp_id, device_id))`
on('POST', '/api/app/ping', async (env, req) => {
  const me = await authUser(env, req); const b = await body(req); const c = (v, n = 60) => (v == null ? null : String(v).slice(0, n))
  const dev = c(b.device_id, 100) || 'unknown'; const now = new Date().toISOString()
  await env.DB.prepare(APPDEV).run()
  await env.DB.prepare(`INSERT INTO app_devices (emp_id, device_id, model, maker, os, os_ver, apk, build, push, loc, first_seen, last_seen) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(emp_id, device_id) DO UPDATE SET model=excluded.model, maker=excluded.maker, os=excluded.os, os_ver=excluded.os_ver, apk=excluded.apk, build=excluded.build, push=excluded.push, loc=excluded.loc, last_seen=excluded.last_seen`)
    .bind(me.id, dev, c(b.model), c(b.maker), c(b.os, 20), c(b.os_ver, 20), c(b.apk, 30), c(b.build, 40), b.push == null ? null : (b.push ? 1 : 0), c(b.loc, 20), now, now).run()
  return json({ ok: true })
})
on('GET', '/api/admin/app-installs', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  await env.DB.prepare(APPDEV).run()
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS push_tokens (token TEXT PRIMARY KEY, emp_id INTEGER NOT NULL, platform TEXT, updated_at TEXT NOT NULL)`).run()
  const { results: emps } = await env.DB.prepare("SELECT id, name, emp_code, designation, department, device_id, app_login_at FROM employees WHERE active = 1 ORDER BY name").all()
  const { results: devs } = await env.DB.prepare('SELECT * FROM app_devices ORDER BY last_seen DESC').all()
  const { results: toks } = await env.DB.prepare('SELECT emp_id, COUNT(*) AS n FROM push_tokens GROUP BY emp_id').all()
  const tk = Object.fromEntries(toks.map((t) => [t.emp_id, t.n]))
  return json({ people: emps.map((e) => {
    const d = devs.filter((x) => x.emp_id === e.id && !/^web-/.test(x.device_id))
    return { id: e.id, name: e.name, code: e.emp_code, role: e.designation || e.department || '', linked: !!e.device_id && !/^web-/.test(e.device_id || ''), last_login: e.app_login_at, alerts: !!tk[e.id],
      phones: d.map((x) => ({ model: [x.maker, x.model].filter(Boolean).join(' '), os: x.os_ver ? `Android ${x.os_ver}` : x.os, apk: x.apk, build: x.build, push: x.push, loc: x.loc, last_seen: x.last_seen, first_seen: x.first_seen })) }
  }) })
})
// Phone app registers for instant alerts (Firebase). Test: POST /api/push/test sends one to yourself.
on('POST', '/api/push/register', async (env, req) => {
  const me = await authUser(env, req); const b = await body(req)
  const token = String(b.token || '').trim(); if (token.length < 20 || token.length > 4096) throw bad('token?')
  await savePushToken(env, me.id, token, String(b.platform || 'android').slice(0, 20))
  return json({ ok: true, enabled: !!env.FCM_SERVICE_ACCOUNT })
})
// 15 Dec (Darshan): logging out unlinks this phone / browser, so the next person on it does not get the previous person's alerts
on('POST', '/api/push/forget', async (env, req) => {
  const me = await authUser(env, req); const b = await body(req)
  const token = String(b.token || '').trim()
  if (token) await env.DB.prepare('DELETE FROM push_tokens WHERE token = ? AND emp_id = ?').bind(token, me.id).run()
  const ep = String(b.endpoint || '').trim()
  if (/^https:\/\//.test(ep)) await env.DB.prepare("DELETE FROM push_tokens WHERE platform = 'webpush' AND emp_id = ? AND json_extract(token, '$.endpoint') = ?").bind(me.id, ep).run()
  return json({ ok: true })
})
on('POST', '/api/push/test', async (env, req) => {
  const me = await authUser(env, req)
  const sent = await pushToEmployees(env, [me.id], { title: 'JDAC Tracker', body: 'Alerts are working on this phone ✅' })
  return json({ ok: true, sent, enabled: !!env.FCM_SERVICE_ACCOUNT })
})
// iPhone / browser alerts (Web Push). The app asks for the key, subscribes, and sends the subscription here.
on('GET', '/api/webpush/key', async (env, req) => { await authUser(env, req); return json({ key: (await vapidKeys(env)).pubB64 }) })
on('POST', '/api/webpush/sub', async (env, req) => {
  const me = await authUser(env, req); const b = await body(req); const s = b.sub || {}
  if (!/^https:\/\//.test(String(s.endpoint || '')) || !s.keys || !s.keys.p256dh || !s.keys.auth) throw bad('subscription?')
  const tok = JSON.stringify({ endpoint: String(s.endpoint), keys: { p256dh: String(s.keys.p256dh), auth: String(s.keys.auth) } })
  if (tok.length > 4096) throw bad('subscription too long')
  await savePushToken(env, me.id, tok, 'webpush')
  return json({ ok: true })
})
// In-app alerts (fallback for phones without push): unseen alerts of the last 3 days
on('GET', '/api/alerts', async (env, req) => {
  const me = await authUser(env, req), dev = String(new URL(req.url).searchParams.get('d') || '').slice(0, 100)
  // 28 Dec: this poll also shows HR that the app is open right now (one small write every 2½ minutes at most)
  if (dev) { const now = Date.now(); try { await env.DB.prepare('UPDATE app_devices SET last_seen = ? WHERE emp_id = ? AND device_id = ? AND last_seen < ?').bind(new Date(now).toISOString(), me.id, dev, new Date(now - 150e3).toISOString()).run() } catch { /* */ } }
  return json({ alerts: await inboxList(env, me.id) })
})
// receipt from the phone itself: "this alert reached me" / "it was opened". The key is random and only that phone has it, so no login is needed.
on('POST', '/api/alerts/r', async (env, req) => { const b = await body(req); await inboxReceipt(env, b.k, b.e, b.v); return json({ ok: true }) })
on('GET', '/api/alerts/history', async (env, req) => { const me = await authUser(env, req); return json(await inboxHistory(env, me.id, new URL(req.url).searchParams.get('before'))) })
on('POST', '/api/alerts/seen', async (env, req) => { const me = await authUser(env, req); const b = await body(req); await inboxSeen(env, me.id, b.all ? 'all' : b.ids, b.how); return json({ ok: true }) })
// Employee adds a task for themself (shows in their Tasks and on the admin Kanban)
on('POST', '/api/my/task', async (env, req) => {
  const me = await authUser(env, req); const b = await body(req)
  const title = String(b.title || '').trim().slice(0, 120); if (!title) throw bad('Write the task')
  const D = await loadAll(env)
  const pid = b.project_id && projectIdsOf(D, me).has(String(b.project_id)) ? (Number(b.project_id) || String(b.project_id)) : null
  const id = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: ['High', 'Low'].includes(b.priority) ? b.priority : 'Normal', due: /^\d{4}-\d{2}-\d{2}$/.test(b.due || '') ? b.due : istDate(),
    notes: String(b.notes || '').slice(0, 500), projectId: pid, assigneeId: me.legacy_id ?? null, assignee_emp: me.id, createdAt: nowIso(), createdBy_name: me.name, self_added: true })
  return json({ ok: true, id })
})
// Who is in a project (decides whose chat shows the project group, and "My projects")
on('GET', '/api/admin/project-members', async (env, req, url) => {
  const me = await authUser(env, req); needAdmin(me)
  const pid = String(url.searchParams.get('project') || '')
  const D = await loadAll(env)
  const { results: emps } = await env.DB.prepare('SELECT id, legacy_id FROM employees').all()
  const ms = D.project_members.filter((m) => String(m.projectId) === pid)
  return json({ emp_ids: emps.filter((e) => ms.some((m) => (e.legacy_id != null && String(m.personId) === String(e.legacy_id)) || String(m.emp_id || '') === String(e.id))).map((e) => e.id) })
})
on('POST', '/api/admin/project-members', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req); let pid = String(b.project_id || '')
  if (!pid && b.name) pid = String(await legacyPut(env, 'projects', { name: String(b.name).trim().slice(0, 60), status: 'Active', createdAt: nowIso(), createdBy_name: me.name }))
  if (!pid) throw bad('Project?')
  if (b.name && b.project_id) { const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all(); const row = results.find((r) => String(JSON.parse(r.data).id) === pid); if (row) await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'projects' AND legacy_id = ?").bind(JSON.stringify({ ...JSON.parse(row.data), name: String(b.name).trim().slice(0, 60) }), row.legacy_id).run() }
  // 9 Dec (Darshan): team manager — sees every task of this team
  if ('manager_emp' in b) { const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all(); const row = results.find((r) => String(JSON.parse(r.data).id ?? r.legacy_id) === pid || String(r.legacy_id) === pid)
    if (row) await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'projects' AND legacy_id = ?").bind(JSON.stringify({ ...JSON.parse(row.data), manager_emp: b.manager_emp == null || b.manager_emp === '' ? null : Number(b.manager_emp) }), row.legacy_id).run() }
  const want = new Set((Array.isArray(b.emp_ids) ? b.emp_ids : []).map(Number))
  const { results: emps } = await env.DB.prepare('SELECT id, legacy_id FROM employees').all()
  const { results: rows } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'project_members'").all()
  const have = new Set()
  for (const r of rows) { const m = JSON.parse(r.data); if (String(m.projectId) !== pid) continue
    const e = emps.find((x) => (x.legacy_id != null && String(m.personId) === String(x.legacy_id)) || String(m.emp_id || '') === String(x.id))
    if (e && want.has(e.id) && !have.has(e.id)) have.add(e.id)
    else await env.DB.prepare("DELETE FROM legacy_records WHERE tbl = 'project_members' AND legacy_id = ?").bind(r.legacy_id).run() }
  for (const id of want) if (!have.has(id)) { const e = emps.find((x) => x.id === id); if (e) await legacyPut(env, 'project_members', { projectId: Number(pid) || pid, personId: e.legacy_id ?? null, emp_id: e.id, role: 'Member', createdAt: nowIso() }) }
  dropCache(); await audit(env, me.id, 'project_members', 'project_members', pid, null, { emp_ids: [...want] })
  return json({ ok: true, project_id: pid })
})

on('POST', '/api/my/task-done', async (env, req) => {
  const me = await authUser(env, req); const b = await body(req)
  const t = await legacyGet(env, 'tasks', b.id); if (!t) throw new HttpError(404, 'Task not found')
  if (String(t.assigneeId) !== String(me.legacy_id) && String(t.assignee_emp || '') !== String(me.id) && !ADMIN_ROLES.includes(me.role)) throw new HttpError(403, 'This is not your task')
  await legacySet(env, 'tasks', b.id, { ...t, status: b.done === false ? 'Open' : 'Done', closedAt: b.done === false ? null : nowLocal() })
  return json({ ok: true })
})

registerDesks(on, { authUser, needAdmin, json, body, bad, HttpError, istDate, audit, ADMIN_ROLES, loadAll, dropCache, legacyGet, legacySet, legacyPut, nowLocal })
registerCompanyMail(on, { authUser, json, HttpError })
registerOrders(on, { authUser, json, body, HttpError, ADMIN_ROLES })
registerTrips(on, { authUser, needAdmin, json, body, bad, audit, HttpError })
registerIt(on, { json, body, bad, HttpError, audit, ADMIN_ROLES, hashPassword, verifyPassword, signToken, verifyToken, nowIso, istDate, TOKEN_DAYS })
registerTeamTasks(on, { json, body, bad, HttpError, ADMIN_ROLES, verifyToken, nowIso, legacyPut, dropCache, audit })
registerBrief(on, { json, body, bad, HttpError, authUser, nowIso, dropCache })
registerKb(on, { json, body, bad, HttpError, authUser, nowIso })
registerPChat(on, { json, body, bad, HttpError, ADMIN_ROLES, verifyToken })
registerLeads(on, { json, body, bad, HttpError, authUser, needAdmin })
registerGdrive(on, { json, body, HttpError, authUser })
registerEncRead(on)

// Import page (सिर्फ import window खुली हो तब) — JSON file चुनो, chunks में भेजता है
on('GET', '/api/setup/import-page', async (env) => {
  const done = await env.DB.prepare("SELECT 1 AS x FROM app_settings WHERE key = 'legacy_import2_done'").first()
  if (done) return new Response('Import window closed', { status: 403 })
  const html = `<!doctype html><meta charset=utf-8><title>JDAC import</title><body style="font:15px system-ui;padding:24px">
<h2>JDAC Tracker — old data import</h2><input type=file id=f accept=".json"><pre id=o></pre>
<script>
const o=document.getElementById('o'),log=(t)=>o.textContent+=t+'\\n'
document.getElementById('f').onchange=async(e)=>{const d=JSON.parse(await e.target.files[0].text())
for(const kind of ['sessions','pings','marks','leaves']){const a=d[kind]||[];let ins=0
for(let i=0;i<a.length;i+=500){const r=await fetch('/api/setup/import',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind,rows:a.slice(i,i+500)})});const j=await r.json();if(!r.ok){log(kind+' ERROR '+JSON.stringify(j));return}ins+=j.inserted||0}
log(kind+': '+a.length+' rows, '+ins+' new')}
const c=await (await fetch('/api/setup/import',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind:'done'})})).json()
log('DONE — import window closed: '+JSON.stringify(c));document.title='IMPORT DONE'}
</script>`
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } })
})
on('POST', '/api/dev/import', async (env, req) => {
  const me = await authUser(env, req); needDev(me)
  return importRows(env, await body(req))
})
async function importRows(env, b) {
  const kind = b.kind, rows = Array.isArray(b.rows) ? b.rows : []
  if (rows.length > 1000) throw bad('max 1000 rows per call')
  if (kind === 'employees') {
    // पुराने (छोड़ चुके) employees — inactive, random password (login नहीं होगा)
    let ins = 0
    for (const r of rows) {
      const u = String(r.username || '').toLowerCase()
      if (!/^[a-z0-9._-]{3,30}$/.test(u) || !r.name) continue
      const pw = await hashPassword(bytesToB64(crypto.getRandomValues(new Uint8Array(18))))
      const x = await env.DB.prepare("INSERT OR IGNORE INTO employees (username, name, pass_hash, role, team, designation, active, legacy_id) VALUES (?, ?, ?, 'employee', ?, ?, 0, ?)")
        .bind(u, String(r.name), pw, r.team === 'Warehouse' ? 'Warehouse' : 'Office', r.designation || 'Former employee', r.legacy_id || null).run()
      ins += x.meta?.changes || 0
    }
    return json({ ok: true, kind, received: rows.length, inserted: ins })
  }
  if (kind === 'legacy') {
    const ok = rows.filter((r) => /^[a-z_]{2,40}$/.test(r.tbl || '') && r.id != null && r.data && typeof r.data === 'object')
    if (!ok.length) return json({ ok: true, kind, received: rows.length, inserted: 0 })
    const J = JSON.stringify(ok.map((r) => ({ t: r.tbl, i: String(r.id), d: JSON.stringify(r.data) })))
    const x = await env.DB.prepare("INSERT OR IGNORE INTO legacy_records (tbl, legacy_id, data) SELECT j->>'t', j->>'i', j->>'d' FROM (SELECT value AS j FROM json_each(?))").bind(J).run()
    return json({ ok: true, kind, received: rows.length, inserted: x.meta?.changes ?? 0 })
  }
  if (kind === 'photos') {
    // पुरानी selfie → savePhoto (Supabase हो तो वहाँ, नहीं तो D1) → session में ref
    if (rows.length > 40) throw bad('max 40 photos per call')
    let ins = 0
    for (const r of rows) {
      const col = r.which === 'end' ? 'end_photo' : 'start_photo'
      const s = await env.DB.prepare(`SELECT id, ${col} AS ref FROM day_sessions WHERE legacy_id = ?`).bind(r.legacy_id).first()
      if (!s || s.ref || !r.b64) continue
      const ref = await savePhoto(env, `legacy/${r.legacy_id}-${r.which === 'end' ? 'end' : 'start'}.jpg`, r.b64)
      await env.DB.prepare(`UPDATE day_sessions SET ${col} = ? WHERE id = ? AND ${col} IS NULL`).bind(ref, s.id).run()
      ins++
    }
    return json({ ok: true, kind, received: rows.length, inserted: ins })
  }
  const emps = (await env.DB.prepare('SELECT id, username FROM employees').all()).results
  const uid = Object.fromEntries(emps.map((e) => [e.username.toLowerCase(), e.id]))
  const data = rows.map((r) => ({ ...r, emp_id: uid[String(r.username || '').toLowerCase()] })).filter((r) => r.emp_id)
  const J = JSON.stringify(data)
  const q = {
    sessions: `INSERT OR IGNORE INTO day_sessions (legacy_id, emp_id, date, start_at, start_lat, start_lng, end_at, end_lat, end_lng, total_km, manual_km, manual_km_note, auto_closed)
      SELECT j->>'legacy_id', j->>'emp_id', j->>'date', j->>'start_at', j->>'start_lat', j->>'start_lng', j->>'end_at', j->>'end_lat', j->>'end_lng', COALESCE(j->>'total_km',0), COALESCE(j->>'manual_km',0), j->>'manual_km_note', COALESCE(j->>'auto_closed',0)
      FROM (SELECT value AS j FROM json_each(?)) WHERE j->>'end_at' IS NULL OR j->>'end_at' >= j->>'start_at'`,
    pings: `INSERT OR IGNORE INTO location_pings (client_id, emp_id, date, lat, lng, kind, recorded_at, created_at)
      SELECT j->>'client_id', j->>'emp_id', j->>'date', j->>'lat', j->>'lng', CASE WHEN j->>'kind'='field' THEN 'field' ELSE 'duty' END, j->>'recorded_at', j->>'recorded_at'
      FROM (SELECT value AS j FROM json_each(?)) WHERE (j->>'lat') BETWEEN -90 AND 90 AND (j->>'lng') BETWEEN -180 AND 180 AND NOT ((j->>'lat') = 0 AND (j->>'lng') = 0)`,
    marks: `INSERT OR IGNORE INTO attendance_marks (emp_id, date, status, reason, legacy, set_at)
      SELECT j->>'emp_id', j->>'date', j->>'status', 'old tracker', 1, j->>'set_at' FROM (SELECT value AS j FROM json_each(?)) WHERE j->>'status' IN ('Present','Half Day','Absent','Leave','Week Off')`,
    leaves: `INSERT OR IGNORE INTO leave_requests (legacy_id, emp_id, date, kind, reason, status, decided_at, created_at)
      SELECT j->>'legacy_id', j->>'emp_id', j->>'date', CASE WHEN j->>'kind'='Half day' THEN 'Half day' ELSE 'Full day' END, j->>'reason', j->>'status', j->>'decided_at', j->>'created_at' FROM (SELECT value AS j FROM json_each(?))`,
  }[kind]
  if (!q) throw bad('kind must be sessions | pings | marks | leaves')
  const r = await env.DB.prepare(q).bind(J).run()
  return json({ ok: true, kind, received: rows.length, matched: data.length, inserted: r.meta?.changes ?? 0 })
}

// ── Developer ───────────────────────────────────────────────────────────
on('GET', '/api/dev/system', async (env, req) => {
  const me = await authUser(env, req); needDev(me)
  const today = istDate()
  const r = await env.DB.prepare(`SELECT
      (SELECT count(*) FROM employees WHERE active=1) employees,
      (SELECT count(*) FROM employees WHERE active=1 AND role IN ('hr','boss','developer')) admins,
      (SELECT count(*) FROM location_pings) pings_total,
      (SELECT count(*) FROM location_pings WHERE date = ?) pings_today,
      (SELECT count(*) FROM day_sessions WHERE date = ?) sessions_today,
      (SELECT count(*) FROM photos WHERE moved = 0) photos_waiting,
      (SELECT count(*) FROM alerts WHERE closed_at IS NULL) open_alerts`).bind(today, today).first()
  let dbBytes = null
  try { const p = await env.DB.prepare('SELECT page_count * page_size AS b FROM pragma_page_count(), pragma_page_size()').first(); dbBytes = p?.b ?? null } catch { /* D1 may block pragma */ }
  const { results: phones } = await env.DB.prepare(`SELECT e.id, e.name, e.team, e.work_location, l.recorded_at, l.synced_at, l.kind
      FROM employees e LEFT JOIN last_location l ON l.emp_id = e.id WHERE e.active = 1 AND (e.team = 'Warehouse' OR e.live_track = 1) ORDER BY e.name`).all()
  return json({ ...r, usage: await usageSummary(env), db_bytes: dbBytes, db_limit_bytes: 500 * 1024 * 1024, supabase: !!(env.SUPABASE_URL && env.SUPABASE_SERVICE_KEY), phones })
})
on('GET', '/api/dev/audit', async (env, req) => {
  const me = await authUser(env, req); if (!['boss', 'developer'].includes(me.role)) throw new HttpError(403, 'Not allowed')
  const { results } = await env.DB.prepare('SELECT a.*, e.name AS actor_name FROM audit_log a LEFT JOIN employees e ON e.id = a.actor ORDER BY a.id DESC LIMIT 100').all()
  return json({ audit: results })
})
// @mention inside a task's comments (9 Dec, Darshan): the tagged people get a phone alert; tapping it opens that task's chat.
on('POST', '/api/tasks/mention', async (env, req) => {
  const me = await authUser(env, req)
  const b = await body(req)
  const keys = (Array.isArray(b.keys) ? b.keys : []).map((k) => String(k).toLowerCase().slice(0, 40)).slice(0, 20)
  const names = (Array.isArray(b.names) ? b.names : []).map((k) => String(k).slice(0, 80)).slice(0, 20)
  if (!keys.length && !names.length) return json({ ok: true, sent: 0 })
  const { results: E } = await env.DB.prepare('SELECT id, name, username FROM employees WHERE active = 1 AND id != ?').bind(me.id).all()
  const want = new Set((Array.isArray(b.ids) ? b.ids : []).map(Number).filter(Boolean))
  const hit = E.filter((e) => want.has(e.id) || keys.includes(String(e.username || '').toLowerCase()) || names.some((n) => n && String(e.name || '').toLowerCase() === n.toLowerCase()))
  const ids = hit.map((e) => e.id)
  if (!ids.length) return json({ ok: true, sent: 0, people: 0, noapp: [] })
  let withApp = new Set()
  try { const { results: T } = await env.DB.prepare(`SELECT DISTINCT emp_id FROM push_tokens WHERE emp_id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all(); withApp = new Set(T.map((x) => x.emp_id)) } catch {}
  const title = String(b.title || 'Task').slice(0, 80), text = String(b.text || '').slice(0, 200)
  const isMsg = b.kind === 'msg', isRev = b.kind === 'review', isAuto = b.kind === 'auto'
  try { await pushToEmployees(env, ids, { title: isRev ? `🔎 ${me.name} sent you a task to review · ${title}` : isAuto ? `⚡ ${title}` : isMsg ? `💬 ${me.name} · ${title}` : `${me.name} tagged you · ${title}`, body: text, data: { tab: 'tasks', taskId: String(b.taskId || '').slice(0, 60) }, tag: 'mention-' + String(b.taskId || '') }) } catch (e) { console.error('mention push', e?.message) }
  return json({ ok: true, people: ids.length, sent: withApp.size, alerts: !!env.FCM_SERVICE_ACCOUNT, noapp: hit.filter((e) => !withApp.has(e.id)).map((e) => e.name) })
})
// 11 Dec (Darshan): salary hikes / appraisals kept on the server, so every device sees who got a hike
const HIKE_T = 'CREATE TABLE IF NOT EXISTS emp_hikes (id TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT NOT NULL)'
on('GET', '/api/admin/hikes', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  await env.DB.prepare(HIKE_T).run()
  const { results } = await env.DB.prepare('SELECT data FROM emp_hikes ORDER BY updated_at').all()
  return json({ hikes: results.map((r) => { try { return JSON.parse(r.data) } catch { return null } }).filter(Boolean) })
})
on('PUT', '/api/admin/hikes/:id', async (env, req, url, params) => {
  const me = await authUser(env, req); needAdmin(me)
  const b = await body(req); const id = String(params.id || '').slice(0, 40); if (!id) throw bad('id?')
  const d = JSON.stringify({ ...b, id }).slice(0, 4000)
  await env.DB.prepare(HIKE_T).run()
  await env.DB.prepare('INSERT INTO emp_hikes (id, data, updated_at) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at').bind(id, d, nowIso()).run()
  await audit(env, me.id, 'hike_save', 'emp_hikes', id, null, b)
  return json({ ok: true })
})
on('GET', '/api/admin/auth-fails', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  try {
    const { results } = await env.DB.prepare('SELECT f.*, e.name FROM auth_fail f LEFT JOIN employees e ON e.id = f.emp_id WHERE f.emp_id IS NOT NULL ORDER BY f.id DESC LIMIT 80').all()
    const { results: out } = await env.DB.prepare("SELECT a.at, a.action, a.row_id, a.new_data, e.name FROM audit_log a LEFT JOIN employees e ON CAST(e.id AS TEXT) = a.row_id WHERE a.action IN ('auto_logout_24h', 'employee_edit', 'employee_update') ORDER BY a.id DESC LIMIT 30").all().catch(() => ({ results: [] }))
    return json({ fails: results, logouts: out })
  } catch { return json({ fails: [], logouts: [] }) }
})
on('GET', '/api/admin/alerts', async (env, req) => {
  const me = await authUser(env, req); needAdmin(me)
  const { results } = await env.DB.prepare('SELECT a.*, e.name FROM alerts a JOIN employees e ON e.id = a.emp_id WHERE a.closed_at IS NULL ORDER BY a.opened_at DESC').all()
  return json({ alerts: results })
})

// ── Cron: हर 5 मिनट ─────────────────────────────────────────────────────────
export async function runCron(env) {
  const today = istDate()
  try { await syncReturnsSheet(env, legacyPut, nowIso, today) } catch (e) { console.error('returns sheet', e?.message) }
  try { await repeatSweep(env, legacyPut, nowIso, today, pushNewTask) } catch (e) { console.error('repeat sweep', e?.message) }
  try { await runDigests(env) } catch (e) { console.error('digests', e?.message) }
  try { await pollMetaLeads(env) } catch (e) { console.error('meta leads', e?.message) }
  try { await leadSummary(env, istDate()) } catch (e) { console.error('lead summary', e?.message) }
  try { await monthlyPayrollTasks(env, legacyPut, nowIso, today) } catch (e) { console.error('payroll tasks', e?.message) }
  const now = Date.now()
  const { results } = await env.DB.prepare(`SELECT s.emp_id, l.recorded_at FROM day_sessions s
      JOIN employees e ON e.id = s.emp_id AND (e.team = 'Warehouse' OR e.live_track = 1) AND e.active = 1
      LEFT JOIN last_location l ON l.emp_id = s.emp_id
      WHERE s.date = ? AND s.end_at IS NULL`).bind(today).all()
  for (const r of results) {
    const mins = r.recorded_at ? (now - Date.parse(r.recorded_at)) / 60000 : Infinity
    if (mins > NO_SIGNAL_MIN) {
      await env.DB.prepare("INSERT OR IGNORE INTO alerts (emp_id, date, kind, detail, opened_at) VALUES (?, ?, 'no_signal', ?, ?)")
        .bind(r.emp_id, today, r.recorded_at ? `last GPS ${r.recorded_at}` : 'no GPS yet', nowIso()).run()
    }
  }
  // 24 घंटे वाला auto-logout (सिर्फ GPS वाले phone logins) + Boss/HR dashboard पर alert
  const cutoff = new Date(now - AUTO_LOGOUT_HOURS * 3600000).toISOString()
  const { results: stale } = await env.DB.prepare('SELECT id, name, app_login_at FROM employees WHERE app_login_at IS NOT NULL AND app_login_at < ?').bind(cutoff).all()
  for (const e of stale) {
    const s = await env.DB.prepare('SELECT id, date, start_at FROM day_sessions WHERE emp_id = ? AND end_at IS NULL ORDER BY date DESC LIMIT 1').bind(e.id).first()
    let endAt = null
    if (s) {
      const last = await env.DB.prepare('SELECT max(recorded_at) t FROM location_pings WHERE emp_id = ? AND date = ?').bind(e.id, s.date).first()
      endAt = last?.t && last.t > s.start_at ? last.t : nowIso()
      await env.DB.prepare('UPDATE day_sessions SET end_at = ?, auto_closed = 1 WHERE id = ? AND end_at IS NULL').bind(endAt, s.id).run()
    }
    await env.DB.prepare('UPDATE employees SET token_version = token_version + 1, app_login_at = NULL WHERE id = ?').bind(e.id).run()
    await env.DB.prepare("INSERT OR IGNORE INTO alerts (emp_id, date, kind, detail, opened_at) VALUES (?, ?, 'auto_logout', ?, ?)")
      .bind(e.id, today, `logged in ${e.app_login_at}${endAt ? ' · day closed ' + endAt : ''}`, nowIso()).run()
    await env.DB.prepare("UPDATE alerts SET closed_at = ? WHERE emp_id = ? AND kind = 'no_signal' AND closed_at IS NULL").bind(nowIso(), e.id).run()
    await audit(env, null, 'auto_logout_24h', 'employees', e.id, null, { login_at: e.app_login_at, day_closed: endAt })
  }
  // आधी रात: जो day close करना भूले, उन्हें auto-close (end = आखिरी GPS का समय)
  const { results: open } = await env.DB.prepare('SELECT s.id, s.emp_id, s.date, s.start_at FROM day_sessions s WHERE s.end_at IS NULL AND s.date < ?').bind(today).all()
  for (const s of open) {
    const last = await env.DB.prepare('SELECT max(recorded_at) t FROM location_pings WHERE emp_id = ? AND date = ?').bind(s.emp_id, s.date).first()
    const end = last?.t && last.t > s.start_at ? last.t : s.start_at
    await env.DB.prepare('UPDATE day_sessions SET end_at = ?, auto_closed = 1 WHERE id = ? AND end_at IS NULL').bind(end, s.id).run()
    await audit(env, null, 'auto_close', 'day_sessions', s.id, null, { end_at: end })
  }
  await flushPendingPhotos(env)
}

// TOKEN_SECRET: Cloudflare secret हो तो वही; नहीं तो पहली request पर random बनाकर D1 में रखते हैं
// (dashboard में किसी को secret type/copy नहीं करना पड़ता).
let cachedSecret = null
async function tokenSecret(env) {
  if (env.TOKEN_SECRET) return env.TOKEN_SECRET
  if (cachedSecret) return cachedSecret
  await env.DB.prepare("INSERT OR IGNORE INTO app_settings (key, value) VALUES ('token_secret', ?)").bind(bytesToB64(crypto.getRandomValues(new Uint8Array(48)))).run()
  cachedSecret = (await env.DB.prepare("SELECT value FROM app_settings WHERE key = 'token_secret'").first()).value
  return cachedSecret
}

// ── Self-setup: पहली request पर tables खुद बनते हैं (dashboard में SQL चलाने की ज़रूरत नहीं) ──
// SCHEMA_STATEMENTS bundle के समय api/schema.sql से भरता है; tests में schema पहले से होता है.
let schemaReady = false
// Requests that arrive together while the server is starting share one migration run (before: each ran its own)
let schemaRun = null
// 22 Dec fix: sharing one promise between requests broke Cloudflare's rule that a promise can only settle in the
// request that created it — if that first request ended early, every other request hung and failed
// ("This promise was created by a request that has since ended") → panel showed "No internet".
// Each request now runs its own check; the DB lock in runMigrationsLogged still stops duplicate migration runs.
function ensureSchema(env, ctx) {
  return ensureSchemaRun(env, ctx)
}
// Fast start (12 Dec 2026): a fingerprint of the migration code is saved once they have all run.
// When the server wakes up and the fingerprint matches, requests are answered straight away (1 database call)
// and the full migration pass still runs — in the background, at most once every 15 minutes.
const MIG_FP = (() => { let h = 2166136261; const t = String(runMigrations); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0 } return 'mig_fp_' + h.toString(36) + '_' + t.length })()
let migBg = null
// 14 Dec fix: after a deploy several server copies woke up together and each ran the same migration → tasks
// were added 2–6 times (same task id). Now only one copy runs migrations at a time (lock in app_settings).
async function migLock(env) {
  const now = Date.now()
  const r = await env.DB.prepare("INSERT INTO app_settings (key, value) VALUES ('mig_lock', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value WHERE CAST(app_settings.value AS INTEGER) < ?").bind(String(now), now - 180000).run()
  return !!(r && r.meta && r.meta.changes)
}
let migErr = ''
async function runMigrationsLogged(env) {
  // a failed migration pass must never block the app (14 Dec): log it, keep serving
  let locked = false
  try { locked = await migLock(env) } catch (e) { migErr = 'lock: ' + (e?.message || e); console.error('mig lock', e?.message); return }
  if (!locked) return
  try { await runMigrationsOnce(env); migErr = '' } catch (e) { migErr = String(e?.message || e).slice(0, 300); console.error('migrations', e?.message) }
  finally { try { await env.DB.prepare("DELETE FROM app_settings WHERE key = 'mig_lock'").run() } catch (e) {} }
}
function runMigrationsOnce(env) {
  return runMigrations(env).then(() => env.DB.batch([
    env.DB.prepare('INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)').bind(MIG_FP, new Date().toISOString()),
    env.DB.prepare("INSERT INTO app_settings (key, value) VALUES ('mig_last_full', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(new Date().toISOString()),
  ]))
}
async function ensureSchemaRun(env, ctx) {
  if (schemaReady) { if (amanTry && Date.now() - amanTry > 60000) { amanTry = Date.now(); try { await amanJoin(env) } catch (e) { console.error('aman join', e?.message) } } return }
  // GitHub (wrangler) deploy में SCHEMA_STATEMENTS नहीं होता — तब भी migrations ज़रूर चलें
  if (typeof SCHEMA_STATEMENTS !== 'undefined') {
    const has = await env.DB.prepare("SELECT 1 AS x FROM sqlite_master WHERE type='table' AND name='app_settings'").first()
    if (!has) await env.DB.batch(SCHEMA_STATEMENTS.map((q) => env.DB.prepare(q)))
  }
  const { results: fp } = await env.DB.prepare("SELECT key, value FROM app_settings WHERE key IN (?, 'mig_last_full')").bind(MIG_FP).all()
  if (fp.some((r) => r.key === MIG_FP)) {
    schemaReady = true
    const last = Date.parse((fp.find((r) => r.key === 'mig_last_full') || {}).value || 0) || 0
    if (Date.now() - last > 15 * 60000 && !migBg) {
      migBg = runMigrationsLogged(env).catch((e) => console.error('background migrations', e?.message)).finally(() => { migBg = null })
      if (ctx && ctx.waitUntil) ctx.waitUntil(migBg)
    }
    return
  }
  await runMigrationsLogged(env)
  schemaReady = true
}

// Aman's December tasks: runs at start-up, after any employee add/edit, and every minute until done
let amanTry = 0
async function amanJoin(env) {
  const done = async (k) => !!(await env.DB.prepare('SELECT 1 AS x FROM app_settings WHERE key = ?').bind(k).first())
  const mark = (k) => env.DB.prepare('INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)').bind(k, new Date().toISOString()).run()
  amanTry = Date.now()
  // 7 Dec 2026 (2): every December-plan task that sat with Darshan sir (no login for the doer yet) → Aman; remove look-alike duplicates assigned to Darshan
  if (!(await done('mig_aman_join_v2'))) {
    const a = await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (lower(trim(name)) = 'aman' OR lower(name) LIKE 'aman %') ORDER BY id DESC LIMIT 1").first()
    if (a) {
      const ds = (await env.DB.prepare("SELECT id FROM employees WHERE name LIKE 'Darshan%'").all()).results.map((r) => r.id)
      const { results: T } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks'").all()
      const plan = T.map((r) => ({ r, d: JSON.parse(r.data) })).filter((x) => String(x.d.cid || '').startsWith('aman-dec-') && !x.d.deleted)
      const ids = new Set()
      for (const { r, d } of plan) {
        if (d.assignee_emp == null || ds.includes(Number(d.assignee_emp))) {
          d.assignee_emp = a.id; d.assigneeId = a.legacy_id ?? null; const jp = d.jp || {}; jp.forNames = (jp.forNames || []).filter((x) => !/^aman$/i.test(String(x).trim())); jp.withEmp = (jp.withEmp || []).filter((x) => x !== a.id); d.jp = jp
          await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
        }
        ids.add(String(r.legacy_id)); ids.add(Number(r.legacy_id))
      }
      const { results: C } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'task_checklist'").all()
      for (const r of C) { const d = JSON.parse(r.data); if (!ids.has(d.taskId) && !ids.has(String(d.taskId))) continue
        if (d.assignee_emp == null || ds.includes(Number(d.assignee_emp))) { d.assignee_emp = a.id; d.title = String(d.title || '').replace(/ \(Aman\)$/, ''); await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() } }
      const titles = new Set(plan.map((x) => String(x.d.title || '').trim().toLowerCase()))
      for (const r of T) { const d = JSON.parse(r.data); if (d.deleted || String(d.cid || '').startsWith('aman-dec-')) continue
        const mine = d.assignee_emp == null || ds.includes(Number(d.assignee_emp)), t = String(d.title || '').trim().toLowerCase()
        if (mine && (titles.has(t) || /aman (handover|onboarding)/.test(t))) { d.deleted = 1; await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() } }
      await mark('mig_aman_join_v2'); dropCache()
    }
  }
  // 7 Dec 2026: once Aman's employee record exists (added from the panel), give him his December tasks
  if (!(await done('mig_aman_join_v1'))) {
    const a = await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (lower(trim(name)) = 'aman' OR lower(name) LIKE 'aman %') ORDER BY id DESC LIMIT 1").first()
    if (a) {
      const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') LIKE 'aman-dec-%'").all()
      for (const r of results) {
        const d = JSON.parse(r.data), jp = d.jp || {}, fn = Array.isArray(jp.forNames) ? jp.forNames : []
        if (!fn.some((x) => /^aman$/i.test(String(x).trim()))) continue
        jp.forNames = fn.filter((x) => !/^aman$/i.test(String(x).trim()))
        if (d.assignee_emp == null) { d.assignee_emp = a.id; d.assigneeId = a.legacy_id ?? null } else jp.withEmp = [...new Set([...(jp.withEmp || []), a.id])]
        d.notes = String(d.notes || '').replace(/\n\(Not in the tracker yet: ([^)]*)\)/, (m, l) => { const L = l.replace(/ — reassign.*$/, '').split(',').map((x) => x.trim()).filter((x) => x && !/^aman$/i.test(x)); return L.length ? `\n(Not in the tracker yet: ${L.join(', ')} — reassign when they have a login.)` : '' })
        d.jp = jp
        await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
      }
      const { results: ck } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'task_checklist'").all()
      for (const r of ck) { const d = JSON.parse(r.data); if (d.assignee_emp == null && / \(Aman\)$/.test(String(d.title || ''))) { d.title = d.title.replace(/ \(Aman\)$/, ''); d.assignee_emp = a.id; await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() } }
      const al = (await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()).results.find((r) => JSON.parse(r.data).name === 'Alliances Team')
      if (al) await legacyPut(env, 'project_members', { projectId: Number(al.legacy_id) || al.legacy_id, personId: a.legacy_id ?? null, emp_id: a.id, role: 'Member', createdAt: nowIso() })
      await mark('mig_aman_join_v1'); dropCache()
    }
  }
  if ((await done('mig_aman_join_v2')) && (await done('mig_aman_join_v1'))) amanTry = 0
}

// One-time data fixes (हर एक सिर्फ एक बार, audit के साथ)
// 16 Dec (Darshan): Bahiram Thali — 15% off 12 pm to 6 pm: Swapnil makes and runs the paid campaign (creative attached)
async function bhOffer16Dec(env) {
  const DB = env.DB, cid = 'bh16-offer15'
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first()) return true
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const sw = await emp('Swapnil%'); if (!sw) return false
  const { BH16_IMG, BH16_THUMB } = await import('./img_bh16.js')
  const bin = atob(BH16_IMG), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  const fid = 'f' + Date.now() + 'bh', name = 'Bahiram_15pct_off_creative.jpg', key = `tasks/${fid}-${name}`
  let store = 'sb'
  try { await saveFile(env, key, bytes, 'image/jpeg') } catch (e) { store = 'db'; await DB.prepare(TRC_SQL).run(); await DB.prepare('INSERT OR REPLACE INTO training_chunks (fid, n, data) VALUES (?, ?, ?)').bind(fid, 0, bytes).run() }
  await DB.prepare(TF_SQL).run()
  await DB.prepare('INSERT INTO task_files (id, task, name, size, mime, key, store, at, by_name) VALUES (?,?,?,?,?,?,?,?,?)').bind(fid, cid, name, bytes.length, 'image/jpeg', key, store, nowIso(), 'Darshan Soni').run()
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const mk = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^(marketing|smm)/i.test(String(x.d.name || '').trim()))
  const D = '2026-12-16', D2 = '2026-12-18', title = 'Bahiram Thali: paid campaign for 15% off, 12 pm to 6 pm (Wakad, Pune)'
  const notes = 'Bahiram Thali (A Varhadi Experience, Wakad, Pune) wants to promote a standing offer: 15% off on food every day from 12 pm to 6 pm.\n\n' +
    'Make offer-based creatives for paid campaigns and run the campaign online. Darshan sir shared the first creative (attached): "Mutton handi ka maza, doston ke saath! — 15% off, 12 pm to 6 pm".\n\n' +
    'Make a few more versions (chicken, veg thali, group / friends plan), set up the Meta campaign for people near Wakad and send it to Darshan sir before it goes live.'
  const tid = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D2, notes,
    projectId: mk ? (Number(mk.rid) || mk.rid) : null, assigneeId: sw.legacy_id ?? null, assignee_emp: sw.id, cid, tags: [{ n: 'Bahiram', c: '#B54708' }],
    jp: { co: 'studios', by: 'darshan', o: 'swapnil', cc: ['darshan'], st: 'To do', tags: ['Bahiram', 'Paid campaign'], att: [{ id: 'a' + fid, n: name, s: bytes.length, ty: 'image/jpeg', by: 'darshan', d: D, fid, img: BH16_THUMB }] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Make 3–4 more offer creatives (mutton handi, chicken, veg thali, friends / group)', 'Write the ad copy + offer line: 15% off, 12 pm to 6 pm, Wakad', 'Set up the Meta campaign for people near Wakad, Pune (budget, audience)', 'Send to Darshan sir for OK, then make it live', 'Share results after 3 days (reach, calls, walk-ins)']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: tid, title: S[k], done: 0, pos: k, due: k < 4 ? D2 : '2026-12-21', assignee_emp: sw.id, createdAt: nowIso() })
  await pushNewTask(env, { title, due: D2, assignee_emp: sw.id, id: cid }, 'Darshan sir')
  return true
}
// 16 Dec (Darshan): IT Team — tracker too slow to update: review Claude's 3 real-time options (screenshot attached)
async function rtOptionsTask16Dec(env) {
  const DB = env.DB
  if (await DB.prepare("SELECT 1 AS x FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'n16-realtime'").first()) return true
  const { RT16_IMG, RT16_THUMB } = await import('./img_rt16.js')
  const bin = atob(RT16_IMG), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  const fid = 'f' + Date.now() + 'rt', name = 'Claude_realtime_options.jpg', key = `tasks/${fid}-${name}`
  let store = 'sb'
  try { await saveFile(env, key, bytes, 'image/jpeg') } catch (e) { store = 'db'; await DB.prepare(TRC_SQL).run(); await DB.prepare('INSERT OR REPLACE INTO training_chunks (fid, n, data) VALUES (?, ?, ?)').bind(fid, 0, bytes).run() }
  await DB.prepare(TF_SQL).run()
  await DB.prepare('INSERT INTO task_files (id, task, name, size, mime, key, store, at, by_name) VALUES (?,?,?,?,?,?,?,?,?)').bind(fid, 'n16-realtime', name, bytes.length, 'image/jpeg', key, store, nowIso(), 'Darshan Soni').run()
  const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
  const na = await emp('Nayan%'), kr = await emp('Kris%')
  const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
  const it = P.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^(xenmag|it team)/i.test(String(x.d.name || '').trim()))
  const D = '2026-12-16', D2 = '2026-12-17', title = 'Tracker is too slow to update — review the 3 real-time options and tell Darshan sir which one we go with'
  const notes = 'The tracker takes too long to show updates (task changes, due dates, chats, notifications). Darshan sir asked Claude for ways to make it real time; Claude gave these 3 options (screenshot attached):\n\n' +
    '1. Live connection on our current server — Cloudflare Durable Objects + WebSockets. Under 1 second. About 1–2 days, no data move. $0 extra on the free plan, or the $5/month Workers plan (recommended).\n' +
    '2. Move tasks and chat to Firebase (Firestore live updates). Under 1 second. 1–2 weeks, full data migration. Pay as you go.\n' +
    '3. Move to Supabase Realtime. Under 1 second. 1–2 weeks, full migration. Free tier, then paid.\n\n' +
    'Claude recommends option 1. Review all three and tell Darshan sir which one we should go with and why (speed, cost, effort, risk), and how long it will take.\n\nWho: Nayan, Krisam'
  const r = await legacyPut(env, 'tasks', { title, status: 'To do', type: 'One-time', priority: 'High', start: D, due: D2, notes, projectId: it ? (Number(it.rid) || it.rid) : null,
    assigneeId: na ? (na.legacy_id ?? null) : null, assignee_emp: na ? na.id : null, cid: 'n16-realtime',
    jp: { by: 'darshan', o: 'nayan', st: 'To do', pj: 'pj_tracker', tags: ['Speed', 'Real time'], withEmp: kr ? [kr.id] : [], att: [{ id: 'a' + fid, n: name, s: bytes.length, ty: 'image/jpeg', by: 'darshan', d: D, fid, img: RT16_THUMB }] }, createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
  const S = ['Read the 3 options (screenshot)', 'Check option 1 on our Cloudflare account: Durable Objects + WebSockets, plan and limits', 'Compare speed, cost, effort and risk of all three', 'Tell Darshan sir which one to go with and the timeline']
  for (let k = 0; k < S.length; k++) await legacyPut(env, 'task_checklist', { taskId: r, title: S[k], done: 0, pos: k, due: D2, assignee_emp: na ? na.id : null, createdAt: nowIso() })
  if (na) { try { await pushNewTask(env, { title, due: D2, assignee_emp: na.id, id: 'n16-realtime' }, 'Darshan sir') } catch (e) {} }
  return true
}

// 16 Dec: Darshan reviews the real-time options task tomorrow with Nayan + Krisam — add him to it
async function rtAddDarshan16Dec(env) {
  const DB = env.DB
  const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'n16-realtime' LIMIT 1").first()
  const ds = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Darshan%' ORDER BY id LIMIT 1").first()
  if (!r || !ds) return false
  const d = JSON.parse(r.data), jp = { ...(d.jp || {}) }
  jp.withEmp = [...new Set([...(jp.withEmp || []), ds.id])]; delete jp.with
  await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify({ ...d, due: '2026-12-17', jp, notes: String(d.notes || '').replace(/Who: Nayan, Krisam\s*$/, 'Review meeting tomorrow (17 Dec): Darshan sir with Nayan and Krisam.\n\nWho: Nayan, Krisam, Darshan sir'), updatedAt: nowIso() }), String(r.legacy_id)).run()
  return true
}

async function runMigrations(env) {
  // Fast start (12 Dec 2026): read every finished-migration key and table column ONCE, instead of one database
  // round trip per check (~150 checks ran one after another on every server start, before any request was answered)
  const doneKeys = new Set((await env.DB.prepare('SELECT key FROM app_settings').all()).results.map((r) => r.key))
  const done = async (k) => doneKeys.has(k)
  const mark = (k) => { doneKeys.add(k); return env.DB.prepare('INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)').bind(k, new Date().toISOString()).run() }
  const colCache = {}
  const hasCol = async (tbl, col) => {
    if (!colCache[tbl]) colCache[tbl] = new Set((await env.DB.prepare('SELECT name FROM pragma_table_info(?)').bind(tbl).all()).results.map((r) => r.name))
    const has = colCache[tbl].has(col); colCache[tbl].add(col); return has
  }
  if (!(await hasCol('employees', 'app_login_at'))) {
    await env.DB.prepare('ALTER TABLE employees ADD COLUMN app_login_at TEXT').run()
  }
  for (const [col, def] of [['dob', 'TEXT'], ['status', 'TEXT'], ['exit_date', 'TEXT'], ['salary_inhand', 'REAL'], ['emp_code', 'TEXT'], ['offer_letter', 'TEXT'], ['appointment_letter', 'TEXT'], ['documents', 'TEXT'], ['da_local', 'REAL'], ['da_hq', 'REAL'], ['da_up', 'REAL'], ['mobile_allow', 'REAL'], ['ta_rate', 'REAL']]) {
    if (!(await hasCol('employees', col))) await env.DB.prepare(`ALTER TABLE employees ADD COLUMN ${col} ${def}`).run()
  }
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS chat_files (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, mime TEXT, size INTEGER, data TEXT NOT NULL, by_emp INTEGER, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')))`).run()
  // if (!(await done('mig_people_v1'))) {
  //   // Org chart: Director = "Boss"; Snehal = HR Recruiter; Atul ने company छोड़ी (list से हटाओ — record रहता है)
  //   await env.DB.prepare("UPDATE employees SET name = 'Boss', designation = 'Director' WHERE role = 'boss'").run()
  //   await env.DB.prepare("UPDATE employees SET designation = 'HR Recruiter' WHERE name LIKE 'Snehal%'").run()
  //   await env.DB.prepare("UPDATE employees SET active = 0, status = 'Inactive', token_version = token_version + 1 WHERE name LIKE 'Atul%' AND role = 'employee'").run()
  //   await env.DB.prepare("UPDATE employees SET status = CASE WHEN active = 1 THEN 'Active' ELSE 'Inactive' END WHERE status IS NULL").run()
  //   await mark('mig_people_v1')
  // }
  if (!(await done('mig_directory_v1'))) {
    // HR की employee sheet (19 Nov 2026) — EMP.ID, designation, joining, contact, time, city, salary, offer / appointment / documents
    // [code, sheet name, tracker name, designation, joining, phone, shift start, shift end, city, salary, offer, appointment, documents, team]
    const H = ['10:00', '19:00'], C = ['10:00', '20:00'], G = ['09:00', '18:00']
    const rows = [
      ['JD1001', 'Atmaram Sambhaji Malik', 'Atmaram Sambhaji Malik', 'Warehouse Incharge', '2025-04-03', '7757959644', G, 'Goa', 22000, 'Allotted', 'Pending', 'Submitted', 'Warehouse'],
      ['JD1002', 'Yogesh', 'Yogesh', 'Logistics Coordinator', '2025-04-03', '8390049523', G, 'Goa', 16000, 'Allotted', 'Pending', null, 'Warehouse'],
      ['JD1003', 'Shubham', 'Shubham', 'Pune Camp Incharge', '2025-04-17', '8983967180', H, 'Pune Camp', 25000, 'Allotted', 'Pending', null, 'Warehouse'],
      ['JD1006', 'Om Adsul', 'Om Adsul', 'Operation Manager', '2025-11-10', '9136615178', H, 'Pune HO', 22000, 'Allotted', null, null, 'Office'],
      ['JD1008', 'Nameera', 'Nameera', 'HR Manager', '2026-06-02', '8856860696', H, 'Pune HO', 24000, 'Allotted', null, 'Submitted', 'Office'],
      ['JD1009', 'Neetu', 'Neetu', 'Customer Success Executive', '2026-06-15', '8530481556', H, 'Pune HO', 18000, 'Allotted', 'Allotted', 'Submitted', 'Office'],
      ['JD1012', 'Balaji', 'Balaji', 'Project Manager', '2026-07-13', '7588547132', H, 'Pune HO', 27500, 'Allotted', 'Allotted', 'Submitted', 'Office'],
      ['JD1013', 'Zubair', 'Zubair', 'Medical Representative', '2026-07-14', '7798763750', H, 'Pune HO', 20000, 'Allotted', 'Allotted', 'Submitted', null],
      ['JD1014', 'Tanuja', 'Tanuja', 'Customer Success Executive', '2026-07-16', '8329813223', H, 'Pune HO', 18000, 'Allotted', 'Allotted', 'Submitted', 'Office'],
      ['JD1015', 'Snehal B', 'Snehal', 'HR Recruiter', '2026-08-03', '9075756438', H, 'Pune HO', 16000, 'Allotted', 'Allotted', 'Submitted', 'Office'],
      ['JD1016', 'Om PM', 'Om PM', 'Performance Marketing', '2026-08-10', '8767728297', H, 'Pune HO', 20000, 'Allotted', 'Allotted', 'Submitted', 'Office'],
      ['JD1017', 'Himanshu', 'Himanshu', 'Graphic Designer', '2026-08-10', '7888113974', H, 'Pune HO', 30000, 'Allotted', 'Allotted', 'Submitted', 'Office'],
      ['JD1018', 'Swapnil', 'Swapnil', 'Social Media Manager', '2026-08-04', '9067551551', H, 'Pune HO', 24000, 'Allotted', 'Allotted', 'Submitted', 'Office'],
      ['JD1020', 'Mohin', 'Mohin', 'Customer Success Executive', '2026-09-07', '9172821197', H, 'Pune HO', 26000, 'Allotted', 'Allotted', 'Submitted', 'Office'],
      ['JD1021', 'Abrar', 'Abrar', 'Logistics Coordinator', '2026-08-24', '8888978680', C, 'Pune Camp', 20000, 'Pending', 'Pending', 'Submitted', 'Warehouse'],
      ['JD1023', 'Snehal Z', 'Snehal S', 'Accountant', '2026-10-26', null, H, 'Pune HO', 30000, 'Pending', 'Pending', 'Submitted', 'Office'],
      ['JD1024', 'Samadhan', 'Samadhan', 'Warehouse Executive', '2026-11-02', '9561816127', C, 'Pune Camp', 22000, 'Allotted', 'Allotted', 'Submitted', 'Warehouse'],
      ['JD1025', 'Imran', 'Imran', 'Customer Success Executive', '2026-11-16', '7721004936', H, 'Pune HO', 19000, 'Pending', 'Pending', 'Submitted', 'Office'],
      ['JD1026', 'Sushil', 'Sushil', 'Warehouse Executive', '2026-11-16', '8956968693', C, 'Pune Camp', 22000, 'Allotted', 'Allotted', 'Submitted', 'Warehouse'],
      ['JD1027', 'Mustafa', 'Mustafa', 'Warehouse Executive', '2026-11-16', '7355613532', C, 'Pune Camp', 20000, 'Allotted', 'Allotted', 'Submitted', 'Warehouse'],
    ]
    for (const [code, sheetName, trName, des, join, phone, [ss, se], city, sal, offer, appt, docs, team] of rows) {
      let e = await env.DB.prepare('SELECT * FROM employees WHERE emp_code = ? OR lower(name) = lower(?) OR lower(name) = lower(?) ORDER BY (emp_code = ?) DESC LIMIT 1').bind(code, trName, sheetName, code).first()
      // phone किसी और के पास पहले से हो तो उसे न छेड़ें (UNIQUE)
      const ph = phone && !(await env.DB.prepare('SELECT 1 AS x FROM employees WHERE phone = ? AND id != ?').bind(phone, e?.id ?? 0).first()) ? phone : null
      if (!e) {
        // नया व्यक्ति — login बंद ('locked'); HR "Make new password" से password देगा
        let u = sheetName.toLowerCase().replace(/[^a-z0-9]/g, '')
        if (await env.DB.prepare('SELECT 1 AS x FROM employees WHERE username = ?').bind(u).first()) u = u + code.slice(-2)
        await env.DB.prepare("INSERT INTO employees (name, username, phone, pass_hash, role, team, designation, work_location, shift_start, shift_end, joining_date, active, status) VALUES (?,?,?,?, 'employee', ?,?,?,?,?,?, 1, 'Active')")
          .bind(sheetName, u, ph, 'locked', team || 'Office', des, city, ss, se, join).run()
        e = await env.DB.prepare('SELECT * FROM employees WHERE username = ?').bind(u).first()
      }
      await env.DB.prepare(`UPDATE employees SET name = ?, emp_code = ?, designation = ?, joining_date = ?, phone = COALESCE(?, phone), shift_start = ?, shift_end = ?, work_location = ?, salary_inhand = ?,
          offer_letter = ?, appointment_letter = ?, documents = ?, team = COALESCE(?, team), active = 1, status = 'Active' WHERE id = ?`)
        .bind(sheetName === 'Snehal Z' ? 'Snehal Z' : (sheetName === 'Snehal B' ? 'Snehal B' : e.name), code, des, join, ph, ss, se, city, sal, offer, appt, docs, team, e.id).run()
    }
    await audit(env, null, 'directory_import', 'employees', null, null, { rows: rows.length })
    await mark('mig_directory_v1')
  }
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS milestone (date TEXT NOT NULL, kind TEXT NOT NULL, key TEXT NOT NULL, data TEXT, updated_by INTEGER, updated_at TEXT, PRIMARY KEY (date, kind, key))').run()
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS payroll (id INTEGER PRIMARY KEY AUTOINCREMENT, emp_id INTEGER NOT NULL, month TEXT NOT NULL, data TEXT, updated_by INTEGER, updated_at TEXT, UNIQUE (emp_id, month))').run()
  if (!(await done('mig_org_v2'))) {
    // 19 Nov 2026 (Darshan): Boss = Darshan Sir; left: Rahul, Ashish, Cathrine, Priyanka; Mohin → Operation Manager; Balaji → CSE; departments for the org chart
    await env.DB.prepare("UPDATE employees SET name = 'Darshan Sir', designation = 'Director' WHERE role = 'boss'").run()
    for (const n of ['Rahul', 'Ashish', 'Cathrine', 'Priyanka']) await env.DB.prepare("UPDATE employees SET active = 0, status = 'Inactive', token_version = token_version + 1 WHERE role = 'employee' AND lower(name) LIKE lower(?) AND active = 1").bind(n + '%').run()
    await env.DB.prepare("UPDATE employees SET designation = 'Operation Manager' WHERE emp_code = 'JD1020'").run()
    await env.DB.prepare("UPDATE employees SET designation = 'Customer Success Executive' WHERE emp_code = 'JD1012'").run()
    const DEP = { 'Govaa Bazaar Warehouse': ['JD1001', 'JD1002'], 'Delivery team': ['JD1003', 'JD1021', 'JD1024', 'JD1026', 'JD1027'], Operations: ['JD1006', 'JD1020'],
      'Customer Success': ['JD1009', 'JD1012', 'JD1014', 'JD1025'], Accounts: ['JD1023'], Marketing: ['JD1016', 'JD1017', 'JD1018'], 'Medical sales': ['JD1013'], HR: ['JD1008', 'JD1015'] }
    for (const [d, codes] of Object.entries(DEP)) for (const c of codes) await env.DB.prepare('UPDATE employees SET department = ? WHERE emp_code = ?').bind(d, c).run()
    await mark('mig_org_v2')
  }
  if (!(await done('mig_boss_pw_v1'))) {
    // 27 Nov 2026 (Darshan): reset the Director's password (only the hash is stored here)
    const r = await env.DB.prepare("UPDATE employees SET pass_hash = ? WHERE role = 'boss' AND active = 1").bind('pbkdf2$100000$b0u6HNv6-_rH9l3tny2wnA$mN-ic0v16r99WTRUp2wsCnZ_cbcTWCjavVACYIxtuNA').run()
    await audit(env, null, 'boss_password_reset', 'employees', null, null, { rows: r.meta?.changes || 0 })
    await mark('mig_boss_pw_v1')
  }
  if (!(await done('mig_boss_uid_v1'))) {
    // 27 Nov 2026 (Darshan): Director signs in with User ID 9823066678
    const r = await env.DB.prepare("UPDATE employees SET username = '9823066678' WHERE role = 'boss' AND active = 1 AND NOT EXISTS (SELECT 1 FROM employees x WHERE x.username = '9823066678' COLLATE NOCASE AND x.id != employees.id)").run()
    await audit(env, null, 'boss_userid_set', 'employees', null, null, { rows: r.meta?.changes || 0 })
    await mark('mig_boss_uid_v1')
  }
  if (!(await done('mig_login_v1'))) {
    // Login: User ID = Employee ID (JD1001), password = own 10-digit mobile number. Existing sessions stay logged in.
    await env.DB.prepare("UPDATE employees SET username = emp_code, pass_hash = 'phone' WHERE emp_code IS NOT NULL AND phone IS NOT NULL AND role != 'developer' AND NOT EXISTS (SELECT 1 FROM employees x WHERE x.username = employees.emp_code COLLATE NOCASE AND x.id != employees.id)").run()
    await mark('mig_login_v1')
  }
  for (const q of DESK_TABLES) { try { await env.DB.prepare(q).run() } catch (e) { console.error('desk table', e?.message) } }
  for (const col of ['customer', 'note', 'company', 'qty', 'contact']) { try { if (!(await hasCol('daily_bookings', col))) await env.DB.prepare(`ALTER TABLE daily_bookings ADD COLUMN ${col} ${col === 'qty' ? 'INTEGER' : 'TEXT'}`).run() } catch (e) { console.error('orders col', e?.message) } }
  if (!(await done('mig_org_v3'))) {
    // 21 Nov 2026 (Darshan): Delivery team → "Logistics Coordinator" team led by Zubair (Warehouse Manager); Abrar = Warehouse Executive; Sushil left 20 Nov; CSE team name; Bahiram project for Marketing
    await env.DB.prepare("UPDATE employees SET department = 'Logistics Coordinator' WHERE department = 'Delivery team'").run()
    await env.DB.prepare("UPDATE employees SET designation = 'Warehouse Manager', department = 'Logistics Coordinator', team = 'Warehouse' WHERE emp_code = 'JD1013'").run()
    await env.DB.prepare("UPDATE employees SET designation = 'Warehouse Executive' WHERE emp_code = 'JD1021'").run()
    await env.DB.prepare("UPDATE employees SET active = 0, status = 'Inactive', exit_date = '2026-11-20', token_version = token_version + 1 WHERE emp_code = 'JD1026' AND active = 1").run()
    await env.DB.prepare("UPDATE employees SET department = 'Customer Success Executive' WHERE department = 'Customer Success'").run()
    const { results: pr } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'projects'").all()
    if (!pr.some((r) => /bahiram/i.test(JSON.parse(r.data).name || ''))) {
      const pid = await legacyPut(env, 'projects', { name: 'Bahiram', status: 'Active', createdAt: nowIso(), createdBy_name: 'System' })
      const { results: mk } = await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE department = 'Marketing' AND active = 1").all()
      for (const e of mk) await legacyPut(env, 'project_members', { projectId: pid, personId: e.legacy_id ?? null, emp_id: e.id, role: 'Member', createdAt: nowIso() })
    }
    await mark('mig_org_v3')
  }
  if (!(await done('mig_cse_members_v1'))) { try { if (await setCseMembers(env, legacyPut, nowIso)) { await mark('mig_cse_members_v1'); dropCache() } } catch (e) { console.error('cse members', e?.message) } }
  if (!(await done('mig_goa_recon_v1'))) { try { if (await seedGoaRecon(env, legacyPut, nowIso)) { await mark('mig_goa_recon_v1'); dropCache() } } catch (e) { console.error('goa recon tasks', e?.message) } }
  if (!(await done('mig_hr_om_exit_v1'))) { try { if (await seedOmExitMail(env, legacyPut, nowIso)) { await mark('mig_hr_om_exit_v1'); dropCache() } } catch (e) { console.error('om exit task', e?.message) } }
  if (!(await done('mig_hr_snehal_v1'))) { try { if (await addSnehalToHr(env, legacyPut, nowIso)) { await mark('mig_hr_snehal_v1'); dropCache() } } catch (e) { console.error('hr snehal', e?.message) } }
  if (!(await done('mig_chat_tasks_1dec_v1'))) { try { if (await seedChatTasks(env, legacyPut, nowIso, CHAT_TASKS_1DEC)) { await mark('mig_chat_tasks_1dec_v1'); dropCache() } } catch (e) { console.error('chat tasks', e?.message) } }
  if (!(await done('mig_chat_tasks_1dec_b'))) { try { if (await seedChatTasks(env, legacyPut, nowIso, CHAT_TASKS_1DEC_B)) { await mark('mig_chat_tasks_1dec_b'); dropCache() } } catch (e) { console.error('chat tasks b', e?.message) } }
  if (!(await done('mig_chat_tasks_1dec_c')) && (await done('mig_chat_tasks_1dec_b'))) { try { if (await updateChatTasks1Dec(env, legacyPut, nowIso)) { await mark('mig_chat_tasks_1dec_c'); dropCache() } } catch (e) { console.error('chat tasks c', e?.message) } }
  if (!(await done('mig_admin_team_v1')) && (await done('mig_chat_tasks_1dec_c'))) { try { if (await adminTeamMove(env, legacyPut, nowIso)) { await mark('mig_admin_team_v1'); dropCache() } } catch (e) { console.error('admin team', e?.message) } }
  if (!(await done('mig_chat_tasks_1dec_d'))) { try { if (await seedChatTasks(env, legacyPut, nowIso, CHAT_TASKS_1DEC_D)) { await mark('mig_chat_tasks_1dec_d'); dropCache() } } catch (e) { console.error('chat tasks d', e?.message) } }
  if (!(await done('mig_chat_tasks_1dec_e')) && (await done('mig_admin_team_v1'))) { try { if (await seedChatTasks(env, legacyPut, nowIso, CHAT_TASKS_1DEC_E)) { await mark('mig_chat_tasks_1dec_e'); dropCache() } } catch (e) { console.error('chat tasks e', e?.message) } }
  if (!(await done('mig_mohin_vendor_v1')) && (await done('mig_chat_tasks_1dec_e'))) { try { if (await mohinVendorAdd(env, legacyPut, nowIso)) { await mark('mig_mohin_vendor_v1'); dropCache() } } catch (e) { console.error('mohin vendor', e?.message) } }
  if (!(await done('mig_goarec_redate_1dec'))) { try { if (await goaReconRedate(env, nowIso)) { await mark('mig_goarec_redate_1dec'); dropCache() } } catch (e) { console.error('goa redate', e?.message) } }
  if (!(await done('mig_shubham_ops_v1'))) { try { if (await shubhamOps(env, legacyPut, nowIso)) { await mark('mig_shubham_ops_v1'); dropCache() } } catch (e) { console.error('shubham ops', e?.message) } }
  if (!(await done('mig_title_cleanup_2dec'))) { try { if (await titleCleanup2Dec(env, legacyPut, nowIso)) { await mark('mig_title_cleanup_2dec'); dropCache() } } catch (e) { console.error('title cleanup', e?.message) } }
  if (!(await done('mig_goarec_merge_v1'))) { try { if (await goaReconMerge(env, legacyPut, nowIso)) { await mark('mig_goarec_merge_v1'); dropCache() } } catch (e) { console.error('goa merge', e?.message) } }
  if (!(await done('mig_goarec_tomb_v1')) && (await done('mig_goarec_merge_v1'))) { try { if (await goaReconTomb(env, nowIso)) { await mark('mig_goarec_tomb_v1'); dropCache() } } catch (e) { console.error('goa tomb', e?.message) } }
  if (!(await done('mig_evening_1dec_v1'))) { try { if (await eveningTasks1Dec(env, legacyPut, nowIso)) { await mark('mig_evening_1dec_v1'); dropCache() } } catch (e) { console.error('evening tasks', e?.message) } }
  if (!(await done('mig_adsets_merge_v1'))) { try { if (await adSetsMerge(env, legacyPut, nowIso)) { await mark('mig_adsets_merge_v1'); dropCache() } } catch (e) { console.error('adsets merge', e?.message) } }
  if (!(await done('mig_fiberfit_mr_v1'))) { try { if (await fiberFitHire(env, legacyPut, nowIso)) { await mark('mig_fiberfit_mr_v1'); dropCache() } } catch (e) { console.error('fiberfit', e?.message) } }
  // 5 Dec 2026: Tasks teams = SMM, Accounts, Warehouse, HR, IT, Operation Logistics (rename Ops → Operation Logistics, add IT)
  if (!(await done('mig_teams_v2'))) { try {
    const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
    const P = results.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')))
    const ops = P.find((x) => /^(ops|operations?)(\s*(team|logistics))?$/i.test(String(x.d.name || '').trim()))
    if (ops && ops.d.name !== 'Operation Logistics') { ops.d.name = 'Operation Logistics'; await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'projects' AND legacy_id = ?").bind(JSON.stringify(ops.d), ops.rid).run() }
    const boss = (await env.DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (name LIKE 'Darshan%' OR name LIKE 'Nameera%' OR name LIKE 'Namira%')").all()).results
    for (const nm of ['IT', ...(ops ? [] : ['Operation Logistics'])]) {
      if (P.some((x) => String(x.d.name || '').trim().toLowerCase() === nm.toLowerCase())) continue
      const pid = await legacyPut(env, 'projects', { name: nm, status: 'Active', createdAt: nowIso(), createdBy_name: 'Darshan Soni' })
      for (const e of boss) await legacyPut(env, 'project_members', { projectId: pid, personId: e.legacy_id ?? null, emp_id: e.id, role: 'Member', createdAt: nowIso() })
    }
    await mark('mig_teams_v2'); dropCache()
  } catch (e) { console.error('teams v2', e?.message) } }
  // 5 Dec 2026: same naming for every team — Marketing Team (was SMM), Accounts Team, Warehouse Team, HR Team, IT/Tech Team, Operation Logistics Team
  if (!(await done('mig_teams_v3'))) { try {
    const RN = [[/^(smm|social media|marketing)(\s*team)?$/i, 'Marketing Team'], [/^accounts?(\s*team)?$/i, 'Accounts Team'], [/^warehouse(\s*team)?$/i, 'Warehouse Team'], [/^(hr|human resources?)(\s*team)?$/i, 'HR Team'], [/^it(\s*(\/\s*)?tech)?(\s*team)?$/i, 'IT/Tech Team'], [/^(operation|ops)(\s*logistics)?(\s*team)?$/i, 'Operation Logistics Team']]
    const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
    for (const r of results) { const d = JSON.parse(r.data), n = String(d.name || '').trim(); const m = RN.find(([rx]) => rx.test(n)); if (m && n !== m[1]) { d.name = m[1]; await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'projects' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() } }
    await mark('mig_teams_v3'); dropCache()
  } catch (e) { console.error('teams v3', e?.message) } }
  // 5 Dec 2026: shorter name — Operation Logistics Team → Operations Team
  if (!(await done('mig_teams_v4'))) { try {
    const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
    for (const r of results) { const d = JSON.parse(r.data); if (/^(operation|ops)/i.test(String(d.name || '').trim()) && d.name !== 'Operations Team') { d.name = 'Operations Team'; await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'projects' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run() } }
    await mark('mig_teams_v4'); dropCache()
  } catch (e) { console.error('teams v4', e?.message) } }
  if (!(await done('mig_aman_dec_v1'))) { try { if (await amanDecember(env, legacyPut, nowIso)) { await mark('mig_aman_dec_v1'); dropCache() } } catch (e) { console.error('aman dec', e?.message) } }
  if (!(await done('mig_aman_join_v2')) || !(await done('mig_aman_join_v1'))) { try { await amanJoin(env) } catch (e) { console.error('aman join', e?.message) } }
  if (!(await done('mig_aman_handover_v1'))) { try { if (await amanHandover(env, legacyPut, nowIso)) { await mark('mig_aman_handover_v1'); dropCache() } } catch (e) { console.error('aman handover', e?.message) } }
  if (!(await done('mig_smm_meet_2dec'))) { try { if (await smmMeeting2Dec(env, legacyPut, nowIso)) { await mark('mig_smm_meet_2dec'); dropCache() } } catch (e) { console.error('smm meet', e?.message) } }
  if (!(await done('mig_smm_agenda_2dec')) && (await done('mig_smm_meet_2dec'))) { try { if (await smmMeetingAgenda(env, legacyPut, nowIso)) { await mark('mig_smm_agenda_2dec'); dropCache() } } catch (e) { console.error('smm agenda', e?.message) } }
  if (!(await done('mig_smm_agenda2_2dec')) && (await done('mig_smm_agenda_2dec'))) { try { if (await smmMeetingAgenda2(env, legacyPut, nowIso)) { await mark('mig_smm_agenda2_2dec'); dropCache() } } catch (e) { console.error('smm agenda2', e?.message) } }
  if (!(await done('mig_smm_agenda3_2dec')) && (await done('mig_smm_agenda2_2dec'))) { try { if (await smmMeetingAgenda3(env, legacyPut, nowIso)) { await mark('mig_smm_agenda3_2dec'); dropCache() } } catch (e) { console.error('smm agenda3', e?.message) } }
  if (!(await done('mig_franchise_kit_7dec'))) { try { if (await franchiseKitSplit(env, legacyPut, nowIso)) { await mark('mig_franchise_kit_7dec'); dropCache() } } catch (e) { console.error('franchise kit', e?.message) } }
  if (!(await done('mig_franchise_plan_7dec'))) { try { if (await franchisePlan7Dec(env, legacyPut, nowIso)) { await mark('mig_franchise_plan_7dec'); dropCache() } } catch (e) { console.error('franchise plan', e?.message) } }
  if (!(await done('mig_franchise_titles_7dec')) && (await done('mig_franchise_plan_7dec'))) { try { if (await franchiseTitleClean(env, nowIso)) { await mark('mig_franchise_titles_7dec'); dropCache() } } catch (e) { console.error('franchise titles', e?.message) } }
  if (!(await done('mig_franchise_owner_7dec'))) { try { if (await franchiseOwner(env, nowIso)) { await mark('mig_franchise_owner_7dec'); dropCache() } } catch (e) { console.error('franchise owner', e?.message) } }
  if (!(await done('mig_pj_ticks_off'))) { try { if (await projectTicksOff(env, nowIso)) { await mark('mig_pj_ticks_off'); dropCache() } } catch (e) { console.error('pj ticks', e?.message) } }
  if (!(await done('mig_restructure_7dec'))) { try { if (await restructure7Dec(env, legacyPut, nowIso)) { await mark('mig_restructure_7dec'); dropCache() } } catch (e) { console.error('restructure', e?.message) } }
  if (!(await done('mig_restore_pj_7dec')) && (await done('mig_restructure_7dec'))) { try { if (await restoreProjectLinks(env, nowIso, AMAN_ROWS)) { await mark('mig_restore_pj_7dec'); dropCache() } } catch (e) { console.error('restore pj', e?.message) } }
  if (!(await done('mig_regional_unlink_8dec')) && (await done('mig_restore_pj_7dec'))) { try { if (await regionalUnlink(env, nowIso)) { await mark('mig_regional_unlink_8dec'); dropCache() } } catch (e) { console.error('regional unlink', e?.message) } }
  if (!(await done('mig_vendor_pj_8dec')) && (await done('mig_restructure_7dec'))) { try { if (await restoreVendorPj(env, nowIso, AMAN_ROWS)) { await mark('mig_vendor_pj_8dec'); dropCache() } } catch (e) { console.error('vendor pj', e?.message) } }
  if (!(await done('mig_himanshu_it_8dec'))) { try { if (await himanshuTeams(env, legacyPut, nowIso)) { await mark('mig_himanshu_it_8dec'); dropCache() } } catch (e) { console.error('himanshu teams', e?.message) } }
  if (!(await done('mig_it_xenmag_8dec')) && (await done('mig_himanshu_it_8dec'))) { try { if (await mergeItIntoXenmag(env, legacyPut, nowIso)) { await mark('mig_it_xenmag_8dec'); dropCache() } } catch (e) { console.error('it→xenmag', e?.message) } }
  if (!(await done('mig_leaves_9dec'))) {
    try {
      const L = [['Swapnil%', '2026-12-11', '2026-12-14'], ['Snehal B%', '2026-12-26', '2026-12-29'], ['Neetu%', '2026-12-30', '2027-01-03'], ['Balaji%', '2027-01-14', '2027-01-19']]
      let ok = 0
      for (const [q, from, to] of L) {
        const e = await env.DB.prepare('SELECT id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
        if (!e) continue
        for (let d = new Date(from + 'T00:00:00Z'); d.toISOString().slice(0, 10) <= to; d.setUTCDate(d.getUTCDate() + 1))
          await env.DB.prepare("INSERT OR IGNORE INTO leave_requests (emp_id, date, kind, reason) VALUES (?,?,'Full day','Leave applied (entered by Darshan)')").bind(e.id, d.toISOString().slice(0, 10)).run()
        ok++
      }
      if (ok) await mark('mig_leaves_9dec')
    } catch (e) { console.error('leaves seed', e?.message) }
  }
  if (!(await done('mig_subdedupe_14dec'))) { try { if (await dedupeSubtasks14Dec(env)) { await mark('mig_subdedupe_14dec'); dropCache() } } catch (e) { console.error('sub dedupe', e?.message) } }
  if (!(await done('mig_affiliate_14dec'))) { try { if (await affiliate14Dec(env, legacyPut, nowIso)) { await mark('mig_affiliate_14dec'); dropCache() } } catch (e) { console.error('affiliate', e?.message) } }
  if (!(await done('mig_it_meeting_15dec'))) { try { if (await itMeeting15Dec(env, legacyPut, nowIso)) { await mark('mig_it_meeting_15dec'); dropCache() } } catch (e) { console.error('it meeting', e?.message) } }
  if (!(await done('mig_it_meeting_15dec_b'))) { try { if (await itMeeting15DecB(env, legacyPut, nowIso)) { await mark('mig_it_meeting_15dec_b'); dropCache() } } catch (e) { console.error('it meeting b', e?.message) } }
  if (!(await done('mig_fix_15dec'))) { try { if (await fix15Dec(env, legacyPut, nowIso)) { await mark('mig_fix_15dec'); dropCache() } } catch (e) { console.error('fix 15dec', e?.message) } }
  if (!(await done('mig_hi_crlib_15dec'))) { try { if (await hiCreativeLib15Dec(env, legacyPut, nowIso)) { await mark('mig_hi_crlib_15dec'); dropCache() } } catch (e) { console.error('crlib', e?.message) } }
  if (!(await done('mig_hi_crlib_15dec_b'))) { try { if (await hiCreativeLib15DecB(env, legacyPut, nowIso)) { await mark('mig_hi_crlib_15dec_b'); dropCache() } } catch (e) { console.error('crlib b', e?.message) } }
  if (!(await done('mig_ratecards_15dec'))) { try { if (await rateCards15Dec(env, legacyPut, nowIso)) { await mark('mig_ratecards_15dec'); dropCache() } } catch (e) { console.error('ratecards', e?.message) } }
  if (!(await done('mig_batch_15dec_c'))) { try { if (await batch15DecC(env, legacyPut, nowIso)) { await mark('mig_batch_15dec_c'); dropCache() } } catch (e) { console.error('batch c', e?.message) } }
  if (!(await done('mig_aman_stay_15dec'))) { try { if (await amanStayDue15Dec(env, legacyPut, nowIso)) { await mark('mig_aman_stay_15dec'); dropCache() } } catch (e) { console.error('aman stay', e?.message) } }
  if (!(await done('mig_sh_jupiter_15dec'))) { try { if (await shubhamJupiter15Dec(env, legacyPut, nowIso)) { await mark('mig_sh_jupiter_15dec'); dropCache() } } catch (e) { console.error('sh jupiter', e?.message) } }
  if (!(await done('mig_sz_16dec'))) { try { if (await snehalZ16Dec(env, legacyPut, nowIso)) { await mark('mig_sz_16dec'); dropCache() } } catch (e) { console.error('sz 16', e?.message) } }
  if (!(await done('mig_priya_exec_16dec'))) { try { if (await priyaExecution16Dec(env, legacyPut, nowIso)) { await mark('mig_priya_exec_16dec'); dropCache() } } catch (e) { console.error('priya exec 16', e?.message) } }
  if (!(await done('mig_priya_done_16dec'))) { try { if (await priyaDone16Dec(env, legacyPut, nowIso)) { await mark('mig_priya_done_16dec'); dropCache() } } catch (e) { console.error('priya done 16', e?.message) } }
  if (!(await done('mig_att_aman_16dec'))) { try { if (await attendAmanMerge16Dec(env, legacyPut, nowIso)) { await mark('mig_att_aman_16dec'); dropCache() } } catch (e) { console.error('att aman 16', e?.message) } }
  if (!(await done('mig_sh_ops_15dec'))) { try { if (await shubhamToOps15Dec(env, legacyPut, nowIso)) { await mark('mig_sh_ops_15dec'); dropCache() } } catch (e) { console.error('sh ops', e?.message) } }
  if (!(await done('mig_sh_wh_co_15dec'))) { try { if (await shubhamWhCo15Dec(env, legacyPut, nowIso)) { await mark('mig_sh_wh_co_15dec'); dropCache() } } catch (e) { console.error('sh wh co', e?.message) } }
  if (!(await done('mig_sh_sheet_15dec'))) { try { if (await shubhamSheet15Dec(env, legacyPut, nowIso)) { await mark('mig_sh_sheet_15dec'); dropCache() } } catch (e) { console.error('sh sheet', e?.message) } }
  if (!(await done('mig_sh_renew_subs_15dec'))) { try { if (await shubhamRenewalSubs15Dec(env, legacyPut, nowIso)) { await mark('mig_sh_renew_subs_15dec'); dropCache() } } catch (e) { console.error('sh renew subs', e?.message) } }
  if (!(await done('mig_sh_rent_subs_15dec'))) { try { if (await shubhamRentSubs15Dec(env, legacyPut, nowIso)) { await mark('mig_sh_rent_subs_15dec'); dropCache() } } catch (e) { console.error('sh rent subs', e?.message) } }
  if (!(await done('mig_sh_return_subs_15dec'))) { try { if (await shubhamReturnSubs15Dec(env, legacyPut, nowIso)) { await mark('mig_sh_return_subs_15dec'); dropCache() } } catch (e) { console.error('sh return subs', e?.message) } }
  if (!(await done('mig_sh_pending_bills_15dec'))) { try { if (await shubhamPendingBills15Dec(env, legacyPut, nowIso)) { await mark('mig_sh_pending_bills_15dec'); dropCache() } } catch (e) { console.error('sh pending bills', e?.message) } }
  if (!(await done('mig_sh_short_15dec'))) { try { if (await shubhamShort15Dec(env, legacyPut, nowIso)) { await mark('mig_sh_short_15dec'); dropCache() } } catch (e) { console.error('sh short', e?.message) } }
  if (!(await done('mig_sh_suspense_15dec'))) { try { if (await shubhamSuspense15Dec(env, legacyPut, nowIso)) { await mark('mig_sh_suspense_15dec'); dropCache() } } catch (e) { console.error('sh suspense', e?.message) } }
  if (!(await done('mig_nay_sofeon_16dec'))) { try { if (await naySofeon16Dec(env, legacyPut, nowIso)) { await mark('mig_nay_sofeon_16dec'); dropCache() } } catch (e) { console.error('sofeon', e?.message) } }
  if (!(await done('mig_gst_repeat_16dec'))) { try { if (await gstRepeat16Dec(env, legacyPut, nowIso)) { await mark('mig_gst_repeat_16dec'); dropCache() } } catch (e) { console.error('gst repeat', e?.message) } }
  if (!(await done('mig_gst_fix_16dec'))) { try { if (await gstFix16Dec(env, legacyPut, nowIso)) { await mark('mig_gst_fix_16dec'); dropCache() } } catch (e) { console.error('gst fix', e?.message) } }
  if (!(await done('mig_fr_list_16dec'))) { try { if (await franchList16Dec(env, legacyPut, nowIso)) { await mark('mig_fr_list_16dec'); dropCache() } } catch (e) { console.error('fr list', e?.message) } }
  if (!(await done('mig_vendor_kit_21dec'))) { try { if (await vendorKit21Dec(env, legacyPut, nowIso)) { await mark('mig_vendor_kit_21dec'); dropCache() } } catch (e) { console.error('vendor kit', e?.message) } }
  if (!(await done('mig_carrier_kit_21dec'))) { try { if (await carrierKit21Dec(env, legacyPut, nowIso)) { await mark('mig_carrier_kit_21dec'); dropCache() } } catch (e) { console.error('carrier kit', e?.message) } }
  if (!(await done('mig_balaji_vdoc_21dec'))) { try { if (await balajiVendorDoc21Dec(env, legacyPut, nowIso)) { await mark('mig_balaji_vdoc_21dec'); dropCache() } } catch (e) { console.error('balaji vdoc', e?.message) } }
  if (!(await done('mig_vendordoc_mkt_21dec'))) { try { if (await vendorDocMkt21Dec(env, nowIso)) { await mark('mig_vendordoc_mkt_21dec'); dropCache() } } catch (e) { console.error('vendordoc mkt', e?.message) } }
  if (!(await done('mig_calls_21dec'))) { try { if (await calls21Dec(env, legacyPut, nowIso)) { await mark('mig_calls_21dec'); dropCache() } } catch (e) { console.error('calls 21dec', e?.message) } }
  if (!(await done('mig_wabot_21dec'))) { try { if (await waBot21Dec(env, legacyPut, nowIso)) { await mark('mig_wabot_21dec'); dropCache() } } catch (e) { console.error('wabot', e?.message) } }
  if (!(await done('mig_ecom_21dec'))) { try { if (await ecom21Dec(env, legacyPut, nowIso)) { await mark('mig_ecom_21dec'); dropCache() } } catch (e) { console.error('ecom 21dec', e?.message) } }
  if (!(await done('mig_calls_21dec_b'))) { try { if (await calls21DecB(env, legacyPut, nowIso)) { await mark('mig_calls_21dec_b'); dropCache() } } catch (e) { console.error('calls 21dec b', e?.message) } }
  if (!(await done('mig_satan_21dec'))) { try { if (await satAnalysis21Dec(env, legacyPut, nowIso)) { await mark('mig_satan_21dec'); dropCache() } } catch (e) { console.error('sat analysis', e?.message) } }
  if (!(await done('mig_jupclose_21dec'))) { try { if (await jupiterClose21Dec(env, legacyPut, nowIso)) { await mark('mig_jupclose_21dec'); dropCache() } } catch (e) { console.error('jup close', e?.message) } }
  // 21 Dec (Darshan): the 2 "Community videos" tasks are the same — keep one (the oldest open one), delete the other copies
  if (!(await done('mig_comm_dedupe_21dec'))) { try {
    const DB = env.DB
    const { results: R } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND lower(json_extract(data, '$.title')) LIKE '%community video%'").all()
    const L = R.map((r) => ({ id: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !x.d.deleted && !/done|complete/i.test(String(x.d.status || '')))
      .sort((a, b) => String(a.d.createdAt || '').localeCompare(String(b.d.createdAt || '')))
    const at = new Date().toISOString()
    for (const x of L.slice(1)) { x.d.deleted = true; x.d.deletedBy = 'Darshan (duplicate of the other Community videos task)'; x.d.updatedAt = at
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(x.d), x.id).run() }
    if (L[0]) { const k = L[0]; k.d.title = 'Community videos'; k.d.updatedAt = at; k.d.notes = String(k.d.notes || '') + '\n\n21 Dec (Darshan sir): this is the one Community videos task — the duplicate was removed.'
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(k.d), k.id).run() }
    console.log('community dedupe', L.length); await mark('mig_comm_dedupe_21dec'); dropCache()
  } catch (e) { console.error('comm dedupe', e?.message) } }
  // 21 Dec (Darshan, correction): keep the Community videos (4) task, delete the (2) one
  if (!(await done('mig_comm_keep4_21dec'))) { try {
    const DB = env.DB
    const { results: R } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND lower(json_extract(data, '$.title')) LIKE '%community video%'").all()
    const L = R.map((r) => ({ id: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !x.d.deleted || /duplicate of the other Community/i.test(String(x.d.deletedBy || '')))
    const four = (x) => x.d.cid === 'sv-comm-11dec' || /quantity:\s*4|\(4\)/i.test(String(x.d.notes || '') + ' ' + String(x.d.title || ''))
    const keep = L.find(four)
    if (keep) { const at = new Date().toISOString()
      for (const x of L) {
        if (x === keep) { x.d.deleted = false; delete x.d.deletedBy; x.d.title = 'Community videos (4)'; x.d.notes = String(x.d.notes || '').replace(/\n\n21 Dec \(Darshan sir\): this is the one Community videos task[^\n]*/, '') + '\n\n21 Dec (Darshan sir): this is the one Community videos task (4 videos) — the 2-video copy was removed.' }
        else if (!/done|complete/i.test(String(x.d.status || ''))) { x.d.deleted = true; x.d.deletedBy = 'Darshan (keep only the 4-video Community videos task)' }
        else continue
        x.d.updatedAt = at
        await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(x.d), x.id).run()
      } }
    console.log('community keep4', L.length, !!keep); await mark('mig_comm_keep4_21dec'); dropCache()
  } catch (e) { console.error('comm keep4', e?.message) } }
  if (!(await done('mig_sw_social_21dec'))) { try { if (await swapnilSocial21Dec(env, legacyPut, nowIso)) { await mark('mig_sw_social_21dec'); dropCache() } } catch (e) { console.error('sw social', e?.message) } }
  // 21 Dec (Darshan): rename Swapnil's social task properly, take Darshan off CC, add the daily 4–5 videos plan and the ownership rule
  if (!(await done('mig_sw_social2_21dec'))) { try {
    const DB = env.DB
    const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-swapnil-social'").first()
    if (r) { const d = JSON.parse(r.data)
      d.title = 'Daily content — 4–5 videos a day (paid + organic) and the Social Media panel for every company'
      d.notes = 'Every working day (7 hours):\n' +
        '• About 5 hours — videos: plan and script in the first half, shoot 1–2 before lunch and the rest after. 4–5 videos a day, for paid campaigns (always new scripts, new videos — more for any campaign where leads drop, till it is saturated) and for organic/community growth.\n' +
        '• About 2 hours — Social Media panel (Companies → Studios → Social Media): statics, carousels, reels, shorts, stories, trends — keep every account active.\n\n' +
        'Team: Swapnil scripts and shoots; Himanshu (later also the intern) edits the same day. YOU own the final video — check Himanshu\'s editing, send back changes, approve, then post. A mistake in the edit is your responsibility too. Himanshu alone answers only for work Darshan sir gives him directly.\n\n' +
        'Companies: JDAC Logistics, GovaaBazaar, Retailer Bazaar, Distributor Bazaar, JDAC HR Consultancy, JDAC Studios, Bahiram, Jupiter (one account for Pune + Mumbai). Focus where Darshan sir says, but no account stays inactive — schedule posts ahead for the ones not in focus (like HR Consultancy runs) and post festival wishes (Christmas, New Year) for all.\n\n' +
        'Adding a post in the panel: brand → platforms (Facebook, Instagram, LinkedIn, website — one post can go to many; tick both JDAC pages if it goes to both) → type (static, carousel, reel/short, story) → tag the person in it → save. Everything shows in Tools → Creative Library so staff can share creatives with customers themselves.\n\n' +
        'Panels: Social Media = Swapnil · Performance Marketing = Om · IT & Development = Himanshu.'
      d.jp = { ...(d.jp || {}), cc: [], with: [], withEmp: [] }
      const hi = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first()
      if (hi) { d.jp.with = ['himanshu']; d.jp.withEmp = [hi.id] }
      d.updatedAt = new Date().toISOString()
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
      const sw = d.assignee_emp
      await legacyPut(env, 'task_checklist', { taskId: r.legacy_id, title: 'Every day: 4–5 videos scripted, shot, edited by Himanshu, checked by you and posted', done: 0, pos: -1, due: '2026-12-31', assignee_emp: sw, createdAt: new Date().toISOString() })
      if (hi) await pushNewTask(env, { title: d.title, due: d.due, assignee_emp: hi.id, id: 'm21-swapnil-social' }, 'Darshan sir')
    }
    await mark('mig_sw_social2_21dec'); dropCache()
  } catch (e) { console.error('sw social2', e?.message) } }
  // 21 Dec (Darshan): the daily content task repeats every working day (not due 31 Dec); the dated festival/scheduling steps become their own task
  if (!(await done('mig_sw_daily_21dec'))) { try {
    const DB = env.DB, at = new Date().toISOString(), T = '2026-12-21'
    const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-swapnil-social'").first()
    if (r) { const d = JSON.parse(r.data), sw = d.assignee_emp
      d.type = 'Recurring'; d.start = T; d.due = T; d.title = 'Daily content — 4–5 videos a day (paid + organic) and the Social Media panel for every company'
      d.jp = { ...(d.jp || {}), rep: { on: true, f: 'daily', sid: 'sw-daily-content' } }; d.updatedAt = at
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
      await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(r.legacy_id)).run()
      const C = ['Script and shoot 4–5 videos (paid + organic)', 'Himanshu edits them the same day — you check, send back changes, approve', 'Post the approved videos', '2 hours on the Social Media panel — every company active']
      for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: r.legacy_id, title: C[k], done: 0, pos: k, assignee_emp: sw, createdAt: at })
      const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
      const mk = P.map((x) => ({ rid: x.legacy_id, d: JSON.parse(x.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^marketing/i.test(String(x.d.name || '').trim()))
      if (!(await DB.prepare("SELECT 1 FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-sw-festival'").first())) {
        const t2 = 'Christmas + New Year posts for every company, and schedule posts ahead for the companies not in focus'
        const id2 = await legacyPut(env, 'tasks', { title: t2, status: 'To do', type: 'One-time', priority: 'High', start: T, due: '2026-12-31',
          notes: 'Companies: JDAC Logistics, GovaaBazaar, Retailer Bazaar, Distributor Bazaar, JDAC HR Consultancy, JDAC Studios, Bahiram, Jupiter (one account). No account stays inactive.',
          projectId: mk ? (Number(mk.rid) || mk.rid) : null, assigneeId: d.assigneeId ?? null, assignee_emp: sw, cid: 'm21-sw-festival',
          jp: { co: 'studios', by: 'darshan', o: 'swapnil', st: 'To do', tags: ['Social media'], with: [], withEmp: [] }, createdAt: at, createdBy_name: 'Darshan Soni' })
        const C2 = [['Daily content plan (paid + organic) — show Darshan sir', '2026-12-22'], ['Christmas wishes posted for all companies', '2026-12-24'], ['Posts scheduled ahead for Distributor Bazaar, Retailer Bazaar and others not in focus', '2026-12-27'], ['New Year wishes posted for all companies', '2026-12-31']]
        for (let k = 0; k < C2.length; k++) await legacyPut(env, 'task_checklist', { taskId: id2, title: C2[k][0], done: 0, pos: k, due: C2[k][1], assignee_emp: sw, createdAt: at })
      }
    }
    await mark('mig_sw_daily_21dec'); dropCache()
  } catch (e) { console.error('sw daily', e?.message) } }
  if (!(await done('mig_claude_chat_21dec'))) { try { if (await claudeChat21Dec(env, legacyPut, nowIso)) { await mark('mig_claude_chat_21dec'); dropCache() } } catch (e) { console.error('claude chat', e?.message) } }
  // 21 Dec (Darshan): Claude API chat task — Darshan works it out together with Krisam (XENMAG)
  if (!(await done('mig_claude_kr_21dec'))) { try {
    const DB = env.DB
    const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-claude-chat'").first()
    if (r) { const d = JSON.parse(r.data)
      d.title = 'Find out with Krisam how to attach the Claude API to the tracker chat section — chat and develop right there'
      d.jp = { ...(d.jp || {}), with: [...new Set([...((d.jp || {}).with || []), 'krishna'])] }
      d.notes = String(d.notes || '') + '\n\nWho: Darshan sir with Krisam (XENMAG) — find the possibilities together.'
      d.updatedAt = new Date().toISOString()
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
      await mark('mig_claude_kr_21dec'); dropCache() }
  } catch (e) { console.error('claude kr', e?.message) } }
  // 21 Dec (Darshan): describe the Claude-in-task-chat idea properly
  if (!(await done('mig_claude_desc_21dec'))) { try {
    const DB = env.DB, at = new Date().toISOString()
    const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-claude-chat'").first()
    if (r) { const d = JSON.parse(r.data)
      d.title = 'Claude inside every task chat — find the possibilities with Krisam'
      d.priority = 'High'
      d.notes = 'What we are trying to do:\nPut Claude (Claude API) inside the chat/comments window of every task in the tracker. Any employee, from that same window, can chat with Claude and get the task done right there:\n' +
        '• Ask Claude to help with the work itself — write, plan, calculate, draft mails/letters, check things.\n' +
        '• Attach files (photos, PDFs, sheets) and let Claude read and use them.\n' +
        '• Create whatever they need — a document, a letter, a plan, a creative brief — and get it back as a PDF or a link, ready to share.\n' +
        '• Update the task status with a proper description — Claude writes a clear update from what they say, so Darshan sir and Nameera see exactly where it stands.\n' +
        'If this works, most tasks can be completed inside the tracker itself.\n\n' +
        'To find out with Krisam:\n• Is it possible, and how: task chat → our server → Claude → answer back in the chat (API key only on our server, never in the app).\n' +
        '• Cost per month for our team, and a monthly spend limit.\n• Who gets it (all staff or some) and what Claude may do: answer/create only, or also change task status.\n' +
        '• Attachments in, PDF/link out — how files are stored and shared.\n• Time to build it with XENMAG, then try with one team first.'
      d.jp = { ...(d.jp || {}), with: [...new Set([...((d.jp || {}).with || []), 'krishna'])] }; d.updatedAt = at
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
      await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(r.legacy_id)).run()
      const C = [['Meet Krisam: is Claude-in-task-chat possible, and how', '2026-12-22'], ['Cost per month + spend limit + who gets it', '2026-12-23'], ['Attachments in, PDF/link out, status updates — confirm all are possible', '2026-12-23'], ['Build plan and timeline with XENMAG; try with one team first', '2026-12-24']]
      for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: r.legacy_id, title: C[k][0], done: 0, pos: k, due: C[k][1], assignee_emp: d.assignee_emp, createdAt: at })
      await mark('mig_claude_desc_21dec'); dropCache() }
  } catch (e) { console.error('claude desc', e?.message) } }
  if (!(await done('mig_cse_daily_21dec'))) { try { if (await cseDaily21Dec(env, legacyPut, nowIso)) { await mark('mig_cse_daily_21dec'); dropCache() } } catch (e) { console.error('cse daily', e?.message) } }
  if (!(await done('mig_exit_docs_22dec'))) { try { if (await exitDocs22Dec(env, legacyPut, nowIso)) { await mark('mig_exit_docs_22dec'); dropCache() } } catch (e) { console.error('exit docs', e?.message) } }
  if (!(await done('mig_orders_crm_22dec'))) { try { if (await ordersCrm22Dec(env, legacyPut, nowIso)) { await mark('mig_orders_crm_22dec'); dropCache() } } catch (e) { console.error('orders crm', e?.message) } }
  if (!(await done('mig_orderscrm_more_22dec'))) { try { if (await ordersCrmMore22Dec(env, legacyPut, nowIso)) { await mark('mig_orderscrm_more_22dec'); dropCache() } } catch (e) { console.error('orders crm more', e?.message) } }
  if (!(await done('mig_targets_22dec'))) { try { if (await targets22Dec(env, legacyPut, nowIso)) { await mark('mig_targets_22dec'); dropCache() } } catch (e) { console.error('targets 22dec', e?.message) } }
  if (!(await done('mig_aicrm_22dec'))) { try { if (await aiCrm22Dec(env, legacyPut, nowIso)) { await mark('mig_aicrm_22dec'); dropCache() } } catch (e) { console.error('ai crm 22dec', e?.message) } }
  if (!(await done('mig_vendor_mailer_22dec'))) { try { if (await vendorMailer22Dec(env, legacyPut, nowIso)) { await mark('mig_vendor_mailer_22dec'); dropCache() } } catch (e) { console.error('vendor mailer', e?.message) } }
  if (!(await done('mig_jupweek_22dec'))) { try { if (await jupWeek22Dec(env, legacyPut, nowIso)) { await mark('mig_jupweek_22dec'); dropCache() } } catch (e) { console.error('jup week', e?.message) } }
  if (!(await done('mig_shubmail_crmai_22dec'))) { try { if (await shubhamMailCrmAi22Dec(env, legacyPut, nowIso)) { await mark('mig_shubmail_crmai_22dec'); dropCache() } } catch (e) { console.error('shub mail crm ai', e?.message) } }
  if (!(await done('mig_smartsurface_23dec'))) { try { if (await smartSurface23Dec(env, legacyPut, nowIso)) { await mark('mig_smartsurface_23dec'); dropCache() } } catch (e) { console.error('smart surface', e?.message) } }
  if (!(await done('mig_claude_everywhere_23dec'))) { try { if (await claudeEverywhere23Dec(env, legacyPut, nowIso)) { await mark('mig_claude_everywhere_23dec'); dropCache() } } catch (e) { console.error('claude everywhere', e?.message) } }
  if (!(await done('mig_campnotice_23dec'))) { try { if (await campNotice23Dec(env, legacyPut, nowIso)) { await mark('mig_campnotice_23dec'); dropCache() } } catch (e) { console.error('camp notice', e?.message) } }
  if (!(await done('mig_bigship_23dec'))) { try { if (await bigship23Dec(env, legacyPut, nowIso)) { await mark('mig_bigship_23dec'); dropCache() } } catch (e) { console.error('bigship', e?.message) } }
  if (!(await done('mig_jupout_24dec'))) { try { if (await jupOutstanding24Dec(env, legacyPut, nowIso)) { await mark('mig_jupout_24dec'); dropCache() } } catch (e) { console.error('jupout', e) } }
  if (!(await done('mig_bahiram_24dec'))) { try { if (await bahiramFix24Dec(env, legacyPut, nowIso)) { await mark('mig_bahiram_24dec'); dropCache() } } catch (e) { console.error('bahiram24', e) } }
  if (!(await done('mig_gbcheckout_24dec'))) { try { if (await nayanCheckout24Dec(env, legacyPut, nowIso)) { await mark('mig_gbcheckout_24dec'); dropCache() } } catch (e) { console.error('gbcheckout', e) } }
  if (!(await done('mig_candfee_24dec'))) { try { if (await candFee24Dec(env, legacyPut, nowIso)) { await mark('mig_candfee_24dec'); dropCache() } } catch (e) { console.error('candfee', e) } }
  if (!(await done('mig_candfee2_24dec'))) { try { if (await candFee24DecB(env, legacyPut, nowIso)) { await mark('mig_candfee2_24dec'); dropCache() } } catch (e) { console.error('candfee2', e) } }
  if (!(await done('mig_rzpsms_24dec'))) { try { if (await razorpaySms24Dec(env, legacyPut, nowIso)) { await mark('mig_rzpsms_24dec'); dropCache() } } catch (e) { console.error('rzpsms', e) } }
  if (!(await done('mig_delhlp_24dec'))) { try { if (await delhiveryLp24Dec(env, legacyPut, nowIso)) { await mark('mig_delhlp_24dec'); dropCache() } } catch (e) { console.error('delhlp', e) } }
  if (!(await done('mig_recovery_25dec'))) { try { if (await recovery25Dec(env, legacyPut, nowIso)) { await mark('mig_recovery_25dec'); dropCache() } } catch (e) { console.error('recovery', e) } }
  if (!(await done('mig_csetoday_26dec'))) { try { if (await cseToday26Dec(env, legacyPut, nowIso)) { await mark('mig_csetoday_26dec'); dropCache() } } catch (e) { console.error('csetoday', e) } }
  if (!(await done('mig_mission60_26dec'))) { try { if (await mission60_26Dec(env, legacyPut, nowIso)) { await mark('mig_mission60_26dec'); dropCache() } } catch (e) { console.error('mission60', e?.message) } }
  if (!(await done('mig_mission60price_26dec'))) { try { if (await mission60Price26Dec(env, nowIso)) { await mark('mig_mission60price_26dec'); dropCache() } } catch (e) { console.error('mission60price', e?.message) } }
  if (!(await done('mig_bigsvc_26dec'))) { try { if (await bigshipServices26Dec(env, legacyPut, nowIso)) { await mark('mig_bigsvc_26dec'); dropCache() } } catch (e) { console.error('bigsvc', e?.message) } }
  if (!(await done('mig_csetodayfix_26dec'))) { try { if (await cseToday26DecFix(env)) { await mark('mig_csetodayfix_26dec'); dropCache() } } catch (e) { console.error('csetodayfix', e) } }
  if (!(await done('mig_laptop_26dec'))) { try { if (await laptop26Dec(env, legacyPut, nowIso)) { await mark('mig_laptop_26dec'); dropCache() } } catch (e) { console.error('laptop', e) } }
  if (!(await done('mig_adminbook_26dec'))) { try { if (await adminBooking26Dec(env, legacyPut, nowIso)) { await mark('mig_adminbook_26dec'); dropCache() } } catch (e) { console.error('adminbook', e) } }
  if (!(await done('mig_bsotp_26dec'))) { try { if (await bigshipOtp26Dec(env, legacyPut, nowIso)) { await mark('mig_bsotp_26dec'); dropCache() } } catch (e) { console.error('bsotp', e) } }
  if (!(await done('mig_rzpoff_26dec'))) { try { if (await rzpSmsOff26Dec(env, legacyPut, nowIso)) { await mark('mig_rzpoff_26dec'); dropCache() } } catch (e) { console.error('rzpoff', e) } }
  if (!(await done('mig_franbook_26dec'))) { try { if (await franchiseBookUi26Dec(env, legacyPut, nowIso)) { await mark('mig_franbook_26dec'); dropCache() } } catch (e) { console.error('franbook', e) } }
  if (!(await done('mig_invauto_26dec'))) { try { if (await invoiceAuto26Dec(env, legacyPut, nowIso)) { await mark('mig_invauto_26dec'); dropCache() } } catch (e) { console.error('invauto', e) } }
  if (!(await done('mig_wallet_26dec'))) { try { if (await walletCashfree26Dec(env, legacyPut, nowIso)) { await mark('mig_wallet_26dec'); dropCache() } } catch (e) { console.error('wallet', e) } }
  if (!(await done('mig_anurag_26dec'))) { try { if (await anuragPickup26Dec(env, legacyPut, nowIso)) { await mark('mig_anurag_26dec'); dropCache() } } catch (e) { console.error('anurag', e) } }
  if (!(await done('mig_juphrbill_27dec'))) { try { if (await jupHrBill27Dec(env, legacyPut, nowIso)) { await mark('mig_juphrbill_27dec'); dropCache() } } catch (e) { console.error('juphrbill', e) } }
  if (!(await done('mig_smmcall_28dec'))) { try { if (await smmCall28Dec(env, legacyPut, nowIso)) { await mark('mig_smmcall_28dec'); dropCache() } } catch (e) { console.error('smmcall', e) } }
  if (!(await done('mig_acpl_28dec'))) { try { if (await acpl28Dec(env, legacyPut, nowIso)) { await mark('mig_acpl_28dec'); dropCache() } } catch (e) { console.error('acpl', e) } }
  if (!(await done('mig_meetal_29dec'))) { try { if (await meetal29Dec(env, legacyPut, nowIso)) { await mark('mig_meetal_29dec'); dropCache() } } catch (e) { console.error('meetal 29 dec', e?.message) } }
  if (!(await done('mig_aicrm_29dec'))) { try { if (await aiCrmManager29Dec(env, legacyPut, nowIso)) { await mark('mig_aicrm_29dec'); dropCache() } } catch (e) { console.error('aicrm', e) } }
  if (!(await done('mig_aicrmdeck_29dec'))) { try { if (await aiCrmDeck29Dec(env, legacyPut, nowIso)) { await mark('mig_aicrmdeck_29dec'); dropCache() } } catch (e) { console.error('aicrmdeck', e) } }
  if (!(await done('mig_aicrmteam_29dec'))) { try { if (await aiCrmTeam29Dec(env, legacyPut, nowIso)) { await mark('mig_aicrmteam_29dec'); dropCache() } } catch (e) { console.error('aicrmteam', e) } }
  if (!(await done('mig_mailcrm_1jan'))) { try { if (await mailCrm1Jan(env, legacyPut, nowIso)) { await mark('mig_mailcrm_1jan'); dropCache() } } catch (e) { console.error('mailcrm', e) } }
  if (!(await done('mig_call_2jan'))) { try { if (await call2Jan(env, legacyPut, nowIso)) { await mark('mig_call_2jan'); dropCache() } } catch (e) { console.error('call 2 jan', e?.message) } }
  if (!(await done('mig_call_23dec'))) { try { if (await call23Dec(env, legacyPut, nowIso)) { await mark('mig_call_23dec'); dropCache() } } catch (e) { console.error('call 23 dec', e?.message) } }
  // 22 Dec (Darshan): pivot task — the profitability model (sheet) is built; attach it and add the next steps (live dashboard, targets via CSE)
  if (!(await done('mig_pivot_sheet_22dec'))) { try {
    const DB = env.DB, at = new Date().toISOString()
    const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-pivot'").first()
    if (r) { const d = JSON.parse(r.data)
      d.notes = String(d.notes || '') + '\n\nUPDATE 22 Dec — DONE: the profitability model is built (sheet "JDAC profitability tracker", attached under Videos & files). It sets: monthly overheads ₹10,25,000 (₹41,000 a working day) + profit target ₹7,00,000 = ₹17,25,000 the team must earn in gross profit a month (₹69,000 a day, 25 working days). Each person gets a profit share → revenue target a day and a month and a break-even revenue a day, by their business\'s gross margin: Balaji (vendor onboarding 3/day + local cargo), Snehal B (HR companies 2/day + 8 placements/month), Mohin (e-commerce courier), Neetu and Imran (cargo API + local cargo), Atmaram (FMCG Goa ₹25,000/day), Darshan sir (FMCG ₹2 lakh + Studios retainers), Om (Studios new clients ₹1 lakh + 6 FMCG combos/day). Bookings sheet: every sale with seller, business, sale value, purchase cost → gross profit.\n\nNEXT STEP: a live dashboard in the tracker — each person\'s target vs actual (revenue, gross profit, break-even) for Today / Yesterday / This month, and the company total against ₹7 lakh profit; targets set and followed through the CSE daily check.'
      d.priority = 'High'; d.due = '2026-12-31'
      d.jp = { ...(d.jp || {}), media: [...(((d.jp || {}).media) || []).filter((m) => !/LXm5Mjgs2etvLocQA3kjLr/.test(m.u || '')), { u: 'https://claude.ai/artifact/LXm5Mjgs2etvLocQA3kjLr', n: 'JDAC profitability tracker (targets + bookings sheet)' }] }
      d.updatedAt = at
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
      const C = [['Profitability model sheet built: overheads, ₹7 lakh profit target, per-person targets', '2026-12-22', 1], ['Live dashboard in the tracker: target vs actual per person — Today / Yesterday / This month', '2026-12-27', 0], ['Every sale entered with seller, business, sale value and cost (CSE daily check)', '2026-12-24', 0], ['Review the dashboard daily in the one-to-ones; adjust profit shares if needed', '2026-12-31', 0]]
      for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: r.legacy_id, title: C[k][0], done: C[k][2], pos: 20 + k, due: C[k][1], assignee_emp: d.assignee_emp, createdAt: at })
      await mark('mig_pivot_sheet_22dec'); dropCache() }
  } catch (e) { console.error('pivot sheet', e?.message) } }
  // 22 Dec 12:07 (Darshan): pivot task — next step written in: live Profit dashboard, editable targets, each employee's own view
  if (!(await done('mig_pivot_dash_22dec'))) { try {
    const DB = env.DB, at = new Date().toISOString()
    const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-pivot'").first()
    if (r) { const d = JSON.parse(r.data)
      d.notes = String(d.notes || '') + '\n\nNEXT STEP — LIVE PROFIT DASHBOARD IN THE TRACKER (web + phone):\n1) Targets in the tracker: each person\'s business lines with revenue target a day / a month, gross margin and break-even, copied from the sheet. Darshan and Nameera can edit them any time and give each person different targets; the tracker becomes the master copy.\n2) Real-time actuals: every booking entered in the tracker (seller, business, campaign, sale value, cost) — later filled automatically by the JDAC.in orders API — plus leads, calls and talk time from the CRM.\n3) Filters: Today / Yesterday / This month.\n4) Company view (Darshan, Nameera): gross profit vs ₹69,000 a day and ₹17,25,000 a month, break-even ₹41,000 a day, progress to ₹7 lakh profit; one row per person and per campaign with target vs actual, % achieved, red/amber/green.\n5) Employee view: each person sees only their own target vs actual on their own dashboard (today, yesterday, month), so they know every day where they stand.\n6) Per campaign: ad spend, leads, orders, revenue, gross profit, cost per order, ROAS.\nGaps to close first: bookings not entered yet, cost per order, campaign tag on each order, daily ad spend, talk-time targets, logins for Atmaram and Snehal B.'
      d.updatedAt = at
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
      const C = [['Targets set and editable in the tracker per person and business (from the sheet)', '2026-12-24'], ['"Add booking" entry: seller, business, campaign, sale value, cost', '2026-12-24'], ['Employee dashboard: own target vs actual — Today / Yesterday / This month', '2026-12-27'], ['Company + campaign view for Darshan and Nameera: profit vs ₹7 lakh goal, red/amber/green', '2026-12-27'], ['Daily ad spend per campaign into the tracker', '2026-12-29']]
      for (let k = 0; k < C.length; k++) await legacyPut(env, 'task_checklist', { taskId: r.legacy_id, title: C[k][0], done: 0, pos: 30 + k, due: C[k][1], assignee_emp: d.assignee_emp, createdAt: at })
      await mark('mig_pivot_dash_22dec'); dropCache() }
  } catch (e) { console.error('pivot dash', e?.message) } }
  if (!(await done('mig_shubham_21dec'))) { try { if (await shubhamExit21Dec(env, legacyPut, nowIso)) { await mark('mig_shubham_21dec'); dropCache() } } catch (e) { console.error('shubham', e?.message) } }
  if (!(await done('mig_transkit_21dec'))) { try { if (await transKit21Dec(env, legacyPut, nowIso)) { await mark('mig_transkit_21dec'); dropCache() } } catch (e) { console.error('transkit', e?.message) } }
  // 21 Dec (Darshan): the transporters creative task moves to the Marketing team — Darshan with Himanshu (Balaji kept in CC to use the kit)
  if (!(await done('mig_transkit_mk_21dec'))) { try {
    const DB = env.DB
    const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'm21-transporter-creative'").first()
    if (r) {
      const d = JSON.parse(r.data)
      const { results: P } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
      const mk = P.map((x) => ({ rid: x.legacy_id, d: JSON.parse(x.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto).find((x) => /^marketing/i.test(String(x.d.name || '').trim()))
      const hi = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Himanshu%' ORDER BY id LIMIT 1").first()
      const ba = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Balaji%' ORDER BY id LIMIT 1").first()
      if (mk) d.projectId = Number(mk.rid) || mk.rid
      d.jp = { ...(d.jp || {}), with: hi ? ['himanshu'] : [], withEmp: hi ? [hi.id] : [], cc: ['balaji'] }
      d.updatedAt = new Date().toISOString()
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run()
      if (hi) await pushNewTask(env, { title: d.title, due: d.due, assignee_emp: hi.id, id: 'm21-transporter-creative' }, 'Darshan sir')
      await mark('mig_transkit_mk_21dec'); dropCache()
    }
  } catch (e) { console.error('transkit mk', e?.message) } }
  // 26 Dec (Darshan): make sure the Directors Team exists with Darshan + Meetal (re-check)
  if (!(await done('mig_directors_v2_26dec'))) { try { if (await directors21Dec(env, legacyPut, nowIso)) { await mark('mig_directors_v2_26dec'); dropCache() } } catch (e) { console.error('directors v2', e?.message) } }
  if (!(await done('mig_directors_21dec'))) { try { if (await directors21Dec(env, legacyPut, nowIso)) { await mark('mig_directors_21dec'); dropCache() } } catch (e) { console.error('directors', e?.message) } }
  if (!(await done('mig_xenmag_21dec'))) { try { if (await xenmag21Dec(env, legacyPut, nowIso)) { await mark('mig_xenmag_21dec'); dropCache() } } catch (e) { console.error('xenmag', e?.message) } }
  if (!(await done('mig_jupiter_lp_19dec'))) { try { if (await jupiterLP19Dec(env, legacyPut, nowIso)) { await mark('mig_jupiter_lp_19dec'); dropCache() } } catch (e) { console.error('jupiter lp', e?.message) } }
  if (!(await done('mig_homecare_19dec'))) { try { if (await homeCare19Dec(env, legacyPut, nowIso)) { await mark('mig_homecare_19dec'); dropCache() } } catch (e) { console.error('homecare', e?.message) } }
  if (!(await done('mig_amplify_19dec'))) { try { if (await amplify19Dec(env, legacyPut, nowIso)) { await mark('mig_amplify_19dec'); dropCache() } } catch (e) { console.error('amplify', e?.message) } }
  if (!(await done('mig_aman_adv_18dec'))) { try { if (await amanAdvance18Dec(env, legacyPut, nowIso)) { await mark('mig_aman_adv_18dec'); dropCache() } } catch (e) { console.error('aman adv', e?.message) } }
  if (!(await done('mig_ai_fiesta_16dec'))) { try { if (await aiFiesta16Dec(env, legacyPut, nowIso)) { await mark('mig_ai_fiesta_16dec'); dropCache() } } catch (e) { console.error('ai fiesta', e?.message) } }
  if (!(await done('mig_bh_offer_16dec'))) { try { if (await bhOffer16Dec(env)) { await mark('mig_bh_offer_16dec'); dropCache() } } catch (e) { console.error('bh offer', e?.message) } }
  // 16 Dec (Darshan): two copies of "WHATSAPP API INTEGRATION" (26 Nov) — keep one (the one with most subtasks / oldest), delete the other
  // 16 Dec (data-loss fix): bring back the 100 tasks wrongly wiped from Darshan's screen between 18:30 and 19:30 IST (not deleted by a person)
  if (!(await done('mig_restore_wipe_16dec'))) { try {
    const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.deleted') IN (1, 'true') AND substr(COALESCE(json_extract(data, '$.closedAt'), ''), 1, 13) = '2026-12-16T13'").all()
    const at = new Date().toISOString(); let n = 0
    for (const r of results) {
      const d = JSON.parse(r.data); if (d.deletedBy) continue
      const st = d.jp && d.jp.st && !/^(closed)$/i.test(d.jp.st) ? d.jp.st : 'To do'
      d.deleted = false; d.status = /done|complete/i.test(st) ? 'Completed' : st; delete d.closedAt; d.updatedAt = at; d.restoredAt = at
      await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run(); n++
    }
    console.log('restored tasks', n); await mark('mig_restore_wipe_16dec'); dropCache()
  } catch (e) { console.error('restore wipe', e?.message) } }
  // 18 Dec (Darshan): Aman has left — his tasks handed over / closed, Alliances team folded into Admin, his login switched off
  if (!(await done('mig_aman_exit_18dec'))) { try {
    const DB = env.DB, at = new Date().toISOString()
    const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
    const ba = await emp('Balaji%'), da = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END, id LIMIT 1").first()
    const am = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND (lower(name) = 'aman' OR lower(name) LIKE 'aman %') ORDER BY id LIMIT 1").first()
    const { results: PR } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()
    const P = PR.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !/archiv|closed/i.test(String(x.d.status || '')) && !x.d.mergedInto)
    const admin = P.find((x) => /^admin/i.test(String(x.d.name || '').trim())), alli = P.find((x) => /^alliances?/i.test(String(x.d.name || '').trim()))
    const { results: TR } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks'").all()
    const T = TR.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !x.d.deleted)
    const put = (x) => DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(x.d), x.rid).run()
    const ev = (x, t) => { x.d.jp = x.d.jp || {}; x.d.jp.log = [...(x.d.jp.log || []), { id: 'l' + Date.now() + Math.random().toString(36).slice(2, 5), k: 'ev', e: 'own', t, by: 'darshan', d: at.slice(0, 10), at: at.slice(11, 16) }] }
    const noAman = (a) => (Array.isArray(a) ? a.filter((k) => !/^aman/i.test(String(k))) : a)
    // 1. vendor development → Balaji owns it: local transporters from the campaign
    const vd = T.find((x) => x.d.cid === 'vd-kickoff')
    if (vd && ba) { Object.assign(vd.d, { title: 'Vendor development — local transporters from our campaign: talk to them and onboard them', status: 'To do', start: '2026-12-19', due: '2026-12-31', assignee_emp: ba.id, assigneeId: ba.legacy_id ?? null, updatedAt: at,
      notes: 'Aman has left. Darshan sir discussed this with Balaji on 18 Dec — Balaji owns vendor development now.\n\n• 5 vendor videos are already shot; the campaign runs from 19 Dec.\n• Local transporters who respond to the campaign come to Balaji.\n• Balaji talks to each of them, explains JDAC, and onboards them as vendors.\n• Note every transporter called and onboarded in this task.',
      projectId: admin ? (Number(admin.rid) || admin.rid) : vd.d.projectId })
      vd.d.jp = { ...(vd.d.jp || {}), o: 'balaji', with: ['darshan'], withEmp: da ? [da.id] : [], st: 'To do' }; ev(vd, 'Aman has left → given to Balaji (vendor development · local transporters)'); await put(vd) }
    // 2. regional carriers (7) → Darshan negotiates
    const rc = T.find((x) => x.d.cid === 'aman-dec-T5')
    if (rc && da) { Object.assign(rc.d, { assignee_emp: da.id, assigneeId: da.legacy_id ?? null, updatedAt: at, notes: 'Aman has left (18 Dec). Darshan sir owns this now and negotiates with the 7 regional carriers himself (VRL, ACPL, Om Logistics, Safexpress, Shree Maruti, Trackon, Prasanna): get quotations → negotiate → onboard.\n\n' + String(rc.d.notes || ''),
      projectId: admin ? (Number(admin.rid) || admin.rid) : rc.d.projectId })
      rc.d.jp = { ...(rc.d.jp || {}), o: 'darshan', with: noAman((rc.d.jp || {}).with) || [] }; ev(rc, 'Aman has left → Darshan sir negotiates with the 7 carriers'); await put(rc) }
    // 3. tasks no longer needed
    for (const x of T.filter((x) => ['aman-dec-T13', 'aman-dec-T20', 'aman-dec-T18', 'aman-dec-T9'].includes(x.d.cid))) { x.d.deleted = true; x.d.deletedBy = 'Darshan (Aman left)'; x.d.updatedAt = at; await put(x) }
    // 4. Alliances team → its tasks move to Admin, the team is closed
    if (alli && admin) {
      for (const x of T.filter((x) => String(x.d.projectId) === String(alli.rid) && !['aman-dec-T13', 'aman-dec-T20', 'aman-dec-T18', 'aman-dec-T9'].includes(x.d.cid))) { x.d.projectId = Number(admin.rid) || admin.rid; x.d.updatedAt = at; await put(x) }
      alli.d.status = 'Archived'; alli.d.archivedAt = at; alli.d.mergedInto = 'Admin'
      await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'projects' AND legacy_id = ?").bind(JSON.stringify(alli.d), alli.rid).run()
    }
    // 5. Aman: login off (cannot sign in on web or phone), out of every team
    if (am) {
      await DB.prepare('UPDATE employees SET active = 0 WHERE id = ?').bind(am.id).run()
      await DB.prepare("DELETE FROM legacy_records WHERE tbl = 'project_members' AND CAST(json_extract(data, '$.emp_id') AS TEXT) = ?").bind(String(am.id)).run()
    }
    await mark('mig_aman_exit_18dec'); dropCache()
  } catch (e) { console.error('aman exit', e?.message) } }
  // 18 Dec (Darshan): Aman's projects get new owners — Vendor Development → Balaji; Regional Carriers, Business Development, Franchise Development → Darshan
  if (!(await done('mig_aman_proj_18dec'))) { try {
    const r = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first()
    if (r) { const st = JSON.parse(r.data); const L = Array.isArray(st.tkProj) ? st.tkProj : []
      const emp = (q) => env.DB.prepare('SELECT id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
      const ba = await emp('Balaji%'), da = await env.DB.prepare("SELECT id FROM employees WHERE active = 1 AND (role = 'boss' OR name LIKE 'Darshan%') ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END LIMIT 1").first()
      let n = 0
      for (const p of L) { if (!/^aman/i.test(String(p.own || ''))) continue
        if (/vendor/i.test(String(p.n || ''))) { p.own = 'balaji'; if (ba) p.ownEmp = ba.id } else { p.own = 'darshan'; if (da) p.ownEmp = da.id }
        n++ }
      if (n) { st.tkProj = L; st.updatedAt = new Date().toISOString(); await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'team_settings' AND legacy_id = 'main'").bind(JSON.stringify(st)).run() } }
    await mark('mig_aman_proj_18dec')
  } catch (e) { console.error('aman proj', e?.message) } }
  // 18 Dec (Darshan): projects clean-up after Aman left — only Regional Carriers stays (Darshan, due 31 Dec);
  // Franchise: store layout → Swapnil + Himanshu by 31 Jan, the 3 store-opening tasks deleted; BD Sales Kit deleted;
  // Franchise Development, Business Development and Vendor Development projects deleted
  if (!(await done('mig_proj_clean_18dec'))) { try {
    const DB = env.DB, at = new Date().toISOString(), GONE = ['pj_franchise', 'pj_bizdev', 'pj_vendor']
    const emp = (q) => DB.prepare('SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE ? ORDER BY id LIMIT 1').bind(q).first()
    const sw = await emp('Swapnil%'), hi = await emp('Himanshu%')
    const { results: TR } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks'").all()
    const T = TR.map((r) => ({ rid: r.legacy_id, d: JSON.parse(r.data) })).filter((x) => !x.d.deleted)
    const put = (x) => { x.d.updatedAt = at; return DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(x.d), x.rid).run() }
    const pjOf = (x) => String(((x.d.jp || {}).pj) || '')
    const ttl = (x) => String(x.d.title || '')
    for (const x of T) {
      const t = ttl(x), inFr = pjOf(x) === 'pj_franchise' || /franchis/i.test(t)
      if (x.d.cid === 'aman-dec-T11' || (/^\s*BD sales kit/i.test(t))) { x.d.deleted = true; x.d.deletedBy = 'Darshan (projects clean-up)'; await put(x); continue }
      if (inFr && (/first franchis\w*\s+store\s+live/i.test(t) || /layout done.*material/i.test(t) || /^first franchis\w*\s+store\b(?!.*layout)/i.test(t))) { x.d.deleted = true; x.d.deletedBy = 'Darshan (projects clean-up)'; await put(x); continue }
      if (inFr && /store layout/i.test(t) && sw) {
        x.d.assignee_emp = sw.id; x.d.assigneeId = sw.legacy_id ?? null; x.d.due = '2027-01-31'
        x.d.jp = { ...(x.d.jp || {}), o: 'swapnil', with: hi ? ['himanshu'] : [], withEmp: hi ? [hi.id] : [] }
        if (/done|complete/i.test(String(x.d.status || ''))) { x.d.status = 'To do'; x.d.jp.st = 'To do' }
      }
      if (x.d.cid === 'aman-dec-T5') x.d.due = '2026-12-31'
      if (GONE.includes(pjOf(x))) { x.d.jp = { ...(x.d.jp || {}) }; delete x.d.jp.pj }
      if (GONE.includes(pjOf(x)) || x.d.cid === 'aman-dec-T5' || (inFr && /store layout/i.test(t))) await put(x)
    }
    const r = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first()
    if (r) { const st = JSON.parse(r.data); st.tkProj = (Array.isArray(st.tkProj) ? st.tkProj : []).filter((p) => !GONE.includes(p.id))
      const rc = st.tkProj.find((p) => p.id === 'pj_regional'); if (rc) { rc.own = 'darshan'; rc.due = '2026-12-31' }
      st.updatedAt = at; await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'team_settings' AND legacy_id = 'main'").bind(JSON.stringify(st)).run() }
    await mark('mig_proj_clean_18dec'); dropCache()
  } catch (e) { console.error('proj clean', e?.message) } }
  if (!(await done('mig_wa_dup_16dec'))) { try {
    const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND upper(trim(json_extract(data, '$.title'))) = 'WHATSAPP API INTEGRATION' AND COALESCE(json_extract(data, '$.deleted'), 0) = 0").all()
    if (results.length > 1) {
      const cnt = async (id) => (await env.DB.prepare("SELECT count(*) AS n FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) = ?").bind(String(id)).first()).n
      const L = []; for (const r of results) { const d = JSON.parse(r.data); L.push({ r, d, n: await cnt(d.id ?? r.legacy_id), c: String(d.createdAt || '') }) }
      L.sort((a, b) => b.n - a.n || a.c.localeCompare(b.c))
      const at = new Date().toISOString()
      for (const x of L.slice(1)) { x.d.deleted = true; x.d.updatedAt = at; x.d.deletedBy = 'Darshan (duplicate)'; await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(x.d), x.r.legacy_id).run() }
    }
    await mark('mig_wa_dup_16dec'); dropCache()
  } catch (e) { console.error('wa dup', e?.message) } }
  if (!(await done('mig_rt_options_16dec'))) { try { if (await rtOptionsTask16Dec(env)) { await mark('mig_rt_options_16dec'); dropCache() } } catch (e) { console.error('rt options', e?.message) } }
  // 16 Dec (Darshan): every lead outside the Franchisee CRM was a test — remove them from every CRM and panel (hidden, panels drop them)
  if (!(await done('mig_leads_wipe_16dec'))) { try { const at = new Date().toISOString(); const r = await env.DB.prepare("UPDATE legacy_records SET data = json_set(data, '$.hidden', 1, '$.hiddenAt', ?, '$.hiddenBy', 'Darshan (wipe non-franchise)', '$.srv', ?) WHERE tbl = 'meta_leads' AND COALESCE(json_extract(data, '$.seg'), '') <> 'fr' AND json_extract(data, '$.hidden') IS NULL").bind(at, at).run(); await mark('mig_leads_wipe_16dec'); console.log('leads wiped', r.meta && r.meta.changes) } catch (e) { console.error('leads wipe', e?.message) } }
  // 16 Dec (Darshan): removed test leads are gone for good — only a blank marker (id + hidden) stays so every panel drops them
  if ((await done('mig_leads_wipe_16dec')) && !(await done('mig_leads_purge_16dec'))) { try { const at = new Date().toISOString(); await env.DB.prepare("UPDATE legacy_records SET data = json_object('id', legacy_id, 'hidden', 1, 'srv', ?) WHERE tbl = 'meta_leads' AND json_extract(data, '$.hidden') = 1").bind(at).run(); await mark('mig_leads_purge_16dec') } catch (e) { console.error('leads purge', e?.message) } }
  // 16 Dec (Darshan): old 'New lead · …' pop-ups (sent to everyone before alerts went to one person) — clear them all
  if (!(await done('mig_lead_alerts_clear_16dec'))) { try { await env.DB.prepare('CREATE TABLE IF NOT EXISTS alert_inbox (id INTEGER PRIMARY KEY AUTOINCREMENT, emp_id INTEGER NOT NULL, title TEXT, body TEXT, data TEXT, created_at TEXT NOT NULL, seen INTEGER DEFAULT 0)').run(); await env.DB.prepare("UPDATE alert_inbox SET seen = 1 WHERE seen = 0 AND (json_extract(data, '$.kind') = 'lead' OR title LIKE 'New lead · %')").run(); await mark('mig_lead_alerts_clear_16dec') } catch (e) { console.error('lead alerts clear', e?.message) } }
  if (!(await done('mig_rt_darshan_16dec'))) { try { if (await rtAddDarshan16Dec(env)) { await mark('mig_rt_darshan_16dec'); dropCache() } } catch (e) { console.error('rt darshan', e?.message) } }
  if (!(await done('mig_carriers_one_14dec'))) { try { if (await carriersOne14Dec(env, nowIso)) { await mark('mig_carriers_one_14dec'); dropCache() } } catch (e) { console.error('carriers one', e?.message) } }
  if (!(await done('mig_kyc_meeting_14dec'))) { try { if (await kycMeeting14Dec(env, nowIso)) { await mark('mig_kyc_meeting_14dec'); dropCache() } } catch (e) { console.error('kyc meeting', e?.message) } }
  if (!(await done('mig_choconut_14dec'))) { try { if (await choconutDispatch14Dec(env, legacyPut, nowIso)) { await mark('mig_choconut_14dec'); dropCache() } } catch (e) { console.error('choconut', e?.message) } }
  if (!(await done('mig_dedupe_cid_14dec'))) { try { if (await dedupeCid14Dec(env, nowIso)) { await mark('mig_dedupe_cid_14dec'); dropCache() } } catch (e) { console.error('dedupe cid', e?.message) } }
  // 14 Dec (Darshan): Nayan is a XENMAG retainer, not payroll — mark him so attendance leaves him out
  if (!(await done('mig_nayan_ret_14dec'))) { try { await env.DB.prepare("UPDATE employees SET designation = 'Retainer · XENMAG (IT)' WHERE active = 1 AND lower(name) LIKE 'nayan%' AND lower(COALESCE(designation,'')) NOT LIKE '%retainer%'").run(); await mark('mig_nayan_ret_14dec'); dropCache() } catch (e) { console.error('nayan ret', e?.message) } }
  if (!(await done('mig_weekplan_14dec'))) { try { if (await weekPlan14Dec(env, legacyPut, nowIso)) { await mark('mig_weekplan_14dec'); dropCache() } } catch (e) { console.error('week plan', e?.message) } }
  if (!(await done('mig_snehal_billing_14dec'))) { try { if (await snehalBilling14Dec(env, legacyPut, nowIso)) { await mark('mig_snehal_billing_14dec'); dropCache() } } catch (e) { console.error('snehal billing', e?.message) } }
  if (!(await done('mig_kyc_14dec'))) { try { if (await kyc14Dec(env, legacyPut, nowIso)) { await mark('mig_kyc_14dec'); dropCache() } } catch (e) { console.error('kyc', e?.message) } }
  if (!(await done('mig_meta_leads_14dec'))) { try { if (await metaLeads14Dec(env, legacyPut, nowIso)) { await mark('mig_meta_leads_14dec'); dropCache() } } catch (e) { console.error('meta leads', e?.message) } }
  if (!(await done('mig_api_zones_14dec'))) { try { if (await apiZones14Dec(env, legacyPut, nowIso)) { await mark('mig_api_zones_14dec'); dropCache() } } catch (e) { console.error('api zones', e?.message) } }
  if (!(await done('mig_snehal_coi_13dec'))) { try { if (await snehalCoi13Dec(env, legacyPut, nowIso)) { await mark('mig_snehal_coi_13dec'); dropCache() } } catch (e) { console.error('snehal coi', e?.message) } }
  if (!(await done('mig_himanshu_fbcrm_12dec'))) { try { if (await himanshuFbCrm12Dec(env, legacyPut, nowIso)) { await mark('mig_himanshu_fbcrm_12dec'); dropCache() } } catch (e) { console.error('himanshu fb crm', e?.message) } }
  if (!(await done('mig_nameera_12dec'))) { try { if (await nameera12Dec(env, legacyPut, nowIso)) { await mark('mig_nameera_12dec'); dropCache() } } catch (e) { console.error('nameera 12dec', e?.message) } }
  if (!(await done('mig_superfone_qs_10dec'))) { try { if (await superfoneQs10Dec(env, legacyPut, nowIso)) { await mark('mig_superfone_qs_10dec'); dropCache() } } catch (e) { console.error('superfone qs', e?.message) } }
  if (!(await done('mig_priya_train_10dec'))) { try { if (await salesAgentTrain10Dec(env, legacyPut, nowIso)) { await mark('mig_priya_train_10dec'); dropCache() } } catch (e) { console.error('priya train', e?.message) } }
  if (!(await done('mig_dayplan_10dec'))) { try { if (await dayPlan10Dec(env, legacyPut, nowIso)) { await mark('mig_dayplan_10dec'); dropCache() } } catch (e) { console.error('day plan', e?.message) } }
  if (!(await done('mig_it_tasks_8dec')) && (await done('mig_it_xenmag_8dec'))) { try { if (await itTasks8Dec(env, legacyPut, nowIso)) { await mark('mig_it_tasks_8dec'); dropCache() } } catch (e) { console.error('it tasks', e?.message) } }
  if (!(await done('mig_tracker_pj_8dec')) && (await done('mig_it_xenmag_8dec'))) { try { if (await trackerProject8Dec(env, legacyPut, nowIso)) { await mark('mig_tracker_pj_8dec'); dropCache() } } catch (e) { console.error('tracker project', e?.message) } }
  if (!(await done('mig_gb_ads_8dec'))) { try { if (await govaaAds8Dec(env, legacyPut, nowIso)) { await mark('mig_gb_ads_8dec'); dropCache() } } catch (e) { console.error('gb ads tasks', e?.message) } }
  if (!(await done('mig_swapnil_videos_8dec'))) { try { if (await swapnilVideos8Dec(env, legacyPut, nowIso)) { await mark('mig_swapnil_videos_8dec'); dropCache() } } catch (e) { console.error('swapnil videos', e?.message) } }
  if (!(await done('mig_hi_firebase_8dec'))) { try { if (await himanshuFirebase8Dec(env, legacyPut, nowIso)) { await mark('mig_hi_firebase_8dec'); dropCache() } } catch (e) { console.error('hi firebase', e?.message) } }
  if (!(await done('mig_hi_hr999_8dec'))) { try { if (await himanshuHrLink8Dec(env, legacyPut, nowIso)) { await mark('mig_hi_hr999_8dec'); dropCache() } } catch (e) { console.error('hi hr link', e?.message) } }
  if (!(await done('mig_na_aman_hotel_10dec'))) { try { if (await nameeraAmanHotel10Dec(env, legacyPut, nowIso)) { await mark('mig_na_aman_hotel_10dec'); dropCache() } } catch (e) { console.error('aman hotel', e?.message) } }
  if (!(await done('mig_na_daily_repeat_11dec'))) { try { if (await naDailyRepeat11Dec(env, legacyPut, nowIso)) { await mark('mig_na_daily_repeat_11dec'); dropCache() } } catch (e) { console.error('na daily repeat', e?.message) } }
  if (!(await done('mig_priya_merge_14dec'))) { try { await mark('mig_priya_merge_14dec'); await priyaMerge14Dec(env, legacyPut, nowIso); dropCache() } catch (e) { console.error('priya merge', e?.message) } }
  if (!(await done('mig_na_daily_dedupe_11dec'))) { try { await mark('mig_na_daily_dedupe_11dec'); await naDailyDedupe11Dec(env, legacyPut, nowIso); dropCache() } catch (e) { console.error('na dedupe', e?.message) } }
  if (!(await done('mig_hotel_bahiram_10dec'))) { try { if (await hotelBahiram10Dec(env, legacyPut, nowIso)) { await mark('mig_hotel_bahiram_10dec'); dropCache() } } catch (e) { console.error('hotel bahiram', e?.message) } }
  if (!(await done('mig_aman_mumbai_sat_10dec'))) { try { if (await amanMumbaiSat10Dec(env, legacyPut, nowIso)) { await mark('mig_aman_mumbai_sat_10dec'); dropCache() } } catch (e) { console.error('aman sat', e?.message) } }
  if (!(await done('mig_hr_onboard_form_10dec'))) { try { if (await seedHrOnboardForm(env)) { await mark('mig_hr_onboard_form_10dec'); dropCache() } } catch (e) { console.error('hr form', e?.message) } }
  if (!(await done('mig_hr_company_form_15dec'))) { try { if (await seedHrCompanyForm(env)) { await mark('mig_hr_company_form_15dec'); dropCache() } } catch (e) { console.error('hr company form', e?.message) } }
  if (!(await done('mig_hr_company_form_short_15dec'))) { try { if (await shortenHrCompanyForm(env)) { await mark('mig_hr_company_form_short_15dec'); dropCache() } } catch (e) { console.error('hr company form short', e?.message) } }
  if (!(await done('mig_hr_company_form_pay_15dec'))) { try { if (await payInHrCompanyForm(env)) { await mark('mig_hr_company_form_pay_15dec'); dropCache() } } catch (e) { console.error('hr company form pay', e?.message) } }
  if (!(await done('mig_hr_company_form_wallet_15dec'))) { try { if (await walletNoteHrCompanyForm(env)) { await mark('mig_hr_company_form_wallet_15dec'); dropCache() } } catch (e) { console.error('hr company form wallet', e?.message) } }
  if (!(await done('mig_hr_company_form_wallet2_15dec'))) { try { if (await walletStartHrCompanyForm(env)) { await mark('mig_hr_company_form_wallet2_15dec'); dropCache() } } catch (e) { console.error('hr company form wallet2', e?.message) } }
  // 22 Dec (Darshan): her name is spelt Meetal Soni
  if (!(await done('mig_meetal_name_22dec'))) { try { await env.DB.prepare("UPDATE employees SET name = 'Meetal Soni' WHERE lower(name) = 'mital soni'").run(); await mark('mig_meetal_name_22dec'); dropCache() } catch (e) { console.error('meetal name', e?.message) } }
  // 22 Dec (Darshan): Nayan works at Pune HO, not Pune Camp
  // 23 Dec (Darshan): a second mobile number per employee — either number (or the User ID) logs in
  if (!(await done('mig_phone2_23dec'))) { try { await env.DB.prepare('ALTER TABLE employees ADD COLUMN phone2 TEXT').run() } catch (e) {} await mark('mig_phone2_23dec'); dropCache() }
  if (!(await done('mig_cse_walkin_28dec'))) { try { if (await cseWalkin28Dec(env, legacyPut, nowIso)) { await mark('mig_cse_walkin_28dec'); dropCache() } } catch (e) { console.error('cse walkin', e?.message) } }
  if (!(await done('mig_swapnil_print_28dec'))) { try { if (await swapnilPrint28Dec(env, legacyPut, nowIso)) { await mark('mig_swapnil_print_28dec'); dropCache() } } catch (e) { console.error('swapnil print', e?.message) } }
  if (!(await done('mig_zubair_camp_24dec'))) { try { await env.DB.prepare("UPDATE employees SET work_location = 'Pune Camp' WHERE name LIKE 'Zubair%' AND active = 1").run(); await mark('mig_zubair_camp_24dec'); dropCache() } catch (e) { console.error('zubair loc', e?.message) } }
  if (!(await done('mig_nayan_pune_ho_22dec'))) { try { await env.DB.prepare("UPDATE employees SET work_location = 'Pune HO' WHERE name LIKE 'Nayan%' AND active = 1").run(); await mark('mig_nayan_pune_ho_22dec'); dropCache() } catch (e) { console.error('nayan loc', e?.message) } }
  if (!(await done('mig_kyc_doc_task_18dec'))) { try { if (await seedKycDocTask18Dec(env, legacyPut, nowIso)) { await mark('mig_kyc_doc_task_18dec'); dropCache() } } catch (e) { console.error('kyc task', e?.message) } }
  if (!(await done('mig_cse_notes_16dec'))) { try { if (await cseNotes16Dec(env)) { await mark('mig_cse_notes_16dec'); dropCache() } } catch (e) { console.error('cse notes', e?.message) } }
  if (!(await done('mig_snehalz_out_hr_9dec'))) { try { if (await snehalZOutOfHr9Dec(env)) { await mark('mig_snehalz_out_hr_9dec'); dropCache() } } catch (e) { console.error('snehalz hr', e?.message) } }
  if (!(await done('mig_hi_hr_wa_9dec'))) { try { if (await himanshuHrWhatsapp9Dec(env, legacyPut, nowIso)) { await mark('mig_hi_hr_wa_9dec'); dropCache() } } catch (e) { console.error('hi hr wa', e?.message) } }
  if (!(await done('mig_hi_diwali_8dec'))) { try { if (await himanshuDiwali8Dec(env, legacyPut, nowIso)) { await mark('mig_hi_diwali_8dec'); dropCache() } } catch (e) { console.error('hi diwali', e?.message) } }
  if (!(await done('mig_video_titles_8dec')) && (await done('mig_swapnil_videos_8dec'))) { try { if (await videoTitles8Dec(env, nowIso)) { await mark('mig_video_titles_8dec'); dropCache() } } catch (e) { console.error('video titles', e?.message) } }
  if (!(await done('mig_comm_log_8dec')) && (await done('mig_swapnil_videos_8dec'))) { try { if (await communityToLog8Dec(env, nowIso)) { await mark('mig_comm_log_8dec'); dropCache() } } catch (e) { console.error('comm log', e?.message) } }
  if (!(await done('mig_tanuja_exit_9dec'))) { try { await env.DB.prepare("UPDATE employees SET active = 0, status = 'Inactive', exit_date = COALESCE(exit_date, '2026-11-24') WHERE lower(name) LIKE 'tanuja%'").run(); await mark('mig_tanuja_exit_9dec'); dropCache() } catch (e) { console.error('tanuja exit', e?.message) } }
  if (!(await done('mig_om_adsul_exit_9dec'))) { try { await env.DB.prepare("UPDATE employees SET active = 0, status = 'Inactive', exit_date = COALESCE(exit_date, '2026-12-09') WHERE lower(name) LIKE 'om adsul%'").run(); await mark('mig_om_adsul_exit_9dec'); dropCache() } catch (e) { console.error('om adsul exit', e?.message) } }
  if (!(await done('mig_hi_itfix_8dec'))) { try { if (await himanshuItFix8Dec(env, legacyPut, nowIso)) { await mark('mig_hi_itfix_8dec'); dropCache() } } catch (e) { console.error('hi it fix', e?.message) } }
  if (!(await done('mig_aman_visits_8dec'))) { try { if (await amanVisits8Dec(env, legacyPut, nowIso)) { await mark('mig_aman_visits_8dec'); dropCache() } } catch (e) { console.error('aman visits', e?.message) } }
  if (!(await done('mig_kit_links_8dec')) && (await done('mig_aman_visits_8dec'))) { try { if (await kitLinks8Dec(env, nowIso)) { await mark('mig_kit_links_8dec'); dropCache() } } catch (e) { console.error('kit links', e?.message) } }
  if (!(await done('mig_acpl_mail_8dec'))) { try { if (await acplMail8Dec(env, legacyPut, nowIso)) { await mark('mig_acpl_mail_8dec'); dropCache() } } catch (e) { console.error('acpl mail', e?.message) } }
  if (!(await done('mig_aman_visits_fix_8dec')) && (await done('mig_aman_visits_8dec'))) { try { if (await amanVisitsFix8Dec(env, legacyPut, nowIso)) { await mark('mig_aman_visits_fix_8dec'); dropCache() } } catch (e) { console.error('aman visits fix', e?.message) } }
  if (!(await done('mig_sales_agent_8dec'))) { try { if (await salesAgent8Dec(env, legacyPut, nowIso)) { await mark('mig_sales_agent_8dec'); dropCache() } } catch (e) { console.error('sales agent', e?.message) } }
  if (!(await done('mig_sales_agent_ppl_8dec')) && (await done('mig_sales_agent_8dec'))) { try { if (await salesAgentPeople8Dec(env, nowIso)) { await mark('mig_sales_agent_ppl_8dec'); dropCache() } } catch (e) { console.error('sales agent people', e?.message) } }
  if (!(await done('mig_vd_kickoff_8dec'))) { try { if (await vendorMeet8Dec(env, legacyPut, nowIso)) { await mark('mig_vd_kickoff_8dec'); dropCache() } } catch (e) { console.error('vd kickoff', e?.message) } }
  if (!(await done('mig_na_check_8dec'))) { try { if (await nameeraCheck8Dec(env, legacyPut, nowIso)) { await mark('mig_na_check_8dec'); dropCache() } } catch (e) { console.error('na check', e?.message) } }
  if (!(await done('mig_hr_policy_8dec'))) { try { if (await hrPolicy8Dec(env, legacyPut, nowIso)) { await mark('mig_hr_policy_8dec'); dropCache() } } catch (e) { console.error('hr policy', e?.message) } }
  if (!(await done('mig_cost_calcs_8dec')) && (await done('mig_hr_policy_8dec'))) { try { if (await costCalcs8Dec(env, legacyPut, nowIso)) { await mark('mig_cost_calcs_8dec'); dropCache() } } catch (e) { console.error('cost calcs', e?.message) } }
  // 8 Dec (Darshan, call): franchise video plan details; Pune franchise campaign → 10 Dec; GovaaBazaar bid cap → 10 Dec; Valentine's plan → 15 Dec
  if (!(await done('mig_plan_dates_8dec_b'))) { try {
    const DB = env.DB
    const task = async (cid) => { const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first(); return r ? { id: r.legacy_id, d: JSON.parse(r.data) } : null }
    const save = (t) => { t.d.updatedAt = nowIso(); return DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(t.d), t.id).run() }
    const subDue = async (t, map) => { const tid = String(t.d.id ?? t.id); const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) IN (?, ?)").bind(tid, String(t.id)).all()
      for (const r of results) { const c = JSON.parse(r.data); const k = Object.keys(map).find((x) => String(c.title || '').toLowerCase().startsWith(x)); if (k) { c.due = map[k]; await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(JSON.stringify(c), r.legacy_id).run() } } }
    let n = 0
    const vp = await task('fd-video-plan')
    if (vp) { if (!/20 franchise conversions/.test(vp.d.notes || '')) vp.d.notes = String(vp.d.notes || '').replace(/\n\nWho:[\s\S]*$/, '') + '\n\nPlan agreed on 8 Dec:\n• Goal: 20 franchise conversions — this is a big lead campaign with several people involved.\n• Om plans the franchise videos together with Swapnil (what to show, how many, ad formats) and the budget for the campaign.\n• Ads must run at an aggressive level and be live by 11 Dec, when Aman arrives in Pune, so leads start coming in from that day — all prep done before that.\n• Mohin filters the leads and lines up meetings with Aman.\n• Video shoot + edit is Swapnil\'s separate task (task 2).\n\nWho: Om, Swapnil, Darshan sir'; await save(vp); n++ }
    const cp = await task('fd-campaign')
    if (cp) { cp.d.start = '2026-12-10'; cp.d.due = '2026-12-10'; await save(cp); await subDue(cp, { 'audience': '2026-12-10', 'lead form': '2026-12-10', 'go live': '2026-12-10' }); n++ }
    const bc = await task('gb-ads-bidcap')
    if (bc) { bc.d.due = '2026-12-10'; await save(bc); await subDue(bc, { 'set up bid cap': '2026-12-10', 'step the cap': '2026-12-10', 'compare levels': '2026-12-10' }); n++ }
    const vl = await task('gb-ads-valentine')
    if (vl) { vl.d.start = '2026-12-10'; vl.d.due = '2026-12-15'; await save(vl); await subDue(vl, { 'get the valentine': '2026-12-10', 'draft': '2026-12-13', 'budget': '2026-12-14', 'plan approved': '2026-12-15' }); n++ }
    if (n) { await mark('mig_plan_dates_8dec_b'); dropCache() }
  } catch (e) { console.error('plan dates 8dec b', e?.message) } }
  // 8 Dec (Darshan, call): old "Pune Campaigns" task (from the 5 Dec plan) deleted; Vendor Development goal = 20 vendors live in Pune by 31 Dec, owner Aman, with Operations + Admin
  if (!(await done('mig_vendor_goal_8dec'))) { try {
    const DB = env.DB
    const pc = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'aman-dec-T7'").first()
    if (pc) { const d = JSON.parse(pc.data); d.deleted = 1; d.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), pc.legacy_id).run() }
    const r = await DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first()
    if (r) { const cur = JSON.parse(r.data); const p = (cur.tkProj || []).find((x) => x.id === 'pj_vendor')
      if (p) { const am = await DB.prepare("SELECT id FROM employees WHERE active = 1 AND name LIKE 'Aman%' ORDER BY id LIMIT 1").first()
        p.goal = '20 vendors live in Pune'; p.due = '2026-12-31'; p.co = 'log'; p.team = 'ally'; p.teams = [...new Set([...(p.teams || []), 'ally', 'ops', 'admin'])]; if (am) { p.ownEmp = am.id; delete p.own }
        cur.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'team_settings' AND legacy_id = 'main'").bind(JSON.stringify(cur)).run() } }
    await mark('mig_vendor_goal_8dec'); dropCache()
  } catch (e) { console.error('vendor goal 8dec', e?.message) } }
  // 8 Dec (Darshan, call): Vendor tasks with "No project" → Vendor Development; Vendor Sales Kit belongs to Alliances Team, owner Aman (not Marketing)
  if (!(await done('mig_vendor_pj_8dec_b'))) { try {
    const DB = env.DB
    const al = (await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'projects'").all()).results.find((r) => JSON.parse(r.data).name === 'Alliances Team')
    const am = await DB.prepare("SELECT id, legacy_id FROM employees WHERE active = 1 AND name LIKE 'Aman%' ORDER BY id LIMIT 1").first()
    let n = 0
    for (const cid of ['aman-dec-T18', 'aman-dec-T19', 'aman-dec-T20']) {
      const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first(); if (!r) continue
      const d = JSON.parse(r.data); d.jp = { ...(d.jp || {}), pj: 'pj_vendor' }
      if (cid === 'aman-dec-T18') { if (al) d.projectId = Number(al.legacy_id) || al.legacy_id; if (am) { d.assignee_emp = am.id; d.assigneeId = am.legacy_id ?? null; d.jp.withEmp = [] } }
      d.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run(); n++
    }
    if (n) { await mark('mig_vendor_pj_8dec_b'); dropCache() }
  } catch (e) { console.error('vendor pj 8dec b', e?.message) } }
  // 8 Dec (Darshan, call): Aman arrives in Pune on 11 Dec → brief with Aman on 11 Dec; ads live 10 Dec → franchise lead calls on 11 Dec
  if (!(await done('mig_fd_dates_11dec'))) { try {
    const DB = env.DB; let n = 0
    const fix = async (cid, start, due, subs) => { const r = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = ?").bind(cid).first(); if (!r) return
      const d = JSON.parse(r.data); d.start = start; d.due = due; d.updatedAt = nowIso(); await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run(); n++
      const tid = String(d.id ?? r.legacy_id); const { results } = await DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) IN (?, ?)").bind(tid, String(r.legacy_id)).all()
      for (const c of results) { const x = JSON.parse(c.data); x.due = subs; await DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'task_checklist' AND legacy_id = ?").bind(JSON.stringify(x), c.legacy_id).run() } }
    await fix('fd-aman-brief', '2026-12-11', '2026-12-11', '2026-12-11')
    await fix('fd-lead-calls', '2026-12-11', '2026-12-11', '2026-12-11')
    if (n) { await mark('mig_fd_dates_11dec'); dropCache() }
  } catch (e) { console.error('fd dates 11dec', e?.message) } }
  // 8 Dec (Darshan, call): GovaaBazaar Christmas creatives task due 11 Dec (creatives live from 11 Dec)
  if (!(await done('mig_gb_xmas_11dec'))) { try {
    const r = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'gb-ads-xmas'").first()
    if (r) { const d = JSON.parse(r.data); d.due = '2026-12-11'; d.updatedAt = nowIso(); await env.DB.prepare("UPDATE legacy_records SET data = ? WHERE tbl = 'tasks' AND legacy_id = ?").bind(JSON.stringify(d), r.legacy_id).run(); await mark('mig_gb_xmas_11dec'); dropCache() }
  } catch (e) { console.error('gb xmas 11dec', e?.message) } }
  // 8 Dec (Darshan): the subtask "Script approved by Darshan sir" in "1 · Franchise video — plan meeting + script" is wrong — delete it
  if (!(await done('mig_fd_script_approve_del'))) { try {
    const t = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'tasks' AND json_extract(data, '$.cid') = 'fd-video-plan'").first()
    if (t) { const id = String(JSON.parse(t.data).id ?? t.legacy_id)
      await env.DB.prepare("DELETE FROM legacy_records WHERE tbl = 'task_checklist' AND CAST(json_extract(data, '$.taskId') AS TEXT) IN (?, ?) AND lower(json_extract(data, '$.title')) LIKE 'script approved by darshan%'").bind(id, String(t.legacy_id)).run()
      await mark('mig_fd_script_approve_del'); dropCache() }
  } catch (e) { console.error('fd script approve del', e?.message) } }
  if (!(await done('mig_desks_v1'))) { try { await migrateDesks(env, (await env.DB.prepare('SELECT id, legacy_id FROM employees').all()).results); await mark('mig_desks_v1') } catch (e) { console.error('desk migration', e?.message) } }
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS usage_daily (day TEXT PRIMARY KEY, requests INTEGER NOT NULL DEFAULT 0)').run()
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS legacy_records (tbl TEXT NOT NULL, legacy_id TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (tbl, legacy_id))').run()
  // Office वालों के लिए भी live GPS (जैसे घर से काम) — employees.live_track
  if (!(await hasCol('employees', 'live_track'))) {
    await env.DB.prepare('ALTER TABLE employees ADD COLUMN live_track INTEGER NOT NULL DEFAULT 0').run()
  }
  if (!(await done('mig_live_himanshu'))) {
    const r = await env.DB.prepare("UPDATE employees SET live_track = 1 WHERE username = 'himanshu'").run()
    if (r.meta?.changes) { await audit(env, null, 'live_track_on', 'employees', 'himanshu', null, { live_track: 1 }); await mark('mig_live_himanshu') }
  }
  // पुराना tracker 5–14 Nov 2026 बंद था: Himanshu के लिए Present (बाकी लोग HR/Boss panel से भरेंगे)
  if (!(await done('mig_gap_himanshu_2026_11'))) {
    const e = await env.DB.prepare("SELECT id FROM employees WHERE username = 'himanshu'").first()
    if (e) {
      const dates = ['05', '06', '07', '09', '10', '11', '12', '13', '14'].map((d) => `2026-11-${d}`)
      await env.DB.batch(dates.map((d) => env.DB.prepare("INSERT OR IGNORE INTO attendance_marks (emp_id, date, status, reason) VALUES (?, ?, 'Present', 'Old system was down (5–14 Nov) — Present')").bind(e.id, d)))
      await audit(env, null, 'gap_present', 'attendance_marks', String(e.id), null, { dates })
      await mark('mig_gap_himanshu_2026_11')
    }
  }
}

// पहली बार employees डालना — सिर्फ तब जब table खाली हो, और सिर्फ INSERT INTO employees
on('POST', '/api/setup/seed', async (env, req) => {
  const n = (await env.DB.prepare('SELECT count(*) AS n FROM employees').first()).n
  if (n > 0) throw new HttpError(403, 'Already set up')
  const b = await body(req)
  const list = Array.isArray(b.statements) ? b.statements : []
  if (!list.length || !list.every((q) => /^INSERT INTO employees \(/.test(q) && !/;\s*\S/.test(q.replace(/;\s*$/, '')))) throw bad('Only employee inserts allowed')
  await env.DB.batch(list.map((q) => env.DB.prepare(q.replace(/;\s*$/, ''))))
  const c = (await env.DB.prepare('SELECT count(*) AS n FROM employees').first()).n
  await audit(env, null, 'setup_seed', 'employees', null, null, { count: c })
  return json({ ok: true, employees: c })
})

// ── Entry ─────────────────────────────────────────────────────────────────
export default {
  async fetch(req, env0, ctx) {
    let env = env0
    usagePending++
    if (usagePending >= 20 && ctx) ctx.waitUntil(flushUsage(env0))
    const h = cors(env, req)
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h })
    const url = new URL(req.url)
    try {
      await ensureSchema(env0, ctx)
      if (!env.TOKEN_SECRET) env = { ...env0, TOKEN_SECRET: await tokenSecret(env0) }
      for (const r of routes) {
        if (r.method !== req.method) continue
        const m = url.pathname.match(r.re)
        if (m) {
          const res = await r.fn(env, req, url, m.groups || {})
          for (const [k, v] of Object.entries(h)) res.headers.set(k, v)
          return res
        }
      }
      throw new HttpError(404, 'Not found')
    } catch (e) {
      const status = e.status || 500
      if (status === 500) { console.error(e); try { ctx && ctx.waitUntil ? ctx.waitUntil(logErr(env, req.method + ' ' + url.pathname, e)) : await logErr(env, req.method + ' ' + url.pathname, e) } catch { /* */ } }
      return json({ error: status === 500 ? 'Server error — data safe, try again' : e.message, ...(status === 500 && (url.pathname === '/api/health' || url.pathname === '/api/dev/encread') ? { why: String(e?.message || e).slice(0, 300) } : {}) }, status, h)
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(ensureSchema(env, ctx).then(() => flushUsage(env)).then(() => runCron(env)))
  },
}
