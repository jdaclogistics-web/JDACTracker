import '../../parent-src/company-mail.js'
import { mountTrips, detach as detachTrip } from './trips.js'
import '@shared/theme.css'
import './mobile.css'
import { auth, login, logout, get, post, ApiError, API_URL } from '@shared/api.js'
import { esc, istDate, istShift, fmtTime, fmtDate, duration, agoText, toast, ic, initials, uuid } from '@shared/util.js'
import { liveUpdate, BUILD } from './liveupdate.js'
import { placeName } from '@shared/selfie.js'
import { currentPosition, takeSelfie, deviceId, isNative, openAppSettings, askPermissionsOnce } from './native.js'
import { startTracking, stopTracking, setFieldMode, trackingState, onTracking } from './tracking.js'
import { homeBlocks, bindHome, loadMyHome, myHomeData, renderTasks, renderChat, renderDesk, mountPunch, renderOrdersPage } from './work.js'
import { flush, queueSize, onQueueChange, lastSyncAt } from './queue.js'
import { onReminderTap } from './reminders.js'
import { startPush, onPushTap, onChatScreen, webPush, webPushOk, isIOS, isStandalone, pollAlerts, forgetPush } from './push.js'
import { hasNewestApk, needsApk, showApkPrompt, reportDevice } from './apkupdate.js'
import { homeBrief, eodCheck } from './brief.js'
import { renderAlerts, alertBadge, setAlertCount, resetAlerts } from './alerts.js'
let devPing = null

const app = document.getElementById('app')
let me = null, session = null, tab = 'home', tabArg = null, tabArg2 = null, tabArg3 = null, busy = false, tick = null, pending = 0

window.addEventListener('jdac-logout', () => { if (!me && document.getElementById('lf')) return; stopTracking(); me = null; renderLogin('Session ended — please log in again') })
onQueueChange((n) => { pending = n; refreshSync() })
onTracking((s) => { if (s?.error === 'denied') toast('Location permission is off — Allow it in Settings', 'bad'); refreshSync() })
// task reminders: tap opens Tasks; re-plan every 10 min while the app runs (also during duty tracking in background)
onReminderTap((t) => { if (me) go(t) })
const pushTapGo = (t, g, tid, view) => { if ((view === 'note' || view === 'update') && me && !ADMIN_HOME.includes(me.role)) return go('alerts'); if (view && (!me || ADMIN_HOME.includes(me.role))) { try { localStorage.setItem('jdac_open_view', view) } catch {} } if (me && !ADMIN_HOME.includes(me.role) && (view === 'eod' || view === 'brief')) { go('home'); if (view === 'eod') setTimeout(() => eodCheck(get, post, toast), 600); return } if (tid) { window.__jdacTask = tid; try { localStorage.setItem('jdac_open_task', tid) } catch {} } if (me && !ADMIN_HOME.includes(me.role)) go(t, t === 'chat' && g ? g : null); if (tid) { const send = () => { try { pfr && pfr.contentWindow.postMessage({ jdacOpenTask: tid }, '*') } catch {} }; setTimeout(send, 600); setTimeout(send, 2500) } }
onPushTap(pushTapGo)
// 28 Dec: open a task from Home or Notifications; closing it comes back to that same screen
let backTab = null
function openTaskFrom(from, tid) { backTab = from; window.__jdacTask = tid; const had = !!pfr; if (!had) { try { localStorage.setItem('jdac_open_task', tid) } catch {} } go('tasks'); backTab = from; history.pushState({ tk: 1 }, '')
  const send = () => { try { pfr && pfr.contentWindow.postMessage({ jdacOpenTask: tid, jdacBack: 1 }, '*') } catch {} }
  if (had && pready) setTimeout(send, 150); else { let n = 0; const w = () => { if (backTab !== from) return; if (pready) { try { localStorage.removeItem('jdac_open_task') } catch {} send() } else if (++n < 40) setTimeout(w, 400) }; w() } }
window.addEventListener('message', (e) => { if (e.data?.jdacBack === 1 && !e.data.jdacOpenTask && backTab && tab === 'tasks') { const b = backTab; backTab = null; go(b); if (history.state?.tk) history.back() } })
const noteBox = (a) => { const o = document.createElement('div'); o.className = 'ntb'; o.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,.6);display:flex;align-items:flex-end'
  o.innerHTML = `<div style="background:#fff;width:100%;border-radius:20px 20px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));max-height:80vh;overflow:auto"><h2 style="margin:0 0 8px;font-size:19px">${esc(String(a.title || '').replace(/^💬\s*/u, ''))}</h2><p style="font-size:16px;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere;margin:0 0 16px">${esc(a.body || '')}</p><button type="button" style="width:100%;border:0;border-radius:12px;padding:14px;background:#1e3a8a;color:#fff;font:700 15px system-ui">OK</button></div>`
  o.onclick = (e) => { if (e.target === o || e.target.tagName === 'BUTTON') o.remove() }; document.body.appendChild(o) }
const openAlert = (a) => { const d = a.data || {}; if (d.view === 'update') { hasNewestApk().then((ok) => (ok ? noteBox(a) : showApkPrompt())); return } if (d.view === 'note') return noteBox(a); if (d.taskId && d.kind !== 'lead') return openTaskFrom('alerts', String(d.taskId)); if (d.view === 'brief' || d.view === 'team') return go('home'); if (d.view === 'eod') { go('home'); return void setTimeout(() => eodCheck(get, post, toast), 600) } if (d.kind === 'lead' || d.tab === 'crm') return go('crm'); pushTapGo(d.tab === 'chat' ? 'chat' : 'tasks', d.group || '', d.taskId || '', '') }
// the phone's Back button: task → the list it came from → Home
window.addEventListener('popstate', (e) => { if (e.state?.tk) return
  if (tab === 'tasks' && backTab) { const b = backTab; backTab = null; try { pfr.contentWindow.postMessage({ jdacCloseTask: 1 }, '*') } catch {} return go(b) }
  if (tab === 'alerts' && !e.state?.al) go('home') })
onChatScreen((dt) => tab === 'chat' && document.visibilityState === 'visible' && String(tabArg || 'general') === String(dt.group || 'general'))
let remAt = 0
const remRefresh = () => { if (!me || Date.now() - remAt < 10 * 60_000) return; remAt = Date.now(); loadMyHome() }
setInterval(remRefresh, 60_000)
onTracking(() => remRefresh())
document.addEventListener('visibilitychange', () => { if (!document.hidden) { remAt = 0; remRefresh(); if (me && tab === 'home' && document.getElementById('mbrief')) homeBrief(document.getElementById('mbrief').parentElement, get, post, toast, () => go('tasks'), (id) => openTaskFrom('home', id), true) /* 28 Dec: tasks finished on the web leave the phone's list */ } })
window.addEventListener('online', () => flush())

// ── Boot ────────────────────────────────────────────────────────────────
const ADMIN_HOME = ['boss', 'hr']
const goAdmin = () => { if (me && ADMIN_HOME.includes(me.role) && !new URLSearchParams(location.search).has('staff')) { Promise.race([Promise.all([startPush(), devPing]), new Promise((r) => setTimeout(r, 2500))]) /* 12 Dec: open at once; updates download quietly inside the panel */.finally(() => location.replace('./panel.html?apk=1')); return true } return false }
let alertsStarted = false
function alertsOn() {
  if (alertsStarted) return; alertsStarted = true
  pollAlerts((a) => {
    try { navigator.vibrate && navigator.vibrate([120, 60, 120]) } catch {}
    const d = document.createElement('button'); d.className = 'alpop'
    d.innerHTML = `<b>🔔 ${esc(a.title || 'JDAC')}</b><span>${esc(a.body || '')}</span>`
    d.dataset.id = a.id; if ((a.data || {}).tab === 'chat') d.dataset.chat = 1
    d.onclick = () => { post('/api/alerts/seen', { ids: [a.id], how: 'open' }).catch(() => {}); d.remove(); openAlert(a) }
    const x = document.createElement('i'); x.className = 'alx'; x.textContent = '✕'; x.onclick = (ev) => { ev.stopPropagation(); post('/api/alerts/seen', { ids: [a.id] }).catch(() => {}); d.remove() }; d.appendChild(x)
    try { const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(0.001, c.currentTime); g.gain.exponentialRampToValueAtTime(0.25, c.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.45); o.start(); o.stop(c.currentTime + 0.5) } catch {}
    document.body.appendChild(d); setTimeout(() => d.classList.add('in'), 20)
  }, setAlertCount, (ids) => document.querySelectorAll('.alpop[data-id]').forEach((x) => { if (!ids.has(x.dataset.id)) x.remove() }))
}
async function boot() {
  if (!auth.token) return renderLogin()
  me = auth.me
  if (await needsApk()) await showApkPrompt()
  startPush()
  if (webPushOk() && Notification.permission === 'granted') webPush(false).catch(() => {})
  alertsOn()
  devPing = reportDevice(deviceId, post, BUILD)
  if (goAdmin()) return
  pending = await queueSize()
  render() // cached profile से तुरंत screen
  try {
    const r = await get('/api/me'); me = r.me
    if (goAdmin()) return
    const d = await get('/api/day/today'); session = d.session
    await syncTracking()
  } catch (e) { if (!(e instanceof ApiError) || e.status !== 0) { /* 401 handled */ } }
  flush()
  render()
}
async function syncTracking() {
  // सिर्फ़ Warehouse team की पूरे दिन tracking; Office = सिर्फ़ check-in location
  if (me && (me.team === 'Warehouse' || me.live_track) && session && !session.end_at) await startTracking(session.date)
  else await stopTracking()
}

// ── Login ───────────────────────────────────────────────────────────────
// ── iPhone: no app download — the app is added from Safari (Share → Add to Home Screen) ──
const IOS_WEB = (/iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !navigator.standalone && !isNative()
function iosGuide() {
  if (document.querySelector('.iosg')) return
  const safari = /Safari/i.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA|Instagram|FBAN|FBAV|WhatsApp/i.test(navigator.userAgent)
  const o = document.createElement('div'); o.className = 'iosg'
  o.innerHTML = safari
    ? `<div class="iosgc"><button class="iosx" aria-label="Close">✕</button><h2>Add JDAC to your iPhone</h2><ol>
      <li>Tap the <b>Share</b> button <span class="iosi">⬆︎</span> at the bottom of Safari</li>
      <li>Scroll down and tap <b>⊞ Add to Home Screen</b></li>
      <li>Tap <b>Add</b> (top right)</li>
      <li>Open <b>JDAC</b> from your home screen and log in · tap <b>Allow</b> for Camera and Location</li></ol>
      <p>Don't see "Add to Home Screen"? At the bottom of the Share list tap <b>Edit Actions</b> and add it.</p></div><div class="iosar">Share ⬆︎ is here ↓</div>`
    : `<div class="iosgc"><button class="iosx" aria-label="Close">✕</button><h2>Open in Safari</h2><p>On iPhone the JDAC app can only be added from <b>Safari</b> (blue compass icon).</p><button class="btn pri" id="ioscp" style="width:100%">📋 Copy link</button><p>Then open Safari, paste the link in the address bar and open it.</p></div>`
  document.body.appendChild(o)
  o.querySelector('.iosx').onclick = () => o.remove()
  const cp = o.querySelector('#ioscp'); if (cp) cp.onclick = async () => { const u = location.href.split('#')[0]; try { await navigator.clipboard.writeText(u); cp.textContent = '✓ Copied — now open Safari' } catch { prompt('Copy this link', u) } }
}
if (IOS_WEB && location.hash === '#install') setTimeout(iosGuide, 600)
function renderLogin(err = '', user = '') {
  if (!me) resetAlerts() // the next person on this phone must not see the last person's alerts
  // 15 Dec: keep what the person is typing if the login screen is drawn again (background checks used to wipe it)
  const _pu = document.getElementById('lm'), _pp = document.getElementById('lp'), _fa = document.activeElement && document.activeElement.id, _keep = { u: _pu ? _pu.value : '', p: _pp ? _pp.value : '', f: _fa, s: document.activeElement && document.activeElement.selectionStart }
  if (!user && _keep.u) user = _keep.u
  if (pfr) { pfr.remove(); pfr = null; pready = false } document.body.classList.remove('pmode')
  clearInterval(tick)
  setTimeout(() => { const g = document.getElementById('iosg'); if (g) g.onclick = iosGuide }, 0)
  app.innerHTML = `
  <div class="login"><div class="lwrap">
    <div class="lbrand"><img src="./jdac-logo.png" alt="JDAC — The Logistics Aggregator"><span>Team App</span></div>
    <div class="lcard">
      <h1>Login</h1>
      <p class="lead">Attendance, tracking and leave — in one app.</p>
      ${IOS_WEB ? `<button type="button" class="iosh" id="iosg"><b>📲 Add JDAC to your iPhone home screen</b><span>Tap here for the 3 steps</span></button>` : ''}
      <form id="lf" class="lform">
        <label class="lf">User ID (Employee ID)<span class="lin">${ic('user', 18)}<input id="lm" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="e.g. JD1001" value="${esc(user)}" required></span></label>
        <label class="lf">Password<span class="lin">${ic('lock', 18)}<input id="lp" type="password" autocomplete="current-password" placeholder="JDAC####" required><button type="button" class="eye" id="le" aria-label="Show password">${ic('eye', 20)}</button></span></label>
        ${err ? `<div class="err">${esc(err)}</div>` : ''}
        <button class="btn lbtn" id="lb">Login</button>
      </form>
    </div>
    <div class="lnote">${ic('shield', 18, '#FDBA74')}<span>Your User ID is your Employee ID (e.g. JD1001) and your password is your 10-digit mobile number.</span></div>
  </div>
  </div>`
  if (_keep.p && !err) { const pp = document.getElementById('lp'); if (pp) pp.value = _keep.p }
  if (_keep.f === 'lm' || _keep.f === 'lp') { const el = document.getElementById(_keep.f); if (el) { el.focus(); try { if (_keep.s != null) el.setSelectionRange(_keep.s, _keep.s) } catch { /* */ } } }
  else if (!_pu) askPermissionsOnce()
  document.getElementById('le').onclick = () => {
    const p = document.getElementById('lp'), b = document.getElementById('le'), show = p.type === 'password'
    p.type = show ? 'text' : 'password'; b.innerHTML = ic(show ? 'eyeoff' : 'eye', 20); b.setAttribute('aria-label', show ? 'Hide password' : 'Show password')
  }
  document.getElementById('lf').onsubmit = async (e) => {
    e.preventDefault()
    const b = document.getElementById('lb'); b.disabled = true; b.textContent = 'Logging in…'
    const u = document.getElementById('lm').value.trim()
    try { me = await login(u, document.getElementById('lp').value.trim(), await deviceId()); await boot(); startPush(true) /* 15 Dec: re-link this phone's alerts to the person who just logged in */ }
    catch (er) { renderLogin(er.message, u) }
  }
}

// ── Shell ───────────────────────────────────────────────────────────────
function header() {
  const open = session && !session.end_at
  const h = myHomeData
  return `<header class="bar wk-bar"><img class="blogo" src="./jdac-logo.png" alt="JDAC">
    <div class="bt"><b>${esc((me?.name || '').split(' ')[0])}</b><span>${fmtDate(istDate(), { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
    <div class="wk-hc"><b>${h ? `${h.tasks_done}/${h.tasks_total}` : '–'}</b><span>tasks</span></div><div class="wk-hc"><b>${h ? h.entries : '–'}</b><span>entries</span></div>
    ${!session ? `<button class="wk-st mark" id="hmark">📸 Mark in</button>` : `<span class="wk-st ${open ? 'on' : ''}">${open ? '● Open' : '✅ Closed'}</span>`}
    <button class="ibtn" id="hbell" aria-label="Notifications">${ic('bell', 19)}${alertBadge()}</button>
    <button class="ibtn" id="hout" aria-label="Logout">${ic('logout', 18)}</button></header>`
}
// quick "Mark in" from the top bar (and from the Tasks screen) — opens the selfie camera straight away
function quickMark() { if (session) return go('home'); if (tab !== 'home') { tab = 'home'; render() } setTimeout(() => document.getElementById('start')?.click(), 60) }
function bindMark() { const b = document.getElementById('hmark'); if (b) b.onclick = quickMark; const n = document.getElementById('hbell'); if (n) n.onclick = () => go('alerts') }
function tellPanelDay() { try { pfr?.contentWindow?.postMessage({ jdacDay: !session ? 'none' : session.end_at ? 'closed' : 'open' }, '*') } catch { /* */ } }
window.addEventListener('message', (e) => { if (e.data?.jdacMark) quickMark(); if (e.data?.jdacPanel === 'ready') tellPanelDay() })
function nav() {
  const t = (k, label, icn) => `<button data-tab="${k}" class="${tab === k || (k === 'home' && tab === 'desk') ? 'on' : ''}">${ic(icn, 22)}${label}</button>`
  return `<nav class="nav" aria-label="Main">${t('home', 'Home', 'home')}${t('tasks', 'Tasks', 'task')}${t('chat', 'Chat', 'chat')}${t('more', 'More', 'grid')}${t('me', 'Me', 'user')}</nav>`
}
let outArmed = 0
async function headerLogout() {
  if (session && !session.end_at && Date.now() - outArmed > 4000) { outArmed = Date.now(); toast('Your day is still open — logging out stops tracking. Tap again to log out', 'bad'); return }
  await flush(); await stopTracking(); await forgetPush(); detachTrip(); logout(); me = null; session = null; renderLogin()
}
function go(t, a = null, b = null, c = null) {
  if (t === 'start') { document.getElementById('day')?.scrollIntoView({ behavior: 'smooth' }); return }
  if (t === 'desks') { document.getElementById('desks')?.scrollIntoView({ behavior: 'smooth' }); return }
  if (t !== 'tasks') backTab = null; if (t === 'alerts' && tab !== 'alerts' && !history.state?.al) history.pushState({ al: 1 }, ''); tab = t; tabArg = a; tabArg2 = b; tabArg3 = c; render(); window.scrollTo(0, 0)
}
// ── Tasks = the same JDAC Parent panel as the website (panel.html, bundled in the app; login shared) ──
var pfr = null, pready = false
// 23 Dec: Orders, CRM, Accounts, HR Desk… open the same panel as the website (mode = panel section; 'more' shows every section you can use)
const PANEL_MODES = ['tasks', 'mail', 'more', 'orders', 'crm', 'money', 'people', 'wallet', 'contacts']
function showPanel(v, mode) {
  document.body.classList.add('pmode')
  if (!pfr) {
    pfr = document.createElement('iframe'); pfr.id = 'pfr'; pfr.title = 'Tasks'; pfr.src = './panel.html?app=1' + (mode && mode !== 'tasks' ? '&open=' + mode : '')
    pfr.setAttribute('allow', 'clipboard-write; fullscreen; autoplay')
    document.body.appendChild(pfr)
    window.addEventListener('message', (e) => { if (e.data && e.data.jdacPanel === 'ready') pready = true })
  } else { try { pfr.contentWindow.postMessage({ jdacGo: mode || 'tasks', jdacReload: 1 }, '*') } catch {} tellPanelDay() }
  pfr.style.display = 'block'
  v.innerHTML = mode && mode !== 'tasks' ? `<div class="pwait">Opening ${({ mail: 'mail', more: 'all sections', orders: 'orders', crm: 'CRM', money: 'accounts', people: 'HR desk', wallet: 'wallet', contacts: 'contacts' })[mode] || mode}…</div>` : `<div class="pwait">Opening tasks…<br><button class="lnk" id="pold">Simple list instead</button></div>`
  const o = document.getElementById('pold'); if (o) o.onclick = () => go('tasklist')
  setTimeout(() => { if (!pready && tab === 'tasks') { const w = document.querySelector('.pwait'); if (w) w.style.visibility = 'visible' } }, 4000)
}
// 23 Dec: the Mail button in the app opens the company mailbox inside the panel (same as the website)
window.jdacOpenMail = () => go('mail')
function hidePanel() { document.body.classList.remove('pmode'); if (pfr) pfr.style.display = 'none' }
window.addEventListener('jdac-logout', () => { if (pfr) { pfr.remove(); pfr = null; pready = false } document.body.classList.remove('pmode') })

function render() {
  clearInterval(tick)
  if (!PANEL_MODES.includes(tab)) hidePanel()
  if (!me) return renderLogin()
  app.innerHTML = header() + '<main class="main" id="view"></main>' + nav()
  app.querySelectorAll('.nav button').forEach((b) => (b.onclick = () => go(b.dataset.tab)))
  window.installCompanyMail(API_URL)
  document.getElementById('hout').onclick = headerLogout
  bindMark()
  const v = document.getElementById('view')
  if (tab === 'alerts') return renderAlerts(v, { get, post, toast, open: openAlert, home: () => (history.state?.al ? history.back() : go('home')) })
  if (tab === 'leave') return renderLeave(v)
  if (tab === 'month') return renderMonth(v)
  if (tab === 'me') return renderMe(v)
  if (tab === 'tasks') return showPanel(v)
  if (tab === 'mail') return showPanel(v, 'mail')
  if (['more', 'orders', 'crm', 'money', 'people', 'wallet', 'contacts'].includes(tab)) return showPanel(v, tab)
  if (tab === 'tasklist') return renderTasks(v, go)
  if (tab === 'myorders') return renderOrdersPage(v, go)
  if (tab === 'chat') return renderChat(v, tabArg || '')
  if (tab === 'desk') return renderDesk(v, go, tabArg, tabArg2, tabArg3)
  v.innerHTML = '<div id="day" class="stack"></div><div id="wk" class="stack"></div>'
  const tripBox = document.createElement('div')
  tripBox.hidden = true
  v.prepend(tripBox)
  mountTrips(tripBox, me.id)
  const wk = document.getElementById('wk')
  const punchEl = document.createElement('div'); let punchOn = false
  const paint = () => { if (!document.body.contains(wk)) return; wk.innerHTML = homeBlocks(myHomeData, session, go); bindHome(wk, go)
    const slot = wk.querySelector('#punchslot'); if (slot) { slot.replaceWith(punchEl); if (!punchOn && myHomeData) { punchOn = true; mountPunch(punchEl, go) } } }
  paint()
  loadMyHome().then(() => { paint(); const hb = document.querySelector('.wk-bar'); if (hb && myHomeData) { const x = document.createElement('div'); x.innerHTML = header(); hb.replaceWith(x.firstElementChild); document.getElementById("hout").onclick = headerLogout; bindMark() } })
  return renderHome(document.getElementById('day'))
}

// ── Home ────────────────────────────────────────────────────────────────
function syncLine() {
  const online = navigator.onLine
  if (pending && !online) return `<div class="sync warn">${ic('wifi_off', 16)} No internet — <b>${pending}</b> GPS points saved on phone, will send automatically</div>`
  if (pending) return `<div class="sync warn">${ic('refresh', 16)} Sending ${pending} points…</div>`
  return `<div class="sync">${ic('check', 16)} All points sent to office</div>`
}
function refreshSync() { const el = document.getElementById('sync'); if (el) el.innerHTML = syncLine() }


// ── Today's attendance selfies (shown on Home after marking) ──
const SFK = (w) => `jdac_sf_${me?.id || ''}_${istDate()}_${w}`
function keepSelfie(w, b64) { try { Object.keys(localStorage).filter((k) => k.startsWith('jdac_sf_') && !k.includes(istDate())).forEach((k) => localStorage.removeItem(k)); localStorage.setItem(SFK(w), 'data:image/jpeg;base64,' + b64) } catch { /* storage full */ } }
function showMarked(title, photo, pos) {
  const d = new Date(Date.now() + 330 * 60000)
  const when = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'UTC' }).toUpperCase() + ' · ' + d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
  const gps = Number.isFinite(pos?.lat) ? `${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}` : ''
  const o = document.createElement('div'); o.className = 'mkd'
  o.innerHTML = `<div class="mkdc"><img alt="Your photo" src="data:image/jpeg;base64,${photo}"><h2>${title} ✅</h2><p><b>${when}</b></p><p class="mkda">📍 ${esc(pos?.place || 'Address not found')}</p>${gps ? `<p class="sub">GPS ${gps} · <a href="https://maps.google.com/?q=${gps.replace(' ', '')}" target="_blank" rel="noopener">Open in Maps ↗</a></p>` : ''}<button class="btn pri">Done</button></div>`
  o.querySelector('button').onclick = () => o.remove(); document.body.appendChild(o)
}
function selfieStrip() {
  const one = (w, label, at) => at ? `<button class="sfi" data-w="${w}"><img alt="${label} selfie" data-sf="${w}" src="${(() => { try { return localStorage.getItem(SFK(w)) || '' } catch { return '' } })()}"><span>${label} · ${fmtTime(at)}</span></button>` : ''
  const h = one('in', 'In', session?.start_at) + one('out', 'Out', session?.end_at)
  return h ? `<section class="card sfs"><b>Attendance photo${session?.end_at ? 's' : ''}</b><div class="sfrow">${h}</div></section>` : ''
}
async function fillSelfies(v) {
  v.querySelectorAll('img[data-sf]').forEach(async (img) => {
    if (!img.getAttribute('src')) {
      try { const r = await fetch(API_URL + '/api/my/selfie?which=' + img.dataset.sf, { headers: { Authorization: 'Bearer ' + auth.token } }); if (r.ok) img.src = URL.createObjectURL(await r.blob()); else img.closest('.sfi')?.classList.add('none') } catch { /* offline */ }
    }
  })
  v.querySelectorAll('.sfi').forEach((b) => { b.onclick = () => { const src = b.querySelector('img')?.src; if (!src) return; const o = document.createElement('div'); o.className = 'sfbig'; o.innerHTML = `<img alt="Selfie" src="${src}"><button aria-label="Close">✕</button>`; o.onclick = () => o.remove(); document.body.appendChild(o) } })
}
function renderHome(v) { renderHome0(v); try { homeBrief(v, get, post, toast, () => go('tasks'), (id) => openTaskFrom('home', id)) } catch { /* */ } }
function renderHome0(v) {
  const open = session && !session.end_at
  const t = trackingState()
  const wh = me.team === 'Warehouse' || !!me.live_track
  if (!session) {
    v.innerHTML = `
    <section class="card hero-idle">
      <div class="circ">${ic('clock', 30)}</div>
      <h2>Start your day</h2>
      <p>Shift starts ${esc(me.shift_start || '10:00')}. A selfie and your GPS location are taken when you start.</p>
      <button class="btn pri" id="start" style="font-size:16px">${ic('play', 18, '#fff')} Start day</button>
    </section>
    ${wh ? `<section class="card tip">${ic('battery', 20, '#B45309')}<div><b>${me.team === 'Warehouse' ? 'Warehouse team' : 'Live GPS on'} — tracking</b><p>Location is recorded every minute until you end the day. Keep battery "Unrestricted" for this app.</p></div></section>` : ''}`
    v.querySelector('#start').onclick = doStart
    return
  }
  if (!open) {
    v.innerHTML = `
    <section class="card hero-done">
      <div class="circ b">${ic('check', 30)}</div><h2>Day closed</h2>
      <div class="tiles t3"><div class="tile"><b>${fmtTime(session.start_at)}</b><span>In</span></div><div class="tile"><b>${fmtTime(session.end_at)}</b><span>Out</span></div><div class="tile"><b>${(session.total_km || 0).toFixed(1)}</b><span>KM</span></div></div>
      <p class="sub" style="text-align:center;margin-top:10px">Total ${duration(session.start_at, session.end_at)}</p>
    </section>${selfieStrip()}<div class="sync" id="sync">${syncLine().replace(/^<div class="sync[^"]*">|<\/div>$/g, '')}</div>`
    fillSelfies(v)
    return
  }
  v.innerHTML = `
  <section class="card duty">
    <div class="row"><span class="dot live"></span><b>On duty</b><span class="sp"></span><span class="since">since ${fmtTime(session.start_at)}</span></div>
    <div class="big" id="dur">${duration(session.start_at)}</div>
    <div class="tiles t3">
      <div class="tile dk"><b id="km">${(session.total_km || 0).toFixed(1)}</b><span>KM today</span></div>
      <div class="tile dk"><b>${fmtTime(session.start_at)}</b><span>In</span></div>
      <div class="tile dk"><b id="lastgps">${wh ? (t.lastSavedAt ? agoText(t.lastSavedAt) : '—') : 'Office'}</b><span>${wh ? 'Last GPS' : 'Tracking'}</span></div>
    </div>
    ${wh ? `<div id="sync" class="dsync">${syncLine()}</div>` : ''}
  </section>
  ${selfieStrip()}
  ${wh ? `<section class="card ${t.field ? 'field-on' : ''}">
    <div class="row"><span class="fic">${ic('bike', 22)}</span><div class="nm"><b>${t.field ? 'Delivery mode is on' : 'Delivery / field mode'}</b><span>${t.field ? 'Route saved every 15 sec · office sees you live' : 'Going out for delivery or pickup? Turn on for full route'}</span></div>
    <button class="btn ${t.field ? 'dng' : 'pri'} sm" id="field">${t.field ? 'Stop' : 'Start'}</button></div></section>` : ''}
  <details class="card"><summary>${ic('route', 18, '#3A4558')} GPS showing less km? Correct it</summary>
    <form id="kmf" class="stack"><label class="f">Actual km today<input class="inp" id="kmv" type="number" step="0.1" min="0" max="500" required value="${session.manual_km || ''}"></label>
    <label class="f">Reason<input class="inp" id="kmn" minlength="3" required placeholder="e.g. Kharadi + Viman Nagar deliveries" value="${esc(session.manual_km_note || '')}"></label>
    <button class="btn ghost">Save</button></form></details>
  <button class="btn dark" id="end" style="font-size:16px;padding:17px">${ic('stop', 16, '#fff')} Close day</button>
  <p class="sub" style="text-align:center;margin:0">You must take a selfie to close your day${wh ? ' — it also stops tracking' : ''}.</p>
  ${!isNative() && wh ? `<p class="sub" style="text-align:center;margin:0;color:#B45309">Web version: GPS works only while this page is open and the screen is on. Use the Android app (APK) for full-day tracking.</p>` : ''}
  ${isNative() && wh ? `<button class="link" id="perm" style="align-self:center">${ic('battery', 16)} Tracking stops? Fix battery / location settings</button>` : ''}`
  v.querySelector('#end').onclick = doEnd
  fillSelfies(v)
  v.querySelector('#perm')?.addEventListener('click', openAppSettings)
  v.querySelector('#ptest')?.addEventListener('click', async () => { if (!isNative()) { if (isIOS() && !isStandalone()) return toast('iPhone: tap Share → Add to Home Screen, open JDAC from that icon, then tap this again'); try { const st = await webPush(true); if (st !== 'granted') return toast(st === 'denied' ? 'Alerts are blocked — allow Notifications for JDAC in Settings' : 'This browser cannot show alerts'); const r = await post('/api/push/test', {}); toast(r.sent ? 'Alerts are on ✅ — a test alert was sent' : 'Alerts are on ✅') } catch (e) { toast(e.message) } return } toast('Switching alerts on…'); try { await startPush(true); await new Promise((r) => setTimeout(r, 2500)); const r = await post('/api/push/test', {}); toast(r.sent ? 'Test alert sent — it should ring now 🔔' : r.enabled ? 'Alerts are not on for this phone yet: allow Notifications for JDAC Tracker, then try again (or install the latest APK)' : 'Alerts are switched off on the server') } catch (e) { toast(e.message) } })
  v.querySelector('#field')?.addEventListener('click', async () => { await setFieldMode(!trackingState().field); render() })
  v.querySelector('#kmf').onsubmit = async (e) => {
    e.preventDefault()
    try { const r = await post('/api/day/manual-km', { km: Number(v.querySelector('#kmv').value), note: v.querySelector('#kmn').value }); session.total_km = r.total_km; toast('KM saved'); render() }
    catch (er) { toast(er.message, 'bad') }
  }
  tick = setInterval(async () => {
    const d = document.getElementById('dur'); if (d) d.textContent = duration(session.start_at)
    const s = trackingState(); const l = document.getElementById('lastgps'); if (l && s.lastSavedAt) l.textContent = agoText(s.lastSavedAt)
    try { const r = await get('/api/day/today'); if (r.session) { session = r.session; const k = document.getElementById('km'); if (k) k.textContent = (session.total_km || 0).toFixed(1) } else if (session && r.today && session.date !== r.today) { session = null; await syncTracking(); render() } } catch { /* offline */ }
  }, 30_000)
}

async function doStart() {
  if (busy) return; busy = true
  const b = document.getElementById('start')
  try {
    b.disabled = true; b.textContent = 'Getting location…'
    const pos = await currentPosition()
    b.textContent = 'Finding address…'
    pos.place = await placeName(pos)
    b.textContent = 'Take selfie…'
    const photo = await takeSelfie({ pos, who: me.name })
    b.textContent = 'Saving…'
    const r = await post('/api/day/start', { ...pos, photo, client_id: uuid() })
    session = r.session
    keepSelfie('in', photo); showMarked('Attendance marked', photo, pos)
    await syncTracking()
    toast('Day started 👍')
  } catch (e) { if (e && (e.perm || e.gpsOff)) locHelp(e.gpsOff); else toast(e.message || 'Could not start — check internet & GPS', 'bad') }
  finally { busy = false; render() }
}
/** Location blocked → clear steps + a button straight to the app's Settings page */
function locHelp(gpsOff) {
  document.getElementById('lochelp')?.remove()
  const d = document.createElement('div'); d.id = 'lochelp'
  d.innerHTML = `<div style="position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.75);display:flex;align-items:flex-end;justify-content:center">
    <div style="background:#fff;width:100%;max-width:480px;border-radius:20px 20px 0 0;padding:22px 20px 26px">
      <div style="font-size:34px">📍</div>
      <h3 style="margin:6px 0 8px;font-size:19px">${gpsOff ? 'Turn on your phone\'s Location' : 'Allow Location for JDAC'}</h3>
      ${gpsOff ? '<p style="margin:0 0 16px;color:#475569;font-size:14px;line-height:1.55">Swipe down from the top of the screen and tap <b>Location</b> to turn it on, then tap <b>Start day</b> again.</p>'
        : `<ol style="margin:0 0 16px;padding-left:20px;color:#334155;font-size:14px;line-height:1.7">
        <li>Tap <b>Open Settings</b> below</li><li>Tap <b>Permissions</b> → <b>Location</b></li>
        <li>Choose <b>Allow all the time</b> (or <b>While using the app</b>) and turn <b>Use precise location</b> on</li>
        <li>Come back and tap <b>Start day</b></li></ol>`}
      ${gpsOff ? '' : '<button id="lhOpen" class="btn" style="width:100%">Open Settings</button>'}
      <button id="lhClose" style="width:100%;margin-top:8px;background:none;border:0;color:#64748b;padding:10px;font-size:14px">Close</button>
    </div></div>`
  document.body.appendChild(d)
  d.querySelector('#lhOpen')?.addEventListener('click', () => { openAppSettings(); d.remove() })
  d.querySelector('#lhClose').onclick = () => d.remove()
}
let endArmed = 0
let eodShown = false
async function doEnd() {
  const b = document.getElementById('end')
  if (busy) return
  // दो बार tap = confirm (browser confirm() camera खोलने की permission खा जाता है)
  if (Date.now() - endArmed > 4000) {
    endArmed = Date.now()
    b.classList.replace('dark', 'dng'); b.textContent = 'Tap again to close day'
    setTimeout(() => { if (b.isConnected && !busy) { b.classList.replace('dng', 'dark'); b.innerHTML = `${ic('stop', 16, '#fff')} Close day` } }, 4000)
    return
  }
  // 26 Dec (Darshan): before closing the day, go through every pending task (done / today / tomorrow)
  if (!eodShown) { eodShown = true; busy = true; let go2 = true; try { go2 = await eodCheck(get, post, toast) } catch { /* */ } busy = false; if (!go2) { eodShown = false; endArmed = 0; b.classList.replace('dng', 'dark'); b.innerHTML = `${ic('stop', 16, '#fff')} Close day`; return } }
  busy = true
  try {
    b.disabled = true; b.textContent = 'Getting location…'
    const pos = await currentPosition().catch(() => ({}))
    b.textContent = 'Finding address…'
    pos.place = await placeName(pos)
    b.textContent = 'Take selfie…'
    const photo = await takeSelfie({ pos, who: me.name })
    b.textContent = 'Saving…'
    await flush()
    const r = await post('/api/day/end', { ...pos, photo, client_id: uuid(), date: session.date })
    session = r.session
    keepSelfie('out', photo); showMarked('Day closed', photo, pos)
    await syncTracking()
    toast('Day closed ✅')
  } catch (e) { toast(e.message || 'Could not close — check internet', 'bad') }
  finally { busy = false; render() }
}

// ── Leave ───────────────────────────────────────────────────────────────
async function renderLeave(v) {
  v.innerHTML = `
  <form class="card stack" id="lvf"><h2 class="h3">Apply for leave</h2>
    <label class="f">Date<input class="inp" type="date" id="ld" value="${istShift(1)}" min="${istDate()}" required></label>
    <label class="f">Type<select class="inp" id="lk"><option>Full day</option><option>Half day</option></select></label>
    <label class="f">Reason<input class="inp" id="lr" minlength="3" maxlength="300" required placeholder="e.g. family function"></label>
    <button class="btn pri">Send request</button></form>
  <h3 class="lbl" style="margin:6px 4px 0">My leaves</h3><section class="card" style="padding:4px 14px"><div class="list" id="ll"><div class="skel"></div></div></section>`
  v.querySelector('#lvf').onsubmit = async (e) => {
    e.preventDefault()
    try { await post('/api/leaves', { date: v.querySelector('#ld').value, kind: v.querySelector('#lk').value, reason: v.querySelector('#lr').value }); toast('Leave request sent'); renderLeave(v) }
    catch (er) { toast(er.message, 'bad') }
  }
  try {
    const { leaves } = await get('/api/leaves/mine')
    const k = { Approved: 'g', Pending: 'o', Rejected: 'r', Cancelled: 'n' }
    v.querySelector('#ll').innerHTML = leaves.map((l) => `<div class="li"><div class="nm"><b>${fmtDate(l.date)} · ${esc(l.kind)}</b><span>${esc(l.reason)}</span></div><span class="pill ${k[l.status]}">${l.status}</span></div>`).join('') || '<div class="empty">No leaves yet</div>'
  } catch (e) { v.querySelector('#ll').innerHTML = `<div class="err">${esc(e.message)}</div>` }
}

// ── Attendance month ────────────────────────────────────────────────────
async function renderMonth(v, month = istDate().slice(0, 7)) {
  v.innerHTML = `<div class="row"><input class="inp" type="month" id="mm" value="${month}"></div><div id="mc"><div class="skel" style="height:300px"></div></div>`
  v.querySelector('#mm').onchange = (e) => renderMonth(v, e.target.value)
  try {
    const { sessions, marks } = await get('/api/me/month?month=' + month)
    const sBy = Object.fromEntries(sessions.map((s) => [s.date, s]))
    const mBy = Object.fromEntries(marks.map((m) => [m.date, m.status]))
    const [y, mo] = month.split('-').map(Number)
    const days = new Date(y, mo, 0).getDate()
    const lead = (new Date(y, mo - 1, 1).getDay() + 6) % 7
    const today = istDate()
    let late = 0, present = 0
    const [sh, sm] = (me.shift_start || '10:00').split(':').map(Number)
    const cells = Array.from({ length: days }, (_, i) => {
      const d = `${month}-${String(i + 1).padStart(2, '0')}`
      const s = sBy[d], m = mBy[d]
      let cls = new Date(d + 'T12:00:00Z').getUTCDay() === 0 ? 'w' : d > today ? 'f' : 'a'
      if (s) {
        const t = new Date(new Date(s.start_at).getTime() + 330 * 60000)
        const isLate = t.getUTCHours() * 60 + t.getUTCMinutes() > sh * 60 + sm + 15
        if (isLate) late++
        cls = isLate ? 'l' : 'p'
      }
      if (m === 'Leave') cls = 'v'; else if (m === 'Week Off') cls = 'w'; else if (m === 'Absent') cls = 'a'; else if (m === 'Present') cls = 'p'
      if (cls === 'p' || cls === 'l') present++
      return `<span class="cd ${d === today ? 'today ' : ''}${cls}">${i + 1}</span>`
    }).join('')
    const km = sessions.reduce((a, s) => a + (s.total_km || 0), 0)
    v.querySelector('#mc').innerHTML = `
      <div class="tiles"><div class="tile wb"><b style="color:#047857">${present}</b><span>Present</span></div><div class="tile wb"><b style="color:#B45309">${late}</b><span>Late</span></div><div class="tile wb"><b style="color:#6D28D9">${Object.values(mBy).filter((x) => x === 'Leave').length}</b><span>Leave</span></div><div class="tile wb"><b>${Math.round(km)}</b><span>KM</span></div></div>
      <section class="card" style="margin-top:12px"><h2 class="h3" style="text-align:center">${fmtDate(month + '-01', { month: 'long', year: 'numeric' })}</h2>
      <div class="cal hd">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => `<span>${d}</span>`).join('')}</div>
      <div class="cal">${'<span></span>'.repeat(lead)}${cells}</div>
      <div class="legend"><span><i class="dot" style="background:#4ADE80"></i>Present</span><span><i class="dot" style="background:#FBBF24"></i>Late</span><span><i class="dot" style="background:#A78BFA"></i>Leave</span><span><i class="dot" style="background:#FCA5A5"></i>Absent</span><span><i class="dot" style="background:#CBD5E1"></i>Sunday off</span></div></section>
      <section class="card" style="padding:4px 14px"><div class="list">${sessions.map((s) => `<div class="li"><div class="nm"><b>${fmtDate(s.date)}</b><span>In ${fmtTime(s.start_at)} · Out ${fmtTime(s.end_at)}${s.auto_closed ? ' (auto)' : ''}</span></div><b style="font-size:13px">${(s.total_km || 0).toFixed(1)} km</b></div>`).join('') || '<div class="empty">No entries this month</div>'}</div></section>`
  } catch (e) { v.querySelector('#mc').innerHTML = `<div class="err">${esc(e.message)}</div>` }
}

// ── Me ──────────────────────────────────────────────────────────────────
function renderMe(v) {
  const admin = ['hr', 'boss', 'developer'].includes(me.role)
  const meAtt = session
    ? `<section class="card meatt on"><button class="sfi meph" data-w="in"><img alt="Today's attendance photo" data-sf="in" src="${(() => { try { return localStorage.getItem(SFK('in')) || '' } catch { return '' } })()}"></button><div><div class="mest">✅ PRESENT</div><p><b>In ${fmtTime(session.start_at)}</b>${session.end_at ? ` · Out ${fmtTime(session.end_at)}` : ' · day open'}</p></div></section>`
    : `<section class="card meatt off"><div><div class="mest">NOT MARKED YET</div><p class="sub" style="margin:2px 0 8px">You have not marked attendance today</p><button class="btn pri" id="memark">📸 Mark attendance</button></div></section>`
  v.innerHTML = `${meAtt}
  <section class="card"><div class="row"><div class="av" style="background:#F59E0B;color:#0B1220;border-radius:50%;width:52px;height:52px;font-size:17px">${esc(initials(me.name))}</div>
    <div class="nm"><b style="font-size:17px">${esc(me.name)}</b><span>${esc(me.designation || '')}</span><span>${esc(me.team)} team${me.work_location ? ' · ' + esc(me.work_location) : ''}</span></div></div>
    <div class="tiles t3" style="margin-top:12px"><div class="tile"><b>${esc(me.shift_start)}</b><span>Shift in</span></div><div class="tile"><b>${esc(me.shift_end)}</b><span>Shift out</span></div><div class="tile"><b>${esc(me.emp_code || me.username || '')}</b><span>Employee ID</span></div></div></section>
  ${admin ? `<a class="card tip" href="./panel.html?apk=1" style="text-decoration:none;color:inherit">${ic('shield', 20, '#6D28D9')}<div><b>Open admin panel</b><p>Dashboard, companies, team, tasks — in this app.</p></div></a>` : ''}
  <section class="card"><div class="row"><h2 class="h3">My profile</h2><span class="sp"></span><span class="sub" style="margin:0">view only</span></div>
    <div class="me-kv">${[['Employee ID', me.emp_code || me.username], ['Name', me.name], ['Status', me.status || 'Active'], ['Designation', me.designation], ['Department', me.department], ['Team', me.team], ['Mobile', me.phone ? '+91 ' + me.phone : ''], ['City', me.work_location],
      ['Joining date', me.joining_date ? fmtDate(me.joining_date) : ''], ['Exit date', me.exit_date ? fmtDate(me.exit_date) : ''], ['Shift', me.shift_start ? me.shift_start + ' – ' + me.shift_end : ''], ['Salary in hand', me.salary_inhand ? '₹' + Math.round(me.salary_inhand).toLocaleString('en-IN') + ' / month' : '']]
      .map(([k, val]) => `<div><span>${k}</span><b>${esc(val || '—')}</b></div>`).join('')}</div>
    <p class="sub" style="margin:8px 0 0">Something wrong? Ask HR to correct it — you cannot edit this yourself.</p></section>
  <section class="card" style="padding:4px 14px"><div class="list">
    <a class="li" href="./panel.html?apk=1&open=salary" style="text-decoration:none;color:inherit">${ic('doc', 20, '#139B5F')}<div class="nm"><b>My salary slip</b><span>Month-wise breakup — days, earnings, deductions, net pay</span></div>${ic('chev', 18, '#9AA4B5')}</a>
    ${admin ? '' : `<a class="li" href="./panel.html?apk=1" style="text-decoration:none;color:inherit">${ic('layout', 20, '#24408E')}<div class="nm"><b>Open full panel</b><span>Everything you see on the computer — CRM, HR, tools</span></div>${ic('chev', 18, '#9AA4B5')}</a>`}
    <button class="li" id="gol">${ic('cal', 20, '#3A4558')}<div class="nm"><b>Leave</b><span>Apply for leave, see status</span></div>${ic('chev', 18, '#9AA4B5')}</button>
    <button class="li" id="gom">${ic('clock', 20, '#3A4558')}<div class="nm"><b>My attendance</b><span>Month calendar</span></div>${ic('chev', 18, '#9AA4B5')}</button>
    ${isNative() ? `<button class="li" id="perm">${ic('battery', 20, '#3A4558')}<div class="nm"><b>Tracking settings</b><span>Battery unrestricted, location always</span></div>${ic('chev', 18, '#9AA4B5')}</button>` : ''}
    <button class="li" id="sync2">${ic('refresh', 20, '#3A4558')}<div class="nm"><b>Send pending data now</b><span>${pending} GPS points waiting${lastSyncAt ? ' · last sent ' + agoText(lastSyncAt) : ''}</span></div></button>
    <a class="li" href="https://ultimate-darkgoldenrod-elk-26.hostingersite.com/JDAC-Tracker.apk" target="_blank" rel="noopener">${ic('download', 20, '#3A4558')}<div class="nm"><b>Download latest APK</b><span>For a new phone or reinstalling the app</span></div></a>
    ${isNative() || webPushOk() || isIOS() ? `<button class="li" id="ptest">${ic('bell', 20, '#3A4558')}<div class="nm"><b>Phone alerts — test</b><span>Switch on alerts for new tasks and @mentions, then send yourself a test</span></div></button>` : ''}
    ${isNative() ? `<button class="li" id="upd">${ic('download', 20, '#3A4558')}<div class="nm"><b>Check for app update</b><span>A new version installs automatically</span></div></button>` : ''}
    <button class="li" id="out" style="color:#B91C1C">${ic('logout', 20, '#B91C1C')}<div class="nm"><b>Logout</b></div></button></div></section>
  <p class="sub" style="text-align:center">JDAC Tracker · build ${esc(BUILD)}</p>`
  v.querySelector('#upd')?.addEventListener('click', async () => { toast('Checking for update…'); await liveUpdate({ onStatus: (t) => toast(t) }); toast('App is up to date') })
  v.querySelector('#perm')?.addEventListener('click', openAppSettings)
  v.querySelector('#gol').onclick = () => go('leave'); v.querySelector('#gom').onclick = () => go('month')
  v.querySelector('#memark')?.addEventListener('click', quickMark); fillSelfies(v)
  v.querySelector('#sync2').onclick = async () => { await flush(); toast(pending ? `${pending} still waiting — no internet?` : 'All data sent'); render() }
  v.querySelector('#out').onclick = async () => {
    if (session && !session.end_at && !confirm('Day is still open — logout stops tracking. Continue?')) return
    await flush(); await stopTracking(); await forgetPush(); detachTrip(); logout(); me = null; session = null; renderLogin()
  }
}

document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || !me) return
  flush()
  try { const d = await get('/api/day/today'); session = d.session; await syncTracking(); if (tab === 'home') render() } catch { /* offline */ }
})

boot()
liveUpdate({ quiet: true })
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') liveUpdate({ quiet: true }) })

// ── Pull down to refresh (Home / Chat / Me) + ↻ button — Tasks has its own inside the panel ──
{
  const P = { y0: 0, x0: 0, on: false, d: 0 }
  const box = () => { let el = document.querySelector('.ptri'); if (!el) { document.body.insertAdjacentHTML('beforeend', '<div class="ptri"><i>↻</i><span></span></div>'); el = document.querySelector('.ptri') } return el }
  const show = (d, busy) => { const el = box(), h = Math.min(d, 110); el.style.transform = `translate(-50%,${h - 60}px)`; el.style.opacity = d > 8 ? 1 : 0; el.querySelector('i').style.transform = `rotate(${h * 3}deg)`; el.querySelector('span').textContent = busy ? 'Refreshing…' : d > 90 ? 'Release to refresh' : 'Pull to refresh'; el.classList.toggle('spin', !!busy) }
  const refresh = async () => { show(90, 1); try { await Promise.race([liveUpdate({ onStatus: (t) => toast(t) }), new Promise((r) => setTimeout(r, 5000))]) } catch { /* */ } try { if (me && tab) { go(tab, tabArg, tabArg2, tabArg3) } else location.reload() } catch { location.reload() } setTimeout(() => show(0), 900) }
  window.addEventListener('message', async (e) => { if (!e.data?.jdacRefresh) return; try { await Promise.race([liveUpdate({ onStatus: (t) => toast(t) }), new Promise((r) => setTimeout(r, 5000))]) } catch { /* */ } try { pfr && (pfr.src = './panel.html?app=1&r=' + Date.now()) } catch { /* */ } })
  const blocked = () => !me || tab === 'tasks' || document.querySelector('.sheet,.modal,.ov')
  document.addEventListener('touchstart', (e) => { if (blocked() || e.touches.length !== 1 || (document.scrollingElement || document.documentElement).scrollTop > 0) { P.on = false; return } P.on = true; P.y0 = e.touches[0].clientY; P.x0 = e.touches[0].clientX; P.d = 0 }, { passive: true })
  document.addEventListener('touchmove', (e) => { if (!P.on) return; const dy = e.touches[0].clientY - P.y0, dx = Math.abs(e.touches[0].clientX - P.x0); if (dy < 0 || dx > dy) { if (P.d) show(0); P.on = false; return } P.d = dy; show(dy) }, { passive: true })
  document.addEventListener('touchend', () => { if (!P.on) return; P.on = false; if (P.d > 90) refresh(); else show(0) }, { passive: true })
  const btn = () => { let b = document.querySelector('.ptrb'); if (!b) { document.body.insertAdjacentHTML('beforeend', '<button class="ptrb" aria-label="Refresh">↻</button>'); b = document.querySelector('.ptrb'); b.onclick = () => { b.classList.add('spin'); refresh(); setTimeout(() => b.classList.remove('spin'), 900) } } b.style.display = me && tab !== 'tasks' ? '' : 'none' }
  setInterval(btn, 700)
}
