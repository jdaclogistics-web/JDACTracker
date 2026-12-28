// 28 Dec (Darshan): 🔔 Notifications screen in the staff phone app — every alert of the last 30 days, read and unread.
// Tap opens it; closing the task comes back to this list. Same data as the panel: GET /api/alerts/history.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const CSS = `<style id="al-css">
#hbell{position:relative}@media(max-width:520px){.wk-bar #hout{display:none}}
.alb{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;border-radius:9px;background:#D92D20;color:#fff;font:800 10.5px/18px system-ui;padding:0 4px;text-align:center}
.alh{display:flex;align-items:center;gap:8px;margin:2px 0 4px}.alh h2{flex:1;margin:0;font-size:20px}.alh button{border:0;background:none;color:#1e3a8a;font:700 13.5px system-ui;padding:10px 4px}.alh .bk{font-size:24px;line-height:1;padding:6px 10px 6px 0}
.ald{font:700 12px system-ui;color:#64748B;margin:14px 0 6px}
.alr{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;border:1px solid #E5E7EB;background:#fff;border-radius:14px;padding:12px;margin-bottom:7px;font:inherit;color:#475569}
.alr span{flex:1;min-width:0}.alr b{display:block;font-size:14.5px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}.alr small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px;color:#64748B;margin-top:2px;white-space:pre-line;overflow-wrap:anywhere}
.alr time{flex:none;font-size:11.5px;color:#64748B;padding-top:2px}.alr.un{background:#EFF4FF;border-color:#C7D7FE}.alr.un b{font-weight:800;color:#0F172A}.alr.un time:after{content:'';display:block;width:9px;height:9px;border-radius:50%;background:#2F6BE0;margin:6px 0 0 auto}
.ale{text-align:center;color:#475569;padding:28px 10px;font-size:14px}.alm{display:block;width:100%;border:1px solid #CBD5E1;background:#fff;color:#1e3a8a;border-radius:12px;padding:13px;font:700 14px system-ui}
</style>`
let n = 0, L = null, more = false, y = 0
const css = () => { if (!document.getElementById('al-css')) document.head.insertAdjacentHTML('beforeend', CSS) }
export const alertBadge = () => { css(); return n ? `<em class="alb" style="font-style:normal">${n >= 20 ? '20+' : n}</em>` : '' }
export function setAlertCount(c) { n = Math.max(0, c | 0); const b = document.getElementById('hbell'); if (!b) return; b.querySelector('.alb')?.remove(); b.insertAdjacentHTML('beforeend', alertBadge()) }
const ist = (t) => new Date(new Date(t).getTime() + 5.5 * 36e5).toISOString().slice(0, 10)
const dayName = (d) => { const t = ist(Date.now()); return d === t ? 'Today' : d === ist(Date.now() - 864e5) ? 'Yesterday' : new Date(d + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) }
export function renderAlerts(v, X) {
  css()
  const draw = (err) => {
    if (!v.isConnected) return
    let day = '', o = ''
    for (const a of L || []) { const d = ist(a.at); if (d !== day) { day = d; o += `<div class="ald">${dayName(d)}</div>` } o += `<button class="alr ${a.unread ? 'un' : ''}" data-id="${a.id}"><span><b>${esc(a.title)}</b>${a.body ? `<small>${esc(a.body)}</small>` : ''}</span><time>${new Date(a.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })}</time></button>` }
    v.innerHTML = `<div class="alh"><button class="bk" aria-label="Back to Home">‹</button><h2>Notifications</h2>${(L || []).some((a) => a.unread) ? '<button class="ra">Mark all read</button>' : ''}</div>${o || `<p class="ale">${err ? esc(err) : L ? 'No notifications in the last 30 days.' : 'Loading your notifications…'}</p>`}${more && L ? '<button class="alm">Show older</button>' : ''}`
    v.querySelector('.bk').onclick = X.home
    const ra = v.querySelector('.ra'); if (ra) ra.onclick = () => { X.post('/api/alerts/seen', { all: 1 }).catch(() => {}); L.forEach((a) => (a.unread = false)); document.querySelectorAll('.alpop').forEach((x) => x.remove()); setAlertCount(0); draw() }
    const m = v.querySelector('.alm'); if (m) m.onclick = () => { m.disabled = true; m.textContent = 'Loading…'; load(true) }
    v.querySelectorAll('.alr').forEach((b) => (b.onclick = () => { const a = L.find((x) => String(x.id) === b.dataset.id); y = window.scrollY; if (a.unread) { a.unread = false; setAlertCount(n - 1); X.post('/api/alerts/seen', { ids: [a.id], how: 'open' }).catch(() => {}) } X.open(a) }))
  }
  const load = async (older) => {
    try { const last = older && L?.length ? L[L.length - 1].id : 0, r = await X.get('/api/alerts/history' + (last ? '?before=' + last : ''))
      if (last) { L = L.concat(r.alerts || []); more = !!r.more } else { const N = r.alerts || [], min = N.length ? N[N.length - 1].id : 0, old = (L || []).filter((a) => a.id < min); L = N.concat(old); if (!old.length) more = !!r.more }
      draw() } catch (e) { draw(e.message || 'Could not load. Check your internet.') }
  }
  draw(); const keep = y; y = 0; if (keep) setTimeout(() => window.scrollTo(0, keep), 30)
  load()
}
export const resetAlerts = () => { L = null; n = 0; more = false; y = 0 }
