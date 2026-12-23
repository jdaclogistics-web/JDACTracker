import { PRICE_LIST_RB } from './pricelist_rb.js'
// 23 Dec (Darshan): Order CRM for GovaaBazaar / Retailer Bazaar.
// Salesmen (Atmaram, Yogesh…) punch orders from the CRM "Orders" view; govaabazaar.in (WooCommerce) orders
// arrive by webhook. Every order gets an invoice number, product lines, GST and a status.
const TABLES = [
  `CREATE TABLE IF NOT EXISTS sales_orders (id INTEGER PRIMARY KEY AUTOINCREMENT, co TEXT NOT NULL DEFAULT 'gb', inv_no TEXT NOT NULL UNIQUE,
    src TEXT NOT NULL DEFAULT 'Retailer Bazaar', ext_id TEXT, cust TEXT NOT NULL, mobile TEXT, shop TEXT, address TEXT, city TEXT, gstin TEXT,
    items TEXT NOT NULL, sub REAL NOT NULL DEFAULT 0, gst REAL NOT NULL DEFAULT 0, total REAL NOT NULL DEFAULT 0, disc REAL NOT NULL DEFAULT 0,
    pay TEXT, paid INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'New', wh TEXT, note TEXT, by_emp INTEGER, by_name TEXT,
    mode TEXT, awb TEXT, carrier TEXT, dlv_name TEXT, dlv_cost REAL NOT NULL DEFAULT 0, paid_at TEXT, done_at TEXT,
    log TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS sales_orders_ext ON sales_orders(src, ext_id) WHERE ext_id IS NOT NULL`,
  `CREATE INDEX IF NOT EXISTS sales_orders_co ON sales_orders(co, created_at)`,
  `CREATE TABLE IF NOT EXISTS sales_settings (k TEXT PRIMARY KEY, v TEXT)`,
]
// GovaaBazaar catalogue as on govaabazaar.in — rates include GST (MRP). Editable in the Orders view.
const SEED = [...['Beer', 'Vodka', 'Wine', 'Cappuccino', 'Cashew', 'Cookie & Cream', 'Cranberry', 'Fruit & Nut', 'Milk', 'Mint', 'Pan White', 'Dark'].map((n, i) => ({ id: 'g' + (i + 1), n: n + ' Choconut', rate: 240, gst: 18 })),
  { id: 'g13', n: 'Pick any 6 · gift box', rate: 999, gst: 18 }]
// each company has its own order journey; s = stages in order, done = counts as completed, x = cancelled / returned
const STAGES = {
  gb: { s: ['Punched', 'Packing', 'Dispatched', 'Delivered', 'Cancelled', 'Returned'], done: ['Delivered'], x: ['Cancelled', 'Returned'] },
  rb: { s: ['Punched', 'Packing', 'Dispatched', 'Delivered', 'Cancelled', 'Returned'], done: ['Delivered'], x: ['Cancelled', 'Returned'] },
  db: { s: ['Punched', 'Packing', 'Dispatched', 'Delivered', 'Cancelled', 'Returned'], done: ['Delivered'], x: ['Cancelled', 'Returned'] },
  log: { s: ['Booked', 'Picked up', 'In transit', 'Out for delivery', 'Delivered', 'Cancelled', 'RTO'], done: ['Delivered'], x: ['Cancelled', 'RTO'] },
  jup: { s: ['Booked', 'Delivered · on rent', 'Picked back', 'Closed', 'Cancelled'], done: ['Picked back', 'Closed'], x: ['Cancelled'] },
  hr: { s: ['Confirmed', 'Candidate joined', 'Invoiced', 'Closed', 'Cancelled'], done: ['Closed'], x: ['Cancelled'] },
  studios: { s: ['Confirmed', 'In progress', 'Delivered', 'Cancelled'], done: ['Delivered'], x: ['Cancelled'] },
}
const COS = Object.keys(STAGES)
// 23 Dec: FMCG = one product list, three websites / customer sets — govaabazaar.in (D2C customers, MRP), retailerbazaar.in (retailers, Pro/Prime/Star DP), distributorbazaar.in (distributors, Distributor DP)
const FMCG = ['gb', 'rb', 'db']
const TIERS = { gb: ['mrp'], rb: ['pro', 'prime', 'star'], db: ['db'] }
const OWNERS = { gb: { own: ['swapnil'], team: [] }, rb: { own: ['atmaram'], team: ['yogesh'] }, db: { own: [], team: [] } }
const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100
const now = () => new Date().toISOString()
const ist = () => new Date(Date.now() + 330 * 60000)

export function registerOrders(on, { authUser, json, body, HttpError, ADMIN_ROLES }) {
  let ready = false
  const setup = async (env) => { if (ready) return; for (const s of TABLES) await env.DB.prepare(s).run(); try { await env.DB.prepare('ALTER TABLE sales_orders ADD COLUMN dlv_more TEXT').run() } catch { /* already there */ } try { await env.DB.prepare('ALTER TABLE sales_orders ADD COLUMN tier TEXT').run() } catch { /* already there */ } try { await env.DB.prepare('ALTER TABLE sales_orders ADD COLUMN asg TEXT').run() } catch { /* already there */ } try { await env.DB.prepare('ALTER TABLE sales_orders ADD COLUMN fin_no TEXT').run() } catch { /* already there */ } try { await env.DB.prepare('ALTER TABLE sales_orders ADD COLUMN fin_at TEXT').run() } catch { /* already there */ } ready = true }
  const get = async (env, k, d) => { const r = await env.DB.prepare('SELECT v FROM sales_settings WHERE k = ?').bind(k).first(); return r ? JSON.parse(r.v) : d }
  const put = (env, k, v) => env.DB.prepare('INSERT INTO sales_settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(k, JSON.stringify(v)).run()
  // the shared FMCG list (official JDAC price list, photos carried over from the websites) priced per channel
  const FMCG_CATS = new Set(PRICE_LIST_RB.map((p) => p.cat))
  const fmcgBase = async (env) => { let L = await get(env, 'products_fmcg', null)
    // 23 Dec (Darshan): sell only Snackups, Choconuts, Liqueur Choconuts, Cookies, Fruit Bars — everything else erased from the list
    if (L && !(await get(env, 'pl_fmcg_v2', null))) { L = L.filter((p) => FMCG_CATS.has(p.cat)); await put(env, 'products_fmcg', L); await put(env, 'cats_fmcg', []); await put(env, 'pl_fmcg_v2', { at: now() }) }
    if (L) return L
    const norm = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''), pics = new Map()
    for (const k of ['products_rb', 'products_gb']) { const o = await get(env, k, []); for (const p of Array.isArray(o) ? o : []) if (p.img && !pics.has(norm(p.n))) pics.set(norm(p.n), p.img) }
    L = PRICE_LIST_RB.map((p) => { const k = norm(p.n); let img = pics.get(k); if (!img) for (const [n, u] of pics) { if (n.length > 5 && (k.startsWith(n) || n.startsWith(k.replace(/\d+(g|ml|units?)$/, '')))) { img = u; break } } return img ? { ...p, img } : p })
    await put(env, 'products_fmcg', L); return L }
  const chPrice = (p, co) => { const t = p.tiers || {}, v = co === 'gb' ? p.mrp : co === 'db' ? t.db : t.pro; return { ...p, rate: v != null ? v : p.rate } }
  const products = async (env, co) => FMCG.includes(co) || co === 'fmcg' ? (await fmcgBase(env)).map((p) => chPrice(p, co === 'fmcg' ? 'rb' : co)) : get(env, 'products_' + co, [])
  // 23 Dec (Darshan): every company bills as JDAC Sales Private Limited, under its GSTIN
  const legalOf = async (env) => ({ n: 'JDAC Sales Private Limited', addr: '', gstin: '', ph: '', ...((await get(env, 'legal', null)) || {}) })
  const owners = async (env) => ({ ...OWNERS, ...(await get(env, 'owners', {})) })
  const meKey = (me) => String(me.name || '').trim().split(/\s+/)[0].toLowerCase()
  const KIND = { goods: STAGES.rb, service: STAGES.studios }
  const customCos = async (env) => { const L = await get(env, 'cos', []); return Array.isArray(L) ? L : [] }
  const stdOf = async (env, co) => STAGES[co] || (KIND[((await customCos(env)).find((x) => x.k === co) || {}).kind] || STAGES.gb)
  const stages = async (env, co) => get(env, 'stages_' + (co === 'fmcg' ? 'rb' : co), await stdOf(env, co))
  const knownCo = async (env, co) => COS.includes(co) || (await customCos(env)).some((x) => x.k === co)
  const isAdm = (me) => ADMIN_ROLES.includes(me.role) || /director|manager/i.test(me.designation || '') || /^(darshan|nameera)/i.test(me.name || '')
  const fail = (s, m) => { throw new HttpError(s, m) }
  // GB-2612-0001: company · year+month · running number for that month
  async function nextInv(env, co) {
    const d = ist(), ym = String(d.getUTCFullYear()).slice(2) + String(d.getUTCMonth() + 1).padStart(2, '0'), pre = co.toUpperCase() + '-' + ym + '-'
    const r = await env.DB.prepare('SELECT inv_no FROM sales_orders WHERE inv_no LIKE ? ORDER BY id DESC LIMIT 1').bind(pre + '%').first()
    return pre + String((r ? Number(r.inv_no.slice(pre.length)) || 0 : 0) + 1).padStart(4, '0')
  }
  // lines are priced from the catalogue on the server; rates include GST, so GST = rate × gst/(100+gst)
  function price(lines, cat, allowRate) {
    const items = []
    for (const l of Array.isArray(lines) ? lines.slice(0, 60) : []) {
      const qty = Math.round(Number(l.qty) || 0); if (qty < 1 || qty > 100000) continue
      const p = cat.find((x) => x.id === l.id)
      const n = String(p ? p.n : l.n || '').slice(0, 120); if (!n) continue
      const rate = r2(allowRate && l.rate != null && l.rate !== '' ? l.rate : p ? p.rate : l.rate), gst = Number(p ? p.gst : l.gst ?? 18) || 0
      if (!(rate >= 0)) continue
      const amt = r2(rate * qty), tax = r2(amt * gst / (100 + gst))
      items.push({ id: p ? p.id : null, n, qty, rate, gst, amt, tax })
    }
    const total = r2(items.reduce((a, i) => a + i.amt, 0)), gst = r2(items.reduce((a, i) => a + i.tax, 0))
    return { items, total, gst, sub: r2(total - gst) }
  }
  // WooCommerce Store API (public): name, price, regular price, category, first photo
  async function importShop(base) {
    const u = new URL(base); if (!/^https:$/.test(u.protocol)) fail(400, 'Use an https:// website')
    const out = []
    for (let page = 1; page <= 6; page++) {
      const r = await fetch(u.origin + '/wp-json/wc/store/v1/products?per_page=100&page=' + page, { headers: { accept: 'application/json' } })
      if (!r.ok) break
      const L = await r.json().catch(() => []); if (!Array.isArray(L) || !L.length) break
      for (const p of L) { const pr = p.prices || {}, m = 10 ** (Number(pr.currency_minor_unit) || 0), price = r2(Number(pr.price) / m), reg = r2(Number(pr.regular_price) / m)
        if (!p.name || !(price >= 0) || p.is_purchasable === false) continue
        out.push({ id: 'w' + p.id, n: s(String(p.name).replace(/&amp;/g, '&').replace(/&#8217;/g, '’').replace(/<[^>]+>/g, ''), 120), rate: price, mrp: reg > price ? reg : undefined, gst: 18, cat: s(((p.categories || [])[0] || {}).name || 'Other', 40).replace(/&amp;/g, '&'), img: ((p.images || [])[0] || {}).thumbnail || ((p.images || [])[0] || {}).src || undefined }) }
      if (L.length < 100) break
    }
    return out.map((p) => JSON.parse(JSON.stringify(p)))
  }
  // a few clearly-marked test orders so the board, feed and list can be seen; Setup › "Delete test orders" removes them
  async function seedTest(env, co) {
    const cat = await products(env, co), P = (i) => cat[i % Math.max(1, cat.length)]
    if (!cat.length) return
    const shops = [['Coastal Mart', 'Mapusa', 'Punched'], ['Sea View Supermarket', 'Panaji', 'Punched'], ['Fernandes General Store', 'Margao', 'Packing'], ['Beach Corner', 'Calangute', 'Packing'], ['Shree Ganesh Kirana', 'Ponda', 'Dispatched'], ['Goa Fresh Mart', 'Vasco', 'Dispatched'], ['Om Sai Stores', 'Porvorim', 'Delivered'], ['Tasty Treats', 'Candolim', 'Delivered']]
    for (let i = 0; i < shops.length; i++) {
      const [shop, city, st] = shops[i], lines = [P(i * 3), P(i * 3 + 1), P(i * 3 + 2)].filter(Boolean).map((p, j) => ({ id: p.id, qty: [6, 12, 4, 24, 3][(i + j) % 5] })), Pr = price(lines, cat, false)
      await insert(env, { co, src: 'Test', cust: 'Test · ' + shop, shop, mobile: '90000000' + String(10 + i), city, items: Pr.items, sub: Pr.sub, gst: Pr.gst, total: Pr.total, pay: i % 3 ? 'Credit (pay later)' : 'Cash', paid: st === 'Delivered' || i % 3 === 0, status: st, wh: 'Goa · Porvorim', note: 'TEST ORDER — delete anytime from Setup', by_name: 'Test', at: new Date(Date.now() - i * 5 * 3600e3).toISOString() })
    }
  }
  const row = (o) => ({ ...o, items: JSON.parse(o.items || '[]'), log: JSON.parse(o.log || '[]'), more: JSON.parse(o.dlv_more || '{}') })
  async function insert(env, o) {
    for (let k = 0; k < 4; k++) {
      const inv = await nextInv(env, o.co)
      try {
        const r = await env.DB.prepare(`INSERT INTO sales_orders (co, inv_no, src, ext_id, cust, mobile, shop, address, city, gstin, items, sub, gst, total, disc, pay, paid, status, wh, note, by_emp, by_name, log, created_at, updated_at)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(o.co, inv, o.src, o.ext_id ?? null, o.cust, o.mobile || null, o.shop || null, o.address || null, o.city || null, o.gstin || null,
          JSON.stringify(o.items), o.sub, o.gst, o.total, o.disc || 0, o.pay || null, o.paid ? 1 : 0, o.status || 'New', o.wh || null, o.note || null, o.by_emp ?? null, o.by_name || null,
          JSON.stringify([{ at: now(), by: o.by_name || o.src, t: 'Order placed' }]), o.at || now(), now()).run()
        return r.meta.last_row_id
      } catch (e) { if (!/UNIQUE/i.test(e.message || '') || /ext/i.test(e.message || '')) throw e }
    }
    fail(409, 'Could not number the invoice — try again')
  }
  const s = (v, n = 200) => String(v ?? '').trim().slice(0, n)

  on('GET', '/api/orders', async (env, req, url) => {
    await setup(env); await authUser(env, req)
    const co = s(url.searchParams.get('co') || 'gb', 10), days = Math.min(400, Math.max(1, Number(url.searchParams.get('days')) || 90))
    const since = new Date(Date.now() - days * 864e5).toISOString()
    // 23 Dec: GovaaBazaar = D2C website (govaabazaar.in); Retailer Bazaar Goa = FMCG wholesale for retailers (retailerbazaar.in, salesmen)
    if ((co === 'gb' || co === 'rb') && !(await get(env, 'first2_' + co, null))) { await put(env, 'first2_' + co, { at: now() })
      const site = co === 'rb' ? 'https://retailerbazaar.in' : 'https://govaabazaar.in', was = await get(env, 'imported_' + co, null)
      if (co === 'rb' || !was || /retailerbazaar/.test(was.from || '')) {
        let L = []; try { L = (await importShop(site)).filter((p) => p.rate > 0) } catch (e) { console.error('import', co, e?.message) }
        if (L.length) { await put(env, 'products_' + co, L); await put(env, 'imported_' + co, { from: site, at: now() }) } else if (co === 'gb') { await env.DB.prepare("DELETE FROM sales_settings WHERE k = 'products_gb'").run() }
      }
      await env.DB.prepare("UPDATE sales_orders SET co = 'rb' WHERE co = 'gb' AND src IN ('Test', 'Retailer Bazaar', 'Distributor Bazaar')").run()
      if (co === 'rb' && !(await env.DB.prepare("SELECT 1 AS x FROM sales_orders WHERE co = 'rb' AND src = 'Test'").first())) { try { await seedTest(env, 'rb') } catch (e) { console.error('seed', e?.message) } }
    }
    if (false) { await put(env, 'pl_rb_v1', { at: now() })
      const norm = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''), old = await get(env, 'products_rb', []), pics = new Map((Array.isArray(old) ? old : []).filter((p) => p.img).map((p) => [norm(p.n), p.img]))
      const L = PRICE_LIST_RB.map((p) => { const k = norm(p.n); let img = pics.get(k); if (!img) for (const [n, u] of pics) { if (n.length > 5 && (k.startsWith(n) || n.startsWith(k.replace(/\d+(g|ml|units?)$/, '')))) { img = u; break } } return img ? { ...p, img } : p })
      await put(env, 'products_rb', L); await put(env, 'imported_rb', { from: 'JDAC price list · ACTIVE (23 Dec)', at: now() }) }
    const { results } = co === 'fmcg' ? await env.DB.prepare("SELECT * FROM sales_orders WHERE co IN ('gb', 'rb', 'db') AND created_at >= ? ORDER BY id DESC LIMIT 3000").bind(since).all() : await env.DB.prepare('SELECT * FROM sales_orders WHERE co = ? AND created_at >= ? ORDER BY id DESC LIMIT 2000').bind(co, since).all()
    // Accounts: proforma orders of every company waiting for (or holding) a final invoice
    if (url.searchParams.get('inv') === '1') { const { results: R } = await env.DB.prepare("SELECT id, co, inv_no, fin_no, fin_at, cust, shop, mobile, address, city, gstin, items, sub, gst, total, disc, paid, pay, status, created_at, by_name FROM sales_orders WHERE created_at >= ? AND src != 'Test' ORDER BY id DESC LIMIT 3000").bind(since).all()
      return json({ orders: (R || []).map((o) => ({ ...o, items: JSON.parse(o.items || '[]') })) }, 200, { 'Cache-Control': 'no-store' }) }
    const all = url.searchParams.get('all') === '1' // money view: every company, light rows
    if (all) { const { results: R } = await env.DB.prepare('SELECT id, co, status, total, gst, paid, dlv_cost, created_at, src, by_name FROM sales_orders WHERE created_at >= ? ORDER BY id DESC LIMIT 20000').bind(since).all(); return json({ rows: R, stages: STAGES }, 200, { 'Cache-Control': 'no-store' }) }
    return json({ orders: results.map(row), products: await products(env, co), stages: await stages(env, co), access: await get(env, 'access', { full: [], sales: ['atmaram'] }), woo: !!(await get(env, 'woo_secret_' + co, null)), cos: await customCos(env), imported: FMCG.includes(co) || co === 'fmcg' ? { from: 'JDAC Sales price list · 5 categories in work' } : await get(env, 'imported_' + co, null), cats: await get(env, 'cats_' + (FMCG.includes(co) || co === 'fmcg' ? 'fmcg' : co), null), owners: await owners(env), seller: { ...(await legalOf(env)), ...((await get(env, 'seller_' + co, null)) || {}) } }, 200, { 'Cache-Control': 'no-store' })
  })

  on('POST', '/api/orders', async (env, req) => {
    await setup(env); const me = await authUser(env, req), b = await body(req), co = s(b.co || 'gb', 10)
    // a CRM booking (JDAC Logistics · Sellers) becomes exactly one order: the lead id is the link
    const ext = b.ext_id ? s(b.ext_id, 60) : null, src0 = s(b.src || (co === 'gb' ? 'Retailer Bazaar' : 'Sales'), 40)
    if (ext) { const had = await env.DB.prepare('SELECT * FROM sales_orders WHERE src = ? AND ext_id = ?').bind(src0, ext).first(); if (had) return json({ ok: true, order: row(had), existed: true }) }
    const cust = s(b.cust, 120); if (!cust) fail(400, 'Enter the customer name')
    const mobile = s(b.mobile, 20).replace(/[^\d+]/g, ''); if (mobile && mobile.replace(/\D/g, '').length < 10) fail(400, 'Mobile number looks short')
    const P = price(b.items, await products(env, co), true); if (!P.items.length) fail(400, 'Add at least one product')
    const disc = Math.min(P.total, Math.max(0, r2(b.disc)))
    if (!(await knownCo(env, co))) fail(400, 'Unknown company')
    const st = await stages(env, co)
    const id = await insert(env, { co, status: b.status && st.s.includes(b.status) ? b.status : st.s[0], src: src0, ext_id: ext, cust, mobile, shop: s(b.shop, 120), address: s(b.address, 400), city: s(b.city, 60), gstin: s(b.gstin, 20).toUpperCase(),
      items: P.items, sub: P.sub, gst: P.gst, total: r2(P.total - disc), disc, pay: s(b.pay, 40), paid: !!b.paid, wh: s(b.wh || (co === 'gb' ? 'Goa · Porvorim' : ''), 60), note: s(b.note, 600), by_emp: me.id, by_name: me.name })
    if ((TIERS[co] || ['db', 'pro', 'prime', 'star']).includes(b.tier)) await env.DB.prepare('UPDATE sales_orders SET tier = ? WHERE id = ?').bind(b.tier, id).run()
    return json({ ok: true, order: row(await env.DB.prepare('SELECT * FROM sales_orders WHERE id = ?').bind(id).first()) })
  })

  on('POST', '/api/orders/:id', async (env, req, url, p) => {
    await setup(env); const me = await authUser(env, req), b = await body(req)
    const o = await env.DB.prepare('SELECT * FROM sales_orders WHERE id = ?').bind(Number(p.id) || 0).first(); if (!o) fail(404, 'Order not found')
    const log = JSON.parse(o.log || '[]'), set = {}
    const st = await stages(env, o.co)
    if (b.status != null) { if (!st.s.includes(b.status)) fail(400, 'Unknown status'); if (b.status !== o.status) { set.status = b.status; if (st.done.includes(b.status)) set.done_at = now(); log.push({ at: now(), by: me.name, t: o.status + ' → ' + b.status }) } }
    if (b.dlv) { // how it goes out: through jdac.in (AWB) or our own person, and what it cost us
      const mode = b.dlv.mode === 'jdac' ? 'jdac' : b.dlv.mode === 'self' ? 'self' : null
      Object.assign(set, { mode, awb: s(b.dlv.awb, 40) || null, carrier: s(b.dlv.carrier, 40) || null, dlv_name: s(b.dlv.name, 80) || null, dlv_cost: Math.max(0, r2(b.dlv.cost)) })
      // jdac.in booking details: booking id, weight, boxes, pickup date, expected delivery, tracking link
      const M = b.dlv.more && typeof b.dlv.more === 'object' ? b.dlv.more : {}; set.dlv_more = JSON.stringify({ bid: s(M.bid, 40), kg: s(M.kg, 12), box: s(M.box, 8), pick: s(M.pick, 20), eta: s(M.eta, 20), link: /^https:\/\//.test(M.link || '') ? s(M.link, 300) : '' })
      log.push({ at: now(), by: me.name, t: mode === 'jdac' ? 'Booked on jdac.in' + (set.awb ? ' · AWB ' + set.awb : '') + (set.dlv_cost ? ' · cost ₹' + set.dlv_cost : '') : mode === 'self' ? 'Self-delivery by ' + (set.dlv_name || '—') + (set.dlv_cost ? ' · cost ₹' + set.dlv_cost : '') : 'Delivery details cleared' })
    }
    if (b.paid != null) { set.paid = b.paid ? 1 : 0; set.paid_at = b.paid ? now() : null; log.push({ at: now(), by: me.name, t: b.paid ? 'Payment received' + (b.pay ? ' · ' + s(b.pay, 40) : '') : 'Marked unpaid' }); if (b.pay) set.pay = s(b.pay, 40) }
    if (b.final && typeof b.final === 'object') { set.fin_no = s(b.final.no, 40) || null; set.fin_at = set.fin_no ? now() : null; log.push({ at: now(), by: me.name, t: set.fin_no ? 'Final invoice ' + set.fin_no + ' made in Accounts' : 'Final invoice removed' }) }
    if (b.asg !== undefined) { const O = (await owners(env))[o.co]; if (!isAdm(me) && !(O && O.own.includes(meKey(me)))) fail(403, 'Only the channel owner can assign')
      set.asg = s(b.asg, 40).toLowerCase() || null; log.push({ at: now(), by: me.name, t: set.asg ? 'Assigned to ' + s(b.asgName || b.asg, 60) : 'Unassigned' }) }
    if (b.note != null) { set.note = s(b.note, 600) }
    if (b.comment) log.push({ at: now(), by: me.name, t: s(b.comment, 600) })
    if (b.edit) { // full edit (customer, lines) — only before dispatch, or by an admin
      if (['Dispatched', 'Delivered'].includes(o.status) && !isAdm(me)) fail(403, 'Dispatched orders can only be changed by an admin')
      const P = price(b.edit.items, await products(env, o.co), true); if (!P.items.length) fail(400, 'Add at least one product')
      const disc = Math.min(P.total, Math.max(0, r2(b.edit.disc)))
      Object.assign(set, { cust: s(b.edit.cust, 120) || o.cust, mobile: s(b.edit.mobile, 20).replace(/[^\d+]/g, ''), shop: s(b.edit.shop, 120), address: s(b.edit.address, 400), city: s(b.edit.city, 60), gstin: s(b.edit.gstin, 20).toUpperCase(),
        items: JSON.stringify(P.items), sub: P.sub, gst: P.gst, total: r2(P.total - disc), disc, pay: s(b.edit.pay, 40), wh: s(b.edit.wh, 60), ...(['mrp', 'db', 'pro', 'prime', 'star'].includes(b.edit.tier) ? { tier: b.edit.tier } : {}) })
      log.push({ at: now(), by: me.name, t: 'Order edited' })
    }
    set.log = JSON.stringify(log.slice(-200)); set.updated_at = now()
    const k = Object.keys(set)
    await env.DB.prepare(`UPDATE sales_orders SET ${k.map((x) => x + ' = ?').join(', ')} WHERE id = ?`).bind(...k.map((x) => set[x]), o.id).run()
    return json({ ok: true, order: row(await env.DB.prepare('SELECT * FROM sales_orders WHERE id = ?').bind(o.id).first()) })
  })

  // every order of one customer (by mobile) across all companies — shown in the CRM lead window
  on('GET', '/api/orders/by-mobile', async (env, req, url) => {
    await setup(env); await authUser(env, req); const m = s(url.searchParams.get('m'), 20).replace(/\D/g, '').slice(-10)
    if (m.length < 10) return json({ orders: [] })
    const { results } = await env.DB.prepare("SELECT id, co, inv_no, cust, shop, total, paid, status, created_at FROM sales_orders WHERE substr(replace(replace(mobile, ' ', ''), '+', ''), -10) = ? ORDER BY id DESC LIMIT 30").bind(m).all()
    return json({ orders: results || [] })
  })

  // ---------- Beat plan (salesman): beats (areas), which customer is in which beat, who covers which beat on which weekday, daily visits ----------
  const bco = (c) => (c === 'fmcg' || !c ? 'rb' : c)
  const istDay = () => ist().toISOString().slice(0, 10)
  const beatData = async (env, co) => ({ beats: [], tags: {}, extra: [], plan: {}, ...(await get(env, 'beat_' + co, {})) })
  on('GET', '/api/beats', async (env, req, url) => {
    await setup(env); await authUser(env, req); const co = bco(s(url.searchParams.get('co'), 10)), B = await beatData(env, co), V = {}
    for (let i = 0; i < 14; i++) { const d = new Date(ist().getTime() - i * 864e5).toISOString().slice(0, 10), v = await get(env, 'beatv_' + co + '_' + d, null); if (v) V[d] = v }
    return json({ ...B, visits: V, today: istDay() })
  })
  on('POST', '/api/beats', async (env, req) => {
    await setup(env); const me = await authUser(env, req), b = await body(req), co = bco(s(b.co, 10)), B = await beatData(env, co), key = 'beat_' + co
    const mine = meKey(me), O = (await owners(env))[co] || { own: [], team: [] }, boss = isAdm(me) || O.own.includes(mine)
    if (b.beat) { const n = s(b.beat.n, 40); if (!n) fail(400, 'Give the beat a name')
      if (b.beat.del) { if (!boss) fail(403, 'Only the owner deletes a beat'); B.beats = B.beats.filter((x) => x.n !== n); for (const k in B.tags) if (B.tags[k] === n) delete B.tags[k] }
      else if (!B.beats.some((x) => x.n === n)) B.beats.push({ n, area: s(b.beat.area, 80), by: mine })
      await put(env, key, B); return json({ ok: true, ...B }) }
    if (b.tag) { const k = s(b.tag.k, 80); if (!k) fail(400, 'No customer'); const n = s(b.tag.beat, 40); if (n) B.tags[k] = n; else delete B.tags[k]; await put(env, key, B); return json({ ok: true, ...B }) }
    if (b.cust) { const c = { k: (s(b.cust.mobile, 20).replace(/\D/g, '').slice(-10)) || s(b.cust.shop || b.cust.n, 80).toLowerCase(), shop: s(b.cust.shop || b.cust.n, 80), cust: s(b.cust.n || b.cust.shop, 80), mobile: s(b.cust.mobile, 20), city: s(b.cust.city, 60), address: s(b.cust.address, 200), by: mine }
      if (!c.shop) fail(400, 'Shop name needed'); B.extra = B.extra.filter((x) => x.k !== c.k).concat(c).slice(-3000); if (b.cust.beat) B.tags[c.k] = s(b.cust.beat, 40); await put(env, key, B); return json({ ok: true, ...B }) }
    if (b.plan) { const who = s(b.plan.who, 40).toLowerCase() || mine; if (who !== mine && !boss) fail(403, 'Only the owner plans someone else\'s beats')
      const day = Number(b.plan.day); if (!(day >= 0 && day <= 6)) fail(400, 'Day 0–6'); B.plan[who] = B.plan[who] || {}; B.plan[who][day] = (Array.isArray(b.plan.beats) ? b.plan.beats : []).map((x) => s(x, 40)).filter(Boolean).slice(0, 6)
      await put(env, key, B); return json({ ok: true, ...B }) }
    if (b.visit) { const d = istDay(), vk = 'beatv_' + co + '_' + d, V = await get(env, vk, {}), k = s(b.visit.k, 80); if (!k) fail(400, 'No customer')
      const res = ['visited', 'order', 'closed', 'no_order', 'later'].includes(b.visit.res) ? b.visit.res : 'visited'
      V[k] = { res, by: mine, at: now(), note: s(b.visit.note, 300), ...(b.visit.loc && typeof b.visit.loc === 'object' ? { loc: { la: Number(b.visit.loc.la) || 0, lo: Number(b.visit.loc.lo) || 0 } } : {}) }
      await put(env, vk, V); return json({ ok: true, day: d, visits: V }) }
    fail(400, 'Nothing to save')
  })

  // catalogue + website link (admins)
  on('POST', '/api/orders-settings', async (env, req) => {
    await setup(env); const me = await authUser(env, req), b = await body(req), co = s(b.co || 'gb', 10)
    if (!isAdm(me)) fail(403, 'Only an admin can change products')
    if (Array.isArray(b.products)) {
      const L = b.products.slice(0, 400).map((p, i) => ({ id: s(p.id, 20) || 'p' + Date.now().toString(36) + i, n: s(p.n, 120), rate: r2(p.rate), gst: [0, 5, 12, 18, 28].includes(Number(p.gst)) ? Number(p.gst) : 18, ...(p.cat ? { cat: s(p.cat, 40) } : {}), ...(p.mrp ? { mrp: r2(p.mrp) } : {}), ...(p.img && /^https:\/\//.test(p.img) ? { img: s(p.img, 300) } : {}), ...(p.brand ? { brand: s(p.brand, 40) } : {}), ...(p.hsn ? { hsn: s(p.hsn, 12) } : {}), ...(p.moq > 1 ? { moq: Math.min(10000, Math.round(p.moq)) } : {}), ...(p.mp ? { mp: Math.round(p.mp) } : {}), ...(p.dbp ? { dbp: Math.round(p.dbp) } : {}), ...(p.exp ? { exp: s(p.exp, 20) } : {}), ...(p.tiers && typeof p.tiers === 'object' ? { tiers: Object.fromEntries(['db', 'pro', 'prime', 'star'].filter((k) => p.tiers[k] >= 0).map((k) => [k, r2(p.tiers[k])])) } : {}) })).filter((p) => p.n && p.rate >= 0)
      if (FMCG.includes(co) || co === 'fmcg') { // one list for all three websites: the price typed is this channel's price
        const ch = co === 'fmcg' ? 'rb' : co, B = L.map((p) => { const t = { ...(p.tiers || {}) }; if (ch === 'gb') return { ...p, mrp: p.rate, rate: t.pro ?? p.rate, tiers: t }; if (ch === 'db') { t.db = p.rate; return { ...p, rate: t.pro ?? p.rate, tiers: t } } t.pro = p.rate; return { ...p, tiers: t } })
        await put(env, 'products_fmcg', B); return json({ ok: true, products: B.map((p) => chPrice(p, ch)) }) }
      await put(env, 'products_' + co, L); return json({ ok: true, products: L })
    }
    if (b.seller && typeof b.seller === 'object') { const v = { n: s(b.seller.n, 120), addr: s(b.seller.addr, 300), gstin: s(b.seller.gstin, 20).toUpperCase(), ph: s(b.seller.ph, 40) }; await put(env, 'seller_' + co, v); return json({ ok: true, seller: v }) }
    if (b.stages && Array.isArray(b.stages.s)) { const L = [...new Set(b.stages.s.map((x) => s(x, 40)).filter(Boolean))].slice(0, 15); if (L.length < 2) fail(400, 'At least two stages'); const v = { s: L, done: (b.stages.done || []).filter((x) => L.includes(x)), x: (b.stages.x || []).filter((x) => L.includes(x)) }; await put(env, 'stages_' + co, v); return json({ ok: true, stages: v }) }
    if (b.access && typeof b.access === 'object') { const k = (a) => [...new Set((Array.isArray(a) ? a : []).map((x) => s(x, 40)).filter(Boolean))].slice(0, 100); const v = { full: k(b.access.full), sales: k(b.access.sales) }; await put(env, 'access', v); return json({ ok: true, access: v }) }
    if (b.addCo) { const n = s(b.addCo.n, 60); if (!n) fail(400, 'Company name needed'); const L = await customCos(env)
      let k = n.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) || 'co'; while (COS.includes(k) || L.some((x) => x.k === k) || k === 'fmcg') k = k.slice(0, 6) + Math.floor(Math.random() * 90 + 10)
      const c = { k, n, c: /^#[0-9a-f]{6}$/i.test(b.addCo.c || '') ? b.addCo.c : '#24408E', kind: b.addCo.kind === 'service' ? 'service' : 'goods' }
      L.push(c); await put(env, 'cos', L.slice(0, 30)); return json({ ok: true, cos: L, co: c }) }
    if (b.legal && typeof b.legal === 'object') { if (!isAdm(me)) fail(403, 'Only an admin changes the company details'); const v = { n: s(b.legal.n, 120) || 'JDAC Sales Private Limited', gstin: s(b.legal.gstin, 20).toUpperCase(), addr: s(b.legal.addr, 300), ph: s(b.legal.ph, 40) }
      if (v.gstin && !/^\d{2}[A-Z0-9]{13}$/.test(v.gstin)) fail(400, 'GSTIN should be 15 characters'); await put(env, 'legal', v); return json({ ok: true, legal: v }) }
    if (b.owners && typeof b.owners === 'object') { const k = (a) => [...new Set((Array.isArray(a) ? a : []).map((x) => s(x, 40).toLowerCase()).filter(Boolean))].slice(0, 40), v = {}
      for (const c of FMCG) if (b.owners[c]) v[c] = { own: k(b.owners[c].own), team: k(b.owners[c].team) }
      const cur = await owners(env); await put(env, 'owners', { ...cur, ...v }); return json({ ok: true, owners: { ...cur, ...v } }) }
    if (b.importFrom) { const L = await importShop(String(b.importFrom)); if (!L.length) fail(502, 'Could not read products from that website'); await put(env, 'products_' + co, L); await put(env, 'imported_' + co, { from: String(b.importFrom), at: now() }); return json({ ok: true, products: L }) }
    if (Array.isArray(b.cats)) { const v = [...new Set(b.cats.map((x) => s(x, 60)).filter(Boolean))].slice(0, 100); await put(env, 'cats_' + (FMCG.includes(co) || co === 'fmcg' ? 'fmcg' : co), v); return json({ ok: true, cats: v }) }
    if (b.clearTest) { const r = await env.DB.prepare("DELETE FROM sales_orders WHERE co = ? AND src = 'Test'").bind(co).run(); return json({ ok: true, deleted: r.meta.changes || 0 }) }
    if (b.woo === 'new') { // a fresh secret to paste into WooCommerce → Settings → Advanced → Webhooks
      const a = new Uint8Array(24); crypto.getRandomValues(a); const sec = btoa(String.fromCharCode(...a)).replace(/[^a-zA-Z0-9]/g, '')
      await put(env, 'woo_secret_' + co, sec); return json({ ok: true, secret: sec, url: new URL(req.url).origin + '/api/orders/woo/' + co })
    }
    fail(400, 'Nothing to save')
  })

  // govaabazaar.in (WooCommerce) → "Order created" webhook, signed with the secret above
  on('POST', '/api/orders/woo/:co', async (env, req, url, p) => {
    await setup(env); const co = s(p.co, 10), raw = await req.text()
    const sec = await get(env, 'woo_secret_' + co, null); if (!sec) fail(404, 'Not set up')
    if (!/^\s*\{/.test(raw)) return json({ ok: true, ping: true }) // WooCommerce sends a test ping when the webhook is saved
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(sec), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
    const sig = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(raw)))))
    if (sig !== (req.headers.get('X-WC-Webhook-Signature') || '')) fail(401, 'Bad signature')
    const w = JSON.parse(raw); if (!w || !w.id) return json({ ok: true })
    const ext = String(w.id), had = await env.DB.prepare("SELECT id FROM sales_orders WHERE src = 'GovaaBazaar.com' AND ext_id = ?").bind(ext).first()
    const bl = w.billing || {}, sh = w.shipping || {}
    const lines = (w.line_items || []).map((l) => { const q = Number(l.quantity) || 1; return { id: null, n: s(l.name, 120), qty: q, rate: r2((Number(l.total) + Number(l.total_tax || 0)) / q), gst: 18 } })
    const P = price(lines, [], true)
    const ship = r2(Number(w.shipping_total || 0) + Number(w.shipping_tax || 0)); if (ship > 0) P.items.push({ id: null, n: 'Delivery charges', qty: 1, rate: ship, gst: 18, amt: ship, tax: r2(ship * 18 / 118) })
    const total = r2(Number(w.total) || P.items.reduce((a, i) => a + i.amt, 0)), gst = r2(P.items.reduce((a, i) => a + i.tax, 0))
    const st = { pending: 'Punched', processing: 'Punched', 'on-hold': 'Punched', completed: 'Delivered', cancelled: 'Cancelled', refunded: 'Returned', failed: 'Cancelled' }[w.status] || 'Punched'
    const paid = ['processing', 'completed'].includes(w.status) && !/cod|cash/i.test(w.payment_method || '')
    if (had) { await env.DB.prepare('UPDATE sales_orders SET status = ?, paid = ?, updated_at = ? WHERE id = ?').bind(st, paid ? 1 : 0, now(), had.id).run(); return json({ ok: true, updated: had.id }) }
    const id = await insert(env, { co, src: 'GovaaBazaar.com', ext_id: ext, cust: s([sh.first_name || bl.first_name, sh.last_name || bl.last_name].filter(Boolean).join(' '), 120) || 'Website customer',
      mobile: s(bl.phone || sh.phone, 20).replace(/[^\d+]/g, ''), address: s([sh.address_1 || bl.address_1, sh.address_2 || bl.address_2, sh.postcode || bl.postcode].filter(Boolean).join(', '), 400), city: s(sh.city || bl.city, 60),
      items: P.items, sub: r2(total - gst), gst, total, pay: s(w.payment_method_title || w.payment_method, 40), paid, status: st, note: s('Website order #' + (w.number || w.id) + (w.customer_note ? ' · ' + w.customer_note : ''), 600), by_name: 'govaabazaar.in', at: w.date_created_gmt ? new Date(w.date_created_gmt + 'Z').toISOString() : now() })
    return json({ ok: true, id })
  })
}
