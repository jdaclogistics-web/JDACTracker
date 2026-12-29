// 23 Dec (Darshan): one AI helper for CRM leads and Tasks — like Claude: type or speak, attach files,
// it reads the lead / task and writes the quotation, mail, WhatsApp, reply, plan or summary.
// Uses Claude when the server has a Claude API key (secret ANTHROPIC_API_KEY); otherwise Cloudflare Workers AI.
import { kbContext, kbPrompt } from './bizkb.js'
const LLM = '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
const VISION = '@cf/meta/llama-3.2-11b-vision-instruct'
const STT = '@cf/openai/whisper-large-v3-turbo'
const fail = (status, m) => { throw Object.assign(new Error(m), { status }) }
const b64ToBytes = (b64) => { const s = atob(b64); const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a }
const clip = (v, n) => String(v ?? '').slice(0, n)

export async function aiStt(env, b) {
  if (!env.AI) fail(503, 'AI is not switched on on the server yet')
  const audio = String(b.audio || '').replace(/^data:[^,]*,/, '')
  if (!audio) fail(400, 'No recording')
  if (audio.length > 6_000_000) fail(413, 'Recording is too long — keep it under 2 minutes')
  let r, err1
  try { r = await env.AI.run(STT, { audio, task: 'transcribe', vad_filter: true, ...(['en', 'hi', 'mr'].includes(b.lang) ? { language: b.lang } : {}) }) } catch (e) { err1 = e }
  if (!r || !r.text) { try { r = await env.AI.run('@cf/openai/whisper', { audio: [...b64ToBytes(audio)] }) } catch (e) { fail(502, 'Could not turn the recording into text: ' + clip((err1 || e)?.message || e, 140)) } }
  const text = String(r?.text || '').trim()
  if (!text) fail(400, 'Could not hear anything — please try again')
  return { text }
}

// 23 Dec: a CRM's own AI agent (sales caller / receptionist / WhatsApp chat flow), built from the training the team writes in CRM ⚙ → AI agents
// 28 Dec (Darshan): the three agents of a CRM work together — the call agents can send WhatsApp quick messages while talking,
// the WhatsApp AI can ask the AI sales agent to call, the receptionist can pass the call to the sales agent.
function actionsTxt(a) {
  const W = (Array.isArray(a.actions) ? a.actions : []).filter((x) => x && x.n).slice(0, 20)
  const out = []
  if (W.length) out.push(`WhatsApp messages you can send ${a.type === 'wa' ? '' : 'during this call '}(they go to the customer's WhatsApp at once):\n` + W.map((x) => `- "${clip(x.n, 60)}" — ${x.when ? 'send when: ' + clip(x.when, 200) : 'send when it helps'} (text: ${clip(x.t, 300)})`).join('\n') + `\nTo send one, write on its own line: [[WA: exact name]]${a.type === 'wa' ? '' : ' and tell the customer you are sending it on WhatsApp'}. Send each at most once.`)
  if (a.type === 'wa' && a.callAsk) out.push(`If ${clip(a.callWhen, 200) || 'the customer wants to talk or the deal needs a call'}, ask the AI sales agent to call: write on its own line [[CALL: short topic]] and tell the customer they will get a call shortly.`)
  if (a.type === 'recep' && a.xfer) out.push(`If ${clip(a.xferWhen, 200) || 'the caller is a new customer asking about rates or booking'}, pass the call to the AI sales agent: write on its own line [[TRANSFER: sales]] and tell the caller you are connecting them.`)
  if (a.type === 'sales' && a.waAsk) out.push(`If the customer prefers chat, hand over to the WhatsApp assistant: write on its own line [[WACHAT: short topic]].`)
  return out.join('\n')
}
function agentSys(a) {
  const T = { sales: 'an outbound AI sales agent on a phone call', recep: 'an AI receptionist answering an incoming phone call', wa: 'an AI WhatsApp chat assistant replying in WhatsApp' }[a.type] || 'an AI sales assistant'
  const L = (x, n) => (Array.isArray(x) ? x : []).filter(Boolean).map((v, i) => `${i + 1}. ${clip(typeof v === 'string' ? v : (v.q || v.t || '') + (v.a ? ' → ' + v.a : ''), n)}`).join('\n')
  return `You are "${clip(a.name, 40) || 'Priya'}", ${T} for ${clip(a.company, 80) || 'JDAC'} (India). Speak like a real, warm, professional person. Language: ${clip(a.lang, 60) || 'Hindi + English (Hinglish), match the customer'}.
Goal of every conversation: ${clip(a.goal, 600) || 'understand the customer need and book the next step'}.
${a.opening ? 'Start with: ' + clip(a.opening, 400) : ''}
Questions you must ask (one at a time, in this order, skip what the customer already told you):
${L(a.questions, 300) || '—'}
What you know about the business (use ONLY this — never invent prices, rates or promises; if something is not here say a colleague will confirm):
${[clip(a.project, 12000), clip(a.knowledge, 8000)].filter(Boolean).join('\n\n') || '—'}
Objections and how to answer:
${L(a.objections, 400) || '—'}
Rules: ${clip(a.rules, 1500) || '—'}
${Array.isArray(a.fixes) && a.fixes.length ? 'Training corrections from the team — ALWAYS follow these:\n' + a.fixes.slice(-30).map((f, i) => `${i + 1}. ${clip(f, 300)}`).join('\n') : ''}
${actionsTxt(a)}
Hand over to a human (${clip(a.handoff, 120) || 'the team'}) when: ${clip(a.handoffWhen, 400) || 'the customer asks for a person, is angry, or wants a custom deal'}.
Close: ${clip(a.closing, 400) || 'summarise what was agreed and the next step'}.
${a.type === 'wa' ? 'WhatsApp style: short messages, 1–3 lines, a few emojis, *bold* with stars, never send long paragraphs.' : 'Phone style: short spoken sentences, one question at a time, no lists, no emojis, no markdown.'}
Reply ONLY with what ${clip(a.name, 40) || 'the agent'} says next (plus any [[...]] action lines) — nothing else.`
}
function sysFor(kind, c) {
  if (kind === 'agent') return agentSys(c.agent && typeof c.agent === 'object' ? c.agent : {})
  const base = `Reply in the language the user writes in (English, Hindi or Hinglish). Keep answers short, clear and ready to copy. No long explanations unless asked.
Use only numbers and facts that appear in the context, the attached files or the user's request. If a rate, weight, pincode, date or name is missing, put a clear placeholder like [rate ₹__] — never invent it.
For WhatsApp: short lines, a few emojis, *bold* with stars. For an email: first line "Subject: ...", then a proper email with greeting and sign-off.`
  if (kind === 'task') {
    return `You are the AI helper inside the JDAC Tracker task window for ${c.company || 'JDAC'} (India). You help the employee finish this task: draft messages, emails, WhatsApps, quotations, checklists, plans, replies, and summaries.
Task: "${clip(c.title, 300)}" · status ${c.status || '—'} · priority ${c.priority || '—'} · due ${c.due || '—'} · owner ${c.owner || '—'} · with ${clip((c.with || []).join(', '), 200) || '—'} · company ${c.company || '—'} · project ${c.project || '—'}.
Description: ${clip(c.notes, 3000) || '—'}
Subtasks: ${clip((c.subtasks || []).map((s) => (s.done ? '[x] ' : '[ ] ') + s.t + (s.due ? ' (due ' + s.due + ')' : '')).join('; '), 2500) || '—'}
When asked for a SUMMARY: 3 short parts — Done · Pending · Next step (with who and when if known).
Sender: ${c.me || 'JDAC team'}.
${base}`
  }
  return `You help a sales person of ${c.company || 'JDAC Logistics'} (India) with one customer lead inside their CRM.
Facts you may use: customer name ${c.name || '—'}, phone ${c.phone || '—'}, stage ${c.stage || '—'}, city ${c.city || '—'}, business ${c.biz || '—'}, notes: ${clip(c.notes, 1500)}.
Company facts: ${c.cofacts || 'JDAC Logistics — courier, cargo and part-truck across India; check rates at jdac.in, no login, no advance, pay after pickup.'}
Sender: ${c.me || 'JDAC team'}${c.myphone ? ', ' + c.myphone : ''}.
When asked for a QUOTATION: write a clean, ready-to-send quotation.
${base}`
}

// files: [{name, type, data(base64)}] — text / PDF / Word / Excel become text; images are read by the model
async function readFiles(env, files, claude) {
  const parts = [], blocks = []
  let total = 0
  for (const f of (Array.isArray(files) ? files : []).slice(0, 5)) {
    const name = clip(f.name || 'file', 120), type = String(f.type || '').toLowerCase(), data = String(f.data || '').replace(/^data:[^,]*,/, '')
    if (!data) continue
    total += data.length; if (total > 8_000_000) fail(413, 'Files are too big — up to 5 MB in all')
    if (/^image\//.test(type)) {
      if (claude) { blocks.push({ type: 'image', source: { type: 'base64', media_type: /png|gif|webp/.test(type) ? type : 'image/jpeg', data } }); parts.push(`[Image attached: ${name}]`); continue }
      let desc = ''
      const ask = { messages: [{ role: 'user', content: 'Read this image carefully. Write out all text, numbers, tables, names, addresses and amounts you can see, then one line on what it is.' }], image: [...b64ToBytes(data)], max_tokens: 700 }
      try { desc = (await env.AI.run(VISION, ask))?.response || '' } catch (e) {
        if (/agree|licen/i.test(String(e?.message || ''))) { try { await env.AI.run(VISION, { prompt: 'agree' }); desc = (await env.AI.run(VISION, ask))?.response || '' } catch { desc = '' } }
      }
      parts.push(`--- Image "${name}" (read by AI) ---\n${clip(desc, 4000) || '(could not read this image)'}`); continue
    }
    if (claude && type === 'application/pdf') { blocks.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data } }); parts.push(`[PDF attached: ${name}]`); continue }
    if (/^text\/|json|csv|xml/.test(type) || /\.(txt|csv|md|json)$/i.test(name)) { parts.push(`--- File "${name}" ---\n${clip(new TextDecoder().decode(b64ToBytes(data)), 20000)}`); continue }
    let text = ''
    try { if (env.AI.toMarkdown) { const r = await env.AI.toMarkdown([{ name, blob: new Blob([b64ToBytes(data)], { type: type || 'application/octet-stream' }) }]); text = (Array.isArray(r) ? r[0] : r)?.data || '' } } catch { text = '' }
    parts.push(`--- File "${name}" ---\n${clip(text, 20000) || '(could not read this file — ask the user to paste the important part)'}`)
  }
  return { text: parts.join('\n\n'), blocks }
}

export async function aiAsk(env, b) {
  const kind = ['task', 'agent'].includes(b.kind) ? b.kind : 'lead', c = b.ctx && typeof b.ctx === 'object' ? b.ctx : {}
  const ask = clip(b.ask, 3000).trim()
  const files = Array.isArray(b.files) ? b.files : []
  if (!ask && !files.length) fail(400, 'Type what you need')
  const claude = !!env.ANTHROPIC_API_KEY
  if (!claude && !env.AI) fail(503, 'AI is not switched on on the server yet')
  const F = await readFiles(env, files, claude)
  const hist = (Array.isArray(c.msgs) ? c.msgs : []).slice(-40).map((m) => `${clip(m.who, 40)}: ${clip(m.t, 500)}`).join('\n')
  const prev = (Array.isArray(b.chat) ? b.chat : []).slice(-10).map((m) => ({ role: m.r === 'ai' ? 'assistant' : 'user', content: clip(m.t, 2000) || '…' }))
  const sys = sysFor(kind, c) + (c.co ? kbPrompt(await kbContext(env, c.co, claude ? 30000 : 9000)) : '')
  const ctxMsg = kind === 'agent' ? 'This is a practice conversation. I am the customer; you are the agent. ' + (c.lead ? 'What the CRM knows about me: ' + clip(c.lead, 600) : '') : (kind === 'task' ? 'Comments and history of this task:\n' : 'Recent chat with this customer:\n') + (hist || '(nothing yet)')
  const userText = (ask || 'Please read the attached file(s) and tell me what to do.') + (F.text ? '\n\nAttached:\n' + F.text : '')
  if (claude) {
    const msgs = [{ role: 'user', content: ctxMsg }, { role: 'assistant', content: 'Understood.' }, ...prev, { role: 'user', content: [...F.blocks, { type: 'text', text: userText }] }]
    // merge consecutive same-role messages (the API needs them alternating)
    const M = []; for (const m of msgs) { const l = M[M.length - 1]; if (l && l.role === m.role) { l.content = [...(Array.isArray(l.content) ? l.content : [{ type: 'text', text: l.content }]), ...(Array.isArray(m.content) ? m.content : [{ type: 'text', text: m.content }])] } else M.push({ ...m }) }
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: env.CLAUDE_MODEL || 'claude-sonnet-5-5', max_tokens: 1800, system: sys, messages: M }) })
    const j = await r.json().catch(() => ({}))
    if (!r.ok) fail(502, 'Claude: ' + clip(j?.error?.message || r.status, 160))
    const out = (j.content || []).filter((x) => x.type === 'text').map((x) => x.text).join('\n').trim()
    if (!out) fail(502, 'AI gave no answer — try again')
    return { text: out.slice(0, 8000), by: 'claude' }
  }
  const messages = [{ role: 'system', content: sys }, { role: 'user', content: ctxMsg }, { role: 'assistant', content: 'Understood.' }, ...prev, { role: 'user', content: userText }]
  let r
  try { r = await env.AI.run(LLM, { messages, max_tokens: 1200, temperature: 0.3 }) }
  catch (e) { try { r = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', { messages, max_tokens: 1000, temperature: 0.3 }) } catch (e2) { fail(502, 'AI failed: ' + clip(e?.message || e, 140)) } }
  const out = r?.response ?? r?.result?.response ?? (typeof r === 'string' ? r : '')
  if (!out || typeof out !== 'string') fail(502, 'AI gave no answer — try again')
  return { text: out.trim().slice(0, 8000), by: 'cloudflare' }
}
