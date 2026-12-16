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
async function notifyLead(env, row) {
  try {
    const { results } = await env.DB.prepare("SELECT id FROM employees WHERE active = 1 AND role IN ('boss','developer','hr')").all()
    const ids = (results || []).map((r) => r.id)
    if (!ids.length) return
    const crm = CRM_NM[row.co + ':' + row.seg] || 'CRM', co = CO_NM[row.co] || row.co
    const ph = row.ph ? ' · ' + row.ph.replace(/(\d{5})(\d{5})/, '$1 $2') : ''
    const skip = new Set([row.n, row.ph].map((x) => String(x || '').toLowerCase()))
    const bits = (row.qa || []).map((x) => String(x[1] || '').trim()).filter((v) => v && v.length <= 40 && !skip.has(v.toLowerCase()) && v.replace(/\D/g, '').length < 10).slice(0, 3)
    await pushToEmployees(env, ids, {
      title: `New lead · ${co} · ${crm}`,
      body: `${row.n}${ph}${bits.length ? '\n' + bits.join(' · ') : ''}\nFrom: ${leadSource(row)}`,
      data: { tab: 'tasks', taskId: 'lead:' + row.id, kind: 'lead', co: row.co, seg: row.seg || '' },
      tag: 'lead-' + row.id,
    })
  } catch (e) { console.error('lead alert', e?.message) }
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

  // Admin: read the Page's forms right now (button "Fetch leads now")
  on('POST', '/api/crm/leads/pull', async (env, req) => {
    const me = await authUser(env, req); needAdmin(me)
    return json({ ok: true, added: await pollMetaLeads(env) })
  })
}
