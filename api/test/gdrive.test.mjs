// Google Drive (Creative Library) server connection: who may use it, one-time connect, token hand-out
import worker from '../src/index.js'
import { makeD1 } from './d1shim.mjs'
import { fileURLToPath } from 'node:url'
import { hashPassword } from '../src/lib.js'
import assert from 'node:assert/strict'

const DB = makeD1(fileURLToPath(new URL('../schema.sql', import.meta.url)))
const env = { DB, TOKEN_SECRET: 'test-secret', GOOGLE_CLIENT_SECRET: 'shh' }
const call = async (method, path, body, token) => {
  const r = await worker.fetch(new Request('https://api.test' + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined }), env, { waitUntil() {} })
  const ct = r.headers.get('content-type') || ''
  return { status: r.status, data: ct.includes('json') ? await r.json() : await r.text() }
}
let pass = 0; const ok = (c, m) => { assert.ok(c, m); pass++; console.log('  ✔', m) }

const h = await hashPassword('JDAC1234')
for (const k of ['mig_people_v1', 'mig_directory_v1', 'mig_org_v2', 'mig_login_v1', 'mig_org_v3']) await DB.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?)').bind(k, 'test').run()
await DB.prepare("INSERT INTO employees (username, name, phone, pass_hash, role, team, work_location) VALUES ('darshan','Darshan Soni','9000000010',?, 'boss','Office','Pune'), ('himanshu','Himanshu Patil','9000000011',?, 'employee','Office','Pune'), ('omparvate','Om Parvate','9000000012',?, 'employee','Office','Pune'), ('rahul','Rahul','9000000013',?, 'employee','Warehouse','Pune')").bind(h, h, h, h).run()
const login = async (u) => { const r = await call('POST', '/api/login', { username: u, password: 'JDAC1234' }); if (!r.data.token) console.log('LOGIN', u, r.status, JSON.stringify(r.data)); return r.data.token }
await call('GET', '/api/gdrive/status') // first call runs the start-up migrations (they reset the boss login)
await DB.prepare("UPDATE employees SET pass_hash = ?, username = 'darshan' WHERE role = 'boss'").bind(h).run()
const SIR = await login('darshan'), HIM = await login('himanshu'), OM = await login('omparvate'), RAHUL = await login('rahul')
ok(SIR && HIM && OM && RAHUL, 'test logins work')

ok((await call('GET', '/api/gdrive/status', null, RAHUL)).status === 403, 'other staff cannot see the Drive status')
const st = await call('GET', '/api/gdrive/status', null, HIM)
ok(st.status === 200 && st.data.connected === false && st.data.can_connect === false, 'Himanshu can see status but not connect')
ok((await call('GET', '/api/gdrive/status', null, OM)).status === 200, 'Om Parvate is allowed')
ok((await call('POST', '/api/gdrive/client', { client_id: 'abc.apps.googleusercontent.com' }, HIM)).status === 403, 'only sir saves the Client ID')
ok((await call('POST', '/api/gdrive/client', { client_id: 'not-a-client-id' }, SIR)).status === 400, 'a wrong Client ID is refused')
ok((await call('POST', '/api/gdrive/client', { client_id: '123-abc.apps.googleusercontent.com' }, SIR)).status === 200, 'sir saves the Client ID')
ok((await call('GET', '/api/gdrive/token', null, HIM)).status === 409, 'no token before the Drive is connected')

const cn = await call('POST', '/api/gdrive/connect', null, SIR)
ok(cn.status === 200 && cn.data.url.includes('accounts.google.com') && cn.data.url.includes('access_type=offline') && cn.data.redirect_uri === 'https://api.test/api/gdrive/callback', 'connect gives the Google consent address')
const state = new URL(cn.data.url).searchParams.get('state')

// fake Google token endpoint
const realFetch = globalThis.fetch
let refreshes = 0
globalThis.fetch = async (u, o) => {
  if (String(u).startsWith('https://oauth2.googleapis.com/token')) {
    const p = new URLSearchParams(o.body)
    if (p.get('client_secret') !== 'shh') return new Response(JSON.stringify({ error: 'invalid_client' }), { status: 401 })
    if (p.get('grant_type') === 'authorization_code') return new Response(JSON.stringify({ access_token: 'AT1', expires_in: 3600, refresh_token: 'RT1', id_token: 'x.' + btoa(JSON.stringify({ email: 'design.jdac@gmail.com' })) + '.y' }))
    refreshes++; return new Response(JSON.stringify({ access_token: 'AT2', expires_in: 3600 }))
  }
  return realFetch(u, o)
}
ok((await call('GET', '/api/gdrive/callback?code=c1&state=bad')).status === 400, 'a forged connect link is refused')
const cb = await call('GET', '/api/gdrive/callback?code=c1&state=' + encodeURIComponent(state))
ok(cb.status === 200 && String(cb.data).includes('Google Drive connected'), 'Google return step saves the connection')
const st2 = await call('GET', '/api/gdrive/status', null, OM)
ok(st2.data.connected === true && st2.data.email === 'design.jdac@gmail.com', 'status shows connected as design.jdac@gmail.com')
ok(!JSON.stringify(st2.data).includes('RT1'), 'the refresh token is never sent to the browser')
const t1 = await call('GET', '/api/gdrive/token', null, HIM)
ok(t1.status === 200 && t1.data.access_token, 'Himanshu gets Drive access with no Google sign-in')
ok((await call('GET', '/api/gdrive/token', null, RAHUL)).status === 403, 'other staff never get Drive access')
ok((await call('POST', '/api/gdrive/disconnect', null, HIM)).status === 403, 'only sir can disconnect')
ok((await call('POST', '/api/gdrive/disconnect', null, SIR)).status === 200 && (await call('GET', '/api/gdrive/token', null, OM)).status === 409, 'after disconnect no more tokens')
globalThis.fetch = realFetch
console.log(`\nGoogle Drive: all ${pass} checks passed`)
