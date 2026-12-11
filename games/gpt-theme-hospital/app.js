'use strict';
(()=>{
const M=HospitalModel,S=HospitalScene,$=id=>document.getElementById(id),canvas=$('world');
let s=M.fresh(),demo=M.fresh(),active=false,category='Rooms',tool=null,rot=0,hover=null,selected=null,quality=1,grid=true,dirty=true,toastTimer=0,drag=null,points=new Map(),pinch=0;
[['reception',5,12],['gp',5,4],['pharmacy',15,4],['ward',15,10],['bench',9,11],['plant',14,15]].forEach(a=>M.place(demo,...a));
const money=n=>'$'+n.toLocaleString('en-CA'),invalidate=()=>dirty=true;
function saved(){try{return M.restore(localStorage.getItem(M.KEY))}catch{return null}}
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2300)}
function refresh(){const d=saved();$('continue').disabled=!d;$('cash').textContent=money(s.cash);$('rooms').textContent=s.objects.filter(o=>M.types[o.key].category==='Rooms').length;$('day').textContent='Day '+(Math.floor(s.minute/1440)+1);$('clock').textContent=String(Math.floor(s.minute%1440/60)).padStart(2,'0')+':'+String(s.minute%60).padStart(2,'0');document.querySelectorAll('[data-speed]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.speed===s.speed)));document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===category)));$('rotate').disabled=!tool;$('cancel').disabled=!tool&&!selected;canvas.classList.toggle('building',!!tool);$('inspector').hidden=!selected;if(selected){const t=M.types[selected.key];$('selected-name').textContent=t.name;$('selected-size').textContent=M.size(selected.key,selected.rot).join(' × ')+' tiles · '+money(t.cost)}$('hint').textContent=tool?M.types[tool].name+' · '+M.size(tool,rot).join(' × ')+' · '+money(M.types[tool].cost)+' · right-click to cancel':'Click a structure to inspect · drag to pan';invalidate()}
function catalogue(){const el=$('catalogue');el.replaceChildren();for(const [key,t] of Object.entries(M.types)){if(t.category!==category)continue;const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(key===tool));const label=document.createElement('b'),detail=document.createElement('small');label.textContent=t.icon+' '+t.name;detail.textContent=t.w+'×'+t.h+' · '+money(t.cost);b.append(label,detail);b.onclick=()=>{tool=key;rot=0;hover=null;selected=null;catalogue();refresh()};el.append(b)}el.hidden=category==='Pan'}
function cancel(){tool=null;hover=null;selected=null;category='Pan';catalogue();refresh()}
function enter(state){s=state;active=true;$('title').hidden=true;$('game').hidden=false;category='Rooms';tool=null;rot=0;hover=null;selected=null;S.fit();catalogue();refresh()}
function title(){active=false;$('title').hidden=false;$('game').hidden=true;hover=null;selected=null;tool=null;S.fit();refresh()}
function save(){try{localStorage.setItem(M.KEY,JSON.stringify(s));toast('Hospital saved on this device');refresh();return true}catch{toast('Save unavailable on this device');return false}}
$('new').onclick=()=>saved()?$('replace').showModal():enter(M.fresh());$('confirm-new').onclick=()=>{$('replace').close();enter(M.fresh())};$('keep').onclick=()=>$('replace').close();$('continue').onclick=()=>{const d=saved();if(d)enter(d)};
$('save').onclick=save;$('menu').onclick=()=>$('leave').showModal();$('stay').onclick=()=>$('leave').close();$('discard').onclick=()=>{$('leave').close();title()};$('save-return').onclick=()=>{if(save()){$('leave').close();title()}};
$('title-settings').onclick=$('settings').onclick=()=>$('options').showModal();$('done').onclick=()=>$('options').close();$('grid').onchange=e=>{grid=e.target.checked;invalidate()};$('quality').onchange=e=>{quality=+e.target.value;S.resize(quality);invalidate()};
document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{category=b.dataset.cat;tool=null;hover=null;selected=null;catalogue();refresh()});document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{s.speed=+b.dataset.speed;refresh()});
function rotate(){if(!tool)return;rot=1-rot;if(hover){hover.rot=rot;hover.error=M.valid(s,tool,hover.x,hover.y,rot)}refresh()}
$('rotate').onclick=rotate;$('cancel').onclick=cancel;$('close-inspector').onclick=()=>{selected=null;refresh()};$('remove').onclick=()=>{if(selected&&M.remove(s,selected.id)){selected=null;toast('Structure removed');refresh()}};
$('zoom-in').onclick=()=>{S.zoom(1.2);invalidate()};$('zoom-out').onclick=()=>{S.zoom(1/1.2);invalidate()};$('fit').onclick=()=>{S.fit();invalidate()};$('land-fit').onclick=()=>{S.fit(true);hover=null;invalidate()};
function coords(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function preview(p){if(!active||!tool)return;const [x,y]=S.cell(...p);hover={key:tool,x,y,rot,error:M.valid(s,tool,x,y,rot)};invalidate()}
function click(p){if(!active)return;const [x,y]=S.cell(...p);if(tool){const r=M.place(s,tool,x,y,rot);if(r.error)toast(r.error);else{toast(M.types[tool].name+' built');preview(p)}refresh()}else{selected=M.at(s,x,y)||null;refresh()}}
canvas.addEventListener('contextmenu',e=>{e.preventDefault();if(active)cancel()});
canvas.addEventListener('pointerdown',e=>{if(e.button===2)return;const p=coords(e);points.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId);if(points.size===1)drag={start:p,last:p,moved:false,id:e.pointerId};else{drag=null;const a=[...points.values()];pinch=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}});
canvas.addEventListener('pointermove',e=>{const p=coords(e);if(points.has(e.pointerId))points.set(e.pointerId,p);if(points.size>=2){const a=[...points.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pinch>0&&d>0)S.zoom(d/pinch);pinch=d;hover=null;invalidate();return}if(drag&&drag.id===e.pointerId){const dx=p[0]-drag.last[0],dy=p[1]-drag.last[1];if(Math.hypot(p[0]-drag.start[0],p[1]-drag.start[1])>5)drag.moved=true;if(drag.moved){S.pan(dx,dy);hover=null;invalidate()}drag.last=p}else preview(p)});
function end(e){const p=coords(e);if(e.type==='pointerup'&&drag&&drag.id===e.pointerId&&!drag.moved&&points.size===1)click(p);points.delete(e.pointerId);drag=null;pinch=0}
canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('pointerleave',()=>{if(!drag){hover=null;invalidate()}});
canvas.addEventListener('wheel',e=>{e.preventDefault();S.zoom(Math.exp(-e.deltaY*.001));hover=null;invalidate()},{passive:false});
window.addEventListener('keydown',e=>{if(!active||document.querySelector('dialog[open]')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='Escape')cancel();if(e.key.toLowerCase()==='r')rotate()});
window.addEventListener('resize',()=>{S.resize(quality);invalidate()});
setInterval(()=>{if(active&&s.speed&&!document.querySelector('dialog[open]')){s.minute+=s.speed*2;refresh()}},1000);
function frame(){if(dirty){dirty=false;S.draw(active?s:demo,hover,selected,active&&!!tool&&grid)}requestAnimationFrame(frame)}
S.resize(quality);title();frame();
})();