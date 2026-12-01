// Instant task alerts (Firebase). Only in an APK built with google-services.json — those APKs carry
// "push" in their version name (scripts/android-init.mjs). In any other build this does nothing,
// because calling Firebase without its config file would crash the app.
import { permLock } from './native.js'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { post } from '@shared/api.js'

const PN = registerPlugin('PushNotifications')
const App = registerPlugin('App')
const LN = registerPlugin('LocalNotifications')
let started = false, onTap = null

export function onPushTap(fn) { onTap = fn }

async function pushBuild() {
  if (!Capacitor.isNativePlatform()) return false
  try { return /push/i.test((await App.getInfo()).version || '') } catch { return false }
}

/** Ask permission, get the FCM token and send it to the server. Safe to call on every start. */
export async function startPush() {
  if (started || !(await pushBuild())) return
  started = true
  try {
    await PN.createChannel({ id: 'task_alerts', name: 'New tasks', description: 'Alert when someone gives you a task', importance: 5, visibility: 1, vibration: true, sound: 'default', lights: true }).catch(() => {})
    let p = await PN.checkPermissions()
    if (p.receive !== 'granted') p = await permLock(() => PN.requestPermissions())
    if (p.receive !== 'granted') return
    await PN.addListener('registration', (t) => { post('/api/push/register', { token: t.value, platform: 'android' }).catch(() => {}) })
    await PN.addListener('registrationError', () => {})
    // App open: Android does not show the banner itself, so ring it as a local alert
    await PN.addListener('pushNotificationReceived', (n) => {
      LN.schedule({ notifications: [{ id: Math.floor(Math.random() * 1e6) + 2_000_000, title: n.title || 'JDAC Tracker', body: n.body || '', channelId: 'task_alerts', extra: { tab: 'tasks' } }] }).catch(() => {})
    }).catch(() => {})
    await PN.addListener('pushNotificationActionPerformed', (a) => { if (onTap) onTap((a.notification && a.notification.data && a.notification.data.tab) || 'tasks') })
    await PN.register()
  } catch { /* never block the app */ }
}
