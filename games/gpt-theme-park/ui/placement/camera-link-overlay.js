'use strict';
// Transient screen-space connection aid; securityCameras owns all actual links.
const ParkCameraLinkOverlay=(()=>{
 const ns='http://www.w3.org/2000/svg';
 function sameTargets(current,targets){return current.size===targets.length&&targets.every(b=>current.has(b));}
 function electricPath(a,b){
  const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
  if(length<1)return 'M'+a.x+' '+a.y+' L'+b.x+' '+b.y;
  const segments=Math.max(2,Math.min(32,Math.ceil(length/19))),nx=-dy/length,ny=dx/length;
  let d='M'+a.x.toFixed(1)+' '+a.y.toFixed(1);
  for(let i=1;i<segments;i++){
   const t=i/segments,jitter=(i%2?1:-1)*(2.5+(i*7%5)) * Math.min(1,t*5,(1-t)*5);
   d+=' L'+(a.x+dx*t+nx*jitter).toFixed(1)+' '+(a.y+dy*t+ny*jitter).toFixed(1);
  }
  return d+' L'+b.x.toFixed(1)+' '+b.y.toFixed(1);
 }
 function create({doc,svg,scene,canvas,tile,footprint,items}){
  const make=(tag,attrs={})=>{const el=doc.createElementNS(ns,tag);for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));return el;};
  const line=make('g'),halo=make('path',{class:'camera-link-halo'}),core=make('path',{class:'camera-link-core'}),flow=make('path',{class:'camera-link-flow'}),source=make('g',{class:'camera-link-source'}),end=make('circle',{r:5,class:'camera-link-end'}),markers=make('g');
  source.append(make('circle',{r:13,class:'camera-link-pulse'}),make('circle',{r:5,class:'camera-link-origin'}));
  line.append(halo,core,flow,end);svg.append(line,source,markers);
  const entries=new Map();let rect=null;
  function hide(){svg.setAttribute('hidden','');rect=null;for(const e of entries.values())e.point=null;}
  function clear(){hide();markers.replaceChildren();entries.clear();}
  function marker(build){
   const node=make('g',{class:'camera-office-marker'}),ring=make('circle',{r:20,class:'camera-link-pulse'}),disk=make('circle',{r:15,class:'camera-office-disk'}),icon=make('path',{d:'M-2 -5l3 -3a5 5 0 0 1 7 7L5 2 M2 5l-3 3a5 5 0 0 1 -7 -7L-5 -2 M-3 3l6 -6',class:'camera-office-icon'}),tail=make('path',{d:'M-5 14 L0 21 L5 14 Z',class:'camera-office-tail'}),label=make('text',{y:-25,'text-anchor':'middle',class:'camera-office-label'});
   label.textContent='LINK OFFICE';node.append(ring,tail,disk,icon,label);markers.append(node);
   const row={build,node,point:null};entries.set(build,row);return row;
  }
  const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
  function paint({camera,targets,pointer,hover,motion}){
   if(!camera||!scene.available){hide();return;}
   const r=canvas.getBoundingClientRect();if(!r.width||!r.height){hide();return;}rect=r;
   const project=scene.projector(r),toLocal=p=>valid(p)?{x:p.x-r.left,y:p.y-r.top}:null;
   const within=p=>valid(p)&&p.x>=0&&p.x<=r.width&&p.y>=0&&p.y<=r.height;
   svg.style.left=r.left+'px';svg.style.top=r.top+'px';svg.style.width=r.width+'px';svg.style.height=r.height+'px';svg.setAttribute('viewBox','0 0 '+r.width+' '+r.height);
   svg.classList.toggle('camera-link-static',!motion);svg.classList.toggle('camera-link-valid',!!hover);
   for(const [b,row] of entries)if(!targets.has(b)){row.node.remove();entries.delete(b);}
   let closest=null,closestDistance=Infinity;
   const start=toLocal(project((camera.x+.5)*tile,items[camera.id]?.securityCamera?.viewHeight??0,(camera.z+.5)*tile));
   for(const b of targets){
    const row=entries.get(b)??marker(b),f=footprint(b.id,b.x,b.z,b.rot);
    const q=f?toLocal(project((f.x+f.w/2)*tile,(items[b.id]?.height??2)+.8,(f.z+f.h/2)*tile)):null;
    row.point=within(q)?q:null;row.node.style.display=row.point?'':'none';
    if(!row.point)continue;
    row.node.setAttribute('transform','translate('+q.x+' '+q.y+')');row.node.classList.toggle('camera-office-hover',b===hover);
    if(start){const dist=Math.hypot(q.x-start.x,q.y-start.y);if(dist<closestDistance){closestDistance=dist;closest=q;}}
   }
   const cursor=valid(pointer)?toLocal(pointer):null,anchor=entries.get(hover)?.point??(within(cursor)?cursor:closest);
   source.style.display=start?'':'none';
   if(start)source.setAttribute('transform','translate('+start.x+' '+start.y+')');
   line.style.display=start&&anchor?'':'none';
   if(start&&anchor){const d=electricPath(start,anchor);for(const p of [halo,core,flow])p.setAttribute('d',d);end.setAttribute('cx',anchor.x);end.setAttribute('cy',anchor.y);}
   svg.removeAttribute('hidden');
  }
  function pick(p){
   if(!rect||!valid(p)||svg.hasAttribute('hidden'))return null;
   let best=null,distance=25;
   for(const row of entries.values())if(row.point){const d=Math.hypot(p.x-rect.left-row.point.x,p.y-rect.top-row.point.y);if(d<distance){distance=d;best=row.build;}}
   return best;
  }
  return {paint,pick,hide,clear,get visible(){return !svg.hasAttribute('hidden')}};
 }
 return {create,electricPath,sameTargets};
})();
if(typeof module!=='undefined')module.exports=ParkCameraLinkOverlay;
