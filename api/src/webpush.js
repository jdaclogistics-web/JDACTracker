// iPhone (and any browser) alerts — standard Web Push (RFC 8030/8291/8292), no Firebase needed.
// iPhone: works when the JDAC app link is added to the Home Screen from Safari (iOS 16.4+) and
// the person taps "Allow". The VAPID key pair is made once and kept in D1 (table app_conf).
// Also keeps every alert in alert_inbox, so anyone without push still sees a pop-up when they open the app.

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64u = (s) => { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)) }
const enc = new TextEncoder()
const cat = (...a) => { const n = a.reduce((x, y) => x + y.length, 0), o = new Uint8Array(n); let i = 0; for (const p of a) { o.set(p, i); i += p.length } return o }

let vapid = null
export async function vapidKeys(env) {
  if (vapid) return vapid
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS app_conf (k TEXT PRIMARY KEY, v TEXT NOT NULL)').run()
  const row = await env.DB.prepare("SELECT v FROM app_conf WHERE k = 'vapid'").first()
  let jwk
  if (row) jwk = JSON.parse(row.v)
  else {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
    jwk = await crypto.subtle.exportKey('jwk', kp.privateKey)
    await env.DB.prepare("INSERT OR IGNORE INTO app_conf (k, v) VALUES ('vapid', ?)").bind(JSON.stringify(jwk)).run()
    jwk = JSON.parse((await env.DB.prepare("SELECT v FROM app_conf WHERE k = 'vapid'").first()).v)
  }
  const priv = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const pub = cat(new Uint8Array([4]), unb64u(jwk.x), unb64u(jwk.y))
  vapid = { priv, pub, pubB64: b64u(pub) }
  return vapid
}

async function hmac(key, data) { const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, data)) }

/** Encrypt one payload for one subscription (aes128gcm, RFC 8291). */
export async function encryptPayload(sub, text) {
  const ua = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth)
  const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey))
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, [])
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256))
  const prkKey = await hmac(auth, ecdh)
  const ikm = await hmac(prkKey, cat(enc.encode('WebPush: info\0'), ua, asPub, new Uint8Array([1])))
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const prk = await hmac(salt, ikm)
  const cek = (await hmac(prk, cat(enc.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16)
  const nonce = (await hmac(prk, cat(enc.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12)
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt'])
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(enc.encode(text), new Uint8Array([2]))))
  const rs = new Uint8Array([0, 0, 16, 0]) // 4096
  return cat(salt, rs, new Uint8Array([asPub.length]), asPub, ct)
}

async function vapidAuth(env, endpoint) {
  const v = await vapidKeys(env), u = new URL(endpoint)
  const h = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })))
  const c = b64u(enc.encode(JSON.stringify({ aud: u.origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:hr@jdaclogistics.com' })))
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, v.priv, enc.encode(h + '.' + c))
  return `vapid t=${h}.${c}.${b64u(sig)}, k=${v.pubB64}`
}

/** Send to one Web Push subscription. Returns 'ok' | 'gone' | 'fail'. */
export async function sendWebPush(env, sub, payload) {
  try {
    const body = await encryptPayload(sub, JSON.stringify(payload))
    const r = await fetch(sub.endpoint, { method: 'POST', body, headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high', Authorization: await vapidAuth(env, sub.endpoint) } })
    if (r.status === 404 || r.status === 410) return 'gone'
    return r.ok ? 'ok' : 'fail'
  } catch { return 'fail' }
}

/* ---------- in-app inbox (fallback when a phone has no push) ---------- */
let inboxOk = false
async function inbox(env) { if (inboxOk) return; await env.DB.prepare('CREATE TABLE IF NOT EXISTS alert_inbox (id INTEGER PRIMARY KEY AUTOINCREMENT, emp_id INTEGER NOT NULL, title TEXT, body TEXT, data TEXT, created_at TEXT NOT NULL, seen INTEGER DEFAULT 0)').run(); await env.DB.prepare('CREATE INDEX IF NOT EXISTS alert_inbox_emp ON alert_inbox (emp_id, seen, id)').run(); inboxOk = true }
export async function inboxAdd(env, ids, title, body, data) {
  try { await inbox(env); const at = new Date().toISOString(); for (const id of ids) await env.DB.prepare('INSERT INTO alert_inbox (emp_id, title, body, data, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, String(title || '').slice(0, 100), String(body || '').slice(0, 240), JSON.stringify(data || {}), at).run() } catch {}
}
export async function inboxList(env, empId) {
  await inbox(env)
  const { results } = await env.DB.prepare("SELECT id, title, body, data, created_at FROM alert_inbox WHERE emp_id = ? AND seen = 0 AND created_at > ? ORDER BY id DESC LIMIT 20").bind(empId, new Date(Date.now() - 3 * 86400e3).toISOString()).all()
  return results.map((r) => ({ ...r, data: JSON.parse(r.data || '{}') }))
}
/** 28 Dec: the full list for the 🔔 Notifications screen — read and unread, last 30 days, newest first */
let histIx = false
export async function inboxHistory(env, empId, before) {
  await inbox(env)
  if (!histIx) { await env.DB.prepare('CREATE INDEX IF NOT EXISTS alert_inbox_hist ON alert_inbox (emp_id, id)').run(); histIx = true }
  const N = 40, since = new Date(Date.now() - 30 * 86400e3).toISOString(), fresh = new Date(Date.now() - 3 * 86400e3).toISOString(), b = Number(before) || 0
  const { results } = await env.DB.prepare('SELECT id, title, body, data, created_at, seen FROM alert_inbox WHERE emp_id = ? AND id < ? AND created_at > ? ORDER BY id DESC LIMIT ?').bind(empId, b > 0 ? b : 9e15, since, N + 1).all()
  const L = results.slice(0, N).map((r) => { let data = {}; try { data = JSON.parse(r.data || '{}') } catch { /* */ } return { id: r.id, title: r.title, body: r.body, data, at: r.created_at, unread: !r.seen && r.created_at > fresh } })
  return { alerts: L, more: results.length > N }
}
export async function inboxSeen(env, empId, ids) {
  await inbox(env)
  if (ids === 'all') return env.DB.prepare('UPDATE alert_inbox SET seen = 1 WHERE emp_id = ?').bind(empId).run()
  for (const id of (ids || []).map(Number).filter(Boolean).slice(0, 50)) await env.DB.prepare('UPDATE alert_inbox SET seen = 1 WHERE id = ? AND emp_id = ?').bind(id, empId).run()
}
