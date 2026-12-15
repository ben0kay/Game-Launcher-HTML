'use strict';
// Screen-space markers share the staff registry and actual crowd visibility.
// A single SVG path per role keeps DOM size independent of employee count.
const ParkStaffWorldMarkers=(()=>{
 const radius=5,headOffset=2.12,ns='http://www.w3.org/2000/svg';
 function circle(x,y,r=radius){
  return 'M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+(2*r)+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0Z';
 }
 function create({doc,svg,scene,canvas,roles,visible}){
  const rows=new Map();
  for(const role of Object.values(roles)){
   const path=doc.createElementNS(ns,'path');
   path.setAttribute('fill',role.patrolColor??'#d7ebff');path.setAttribute('class','staff-world-dot');
   svg.append(path);rows.set(role.id,{path,d:'',last:''});
  }
  let boundsKey='';
  function hide(){if(!svg.hasAttribute('hidden'))svg.setAttribute('hidden','');}
  function paint(workers,role,pose=null){
   if(role===null||!scene.available){hide();return 0;}
   const r=canvas.getBoundingClientRect();
   if(!r.width||!r.height){hide();return 0;}
   const key=[r.left,r.top,r.width,r.height].join('|');
   if(key!==boundsKey){boundsKey=key;svg.style.left=r.left+'px';svg.style.top=r.top+'px';svg.style.width=r.width+'px';svg.style.height=r.height+'px';svg.setAttribute('viewBox','0 0 '+r.width+' '+r.height);}
   const project=scene.projector(r);
   for(const row of rows.values())row.d='';
   let count=0;
   for(const worker of workers){
    if(!worker.roleId||(role!=='all'&&worker.roleId!==role)||!visible(worker))continue;
    const row=rows.get(worker.roleId);if(!row)continue;
    const g=pose?pose(worker):worker;
    if(!g||!Number.isFinite(g.x)||!Number.isFinite(g.z))continue;
    const q=project(g.x,(g.y||0)+headOffset*(g.scale||1),g.z);
    if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))continue;
    const x=Math.round(q.x-r.left),y=Math.round(q.y-r.top)-4;
    if(x<-radius||y<-radius||x>r.width+radius||y>r.height+radius)continue;
    row.d+=circle(x,y);count++;
   }
   for(const row of rows.values())if(row.d!==row.last){row.path.setAttribute('d',row.d);row.last=row.d;}
   if(count)svg.removeAttribute('hidden');else hide();
   return count;
  }
  return {paint,hide,get visible(){return !svg.hasAttribute('hidden')}};
 }
 return {create,circle};
})();
if(typeof module!=='undefined')module.exports=ParkStaffWorldMarkers;
