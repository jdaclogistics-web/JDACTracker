// 29 Dec (Darshan): Business knowledge — every CRM (business) keeps its own files: terms & conditions, agreements,
// rate cards, policies, FAQs, brochures, images. Keep uploading and replacing them. The AI reads them before it answers
// (lead AI chat, AI agents, receptionist), and can send a file to the customer when a file is marked "can send".
//   GET    /api/kb?co=            list (admin/top: all; staff: read-only)
//   POST   /api/kb?co=&name=&cat=&replace=   upload bytes (new file, or a new version of an old one)
//   PATCH  /api/kb/:id            { cat, note, ai, send, text }   (text = correct what the AI read)
//   POST   /api/kb/:id/delete     archive (old versions stay in history)
//   GET    /api/kb/:id/file       open (logged in)
//   GET    /api/kb/:id/text       what the AI read
//   GET    /kb/:tok               public link for a "can send" file (sent to customers on WhatsApp / email)
import { saveFile, readFile } from './photos.js'

const SQL = 'CREATE TABLE IF NOT EXISTS kb_files (id TEXT PRIMARY KEY, co TEXT, name TEXT, mime TEXT, size INTEGER, key TEXT, store TEXT, cat TEXT, note TEXT, text TEXT, ai INTEGER DEFAULT 1, send INTEGER DEFAULT 0, ver INTEGER DEFAULT 1, root TEXT, tok TEXT, active INTEGER DEFAULT 1, at TEXT, by_name TEXT)'
const CH_SQL = 'CREATE TABLE IF NOT EXISTS kb_chunks (fid TEXT NOT NULL, n INTEGER NOT NULL, data BLOB, PRIMARY KEY (fid, n))'
export const KB_CATS = ['Terms & conditions', 'Agreements', 'Rate cards', 'Policies', 'FAQs', 'Scripts', 'Brochures & images', 'Company details', 'Other']
const clip = (s, n) => String(s ?? '').slice(0, n)
const TOP = /^\W*(darshan|nameera|namira)/i
const canEdit = (me) => ['boss', 'hr', 'developer'].includes(me.role) || TOP.test(String(me.name || ''))
let ready = false
async function ensure(env) { if (ready) return; await env.DB.prepare(SQL).run(); await env.DB.prepare(CH_SQL).run(); ready = true }
const coOf = (v) => clip(String(v || 'log').replace(/[^\w-]/g, ''), 30) || 'log'

async function extract(env, name, mime, bytes) {
  if (/^text\/|json|csv|xml|markdown/.test(mime) || /\.(txt|csv|md|json)$/i.test(name)) return clip(new TextDecoder().decode(bytes), 80000)
  try {
    if (env.AI && env.AI.toMarkdown) {
      const r = await env.AI.toMarkdown([{ name, blob: new Blob([bytes], { type: mime || 'application/octet-stream' }) }])
      const t = (Array.isArray(r) ? r[0] : r)?.data || ''
      if (t.trim()) return clip(t, 80000)
    }
  } catch { /* */ }
  return ''
}
async function bytesOf(env, f) {
  if (f.store === 'db') {
    const parts = (await env.DB.prepare('SELECT data FROM kb_chunks WHERE fid = ? ORDER BY n').bind(f.id).all()).results.map((r) => new Uint8Array(r.data))
    if (!parts.length) return null
    const out = new Uint8Array(parts.reduce((a, b) => a + b.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length }
    return out
  }
  const o = await readFile(env, f.key); return o ? new Uint8Array(o.body) : null
}
const pub = (f) => ({ id: f.id, co: f.co, name: f.name, mime: f.mime, size: f.size, cat: f.cat, note: f.note, ai: !!f.ai, send: !!f.send, ver: f.ver, root: f.root, at: f.at, by: f.by_name, chars: (f.text || '').length, read: !!(f.text || '').trim(), tok: f.send ? f.tok : null })

/** What the AI knows for one business: the text of every active file it may read, and the files it may send. */
export async function kbContext(env, co, max = 30000) {
  try {
    await ensure(env)
    const { results } = await env.DB.prepare('SELECT id, name, cat, note, text, ai, send, tok FROM kb_files WHERE co = ? AND active = 1 ORDER BY at DESC').bind(coOf(co)).all()
    let text = '', left = max
    for (const f of results) {
      if (!f.ai || !(f.text || '').trim() || left <= 0) continue
      const t = `--- ${f.cat || 'File'}: ${f.name}${f.note ? ' (' + clip(f.note, 120) + ')' : ''} ---\n${clip(f.text, Math.min(left, 15000))}\n\n`
      text += t; left -= t.length
    }
    const send = results.filter((f) => f.send).map((f) => ({ name: f.name, cat: f.cat || '', tok: f.tok }))
    return { text: text.trim(), send, files: results.length }
  } catch { return { text: '', send: [], files: 0 } }
}

export function registerKb(on, X) {
  const { json, bad, HttpError, authUser, nowIso, body } = X
  on('GET', '/api/kb', async (env, req, url) => {
    const me = await authUser(env, req); await ensure(env)
    const co = url.searchParams.get('co'), all = url.searchParams.get('history') === '1'
    const q = co ? 'SELECT * FROM kb_files WHERE co = ?' + (all ? '' : ' AND active = 1') + ' ORDER BY at DESC' : 'SELECT * FROM kb_files' + (all ? '' : ' WHERE active = 1') + ' ORDER BY at DESC'
    const { results } = co ? await env.DB.prepare(q).bind(coOf(co)).all() : await env.DB.prepare(q).all()
    return json({ files: results.map(pub), cats: KB_CATS, canEdit: canEdit(me) })
  })
  on('POST', '/api/kb', async (env, req, url) => {
    const me = await authUser(env, req); if (!canEdit(me)) throw new HttpError(403, 'Only Darshan sir / admin can add business files'); await ensure(env)
    const co = coOf(url.searchParams.get('co')), name = String(url.searchParams.get('name') || 'file').replace(/[^\w .()\-&]/g, '_').slice(0, 140)
    const cat = KB_CATS.includes(url.searchParams.get('cat')) ? url.searchParams.get('cat') : 'Other'
    const mime = (req.headers.get('content-type') || 'application/octet-stream').slice(0, 100)
    const bytes = new Uint8Array(await req.arrayBuffer())
    if (!bytes.length) throw bad('Empty file')
    if (bytes.length > 20 * 1024 * 1024) throw bad('File too large (max 20 MB)')
    const id = 'kb' + Date.now() + Math.floor(Math.random() * 1000), key = `kb/${co}/${id}-${name.replace(/\s+/g, '_')}`
    let store = 'sb'
    try { await saveFile(env, key, bytes, mime) } catch {
      store = 'db'; const CH = 1_500_000
      for (let n = 0, o = 0; o < bytes.length; n++, o += CH) await env.DB.prepare('INSERT OR REPLACE INTO kb_chunks (fid, n, data) VALUES (?, ?, ?)').bind(id, n, bytes.slice(o, o + CH)).run()
    }
    const text = await extract(env, name, mime, bytes)
    let ver = 1, root = id, ai = 1, send = /image|brochure|rate/i.test(mime + cat) ? 1 : 0, note = clip(url.searchParams.get('note'), 300)
    const rep = url.searchParams.get('replace')
    if (rep) {
      const old = await env.DB.prepare('SELECT * FROM kb_files WHERE id = ?').bind(rep).first()
      if (old) { ver = (old.ver || 1) + 1; root = old.root || old.id; ai = old.ai; send = old.send; note = note || old.note; await env.DB.prepare('UPDATE kb_files SET active = 0 WHERE id = ?').bind(old.id).run() }
    }
    const tok = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('')
    await env.DB.prepare('INSERT INTO kb_files (id, co, name, mime, size, key, store, cat, note, text, ai, send, ver, root, tok, active, at, by_name) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?,?)')
      .bind(id, co, name, mime, bytes.length, key, store, cat, note, text, ai, send, ver, root, tok, nowIso(), me.name || '').run()
    const f = await env.DB.prepare('SELECT * FROM kb_files WHERE id = ?').bind(id).first()
    return json({ ok: true, file: pub(f) })
  })
  on('PATCH', '/api/kb/:id', async (env, req, url, p) => {
    const me = await authUser(env, req); if (!canEdit(me)) throw new HttpError(403, 'Only Darshan sir / admin can change business files'); await ensure(env)
    const f = await env.DB.prepare('SELECT * FROM kb_files WHERE id = ?').bind(p.id).first(); if (!f) throw new HttpError(404, 'File not found')
    const b = await body(req)
    const cat = KB_CATS.includes(b.cat) ? b.cat : f.cat, note = b.note != null ? clip(b.note, 300) : f.note
    const ai = b.ai != null ? (b.ai ? 1 : 0) : f.ai, send = b.send != null ? (b.send ? 1 : 0) : f.send, text = b.text != null ? clip(b.text, 80000) : f.text
    await env.DB.prepare('UPDATE kb_files SET cat = ?, note = ?, ai = ?, send = ?, text = ? WHERE id = ?').bind(cat, note, ai, send, text, f.id).run()
    return json({ ok: true, file: pub({ ...f, cat, note, ai, send, text }) })
  })
  on('POST', '/api/kb/:id/delete', async (env, req, url, p) => {
    const me = await authUser(env, req); if (!canEdit(me)) throw new HttpError(403, 'Only Darshan sir / admin can remove business files'); await ensure(env)
    await env.DB.prepare('UPDATE kb_files SET active = 0 WHERE id = ?').bind(p.id).run()
    return json({ ok: true })
  })
  on('GET', '/api/kb/:id/text', async (env, req, url, p) => {
    await authUser(env, req); await ensure(env)
    const f = await env.DB.prepare('SELECT id, name, text FROM kb_files WHERE id = ?').bind(p.id).first(); if (!f) throw new HttpError(404, 'File not found')
    return json({ id: f.id, name: f.name, text: f.text || '' })
  })
  const serve = async (env, f, inline) => {
    const b = await bytesOf(env, f); if (!b) throw new HttpError(404, 'File not found in storage')
    return new Response(b, { headers: { 'Content-Type': f.mime || 'application/octet-stream', 'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${String(f.name).replace(/"/g, '')}"`, 'Cache-Control': 'private, max-age=600' } })
  }
  on('GET', '/api/kb/:id/file', async (env, req, url, p) => {
    await authUser(env, req); await ensure(env)
    const f = await env.DB.prepare('SELECT * FROM kb_files WHERE id = ?').bind(p.id).first(); if (!f) throw new HttpError(404, 'File not found')
    return serve(env, f, true)
  })
  // public link for a file marked "can send to customers" — goes into WhatsApp / email
  on('GET', '/kb/:tok', async (env, req, url, p) => {
    await ensure(env)
    const f = await env.DB.prepare('SELECT * FROM kb_files WHERE tok = ? AND send = 1 AND active = 1').bind(clip(p.tok, 40)).first()
    if (!f) throw new HttpError(404, 'This file is no longer shared')
    return serve(env, f, true)
  })
}

/** The text block an AI prompt gets: the business documents and the files it may send. */
export function kbPrompt(k) {
  if (!k || (!k.text && !(k.send || []).length)) return ''
  let out = ''
  if (k.text) out += `\nBusiness documents of this company (terms, agreements, policies, rates, FAQs). Read them before you answer; quote them correctly; never contradict them:\n${k.text}\n`
  if ((k.send || []).length) out += `\nFiles you may send to the customer when it helps: ${k.send.map((f) => `"${f.name}"${f.cat ? ' (' + f.cat + ')' : ''}`).join(', ')}.\nTo send one, write on its own line [[FILE: exact file name]].\n`
  return out
}
