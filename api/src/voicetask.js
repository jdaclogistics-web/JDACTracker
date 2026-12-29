import { kbContext, kbPrompt } from './bizkb.js'
// Voice → task. Audio (base64) is turned into text with Whisper, then an LLM fills the task fields.
// Uses Cloudflare Workers AI (binding AI). Nothing is stored here; the panel shows the result and the person confirms.
const STT = '@cf/openai/whisper-large-v3-turbo'
const LLM = '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
function b64ToBytes(b64) { const s = atob(b64); const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a }
export async function voiceTask(env, b) {
  if (!env.AI) throw Object.assign(new Error('Voice tasks are not switched on on the server yet'), { status: 503 })
  let text = String(b.text || '').trim()
  if (!text && b.audio) {
    const audio = String(b.audio).replace(/^data:[^,]*,/, '')
    if (audio.length > 6_000_000) throw Object.assign(new Error('Recording is too long — keep it under 2 minutes'), { status: 413 })
    let r, err1
    try { r = await env.AI.run(STT, { audio, task: 'transcribe', vad_filter: true, ...(['en', 'hi', 'mr'].includes(b.lang) ? { language: b.lang } : {}) }) } catch (e) { err1 = e }
    if (!r || !r.text) { try { r = await env.AI.run('@cf/openai/whisper', { audio: [...b64ToBytes(audio)] }) } catch (e) { throw Object.assign(new Error('Speech-to-text failed: ' + String((err1 || e)?.message || e).slice(0, 160)), { status: 502 }) } }
    text = String(r?.text || '').trim()
  }
  if (!text) throw Object.assign(new Error('Could not hear anything — please try again'), { status: 400 })
  const c = b.ctx || {}
  const people = (c.people || []).slice(0, 80).map((p) => `${p.k}: ${p.n}${p.r ? ' (' + p.r + ')' : ''}`).join('\n')
  const projects = (c.projects || []).slice(0, 120).map((p) => `${p.id}: ${p.name}${p.team ? ' — team ' + p.team : ''}${p.co ? ' — company ' + p.co : ''}`).join('\n')
  const cos = (c.companies || []).map((x) => `${x.k}: ${x.n}`).join('\n')
  const stages = (c.stages || []).join(', ')
  const sys = `You turn a manager's spoken instruction (English, Hindi, Marathi or a mix; it may be messy or written in Devanagari) into ONE task for a team task tracker.
Today is ${c.today || ''} (${c.dow || ''}). Sundays are holidays: never pick a Sunday as a due date (move it to Monday).
PEOPLE (key: name):\n${people}\nPROJECTS / TEAMS (id: name):\n${projects}\nCOMPANIES (key: name):\n${cos}\nSTAGES: ${stages}
Reply with ONLY one JSON object (no markdown, no extra text) with these keys:
"title": short clear task title in English (max 70 chars, start with a verb),
"desc": 1-3 sentence description in English with the useful details the speaker said,
"assignees": array of PEOPLE keys the task is for (match names loosely, e.g. "Namira" = Nameera; empty array if nobody named),
"project": a PROJECTS id that best fits the team/project mentioned, or "" if unclear,
"company": a COMPANIES key if mentioned or clear from the project, else "",
"stage": one of STAGES if the speaker said a stage, else "",
"due": due date as YYYY-MM-DD if a date or day was said (e.g. "tomorrow", "by Friday", "15th"), else "",
"priority": "High" if urgent/important/ASAP was said, else "Normal",
"subtasks": array of {"t": short subtask text in English, "who": PEOPLE key or "", "due": YYYY-MM-DD or ""} for each separate step mentioned (empty array if none).
Never invent people, projects or dates that were not said or clearly implied.`
  let r
  try { r = await env.AI.run(LLM, { messages: [{ role: 'system', content: sys }, { role: 'user', content: text }], max_tokens: 900, temperature: 0.1 }) }
  catch (e) { try { r = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', { messages: [{ role: 'system', content: sys }, { role: 'user', content: text }], max_tokens: 900, temperature: 0.1 }) } catch (e2) { throw Object.assign(new Error('Task AI failed: ' + String(e?.message || e).slice(0, 160)), { status: 502 }) } }
  let out = r?.response ?? r?.result?.response ?? r
  if (typeof out === 'string') { const m = out.match(/\{[\s\S]*\}/); try { out = JSON.parse(m ? m[0] : out) } catch { out = null } }
  if (!out || typeof out !== 'object') throw Object.assign(new Error('Could not understand the task — please say it again'), { status: 422 })
  const P = new Set((c.people || []).map((p) => p.k)), J = new Set((c.projects || []).map((p) => String(p.id))), C = new Set((c.companies || []).map((x) => x.k))
  const d = (x) => (/^\d{4}-\d{2}-\d{2}$/.test(String(x || '')) ? x : '')
  const task = {
    title: String(out.title || '').slice(0, 120) || text.slice(0, 70),
    desc: String(out.desc || '').slice(0, 1000),
    assignees: (Array.isArray(out.assignees) ? out.assignees : []).filter((k) => P.has(k)).slice(0, 10),
    project: J.has(String(out.project)) ? String(out.project) : '',
    company: C.has(out.company) ? out.company : '',
    stage: (c.stages || []).includes(out.stage) ? out.stage : '',
    due: d(out.due), priority: out.priority === 'High' ? 'High' : 'Normal',
    subtasks: (Array.isArray(out.subtasks) ? out.subtasks : []).slice(0, 20).map((s) => ({ t: String(s?.t || s || '').slice(0, 200), who: P.has(s?.who) ? s.who : '', due: d(s?.due) })).filter((s) => s.t),
  }
  return { transcript: text, task }
}

// 22 Dec: AI chat inside a CRM lead — drafts quotations (WhatsApp / mail), replies, follow-ups and summaries from the lead's own data.
export async function crmAi(env, b) {
  if (!env.AI) throw Object.assign(new Error('AI is not switched on on the server yet'), { status: 503 })
  const L = b && typeof b.lead === 'object' ? b.lead : {}, ask = String(b.ask || '').slice(0, 1500).trim()
  if (!ask) throw Object.assign(new Error('Type what you need'), { status: 400 })
  // 28 Dec (Darshan): the AI reads EVERY conversation with the customer — WhatsApp, email, AI sales agent / receptionist calls, telecaller calls, notes
  const H = Array.isArray(L.history) ? L.history.slice(-80) : null
  const hist = H && H.length ? H.map((m) => `[${String(m.at || '').slice(0, 16)} · ${String(m.ch || '').slice(0, 30)}] ${String(m.who || '').slice(0, 40)}: ${String(m.t || '').slice(0, 600)}`).join('\n').slice(-14000)
    : (Array.isArray(L.msgs) ? L.msgs : []).slice(-30).map((m) => `${m.who}: ${String(m.t || '').slice(0, 400)}`).join('\n')
  const prev = (Array.isArray(b.chat) ? b.chat : []).slice(-8).map((m) => ({ role: m.r === 'ai' ? 'assistant' : 'user', content: String(m.t || '').slice(0, 1500) }))
  const sys = `You help a sales person of ${L.company || 'JDAC Logistics'} (India) with one customer lead inside their CRM. Reply in the language the user writes in (English, Hindi or Hinglish).
Facts you may use: customer name ${L.name || '—'}, phone ${L.phone || '—'}, stage ${L.stage || '—'}, city ${L.city || '—'}, business ${L.biz || '—'}, notes: ${String(L.notes || '').slice(0, 1500)}.
Company facts: ${L.cofacts || 'JDAC Logistics — courier, cargo and part-truck across India; check rates at jdac.in, no login, no advance, pay after pickup.'}
Sender: ${L.me || 'JDAC team'}${L.myphone ? ', ' + L.myphone : ''}.
When asked for a QUOTATION: write a clean, ready-to-send quotation. For WhatsApp: short lines, a few emojis, bold with *stars*. For MAIL: start with "Subject: ..." on the first line, then a proper email with a greeting, a simple table-like list (Pickup, Drop, Weight / size, Service, Rate, Validity), terms and a signature.
Use only numbers that appear in the chat or the user's request. If a rate, pincode or weight is missing, put a clear placeholder like [rate ₹__] — never invent a price.
You see the customer's full history across every channel (WhatsApp, email, AI sales agent calls, AI receptionist calls, telecaller / CSE calls, notes). Use all of it.
When asked to ANALYSE: reply with short headed lines — What they want · Where we stand · Interest (hot / warm / cold, one reason) · Objections · What each channel shows (only the channels used) · Next best step (what, which channel, when).
Keep answers short and ready to copy. No explanations around the draft unless asked.`
  const kb = L.co ? kbPrompt(await kbContext(env, L.co, 9000)) : ''
  const messages = [{ role: 'system', content: sys + kb }, { role: 'user', content: (H && H.length ? 'Full history with this customer, every channel, oldest first:\n' : 'Recent chat with this customer:\n') + (hist || '(no messages yet)') }, { role: 'assistant', content: 'Understood.' }, ...prev, { role: 'user', content: ask }]
  let r
  try { r = await env.AI.run(LLM, { messages, max_tokens: 900, temperature: 0.3 }) }
  catch (e) { try { r = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', { messages, max_tokens: 900, temperature: 0.3 }) } catch (e2) { throw Object.assign(new Error('AI failed: ' + String(e?.message || e).slice(0, 160)), { status: 502 }) } }
  const out = r?.response ?? r?.result?.response ?? (typeof r === 'string' ? r : '')
  if (!out || typeof out !== 'string') throw Object.assign(new Error('AI gave no answer — try again'), { status: 502 })
  return { text: out.trim().slice(0, 6000) }
}
