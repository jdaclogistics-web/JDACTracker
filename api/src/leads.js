// Meta (Facebook / Instagram) lead ads → CRM (11 Dec 2026).
// Every lead form filled on a company's Meta ads is stored here and handed to every panel's CRM:
//  • webhook  GET/POST /api/hook/meta/:co   (Meta app → Webhooks → Page → "leadgen"; verify token "jdac-<co>")
//  • backup   every cron run (5 min) the Page's lead forms are read directly, so nothing is missed even without the webhook
//  • panel    GET /api/crm/leads?since=…    new / changed leads for the CRM board
// Needs: the company's Page access token saved in CRMs & connections → "Facebook & Instagram lead ads" (stored as cm_keys <co>:meta).
// Each lead keeps name, phone and every form question with its answer, in the order the form asked them.
// Leads from a form / campaign / ad set with "franchise" in its name go to the Franchisee leads CRM (seg "fr").

import { pushToEmployees } from './push.js'

const G = 'https://graph.facebook.com/v21.0'
const TBL = 'meta_leads'
const nowIso = () => new Date().toISOString()

async function pageToken(env, co) {
  const r = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'cm_keys' AND legacy_id = ?").bind(co + ':meta').first()
  if (!r) return null
  const s = (JSON.parse(r.data).s || {})
  return s.token || null
}
async function gget(path, token) {
  const sep = path.includes('?') ? '&' : '?'
  const r = await fetch(G + path + sep + 'access_token=' + encodeURIComponent(token))
  const d = await r.json().catch(() => ({}))
  if (!r.ok || d.error) throw new Error((d.error && d.error.message) || ('Meta ' + r.status))
  return d
}

const formCache = new Map()
async function formInfo(id, token) {
  if (formCache.has(id)) return formCache.get(id)
  let f = { id, name: '', q: {} }
  try {
    const d = await gget(`/${id}?fields=name,questions`, token)
    f = { id, name: d.name || '', q: Object.fromEntries((d.questions || []).map((q) => [q.key, q.label || q.key])) }
  } catch (e) { /* form name / labels are a nice-to-have */ }
  formCache.set(id, f)
  return f
}

const STD = { full_name: 'Full name', first_name: 'First name', last_name: 'Last name', phone_number: 'Phone number', email: 'Email', city: 'City', state: 'State', zip: 'PIN code', post_code: 'PIN code', company_name: 'Company name', job_title: 'Job title', work_email: 'Work email', work_phone_number: 'Work phone' }
const pretty = (k) => STD[k] || String(k).replace(/[_?]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^./, (c) => c.toUpperCase())
const ph10 = (v) => { const d = String(v || '').replace(/\D/g, ''); return d.length > 10 ? d.slice(-10) : d }

// One Meta lead → the row the CRM needs
async function shape(co, L, token) {
  const f = L.form_id ? await formInfo(L.form_id, token) : { name: '', q: {} }
  const fd = L.field_data || []
  const get = (...keys) => { for (const k of keys) { const x = fd.find((y) => y.name === k); if (x && x.values && x.values[0]) return String(x.values[0]) } return '' }
  const name = get('full_name') || [get('first_name'), get('last_name')].filter(Boolean).join(' ')
  const phone = get('phone_number', 'work_phone_number')
  const qa = fd.map((x) => [f.q[x.name] || pretty(x.name), (x.values || []).join(', ').replace(/_/g, ' ')])
  const txt = [L.form_name || f.name, L.campaign_name, L.adset_name, L.ad_name].join(' ')
  return {
    id: String(L.id), co, seg: /franchis/i.test(txt) ? 'fr' : (co === 'log' ? 'cu' : ''),
    n: name || (phone ? '+91 ' + ph10(phone) : 'Meta lead'), ph: ph10(phone), email: get('email', 'work_email'), city: get('city'),
    qa, form: L.form_id || '', formName: L.form_name || f.name || '',
    camp: L.campaign_name || '', campId: L.campaign_id || '', adset: L.adset_name || '', ad: L.ad_name || '', adId: L.ad_id || '',
    platform: L.platform || '', organic: !!L.is_organic, created: L.created_time ? new Date(L.created_time).toISOString() : nowIso(),
  }
}
async function store(env, row) {
  const old = await env.DB.prepare('SELECT data FROM legacy_records WHERE tbl = ? AND legacy_id = ?').bind(TBL, row.id).first()
  if (old) return false
  row.srv = nowIso()
  // 29 Dec (Darshan): a company with two CRMs (HR Consultancy · Company / · Employees) lists each CRM's Meta form IDs in
  // CRMs → Connections → Facebook & Instagram lead ads; a lead from a listed form goes only to that CRM.
  if (row.form && row.platform !== 'web') {
    try {
      const k = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'cm_keys' AND legacy_id = ?").bind(row.co + ':meta').first()
      const sx = k ? (JSON.parse(k.data).s || {}) : {}
      for (const [key, v] of Object.entries(sx)) {
        const m = /^forms_([a-z]{1,6})$/.exec(key)
        if (m && String(v).split(/[\s,;]+/).filter(Boolean).includes(String(row.form))) { row.seg = m[1]; break }
      }
    } catch (e) { console.error('form route', e?.message) }
  }
  try { const a = await assignLead(env, row); if (a) { row.to = a.k; row.toEmp = a.e.id } } catch (e) { console.error('lead assign', e?.message) }
  await env.DB.prepare('INSERT INTO legacy_records (tbl, legacy_id, data) VALUES (?, ?, ?)').bind(TBL, row.id, JSON.stringify(row)).run()
  await notifyLead(env, row)
  return true
}

// ── Phone alert for every new lead, named by company + CRM (12 Dec 2026) ──
// Goes to admins (Darshan, Nameera…) as a lock-screen notification + the panel's bell; tapping it opens the lead.
// New company / CRM? Add it to these two lists and its alerts get the right name.
const CO_NM = { log: 'JDAC Logistics', gb: 'GovaaBazaar', jup: 'Jupiter Pune', hr: 'HR Consultancy', studios: 'JDAC Studios' }
const CRM_NM = { 'log:cu': 'Sellers CRM', 'log:tr': 'Vendors CRM', 'log:fr': 'Franchisee CRM', 'hr:cl': 'Company CRM', 'hr:js': 'Employees CRM' }
export function leadSource(row) {
  if (row.platform === 'web') return 'Website · ' + (row.formName || 'form')
  return (row.platform === 'ig' ? 'Instagram' : 'Facebook') + ' lead ad' + (row.camp ? ' · ' + row.camp : '')
}
// 16 Dec (Darshan): a new lead goes to ONE person of that CRM's team (taking turns), and only that person gets the alert.
// Darshan and Nameera get no alert per lead — one summary at 8 pm instead (leadSummary, from the cron).
// CRM teams: saved from the panel (CRMs → Team) into team_settings.crmCfg; until then these defaults.
const CRM_TEAM0 = { 'log:cu': ['neetu', 'balaji', 'imran'], 'log:tr': ['mohin', 'omadsul', 'shubham'], 'log:fr': ['balaji', 'mohin'], log: ['neetu', 'balaji', 'imran'], gb: ['atmaram'], jup: ['zubair', 'shubham'], 'hr:cl': ['nameera', 'snehalb'], 'hr:js': ['nameera', 'snehalb'], hr: ['nameera', 'snehalb'], studios: ['omparvate', 'swapnil', 'himanshu'] }
const nmKeys = (n) => { const p = String(n || '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean); if (!p.length) return []; const f = p[0], l = p[p.length - 1]; return [...new Set([f, p.join(''), p.length > 1 ? f + l[0] : f, p.length > 1 ? f + l : f])] }
async function crmCfg(env) { try { const r = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = 'team_settings' AND legacy_id = 'main'").first(); return (r && JSON.parse(r.data).crmCfg) || {} } catch { return {} } }
export async function assignLead(env, row) {
  const fk = row.co + (row.seg ? ':' + row.seg : ''), cfg = await crmCfg(env)
  const c = (cfg[fk] && cfg[fk].team && cfg[fk].team.length ? cfg[fk] : null) || (CRM_TEAM0[fk] ? (cfg[fk] || {}) : (cfg[row.co] || {}))
  if (c.assign === 'manual') return null
  let team = (Array.isArray(c.team) && c.team.length ? c.team : (CRM_TEAM0[fk] || CRM_TEAM0[row.co] || [])).filter((k) => !/^(darshan|nameera)$/.test(k))
  if (c.assign === 'fixed' && c.fixed) team = [c.fixed]
  if (!team.length) return null
  const { results } = await env.DB.prepare('SELECT id, name FROM employees WHERE active = 1').all()
  const byKey = {}; for (const e of results || []) for (const k of nmKeys(e.name)) (byKey[k] = byKey[k] || []).push(e)
  const ppl = team.map((k) => { const L = byKey[k] || []; return L.length === 1 ? { k, e: L[0] } : null }).filter(Boolean)
  if (!ppl.length) return null
  const sk = 'crm_turn_' + fk, st = await env.DB.prepare('SELECT value FROM app_settings WHERE key = ?').bind(sk).first()
  const i = ((st ? Number(st.value) : -1) + 1) % ppl.length
  await env.DB.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(sk, String(i)).run()
  return ppl[i]
}
async function notifyLead(env, row) {
  try {
    if (!row.toEmp) return
    const crm = CRM_NM[row.co + ':' + row.seg] || 'CRM', co = CO_NM[row.co] || row.co
    const ph = row.ph ? ' · ' + row.ph.replace(/(\d{5})(\d{5})/, '$1 $2') : ''
    const skip = new Set([row.n, row.ph].map((x) => String(x || '').toLowerCase()))
    const bits = (row.qa || []).map((x) => String(x[1] || '').trim()).filter((v) => v && v.length <= 40 && !skip.has(v.toLowerCase()) && v.replace(/\D/g, '').length < 10).slice(0, 3)
    await pushToEmployees(env, [row.toEmp], {
      title: `New lead for you · ${co} · ${crm}`,
      body: `${row.n}${ph}${bits.length ? '\n' + bits.join(' · ') : ''}\nFrom: ${leadSource(row)}`,
      data: { tab: 'tasks', taskId: 'lead:' + row.id, kind: 'lead', co: row.co, seg: row.seg || '' },
      tag: 'lead-' + row.id,
    })
  } catch (e) { console.error('lead alert', e?.message) }
}
// 8 pm IST: one summary to Darshan and Nameera — how many leads came today, per company and CRM
export async function leadSummary(env, today) {
  const now = new Date(Date.now() + 5.5 * 3600e3)
  if (now.getUTCHours() < 20) return
  const k = 'lead_sum_' + today
  if (await env.DB.prepare('SELECT 1 FROM app_settings WHERE key = ?').bind(k).first()) return
  await env.DB.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?)').bind(k, '1').run()
  const from = new Date(Date.parse(today + 'T00:00:00+05:30')).toISOString()
  const { results } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = ? AND json_extract(data, '$.srv') >= ?").bind(TBL, from).all()
  const L = (results || []).map((r) => JSON.parse(r.data)).filter((x) => !x.hidden), by = {}
  for (const x of L) { const n = (CO_NM[x.co] || x.co) + ' · ' + (CRM_NM[x.co + ':' + x.seg] || 'CRM'); by[n] = (by[n] || 0) + 1 }
  const lines = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n}: ${c}`)
  const { results: tops } = await env.DB.prepare('SELECT id, name, username, role FROM employees WHERE active = 1').all()
  const ids = (tops || []).filter((e) => e.role === 'boss' || /^(darshan|nameera|namira)\b/i.test(String(e.name || '').trim()) || /^(darshan|nameera|namira)/i.test(String(e.username || ''))).map((e) => e.id)
  if (!ids.length) return
  await pushToEmployees(env, ids, { title: `📊 Today's leads: ${L.length}`, body: L.length ? lines.join('\n') : 'No new leads today.', data: { tab: 'crm' }, tag: 'lead-sum-' + today })
}
const LEAD_FIELDS = 'id,created_time,field_data,form_id,ad_id,ad_name,adset_name,campaign_id,campaign_name,platform,is_organic'

async function fetchLead(env, co, leadId, token) {
  const L = await gget(`/${leadId}?fields=${LEAD_FIELDS}`, token)
  return store(env, await shape(co, L, token))
}

// Read every active lead form on the Page (backup to the webhook; also fills in leads from before the token was saved)
export async function pollMetaLeads(env) {
  const { results } = await env.DB.prepare("SELECT legacy_id, data FROM legacy_records WHERE tbl = 'cm_keys' AND legacy_id LIKE '%:meta'").all()
  let added = 0
  for (const r of results) {
    const co = r.legacy_id.split(':')[0], token = (JSON.parse(r.data).s || {}).token
    if (!token) continue
    const stKey = 'meta_poll_' + co
    const st = await env.DB.prepare('SELECT value FROM app_settings WHERE key = ?').bind(stKey).first()
    const since = st ? JSON.parse(st.value).t : Math.floor(Date.now() / 1000) - 3 * 86400 // first run: last 3 days
    const started = Math.floor(Date.now() / 1000)
    let err = ''
    try {
      const forms = await gget('/me/leadgen_forms?fields=id,name,status&limit=100', token)
      for (const f of forms.data || []) {
        if (f.status && f.status !== 'ACTIVE') continue
        formCache.delete(f.id)
        let url = `/${f.id}/leads?fields=${LEAD_FIELDS}&limit=100&filtering=` + encodeURIComponent(JSON.stringify([{ field: 'time_created', operator: 'GREATER_THAN', value: since - 300 }]))
        for (let page = 0; url && page < 10; page++) {
          const d = await gget(url, token)
          for (const L of d.data || []) { L.form_name = L.form_name || f.name; if (await store(env, await shape(co, L, token))) added++ }
          const nx = d.paging && d.paging.next
         if (nx) {
  const nextUrl = new URL(nx, G + '/')
  nextUrl.searchParams.delete('access_token')
  url = `/${f.id}/leads${nextUrl.search}`
} else {
  url = null
}
        }
      }
    } catch (e) { err = String(e.message || e).slice(0, 300) }
    await env.DB.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
      .bind(stKey, JSON.stringify({ t: err ? since : started, at: nowIso(), err })).run()
  }
  return added
}

export function registerLeads(on, X) {
  const { json, body, bad, HttpError, authUser, needAdmin } = X

  // Meta webhook check (Verify token = jdac-<company>, e.g. jdac-log)
  on('GET', '/api/hook/meta/:co', async (env, req, url, p) => {
    const ok = url.searchParams.get('hub.mode') === 'subscribe' && url.searchParams.get('hub.verify_token') === 'jdac-' + p.co
    if (!ok) throw new HttpError(403, 'Verify token does not match')
    return new Response(url.searchParams.get('hub.challenge') || '', { status: 200, headers: { 'Content-Type': 'text/plain' } })
  })
  // Meta sends only the lead id; the lead itself is read with the company's own Page token (so a fake call can't inject data)
  on('POST', '/api/hook/meta/:co', async (env, req, url, p) => {
    if (!/^[a-z0-9]{2,20}$/.test(p.co)) throw bad('co?')
    const b = await body(req), token = await pageToken(env, p.co)
    let n = 0
    if (token) {
      for (const e of b.entry || []) for (const c of e.changes || []) {
        const v = c.value || {}
        if (c.field === 'leadgen' && v.leadgen_id) { try { if (await fetchLead(env, p.co, String(v.leadgen_id), token)) n++ } catch (x) { console.error('leadgen', x.message) } }
      }
    }
    return json({ ok: true, added: n })
  })

  // Website landing-page forms → same CRM (12 Dec 2026). Public: no login, so input is checked and capped.
  // POST /api/hook/web/:co   body {form, name, mobile, qa:[[question, answer]…], page, camp, hp}
  // Sent as text/plain from the page (no CORS pre-flight). "franchise" in the form or page name → Franchisee leads CRM.
  on('POST', '/api/hook/web/:co', async (env, req, url, p) => {
    if (!/^[a-z0-9]{2,20}$/.test(p.co)) throw bad('co?')
    let b = {}
    try { b = JSON.parse((await req.text()).slice(0, 20000)) } catch (e) { throw bad('Bad form data') }
    if (b.hp) return json({ ok: true }) // honeypot filled = bot
    const cut = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n)
    const name = cut(b.name, 80), ph = ph10(b.mobile)
    if (name.length < 2 || !/^[6-9]\d{9}$/.test(ph)) throw bad('Name and a 10-digit mobile number are needed')
    const form = cut(b.form || 'Website form', 60), page = cut(b.page, 120)
    const qa = (Array.isArray(b.qa) ? b.qa : []).slice(0, 60).filter((x) => Array.isArray(x) && x[1] !== '' && x[1] != null).map((x) => [cut(x[0], 80), cut(x[1], 1500)])
    // same person + same form within 10 minutes = double click / resend → keep the first
    const recent = await env.DB.prepare("SELECT 1 FROM legacy_records WHERE tbl = ? AND json_extract(data, '$.ph') = ? AND json_extract(data, '$.formName') = ? AND json_extract(data, '$.srv') > ? LIMIT 1")
      .bind(TBL, ph, form, new Date(Date.now() - 600000).toISOString()).first()
    if (recent) return json({ ok: true, dup: true })
    const row = {
      id: 'web-' + p.co + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), co: p.co,
      seg: /franchis/i.test(form + ' ' + page) ? 'fr' : (p.co === 'log' ? 'cu' : ''),
      n: name, ph, email: cut(b.email, 120), city: cut(b.city, 60), qa,
      form: '', formName: form, camp: cut(b.camp, 120) || page, campId: '', adset: cut(b.adset, 120), ad: cut(b.ad, 120), adId: '',
      platform: 'web', page, organic: !b.camp, created: nowIso(),
    }
    await store(env, row)
    return json({ ok: true })
  })

  // Panel: leads stored after `since` (server time). Admins + CRM staff read; phone numbers are needed to call.
  on('GET', '/api/crm/leads', async (env, req, url) => {
    await authUser(env, req)
    const since = url.searchParams.get('since') || ''
    // 15 Dec (D1 read limit): index on the lead's server time, so a check reads only the new leads — not all of them every minute
    if (!globalThis.__leadIx) { try { await env.DB.prepare("CREATE INDEX IF NOT EXISTS ix_lr_srv ON legacy_records (tbl, json_extract(data, '$.srv'))").run(); globalThis.__leadIx = 1 } catch { /* */ } }
    const { results } = await env.DB.prepare("SELECT data FROM legacy_records WHERE tbl = ? AND json_extract(data, '$.srv') > ? ORDER BY json_extract(data, '$.srv') LIMIT 500").bind(TBL, since).all()
    const leads = results.map((r) => JSON.parse(r.data))
    const st = await env.DB.prepare("SELECT key, value FROM app_settings WHERE key LIKE 'meta_poll_%'").all()
    return json({ leads, now: nowIso(), poll: Object.fromEntries((st.results || []).map((r) => [r.key.slice(10), JSON.parse(r.value)])) })
  })

  // 22 Dec (Darshan): live CRM — every change made to a lead (stage, notes, owner, Company ↔ Employees move, deletion)
  // is sent here; Darshan sir and Nameera receive everyone's changes within seconds. Last change per lead wins (by its
  // own change time), so an older copy can never overwrite a newer edit.
  on('POST', '/api/crm/sync', async (env, req) => {
    const me = await authUser(env, req)
    const b = await body(req)
    if (!globalThis.__crmState) {
      await env.DB.prepare('CREATE TABLE IF NOT EXISTS crm_state (id TEXT PRIMARY KEY, data TEXT NOT NULL, mt INTEGER NOT NULL DEFAULT 0, srv TEXT NOT NULL, by_emp INTEGER)').run()
      await env.DB.prepare('CREATE INDEX IF NOT EXISTS ix_crm_state_srv ON crm_state (srv)').run()
      globalThis.__crmState = 1
    }
    const up = Array.isArray(b.up) ? b.up.slice(0, 300) : []
    if (up.length) {
      const base = Date.now()
      const st = up.filter((r) => r && r.id != null).map((r, i) => env.DB.prepare(
        'INSERT INTO crm_state (id, data, mt, srv, by_emp) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, mt = excluded.mt, srv = excluded.srv, by_emp = excluded.by_emp WHERE excluded.mt > crm_state.mt'
      ).bind(String(r.id), JSON.stringify(r), Number(r.mt) || 0, new Date(base).toISOString() + '#' + String(i).padStart(4, '0'), me.id ?? null))
      for (let i = 0; i < st.length; i += 50) await env.DB.batch(st.slice(i, i + 50))
    }
    const boss = me.role === 'boss' || /^(darshan|nameera)\b/i.test(String(me.name || ''))
    const since = String(b.since || '')
    // 29 Dec (Darshan): CRM staff (e.g. Snehal B in HR Consultancy) also receive changes — but only for the CRMs whose team
    // they are in, plus leads given to them. Before, only Darshan / Nameera received any, so leads added, moved or assigned
    // on their screens never reached the team member's board.
    let mine = null
    if (!boss) {
      const keys = new Set(nmKeys(me.name)), cfg = await crmCfg(env), fks = new Set()
      for (const fk of new Set([...Object.keys(CRM_TEAM0), ...Object.keys(cfg)])) {
        const t = (cfg[fk] && Array.isArray(cfg[fk].team) && cfg[fk].team.length) ? cfg[fk].team : (CRM_TEAM0[fk] || [])
        if (t.some((k) => keys.has(k))) fks.add(fk)
      }
      if (!fks.size) return json({ rows: [], next: since, boss: false })
      mine = (r) => { const co = String(r.co || ''), fk = co + (r.seg ? ':' + r.seg : ''); return fks.has(fk) || fks.has(co) || (r.to && keys.has(String(r.to))) }
    }
    const { results } = await env.DB.prepare('SELECT data, srv FROM crm_state WHERE srv > ? ORDER BY srv LIMIT 400').bind(since).all()
    let rows = results.map((r) => { try { return JSON.parse(r.data) } catch { return null } }).filter(Boolean)
    if (mine) rows = rows.filter(mine)
    // `more` tells the panel a full page was read, so it keeps reading even when filtering left fewer rows
    return json({ rows, next: results.length ? results[results.length - 1].srv : since, boss, more: results.length >= 400 })
  })

  // 16 Dec (Darshan): remove test leads made while building the panel. Only Darshan / Nameera.
  // The lead is hidden everywhere (every panel drops it on its next check) and erased for good (16 Dec, Darshan).
  on('POST', '/api/crm/leads/remove', async (env, req) => {
    const me = await authUser(env, req)
    if (!(me.role === 'boss' || /^(darshan|nameera|namira)\b/i.test(String(me.name || '').trim()))) throw new HttpError(403, 'Only Darshan and Nameera remove leads')
    const b = await body(req), ids = (Array.isArray(b.ids) ? b.ids : []).map(String).slice(0, 2000)
    let n = 0
    for (const id of ids) {
      const r = await env.DB.prepare('SELECT data FROM legacy_records WHERE tbl = ? AND legacy_id = ?').bind(TBL, id).first(); if (!r) continue
      const d = JSON.parse(r.data); if (d.hidden) continue
      // gone for good: no name, number or answers kept — only a blank marker so every panel drops it
      await env.DB.prepare('UPDATE legacy_records SET data = ? WHERE tbl = ? AND legacy_id = ?').bind(JSON.stringify({ id, hidden: 1, srv: nowIso() }), TBL, id).run(); n++
    }
    return json({ ok: true, removed: n })
  })
  // Admin: read the Page's forms right now (button "Fetch leads now")
  on('POST', '/api/crm/leads/pull', async (env, req) => {
    const me = await authUser(env, req); needAdmin(me)
    return json({ ok: true, added: await pollMetaLeads(env) })
  })
}
