// Live update: नया code GitHub (branch "live") पर आते ही app खुद download करके लगा लेता है —
// APK दोबारा install नहीं करना पड़ता. सिर्फ native बदलाव (नया plugin/permission) पर नया APK चाहिए.
import { Capacitor, registerPlugin } from '@capacitor/core'

const Updater = registerPlugin('CapacitorUpdater')
// 16 Dec: updates come through our own server (Cloudflare) — GitHub's file server fails on some Indian networks
const FEED = 'https://jdac-tracker-api.jdaclogistics.workers.dev/app/version.json'
export const BUILD = import.meta.env?.VITE_BUILD || 'dev'

export async function liveUpdate({ onStatus, quiet } = {}) {
  if (!Capacitor.isNativePlatform()) return
  try { await Updater.notifyAppReady() } catch { return } // plugin नहीं (पुराना APK) → चुपचाप छोड़ो
  try {
    const r = await fetch(FEED + '?t=' + Date.now(), { cache: 'no-store' })
    if (!r.ok) return
    const v = await r.json()
    if (!v?.version || !v?.url || v.version === BUILD) return
    const cur = await Updater.current().catch(() => null)
    if (cur?.bundle?.version === v.version) return
    let bundle = null
    try { const L = await Updater.list(); bundle = (L?.bundles || []).find((x) => x.version === v.version && !/error|delete/i.test(x.status || '')) || null } catch { /* */ }
    // 16 Dec: if the new version is already downloaded and the app has only just opened (nobody is working yet), switch to it now
    if (quiet && bundle && typeof performance !== 'undefined' && performance.now() < 8000) { try { await Updater.set(bundle); return } catch { /* */ } }
    if (quiet) { // 12 Dec: download in the background and use it from the next app start — never restart mid-work
      if (!bundle) bundle = await Updater.download({ url: v.url, version: v.version })
      try { await Updater.next({ id: bundle.id }) } catch { /* */ }
      return
    }
    onStatus?.('New update downloading…')
    if (!bundle) bundle = await Promise.race([Updater.download({ url: v.url, version: v.version }), new Promise((_, rj) => setTimeout(() => rj(new Error('took too long')), 120000))])
    onStatus?.('Updated — app is restarting')
    await Updater.set(bundle) // app reload होकर नया code चलेगा
  } catch (e) { console.warn('liveUpdate', e) }
}
