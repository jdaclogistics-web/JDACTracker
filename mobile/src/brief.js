// 26 Dec (Darshan): staff phone app — "Today" card on Home and an end-of-day check before Close day.
// Same data as the panel's Today card: GET /api/tasks/brief, POST /api/tasks/move.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const day = (d, today) => { if (!d) return 'No date'; if (d === today) return 'Today'; const t = new Date(d + 'T12:00:00'); return t.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) }
const CSS = `<style id="mbrief-css">
.mb{background:#fff;border:1px solid #E5E7EB;border-radius:18px;padding:14px;margin:0}.mb h3{margin:0 0 4px;font-size:16px}.mb .sm{font-size:12.5px;color:#64748B;margin:0 0 8px}
.mb .sm b{color:#0F172A}.mb .sm b.l{color:#D92D20}.mbs{font:700 10.5px system-ui;letter-spacing:.05em;text-transform:uppercase;color:#64748B;margin:10px 0 5px}.mbs.l{color:#D92D20}
.mbr{border:1px solid #EEF0F3;border-radius:12px;padding:8px 10px;margin-bottom:6px}.mbr b{display:block;font-size:14px;line-height:1.3;color:#0F172A}.mbr small{display:block;font-size:11.5px;color:#64748B;margin-top:2px}
.mbt{display:block;width:100%;border:0;background:none;padding:0;text-align:left;font:inherit}
.mbr em{font-style:normal;font-weight:700;color:#B42318}.mbb{display:flex;gap:6px;margin-top:7px}.mbb button{flex:1;border:1px solid #D0D5DD;background:#fff;border-radius:9px;padding:8px 4px;font-weight:600;font-size:13px}
.mbb button.ok{background:#1F9D55;border-color:#1F9D55;color:#fff}.mbo{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.55);display:flex;align-items:flex-end}
.mbsh{background:#F8FAFC;width:100%;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:16px 14px calc(16px + env(safe-area-inset-bottom))}.mbsh h2{margin:0 0 4px;font-size:19px}
.mbgo{display:block;width:100%;margin-top:10px;border:0;border-radius:12px;padding:14px;font-weight:700;font-size:15px;background:#1e3a8a;color:#fff}.mbgo.sec{background:#fff;color:#1e3a8a;border:1px solid #CBD5E1}
</style>`
const css = () => { if (!document.getElementById('mbrief-css')) document.head.insertAdjacentHTML('beforeend', CSS) }
function row(x, today, btns) {
  return `<div class="mbr" data-r="${esc(x.rid)}" data-v="${esc(x.v || '')}"><button class="mbt" data-open="${esc(x.cid || x.rid)}"><b>${esc(x.t)}</b><small>${x.late ? `<em>${x.days}d late</em> · ` : ''}${/urgent|high/i.test(x.pri) ? `<em>${esc(x.pri)}</em> · ` : ''}${esc(day(x.due, today))} · from ${esc(x.by)}</small></button>${btns ? `<div class="mbb"><button class="ok" data-mv="done">✓ Done</button>${x.late ? '<button data-mv="today">Today</button>' : ''}<button data-mv="tomorrow">Tomorrow</button></div>` : ''}</div>`
}
function wire(root, post, toast) {
  root.querySelectorAll('[data-mv]').forEach((b) => b.addEventListener('click', async () => {
    const r = b.closest('[data-r]'), to = b.dataset.mv; r.querySelectorAll('button').forEach((x) => (x.disabled = true))
    try { const z = await post('/api/tasks/move', to === 'done' ? { rid: r.dataset.r, done: 1 } : { rid: r.dataset.r, to, v: r.dataset.v }); r.style.opacity = '.35'; toast && toast(z.already ? z.msg || 'Already done' : z.next ? 'Done for today ✓ comes back ' + day(z.next, '') : to === 'done' ? 'Marked done ✓' : 'Moved to ' + to) }
    catch (e) { r.querySelectorAll('button').forEach((x) => (x.disabled = false)); toast && toast(e.message || 'Could not move', 'bad') }
  }))
}

/** Home: compact card — new tasks and who gave them, due today, late. */
export async function homeBrief(v, get, post, toast, openTasks, openTask, quiet) {
  css()
  let box = v.querySelector('#mbrief'); if (!box) { box = document.createElement('section'); box.id = 'mbrief'; box.className = 'mb'; const first = v.querySelector('section'); first ? first.after(box) : v.prepend(box) }
  if (!quiet) box.innerHTML = '<p class="sm">Loading your tasks…</p>'
  let d; try { d = await get('/api/tasks/brief') } catch { if (!quiet) box.remove(); return }
  if (!box.isConnected) return
  const m = d.me, n = m.today.length + m.late.length
  const sum = [m.fresh.length ? `<b>${m.fresh.length}</b> new` : '', `<b>${m.today.length}</b> due today`, m.late.length ? `<b class="l">${m.late.length}</b> late` : '', `<b>${m.open}</b> open`].filter(Boolean).join(' · ')
  box.innerHTML = `<h3>📋 Your tasks today</h3><p class="sm">${sum}</p>
    ${m.fresh.length ? `<div class="mbs">New · given to you</div>${m.fresh.map((x) => row(x, d.today, false)).join('')}` : ''}
    ${m.late.length ? `<div class="mbs l">Late</div>${m.late.map((x) => row(x, d.today, true)).join('')}` : ''}
    ${(() => { const fr = new Set(m.fresh.map((x) => x.rid)), T = m.today.filter((x) => !fr.has(x.rid)); return T.length ? `<div class="mbs">Due today</div>${T.map((x) => row(x, d.today, false)).join('')}` : '' })()}
    ${!n && !m.fresh.length ? '<p class="sm">Nothing due today. 👍</p>' : ''}
    <button class="mbgo sec" id="mbopen">Open all my tasks</button>`
  wire(box, post, toast)
  box.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => openTask && openTask(b.dataset.open)))
  box.querySelector('#mbopen').onclick = () => openTasks && openTasks()
}

/** Before Close day: every pending task, with Done / Today / Tomorrow. Resolves when the person goes on to close the day. */
export async function eodCheck(get, post, toast) {
  css()
  let d; try { d = await get('/api/tasks/brief') } catch { return true }
  const m = d.me, L = [...m.late, ...m.today]
  if (!L.length) return true
  return new Promise((done) => {
    const o = document.createElement('div'); o.className = 'mbo'
    o.innerHTML = `<div class="mbsh"><h2>🌙 Before you close the day</h2><p class="sm" style="font-size:13px;color:#475569">${L.length} task${L.length > 1 ? 's are' : ' is'} still open. Mark done, or move to today / tomorrow so nothing is forgotten.</p>
      ${L.map((x) => row(x, d.today, true)).join('')}<button class="mbgo" id="mbclose">Continue — close my day</button><button class="mbgo sec" id="mblater">Not now</button></div>`
    document.body.appendChild(o); wire(o, post, toast)
    o.querySelector('#mbclose').onclick = () => { o.remove(); done(true) }
    o.querySelector('#mblater').onclick = () => { o.remove(); done(false) }
  })
}
