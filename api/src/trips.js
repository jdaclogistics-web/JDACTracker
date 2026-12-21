import { istDate, haversineKm } from './lib.js'

const schema = [
  'CREATE TABLE IF NOT EXISTS trip_policy(emp INTEGER PRIMARY KEY,bike INTEGER,car INTEGER,other INTEGER,enabled INTEGER)',
  'CREATE TABLE IF NOT EXISTS field_trip(id TEXT PRIMARY KEY,emp INTEGER,vehicle TEXT,rate INTEGER,started INTEGER,ended INTEGER)',
  'CREATE UNIQUE INDEX IF NOT EXISTS one_open_trip ON field_trip(emp) WHERE ended IS NULL',
  'CREATE TABLE IF NOT EXISTS trip_fix(trip TEXT,t INTEGER,day TEXT,lat REAL,lng REAL,accuracy REAL,PRIMARY KEY(trip,t))',
  'CREATE INDEX IF NOT EXISTS trip_day ON trip_fix(day,trip,t)'
]

// Rates and allowances are in paise. Never connect two different trips.
export function measure(points) {
  let anchor, metres = 0
  for (const p of points) {
    if (!anchor) { anchor = p; continue }
    const d = 1000 * haversineKm(anchor.lat, anchor.lng, p.lat, p.lng)
    const seconds = (p.t - anchor.t) / 1000
    if (seconds > 600) { anchor = p; continue }
    if (seconds <= 0 || d < Math.max(20, p.accuracy, anchor.accuracy) || d / seconds > 40) continue
    metres += d
    anchor = p
  }
  return Math.round(metres)
}

export function registerTrips(on, { authUser, needAdmin, json, body, bad, audit, HttpError }) {
  const ready = new WeakSet()
  const route = (method, path, admin, handler) => on(method, '/api/trips/' + path, async (env, req, url) => {
    const user = await authUser(env, req)
    if (admin) needAdmin(user)
    const db = env.DB
    if (!ready.has(db)) {
      await db.batch(schema.map(sql => db.prepare(sql)))
      ready.add(db)
    }
    const query = (sql, ...args) => db.prepare(sql).bind(...args)
    const policy = emp => query('SELECT * FROM trip_policy WHERE emp=?', emp).first()
    const active = () => query('SELECT * FROM field_trip WHERE emp=? AND ended IS NULL', user.id).first()
    const input = method === 'GET' ? Object.fromEntries(url.searchParams) : await body(req)
    return json(await handler({ env, query, policy, active, db, emp:user.id }, input))
  })

  route('POST','policy',true,async ({env,query,policy,emp}, b) => {
    if (!Number.isSafeInteger(b.emp) || typeof b.enabled !== 'boolean' ||
        ![b.bike,b.car,b.other].every(n => Number.isInteger(n) && n>=0 && n<=1000000)) throw bad('Check employee and rates')
    if (!await query('SELECT id FROM employees WHERE active=1 AND id=?',b.emp).first()) throw bad('Unknown employee')
    const old = await policy(b.emp)
    await query('INSERT OR REPLACE INTO trip_policy VALUES(?,?,?,?,?)',b.emp,b.bike,b.car,b.other,+b.enabled).run()
    await audit(env,emp,'trip_policy','trip_policy',b.emp,old,await policy(b.emp))
    return {ok:true}
  })
  route('POST','start',false,async ({query,active,policy,emp}, b) => {
    const p = await policy(emp)
    if (!p?.enabled) throw new HttpError(403,'Trip access disabled')
    if (!['bike','car','other'].includes(b.vehicle)) throw bad('Select a vehicle')
    const id = crypto.randomUUID()
    await query('INSERT OR IGNORE INTO field_trip VALUES(?,?,?,?,?,NULL)',id,emp,b.vehicle,p[b.vehicle],Date.now()).run()
    return {trip:await active()}
  })
  route('POST','sync',false,async ({db,query,emp,policy}, b) => {
    const trip = await query('SELECT * FROM field_trip WHERE emp=? AND id=?',emp,b.id).first()
    if (!trip) throw bad('Unknown trip')
    if (trip.ended) return {closed:true}
    const now = Date.now()
    if (!Array.isArray(b.points) || b.points.length>40 ||
        (b.end!=null && (!Number.isSafeInteger(b.end)||b.end<trip.started||b.end>now+60000))) throw bad('Invalid trip batch')
    const writes = b.points.map(({lat,lng,t,accuracy}) => {
      if (![lat,lng,accuracy].every(Number.isFinite) || Math.abs(lat)>90 || Math.abs(lng)>180 ||
          accuracy<0 || accuracy>50 || !Number.isSafeInteger(t) || t<trip.started || t>(b.end??now+60000)) throw bad('Invalid GPS point')
      return query('INSERT OR IGNORE INTO trip_fix SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM field_trip WHERE id=? AND ended IS NULL)',trip.id,t,istDate(new Date(t)),lat,lng,accuracy,trip.id)
    })
    const closed = b.end!=null || !(await policy(emp))?.enabled
    if (closed) writes.push(query('UPDATE field_trip SET ended=? WHERE id=? AND ended IS NULL',b.end??now,trip.id))
    if (writes.length) await db.batch(writes)
    return {closed}
  })

  async function totals(query, day, employee, detail) {
    const args = employee ? [day,employee] : [day]
    const {results} = await query(`SELECT f.emp,f.vehicle,f.rate,f.id,f.ended,g.t,g.lat,g.lng,g.accuracy
      FROM trip_fix g JOIN field_trip f ON f.id=g.trip WHERE g.day=? ${employee?'AND f.emp=?':''} ORDER BY g.t`,...args).all()
    const groups = new Map(), summary = {}
    for (const r of results) {
      if (!groups.has(r.id)) groups.set(r.id,[])
      groups.get(r.id).push(r)
    }
    for (const points of groups.values()) {
      const last = points.at(-1)
      const s = summary[last.emp] ??= {metres:0,paise:0,routes:[]}
      const m = measure(points)
      s.metres += m
      s.paise += Math.round(m*last.rate/1000)
      if (!s.last || last.t>s.last.t) s.last=last
      if (detail) s.routes.push({vehicle:last.vehicle,rate:last.rate,metres:m,points:points.map(({lat,lng,t})=>({lat,lng,t}))})
    }
    return summary
  }
  route('GET','mine',false,async ({emp,active,policy,query}) => {
    const p = await policy(emp), trip = await active()
    return {policy:p,trip,today:(await totals(query,istDate(),emp,false))[emp]}
  })
  route('GET','report',true,async ({env,query}, b) => {
    const day = b.day || istDate(), id = Number(b.emp||0)
    if (!/^\d{4}-\d\d-\d\d$/.test(day) || !Number.isSafeInteger(id) || id<0) throw bad('Invalid filters')
    const {results} = await query(`SELECT e.id,e.name,p.enabled,p.bike,p.car,p.other,s.start_lat lat,s.start_lng lng,s.start_at punch
      FROM employees e LEFT JOIN trip_policy p ON p.emp=e.id
      LEFT JOIN day_sessions s ON s.emp_id=e.id AND s.date=?
      WHERE (e.active=1 OR s.id IS NOT NULL) AND (?=0 OR e.id=?) ORDER BY e.name`,day,id,id).all()
    const sums = await totals(query,day,id,!!id)
    return {key:env.TRIP_MAPS_BROWSER_KEY||'',rows:results.map(r=>({...r,...sums[r.id]}))}
  })
}
