// Firebase key loaded from GitHub secret FCM_SERVICE_ACCOUNT on every API deploy (added 30 Nov 2026).
// Instant phone alerts (Firebase Cloud Messaging, HTTP v1).
// The phone app registers its FCM token → push_tokens. When someone is given a task, the server
// sends "New task" straight to their phone: shows on the lock screen with sound + vibration even
// when the app is closed. Needs the Worker secret FCM_SERVICE_ACCOUNT (the Firebase service-account
// JSON); without it nothing is sent and nothing breaks.
import { sendWebPush, inboxAdd, inboxSent } from './webpush.js'
const T = `CREATE TABLE IF NOT EXISTS push_tokens (token TEXT PRIMARY KEY, emp_id INTEGER NOT NULL, platform TEXT, updated_at TEXT NOT NULL)`
let tableOk = false
async function table(env) { if (tableOk) return; await env.DB.prepare(T).run(); tableOk = true }

export async function savePushToken(env, empId, token, platform) {
  await table(env)
  await env.DB.prepare('INSERT INTO push_tokens (token, emp_id, platform, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(token) DO UPDATE SET emp_id = excluded.emp_id, platform = excluded.platform, updated_at = excluded.updated_at')
    .bind(token, empId, platform || 'android', new Date().toISOString()).run()
}

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const b64uStr = (s) => b64u(new TextEncoder().encode(s))
let access = null // { token, exp, project }

async function accessToken(env) {
  if (!env.FCM_SERVICE_ACCOUNT) return null
  if (access && access.exp > Date.now() + 60_000) return access
  const sa = JSON.parse(env.FCM_SERVICE_ACCOUNT)
  const pem = String(sa.private_key).replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0))
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'])
  const now = Math.floor(Date.now() / 1000)
  const unsigned = b64uStr(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64uStr(JSON.stringify({
    iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }))
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned))
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + unsigned + '.' + b64u(sig) })
  const j = await r.json(); if (!j.access_token) throw new Error('FCM auth failed: ' + JSON.stringify(j).slice(0, 200))
  access = { token: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000, project: sa.project_id }
  return access
}

/** Send one alert to every phone of these employees. Never throws. */
export async function pushToEmployees(env, empIds, { title, body, data = {}, channel = 'task_alerts', tag = null, by = null }) {
  try {
    const ids = [...new Set((empIds || []).map(Number).filter(Boolean))]
    if (!ids.length) return 0
    const tg = tag || (data.taskId ? 'task-' + data.taskId : undefined)
    const keys = data && data.noInbox ? {} : await inboxAdd(env, ids, title, body, { tab: 'tasks', ...data, ...(tg ? { tag: tg } : {}) }, by)
    const cnt = {}, tick = (e, ok) => { const c = cnt[e] = cnt[e] || { n: 0, ok: 0 }; c.n++; if (ok) c.ok++ }
    const done = async () => { for (const [e, c] of Object.entries(cnt)) await inboxSent(env, keys[e], c.n, c.ok) }
    await table(env)
    const { results } = await env.DB.prepare(`SELECT token, platform, emp_id FROM push_tokens WHERE emp_id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all()
    if (!results.length) return 0
    let sent = 0
    // iPhone / browsers: Web Push
    for (const { token, emp_id } of results.filter((r) => r.platform === 'webpush')) {
      let sub; try { sub = JSON.parse(token) } catch { continue }
      const st = await sendWebPush(env, sub, { title: String(title).slice(0, 100), body: String(body || '').slice(0, 240), data: { tab: 'tasks', ...data, ...(keys[emp_id] ? { k: keys[emp_id] } : {}) }, tag: tg })
      tick(emp_id, st === 'ok')
      if (st === 'ok') sent++; else if (st === 'gone') await env.DB.prepare('DELETE FROM push_tokens WHERE token = ?').bind(token).run()
    }
    const fcm = results.filter((r) => r.platform !== 'webpush')
    if (!fcm.length || !env.FCM_SERVICE_ACCOUNT) { await done(); return sent }
    let a; try { a = await accessToken(env) } catch (e) { fcm.forEach((x) => tick(x.emp_id, false)); await done(); throw e }
    for (const { token, emp_id } of fcm) {
      const r = await fetch(`https://fcm.googleapis.com/v1/projects/${a.project}/messages:send`, {
        method: 'POST', headers: { Authorization: 'Bearer ' + a.token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: { token,
          notification: { title: String(title).slice(0, 100), body: String(body || '').slice(0, 240) },
          data: Object.fromEntries(Object.entries({ tab: 'tasks', ...data, ...(keys[emp_id] ? { k: keys[emp_id] } : {}) }).map(([k, v]) => [k, String(v)])),
          android: { priority: 'HIGH', ttl: '86400s', notification: { channel_id: channel, sound: 'default', default_vibrate_timings: true,
            notification_priority: 'PRIORITY_MAX', visibility: 'PRIVATE', tag: tg } } } }),
      })
      tick(emp_id, r.ok)
      if (r.ok) sent++
      else if (r.status === 404 || r.status === 400) { // app uninstalled / token expired → forget it
        const t = await r.text(); if (/UNREGISTERED|INVALID_ARGUMENT|registration-token/i.test(t)) await env.DB.prepare('DELETE FROM push_tokens WHERE token = ?').bind(token).run()
      }
    }
    await done()
    return sent
  } catch (e) { console.error('push', e?.message); return 0 }
}

/** "New task" alert for a task given to someone (skip when they gave it to themself). */
export function pushNewTask(env, task, byName) {
  const to = Number(task && task.assignee_emp); if (!to) return Promise.resolve(0)
  const due = task.due ? ` · due ${String(task.due).slice(8, 10)}/${String(task.due).slice(5, 7)}` : ''
  return pushToEmployees(env, [to], { title: `New task from ${byName || 'JDAC'}`, body: `${task.title || 'Task'}${due}`, data: { taskId: task.id || '' } })
}
