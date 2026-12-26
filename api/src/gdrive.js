// Google Drive for Creative Library (TEST), connected ONCE on the server (18–21 Dec 2026).
// Darshan sir connects design.jdac@gmail.com one time; the server keeps the refresh token in app_settings
// (never sent to a browser) and hands short-lived Drive access tokens only to the allowed tracker logins.
// Needs the Cloudflare secret GOOGLE_CLIENT_SECRET (copied from the GitHub secret by the deploy workflow).
import { signToken, verifyToken, nowIso } from './lib.js'

const KEY = 'gdrive_srv'
const SCOPE = 'https://www.googleapis.com/auth/drive openid email'
const HINT = 'design.jdac@gmail.com'
// Who may use the Drive through the tracker: Darshan sir (boss), Himanshu, Swapnil, Om Parvate
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim()
export const gdAllowed = (me) => !!me && (me.role === 'boss' || ['darshan', 'himanshu', 'swapnil'].includes(norm(me.name).split(' ')[0]) || /^om pa(rv|rop)ate/.test(norm(me.name)))
const isSir = (me) => !!me && (me.role === 'boss' || norm(me.name).split(' ')[0] === 'darshan')

let TOK = null // { v, exp } cached access token for this server copy

async function get(env) {
  const r = await env.DB.prepare('SELECT value FROM app_settings WHERE key = ?').bind(KEY).first()
  try { return r ? JSON.parse(r.value) : {} } catch { return {} }
}
const put = (env, v) => env.DB.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(KEY, JSON.stringify(v)).run()
const gsec = (env) => String(env.GOOGLE_CLIENT_SECRET || '').trim() // stray spaces / line breaks from copy-paste never break the connection
const redirect = (url) => new URL(url).origin + '/api/gdrive/callback'

export function registerGdrive(on, X) {
  const { json, body, HttpError, authUser } = X
  const need = async (env, req, sir) => {
    const me = await authUser(env, req)
    if (!gdAllowed(me) || (sir && !isSir(me))) throw new HttpError(403, 'Not allowed')
    return me
  }

  // Status for the panel (no secrets): is a client ID saved, is the Drive connected, which account
  on('GET', '/api/gdrive/status', async (env, req) => {
    const me = await need(env, req)
    const c = await get(env)
    return json({ client_id: c.client_id || '', connected: !!c.refresh_token, email: c.email || '', at: c.at || '', can_connect: isSir(me), secret_ready: !!gsec(env) })
  })

  // Sir saves the OAuth Client ID (public value, ends with .apps.googleusercontent.com)
  on('POST', '/api/gdrive/client', async (env, req) => {
    await need(env, req, true)
    const b = await body(req), id = String(b.client_id || '').trim()
    if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(id)) throw new HttpError(400, 'That is not a Google Client ID — it ends with .apps.googleusercontent.com')
    const c = await get(env)
    if (c.client_id !== id) { c.client_id = id; delete c.refresh_token; delete c.email; TOK = null }
    await put(env, c)
    return json({ ok: true })
  })

  // Sir starts the one-time connect: returns Google's consent page address
  on('POST', '/api/gdrive/connect', async (env, req) => {
    const me = await need(env, req, true)
    const c = await get(env)
    if (!c.client_id) throw new HttpError(400, 'Save the Client ID first')
    if (!gsec(env)) throw new HttpError(400, 'The server does not have GOOGLE_CLIENT_SECRET yet')
    const state = await signToken({ sub: me.id, k: 'gdrive', exp: Date.now() + 15 * 60000 }, env.TOKEN_SECRET)
    const u = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: c.client_id, redirect_uri: redirect(req.url), response_type: 'code', scope: SCOPE, access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true', login_hint: HINT, state })
    return json({ url: u, redirect_uri: redirect(req.url) })
  })

  // Google sends the browser back here after Allow
  on('GET', '/api/gdrive/callback', async (env, req, url) => {
    const page = (t, ok) => new Response(`<!doctype html><meta name=viewport content="width=device-width"><body style="font-family:sans-serif;display:grid;place-items:center;height:90vh;text-align:center"><div><div style="font-size:48px">${ok ? '✅' : '⚠️'}</div><h2>${t}</h2><p>You can close this tab and go back to the tracker.</p></div>${ok ? '<script>try{opener&&opener.postMessage("gdrive-connected","*")}catch(e){}setTimeout(()=>{try{close()}catch(e){}},1500)</script>' : ''}`, { status: ok ? 200 : 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
    const clean = (s) => String(s || '').replace(/[<>&"]/g, '')
    if (url.searchParams.get('error')) return page('Google connection was cancelled (' + clean(url.searchParams.get('error')) + ')', false)
    const st = await verifyToken(url.searchParams.get('state') || '', env.TOKEN_SECRET)
    if (!st || st.k !== 'gdrive') return page('This connect link expired — press Connect again in the tracker', false)
    const c = await get(env)
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: url.searchParams.get('code') || '', client_id: c.client_id || '', client_secret: gsec(env), redirect_uri: redirect(req.url), grant_type: 'authorization_code' }) })
    const j = await r.json().catch(() => ({}))
    if (!r.ok || !j.refresh_token) return page('Google did not give access (' + clean(j.error_description || j.error || 'no refresh token') + ')', false)
    let email = ''
    try { email = JSON.parse(atob(String(j.id_token || '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).email || '' } catch {}
    c.refresh_token = j.refresh_token; c.email = email; c.at = nowIso(); c.by = st.sub
    TOK = { v: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 }
    await put(env, c)
    return page('Google Drive connected' + (email ? ' — ' + clean(email) : ''), true)
  })

  // Fresh short-lived Drive access for the allowed logins (the refresh token never leaves the server)
  on('GET', '/api/gdrive/token', async (env, req) => {
    await need(env, req)
    if (TOK && TOK.exp - Date.now() > 5 * 60000) return json({ access_token: TOK.v, expires_in: Math.floor((TOK.exp - Date.now()) / 1000) })
    const c = await get(env)
    if (!c.refresh_token) throw new HttpError(409, 'Google Drive is not connected yet')
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: c.client_id, client_secret: gsec(env), refresh_token: c.refresh_token, grant_type: 'refresh_token' }) })
    const j = await r.json().catch(() => ({}))
    if (!r.ok || !j.access_token) {
      if (j.error === 'invalid_grant') { delete c.refresh_token; await put(env, c) }
      throw new HttpError(409, 'Google Drive needs to be connected again (' + (j.error || r.status) + ')')
    }
    TOK = { v: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 }
    return json({ access_token: TOK.v, expires_in: j.expires_in || 3600 })
  })

  // Sir disconnects (the tracker forgets the refresh token)
  on('POST', '/api/gdrive/disconnect', async (env, req) => {
    await need(env, req, true)
    const c = await get(env)
    delete c.refresh_token; delete c.email; TOK = null
    await put(env, c)
    return json({ ok: true })
  })
}
