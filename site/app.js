/* Giappone 2027 · page logic. The itinerary lives in trip.js. */
{
const T=window.TRIP;
const BASES=T.bases,KS=T.kinds,MODE=T.modes,BUS=T.busRoute,DAYS=T.days,FLIGHTS=T.flights,TODO=T.todo,IDEAS=T.ideas,APPS=T.apps,STN=T.stations,WL=T.waterLabels;
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const now=new Date(),TODAY=new Date(now.getFullYear(),now.getMonth(),now.getDate());
const dateOf=d=>new Date(d.y,d.m-1,d.d);
const dayDiff=(a,b)=>Math.round((b-a)/864e5);
const mins=t=>{const m=/(\d{1,2}):(\d{2})/.exec(t||"");return m?(+m[1])*60+(+m[2]):null};
const dur=m=>`${Math.floor(m/60)} h ${String(m%60).padStart(2,"0")}`;
const gmaps=(n,city)=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(n+" "+city);
const links=l=>(l||[]).map(([a,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(a)} ↗</a>`).join("");
let store={};try{store=JSON.parse(localStorage.getItem("giappone27")||"{}")}catch(e){}
const save=()=>{try{localStorage.setItem("giappone27",JSON.stringify(store))}catch(e){}};
const legCoords=k=>(GEO&&GEO.legs[k])||null;
const mq=(s,d)=>gmaps(s.g||(s.j&&!/[a-z]/i.test(s.j)?s.j:s.n),d.city.split(" ")[0]);
let GEO=null,map=null,cur="viaggio",sel=-1,dayLayer=null,ideaLayer=null,railLayers=[],markers=[],showRail=true,showIdea=false;

/* ---------- header and line ---------- */
{
 document.title=T.title;$("#title").textContent=T.title;$("#subtitle").textContent=T.subtitle;
 const last=DAYS[DAYS.length-1],dep=dateOf(DAYS[0]),ret=new Date(last.y,last.m-1,last.d+(last.fly==="back"?1:0)),n=dayDiff(TODAY,dep),total=dayDiff(dep,ret)+1;
 let a;
 if(n>1)a=`Partenza tra ${n} giorni`;else if(n===1)a="Si parte domani";else if(n===0)a="Si parte oggi";
 else if(TODAY<=ret)a=`Giorno ${1-n} di ${total}`;else a="Bentornati";
 const bl=Object.values(BASES).map((b,i)=>i?`${b.city.split(/[\s·]/)[0]} ${b.nights}`:`${b.city} ${b.nights} ${b.nights>1?"notti":"notte"}`).join(" · ");
 $("#facts").innerHTML=`<span class="chip">${esc(a)}</span><span class="chip soft">${esc(bl)}</span>`;
}
const chips=[{id:"viaggio",code:"",num:"全",nm:"Viaggio",ct:"tutto",c:"fl"}].concat(DAYS.map(d=>({id:d.id,code:d.code,num:String(d.d).padStart(2,"0"),nm:`${d.dow} ${d.d}`,ct:d.city,c:d.c,today:+dateOf(d)===+TODAY})));
$("#line").innerHTML=chips.map((c,i)=>`<button type="button" class="st${i===0?" gap":""}" data-id="${c.id}" style="--c:var(--${c.c})"${c.today?' data-today="1"':""}>${c.today?'<span class="today">Oggi</span>':""}<span class="code">${c.code?`<b>${c.code}</b>`:""}<i>${c.num}</i></span><span class="nm">${esc(c.nm)}</span><span class="ct">${esc(c.ct)}</span></button>`).join("");

/* ---------- side panel ---------- */
function flightHTML(f){
 const u=s=>{const[dep,dz,dd,arr,az,ad]=[s[2],s[3],s[4],s[5],s[6],s[7]];return[dd*1440+mins(dep)-dz*60,ad*1440+mins(arr)-az*60]};
 const T=f.s.map(u),start=T[0][0],end=T[T.length-1][1],tot=end-start;
 let bar="",rows="";
 f.s.forEach((s,i)=>{
  if(i){const w=T[i][0]-T[i-1][1];bar+=`<span class="w" style="width:${w/tot*100}%"></span>`;rows+=`<li class="w"><span>scalo a ${s[0]}</span><span>${dur(w)}</span></li>`}
  const fm=T[i][1]-T[i][0];bar+=`<span class="f" style="width:${fm/tot*100}%;${i?"border-left:2px solid var(--bg)":""}"></span>`;
  rows+=`<li><span><b>${s[0]} ${s[2]}</b> → <b>${s[1]} ${s[5]}</b>${s[7]>s[4]?" <small>+1</small>":""}</span><span>${dur(fm)}</span></li>`});
 return `<div class="fl"><h4>${esc(f.h)} · ${dur(tot)}</h4><div class="bar">${bar}</div><ul class="segs">${rows}</ul></div>`;
}
function flightSpan(f){const u=(t,z,d)=>d*1440+mins(t)-z*60,s=f.s;return u(s[s.length-1][5],s[s.length-1][6],s[s.length-1][7])-u(s[0][2],s[0][3],s[0][4])}
function flightsTitle(){const h=[FLIGHTS.out,FLIGHTS.back].filter(Boolean).map(f=>Math.round(flightSpan(f)/60));return h.length===2&&h[0]===h[1]?`Voli: circa ${h[0]} ore per tratta`:`Voli: circa ${h.join(" e ")} ore`}
function todoHTML(){
 return TODO.map(t=>{
  const on=store["t_"+t.id]??!!t.ok;
  let w=t.w?`<span class="when">${esc(t.w)}</span>`:"";
  if(t.o&&!t.ok){const od=new Date(t.o[0],t.o[1]-1,t.o[2]),dd=dayDiff(TODAY,od);w=`<span class="when">${dd>0?`apre il ${t.o[2]}/${t.o[1]}, tra ${dd} ${dd===1?"giorno":"giorni"}`:`prenotazione aperta dal ${t.o[2]}/${t.o[1]}`}</span>`}
  return `<li><label><input type="checkbox" data-t="${t.id}"${on?" checked":""}><span>${esc(t.t)}${t.ok?" ✓":""}<small>${w}${w&&t.x?" · ":""}${esc(t.x||"")}${t.l?` <a href="${esc(t.l)}" target="_blank" rel="noopener">link ↗</a>`:""}</small></span></label></li>`}).join("");
}
function overview(){
 const open=TODO.filter(t=>!(store["t_"+t.id]??!!t.ok)).length;
 const days=DAYS.map(d=>{const pins=d.s.filter(s=>s.p&&s.k!=="駅"&&s.k!=="宿"&&s.k!=="空").slice(0,4).map(s=>s.n.replace(/[()?]/g,""));
  return `<li><button type="button" data-go="${d.id}" style="--c:var(--${d.c})"><span class="mini"><b>${d.code}</b><i>${String(d.d).padStart(2,"0")}</i></span><span><b>${d.dow} ${d.d} ${d.m===12?"dic":"gen"} · ${esc(d.city)}</b><small>${esc(d.fly==="out"?"Voli Cagliari → Tokyo":pins.join(", "))}</small></span></button></li>`}).join("");
 const W=["zero","una","due","tre","quattro","cinque","sei","sette","otto","nove","dieci","undici","dodici","tredici","quattordici","quindici"];
 const nb=Object.keys(BASES).length,nn=Object.values(BASES).reduce((a,b)=>a+b.nights,0);
 const cap=t=>t[0].toUpperCase()+t.slice(1);
 return `<h2>${cap(W[nb]||String(nb))} ${nb===1?"base":"basi"}, ${W[nn]==="una"?"una notte":`${W[nn]||nn} notti`}</h2>
 <p class="meta">${esc(T.intro||"")}</p>
 <table><thead><tr><th>Base</th><th>Date</th><th style="text-align:right">Notti</th></tr></thead><tbody>
 ${Object.entries(BASES).map(([k,b])=>`<tr><td><b>${esc(b.city)}</b><br><span class="jp">${esc(b.n)}</span></td><td style="white-space:nowrap">${esc(b.when)}</td><td class="n">${b.nights}</td></tr>`).join("")}
 </tbody></table>
 <h3>${flightsTitle()}</h3>${flightHTML(FLIGHTS.out)}${flightHTML(FLIGHTS.back)}
 <h3>Giorno per giorno</h3><ul class="days">${days}</ul>
 <h3>Da prenotare e da fare: ${open} aperti</h3><ul class="todo">${todoHTML()}</ul>
 <h3>Idee ancora da piazzare</h3>
 <label class="tog"><input type="checkbox" id="ideaChk"${showIdea?" checked":""}> Mostra le idee sulla mappa</label>
 <ul class="ideas">${IDEAS.map((d,i)=>`<li><div class="nmrow"><b>${esc(d.n)}</b>${d.j?`<span class="jp">${esc(d.j)}</span>`:""}${d.p?` <a href="#" data-idea="${i}" class="jp">sulla mappa</a>`:""}</div>${d.x?`<p class="x">${esc(d.x)}</p>`:""}${d.l?`<div class="tags">${links(d.l)}</div>`:""}</li>`).join("")}</ul>
 <h3>App e siti utili</h3>
 <ul class="apps">${APPS.map(a=>`<li>${a[2]?`<a href="${esc(a[2])}" target="_blank" rel="noopener"><b>${esc(a[0])}</b></a>`:`<b>${esc(a[0])}</b>`} · ${esc(a[1])}</li>`).join("")}</ul>
 <h3>Legenda</h3>
 <div class="legend">${Object.entries(KS).map(([k,v])=>`<span><span class="k">${k}</span>${v}</span>`).join("")}</div>
 <div class="legend"><span><svg width="34" height="8"><line x1="0" y1="4" x2="34" y2="4" stroke="var(--tk)" stroke-width="4"/></svg>treno, sul binario reale</span><span><svg width="34" height="8"><line x1="0" y1="4" x2="34" y2="4" stroke="var(--tk)" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/></svg>a piedi, metro o bus</span><span><span class="k" style="border-style:dashed">?</span>da decidere</span><span>≈ posizione indicativa</span></div>
 <p class="src">Mappa: 出典「国土数値情報（鉄道データ・行政区域データ）」（国土交通省）を加工して作成 · dataofjapan/land · Natural Earth · GLWD (WWF). Posizioni con ≈ e percorso del pullman sono indicativi.</p>`;
}
function dayHTML(d){
 const i=DAYS.indexOf(d);
 let n=0,html="";
 const W0=6*60,W1=24*60,pos=m=>(Math.min(Math.max(m,W0),W1)-W0)/(W1-W0)*100;
 const r=mins(d.rise),st=mins(d.set);
 const night="color-mix(in srgb,var(--fj) 30%,var(--ink))",day="color-mix(in srgb,var(--fj) 18%,var(--bg))";
 let sky="";
 if(st!=null){const a=r!=null?pos(r):0,b=pos(st);sky=`background:linear-gradient(90deg,${r!=null?`${night} 0,${night} ${a-2}%,${day} ${a+2}%,`:`${day} 0,`}${day} ${b-2}%,${night} ${b+2}%,${night} 100%)`}
 let ticks="";
 d.s.forEach(s=>{
  if(s.p)n++;
  if(s.to)html+=`<li class="leg" style="--c:var(--${d.c})"><span></span><i class="${s.to.leg?"":"d"}"></i><span>${esc(MODE[s.to.m]||"")} · ${esc(s.to.x)}</span></li>`;
  const m=mins(s.t);
  if(m!=null&&s.p&&st!=null)ticks+=`<span class="tk" style="left:${pos(m)}%">${n}</span>`;
  html+=`<li class="stop${s.p?"":" np"}" ${s.p?`data-i="${n-1}" tabindex="0"`:""} style="--c:var(--${d.c})"><span class="tm">${esc(s.t||"")}${s.t2?`<small>${esc(s.t2)}</small>`:""}</span><span class="num">${s.p?n:"·"}</span><div><div class="nmrow"><b>${esc(s.n)}${s.ap?' <span title="posizione indicativa" class="jp">≈</span>':""}</b>${s.j?`<span class="jp">${esc(s.j)}</span>`:""}<span class="k" title="${esc(KS[s.k]||"")}">${s.k}</span></div>${s.x?`<p class="x">${esc(s.x)}</p>`:""}<div class="tags">${s.ok?'<span class="tag ok">Prenotato ✓</span>':""}${s.q?'<span class="tag q">da decidere</span>':""}${s.p?`<a href="${esc(mq(s,d))}" target="_blank" rel="noopener">Google Maps ↗</a>`:""}${links(s.l)}</div></div></li>`;
 });
 const h=d.hotel&&BASES[d.hotel];
 const hours=[6,9,12,15,18,21,24].map(x=>`<span style="left:${pos(x*60)}%">${String(x).padStart(2,"0")}</span>`).join("");
 return `<div class="dhead" style="--c:var(--${d.c})"><span class="code"><b>${d.code}</b><i>${String(d.d).padStart(2,"0")}</i></span><div><h2>${esc(d.full)}</h2><p class="meta">${esc(d.city)}${d.s.filter(s=>s.p).length?` · ${n} tappe sulla mappa`:""}</p></div></div>
 ${st!=null?`<div class="sky" style="${sky};--c:var(--${d.c})">${ticks}</div><div class="hours">${hours}</div><p class="sun">${r!=null?`Alba ${d.rise} · tramonto`:"Tramonto"} ${d.set}</p>`:""}
 ${d.fly?flightHTML(FLIGHTS[d.fly]):""}
 ${h?`<button type="button" class="stay" data-base="${d.hotel}"><span class="base" style="position:relative">宿</span><span><b>${esc(h.n)}</b><br><span class="jp">${esc(h.x)}</span></span></button>`:""}
 <ol class="stops">${html}</ol>
 ${d.notes?`<div class="notes">${d.notes.map(t=>`<p>${esc(t)}</p>`).join("")}</div>`:""}
 <div class="nav2">${i>0?`<button type="button" data-go="${DAYS[i-1].id}">← ${DAYS[i-1].dow} ${DAYS[i-1].d}</button>`:`<button type="button" data-go="viaggio">← Viaggio</button>`}${i<DAYS.length-1?`<button type="button" data-go="${DAYS[i+1].id}">${DAYS[i+1].dow} ${DAYS[i+1].d} →</button>`:`<button type="button" data-go="viaggio">Viaggio →</button>`}</div>`;
}

/* ---------- map ---------- */
function ll(c){return [c[1],c[0]]}
function initMap(){
 map=L.map("map",{minZoom:4,maxZoom:17,zoomSnap:.25,zoomDelta:.5,wheelPxPerZoomLevel:90,attributionControl:true}).setView([35.2,137.6],6.5);
 map.createPane("base").style.zIndex=350;map.createPane("rails").style.zIndex=380;
 map.attributionControl.setPrefix(false).addAttribution("© MLIT 国土数値情報 · Natural Earth · GLWD");
 const land=GEO.land.map(p=>p.map(r=>r.map(ll)));
 L.polygon(land,{className:"g-land",pane:"base",interactive:false,smoothFactor:1}).addTo(map);
 L.polygon(GEO.water.map(p=>p.map(r=>r.map(ll))),{className:"g-water",pane:"base",interactive:false}).addTo(map);
 L.polyline(GEO.borders.map(r=>r.map(ll)),{className:"g-pref",pane:"base",interactive:false}).addTo(map);
 const cats={s:[],j:[],m:[],p:[]};GEO.rails.forEach(r=>cats[r.c].push(r.p.map(ll)));
 railLayers=Object.entries(cats).map(([c,ls])=>({c,layer:L.polyline(ls,{className:"g-r"+c,pane:"rails",interactive:false,smoothFactor:1.2})}));
 const lbl=(p,cls,html)=>L.marker(p,{icon:L.divIcon({className:"",html:`<div class="${cls}">${html}</div>`,iconSize:[0,0]}),interactive:false,keyboard:false}).addTo(map);
 GEO.plabels.forEach(p=>lbl([p[0],p[1]],"pl",esc(p[2])));
 WL.forEach(w=>lbl([w[2],w[3]],"wl "+w[4],`${esc(w[0])} ${esc(w[1])}`));
 STN.forEach(s=>lbl([s[2],s[3]],"stn",`${esc(s[1])} <span>${esc(s[0])}</span>`));
 L.marker([35.3606,138.7274],{icon:L.divIcon({className:"fuji",iconSize:[46,34],iconAnchor:[23,30],html:`<svg viewBox="0 0 46 34" width="46" height="34"><path d="M2 32 L18 6 Q23 1 28 6 L44 32 Z" fill="color-mix(in srgb,var(--fj) 55%,var(--ink))"/><path d="M14 13 L18 6 Q23 1 28 6 L32 13 L28 11 L25 14 L22 11 L18 14 Z" fill="#fff"/></svg><span>富士山 3776 m</span>`}),interactive:false,keyboard:false}).addTo(map);
 Object.entries(BASES).forEach(([k,b])=>{
  L.marker(b.p,{icon:L.divIcon({className:"",iconSize:[30,30],iconAnchor:[15,15],html:`<div class="base">宿<span class="lb">${esc(b.city)} <small>${b.nights} ${b.nights>1?"notti":"notte"}</small></span></div>`}),zIndexOffset:500,title:b.n}).addTo(map).bindPopup(`<div class="pop"><b>${esc(b.n)}</b><span class="pj">${esc(b.j)}</span><p>${esc(b.x)}</p><p>${esc(b.when)} · ${b.nights} ${b.nights>1?"notti":"notte"}${b.ap?" · ≈ posizione indicativa":""}</p><a href="${esc(gmaps(b.n,""))}" target="_blank" rel="noopener">Google Maps ↗</a></div>`);
 });
 ideaLayer=L.layerGroup(IDEAS.filter(d=>d.p).map(d=>L.marker(d.p,{icon:L.divIcon({className:"",iconSize:[24,24],iconAnchor:[12,12],html:`<div class="idea">案</div>`}),title:d.n}).bindPopup(`<div class="pop"><b>${esc(d.n)}</b>${d.j?`<span class="pj">${esc(d.j)}</span>`:""}<p>${esc(d.x||"")}${d.ap?" ≈":""}</p>${links(d.l)}</div>`)));
 map.on("zoomend",zoomCls);zoomCls();
 new ResizeObserver(()=>map.invalidateSize()).observe($("#map"));
}
function zoomCls(){
 const z=map.getZoom(),c=map.getContainer().classList;
 c.toggle("zlo",z<8.5);c.toggle("zm",z>=8.5&&z<12);c.toggle("zh",z>=12);c.toggle("zl",z>=15);c.toggle("nolb",z>=11.5&&cur!=="viaggio");
 railLayers.forEach(r=>{const want=showRail&&(r.c==="s"||z>=(r.c==="j"?8:10));if(want&&!map.hasLayer(r.layer))r.layer.addTo(map);if(!want&&map.hasLayer(r.layer))map.removeLayer(r.layer)});
}
function routeOf(d,group,weight){
 const C="r-"+d.c,pts=[];
 let prev=d.start?BASES[d.start].p:null;
 const dot=(a,b)=>{if(a&&b&&map.distance(a,b)>60)L.polyline([a,b],{className:C,weight:weight-1,dashArray:"1 7",lineCap:"round",interactive:false}).addTo(group)};
 d.s.forEach(s=>{
  if(!s.p)return;
  const to=s.to||{};
  if(prev){
   const lc=to.leg&&legCoords(to.leg);
   if(lc){dot(prev,lc[0]);L.polyline(lc,{className:C,weight,interactive:false}).addTo(group);dot(lc[lc.length-1],s.p)}
   else if(to.path){L.polyline([prev,...BUS,s.p],{className:C,weight:weight-1,dashArray:"9 7",interactive:false}).addTo(group)}
   else dot(prev,s.p);
  }
  pts.push(s.p);prev=s.p;
 });
 return pts;
}
function drawView(fit){
 if(!map)return;
 if(dayLayer)map.removeLayer(dayLayer);
 dayLayer=L.layerGroup().addTo(map);markers=[];
 const d=DAYS.find(x=>x.id===cur);
 let pts=[];
 if(!d||d.fly==="out"){
  DAYS.forEach(x=>{if(!x.fly||x.fly==="back")routeOf(x,dayLayer,3)});
  (T.overviewLabels||[]).forEach(c=>L.marker(c[2],{icon:L.divIcon({className:"",iconSize:[30,30],iconAnchor:[15,15],html:`<div class="city" style="--c:var(--ky)"><span class="lb">${c[0]} <small>${c[1]}</small></span></div>`}),interactive:false,keyboard:false}).addTo(dayLayer));
  pts=Object.values(BASES).map(b=>b.p);DAYS.forEach(x=>x.s.forEach(s=>{if(s.p)pts.push(s.p)}));
  if(fit)map.flyToBounds(pts,{paddingTopLeft:[30,30],paddingBottomRight:[110,30],duration:.8,maxZoom:8});
 }else{
  pts=routeOf(d,dayLayer,4);
  let n=0;
  d.s.forEach(s=>{if(!s.p)return;const i=n++;
   const m=L.marker(s.p,{icon:L.divIcon({className:"",iconSize:[28,28],iconAnchor:[14,14],html:`<div class="pin" style="--c:var(--${d.c})">${i+1}<span class="lb">${esc(s.n)}</span></div>`}),zIndexOffset:1000-i,title:s.n,keyboard:false}).addTo(dayLayer);
   m.bindPopup(`<div class="pop"><b>${i+1} · ${esc(s.n)}</b>${s.j?`<span class="pj">${esc(s.j)}</span>`:""}${s.t?`<span class="pj">${esc(s.t)}${esc(s.t2||"")}</span>`:""}${s.x?`<p>${esc(s.x)}</p>`:""}${s.ap?"<p>≈ posizione indicativa</p>":""}<a href="${esc(mq(s,d))}" target="_blank" rel="noopener">Google Maps ↗</a></div>`,{autoPanPadding:[20,60]});
   m.on("click",()=>pick(i,false));markers.push(m)});
  if(d.start)pts=pts.concat([BASES[d.start].p]);
  if(fit&&pts.length)map.flyToBounds(pts,{padding:[36,36],duration:.8,maxZoom:15.5});
 }
 zoomCls();
}
function pick(i,fromList){
 sel=i;
 document.querySelectorAll(".stop.sel").forEach(e=>e.classList.remove("sel"));
 const li=document.querySelector(`.stop[data-i="${i}"]`);
 if(li){li.classList.add("sel");if(!fromList)li.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}
 document.querySelectorAll(".pin.on").forEach(e=>e.classList.remove("on"));
 const m=markers[i];
 if(m){const el=m.getElement();el&&el.querySelector(".pin").classList.add("on");
  if(fromList){map.flyTo(m.getLatLng(),Math.max(map.getZoom(),15),{duration:.6});setTimeout(()=>m.openPopup(),650)}}
}

/* ---------- routing ---------- */
function show(id,push){
 if(id!=="viaggio"&&!DAYS.some(d=>d.id===id))id="viaggio";
 cur=id;sel=-1;
 document.querySelectorAll(".st").forEach(b=>{b.setAttribute("aria-current",b.dataset.id===id?"true":"false");if(b.dataset.id===id)b.scrollIntoView({inline:"center",block:"nearest"})});
 const d=DAYS.find(x=>x.id===id);
 $("#side").innerHTML=d?dayHTML(d):overview();
 if(push&&location.hash!=="#"+id)history.replaceState(null,"","#"+id);
 drawView(true);
}
document.addEventListener("click",e=>{
 const go=e.target.closest("[data-go],.st");
 if(go){show(go.dataset.go||go.dataset.id,true);if(go.dataset.go)$("#side").scrollIntoView({block:"start"});return}
 const st=e.target.closest(".stop[data-i]");
 if(st&&!e.target.closest("a")){pick(+st.dataset.i,true);return}
 const b=e.target.closest("[data-base]");
 if(b&&map){const p=BASES[b.dataset.base].p;map.flyTo(p,15,{duration:.6});return}
 const id=e.target.closest("[data-idea]");
 if(id&&map){e.preventDefault();setIdea(true);const p=IDEAS[+id.dataset.idea].p;map.flyTo(p,14,{duration:.6})}
});
document.addEventListener("keydown",e=>{
 const st=e.target.closest&&e.target.closest(".stop[data-i]");
 if(st&&(e.key==="Enter"||e.key===" ")){e.preventDefault();pick(+st.dataset.i,true);return}
 if((e.key==="ArrowRight"||e.key==="ArrowLeft")&&e.target.closest&&e.target.closest(".st")){
  const ids=chips.map(c=>c.id),k=ids.indexOf(cur)+(e.key==="ArrowRight"?1:-1);
  if(k>=0&&k<ids.length){show(ids[k],true);document.querySelector(`.st[data-id="${ids[k]}"]`).focus()}}
});
document.addEventListener("change",e=>{
 if(e.target.dataset.t){store["t_"+e.target.dataset.t]=e.target.checked;save();const h=[...document.querySelectorAll("h3")].find(x=>x.textContent.startsWith("Da prenotare"));if(h)h.textContent=`Da prenotare e da fare: ${TODO.filter(t=>!(store["t_"+t.id]??!!t.ok)).length} aperti`}
 if(e.target.id==="ideaChk")setIdea(e.target.checked);
});
function setIdea(v){showIdea=v;$("#bIdea").setAttribute("aria-pressed",String(v));const c=$("#ideaChk");if(c)c.checked=v;if(map&&ideaLayer){if(v)ideaLayer.addTo(map);else map.removeLayer(ideaLayer)}}
$("#bIdea").onclick=()=>setIdea(!showIdea);
$("#bRail").onclick=()=>{showRail=!showRail;$("#bRail").setAttribute("aria-pressed",String(showRail));if(map)zoomCls()};
$("#bFit").onclick=()=>drawView(true);
window.addEventListener("hashchange",()=>{const h=location.hash.slice(1);if(h&&h!==cur)show(h,false)});

/* ---------- start ---------- */
const todayDay=DAYS.find(d=>+dateOf(d)===+TODAY);
show(location.hash.slice(1)||(todayDay?todayDay.id:"viaggio"),false);
(async()=>{
 const msg=$("#msg");
 try{
  const r=await fetch("geo.json");if(!r.ok)throw new Error(r.status);
  const total=+r.headers.get("Content-Length")||0,rd=r.body.getReader(),parts=[];let got=0;
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;msg.textContent=`Caricamento mappa… ${Math.round(got/1024)} KB${total?` di ${Math.round(total/1024)} KB`:""}`}
  const buf=new Uint8Array(got);let o=0;for(const p of parts){buf.set(p,o);o+=p.length}
  GEO=JSON.parse(new TextDecoder().decode(buf));
  if(typeof L==="undefined")throw new Error("Leaflet");
  initMap();msg.remove();drawView(true);if(showIdea)setIdea(true);
 }catch(err){msg.textContent="La mappa non si è caricata: il programma qui accanto resta completo."}
})();
}
