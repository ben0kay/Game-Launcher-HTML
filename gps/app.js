
(() => {
'use strict';
const $=id=>document.getElementById(id), show=(id,v)=>{const el=$(id),s=String(v);if(el.textContent!==s)el.textContent=s};
const rad=x=>x*Math.PI/180, deg=x=>x*180/Math.PI;
const distance=(a,b)=>{const d=rad(b[1]-a[1]),l=rad(b[0]-a[0]);const h=Math.sin(d/2)**2+Math.cos(rad(a[1]))*Math.cos(rad(b[1]))*Math.sin(l/2)**2;return 6371000*2*Math.asin(Math.sqrt(Math.min(1,h)))};
const bearing=(a,b)=>{const l=rad(b[0]-a[0]),p=rad(a[1]),q=rad(b[1]);return (deg(Math.atan2(Math.sin(l)*Math.cos(q),Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(l)))+360)%360};
const fmt=m=>m<1000?Math.round(m)+' m':(m/1000).toFixed(1)+' km';
const feature=(type,coordinates)=>({type:'Feature',properties:{},geometry:{type,coordinates}});
const empty=()=>({type:'FeatureCollection',features:[]});
let map,marker,pin,watch=null,fix=null,anchor=null,heading=null,follow=true,ready=false,dest=null,trail=[],trip=0,route=[],wake=null,voice=false,arrived=false,record=true,first=true,fixTime=0;

let roadPoints=[],segments=[],steps=[],routeLength=0,routeSeconds=0,routeMeters=0,routeProgress=0,stepIndex=-1,guiding=false,roadBusy=false,roadSerial=0,roadController=null,lastRouteRequest=0,lastSearchRequest=0,offSince=0,lastSpoken='',searchBusy=false,fullscreen=false,routeMode='',lastRoadFixTime=0,lastAccuracy=Infinity;
const searchCache=new Map();
 let matchState=NexusRouteMatcher.create(),matchResult=null,visualRouteAlong=null;
 function resetRouteMatch(){matchState=NexusRouteMatcher.create();matchResult=null;visualRouteAlong=null;showMatchState();}
 // Driving camera is a display layer only. Raw coordinates and route matching stay unchanged.
 const driveKey='nexus-gps-drive-v1';
 let drivePrefs={adaptive:true,pitch:38,hud:true},driveSpeed=null,driveSpeedTime=0,driveManual=false,driveHud=false,driveApplied=false,driveOffset=0,driveFrameAt=0,turnAhead=Infinity,driveZoom=null;
 drivePrefs=NexusSettings.read(window,'gps-drive');
 function persistDrive(){NexusSettings.save(window,'gps-drive',drivePrefs)}
 function driveActive(){return drivePrefs.adaptive&&guiding&&routeMode==='car'&&follow&&!driveManual&&watch!==null&&!!fix;}
 function speedZoom(kmh){const stops=[[0,17.8],[30,17.2],[60,16.3],[90,15.5],[120,14.9]];const v=Math.max(0,kmh??0);for(let i=1;i<stops.length;i++){const [a,x]=stops[i-1],[b,y]=stops[i];if(v<=b)return x+(y-x)*(v-a)/(b-a)}return 14.9}
 function targetDriveZoom(kmh,turn){const base=speedZoom(kmh);const approach=Math.max(80,Math.min(280,(kmh??0)*2.4));const t=Number.isFinite(turn)?Math.max(0,Math.min(1,1-turn/approach)):0;return base+(Math.max(base,17.7)-base)*t*t*(3-2*t)}
 function currentDriveSpeed(){return driveSpeedTime&&Date.now()-driveSpeedTime<5000?driveSpeed:null}
 function observeDriveSpeed(c,time){if(c.accuracy>50||!Number.isFinite(c.speed)||c.speed<0)return;const v=Math.min(180,c.speed*3.6);const dt=(time-driveSpeedTime)/1000;driveSpeed=driveSpeed===null||dt>5||dt<=0?v:driveSpeed+(v-driveSpeed)*(1-Math.exp(-dt/1.4));driveSpeedTime=time}
 function refreshDriveUI(){
   const active=driveActive(),speed=currentDriveSpeed();
   const eligible=drivePrefs.hud&&guiding&&routeMode==='car'&&follow&&!driveManual&&watch!==null&&speed!==null;
   driveHud=eligible&&(driveHud?speed>4:speed>=8);
   $('map-shell').classList.toggle('driving-hud',driveHud);
   control('map-drive',drivePrefs.adaptive);
   const title=driveManual?'Adaptive camera paused · tap to resume':'Adaptive driving camera';if($('map-drive').title!==title){$('map-drive').title=title;$('map-drive').setAttribute('aria-label',title)}
   const state=!drivePrefs.adaptive?'Adaptive camera off':driveManual||!follow?'Manual view · re-centre to resume':active?(speed===null?'Driving camera · awaiting reliable speed':'Driving camera active'):'Ready for driving guidance';
   if($('drive-state').textContent!==state)show('drive-state',state);
 }
 function resetDriveCamera(){
   driveApplied=false;driveOffset=0;driveZoom=null;driveFrameAt=0;
   if(map){const p=map.getPadding();if(p.top||p.bottom||p.left||p.right)map.jumpTo({padding:{top:0,bottom:0,left:0,right:0}})}
 }
 // Cache layout reads; ResizeObserver invalidates the target when the HUD changes.
 let driveLayout={height:0,hud:0};
 function measureDriveLayout(){if(!map)return;driveLayout={height:map.getContainer().clientHeight,hud:$('map-shell').querySelector('.map-bottom').offsetHeight};scheduleFrame();}
 function driveTargetOffset(course){const {height,hud}=driveLayout;return $('heading').checked&&course!==null?Math.max(0,Math.min(height*.20,height*.5-hud-42)):0;}
 function driveNeedsFrame(course){if(!driveActive()||!map)return false;const z=map.getZoom(),speed=currentDriveSpeed(),target=speed===null?(driveZoom??Math.max(15,Math.min(18,z))):targetDriveZoom(speed,turnAhead);
   return !driveApplied||Math.abs(z-target)>.004||Math.abs(map.getPitch()-drivePrefs.pitch)>.06||Math.abs((map.getPadding().top||0)-driveTargetOffset(course)*2)>.6;}
 function driveView(point,course,now,force=false,zoom){
   if(document.hidden||!map||!point)return;
   const active=driveActive(),bearingValue=$('heading').checked?(course??0):0;
   if(!active){
     const had=driveApplied;
     if(had)resetDriveCamera();
     if(force||had){const options={center:point,zoom:zoom??map.getZoom(),bearing:bearingValue,pitch:$('tilt').checked?45:0};if(smoothEnabled)map.jumpTo(options);else map.easeTo({...options,duration:400})}
     return;
   }
   const speed=currentDriveSpeed(),dt=driveFrameAt?Math.max(0,Math.min(1000,now-driveFrameAt)):100;driveFrameAt=now;
   const oldZoom=map.getZoom(),oldPitch=map.getPitch(),oldPadding=map.getPadding();
   const desiredZoom=speed===null?(driveZoom??Math.max(15,Math.min(18,oldZoom))):targetDriveZoom(speed,turnAhead);
   driveZoom=desiredZoom;
   const alpha=1-Math.exp(-dt/850),pitchAlpha=1-Math.exp(-dt/550);
   const desiredPitch=drivePrefs.pitch;
   const offset=driveTargetOffset(course);
   const z=Math.abs(desiredZoom-oldZoom)<.003?desiredZoom:oldZoom+(desiredZoom-oldZoom)*alpha;
   const pitch=Math.abs(desiredPitch-oldPitch)<.05?desiredPitch:oldPitch+(desiredPitch-oldPitch)*pitchAlpha;
   const top=offset*2,oldTop=oldPadding.top||0;
   driveOffset=Math.abs(top-oldTop)<.5?top:oldTop+(top-oldTop)*pitchAlpha;
   const center=map.getCenter(),moved=distance([center.lng,center.lat],point)>.015;
   if(force||!driveApplied||moved||Math.abs(angleDelta(map.getBearing(),bearingValue))>.08||Math.abs(z-oldZoom)>.002||Math.abs(pitch-oldPitch)>.04||Math.abs(driveOffset-oldTop)>.3){
     driveApplied=true;map.jumpTo({center:point,bearing:bearingValue,zoom:z,pitch,padding:{top:driveOffset,bottom:0,left:0,right:0}});
   }
 }
 function toggleAdaptive(v){drivePrefs.adaptive=v;driveManual=false;$('adaptive-camera').checked=v;persistDrive();refreshDriveUI();if(follow&&fix)camera();}
 $('adaptive-camera').checked=drivePrefs.adaptive;$('drive-pitch').value=String(drivePrefs.pitch);$('auto-hud').checked=drivePrefs.hud;
 $('adaptive-camera').onchange=()=>toggleAdaptive($('adaptive-camera').checked);
 $('drive-pitch').onchange=()=>{drivePrefs.pitch=Number($('drive-pitch').value);persistDrive();if(follow&&fix)camera()};
 $('auto-hud').onchange=()=>{drivePrefs.hud=$('auto-hud').checked;persistDrive();refreshDriveUI()};
 $('map-drive').onclick=()=>{if(driveManual){setFollow(true);if(fix)camera()}else toggleAdaptive(!drivePrefs.adaptive)};
 refreshDriveUI();

function navStatus(s){show('nav-status',s)}
const duration=s=>s>=3600?Math.floor(s/3600)+'h '+Math.ceil((s%3600)/60)+'m':Math.max(1,Math.ceil(s/60))+' min';
const eta=s=>new Date(Date.now()+s*1000).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
function speak(t){if(voice&&'speechSynthesis' in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-CA';speechSynthesis.speak(u)}}
function endGuidance(){if(guiding&&roadBusy){roadSerial++;roadController?.abort();roadController=null;roadBusy=false;$('directions').disabled=false;}guiding=false;offSince=0;lastSpoken='';turnAhead=Infinity;resetRouteMatch();releaseRouteDisplay();resetDriveCamera();refreshDriveUI();syncRoadVisual(true);$('end-nav').hidden=true;$('navigate').hidden=false;$('navigate').disabled=!roadPoints.length;if('speechSynthesis' in window)speechSynthesis.cancel()}
function clearRoad(){endGuidance();roadSerial++;roadController?.abort();roadController=null;roadBusy=false;roadPoints=[];segments=[];steps=[];routeProgress=0;stepIndex=-1;lastRoadFixTime=0;$('directions').disabled=false;$('navigate').disabled=true;$('nav-banner').hidden=true;show('nav-distance','—');show('nav-time','—');show('nav-eta','—');$('step-list').replaceChildren(Object.assign(document.createElement('li'),{textContent:'No road route loaded.'}));redraw()}
function instruction(s){
 const m=s.maneuver||{},type=m.type||'turn',mod=m.modifier||'',road=s.name||s.ref||'',onto=road?' onto '+road:'';
 if(type==='depart')return ['↑','Head '+(road?'along '+road:'toward the route')];
 if(type==='arrive')return ['⚑','Arrive at destination'];
 if(['roundabout','rotary','roundabout turn','exit roundabout','exit rotary'].includes(type))return ['↻',m.exit?'Take exit '+m.exit+(road?' toward '+road:''):(type.startsWith('exit')?'Exit roundabout':'Enter roundabout')+onto];
 if(mod==='uturn')return ['↶','Make a U-turn'+onto];
 const glyph=mod.includes('left')?'↰':mod.includes('right')?'↱':'↑';
 const action=type==='merge'?'Merge':type==='fork'?'Keep':type==='on ramp'?'Take ramp':type==='off ramp'?'Take exit':type==='end of road'?'At end of road, turn':type==='new name'||type==='continue'||type==='notification'?'Continue':'Turn';
 return [glyph,action+(mod&&mod!=='straight'?' '+mod:action==='Turn'?' straight':'')+onto];
}
function makeSegments(points){
 const out=[];let total=0;
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],len=distance(a,b);if(len>0){out.push({a,b,len,start:total,bearing:bearing(a,b)});total+=len;}}
 return {out,total};
}
function showMatchState(){
 const r=matchResult;
 const label=!guiding?'No active guidance':!r?'Acquiring':({'on-route':r.confidence==='high'?'High confidence':'Provisional',checking:'Checking route',uncertain:'Uncertain','off-route':'Off route','low-accuracy':'Low accuracy',stale:'Stale GPS'})[r.status]||'Acquiring';
 show('match-state',label);show('match-gap',r?.match?fmt(r.match.gap):'—');show('match-display',smoothEnabled&&guiding&&visualRouteAlong!==null?'Route aligned':'Raw / smoothed GPS');
}
function releaseRouteDisplay(){
 visualRouteAlong=null;predictionSpeed=0;predictionCourse=null;stillPoint=null;
 if(fix&&smoothEnabled){visualTarget=fix.slice();visualCourse=heading;scheduleFrame();}
}
function pauseRouteInstructions(message,symbol='?'){
 turnAhead=Infinity;syncRoadVisual(true);
 $('nav-banner').hidden=false;show('nav-symbol',symbol);show('nav-next','Route check');show('nav-instruction',message);navStatus(message);
}
function routeStats(along){
 const ratio=routeLength?Math.min(1,Math.max(0,along/routeLength)):0;
 const remaining=Math.max(0,routeMeters*(1-ratio));
 let seconds=routeSeconds*(1-ratio);
 // Use the service's per-step time rather than a constant trip-wide speed when available.
 if(steps.length&&routeLength){const sm=routeMeters*ratio;let used=0,elapsed=0;for(const s of steps){if(sm>=used+s.distance){used+=s.distance;elapsed+=s.duration;continue}elapsed+=s.duration*Math.max(0,(sm-used)/Math.max(1,s.distance));break;}seconds=Math.max(0,routeSeconds-elapsed);}
 show('nav-distance',fmt(remaining));show('nav-time',remaining<15?'0 min':duration(seconds));show('nav-eta',eta(seconds));
 return remaining;
}
function drawInstructions(){const list=$('step-list');list.replaceChildren();for(const s of steps){const li=document.createElement('li');li.textContent=s.text+' · '+fmt(s.distance);list.append(li)}}
function updateTurn(along,announce){
 const progress=routeLength?along/routeLength*routeMeters:0;
 let next=steps.findIndex((s,i)=>i>0&&s.start>=progress-8);
 if(next<0)next=steps.length-1;
 if(next<0)return;
 const s=steps[next],d=Math.max(0,s.start-progress);turnAhead=d;
 $('nav-banner').hidden=false;show('nav-symbol',s.glyph);show('nav-next',d<15?'Now':fmt(d));show('nav-instruction',s.text);
 if(next!==stepIndex){stepIndex=next;[...$('step-list').children].forEach((li,i)=>li.classList.toggle('active',i===next));}syncRoadVisual();
 const stage=d<35?'now':d<250?'soon':'';
 if(announce&&stage&&lastSpoken!==next+stage){lastSpoken=next+stage;speak((stage==='now'?'Now, ':'In '+fmt(d)+', ')+s.text);}
}
function updateRoadProgress(point,accuracy,time,course=null,speed=null){
 if(!roadPoints.length||!guiding||!segments.length||time<=lastRoadFixTime)return;
 lastRoadFixTime=time;
 const r=NexusRouteMatcher.matchFix(matchState,segments,routeLength,{point,accuracy,time,course,speed,stale:Date.now()-time>5000},routeProgress);
 matchResult=r;
 if(r.status!=='on-route'){
   offSince=r.status==='off-route'?r.offSince:0;
   const message=r.status==='off-route'?'Off route · check your route':r.status==='low-accuracy'?'Low GPS accuracy · waiting for a reliable fix':r.status==='stale'?'GPS signal stale · guidance paused':r.status==='uncertain'?'Route uncertain · waiting for a clearer position':'Checking route · waiting for confirmation';
   pauseRouteInstructions(message,r.status==='off-route'?'!':'?');
   if(r.status==='off-route'&&$('auto-reroute').checked&&time-offSince>=8000&&Date.now()-lastRouteRequest>30000&&!roadBusy)getRoad(true);
   return;
 }
 offSince=0;
 if(r.recovered){routeProgress=r.match.along;lastSpoken='';stepIndex=-1;}
 else if(r.match.along>=routeProgress-35)routeProgress=Math.max(routeProgress,r.match.along);
 const remaining=routeStats(routeProgress);
 if(dest&&matchState.goodCount>=2&&remaining<45&&distance(point,dest)<Math.max(25,Math.min(45,accuracy*1.5))){
   endGuidance();$('nav-banner').hidden=false;show('nav-next','Arrived');show('nav-instruction','You are near your destination');show('nav-symbol','⚑');navStatus('Destination reached · trip recording continues');speak('You are near your destination.');return;
 }
 updateTurn(routeProgress,matchState.goodCount>=2);
 navStatus((r.recovered?'Route reacquired · ':'Guidance active · ')+(routeMode==='car'?'Driving':routeMode==='bike'?'Cycling':'Walking'));
}
async function getRoad(reroute=false){
 if(!dest){navStatus('Choose a destination first.');return}
 if(!fix||watch===null||Date.now()-fixTime>20000){navStatus('Start GPS and wait for a fresh location first.');if(watch===null)$('start').click();return}
 if(lastAccuracy>75){navStatus('Wait for a more accurate GPS fix before routing.');return}if(roadBusy||Date.now()-lastRouteRequest<1500)return;
 const origin=fix.slice(),target=dest.slice(),mode=$('travel-mode').value,serial=++roadSerial;
 const ctl=new AbortController();roadController=ctl;roadBusy=true;lastRouteRequest=Date.now();$('directions').disabled=true;
 navStatus(reroute?'Recalculating route…':'Calculating route…');
 const timer=setTimeout(()=>ctl.abort(),18000);
 try{
 const coordinates=[origin,target].map(p=>p.map(n=>n.toFixed(6)).join(',')).join(';');
 const url='https://routing.openstreetmap.de/routed-'+mode+'/route/v1/driving/'+coordinates+'?overview=full&geometries=geojson&steps=true&alternatives=false';
 const response=await fetch(url,{signal:ctl.signal,referrerPolicy:'strict-origin-when-cross-origin'});
 if(!response.ok)throw Error('Routing service unavailable ('+response.status+')');
 const data=await response.json(),r=data.routes?.[0];
 if(data.code!=='Ok'||!r||!Array.isArray(r.geometry?.coordinates)||r.geometry.coordinates.length<2)throw Error('No usable route found');
 if(serial!==roadSerial)return;
 const pts=r.geometry.coordinates;if(!pts.every(valid)||!Number.isFinite(r.distance)||!Number.isFinite(r.duration))throw Error('Invalid route response');
 const raw=r.legs?.flatMap(l=>l.steps||[])||[];
 if(!raw.length)throw Error('Route instructions missing');
 let start=0;const parsed=raw.map(s=>{const [glyph,text]=instruction(s),d=Math.max(0,Number(s.distance)||0),seconds=Math.max(0,Number(s.duration)||0);const result={glyph,text,distance:d,duration:seconds,start};start+=d;return result});
 const geometry=makeSegments(pts);if(!geometry.total)throw Error('Route has no length');
 resetRouteMatch();releaseRouteDisplay();roadPoints=pts;segments=geometry.out;routeLength=geometry.total;routeMeters=r.distance;routeSeconds=r.duration;steps=parsed;routeMode=mode;routeProgress=0;stepIndex=-1;lastSpoken='';offSince=0;lastRoadFixTime=0;turnAhead=Infinity;
 drawInstructions();redraw();routeStats(0);updateTurn(0,false);$('navigate').disabled=false;
 if(reroute&&guiding){setFollow(true);camera();navStatus('Route recalculated');speak('Route recalculated.');}
 else{endGuidance();setFollow(false);if(map){const bounds=new maplibregl.LngLatBounds(pts[0],pts[0]);pts.forEach(p=>bounds.extend(p));map.fitBounds(bounds,{padding:{top:110,bottom:155,left:45,right:65},maxZoom:16,duration:500});}navStatus('Route ready · '+fmt(routeMeters)+' · '+duration(routeSeconds)+' · Start guidance');}
 }catch(e){if(serial===roadSerial){navStatus(e.name==='AbortError'?'Route request timed out. Try again.':e.message||'Routing failed');if(reroute)offSince=Date.now();}}
 finally{clearTimeout(timer);if(serial===roadSerial){roadBusy=false;roadController=null;$('directions').disabled=false}}
}
$('directions').onclick=()=>getRoad(false);
$('navigate').onclick=()=>{if(!roadPoints.length||watch===null||!fix||Date.now()-fixTime>20000){navStatus('Start GPS and wait for a fresh fix.');if(watch===null)$('start').click();return;}guiding=true;resetRouteMatch();driveManual=false;refreshDriveUI();$('navigate').hidden=true;$('end-nav').hidden=false;setFollow(true);camera(17);navStatus('Guidance active');speak('Starting guidance.');lastRoadFixTime=0;updateRoadProgress(fix,lastAccuracy,fixTime,null,null);showMatchState();};
$('end-nav').onclick=()=>{endGuidance();navStatus('Guidance ended · GPS and trip tracking continue');};
$('travel-mode').onchange=()=>{clearRoad();navStatus('Travel mode changed · select Directions again.');};
function renderResults(results){const box=$('search-results');box.replaceChildren();box.hidden=false;if(!results.length){box.append(Object.assign(document.createElement('p'),{textContent:'No matches. Try adding a city or postal code.'}));return}for(const item of results){const b=document.createElement('button');b.type='button';b.textContent=item.name;b.onclick=()=>{setDestination(item.point,item.name);$('search-query').value=item.name;$('search-results').hidden=true;if(map){setFollow(false);map.easeTo({center:item.point,zoom:15});}};box.append(b)}}
$('search-form').onsubmit=async e=>{
 e.preventDefault();const q=$('search-query').value.trim();if(q.length<3){navStatus('Enter at least three characters.');return}if(searchBusy||Date.now()-lastSearchRequest<1500)return;
 // Search is user-submitted only; it does not send live GPS coordinates.
 const key=q.toLowerCase();if(searchCache.has(key)){renderResults(searchCache.get(key));return}
 searchBusy=true;lastSearchRequest=Date.now();$('search-button').disabled=true;navStatus('Searching places…');
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);
 try{const u=new URL('https://photon.komoot.io/api/');u.searchParams.set('q',q);u.searchParams.set('limit','7');const r=await fetch(u,{signal:ctl.signal});if(!r.ok)throw Error('Search service unavailable ('+r.status+')');const data=await r.json();
 const results=(data.features||[]).map(f=>{const p=f.properties||{},point=f.geometry?.coordinates;const name=[p.name,[p.housenumber,p.street].filter(Boolean).join(' '),p.city||p.district||p.county,p.state,p.postcode,p.country].filter(Boolean);return {point,name:[...new Set(name)].join(', ')||'Unnamed place'}}).filter(v=>valid(v.point));
 if(searchCache.size>=40)searchCache.delete(searchCache.keys().next().value);searchCache.set(key,results);renderResults(results);navStatus(results.length?'Select a search result.':'No places found.');
 }catch(e){navStatus(e.name==='AbortError'?'Search timed out. Try again.':e.message||'Search failed');}
 finally{clearTimeout(timer);searchBusy=false;$('search-button').disabled=false}
};
function setFullscreen(v){fullscreen=v;$('map-shell').classList.toggle('expanded',v);document.body.classList.toggle('gps-expanded',v);$('expand').textContent=v?'✕':'⛶';$('expand').title=v?'Exit full screen':'Full screen';$('expand').setAttribute('aria-label',$('expand').title);control('expand',v);requestAnimationFrame(()=>{map?.resize();if(follow&&fix)camera()});}
$('expand').onclick=async()=>{if(fullscreen){if(document.fullscreenElement=== $('map-shell')){try{await document.exitFullscreen()}catch{}}setFullscreen(false);return}setFullscreen(true);if($('map-shell').requestFullscreen){try{await $('map-shell').requestFullscreen()}catch{/* CSS full viewport fallback */}}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&fullscreen)setFullscreen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('search-results').hidden)$('search-results').hidden=true;else if(fullscreen&&!document.fullscreenElement)setFullscreen(false)}});
window.addEventListener('resize',()=>{map?.resize();measureDriveLayout()});
$('map-locate').onclick=()=>{if(watch===null)$('start').click();else $('follow').click()};$('map-stop').onclick=stop;
 function manualZoom(delta){if(!map)return;if(driveActive()){driveManual=true;resetDriveCamera();refreshDriveUI()}const z=Math.max(0,Math.min(19,map.getZoom()+delta));if(follow)map.jumpTo({zoom:z});else map.easeTo({zoom:z,duration:200})}
 $('zoom-in').onclick=()=>manualZoom(1);$('zoom-out').onclick=()=>manualZoom(-1);
for(const [button,id] of [['map-heading','heading'],['map-tilt','tilt'],['map-night','night'],['map-voice','voice'],['map-pick','pick']]){$(button).onclick=()=>{$(id).checked=!$(id).checked;$(id).dispatchEvent(new Event('change'));control(button,$(id).checked)};$(id).addEventListener('change',()=>control(button,$(id).checked));}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.map-top'))$('search-results').hidden=true});


 // Phase 5: presentation-only state. Never write predicted coordinates into fix,
 // trip, route matching, destination distance, or network request origins.
 let smoothEnabled=true,visualPoint=null,visualHeading=null,visualTarget=null,visualCourse=null,predictionSpeed=0,predictionCourse=null,receivedAt=0,receivedAge=0,fixSamples=[],lastFrame=0,frameHandle=0,rateDisplayAt=0,visualMoved=false,stillPoint=null;
 smoothEnabled=NexusSettings.read(window,'gps-smooth');
 const angleDelta=(a,b)=>((b-a+540)%360+360)%360-180;
 const normLon=x=>((x+180)%360+360)%360-180;
 function blendPoint(a,b,t){return [normLon(a[0]+angleDelta(a[0],b[0])*t),a[1]+(b[1]-a[1])*t]}
 function forwardPoint(p,course,meters){const d=meters/6371000,theta=rad(course),lat=rad(p[1]),lng=rad(p[0]),lat2=Math.asin(Math.max(-1,Math.min(1,Math.sin(lat)*Math.cos(d)+Math.cos(lat)*Math.sin(d)*Math.cos(theta)))),lng2=lng+Math.atan2(Math.sin(theta)*Math.sin(d)*Math.cos(lat),Math.cos(d)-Math.sin(lat)*Math.sin(lat2));return [normLon(deg(lng2)),deg(lat2)]}
 function fixAge(now){return receivedAt?Math.max(0,(now-receivedAt)/1000+receivedAge):Infinity}
 function rateText(now){if(watch===null||fixSamples.length<2||fixAge(now)>Math.max(5,3*(fixSamples.at(-1)-fixSamples[0])/(1000*(fixSamples.length-1))))return '— Hz';const span=fixSamples.at(-1)-fixSamples[0];return span>0?((fixSamples.length-1)*1000/span).toFixed(2)+' Hz':'— Hz'}
 function diagnostics(now,meters=0){refreshDriveUI();showMatchState();if(map){const cardinal=['N','NE','E','SE','S','SW','W','NW'][Math.round(((map.getBearing()+360)%360)/45)%8];if($('map-heading').textContent!==cardinal)show('map-heading',cardinal)}const rate=rateText(now),age=fixAge(now);show('fix-rate',rate);show('map-fix-rate','GPS '+rate);show('fix-age',watch!==null&&Number.isFinite(age)?age.toFixed(1)+' s':'—');show('render-mode',smoothEnabled?'Smooth':'Raw');show('map-render-mode',smoothEnabled?'Smooth GPS':'Raw GPS');show('prediction-state',watch===null?'—':!smoothEnabled?'Off':meters>0.05?'~'+meters.toFixed(1)+' m':age>2?'Paused':'Ready')}
 function resetVisual(){resetRouteMatch();cancelVisualFrame();driveSpeed=null;driveSpeedTime=0;driveManual=false;driveHud=false;resetDriveCamera();refreshDriveUI();visualPoint=null;visualHeading=null;visualTarget=null;visualCourse=null;predictionSpeed=0;predictionCourse=null;receivedAt=0;receivedAge=0;fixSamples=[];lastFrame=0;rateDisplayAt=0;stillPoint=null;visualMoved=false}
 function createMarker(){if(!map)return;if(!marker){const el=document.createElement('div');el.className='gps-arrow';marker=new maplibregl.Marker({element:el,rotationAlignment:'map',pitchAlignment:'viewport'});marker.setLngLat(fix).addTo(map)}}
 function paintMarker(point,course){if(document.hidden||!map||!point)return;createMarker();if(!marker)return;marker.getElement().classList.toggle('unknown',course===null);marker.setLngLat(point).setRotation(course??0)}
 function takeVisualFix(point,c,course,time,previous,previousTime){
 const now=performance.now();receivedAt=now||0.001;receivedAge=Math.max(0,(Date.now()-time)/1000);
 if(fixSamples.length&&time-fixSamples.at(-1)>10000)fixSamples=[];
 fixSamples.push(time);if(fixSamples.length>10)fixSamples.shift();
 const dt=(time-previousTime)/1000,shift=previous?distance(previous,point):0;
 const speed=Number.isFinite(c.speed)?Math.max(0,c.speed):null;observeDriveSpeed(c,time);refreshDriveUI();
 const inferred=previous&&dt>=0.25&&dt<=3&&c.accuracy<=20&&shift>Math.max(3,c.accuracy*.8)?shift/dt:null;
 const moving=speed!==null?speed>=0.65:inferred!==null&&inferred>=0.65&&inferred<=60;
 const stationary=speed!==null&&speed<0.45;
 // Hold a small stable visual anchor while measured speed is near zero; don't
 // freeze a walking user whose phone does not provide a speed measurement.
 if(stationary&&c.accuracy<=35){if(!stillPoint)stillPoint=(visualTarget||point).slice();if(distance(stillPoint,point)>Math.max(4,Math.min(15,c.accuracy)))stillPoint=point.slice();visualTarget=stillPoint.slice();}
 else{stillPoint=null;visualTarget=point.slice();}
 visualRouteAlong=null;
 if(smoothEnabled&&guiding&&matchResult?.snap&&lastRoadFixTime===time){visualTarget=matchResult.match.point.slice();visualRouteAlong=matchResult.match.along;stillPoint=null;}
 if(!visualPoint||!smoothEnabled||distance(visualPoint,visualTarget)>250){visualPoint=visualTarget.slice();visualHeading=heading;visualMoved=true;}
 // Only extrapolate using a fresh course and trustworthy, explicit speed.
 // A stale retained heading or unknown speed must not move the display.
 const freshCourse=Number.isFinite(course)?course:(moving&&inferred!==null&&previous?bearing(previous,point):null);
 if(heading!==null&&(!stationary||visualCourse===null))visualCourse=heading;
 if(visualRouteAlong!==null&&moving&&freshCourse!==null&&Math.abs(angleDelta(freshCourse,matchResult.match.heading))<=65)visualCourse=matchResult.match.heading;
 if(moving&&freshCourse!==null&&speed!==null&&speed<=60&&c.accuracy<=25&&receivedAge<1){predictionSpeed=speed;predictionCourse=freshCourse;}
 else{predictionSpeed=0;predictionCourse=null;}
 if(guiding&&matchResult?.status!=='on-route'){predictionSpeed=0;predictionCourse=null;}
 if(!document.hidden){if(!smoothEnabled){paintMarker(point,heading);if(follow)camera(first?16.5:undefined);}
 else{if(!marker||visualMoved){paintMarker(visualPoint,visualHeading);if(follow)camera(first?16.5:undefined);visualMoved=false;}}}
 scheduleFrame();diagnostics(now,predictionMeters(now));
 }

 // GPS-VISUAL4: demand-driven animation, independent of watchPosition.
 const PERF_PROFILES={auto:{name:'Auto',glyph:'A'},performance:{name:'Performance',glyph:'60'},battery:{name:'Battery Saver',glyph:'30'}};
 let perfMode='auto',perfTimer=0,frameDeadline=0,visualSteps=0,perfLastSteps=0,perfSampleAt=0,perfMeasured=0,geometryUploads=0,geometrySkips=0,visualState='Idle',visualTargetHz=0,lastPrediction=0;
 perfMode=NexusSettings.read(window,'gps-render');
 function updatePerfUI(){const p=PERF_PROFILES[perfMode];$('perf-mode').value=perfMode;show('map-perf',p.glyph);$('map-perf').title='Rendering: '+p.name+' · cycle profile';$('map-perf').setAttribute('aria-label',$('map-perf').title);}
 function setPerfMode(mode){if(!Object.hasOwn(PERF_PROFILES,mode))return;perfMode=mode;NexusSettings.save(window,'gps-render',mode);updatePerfUI();cancelVisualFrame();scheduleFrame();perfDiagnostics(performance.now());applyMapGraphics();}
 $('perf-mode').onchange=()=>setPerfMode($('perf-mode').value);
 $('map-perf').onclick=()=>{const modes=Object.keys(PERF_PROFILES);setPerfMode(modes[(modes.indexOf(perfMode)+1)%modes.length]);};
 updatePerfUI();
 function visualHz(mode,moving){return mode==='battery'?30:mode==='performance'?60:moving?60:30;}
 function cancelVisualFrame(){if(frameHandle)cancelAnimationFrame(frameHandle);if(perfTimer)clearTimeout(perfTimer);frameHandle=0;perfTimer=0;lastFrame=0;frameDeadline=0;}
 function predictionMeters(now){const age=fixAge(now);return age<2&&predictionCourse!==null?Math.min(15,predictionSpeed*Math.min(.75,age)):0;}
 function predictedDisplayPoint(meters){
   if(visualRouteAlong===null||!guiding||!matchResult?.snap)return forwardPoint(visualTarget,predictionCourse,meters);
   const step=steps[stepIndex],limit=step&&routeMeters?Math.max(visualRouteAlong,step.start/routeMeters*routeLength):routeLength;
   return routePointAt(Math.min(visualRouteAlong+meters,limit,routeLength))?.point||visualTarget;
 }
 function visualWork(now){
   if(watch===null||document.hidden||!map||!fix)return {active:false,moving:false,meters:0};
   const meters=smoothEnabled?predictionMeters(now):0;
   const predicting=smoothEnabled&&predictionCourse!==null&&predictionSpeed>0&&fixAge(now)<2;
   const target=smoothEnabled&&visualTarget?(meters>0?predictedDisplayPoint(meters):visualTarget):fix;
   const residual=smoothEnabled&&visualPoint?distance(visualPoint,target):0;
   const headingResidual=smoothEnabled&&visualCourse!==null?(visualHeading===null?Infinity:Math.abs(angleDelta(visualHeading,visualCourse))):0;
   const positionTolerance=perfMode==='battery'?.18:.06,headingTolerance=perfMode==='battery'?.35:.12;
   const motion=predictionCourse!==null&&predictionSpeed>=.65&&fixAge(now)<2||currentDriveSpeed()>3||residual>1.5;
   const cameraPending=driveNeedsFrame(smoothEnabled?visualHeading:heading);
   return {active:predicting||residual>positionTolerance||headingResidual>headingTolerance||cameraPending,moving:motion,meters,target,residual,headingResidual,positionTolerance,headingTolerance};
 }
 function setVisualIdle(state='Settled · waiting for GPS'){visualState=state;visualTargetHz=0;frameDeadline=0;lastFrame=0;}
 function scheduleFrame(){
   if(frameHandle||perfTimer)return;
   if(watch===null||document.hidden){setVisualIdle(document.hidden?'Hidden · rendering paused':'GPS off');return}
   const now=performance.now(),work=visualWork(now);
   if(!work.active){setVisualIdle(fix?'Settled · waiting for GPS':'Waiting for GPS');return}
   const hz=visualHz(perfMode,work.moving),period=1000/hz;
   if(hz!==visualTargetHz||!frameDeadline)frameDeadline=now;
   visualTargetHz=hz;visualState='Animating';
   // Sleep between capped updates rather than polling every display frame at 120 Hz.
   const delay=frameDeadline-now-7;
   if(delay>5)perfTimer=setTimeout(()=>{perfTimer=0;if(watch!==null&&!document.hidden)frameHandle=requestAnimationFrame(renderGps)},delay);
   else frameHandle=requestAnimationFrame(renderGps);
 }
 function renderGps(now){
   frameHandle=0;if(watch===null||document.hidden){setVisualIdle(document.hidden?'Hidden · rendering paused':'GPS off');return}
   const work=visualWork(now);
   if(!work.active){lastPrediction=work.meters||0;setVisualIdle();return}
   const hz=visualHz(perfMode,work.moving),period=1000/hz;
   if(now+2<frameDeadline){scheduleFrame();return}
   const dt=lastFrame?Math.max(1,Math.min(120,now-lastFrame)):period;lastFrame=now;
   // Retain deadline phase to avoid 60 Hz becoming 30 Hz on minor timing drift.
   frameDeadline=Math.max(frameDeadline+period,now-period*.25);visualTargetHz=hz;visualSteps++;lastPrediction=work.meters;
   if(smoothEnabled&&visualPoint&&visualTarget){
     const a=1-Math.exp(-dt/115),turn=1-Math.exp(-dt/150);
     let next=work.residual<=work.positionTolerance?work.target.slice():blendPoint(visualPoint,work.target,a);
     let nextHeading=visualCourse===null?null:visualHeading===null||work.headingResidual<=work.headingTolerance?visualCourse:(visualHeading+angleDelta(visualHeading,visualCourse)*turn+360)%360;
     // Finish sub-threshold corrections instead of endlessly scheduling unchanged frames.
     if(work.residual>work.positionTolerance&&distance(visualPoint,next)<=.015)next=work.target.slice();
     if(visualHeading!==null&&visualCourse!==null&&work.headingResidual>work.headingTolerance&&Math.abs(angleDelta(visualHeading,nextHeading))<=.08)nextHeading=visualCourse;
     const moved=distance(visualPoint,next)>.015,rotated=nextHeading===null?visualHeading!==null:visualHeading===null||Math.abs(angleDelta(visualHeading,nextHeading))>.08;
     if(moved||rotated){visualPoint=next;visualHeading=nextHeading;paintMarker(visualPoint,visualHeading);}
     if(follow&&(moved||rotated||driveNeedsFrame(visualHeading)))driveView(visualPoint,visualHeading,now,moved||rotated);
   }else if(follow&&fix&&driveNeedsFrame(heading))driveView(fix,heading,now);
   scheduleFrame();
 }
 function perfDiagnostics(now){
   if(!perfSampleAt||now-perfSampleAt>=900){perfMeasured=perfSampleAt?Math.round((visualSteps-perfLastSteps)*1000/(now-perfSampleAt)):0;perfLastSteps=visualSteps;perfSampleAt=now;}
   show('perf-state',document.hidden?'Hidden · rendering paused':watch===null?'GPS off':visualState);
   show('perf-target',visualTargetHz?visualTargetHz+' Hz':'Idle');show('perf-rate',watch===null||document.hidden?'0':String(perfMeasured));
   show('perf-uploads',geometryUploads);show('perf-skips',geometrySkips);
 }
 function setSmooth(v){smoothEnabled=v;$('smooth-gps').checked=v;control('map-smooth',v);NexusSettings.save(window,'gps-smooth',v);visualRouteAlong=null;if(fix){visualPoint=fix.slice();visualTarget=fix.slice();visualHeading=heading;visualCourse=heading;stillPoint=null;predictionSpeed=0;predictionCourse=null;paintMarker(fix,heading);if(follow)camera();}cancelVisualFrame();diagnostics(performance.now());scheduleFrame();}
 $('smooth-gps').checked=smoothEnabled;control('map-smooth',smoothEnabled);
 $('smooth-gps').onchange=()=>setSmooth($('smooth-gps').checked);
 $('map-smooth').onclick=()=>setSmooth(!smoothEnabled);

let saved=[];try{saved=JSON.parse(localStorage.getItem('nexus-gps-favorites-v1')||'[]');if(!Array.isArray(saved))saved=[];saved=saved.filter(v=>v&&typeof v.name==='string'&&valid(v.point));}catch{saved=[]}
function valid(p){return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<=180&&Math.abs(p[1])<=85}
function status(t){show('status',t);if($('nav-status')&&watch!==null&&/stale|denied|unavailable|low accuracy/i.test(t))navStatus(t);}
function control(id,on){const el=$(id),v=String(on);if(el.getAttribute('aria-pressed')!==v)el.setAttribute('aria-pressed',v)}

 // Skin changes are presentation-only; retain raw fixes, routes and trip state.
 const GPS_SKINS={classic:{road:'#327cff'},'nexus-dark':{road:'#45d6ff'}};
 const skinKey='nexus-gps-skin-v1';
 let skin='classic',baseKind='raster',skinRequest=0,styleWatchdog=0,vectorStyle=null;
 skin=NexusSettings.read(window,'gps-skin');
 const rasterStyle=()=>({version:8,sources:{osm:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,maxzoom:19,attribution:'<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>'}},layers:[{id:'streets',type:'raster',source:'osm'}]});
 function setSkinUI(){
   document.body.dataset.gpsSkin=skin;$('gps-skin').value=skin;
   $('map-skin').title='Skin: '+(skin==='classic'?'Classic':'Nexus Dark')+' · switch skin';
   $('map-skin').setAttribute('aria-label',$('map-skin').title);
   $('map-shell').classList.remove('tools-open');control('map-more',false);
 }
 function paintSkin(){
   if(!ready||!map)return;
   if(map.getLayer('road')){map.setPaintProperty('road','line-color',GPS_SKINS[skin].road);map.setPaintProperty('road','line-width',skin==='nexus-dark'?6:7)}
   if(map.getLayer('road-outline'))map.setPaintProperty('road-outline','line-opacity',skin==='nexus-dark'?0.9:0);if(map.getLayer('road-done'))map.setPaintProperty('road-done','line-color',skin==='nexus-dark'?'#466374':'#8395aa');if(map.getLayer('next-turn'))map.setPaintProperty('next-turn','circle-color',GPS_SKINS[skin].road);
   if(map.getLayer('streets')){
     const dim=skin==='nexus-dark'||$('night').checked;
     map.setPaintProperty('streets','raster-brightness-max',skin==='nexus-dark'?.47:dim?.53:1);
     map.setPaintProperty('streets','raster-saturation',skin==='nexus-dark'?-.78:dim?-.7:0);
   }
   $('night').disabled=baseKind==='vector';$('map-night').disabled=baseKind==='vector';
   $('vector-credit').hidden=baseKind!=='vector';
 }
 // GPS-VISUAL6A/B. All geometry is display-only. The GPS and route arrays are never modified.
 const graphicsKey='nexus-gps-graphics-v1',BUILDING_LAYER='nexus-buildings-3d',DEM_SOURCE='nexus-terrain-dem';
 const DEM_SPEC={type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],tileSize:256,minzoom:0,maxzoom:15,encoding:'terrarium',attribution:'<a href="https://registry.opendata.aws/terrain-tiles/">Mapzen / AWS Terrain Tiles</a> · <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Elevation data credits</a>'};
 function normalizeGraphics(p){return NexusSettings.normalize('gps-graphics',p)}
 let graphics=normalizeGraphics(null),terrainFailed=false,buildingFailed=false,terrainEpoch=0,graphicsApplying=false;
 graphics=NexusSettings.read(window,'gps-graphics');
 function persistGraphics(){NexusSettings.save(window,'gps-graphics',graphics)}
 function graphicsPolicy(p,profile,kind){return {buildings:p.buildings&&profile!=='battery'&&kind==='vector',terrain:p.terrain&&profile!=='battery',buildingZoom:profile==='performance'?14.5:15.5}}
 function graphicsUI(){
   $('graphics-buildings').checked=graphics.buildings;$('graphics-terrain').checked=graphics.terrain;$('graphics-relief').value=String(graphics.relief);$('graphics-nature').checked=graphics.nature;$('graphics-roads').checked=graphics.roads;$('graphics-lod').checked=graphics.lod;
   control('map-relief',graphics.terrain&&perfMode!=='battery'&&!terrainFailed&&!!map?.getTerrain?.());
   $('map-relief').title=graphics.terrain?(perfMode==='battery'?'Terrain requested · paused by Battery Saver':terrainFailed?'Terrain unavailable · tap to turn off':'Terrain elevation · toggle'):'Enable terrain elevation';
   $('map-relief').setAttribute('aria-label',$('map-relief').title);
 }
 function buildingSource(style){const layers=style?.layers||[],sources=style?.sources||{};const building=layers.find(l=>l['source-layer']==='building'&&sources[l.source]?.type==='vector');return building?.source||Object.keys(sources).find(id=>sources[id].type==='vector')||null}
 function installBuildings(minzoom){
   const style=map.getStyle(),source=buildingSource(style);if(!source)return false;
   const height=['max',0,['to-number',['get','render_height'],6]],base=['max',0,['min',height,['to-number',['get','render_min_height'],0]]];
   // Place extrusions below labels and navigation overlays; keep existing footprint fills as a low-zoom fallback.
   const before=style.layers.find(l=>l.type==='symbol')?.id|| (map.getLayer('trail')?'trail':undefined);
   map.addLayer({id:BUILDING_LAYER,type:'fill-extrusion',source,'source-layer':'building',minzoom,filter:['!', ['match',['to-string',['get','hide_3d']],['true','1','yes'],true,false]],paint:{
     'fill-extrusion-color':['interpolate',['linear'],height,0,'#293e4d',25,'#3b5365',100,'#536b7a',250,'#69828f'],
     'fill-extrusion-height':height,'fill-extrusion-base':base,'fill-extrusion-opacity':0.92,'fill-extrusion-vertical-gradient':true
   }},before);
   return true;
 }
 function detachTerrain(){
   terrainEpoch++;
   if(!map)return;
   if(map.getTerrain?.()?.source===DEM_SOURCE)map.setTerrain(null);
   if(map.getSource(DEM_SOURCE))map.removeSource(DEM_SOURCE);
 }
 // GPS-VISUAL6C/D: restyle provider layers in place, never duplicate map sources or roads.
 // Keep a snapshot of original paint properties per style. Toggle restoration never touches navigation overlays.
 const DETAIL_PALETTES={
   standard:{wood:'#21413b',grass:'#30463e',park:'#29483e',farm:'#444a38',scrub:'#3b4741',sand:'#504b3f',rock:'#41474d',ice:'#607985',wet:'#244c50',water:'#183a55',river:'#285775',industrial:'#403d4b',commercial:'#3a414c',residential:'#273643',highway:'#c5a977',trunk:'#a9a392',arterial:'#8d9aa4',secondary:'#687f90',local:'#455c6e',service:'#394b5b',path:'#435f58',casing:'#101c28',bridge:'#d4c4a3',tunnel:'#536271'},
   muted:{wood:'#213931',grass:'#2b3c35',park:'#293f37',farm:'#393f32',scrub:'#34403b',sand:'#434139',rock:'#393f45',ice:'#52636c',wet:'#254046',water:'#1a344a',river:'#28485f',industrial:'#383843',commercial:'#353b45',residential:'#25323c',highway:'#b39b74',trunk:'#989583',arterial:'#82909c',secondary:'#617586',local:'#425666',service:'#364755',path:'#3c554e',casing:'#111c26',bridge:'#b9aa91',tunnel:'#4d5b68'}
 };
 let detailOriginals=new Map(),detailApplied=new Map(),detailFailures=new Set();
 const detailClone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
 const matchClass=(values,fallback,field='class')=>['match',['to-string',['get',field]],...values.flatMap(([k,v])=>[k,v]),fallback];
 // MapLibre permits zoom only at the root of a step/interpolate paint expression.
 function containsZoom(value){return Array.isArray(value)&&(value[0]==='zoom'||value.some(containsZoom));}
 function detailColor(layer,group,p){
   const property=layer.type==='fill'?'fill-color':layer.type==='line'?'line-color':null;
   const original=property&&layer.paint?.[property];
   if(!containsZoom(original))return detailColorValue(layer,group,p);
   const op=original[0],interpolation=['interpolate','interpolate-hcl','interpolate-lab'].includes(op);
   const first=interpolation?4:2,zoomIndex=interpolation?2:1;
   if((!interpolation&&op!=='step')||original[zoomIndex]?.[0]!=='zoom')return null;
   const value=detailClone(original);
   for(let i=first;i<value.length;i+=2){
     if(containsZoom(value[i]))return null;
     const result=detailColorValue({...layer,paint:{...layer.paint,[property]:value[i]}},group,p);
     if(!result)return null;
     value[i]=result.value;
   }
   return {property,value};
 }
 function detailColorValue(layer,group,p){
   const source=layer['source-layer'],id=layer.id.toLowerCase(),type=layer.type,paint=layer.paint||{};
   // A provider pattern or legacy stop object should not be overwritten blindly.
   const property=type==='fill'?'fill-color':type==='line'?'line-color':null;
   if(!property||paint[type==='fill'?'fill-pattern':'line-pattern'])return null;
   const original=paint[property];
   if(original!==undefined&&typeof original!=='string'&&!Array.isArray(original))return null;
   if(group==='nature'){
     if(type==='fill'&&source==='water')return {property,value:p.water};
     if(type==='line'&&source==='waterway')return {property,value:matchClass([['river',p.river],['canal',p.river],['stream',p.water],['ditch',p.water],['drain',p.water]],original??p.water)};
     if(type==='fill'&&source==='park')return {property,value:p.park};
     if(type==='fill'&&(source==='landcover'||source==='landuse')){
       const fallback=original??p.residential;
       const subclasses=[['farmland',p.farm],['farm',p.farm],['orchard',p.farm],['vineyard',p.farm],['plant_nursery',p.farm],['forest',p.wood],['wood',p.wood],['wetland',p.wet],['marsh',p.wet],['swamp',p.wet],['reedbed',p.wet],['nature_reserve',p.park],['park',p.park],['garden',p.park],['industrial',p.industrial],['quarry',p.industrial]];
       const classes=[['wood',p.wood],['forest',p.wood],['grass',p.grass],['meadow',p.grass],['park',p.park],['nature_reserve',p.park],['farmland',p.farm],['agriculture',p.farm],['scrub',p.scrub],['sand',p.sand],['bare_rock',p.rock],['rock',p.rock],['ice',p.ice],['glacier',p.ice],['wetland',p.wet],['industrial',p.industrial],['commercial',p.commercial],['retail',p.commercial],['residential',p.residential]];
       return {property,value:matchClass(subclasses,matchClass(classes,fallback),'subclass')};
     }
     return null;
   }
   if(group!=='roads'||type!=='line'||source!=='transportation')return null;
   // Leave transit, rail, ferries, aerialways, construction and non-road styles alone.
   if(/rail|transit|ferry|aerial|cable|construction|runway|taxiway|tram|subway/.test(id))return null;
   if(!/road|highway|motorway|trunk|primary|secondary|tertiary|street|minor|service|path|track|bridge|tunnel|link|ramp|pedestrian/.test(id))return null;
   const fallback=original??p.local,edge=/casing|outline|case|border|shadow/.test(id);
   const roadClasses=[['motorway',p.highway],['motorway_link',p.highway],['trunk',p.trunk],['trunk_link',p.trunk],['primary',p.arterial],['primary_link',p.arterial],['secondary',p.secondary],['secondary_link',p.secondary],['tertiary',p.secondary],['tertiary_link',p.secondary],['minor',p.local],['residential',p.local],['service',p.service],['track',p.path],['path',p.path],['pedestrian',p.path]];
   // Respect existing layer filters, widths, dash arrays, bridge stacking and label rules.
   // Keep unknown transport classes in their original provider colour.
   const known=['match',['to-string',['get','class']],roadClasses.map(x=>x[0]),true,false];
   let color=edge?p.casing:matchClass(roadClasses,fallback);
   if(!edge){
     color=['case',['==',['get','brunnel'],'tunnel'],p.tunnel,
       ['all',['==',['get','brunnel'],'bridge'],['match',['get','class'],['motorway','trunk','primary'],true,false]],p.bridge,color];
   }
   return {property,value:['case',known,color,fallback]};
 }
 function resetDetailStyles(){detailOriginals.clear();detailApplied.clear();detailFailures.clear();}
 function applyDetailGroup(group,enabled,paletteName){
   if(!map||!ready||baseKind!=='vector')return 0;
   const stamp=enabled?paletteName:'off';
   if(detailApplied.get(group)===stamp)return [...detailOriginals.values()].filter(x=>x.group===group).length;
   // Cache only on first use, before changing the provider's paint values.
   if(![...detailOriginals.values()].some(x=>x.group===group)){
     for(const layer of map.getStyle().layers||[]){
       const result=detailColor(layer,group,DETAIL_PALETTES.standard);
       if(!result)continue;
       detailOriginals.set(group+':'+layer.id,{group,id:layer.id,layer:detailClone(layer),property:result.property,original:detailClone(layer.paint?.[result.property])});
     }
   }
   let count=0;
   for(const entry of detailOriginals.values()){
     if(entry.group!==group||!map.getLayer(entry.id))continue;
     try{
       const result=enabled?detailColor(entry.layer,group,DETAIL_PALETTES[paletteName]):null;
       map.setPaintProperty(entry.id,entry.property,enabled&&result?result.value:entry.original??null);
       count++;
     }catch(e){
       detailFailures.add(group);
       try{map.setPaintProperty(entry.id,entry.property,entry.original??null)}catch{}
     }
   }
   detailApplied.set(group,stamp);return count;
 }
 function applyDetailGraphics(){
   const palette=perfMode==='battery'?'muted':'standard';
   for(const [group,on,id,label] of [['nature',graphics.nature,'graphics-nature-state','Geography'],['roads',graphics.roads,'graphics-roads-state','Roads']]){
     let status=label+': '+(!on?'original palette':baseKind!=='vector'?'requires Nexus Dark vector map':'waiting for vector layers');
     if(ready&&baseKind==='vector'){
       const count=applyDetailGroup(group,on,palette);
       if(on)status=label+': '+(count?(palette==='muted'?'muted · Battery Saver':'enhanced')+(detailFailures.has(group)?' · partial support':''):'provider layers unavailable');
     }
     show(id,status);
   }
 }
 // GPS-VISUAL6E — dynamic, reversible vector layer detail. No GPS or route data is modified.
 const LOD_NAMES=['Full','Balanced','Overview'];
 // Different enter/exit thresholds prevent speed or zoom noise from thrashing layer visibility.
 function chooseLOD(previous,zoom,speed,profile,enabled){
   if(!enabled)return 0;
   if(profile==='battery')return 2;
   const fast=profile==='performance';
   const zFar=fast?12.5:13.5,zNear=fast?15:16;
   const sFast=fast?110:85,sMedium=fast?65:45;
   const v=Number.isFinite(speed)?Math.max(0,speed):0;
   const far=zoom<zFar||v>=sFast;
   const stayFar=previous===2&&(zoom<zFar+.6||v>sFast-10);
   if(far||stayFar)return 2;
   const medium=zoom<zNear||v>=sMedium;
   const stayMedium=previous>=1&&(zoom<zNear+.5||v>sMedium-10);
   return medium||stayMedium?1:0;
 }
 // Restrict changes to explicit non-navigation source layers. Never alter roads, road
 // labels, route overlays, water, major landcover, place names, or hidden provider layers.
 function lodLayerTier(layer,sources){
   if(!layer||sources?.[layer.source]?.type!=='vector')return null;
   if(layer.layout?.visibility==='none'||(layer.layout?.visibility!==undefined&&layer.layout.visibility!=='visible'))return null;
   const source=layer['source-layer'],id=String(layer.id).toLowerCase(),type=layer.type;
   if(source==='building'&&(type==='fill'||type==='line'))return 2;
   if(type==='symbol'&&(source==='mountain_peak'||source==='park'||source==='poi'||source==='housenumber'))return 1;
   if(source==='landuse'&&type==='fill'&&/(?:^|[-_ ])(?:cemetery|pitch|sports|stadium|playground|parking|allotments|orchard|vineyard|school|university)(?:$|[-_ ])/.test(id))return 2;
   return null;
 }
 let lodOriginals=new Map(),lodScanned=false,lodTier=null,lodStamp='',lodHiddenCount=0,lodFailed=false,lodBuildingStamp='';
 function resetDynamicLOD(){lodOriginals.clear();lodScanned=false;lodTier=null;lodStamp='';lodHiddenCount=0;lodFailed=false;lodBuildingStamp='';}
 function lodReadSpeed(){return watch!==null&&follow?currentDriveSpeed():null;}
 function scanLOD(){
   if(lodScanned)return;
   const style=map.getStyle();
   for(const layer of style.layers||[]){
     const tier=lodLayerTier(layer,style.sources);
     if(tier!==null)lodOriginals.set(layer.id,{tier,visibility:layer.layout?.visibility||'visible',applied:layer.layout?.visibility||'visible'});
   }
   lodScanned=true;
 }
 function applyDynamicLOD(){
   if(!map||!ready||baseKind!=='vector'){
     show('graphics-lod-state','Detail: '+(!graphics.lod?'off':baseKind!=='vector'?'requires Nexus Dark vector map':'waiting for vector map'));
     show('graphics-lod-count','Reduced layers: —');return;
   }
   if(document.hidden)return;
   const zoom=map.getZoom(),next=chooseLOD(lodTier,zoom,lodReadSpeed(),perfMode,graphics.lod);
   const stamp=String(next)+':'+String(graphics.lod)+':'+perfMode;
   if(!lodScanned)scanLOD();
   if(lodStamp!==stamp){
     let hidden=0;
     for(const [id,entry] of lodOriginals){
       if(!map.getLayer(id))continue;
       const desired=graphics.lod&&next>=entry.tier?'none':entry.visibility;
       try{if(entry.applied!==desired){map.setLayoutProperty(id,'visibility',desired);entry.applied=desired}}
       catch(e){lodFailed=true;}
       if(entry.applied==='none')hidden++;
     }
     lodHiddenCount=hidden;lodTier=next;lodStamp=stamp;
   }
   // Building range changes only when the effective level or profile changes.
   // Keep the layer installed during travel so speed transitions do not rebuild geometry.
   const building=map.getLayer(BUILDING_LAYER);
   const baseZoom=graphicsPolicy(graphics,perfMode,baseKind).buildingZoom;
   const minZoom=baseZoom+(graphics.lod&&next===1?.75:0);
   const visibility=graphics.lod&&next===2?'none':'visible';
   const bStamp=String(minZoom)+':'+visibility;
   if(building&&lodBuildingStamp!==bStamp){
     try{map.setLayerZoomRange(BUILDING_LAYER,minZoom,24);map.setLayoutProperty(BUILDING_LAYER,'visibility',visibility);lodBuildingStamp=bStamp}
     catch(e){lodFailed=true;}
   }else if(!building)lodBuildingStamp='';
   show('graphics-lod-state','Detail: '+(!graphics.lod?'off · original layer detail':LOD_NAMES[next])+(graphics.lod&&perfMode==='battery'?' · Battery Saver':'')+(lodFailed?' · partial support':''));
   show('graphics-lod-count','Reduced layers: '+(lodHiddenCount+(building&&visibility==='none'&&lodBuildingStamp===bStamp?1:0)));
   if(graphics.buildings&&perfMode!=='battery'&&!buildingFailed&&building){
     show('graphics-building-state',visibility==='none'&&lodBuildingStamp===bStamp?'Buildings: paused · Overview detail':'Buildings: enabled · zoom '+minZoom+'+');
   }
 }
 function applyMapGraphics(){
   graphicsUI();if(!map||!ready||graphicsApplying){if(!graphicsApplying){applyDetailGraphics();applyDynamicLOD()}return;}
   graphicsApplying=true;
   const policy=graphicsPolicy(graphics,perfMode,baseKind);
   try{
     if(!policy.buildings){if(map.getLayer(BUILDING_LAYER))map.removeLayer(BUILDING_LAYER);lodBuildingStamp='';}
     else if(!buildingFailed){
       try{if(!map.getLayer(BUILDING_LAYER)){lodBuildingStamp='';if(!installBuildings(policy.buildingZoom))buildingFailed=true}}
       catch(e){buildingFailed=true;if(map.getLayer(BUILDING_LAYER))map.removeLayer(BUILDING_LAYER);}
     }
     if(!policy.terrain||terrainFailed){if(map.getSource(DEM_SOURCE)||map.getTerrain?.()?.source===DEM_SOURCE)detachTerrain();}
     else{
       try{
         if(!map.getSource(DEM_SOURCE))map.addSource(DEM_SOURCE,{...DEM_SPEC,tiles:DEM_SPEC.tiles.slice()});
         const old=map.getTerrain?.();if(old?.source!==DEM_SOURCE||old.exaggeration!==graphics.relief)map.setTerrain({source:DEM_SOURCE,exaggeration:graphics.relief});
       }catch(e){terrainFailed=true;try{detachTerrain()}catch{}}
     }
   }finally{
     graphicsApplying=false;graphicsUI();applyDetailGraphics();
     show('graphics-building-state',!graphics.buildings?'Buildings: off':perfMode==='battery'?'Buildings: paused (Battery Saver)':baseKind!=='vector'?'Buildings: requires Nexus Dark vector map':buildingFailed?'Buildings: unavailable':'Buildings: enabled · zoom '+policy.buildingZoom+'+');
     show('graphics-terrain-state',!graphics.terrain?'Terrain: off':perfMode==='battery'?'Terrain: paused (Battery Saver)':terrainFailed?'Terrain: unavailable · flat map retained':map.getTerrain?.()?.source===DEM_SOURCE?'Terrain: enabled · '+graphics.relief+'× relief':'Terrain: waiting for map');
     applyDynamicLOD();
   }
 }
 function setGraphics(key,value){graphics=normalizeGraphics({...graphics,[key]:value});if(key==='terrain')terrainFailed=false;if(key==='buildings')buildingFailed=false;persistGraphics();applyMapGraphics();}
 function handleGraphicsError(e){
   const source=e?.sourceId||e?.source?.id;if(source!==DEM_SOURCE)return false;
   if(terrainFailed||!graphics.terrain)return true;
   // Defer removal outside the map's own source-error event; ignore stale errors after a style swap.
   terrainFailed=true;const epoch=terrainEpoch;
   setTimeout(()=>{if(epoch===terrainEpoch&&terrainFailed&&ready)applyMapGraphics()},0);
   return true;
 }
 $('graphics-buildings').onchange=()=>setGraphics('buildings',$('graphics-buildings').checked);
 $('graphics-terrain').onchange=()=>setGraphics('terrain',$('graphics-terrain').checked);
 $('graphics-relief').onchange=()=>setGraphics('relief',Number($('graphics-relief').value));
 $('graphics-nature').onchange=()=>setGraphics('nature',$('graphics-nature').checked);
 $('graphics-roads').onchange=()=>setGraphics('roads',$('graphics-roads').checked);
 $('graphics-lod').onchange=()=>{lodTier=null;setGraphics('lod',$('graphics-lod').checked)};
 $('map-relief').onclick=()=>setGraphics('terrain',!graphics.terrain);
 graphicsUI();
 function restoreOverlays(){
   if(!map)return;
   clearTimeout(styleWatchdog);styleWatchdog=0;
   for(const [id,color,dash] of [['trail','#26c4a3',false],['route','#a98aff',false],['road',GPS_SKINS[skin].road,false],['direct','#f3a53d',true]]){
     if(!map.getSource(id))map.addSource(id,{type:'geojson',data:empty()});
     if(id==='road'&&!map.getLayer('road-outline'))map.addLayer({id:'road-outline',type:'line',source:id,paint:{'line-color':'#07131f','line-width':11,'line-opacity':0.9},layout:{'line-cap':'round','line-join':'round'}});
     if(!map.getLayer(id)){const paint={'line-color':color,'line-width':id==='road'?7:id==='route'?4:3};if(dash)paint['line-dasharray']=[2,2];map.addLayer({id,type:'line',source:id,paint,layout:{'line-cap':'round','line-join':'round'}})}
   }
   ready=true;geometryCache.clear();installRoadVisual();paintSkin();redraw();measureDriveLayout();buildingFailed=false;applyMapGraphics();
   if(baseKind==='vector')show('skin-status','Nexus Dark · OpenFreeMap vector streets');
 }
 function changeBase(style,kind){
   clearTimeout(styleWatchdog);ready=false;baseKind=kind;resetDetailStyles();resetDynamicLOD();
   // Detach DEM before replacing the style so terrain never points at a discarded source.
   try{detachTerrain()}catch{}buildingFailed=false;applyDetailGraphics();applyDynamicLOD();
   try{map.setStyle(style,{diff:false});}catch(e){if(kind==='vector'){fallbackSkin('Vector style unavailable');return}throw e}
   if(kind==='vector')styleWatchdog=setTimeout(()=>{if(baseKind==='vector'&&!ready)fallbackSkin('Vector style timed out')},12000);
 }
 function fallbackSkin(reason){
   show('skin-status',reason+' · using original street map with dark tint.');
   if(baseKind==='vector')changeBase(rasterStyle(),'raster');else{paintSkin();applyDetailGraphics();applyDynamicLOD();}
 }
 async function setSkin(next,persist=true){
   if(!Object.hasOwn(GPS_SKINS,next))return;
   skin=next;const request=++skinRequest;setSkinUI();
   if(persist)NexusSettings.save(window,'gps-skin',skin);
   if(!map)return;
   map.resize();paintSkin();
   if(skin==='classic'){show('skin-status','');if(baseKind!=='raster')changeBase(rasterStyle(),'raster');else{applyDetailGraphics();applyDynamicLOD()}return;}
   if(baseKind==='vector'){show('skin-status','Nexus Dark · OpenFreeMap vector streets');return}
   show('skin-status','Loading Nexus Dark vector map…');
   try{
     if(!vectorStyle){
       const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),10000);
       try{const response=await fetch('https://tiles.openfreemap.org/styles/fiord',{signal:ctl.signal});if(!response.ok)throw Error('Style request failed');const style=await response.json();
         if(style.version!==8||!Array.isArray(style.layers)||!style.sources)throw Error('Invalid vector style');
         // Preserve navigation labels, reduce POIs and avoid building extrusion.
         for(const layer of style.layers){if(layer.type==='fill-extrusion'||(layer.type==='symbol'&&/^(poi|housenumber)$/.test(layer['source-layer']||'')))layer.layout={...layer.layout,visibility:'none'};}
         vectorStyle=style;
       }finally{clearTimeout(timer)}
     }
     if(request!==skinRequest||skin!=='nexus-dark')return;
     changeBase(JSON.parse(JSON.stringify(vectorStyle)),'vector');
   }catch(e){if(request===skinRequest&&skin==='nexus-dark')fallbackSkin('Vector style unavailable')}
 }
 setSkinUI();
 $('gps-skin').onchange=()=>setSkin($('gps-skin').value);
 $('map-skin').onclick=()=>setSkin(skin==='classic'?'nexus-dark':'classic');
 $('map-more').onclick=()=>{const on=$('map-shell').classList.toggle('tools-open');control('map-more',on)};

// Render completed route and next maneuver only when matched route progress changes.
 let roadVisualRef=null,roadVisualProgress=-Infinity,roadVisualStep=-2,roadVisualGuiding=false,roadVisualTurn=false,roadTurnKey='';
 function routePointAt(along){
   if(!segments.length)return null;const d=Math.max(0,Math.min(routeLength,along));
   let lo=0,hi=segments.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(segments[mid].start+segments[mid].len<d)lo=mid+1;else hi=mid}
   const s=segments[lo],t=Math.max(0,Math.min(1,(d-s.start)/s.len));return {point:blendPoint(s.a,s.b,t),index:lo};
 }
 function completedRoute(along){const at=routePointAt(along);if(!at||along<=0)return [];const out=[segments[0].a];for(let i=0;i<at.index;i++)out.push(segments[i].b);out.push(at.point);return out}
 function installRoadVisual(){
   if(!map.getSource('road-done'))map.addSource('road-done',{type:'geojson',data:empty()});
   if(!map.getLayer('road-done'))map.addLayer({id:'road-done',type:'line',source:'road-done',paint:{'line-color':'#8395aa','line-width':7},layout:{'line-cap':'round','line-join':'round'}});
   if(!map.getSource('next-turn'))map.addSource('next-turn',{type:'geojson',data:empty()});
   if(!map.getLayer('next-turn'))map.addLayer({id:'next-turn',type:'circle',source:'next-turn',paint:{'circle-radius':6,'circle-color':'#45d6ff','circle-stroke-width':3,'circle-stroke-color':'#142432'}});
   roadVisualRef=null;roadVisualProgress=-Infinity;roadVisualStep=-2;roadTurnKey='';
 }
 function syncRoadVisual(force=false){
   if(!ready||document.hidden||!map?.getSource('road-done')||!map.getSource('next-turn'))return;
   const newRoute=roadVisualRef!==roadPoints,step=steps[stepIndex],turnVisible=Boolean(guiding&&step&&routeMeters&&Number.isFinite(turnAhead));
   const changed=newRoute||Math.abs(routeProgress-roadVisualProgress)>=(perfMode==='battery'?12:5)||guiding!==roadVisualGuiding;
   if(changed){const done=completedRoute(routeProgress);map.getSource('road-done').setData(done.length>1?feature('LineString',done):empty());geometryUploads++;roadVisualProgress=routeProgress;}
   else geometrySkips++;
   const key=turnVisible?String(stepIndex):'none';
   if(newRoute||key!==roadTurnKey){const at=turnVisible?routePointAt(step.start/routeMeters*routeLength):null;map.getSource('next-turn').setData(at?feature('Point',at.point):empty());geometryUploads++;roadTurnKey=key;}
   else geometrySkips++;
   roadVisualRef=roadPoints;roadVisualStep=stepIndex;roadVisualGuiding=guiding;roadVisualTurn=turnVisible;
 }
 // GeoJSON source updates cross into the map worker. Avoid re-uploading unchanged geometry.
 const geometryCache=new Map();
 function geometryChanged(prev,points){return !prev||prev.ref!==points||prev.length!==points.length||prev.first!==points[0]||prev.last!==points[points.length-1];}
 function uploadLine(id,points){
   const src=map.getSource(id);if(!src)return;
   const prev=geometryCache.get(id);
   // The route/trail arrays are replaced, appended or shifted; no in-place point edits.
   if(!geometryChanged(prev,points)){geometrySkips++;return}
   geometryCache.set(id,{ref:points,length:points.length,first:points[0],last:points[points.length-1]});
   src.setData(points.length>1?feature('LineString',points):empty());geometryUploads++;
 }
 let directVisual=[],directFix=null,directDest=null;
 function redraw(){
   if(!ready||document.hidden)return;
   const directActive=Boolean(fix&&dest&&!roadPoints.length);
   if(directActive){if(!directVisual.length||fix!==directFix||dest!==directDest){directFix=fix;directDest=dest;directVisual=[fix,dest]}}
   else if(directVisual.length){directVisual=[];directFix=null;directDest=null;}
   uploadLine('trail',trail);uploadLine('route',route);uploadLine('road',roadPoints);uploadLine('direct',directVisual);
   syncRoadVisual();
 }
function camera(zoom){if(!map||!fix)return;const p=smoothEnabled&&visualPoint?visualPoint:fix,h=smoothEnabled?visualHeading:heading;driveView(p,h,performance.now(),true,zoom);scheduleFrame();}
function setFollow(v){follow=v;driveManual=!v;if(!v&&driveApplied)resetDriveCamera();if(v)driveFrameAt=0;control('follow',v);show('follow',v?'Following GPS':'Re-centre');refreshDriveUI();applyDynamicLOD();}
function updateDestination(){
 if(!dest||!fix){show('remaining','—');show('direction','—');return}
 const d=distance(fix,dest),b=bearing(fix,dest);show('remaining',fmt(d));show('direction',Math.round(b)+'° · '+['N','NE','E','SE','S','SW','W','NW'][Math.round(b/45)%8]);
 if(d<35&&!arrived&&watch!==null&&!guiding){arrived=true;if(voice&&'speechSynthesis' in window){const u=new SpeechSynthesisUtterance('You are near your waypoint.');speechSynthesis.speak(u)}}
 if(d>70)arrived=false;
}
function setDestination(p,name){if(!valid(p))return;clearRoad();dest=p;arrived=false;show('target',name||'Map waypoint');navStatus('Destination: '+(name||'Map waypoint')+' · select Directions');$('lat').value=p[1].toFixed(6);$('lng').value=p[0].toFixed(6);if(map){if(!pin)pin=new maplibregl.Marker({color:'#ffbe68'});pin.setLngLat(p).addTo(map)}redraw();updateDestination();}
function refreshSaved(){const el=$('favorites');el.replaceChildren(new Option('Saved places…',''));saved.forEach((s,i)=>el.add(new Option(s.name,String(i))));}
function update(p){
 if(watch===null)return;
 const c=p.coords,point=[c.longitude,c.latitude];if(!valid(point)||!Number.isFinite(p.timestamp)||p.timestamp<=fixTime)return;
 const previous=fix,previousTime=fixTime;
 fix=point;fixTime=p.timestamp;lastAccuracy=c.accuracy;const good=c.accuracy<=50;
 let course=Number.isFinite(c.heading)&&(!Number.isFinite(c.speed)||c.speed>=0.65)?c.heading:null;
 if(good&&anchor){const d=distance(anchor.point,point),dt=(p.timestamp-anchor.time)/1000;if(d>=Math.max(10,c.accuracy,anchor.accuracy)&&dt>0){if(course===null)course=bearing(anchor.point,point);if(record&&dt<120&&d/dt<90){trip+=d;trail.push(point);if(trail.length>10000)trail.shift()}anchor={point,time:p.timestamp,accuracy:c.accuracy};}}
 if(good&&(!anchor||p.timestamp-anchor.time>120000)){anchor={point,time:p.timestamp,accuracy:c.accuracy};if(record&&!trail.length)trail.push(point);}
 if(course!==null)heading=course;
 show('speed',Number.isFinite(c.speed)?Math.round(Math.max(0,c.speed)*3.6):'—');show('accuracy','±'+Math.round(c.accuracy)+' m');show('course',heading===null?'—':Math.round(heading)+'°');show('trip',fmt(trip));show('coords',point[1].toFixed(5)+', '+point[0].toFixed(5));
 status(good?'GPS active · '+new Date(p.timestamp).toLocaleTimeString():'GPS active · low accuracy');
 if(guiding)updateRoadProgress(point,c.accuracy,p.timestamp,Number.isFinite(c.heading)?c.heading:null,Number.isFinite(c.speed)?c.speed:null);
 takeVisualFix(point,c,course,p.timestamp,previous,previousTime);
 first=false;redraw();updateDestination();show('map-speed',$('speed').textContent);show('map-trip',fmt(trip));scheduleFrame();
}
async function requestWake(){if(watch===null||!$('awake').checked||document.hidden||wake)return;if(!('wakeLock' in navigator)){show('wake-state','Keep-awake unavailable');return;}try{const lock=await navigator.wakeLock.request('screen');if(watch===null||!$('awake').checked){await lock.release();return;}wake=lock;show('wake-state','Screen awake');lock.addEventListener('release',()=>{if(wake===lock){wake=null;show('wake-state','Screen lock released')}})}catch{show('wake-state','Keep-awake unavailable')}}
function releaseWake(){if(wake){const lock=wake;wake=null;lock.release().catch(()=>{});}show('wake-state','Screen normal')}
function stop(){endGuidance();if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null;anchor=null;first=true;resetVisual();if(fix)paintMarker(fix,heading);diagnostics(performance.now());releaseWake();show('speed','—');show('map-speed','—');applyDynamicLOD();$('map-stop').disabled=true;status('GPS stopped · last position retained');$('start').disabled=false;$('stop').disabled=true;}
$('start').onclick=()=>{if(watch!==null)return;if(!isSecureContext||!navigator.geolocation){status('GPS requires HTTPS and a supported browser.');return;}resetVisual();fixTime=0;heading=null;setFollow(true);status('Waiting for GPS permission and position…');$('start').disabled=true;$('stop').disabled=false;$('map-stop').disabled=false;watch=navigator.geolocation.watchPosition(update,e=>{status(['GPS unavailable','Location permission denied','Location unavailable','Waiting for a GPS fix'][e.code]||'GPS error');if(e.code===1){stop();status('Location permission denied. Enable it in browser settings.');}},{enableHighAccuracy:true,maximumAge:0,timeout:15000});diagnostics(performance.now());scheduleFrame();requestWake();};
$('stop').onclick=stop;
$('follow').onclick=()=>{setFollow(true);camera(Math.max(map?.getZoom()??16,15));};
for(const id of ['heading','tilt'])$(id).onchange=()=>{if(id==='tilt'&&driveActive()){drivePrefs.pitch=$('tilt').checked?38:0;$('drive-pitch').value=String(drivePrefs.pitch);persistDrive()}if(follow&&fix)camera();else if(map)map.easeTo({bearing:$('heading').checked?(heading??0):0,pitch:$('tilt').checked?45:0});};
$('night').onchange=paintSkin;
$('awake').onchange=()=>{$('awake').checked?requestWake():releaseWake()};
$('voice').onchange=()=>{voice=$('voice').checked;control('map-voice',voice);if(!voice&&'speechSynthesis' in window)speechSynthesis.cancel();};
$('record').onchange=()=>{record=$('record').checked;anchor=null;};
$('reset').onclick=()=>{trip=0;trail=fix?[fix]:[];anchor=null;show('trip','0 m');show('map-trip','0 m');redraw()};
$('set').onclick=()=>{if(!$('lat').value.trim()||!$('lng').value.trim()){status('Enter latitude and longitude first.');return;}const p=[Number($('lng').value),Number($('lat').value)];if(!valid(p)){status('Enter valid latitude and longitude.');return;}setDestination(p,'Coordinate waypoint');if(map){setFollow(false);map.easeTo({center:p,zoom:15})}};
$('clear').onclick=()=>{clearRoad();dest=null;pin?.remove();show('target','No waypoint');navStatus('Choose a destination, then get directions.');show('remaining','—');show('direction','—');$('lat').value='';$('lng').value='';redraw()};
$('save').onclick=()=>{const name=$('name').value.trim();if(!dest||!name){status('Select a waypoint and enter a place name.');return;}saved.push({name:name.slice(0,80),point:dest.slice()});try{localStorage.setItem('nexus-gps-favorites-v1',JSON.stringify(saved));status('Saved on this device.')}catch{status('Storage unavailable; place saved for this session only.')}refreshSaved()};
$('favorites').onchange=()=>{const s=saved[Number($('favorites').value)];if($('favorites').value!==''&&s){setDestination(s.point,s.name);if(map){setFollow(false);map.easeTo({center:s.point,zoom:15})}}};
$('delete').onclick=()=>{if($('favorites').value==='')return;saved.splice(Number($('favorites').value),1);try{localStorage.setItem('nexus-gps-favorites-v1',JSON.stringify(saved))}catch{}refreshSaved()};
$('gpx').onchange=async()=>{const file=$('gpx').files[0];if(!file)return;try{if(file.size>10e6)throw Error('GPX exceeds 10 MB');const xml=new DOMParser().parseFromString(await file.text(),'application/xml');if(xml.querySelector('parsererror'))throw Error('Invalid GPX');const segments=[...xml.getElementsByTagNameNS('*','trkseg')];const groups=segments.length?segments.map(s=>[...s.getElementsByTagNameNS('*','trkpt')]):[...xml.getElementsByTagNameNS('*','rte')].map(s=>[...s.getElementsByTagNameNS('*','rtept')]);const points=groups[0]||[];const parsed=points.map(n=>n.hasAttribute('lon')&&n.hasAttribute('lat')?[Number(n.getAttribute('lon')),Number(n.getAttribute('lat'))]:null).filter(valid);if(parsed.length<2)throw Error('No usable route or track');route=parsed;redraw();let length=0;for(let i=1;i<route.length;i++)length+=distance(route[i-1],route[i]);show('route-info',fmt(length)+' imported path'+(groups.length>1?' · first segment only':''));setDestination(route[route.length-1],'GPX endpoint');if(map){setFollow(false);const bounds=new maplibregl.LngLatBounds(route[0],route[0]);route.forEach(p=>bounds.extend(p));map.fitBounds(bounds,{padding:55,maxZoom:16,duration:500})}}catch(e){status(e.message||'Unable to read GPX')}finally{$('gpx').value=''}};
$('clear-route').onclick=()=>{route=[];show('route-info','No imported route');redraw()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelVisualFrame();setVisualIdle('Hidden · rendering paused');}else{requestWake();redraw();measureDriveLayout();applyDynamicLOD();if(fix){paintMarker(smoothEnabled&&visualPoint?visualPoint:fix,smoothEnabled?visualHeading:heading);if(follow)camera()}scheduleFrame();diagnostics(performance.now(),predictionMeters(performance.now()));}});
window.addEventListener('pagehide',stop);
setInterval(()=>{if(!document.hidden){const now=performance.now();if(watch!==null){if(guiding&&fixTime&&Date.now()-fixTime>5000&&matchResult?.status!=='stale'){matchResult=NexusRouteMatcher.matchFix(matchState,segments,routeLength,{point:fix,time:fixTime,accuracy:lastAccuracy,stale:true},routeProgress);offSince=0;releaseRouteDisplay();pauseRouteInstructions('GPS signal stale · guidance paused');}diagnostics(now,predictionMeters(now));scheduleFrame()}perfDiagnostics(now);applyDynamicLOD();}},1000);
setInterval(()=>{if(watch!==null&&fixTime&&Date.now()-fixTime>20000){show('speed','—');show('map-speed','—');status('GPS signal stale · last known location')}},5000);
refreshSaved();diagnostics(performance.now());
try{
 if(!window.maplibregl)throw Error('Map library did not load');
 map=new maplibregl.Map({container:'map',center:[0,20],zoom:2,style:rasterStyle(),maxZoom:19,attributionControl:false});
 map.addControl(new maplibregl.AttributionControl({compact:false}),'bottom-right');
 if('ResizeObserver' in window){const observer=new ResizeObserver(measureDriveLayout);observer.observe(map.getContainer());observer.observe($('map-shell').querySelector('.map-bottom'));}else measureDriveLayout();
 map.on('style.load',restoreOverlays);
 // Programmatic adaptive-camera jumpTo can emit zoomend at animation rate.
 let lastLODZoomCheck=-Infinity;
 map.on('zoomend',()=>{const now=performance.now();if(!document.hidden&&now-lastLODZoomCheck>=250){lastLODZoomCheck=now;applyDynamicLOD()}});
 map.on('load',()=>{if(!ready)restoreOverlays();if(skin==='nexus-dark'&&skinRequest===0)setSkin(skin,false)});
 map.on('rotate',()=>{const n=['N','NE','E','SE','S','SW','W','NW'][Math.round(((map.getBearing()+360)%360)/45)%8];if($('map-heading').textContent!==n)show('map-heading',n)});map.on('dragstart',()=>setFollow(false));map.on('rotatestart',e=>{if(e.originalEvent)setFollow(false)});map.on('pitchstart',e=>{if(e.originalEvent)setFollow(false)});map.on('zoomstart',e=>{if(e.originalEvent)setFollow(false)});map.on('click',e=>{if($('pick').checked){setDestination([e.lngLat.lng,e.lngLat.lat],'Map waypoint');$('pick').checked=false;control('map-pick',false);}});
 map.on('error',e=>{if(!handleGraphicsError(e))show('map-state','Map connection issue — GPS readings may still work.');});
}catch(e){show('map-state','Map unavailable: '+e.message+' · GPS readings may still work.')}
})();
