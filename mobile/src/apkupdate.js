// Native APK update prompt. Live updates change only the web code; a new native part (like Firebase
// task alerts) needs the new APK. Phones whose APK is older (version name without "push") get a
// full-screen "Install update" card on every open until they install it. Android does the install.
import { Capacitor, registerPlugin } from '@capacitor/core'

const App = registerPlugin('App')
const APK = 'https://ultimate-darkgoldenrod-elk-26.hostingersite.com/JDAC-Tracker.apk'

export async function needsApk() {
  if (!Capacitor.isNativePlatform()) return false
  try { return !/push/i.test((await App.getInfo()).version || '') } catch { return false }
}

/** The newest APK also reports when an alert reaches the phone while the app is closed. */
export async function hasNewestApk() { if (!Capacitor.isNativePlatform()) return true; try { return /push2/i.test((await App.getInfo()).version || '') } catch { return true } }

/** Shows the card. Resolves when the person taps "Later" (the app then carries on). */
export function showApkPrompt() {
  return new Promise((done) => {
    const d = document.createElement('div')
    d.id = 'apkup'
    d.innerHTML = `<div style="position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.92);display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,sans-serif">
      <div style="background:#fff;border-radius:18px;max-width:360px;width:100%;padding:24px 20px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4)">
        <div style="font-size:42px;line-height:1">🔔</div>
        <h2 style="margin:10px 0 6px;font-size:20px;color:#0f172a">Update the JDAC app</h2>
        <p style="margin:0 0 16px;color:#475569;font-size:14px;line-height:1.5">The new version rings your phone the moment you get a task, even when the screen is off.<br><br>Tap <b>Install update</b>, open the downloaded file and tap <b>Install</b>. Your login and data stay as they are.</p>
        <a href="${APK}" target="_blank" rel="noopener" style="display:block;background:#1e40af;color:#fff;text-decoration:none;font-weight:700;padding:14px;border-radius:12px;font-size:16px">Install update</a>
        <button type="button" style="margin-top:10px;background:none;border:0;color:#64748b;font-size:14px;padding:8px">Later</button>
      </div></div>`
    d.querySelector('button').onclick = () => { d.remove(); done() }
    document.body.appendChild(d)
  })
}

/** Tell the server which phone and app version this is (shown to admins as "App installs"). */
export async function reportDevice(deviceId, post, build) {
  if (!Capacitor.isNativePlatform()) return
  try {
    const Device = registerPlugin('Device'), PN = registerPlugin('PushNotifications'), Geo = registerPlugin('Geolocation')
    const [d, a] = await Promise.all([Device.getInfo().catch(() => ({})), App.getInfo().catch(() => ({}))])
    const pushOn = /push/i.test(a.version || '') ? await PN.checkPermissions().then((p) => p.receive === 'granted').catch(() => null) : false
    const loc = await Geo.checkPermissions().then((p) => p.location === 'granted' ? 'precise' : p.coarseLocation === 'granted' ? 'approx' : 'off').catch(() => null)
    const did = await deviceId(); try { localStorage.setItem('jdac_phonedev', did) } catch { /* */ }
    await post('/api/app/ping', { device_id: did, model: d.model, maker: d.manufacturer, os: d.operatingSystem, os_ver: d.osVersion, apk: a.version, build, push: pushOn, loc })
  } catch { /* never block */ }
}
