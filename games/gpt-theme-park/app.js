'use strict';
(()=>{
 const $=id=>document.getElementById(id),M=ParkModel,S=ParkScene,canvas=$('world'),store={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let settings=M.prefs(M.read(store,M.PREF),reduced),state=M.defaults(),inPark=false,category=null,selected=null,rotation=0,removing=false,ghost=null,lastPointer=null,revision=0,occupied=new Map(),angle=0,toastTimer=0,last=0,raf=0,dirty=true,lastMinute=-1;
 const q=$('quality'),motion=$('motion'),settingsDialog=$('settings'),menuDialog=$('menu-dialog'),status=$('build-status');
 const pointers=new Map();let gesture=false,pinchDistance=0;
 const baseStatus='Drag to pan · Scroll to zoom · Q/E rotate · Choose a build category';
 function invalidate(){dirty=true;ensureFrame()}
 function toast(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3000)}
 function saveExists(){return M.normalize(M.read(store,M.SAVE))}
 function refreshContinue(){const s=saveExists();$('continue').disabled=!s;$('save-label').textContent=s?'Day '+M.clock(s.minutes).day:'No save yet'}
 function paintClock(){const c=M.clock(state.minutes);$('day').textContent='Day '+c.day+' · Build';$('time').textContent=c.time;$('cash').textContent='$'+state.cash.toLocaleString('en-US');for(const b of document.querySelectorAll('[data-speed]'))b.setAttribute('aria-pressed',String(+b.dataset.speed===state.speed))}
 function rebuild(){occupied=M.occupancy(state);revision++;paintClock();updateGhost();invalidate()}
 function showPark(s){state=M.normalize(s)||M.defaults();inPark=true;$('title-screen').hidden=true;$('park-screen').hidden=false;setCategory(null);S.fit();lastPointer=null;rebuild();lastMinute=Math.floor(state.minutes);$('return-menu').focus({preventScroll:true});invalidate()}
 function showTitle(){inPark=false;clearTool();$('park-screen').hidden=true;$('title-screen').hidden=false;refreshContinue();$('new-park').focus({preventScroll:true});invalidate()}
 function save(){if(M.write(store,M.SAVE,state)){toast('Park saved');refreshContinue();return true}toast('Unable to save: browser storage unavailable');return false}
 function statusText(text,invalid=false){status.textContent=text;status.classList.toggle('invalid',invalid)}
 function clearTool(){selected=null;removing=false;rotation=0;ghost=null;canvas.classList.remove('building');$('bulldoze').setAttribute('aria-pressed','false');for(const b of document.querySelectorAll('[data-build]'))b.setAttribute('aria-pressed','false');statusText(baseStatus);invalidate()}
 function choose(id){if(!S.available){toast('3D rendering is unavailable on this device');return}if(selected===id){clearTool();return}selected=id;removing=false;rotation=0;$('bulldoze').setAttribute('aria-pressed','false');for(const b of document.querySelectorAll('[data-build]'))b.setAttribute('aria-pressed',String(b.dataset.build===id));canvas.classList.add('building');updateGhost();invalidate()}
 function makeItem(c,id,name,subtitle){const row=document.createElement('button');row.type='button';row.className='item';const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('class','icon');icon.setAttribute('aria-hidden','true');const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href','#i-'+c.icon);icon.append(use);const text=document.createElement('div'),strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=name;small.textContent=subtitle;text.append(strong,small);row.append(icon,text);if(id){row.dataset.build=id;row.setAttribute('aria-pressed','false');row.addEventListener('click',()=>choose(id))}else row.disabled=true;return row}
 function setCategory(key){clearTool();category=key;for(const b of document.querySelectorAll('[data-cat]'))b.setAttribute('aria-pressed',String(b.dataset.cat===key));$('category-panel').hidden=!key;if(!key)return;const c=M.catalogue[key];$('category-title').textContent=c.title;$('category-note').textContent=c.ids?'Select to build':'Phase 3 · Coming later';const list=$('catalogue');list.replaceChildren();for(const id of c.ids||[]){const i=M.items[id];list.append(makeItem(c,id,i.name,'$'+i.cost.toLocaleString('en-US')+' · '+i.w+'×'+i.h+' tiles'))}for(const name of c.future||[])list.append(makeItem(c,null,name,'Coming later'))}
 function tileAt(p){if(!p)return null;const w=S.pick(p.x,p.y);return w?{x:Math.floor(w.x/M.TILE),z:Math.floor(w.z/M.TILE)}:null}
 function target(p){const t=tileAt(p);if(!t)return null;if(!selected)return t;const f=M.footprint(selected,0,0,rotation);return {x:t.x-Math.floor(f.w/2),z:t.z-Math.floor(f.h/2)}}
 function updateGhost(){ghost=null;if(!inPark||(!selected&&!removing)){statusText(baseStatus);return}
 const t=target(lastPointer);
 if(removing){if(t&&t.x>=0&&t.z>=0&&t.x<M.GRID&&t.z<M.GRID){const n=occupied.get(t.z*M.GRID+t.x);if(n!==undefined){const b=state.builds[n];ghost={ok:false,f:M.footprint(b.id,b.x,b.z,b.rot)};statusText('Remove '+M.items[b.id].name+' · No refund');return}}statusText('Remove mode · Tap a constructed object');return}
 const i=M.items[selected];if(!t){statusText(i.name+' · $'+i.cost.toLocaleString('en-US')+' · Tap grass to build');return}
 const r=M.check(state,selected,t.x,t.z,rotation,occupied);ghost={ok:r.ok,f:M.footprint(selected,t.x,t.z,rotation)};statusText(i.name+' · $'+i.cost.toLocaleString('en-US')+' · '+r.reason,!r.ok);
 }
 function build(p){lastPointer=p;const t=target(p);if(!t)return;if(removing){if(M.remove(state,t.x,t.z)){rebuild();toast('Object removed')}else toast('Nothing to remove');return}if(!selected)return;const r=M.place(state,selected,t.x,t.z,rotation);if(r.ok){rebuild();toast(M.items[selected].name+' built')}else{updateGhost();invalidate();toast(r.reason)}}
 function openSettings(){q.value=String(settings.quality);motion.checked=settings.motion;settingsDialog.showModal()}
 function applySettings(){settings=M.prefs({quality:+q.value,motion:motion.checked},reduced);if(!M.write(store,M.PREF,settings))toast('Settings applied for this session only');invalidate()}
 function cameraChange(fn){if(!inPark||!S.available)return;fn();updateGhost();invalidate()}
 function rotateBuild(){if(!selected)return;rotation=(rotation+1)%4;updateGhost();invalidate()}
 $('new-park').addEventListener('click',()=>showPark(M.defaults()));$('continue').addEventListener('click',()=>{const s=saveExists();if(s)showPark(s);else refreshContinue()});$('save').addEventListener('click',save);
 for(const id of ['title-settings','park-settings'])$(id).addEventListener('click',openSettings);
 q.addEventListener('change',applySettings);motion.addEventListener('change',applySettings);$('done-settings').addEventListener('click',()=>settingsDialog.close());$('reset-settings').addEventListener('click',()=>{q.value='1';motion.checked=!reduced;applySettings()});
 $('return-menu').addEventListener('click',()=>menuDialog.showModal());$('stay').addEventListener('click',()=>menuDialog.close());$('leave').addEventListener('click',()=>{menuDialog.close();showTitle()});$('save-leave').addEventListener('click',()=>{if(save()){menuDialog.close();showTitle()}});
 for(const b of document.querySelectorAll('[data-speed]'))b.addEventListener('click',()=>{state.speed=+b.dataset.speed;paintClock();invalidate()});
 for(const b of document.querySelectorAll('[data-cat]'))b.addEventListener('click',()=>setCategory(category===b.dataset.cat?null:b.dataset.cat));$('close-panel').addEventListener('click',()=>{const key=category;setCategory(null);document.querySelector('[data-cat="'+key+'"]')?.focus()});
 $('cam-left').onclick=()=>cameraChange(()=>S.rotate(-Math.PI/8));$('cam-right').onclick=()=>cameraChange(()=>S.rotate(Math.PI/8));$('cam-in').onclick=()=>cameraChange(()=>S.zoom(.8));$('cam-out').onclick=()=>cameraChange(()=>S.zoom(1.25));$('cam-home').onclick=()=>cameraChange(()=>S.fit());$('build-rotate').onclick=rotateBuild;
 $('bulldoze').onclick=()=>{if(!S.available)return;const next=!removing;clearTool();removing=next;$('bulldoze').setAttribute('aria-pressed',String(next));canvas.classList.toggle('building',next);updateGhost();invalidate()};
 function point(e){return {x:e.clientX,y:e.clientY}}
 function active(){return inPark&&S.available&&!settingsDialog.open&&!menuDialog.open}
 canvas.addEventListener('contextmenu',e=>{if(inPark)e.preventDefault()});
 canvas.addEventListener('wheel',e=>{if(!active())return;e.preventDefault();lastPointer=point(e);cameraChange(()=>S.zoom(Math.exp(Math.max(-300,Math.min(300,e.deltaY))*.0015)))},{passive:false});
 canvas.addEventListener('pointerdown',e=>{if(!active()||e.button>2)return;e.preventDefault();if(!pointers.size){gesture=e.button!==0;pinchDistance=0}const p=point(e);pointers.set(e.pointerId,{...p,startX:p.x,startY:p.y,button:e.button});try{canvas.setPointerCapture(e.pointerId)}catch{}if(pointers.size>1){gesture=true;const a=[...pointers.values()];pinchDistance=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}lastPointer=p;updateGhost();invalidate()});
 canvas.addEventListener('pointermove',e=>{if(!active())return;const p=point(e),old=pointers.get(e.pointerId);lastPointer=p;if(old){const dx=p.x-old.x,dy=p.y-old.y;const before=[...pointers.values()];pointers.set(e.pointerId,{...old,...p});if(pointers.size>1){gesture=true;const a=[...pointers.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pinchDistance&&d>4)S.zoom(pinchDistance/d);pinchDistance=d;S.pan((a[0].x+a[1].x-before[0].x-before[1].x)/2,(a[0].y+a[1].y-before[0].y-before[1].y)/2)}else{if(Math.hypot(p.x-old.startX,p.y-old.startY)>5)gesture=true;if(gesture){if(old.button===2||e.altKey)S.rotate(dx*.008);else S.pan(dx,dy)}}canvas.classList.toggle('dragging',gesture)}updateGhost();invalidate()});
 function finish(e,cancel=false){const old=pointers.get(e.pointerId);if(!old)return;pointers.delete(e.pointerId);if(!cancel&&!gesture&&!pointers.size&&old.button===0&&active())build(point(e));if(!pointers.size){gesture=false;pinchDistance=0;canvas.classList.remove('dragging')}if(e.pointerType==='touch'){lastPointer=null;updateGhost();invalidate()}}
 canvas.addEventListener('pointerup',e=>finish(e));canvas.addEventListener('pointercancel',e=>finish(e,true));canvas.addEventListener('lostpointercapture',e=>finish(e,true));canvas.addEventListener('pointerleave',()=>{if(!pointers.size){lastPointer=null;updateGhost();invalidate()}});
 document.addEventListener('keydown',e=>{if(!inPark||settingsDialog.open||menuDialog.open||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k==='escape'){if(selected||removing)clearTool();else if(category)setCategory(null);else menuDialog.showModal();return}
 if(!S.available)return;const moves={arrowleft:[35,0],a:[35,0],arrowright:[-35,0],d:[-35,0],arrowup:[0,35],w:[0,35],arrowdown:[0,-35],s:[0,-35]};if(moves[k]){e.preventDefault();cameraChange(()=>S.pan(...moves[k]))}else if(k==='q'||k==='e'){e.preventDefault();cameraChange(()=>S.rotate(k==='q'?-.13:.13))}else if(k==='+'||k==='='){e.preventDefault();cameraChange(()=>S.zoom(.87))}else if(k==='-'){e.preventDefault();cameraChange(()=>S.zoom(1.15))}else if(k==='r')rotateBuild()});
 function frame(now){raf=0;if(document.hidden){last=0;return}const dt=last?Math.min((now-last)/1000,.12):0;last=now;const paused=settingsDialog.open||menuDialog.open,run=!paused&&(!inPark||state.speed>0);
 if(inPark&&run){state.minutes+=dt*2*state.speed;const m=Math.floor(state.minutes);if(m!==lastMinute){lastMinute=m;paintClock()}}
 if(!inPark&&run&&settings.motion){angle=(angle+dt*.15)%(Math.PI*2);dirty=true}
 if(dirty){S.draw(!inPark,angle,settings.quality,state.builds,ghost,!!selected||removing,revision);dirty=false}
 if(run&&(!inPark?settings.motion:true))raf=requestAnimationFrame(frame);else last=0;
 }
 function ensureFrame(){if(!raf&&!document.hidden){last=0;raf=requestAnimationFrame(frame)}}
 for(const d of [settingsDialog,menuDialog])d.addEventListener('close',invalidate);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;last=0}else invalidate()});
 window.addEventListener('resize',invalidate);
 refreshContinue();ensureFrame();
})();
