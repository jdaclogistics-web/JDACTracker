// Task reminders on the phone — work even when the app is closed (Android alarms via @capacitor/local-notifications).
// Every time the app gets the person's tasks (open app, pull, every 10 min while running, during duty tracking)
// it re-plans the alarms:
//   • 6:00 pm the day before the due date  → "Due tomorrow"
//   • 9:30 am on the due date              → "Due today"
//   • 10:00 am each day while late (3 days) → "Late by N days"
//   • right away for a task that is new to this person → "New task"
// Tapping a reminder opens the Tasks tab.
import { permLock } from './native.js'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { store } from './native.js'

const LN = registerPlugin('LocalNotifications')
const native = () => Capacitor.isNativePlatform()
const MAX = 60
let asked = false, lastSig = ''

const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) % 1_000_000 }
const at = (day, hh, mm) => { const d = new Date(`${day}T00:00:00+05:30`); d.setTime(d.getTime() + (hh * 60 + mm) * 60_000); return d }
const addDays = (day, n) => { const d = new Date(`${day}T12:00:00+05:30`); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
const today = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10)

async function canNotify() {
  try {
    let p = await LN.checkPermissions()
    if (p.display !== 'granted' && !asked) { asked = true; p = await permLock(() => LN.requestPermissions()) }
    return p.display === 'granted'
  } catch { return false }
}

let channelMade = false
async function channel() {
  if (channelMade) return
  channelMade = true
  try { await LN.createChannel({ id: 'tasks', name: 'Task reminders', description: 'Due tomorrow, due today and late tasks', importance: 4, visibility: 1, vibration: true }) } catch { /* old Android */ }
}

/** tasks: [{id,title,due,status}] — open tasks of the logged-in person */
export async function syncReminders(tasks) {
  if (!native() || !Array.isArray(tasks)) return
  const open = tasks.filter((t) => t && t.id && !/done|closed|complete/i.test(t.status || ''))
  const sig = JSON.stringify(open.map((t) => [t.id, t.due, t.title])) + today()
  // new-task alert (only after the first sync on this phone, so old tasks don't flood)
  const seenRaw = await store.get('jdac_task_seen')
  const seen = new Set(seenRaw ? JSON.parse(seenRaw) : [])
  const fresh = seenRaw ? open.filter((t) => !seen.has(String(t.id))) : []
  await store.set('jdac_task_seen', JSON.stringify(open.map((t) => String(t.id)).slice(-300)))
  if (sig === lastSig && !fresh.length) return
  lastSig = sig
  if (!(await canNotify())) return
  await channel()

  const now = Date.now(), d0 = today(), list = []
  const push = (id, title, body, when, extra = {}) => { if (when.getTime() > now + 30_000) list.push({ id, title, body, schedule: { at: when, allowWhileIdle: true }, channelId: 'tasks', extra: { tab: 'tasks', ...extra } }) }
  for (const t of open) {
    if (!t.due) continue
    const base = hash(t.id) * 10
    push(base + 1, 'Due tomorrow', t.title, at(addDays(t.due, -1), 18, 0), { task: t.id })
    push(base + 2, 'Due today', t.title, at(t.due, 9, 30), { task: t.id })
    for (let i = 1; i <= 3; i++) {
      const day = addDays(t.due, i)
      if (day < d0) continue
      push(base + 2 + i, `Late by ${i} day${i > 1 ? 's' : ''}`, t.title, at(day, 10, 0), { task: t.id })
    }
    // already late more than 3 days → one reminder tomorrow 10 am
    if (addDays(t.due, 3) < d0) push(base + 6, 'Task still pending', `${t.title} · was due ${t.due.split('-').reverse().slice(0, 2).join('/')}`, at(addDays(d0, 1), 10, 0), { task: t.id })
  }
  list.sort((a, b) => a.schedule.at - b.schedule.at)
  const plan = list.slice(0, MAX)
  try {
    const pend = await LN.getPending()
    const old = (pend.notifications || []).filter((n) => (n.extra && n.extra.tab === 'tasks') || n.channelId === 'tasks')
    if (old.length) await LN.cancel({ notifications: old.map((n) => ({ id: n.id })) })
  } catch { /* */ }
  const nowList = fresh.slice(0, 5).map((t, i) => ({ id: 900_000_000 + hash(t.id) + i, title: 'New task for you', body: t.title + (t.due ? ' · due ' + t.due.split('-').reverse().slice(0, 2).join('/') : ''), schedule: { at: new Date(now + 1500), allowWhileIdle: true }, channelId: 'tasks', extra: { tab: 'tasks', task: t.id, fresh: 1 } }))
  try { await LN.schedule({ notifications: [...plan, ...nowList] }) } catch (e) { console.warn('reminders', e) }
}

/** Tap on a reminder → open the Tasks tab */
export function onReminderTap(fn) {
  if (!native()) return
  try { LN.addListener('localNotificationActionPerformed', (a) => { const x = a && a.notification && a.notification.extra; if (x && x.tab) fn(x.tab, x.task) }) } catch { /* */ }
}
