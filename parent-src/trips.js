;(() => {
  let loading
  function maps(key) {
    if (window.google?.maps?.Map) return Promise.resolve(window.google.maps)
    if (!key) return Promise.reject(new Error('Google Maps key missing · set TRIP_MAPS_BROWSER_KEY on the Worker'))
    return loading ||= new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(key)+'&v=weekly'
      script.onload=()=>resolve(window.google.maps)
      script.onerror=()=>{loading=null;reject(new Error('Google Maps unavailable'))}
      document.head.append(script)
    })
  }
  const time=t=>new Date(t).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
  const km=m=>((m||0)/1000).toFixed(2)
  const money=p=>'₹'+((p||0)/100).toFixed(2)
  const old=pAtt
  pAtt=function(){
    const html=old.apply(this,arguments)
    if (!LIVE || !LV.ok || !['boss','hr','developer'].includes(LV.me?.role)) return html
    return '<button class="btn sec" style="margin-bottom:12px" data-a="fieldTrips">Attendance map · Trips &amp; TA</button>'+html
  }
  A.fieldTrips=()=>{
    const d=document.createElement('dialog')
    d.style.cssText='width:min(960px,96vw);max-height:92dvh;border:none;border-radius:18px;padding:18px;color:#172840;background:white;box-shadow:0 15px 65px #16274444;margin:auto'
    d.innerHTML=`<style>
      .tripbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}
      .tripbar input,.tripbar select{padding:9px;border-radius:8px;border:1px solid #c9d4df;font:inherit;max-width:100%}
      .tripline{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:6px;text-align:left;width:100%;padding:11px 4px;background:white;border:0;border-bottom:1px solid #e4eaf0;color:inherit;font:inherit}
      button.tripline:hover{background:#eef6ff}
    </style>
    <div class="tripbar"><strong style="font-size:19px;flex:1">Attendance &amp; travel</strong><button class="btn sec" id="exitTrip">Close</button></div>
    <div class="tripbar"><input aria-label="Date" type="date"><select aria-label="Employee"><option value="">All employees</option></select><span role="status"></span></div>
    <div id="tripMap" style="height:36vh;min-height:230px;border-radius:12px;background:#eef3fa"></div>
    <p style="font-size:13px;margin:10px 0">A · Clock-in &nbsp; T · Last trip position &nbsp; | &nbsp; Select an employee for routes and rates. Times in IST.</p>
    <div id="tripDetail"></div>
    <form class="tripbar" hidden><label><input type="checkbox"> Allow trips</label>
    ${['bike','car','other'].map(v=>`<label>${v} ₹/km <input required type="number" min="0" max="10000" step=".01" name="${v}" style="width:85px"></label>`).join('')}
    <button class="btn pri">Save rates</button><small>Applies to new trips</small></form>
    <div class="tripline"><b>Employee</b><b>In</b><b>km</b><b>TA</b></div><div id="tripRows"></div>`
    document.body.append(d)
    const q=x=>d.querySelector(x), date=q('[type=date]'), select=q('select'), form=q('form'), status=q('[role=status]')
    date.value=S.ad||TODAY
    form.hidden=false;form.style.display='none'
    d.showModal()
    let map, layers=[], seq=0, fit=true, edited=null
    const timer=setInterval(()=>{if(!document.hidden && date.value===TODAY) load()},30000)
    q('#exitTrip').onclick=()=>d.close()
    d.onclose=()=>{seq++;clearInterval(timer);d.remove()}
    function choose(id) { if (String(id)===select.value && edited===Number(id)) return; select.value=String(id); edited=null; fit=true; form.style.display='none';load() }
    select.onchange=()=>choose(select.value)
    date.onchange=()=>{fit=true;load()}
    form.onsubmit=async e=>{
      e.preventDefault()
      const emp=edited
      if (!emp || emp!==Number(select.value)) return
      const rates=Object.fromEntries(['bike','car','other'].map(v=>[v,Math.round(form.elements[v].valueAsNumber*100)]))
      try {
        await lapi('POST','/api/trips/policy',{emp,enabled:q('[type=checkbox]').checked,...rates})
        status.textContent='Rates saved'
      } catch(err){status.textContent=err.message}
    }
    async function load(){
      const id=++seq
      if (!LV.ok || !LV.me) { d.close(); return }
      status.textContent='Updating…'
      try {
        const {rows,key}=await lapi('GET','/api/trips/report?day='+date.value+'&emp='+select.value)
        if (id!==seq) return
        if (!rows.length) { status.textContent='No employees found' }
        if (!select.value) select.replaceChildren(new Option('All employees',''),...rows.map(r=>new Option(r.name,r.id)))
        q('#tripRows').replaceChildren(...rows.map(r=>{
          const b=document.createElement('button')
          b.className='tripline'
          const live=r.last&&!r.last.ended&&Date.now()-r.last.t<120000
          b.innerHTML=`<span>${h(r.name)}${r.last?`<br><small>${live?'● Live':'Last fix'} · ${time(r.last.t)}</small>`:''}</span><span>${r.punch?time(r.punch):'—'}</span><span>${km(r.metres)}</span><span>${money(r.paise)}</span>`
          b.onclick=()=>choose(r.id)
          return b
        }))
        const one=select.value&&rows[0]
        if (!one) { edited=null; form.style.display='none' }
        q('#tripDetail').textContent=one?(one.routes||[]).map(r=>r.vehicle+' · '+km(r.metres)+' km at '+money(r.rate)+'/km').join('  |  '):''
        if(one && edited!==one.id){
          edited=one.id
          form.hidden=false;form.style.display='flex'
          q('[type=checkbox]').checked=!!one.enabled
          for(const v of ['bike','car','other']) form.elements[v].value=(one[v]||0)/100
        }
        status.textContent='Updated '+time(Date.now())
        const g=await maps(key)
        if(id!==seq)return
        map ||= new g.Map(q('#tripMap'),{center:{lat:20.59,lng:78.96},zoom:5,streetViewControl:false})
        layers.forEach(l=>l.setMap(null));layers=[]
        const bounds=new g.LatLngBounds()
        function pin(p,label,title){
          if (!p || !Number.isFinite(p.lat)||!Number.isFinite(p.lng)) return
          const position={lat:p.lat,lng:p.lng}
          bounds.extend(position)
          const marker=new g.Marker({map,position,label,title})
          marker.addListener('click',()=>{status.textContent=title+' · '+p.lat.toFixed(5)+', '+p.lng.toFixed(5)})
          layers.push(marker)
        }
        for(const r of rows){
          if(r.punch) pin(r,'A',r.name+' · In '+time(r.punch))
          if(r.last) pin(r.last,'T',r.name+' · GPS '+time(r.last.t))
          for(const route of r.routes||[]){
            route.points.forEach(p=>bounds.extend(p))
            layers.push(new g.Polyline({map,path:route.points,strokeColor:'#1260ce',strokeWeight:4}))
          }
        }
        if(fit&&!bounds.isEmpty()){
          map.fitBounds(bounds,45)
          g.event.addListenerOnce(map,'idle',()=>{if(map.getZoom()>17)map.setZoom(17)})
          fit=false
        }
      } catch(e){if(id===seq)status.textContent=e.message}
    }
    load()
  }
})()
