'use strict';
// GATE-06B.3A: transient site selection and camera-projected ground markings.
// The model remains the sole owner of purchases, deadlines and completed art.
const ParkInfrastructurePanel=(()=>{
 const ns='http://www.w3.org/2000/svg';
 const number=n=>n.toLocaleString('en-US'),money=n=>'$'+number(n);
 const units=Object.freeze({parking:['parking space','parking spaces'],coach:['coach bay','coach bays'],port:['passenger berth','passenger berths'],security_checkpoint:['screening lane','screening lanes']});
 const messages=Object.freeze({'unknown-site':'Site unavailable.','linked-site':'Included with the associated car park.','already-owned':'Already owned.','dependency':'Complete the required infrastructure first.','insufficient-funds':'Insufficient funds.','payment-failed':'Payment failed.','invalid-construction-time':'Construction cannot start at this time.'});
 function parent(I,site){return site?.parkingSiteId?I.siteFor(site.parkingSiteId):site??null}
 function dryFootprint(site){const f=site.footprint;return site.type==='port'?{...f,minX:Math.max(f.minX,site.quayX+1)}:f}
 function capacity(site){const u=units[site.type];return number(site.capacity)+(u?' '+u[site.capacity===1?0:1]:' future capacity')}
 function create({doc,$,I,scene,canvas,getPark,getParkingStats=null,allowed,overWorld,layout,onPurchase=()=>{},notify=()=>{},invalidate=()=>{}}){
  const svg=$('transport-site-overlay'),tip=$('transport-site-hover'),panel=$('transport-site-panel'),toggle=$('transport-site-test'),buy=$('transport-site-buy');
  const set=(id,value)=>{const n=$(id);if(n.textContent!==value)n.textContent=value};
  const node=(tag,attrs={})=>{const el=doc.createElementNS(ns,tag);for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));return el};
  const world=node('g'),groups=new Map();
  svg.append(world);
  // Compile map-defined groups once; linked outlines only appear on emphasis.
  for(const site of I.sites){
   const g=node('g',{'data-site':site.id,'data-state':'unpurchased'});
   const rect=(f,linked=false)=>node('rect',{x:f.minX,y:f.minZ,width:f.maxX-f.minX,height:f.maxZ-f.minZ,'vector-effect':'non-scaling-stroke',class:linked?'linked':'parcel'});
   g.append(rect(dryFootprint(site)));
   for(const f of I.footprints(site.id).slice(1))g.append(rect(f,true));
   world.append(g);groups.set(site.id,g);
  }
  let hovered=null,selected=null,test=false,lastPark=null,lastCount=-1,lastCompleted=null,lastCamera='',lastPanelTime=-Infinity,lastHoverPoint=null;
  function emphasis(){for(const [id,g] of groups)g.setAttribute('data-emphasis',id===selected?.id?'selected':id===hovered?.id?'hover':'none')}
  function clearHover(){lastHoverPoint=null;tip.hidden=true;if(hovered){hovered=null;emphasis();invalidate()}}
  function close(){panel.hidden=true;if(selected){selected=null;emphasis();invalidate()}}
  function reset(){close();clearHover();test=false;toggle.checked=false;lastPark=null;lastCount=-1;lastCompleted=null;lastCamera='';lastPanelTime=-Infinity;svg.setAttribute('hidden','')}
  function hit(p){if(!p||!allowed())return null;const w=scene.pick(p.x,p.y);return w?parent(I,I.siteAt(w.x,w.z)):null}
  const parkingOperational=site=>site.type==='parking'&&!!getParkingStats?.(site.id);
 const operationalSite=site=>site.operationalOnCompletion===true||parkingOperational(site);
 function hoverText(){
   if(!hovered||!lastHoverPoint||hovered===selected){tip.hidden=true;return}
   const park=getPark(),state=I.status(park,hovered.id),quote=I.quote(park,hovered.id);
   set('transport-hover-name',hovered.label);
   set('transport-hover-detail',state.state==='unpurchased'?capacity(hovered)+' · '+money(quote.price):state.state==='under-construction'?'Under construction · '+Math.ceil(state.remaining)+' park min':parkingOperational(hovered)?'Built · operational parking':hovered.operationalOnCompletion?'Built · ready for screening':'Built · activation pending');
   tip.dataset.affordable=String(quote.affordable===true||state.state!=='unpurchased');
   tip.hidden=false;
   const r=canvas.getBoundingClientRect(),p=lastHoverPoint,half=Math.min(120,r.width/2);
   const x=Math.max(r.left+half,Math.min(r.right-half,p.x)),y=Math.max(r.top+tip.offsetHeight+10,p.y-12);
   tip.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)';
  }
  function move(p){
   if(!allowed()||!overWorld(p)){clearHover();return false}
   const site=hit(p);if(!site){clearHover();return false}
   lastHoverPoint=p;
   if(hovered!==site){hovered=site;emphasis();invalidate()}
   hoverText();return true;
  }
  function syncMarkers(){
   const park=getPark(),count=park.transportSites?.length??0,completed=I.completedAssets(park);
   if(park===lastPark&&count===lastCount&&completed===lastCompleted)return;
   lastPark=park;lastCount=count;lastCompleted=completed;
   for(const site of I.sites)groups.get(site.id).setAttribute('data-state',I.status(park,site.id).state);
  }
  function refresh(){
   if(!selected||!allowed())return;
   const park=getPark(),state=I.status(park,selected.id),quote=I.quote(park,selected.id),unpurchased=state.state==='unpurchased',operational=operationalSite(selected),parking=getParkingStats?.(selected.id);
   panel.dataset.state=state.state;
   set('transport-site-name',selected.label);set('transport-site-capacity',capacity(selected)+(operational?(state.state==='completed'?' · Installed':' · Opens after construction'):' · future capacity'));
   set('transport-site-price',money(quote.price));$('transport-site-price').dataset.affordable=String(quote.affordable||!unpurchased);
   set('transport-site-duration',number(selected.constructionMinutes)+' park min');
   set('transport-site-status',unpurchased?'Unpurchased':state.state==='under-construction'?'Under construction':'Completed');
   $('transport-site-progress').hidden=state.state!=='under-construction';
   $('transport-site-meter').value=Math.round(state.progress*100);
   set('transport-site-remaining',Math.round(state.progress*100)+'% · '+Math.ceil(state.remaining)+' park min remaining'+(park.speed===0?' · Paused':''));
   $('transport-site-test-row').hidden=!unpurchased||operational;toggle.checked=test;buy.hidden=!unpurchased;buy.disabled=!unpurchased||(!operational&&!test)||!quote.ok;
   set('transport-site-buy','Purchase · '+money(quote.price));
   set('transport-site-message',operational?(!unpurchased?(state.state==='completed'?'Installed. Screens visitors when the park is open.':'The wall remains closed until construction completes.'):!quote.ok?(messages[quote.reason]??'Purchase unavailable.'):'Purchase adds a screening lane after construction. Screening time: '+number(selected.screenSeconds)+' sec.') : !unpurchased?(state.state==='completed'?'Construction complete. Transport activation is a later phase.':'Progress follows the park clock. Transport activation is a later phase.') : !quote.ok?(messages[quote.reason]??'Purchase unavailable.') : !test?'Enable test purchases to try construction before transport activation.':'Playtest purchase spends real park cash. This site will not increase transport capacity yet.');
   if($('transport-site-parking')){
    $('transport-site-parking').hidden=!parking?.operational;
    if(parking?.operational){
     set('transport-site-parking-count',parking.occupied+' / '+parking.capacity);
     $('transport-site-parking-meter').max=Math.max(1,parking.capacity);
     $('transport-site-parking-meter').value=parking.occupied;
     set('transport-site-parking-detail',parking.parked+' parked · '+parking.incoming+' incoming · '+parking.departing+' departing · '+parking.available+' free');
     set('transport-site-parking-passengers',number(parking.passengers)+' passengers unloaded this session');
    }
   }
   if(parking){
    set('transport-site-capacity',capacity(selected)+' · '+(state.state==='completed'?parking.capacity+' ordinary spaces active':'Opens after construction'));
    set('transport-site-status',state.state==='completed'?(parking.operational?'Operational':'Unavailable'):unpurchased?'Unpurchased':'Under construction');
    set('transport-site-message',!quote.ok&&unpurchased?(messages[quote.reason]??'Purchase unavailable.'):unpurchased?'Adds real parking capacity and a linked pedestrian bridge.':state.state==='completed'?'Cars use available reserved stalls. Visitors walk to the main entrance.':'Parking and bridge activate together after construction.');
   }
   panel.hidden=false;syncMarkers();
  }
  function select(site){
   const target=parent(I,site);if(!target||!allowed())return false;
   selected=target;clearHover();emphasis();lastPanelTime=-Infinity;refresh();layout(panel);$('transport-site-close').focus({preventScroll:true});invalidate();return true;
  }
  function purchase(){
   if(!selected||!allowed()||(!operationalSite(selected)&&!test)||I.status(getPark(),selected.id).state!=='unpurchased')return false;
   const result=I.purchase(getPark(),selected.id);
   if(!result.ok){notify(messages[result.reason]??'Purchase unavailable.');refresh();return false}
   refresh();onPurchase(result);notify(selected.label+' · Construction started');invalidate();return true;
  }
  toggle.addEventListener('change',()=>{test=toggle.checked===true;refresh();invalidate()});
  buy.addEventListener('click',purchase);$('transport-site-close').addEventListener('click',close);
  function validate(){if(!allowed()){clearHover();close();svg.setAttribute('hidden','')}}
  function paint(now=0){
   if(!allowed()){validate();return}
   syncMarkers();
   // Match the patrol overlay's affine projection; only rewrite the camera transform when it changes.
   const r=canvas.getBoundingClientRect();
   if(!r.width||!r.height){svg.setAttribute('hidden','');return}
   const project=scene.projector(r),a=project(0,.08,0),b=project(1,.08,0),c=project(0,.08,1);
   if(!a||!b||!c){svg.setAttribute('hidden','');return}
   const matrix=[b.x-a.x,b.y-a.y,c.x-a.x,c.y-a.y,a.x-r.left,a.y-r.top];
   if(!matrix.every(Number.isFinite)){svg.setAttribute('hidden','');return}
   const signature=[r.left,r.top,r.width,r.height,...matrix].join('|');
   if(signature!==lastCamera){
    lastCamera=signature;svg.style.left=r.left+'px';svg.style.top=r.top+'px';svg.style.width=r.width+'px';svg.style.height=r.height+'px';
    svg.setAttribute('viewBox','0 0 '+r.width+' '+r.height);world.setAttribute('transform','matrix('+matrix.join(' ')+')');if(selected)layout(panel);
   }
   svg.removeAttribute('hidden');
   if(now-lastPanelTime>=250){lastPanelTime=now;if(selected)refresh();if(hovered)hoverText()}
  }
  return {hit,move,clearHover,close,reset,select,purchase,refresh,validate,paint,get selected(){return selected},get hovered(){return hovered}};
 }
 return {create,parent,dryFootprint,capacity};
})();
if(typeof module!=='undefined')module.exports=ParkInfrastructurePanel;
