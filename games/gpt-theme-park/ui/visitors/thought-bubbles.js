'use strict';
// Presentation only: simulation emits thought/arrival/removal notifications.
// Candidate discovery is throttled; displayed bubbles follow the camera every render.
const ParkThoughtBubbles=(()=>{
 const Icons=typeof ParkVisitorIcons!=='undefined'?ParkVisitorIcons:require('./visitor-icons.js');
 const HOLD=2400,LIFETIME=3000,SCAN_MS=100,POOL_LIMIT=25;
 // A surface owns the shared DOM pool and a lazy per-paint camera snapshot.
 function createSurface({document,host,canvas,projector,poolLimit=38}){
  const pool=[];
  function frame(){let value;return ()=>value??(value=projectFrame(canvas,projector))}
  return {frame,create:options=>create({document,host,canvas,projector,pool,poolLimit,...options})};
 }
 function projectFrame(canvas,projector){const box=canvas.getBoundingClientRect();return {box,project:projector(box)}}
 function create({document,host,canvas,projector,thoughtId=g=>g.thought,personVisible=null,headHeight=null,profilePrefix='thought',className='',priority=false,pool=[],poolLimit=POOL_LIMIT}){
  const active=new Map(),pending=new Map(),visible=new Map();
  let mode=null,lastScan=-Infinity,lastSelected=null;
  function release(id){
   const item=visible.get(id);if(!item)return;
   visible.delete(id);item.node.remove();
   if(pool.length<poolLimit)pool.push(item.node);
  }
  function clear(){for(const id of visible.keys())release(id);active.clear();pending.clear();mode=null;lastScan=-Infinity;lastSelected=null}
  function changed(guest){if(mode==='change')pending.set(guest.id,guest)}
  function removed(guest){pending.delete(guest.id);active.delete(guest.id);release(guest.id)}
  function eligible(g){return (!personVisible||personVisible(g))&&!g.rideUnloading&&g.stage!=='gone'&&!(g.externalDelay>0)&&!(g.stage==='shopInside'&&g.shopSeat==null)}
  function position(g,project,box,selected){
   if(!eligible(g))return null;
   const head=g.rideBasis?.up,h=headHeight?headHeight(g):g.stage==='riding'&&!g.accessibleSeat?1.30*g.scale:g.mobility==='wheelchair'?1.65:1.70*g.scale+.25;
   const p=project(g.x+(head?.[0]??0)*h,(g.y||0)+(head?.[1]??1)*h,g.z+(head?.[2]??0)*h);
   if(!p||p.x<box.left+12||p.x>box.right-12||p.y<box.top+15||p.y>box.bottom-15)return null;
   return p.span>70&&!personVisible&&g.id%3!==0&&g.id!==selected?null:p;
  }
  function acquire(g){
   const node=pool.pop()??document.createElement('div');node.className='guest-thought'+(className?' '+className:'');
   delete node.dataset.thought; // a recycled node may now belong to another channel
   const item={guest:g,node};host.append(node);visible.set(g.id,item);return item;
  }
  function paint({now,guests,display,selected=null,max=24,motion=true,thoughtInfo,prof,pose=null,projection=null}){
   if(display==='hidden'){if(mode!==null)clear();return}
   const changedOnly=display==='change';
   if(mode!==display){clear();mode=display;if(changedOnly)for(const g of guests){const info=thoughtInfo(thoughtId(g,now));if(Icons.overhead(info))active.set(g.id,{guest:g,until:info.persistent?Infinity:now+LIFETIME})}}
   if(changedOnly&&pending.size){for(const [id,g] of pending){const info=thoughtInfo(thoughtId(g,now));if(Icons.overhead(info))active.set(id,{guest:g,until:info.persistent?Infinity:now+LIFETIME});else{active.delete(id);release(id)}}pending.clear()}
   if(!guests.length){for(const id of visible.keys())release(id);active.clear();return}
   if(changedOnly&&!active.size&&!visible.size)return;
   const {box,project}=projection?projection():projectFrame(canvas,projector);
   const scan=now-lastScan>=SCAN_MS||lastSelected!==selected;
   let candidates=0,projections=0;
   // Reuse positions within the same paint. Candidate discovery stops at the cap.
   const positions=new Map();
   function locate(g){if(!positions.has(g.id)){projections++;positions.set(g.id,position(pose?pose(g):g,project,box,selected))}return positions.get(g.id)}
   if(scan){
    lastScan=now;lastSelected=selected;
    if(changedOnly)for(const [id,a] of active)if(a.until<=now)active.delete(id);
    let source=changedOnly?active.values():guests;const chosen=new Set();let ordinary=0;
    // Only channels opting into priority incur a full candidate-state scan.
    // Emergency jobs get first access to the same bounded projection budget.
    const ranked=new Map();
    if(priority){const urgent=[],routine=[];for(const value of source){const g=changedOnly?value.guest:value;if(!eligible(g))continue;const info=thoughtInfo(thoughtId(g,now));candidates++;ranked.set(g.id,info);if(Icons.overhead(info))(info.priority>0?urgent:routine).push(value)}source=urgent.concat(routine)}
    for(const value of source){
     const g=changedOnly?value.guest:value;
     if(g.id===selected)continue;
     if(ordinary>=max)break;
     if(!priority)candidates++;
     if(!eligible(g)||!Icons.overhead(priority?ranked.get(g.id):thoughtInfo(thoughtId(g,now)))||!locate(g))continue;
     chosen.add(g.id);ordinary++;if(!visible.has(g.id))acquire(g);
    }
    // Selected guest remains eligible in addition to the ordinary cap.
    const g=selected==null?null:changedOnly?active.get(selected)?.guest:guests.find(v=>v.id===selected);
    if(g&&eligible(g)&&Icons.overhead(thoughtInfo(thoughtId(g,now)))&&locate(g)){chosen.add(g.id);if(!visible.has(g.id))acquire(g)}
    for(const id of visible.keys())if(!chosen.has(id))release(id);
   }
   for(const [id,item] of visible){
    const g=item.guest,remaining=changedOnly?(active.get(id)?.until??0)-now:Infinity;
    const idValue=thoughtId(g,now),info=thoughtInfo(idValue),pos=remaining>0&&Icons.overhead(info)&&eligible(g)?locate(g):null;
    if(!pos){release(id);continue}
    const node=item.node;
    if(node.dataset.thought!==idValue){node.dataset.thought=idValue;node.dataset.color=info.color;Icons.paint(node,info,document);node.title=info.label}
    const pulse=motion?(info.pulse??''):'';
    if(node.dataset.pulse!==pulse)node.dataset.pulse=pulse;
    const transform='translate('+Math.round(pos.x)+'px,'+Math.round(pos.y)+'px) translate(-50%,-100%)';
    if(node.style.transform!==transform)node.style.transform=transform;
    const alpha=String(Math.round((motion&&changedOnly?Math.min(1,remaining/(LIFETIME-HOLD)):1)*100)/100);
    if(node.style.opacity!==alpha)node.style.opacity=alpha;
   }
   prof?.count(profilePrefix+'Candidates',candidates);prof?.count(profilePrefix+'Projections',projections);prof?.count(profilePrefix+'Visible',visible.size);prof?.count(profilePrefix+'Active',active.size);
  }
  return {changed,removed,clear,paint,get hasWork(){return visible.size>0||pending.size>0||active.size>0},get visibleCount(){return visible.size}};
 }
 return {create,createSurface,HOLD,LIFETIME,SCAN_MS};
})();
if(typeof module!=='undefined')module.exports=ParkThoughtBubbles;
