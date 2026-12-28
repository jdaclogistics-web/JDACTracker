// Instant task alerts (Firebase). Only in an APK built with google-services.json — those APKs carry
// "push" in their version name (scripts/android-init.mjs). In any other build this does nothing,
// because calling Firebase without its config file would crash the app.
import { permLock } from './native.js'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { post, LIVE_API } from '@shared/api.js'

const PN = registerPlugin('PushNotifications')
const App = registerPlugin('App')
const LN = registerPlugin('LocalNotifications')
/** 28 Dec: "received" / "opened" tick for this alert (works while the page is changing too) */
export function receipt(k, e) { if (!k) return; const b = JSON.stringify({ k, e, v: 'phone' }); try { if (navigator.sendBeacon && navigator.sendBeacon(LIVE_API + '/api/alerts/r', b)) return } catch { /* */ } fetch(LIVE_API + '/api/alerts/r', { method: 'POST', mode: 'no-cors', keepalive: true, body: b }).catch(() => {}) }
/** alerts already read on another device leave this phone's notification bar */
let traySig = null
async function clearTray(L) {
  if (!Capacitor.isNativePlatform() || L.length >= 20) return
  const sig = L.map((a) => a.id).join(); if (sig === traySig) return; traySig = sig
  try { const keep = new Set(L.map((a) => (a.data || {}).tag).filter(Boolean)), r = await PN.getDeliveredNotifications()
    const X = (r.notifications || []).filter((n) => /^(task-|brief-|team-|note-|app-update|lead)/.test(n.tag || '') && !keep.has(n.tag)).map((n) => ({ id: n.id, tag: n.tag }))
    if (X.length) await PN.removeDeliveredNotifications({ notifications: X }) } catch { /* */ }
}
let started = false, onTap = null, onScreen = null, lastTok = ''
/** fn(data) → true when that chat is open right now (then no banner) */
export function onChatScreen(fn) { onScreen = fn }

export function onPushTap(fn) { onTap = fn }

async function pushBuild() {
  if (!Capacitor.isNativePlatform()) return false
  try { return /push/i.test((await App.getInfo()).version || '') } catch { return false }
}

/** Ask permission, get the FCM token and send it to the server. Safe to call on every start. */
export async function startPush(force) {
  if ((started && !force) || !(await pushBuild())) return
  if (force && started) { try { let p = await PN.checkPermissions(); if (p.receive !== 'granted') p = await permLock(() => PN.requestPermissions()); if (p.receive === 'granted') await PN.register() } catch {} return }
  started = true
  try {
    await PN.createChannel({ id: 'chat_msgs', name: 'Chat messages', description: 'New messages in team chat', importance: 5, visibility: 0, vibration: true, sound: 'default', lights: true }).catch(() => {})
    await PN.createChannel({ id: 'task_alerts', name: 'New tasks', description: 'Alert when someone gives you a task', importance: 5, visibility: 1, vibration: true, sound: 'default', lights: true }).catch(() => {})
    let p = await PN.checkPermissions()
    if (p.receive !== 'granted') p = await permLock(() => PN.requestPermissions())
    if (p.receive !== 'granted') return
    await PN.addListener('registration', (t) => { lastTok = t.value; post('/api/push/register', { token: t.value, platform: 'android' }).catch(() => {}) })
    await PN.addListener('registrationError', () => {})
    // App open: Android does not show the banner itself, so ring it as a local alert
    await PN.addListener('pushNotificationReceived', (n) => {
      const dt = n.data || {}, isChat = dt.tab === 'chat'; receipt(dt.k, 'got')
      if (isChat && onScreen && onScreen(dt)) return // already looking at this chat
      LN.schedule({ notifications: [{ id: Math.floor(Math.random() * 1e6) + 2_000_000, title: n.title || 'JDAC Tracker', body: n.body || '', channelId: isChat ? 'chat_msgs' : 'task_alerts', extra: { tab: dt.tab || 'tasks', group: dt.group || '' } }] }).catch(() => {})
    }).catch(() => {})
    await PN.addListener('pushNotificationActionPerformed', (a) => { const dt = (a.notification && a.notification.data) || {}; receipt(dt.k, 'open'); if (onTap) onTap(dt.tab || 'tasks', dt.group || '', dt.taskId || '', dt.view || '') })
    await PN.register()
  } catch { /* never block the app */ }
}

// ── iPhone / browser version of the app: Web Push (no Firebase). iPhone needs JDAC on the Home Screen (iOS 16.4+). ──
const isWeb = () => !Capacitor.isNativePlatform()
export const webPushOk = () => isWeb() && location.protocol === 'https:' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
export const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent)
export const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
const key8 = (s) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)) }
/** ask=true only from a tap (iPhone needs a tap to show the Allow prompt). Returns 'granted' | 'denied' | 'default' | 'no'. */
export async function webPush(ask) {
  if (!webPushOk()) return 'no'
  let p = Notification.permission
  if (p === 'default' && ask) p = await Notification.requestPermission()
  if (p !== 'granted') return p
  const { get } = await import('@shared/api.js')
  const reg = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready
  let s = await reg.pushManager.getSubscription()
  if (!s) { const { key } = await get('/api/webpush/key'); s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key8(key) }) }
  await post('/api/webpush/sub', { sub: s.toJSON() })
  return 'granted'
}
/** Pop-up fallback: every 40 s while the app is open, show alerts that were not seen yet. show(alert) draws it. */
export function pollAlerts(show, count, gone) {
  const seen = new Set()
  const tick = async () => {
    if (document.hidden) return
    try { const { get } = await import('@shared/api.js'); let d = ''; try { d = localStorage.getItem('jdac_phonedev') || '' } catch { /* */ }
      const r = await get('/api/alerts' + (d ? '?d=' + encodeURIComponent(d) : '')); if (count) count((r.alerts || []).length); if (gone && (r.alerts || []).length < 20) gone(new Set((r.alerts || []).map((a) => String(a.id)))); clearTray(r.alerts || []); for (const a of (r.alerts || []).reverse()) if (!seen.has(a.id)) { seen.add(a.id); show(a) } } catch {}
  }
  setTimeout(tick, 3000); setInterval(tick, 8000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tick() })
}

/** 15 Dec: before logging out — unlink this phone (and this browser's web push) from the person logging out */
export async function forgetPush() {
  const toks = []
  if (lastTok) toks.push({ token: lastTok })
  try { if ('serviceWorker' in navigator) { const reg = await navigator.serviceWorker.getRegistration(); const s = reg && await reg.pushManager.getSubscription(); if (s) toks.push({ endpoint: s.endpoint }) } } catch { /* */ }
  for (const b of toks) { try { await Promise.race([post('/api/push/forget', b), new Promise((r) => setTimeout(r, 2500))]) } catch { /* */ } }
}
