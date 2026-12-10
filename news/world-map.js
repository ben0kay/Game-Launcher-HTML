'use strict';
const WorldNewsMap=(()=>{
 const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg';
 let countries=[],index=[],data=[],country=null,zoom=1,center=[500,230],coverage=null,region='All',hours=24,loaded=false,loading=false,failed=false,drag=null,dragged=false;
 const create=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
 function svg(tag,attrs){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e}
 function clampCenter(){const w=1000/zoom,h=460/zoom;center=[Math.min(1000-w/2,Math.max(w/2,center[0])),Math.min(460-h/2,Math.max(h/2,center[1]))]}
 function view(){clampCenter();const w=1000/zoom,h=460/zoom;$('world-svg').setAttribute('viewBox',[center[0]-w/2,center[1]-h/2,w,h].join(' '));$('map-zoom-out').disabled=zoom<=1;$('map-zoom-in').disabled=zoom>=4;$('world-svg').classList.toggle('zoomed',zoom>1)}
 function choose(id){country=id||null;$('map-country').value=country||'';draw()}
 function showRegion(){region=$('map-region').value;country=null;zoom=1;center=[500,230];draw()}
 function selection(){return countries.filter(c=>region==='All'||c.region===region)}
 function count(c){return coverage?.byCountry.get(c.id)?.length||0}
 function ranked(){return selection().filter(c=>count(c)>0).sort((a,b)=>count(b)-count(a)||a.name.localeCompare(b.name))}
 function reportLink(a){const l=create('a',a.title);try{const u=new URL(a.url);if(!['http:','https:'].includes(u.protocol))return create('span',a.title);l.href=u.href}catch{return create('span',a.title)}l.target='_blank';l.rel='noopener noreferrer';return l}
 function renderList(){const out=$('map-reports');out.replaceChildren();const selected=countries.find(c=>c.id===country);$('map-selection').textContent=selected?selected.name+' · '+count(selected)+' reports':'Top news locations';$('map-clear').hidden=!selected;
 if(selected){
  const articles=coverage?.byCountry.get(selected.id)||[];
  const note=create('p','Country mentioned in headline; not necessarily the event location.','map-disclaimer');out.append(note);
  for(const a of articles.slice(0,35)){const row=create('div',undefined,'map-report');row.append(create('div',a.source+' · '+new Date(a.publishedAt).toLocaleString(),'map-meta'),reportLink(a));out.append(row)}
  if(articles.length>35)out.append(create('p','Showing 35 of '+articles.length+' matching reports.','map-disclaimer'));
  if(!articles.length)out.append(create('p','No matching headline mentions in this time range.','map-disclaimer'));
 }else{
  for(const c of ranked().slice(0,20)){const b=create('button',undefined,'map-rank');b.type='button';b.append(create('span',c.name),create('strong',String(count(c))));b.onclick=()=>choose(c.id);out.append(b)}
  if(!ranked().length)out.append(create('p','No country mentions match these filters.','map-disclaimer'));
 }}
 function draw(){if(!loaded)return;coverage=geoCoverage(data,index,hours);const allowed=selection(), ids=new Set(allowed.map(c=>c.id));if(country&&!ids.has(country))country=null;
 const mapped=coverage.eligible.filter(a=>coverage.mapped.has(a.url)).length;
 $('map-stat').textContent=mapped+' / '+coverage.eligible.length+' reports mention a mapped country · '+ranked().length+' active locations'+(region==='All'?'':' in '+region);
 const options=$('map-country');options.replaceChildren();const any=create('option','All locations');any.value='';options.append(any);for(const c of allowed.slice().sort((a,b)=>a.name.localeCompare(b.name))){const o=create('option',c.name+' ('+count(c)+')');o.value=c.id;options.append(o)}options.value=country||'';
 const land=$('world-land'), pins=$('world-pins');land.replaceChildren();pins.replaceChildren();const peak=Math.max(1,...allowed.map(count));
 for(const c of countries){if(!c.path)continue;const n=count(c), on=ids.has(c.id), path=svg('path',{d:c.path,fill:!on?'#15212c':c.id===country?'#76b9ae':n?'#285d66':'#203649',stroke:'#0e202d','stroke-width':.6,'fill-rule':'evenodd','vector-effect':'non-scaling-stroke'});if(on){path.classList.add('map-land');path.addEventListener('click',()=>{if(!dragged)choose(c.id)});path.append(svg('title',{}));path.lastChild.textContent=c.name+' · '+n+' mentions'}land.append(path)}
 for(const c of allowed.filter(c=>count(c)>0||c.id===country).sort((a,b)=>count(b)-count(a))){const n=count(c), r=4+Math.sqrt(n/peak)*11, [x,y]=c.point;const g=svg('g',{transform:'translate('+x+' '+y+')',class:'map-pin'+(c.id===country?' selected':''),role:'button',tabindex:'0','aria-label':c.name+', '+n+' reports'});g.append(svg('circle',{r:r+3,fill:'#91e9d4',opacity:.15}),svg('circle',{r,fill:c.id===country?'#f3cc87':'#83dfc8',stroke:'#0b222e','stroke-width':1.3}));if(n){const t=svg('text',{'text-anchor':'middle','dominant-baseline':'central',fill:'#102631','font-size':Math.max(6,Math.min(11,r)), 'font-weight':800});t.textContent=n;g.append(t)}g.onclick=()=>{if(!dragged)choose(c.id)};g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(c.id);$('map-country').focus()}};const title=svg('title',{});title.textContent=c.name+' · '+n+' reports';g.append(title);pins.append(g)}
 renderList();view();
 }
 async function open(){if(loaded||loading)return;loading=true;failed=false;$('map-stat').textContent='Loading map boundaries…';try{const res=await fetch('news/world-map.json?v=5');if(!res.ok)throw Error('Map file unavailable');countries=await res.json();if(!Array.isArray(countries)||!countries.length)throw Error('Invalid map');index=geoIndex(countries);loaded=true;for(const name of [...new Set(countries.map(c=>c.region))].sort()){const o=create('option',name);o.value=name;$('map-region').append(o)}draw()}catch{failed=true;$('map-stat').textContent='Map unavailable. Close and reopen the map to retry.'}finally{loading=false}}
 function update(articles){data=articles;if(loaded&&!$('map-panel').hidden)draw()}
 function init(){
 $('map-toggle').onclick=()=>{const panel=$('map-panel'),show=panel.hidden;panel.hidden=!show;$('map-toggle').setAttribute('aria-expanded',String(show));$('map-toggle').textContent=show?'Hide world map':'Open world map';if(show){open();draw()}};
 $('map-region').onchange=showRegion;$('map-hours').onchange=()=>{hours=Number($('map-hours').value);draw()};$('map-country').onchange=()=>choose($('map-country').value);$('map-clear').onclick=()=>choose(null);
 $('map-zoom-in').onclick=()=>{zoom=Math.min(4,zoom*1.5);view()};$('map-zoom-out').onclick=()=>{zoom=Math.max(1,zoom/1.5);view()};$('map-reset').onclick=()=>{zoom=1;center=[500,230];view()};
 const el=$('world-svg');el.addEventListener('pointerdown',e=>{dragged=false;if(zoom===1||e.button!==0)return;drag={x:e.clientX,y:e.clientY,c:[...center],id:e.pointerId}});el.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5){dragged=true;el.setPointerCapture(e.pointerId);const rect=el.getBoundingClientRect(),scale=Math.min(rect.width/(1000/zoom),rect.height/(460/zoom));center=[drag.c[0]-dx/scale,drag.c[1]-dy/scale];view()}});for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,()=>{drag=null});el.addEventListener('pointerleave',()=>{if(!dragged)drag=null});
 }
 return {init,update};
})();
