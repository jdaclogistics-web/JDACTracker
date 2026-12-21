import { get, post } from '@shared/api.js'
import { BackgroundGeolocation as gps, currentPosition, isNative } from './native.js'

let state
const save = s => localStorage.setItem(s.key, JSON.stringify(s.trip))
const running = s => state === s && s.trip && !s.trip.end
function stop(s) {
  clearInterval(s.timer)
  if (s.watch != null) gps.removeWatcher({id:s.watch}).catch(()=>{})
  s.watch = null
}
export function detach() {
  if (!state) return
  const s = state
  if (running(s)) {
    s.trip.end = Math.max(Date.now(), s.trip.started, s.trip.points.at(-1)?.t || 0)
    save(s)
  }
  stop(s)
  state = null
}
window.addEventListener('jdac-logout',detach)
function record(s,p) {
  if (!running(s) || !p || !Number.isFinite(p.accuracy) || p.accuracy>50) return
  const t = Math.max(s.trip.started,Date.now())
  if (t-(s.trip.points.at(-1)?.t||0)<2000) return
  s.trip.points.push({t,lat:p.latitude??p.lat,lng:p.longitude??p.lng,accuracy:p.accuracy})
  save(s)
  if (!s.busy && Date.now()-s.sent>12000) sync(s)
}
async function watch(s) {
  if (!running(s) || s.watch!=null || s.starting) return
  s.starting = true
  try {
    const id = await gps.addWatcher({
      backgroundTitle:'JDAC · Work trip active',backgroundMessage:'Tap End Trip in Home to stop trip tracking',
      requestPermissions:true, stale:false, distanceFilter:15
    }, (p,e)=>{
      if (!running(s)) return
      if (e) { stop(s); schedule(s); s.notice='Check GPS and location permissions'; draw(s) }
      else record(s,p)
    })
    if (!running(s)) await gps.removeWatcher({id})
    else s.watch=id
  } catch { s.notice='GPS unavailable. Check permissions and retry.' }
  finally { s.starting=false; draw(s) }
}
async function sync(s) {
  if (state!==s || s.syncing || !s.trip) return
  s.syncing=true
  try {
    do {
      const {id,points,end} = s.trip
      const batch=points.slice(0,40)
      const result=await post('/api/trips/sync',{id,points:batch,end:points.length<=40?end:null})
      if (state!==s) return
      s.sent=Date.now()
      points.splice(0,batch.length)
      if (result.closed) {
        stop(s)
        localStorage.removeItem(s.key)
        s.trip=null
        break
      }
      save(s)
    } while (s.trip.end || s.trip.points.length>=40)
    if (!s.trip || !s.trip.end) await refresh(s)
  } catch { s.notice='Sync pending · saved on this phone' }
  finally { s.syncing=false; draw(s); if (s.trip?.end && !s.notice) setTimeout(()=>sync(s),1000) }
}
async function refresh(s) {
  const data=await get('/api/trips/mine',{fresh:true})
  if (state!==s) return
  s.data=data
  if (!s.trip && data.trip) {
    s.trip={...data.trip,points:[],paused:true}
    save(s)
  }
  s.notice=''
  draw(s)
}
function schedule(s) {
  clearInterval(s.timer)
  s.timer=setInterval(()=>sync(s),20000)
}
function draw(s) {
  if (state!==s || !s.box.isConnected) return
  const {today,policy}=s.data||{}
  const trip=s.trip
  if (!trip && !policy?.enabled && !today) { s.box.hidden=true; return }
  s.box.hidden=false
  const action=!trip?'Start Trip':trip.end?'Retry sync':'End Trip'
  s.box.innerHTML=`<div class="card" style="padding:16px;display:grid;gap:10px">
    <b>Work travel · Today</b>
    <div>${((today?.metres||0)/1000).toFixed(2)} km · TA ₹${((today?.paise||0)/100).toFixed(2)}</div>
    ${trip?`<strong>${trip.end?'Stopped · pending upload':s.watch!=null?'Tracking · '+trip.vehicle:'Tracking paused'} · ${trip.points.length} pending</strong>`:
      policy?.enabled?`<label>Vehicle <select>${['bike','car','other'].map(v=>`<option value="${v}">${v} · ₹${policy[v]/100}/km</option>`).join('')}</select></label>
      <small>Start shares GPS with HR and admins, including when locked. End Trip stops trip tracking.</small>`:''}
    ${trip||policy?.enabled?'<button class="btn pri">'+action+'</button>':''}
    ${trip&&!trip.end&&s.watch==null?'<button class="btn">Resume GPS</button>':''}
    <small role="status"></small></div>`
  s.box.querySelector('small[role]').textContent=s.notice||''
  s.box.querySelectorAll('button').forEach(b=>{
    b.disabled=s.busy
    b.onclick=async()=>{
      if (s.busy || state!==s) return
      const vehicle=s.box.querySelector('select')?.value
      s.busy=true
      try {
        if (b.textContent==='Resume GPS' || !trip) {
          const p=await currentPosition()
          if (state!==s) return
          if (!trip) {
            const r=await post('/api/trips/start',{vehicle})
            if (state!==s) return
            s.trip={...r.trip,points:[]}
          }
          s.trip.paused=false
          save(s)
          schedule(s)
          record(s,p)
          await watch(s)
        } else if (!trip.end) {
          trip.end=Math.max(Date.now(),trip.started,trip.points.at(-1)?.t||0)
          stop(s)
          save(s)
          schedule(s)
        }
        await sync(s)
      } catch(e) { s.notice=e.message }
      finally { s.busy=false; draw(s) }
    }
  })
}
export function mountTrips(box,emp) {
  if (!isNative() || !emp) return
  if (state && state.emp!==emp) detach()
  if (!state) {
    const key='jdac-trip-v1-'+emp
    const s=state={emp,key,box,trip:JSON.parse(localStorage.getItem(key)||'null'),sent:0}
    if (s.trip) {
      schedule(s)
      if (!s.trip.paused) watch(s)
      sync(s)
    }
  }
  const s=state
  s.box=box
  draw(s)
  if (!s.trip) refresh(s).catch(()=>{})
}
