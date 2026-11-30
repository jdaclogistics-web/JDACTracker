// Selfie camera with a time + date + day + location stamp, and Retake before it is used.
// Works in the phone app (WebView) and in browsers. Returns JPEG base64 (no "data:" prefix).
const CSS = `
.sfc{position:fixed;inset:0;z-index:300;background:#0B1220;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}
.sfc .top{color:#fff;text-align:center;padding:14px 12px 10px;font:700 15px system-ui,sans-serif}
.sfc .view{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 12px}
.sfc .frame{position:relative;width:100%;height:100%;border-radius:18px;overflow:hidden;background:#000}
.sfc video,.sfc img{width:100%;height:100%;object-fit:cover;display:block}.sfc video{transform:scaleX(-1)}
.sfc .ring{position:absolute;top:46%;left:50%;width:62%;height:66%;transform:translate(-50%,-50%);border:3px dashed rgba(255,255,255,.7);border-radius:50%;pointer-events:none}
.sfc .info{color:#fff;margin:10px 12px 0;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.1);font:600 14px/1.5 system-ui,sans-serif}
.sfc .info div:first-child{font-weight:800}
.sfc .bar{display:flex;gap:12px;align-items:center;justify-content:center;padding:14px 16px calc(30px + env(safe-area-inset-bottom))}
.sfc .bar button{border:0;cursor:pointer;font:800 16px system-ui,sans-serif;border-radius:14px;padding:16px 10px;flex:1}
.sfc .bar .shot{flex:none;width:76px;height:76px;border-radius:50%;background:#fff;box-shadow:0 0 0 6px rgba(255,255,255,.3);padding:0}
.sfc .x{background:rgba(255,255,255,.16);color:#fff;max-width:110px}.sfc .ok{background:#16A34A;color:#fff}.sfc .re{background:#fff;color:#0B1220}`
let cssOn = false
// place name for the stamp (area, city) — free reverse lookup, falls back to coordinates
export async function placeName(pos) {
  if (!pos || !Number.isFinite(pos.lat)) return ''
  const get = async (u) => { const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000); try { const r = await fetch(u, { signal: ctl.signal, headers: { 'Accept-Language': 'en' } }); return r.ok ? await r.json() : null } catch { return null } finally { clearTimeout(t) } }
  // exact address (building / road / area / city / PIN) from OpenStreetMap
  const n = await get(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&lat=${pos.lat}&lon=${pos.lng}`)
  const a = n?.address
  if (a) {
    const first = [a.house_number, a.building || a.amenity || a.shop || a.office, a.road].filter(Boolean).join(' ')
    const parts = [first, a.neighbourhood || a.quarter, a.suburb, a.city || a.town || a.village || a.county, a.postcode].filter(Boolean)
    const out = [...new Set(parts)].join(', ')
    if (out) return out
  }
  const j = await get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${pos.lat}&longitude=${pos.lng}&localityLanguage=en`)
  if (!j) return ''
  return [...new Set([j.locality, j.city, j.postcode].filter(Boolean))].join(', ')
}
function wrapLines(g, L, W) { const fs = Math.max(12, Math.round(W / 30)); g.font = `600 ${fs}px system-ui, sans-serif`; const max = W - Math.round(fs * 1.4); const out = []; L.forEach((t) => { let cur = ''; String(t).split(' ').forEach((w) => { const nx = cur ? cur + ' ' + w : w; if (g.measureText(nx).width > max && cur) { out.push(cur); cur = '   ' + w } else cur = nx }); out.push(cur) }); return out }
const stampLines = (pos, who) => {
  const d = new Date(Date.now() + 330 * 60000) // IST
  const day = d.toLocaleDateString('en-IN', { weekday: 'long', timeZone: 'UTC' })
  const date = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
  const time = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'UTC' }).toUpperCase()
  const loc = pos && Number.isFinite(pos.lat) ? `📍 ${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}${pos.accuracy ? ` (±${Math.round(pos.accuracy)} m)` : ''}` : '📍 location not available'
  return [`${who ? who + ' · ' : ''}${day}`, `${date} · ${time}`, ...(pos && pos.place ? [`📍 ${pos.place}`] : []), loc]
}
// size the picture box to the camera's own shape (whole picture visible, nothing cropped)
function fitBox(ov, w, h) { const v = ov.querySelector('.view'), f = ov.querySelector('.frame'); if (!v || !f || !w) return; const W = v.clientWidth - 24, H = v.clientHeight; const k = Math.min(W / w, H / h); f.style.width = Math.round(w * k) + 'px'; f.style.height = Math.round(h * k) + 'px' }
/** opts: { pos: {lat,lng,accuracy}, who: 'Name', maxW: 480 } */
export async function stampedSelfie(opts = {}) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('no camera api')
  if (!cssOn) { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); cssOn = true }
  if (opts.pos && Number.isFinite(opts.pos.lat) && !opts.pos.place) { opts.pos = { ...opts.pos }; opts.pos.place = await placeName(opts.pos) }
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'user' }, width: { ideal: 960 }, height: { ideal: 1280 } }, audio: false })
  return new Promise((resolve, reject) => {
    const ov = document.createElement('div'); ov.className = 'sfc'
    document.body.appendChild(ov)
    const stop = () => stream.getTracks().forEach((t) => t.stop())
    const info = () => `<div class="info">${stampLines(opts.pos, opts.who).map((l) => `<div>${l}</div>`).join('')}</div>`
    const live = () => {
      ov.innerHTML = `<div class="top">📸 Take your attendance selfie</div><div class="view"><div class="frame"><video playsinline autoplay muted></video><div class="ring"></div></div></div>
        ${info()}<div class="bar"><button class="x">Cancel</button><button class="shot" aria-label="Take selfie"></button><span style="flex:1;max-width:110px"></span></div>`
      const video = ov.querySelector('video'); video.srcObject = stream
      const fit = () => { if (video.videoWidth) fitBox(ov, video.videoWidth, video.videoHeight) }
      video.onloadedmetadata = fit; fit()
      ov.querySelector('.x').onclick = () => { stop(); ov.remove(); reject(Object.assign(new Error('Selfie was not taken'), { cancelled: true })) }
      ov.querySelector('.shot').onclick = () => {
        const w = video.videoWidth, h = video.videoHeight; if (!w) return
        const s = Math.min(1, (opts.maxW || 640) / w)
        const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s)
        const g = c.getContext('2d')
        g.save(); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(video, 0, 0, c.width, c.height); g.restore()
        // stamp printed onto the photo: name, day, date, time, address, GPS
        const L = wrapLines(g, stampLines(opts.pos, opts.who), c.width), fs = Math.max(12, Math.round(c.width / 30)), pad = Math.round(fs * 0.7), lh = Math.round(fs * 1.4)
        const bh = pad * 2 + lh * L.length
        g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, c.height - bh, c.width, bh)
        g.fillStyle = '#fff'; g.font = `600 ${fs}px system-ui, sans-serif`; g.textBaseline = 'top'
        L.forEach((t, i) => g.fillText(t, pad, c.height - bh + pad + i * lh, c.width - pad * 2))
        review(c.toDataURL('image/jpeg', 0.66), c.width, c.height)
      }
    }
    const review = (url, rw, rh) => {
      ov.innerHTML = `<div class="top">Check your photo</div><div class="view"><div class="frame"><img alt="Your selfie" src="${url}"></div></div>
        ${info()}<div class="bar"><button class="re">↺ Retake</button><button class="ok">✓ Upload</button></div>`
      fitBox(ov, rw, rh)
      ov.querySelector('.re').onclick = live
      ov.querySelector('.ok').onclick = () => { stop(); ov.remove(); resolve(url.split(',')[1]) }
    }
    live()
  })
}
/** GPS position (browser) */
export const browserPosition = () => new Promise((res, rej) => {
  if (!navigator.geolocation) return rej(new Error('GPS not available'))
  navigator.geolocation.getCurrentPosition((p) => res({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }), () => rej(new Error('Location is required — turn on GPS and allow it')), { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 })
})
