'use strict';

// Read-only layout and DOM presentation. Technology IDs are used internally;
// unknown cards and connectors never publish an asset name, ID or thumbnail.
const ParkResearchTree=(()=>{
 const cardW=132,cardH=126,colPitch=204,rowPitch=144,pad=18,top=32,laneHeader=34;
 const target=ref=>ref.slice(ref.indexOf(':')+1);
 const typeOf=row=>row.kind==='upgrade'?'upgrade':'asset';
 const matchesStatus=(row,status)=>!status||(status==='discovered'?row.discovered:status==='pending'?row.status==='discovered':true);
 function layout(rows,field='',kind='',status='',fields=[]){
  const byId=new Map(rows.map(r=>[r.id,r])),included=new Set();
  function include(r){
   if(!r||included.has(r.id))return;
   included.add(r.id);
   for(const ref of r.dependencies)if(!ref.startsWith('milestone:'))include(byId.get(target(ref)));
  }
  for(const r of rows)if((!field||r.field===field)&&(!kind||typeOf(r)===kind)&&matchesStatus(r,status))include(r);
  const visible=rows.filter(r=>included.has(r.id)).sort((a,b)=>a.depth-b.depth);
  const positions=new Map(),depths=[...new Set(visible.map(r=>r.depth))].sort((a,b)=>a-b),lanes=[];
  const fieldOrder=[...new Set([...fields.map(f=>f.id),...visible.map(r=>r.field)])];
  const width=pad*2+Math.max(0,...depths)*colPitch+cardW;
  let y=top;
  for(const fieldId of fieldOrder){
   const members=visible.filter(r=>r.field===fieldId);
   if(!members.length)continue;
   const counts=new Map();
   for(const r of members){
    const index=counts.get(r.depth)??0;counts.set(r.depth,index+1);
    positions.set(r.id,{x:pad+r.depth*colPitch,y:y+laneHeader+index*rowPitch});
   }
   const height=laneHeader+Math.max(1,...counts.values())*rowPitch+8;
   lanes.push({id:fieldId,y,height});y+=height;
  }
  const links=[];
  for(const r of visible){
   const to=positions.get(r.id);
   for(const ref of new Set(r.dependencies)){
    if(ref.startsWith('milestone:'))continue;
    const from=positions.get(target(ref));if(!from)continue;
    const x=from.x+cardW,y=from.y+cardH/2,ex=to.x,ey=to.y+cardH/2;
    const bend=x+(ex-x)*.45;
    links.push({kind:ref.startsWith('blueprint:')?'blueprint':'research',d:'M '+x+' '+y+' H '+bend+' V '+ey+' H '+ex});
   }
  }
  return {visible,positions,links,depths,lanes,width,height:y+pad};
 }
 function render({root,rows,fields,filter='',kind='',status='',viewport,node,button,secretArt,fieldIcons,statusLabels,describe,onSelect,thumbnails}){
  const graph=layout(rows,filter,kind,status,fields),doc=root.ownerDocument??null;
  if(!graph.visible.length){viewport?.detach();root.replaceChildren(node('p','No research is available.','research-empty'));thumbnails.observe?.(root,[]);return;}
  const scroll=node('div',undefined,'research-tree-scroll'),stage=node('div',undefined,'research-tree-stage'),previews=[];
  stage.style.width=graph.width+'px';stage.style.height=graph.height+'px';
  const fieldTitle=id=>fields.find(f=>f.id===id)?.title??'Research';
  for(const lane of graph.lanes){
   const band=node('div',undefined,'research-tree-lane');band.style.top=lane.y+'px';band.style.height=lane.height+'px';
   band.append(node('span',fieldIcons[lane.id]??'✦','research-lane-icon'),node('strong',fieldTitle(lane.id)));stage.append(band);
  }
  const ns='http://www.w3.org/2000/svg';
  if(doc?.createElementNS){
   const svg=doc.createElementNS(ns,'svg');
   svg.setAttribute('class','research-tree-links');svg.setAttribute('viewBox','0 0 '+graph.width+' '+graph.height);
   svg.setAttribute('width',String(graph.width));svg.setAttribute('height',String(graph.height));svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
   for(const link of graph.links){const path=doc.createElementNS(ns,'path');path.setAttribute('d',link.d);path.setAttribute('class','research-edge research-edge-'+link.kind);svg.append(path);}
   stage.append(svg);
  }
  for(const depth of graph.depths){
   const heading=node('div','Stage '+(depth+1),'research-tree-tier');
   heading.style.left=(pad+depth*colPitch)+'px';stage.append(heading);
  }
  const stateIcons={blocked:'🔒',eligible:'·',researching:'◔',discovered:'✦','acquired-blocked':'✓',available:'✓','research-complete-blocked':'!'};
  for(const row of graph.visible){
   const pos=graph.positions.get(row.id),el=button('','research-node research-tree-node'+(row.discovered?'':' research-secret'),()=>onSelect(row));
   el.style.left=pos.x+'px';el.style.top=pos.y+'px';el.dataset.status=row.status;el.dataset.kind=typeOf(row);
   if((kind&&typeOf(row)!==kind)||(filter&&row.field!==filter)||!matchesStatus(row,status))el.dataset.prerequisiteContext='true';
   const art=node('span',undefined,'research-node-art');
   if(row.discovered)art.append(node('span',fieldIcons[row.field]??'✦'));else art.append(secretArt());
   const copy=node('span',undefined,'research-node-copy');
   copy.append(node('strong',row.discovered?row.title:'Unknown research'),node('small',row.status==='discovered'?'Blueprint · $'+row.acquisitionFee.toLocaleString('en-US'):statusLabels[row.status]));
   const context=(typeOf(row)==='upgrade'?'Upgrade':'New asset')+' · '+fieldTitle(row.field)+' · Stage '+(row.depth+1);
   const state=node('span',stateIcons[row.status]??'·','research-node-state');state.setAttribute('aria-hidden','true');
   el.setAttribute('aria-label',(row.discovered?row.title:'Unknown research')+' · '+statusLabels[row.status]+' · '+context+(row.status==='discovered'?' · $'+row.acquisitionFee.toLocaleString('en-US'):''));
   copy.append(node('small',context,'research-tree-context'));
   if(row.discovered){
    el.dataset.researchId=row.id;
    const assetId=row.previewAssetId??row.assets[0];
    if(assetId)previews.push({target:art,id:assetId,apply(src){const img=node('img');img.src=src;img.alt='';art.replaceChildren(img);}});
   }
   if(row.dependencies.length){
    const requirement=row.discovered?describe(row.prerequisites):row.dependencies.some(ref=>ref.startsWith('milestone:'))?'Includes milestone prerequisite':'Has research prerequisites';
    if(requirement){const note=node('small',requirement,'research-tree-requirement');note.title=requirement;copy.append(note);}
   }
   el.append(art,copy,state);stage.append(el);
  }
  scroll.append(stage);root.replaceChildren(scroll);viewport?.attach(scroll,stage,graph);thumbnails.observe?.(root,previews);
 }
 // Native scrolling and bounded CSS zoom; no simulation or animation loop.
 function createViewport(onZoom=()=>{}){
  let zoom=1,x=0,y=0,list=false,scroll=null,stage=null,graph=null;
  const clamp=value=>Math.round(Math.max(.5,Math.min(2,value))*100)/100;
  function restore(){if(!scroll||list)return;stage.style.zoom=String(zoom);scroll.scrollLeft=x;scroll.scrollTop=y;}
  function setZoom(value,cx,cy){
   if(list)return;const next=clamp(value);if(next===zoom)return;const ratio=next/zoom;
   if(scroll?.clientWidth){cx=cx??scroll.clientWidth/2;cy=cy??scroll.clientHeight/2;x=(scroll.scrollLeft+cx)*ratio-cx;y=(scroll.scrollTop+cy)*ratio-cy;}
   x=Math.max(0,x);y=Math.max(0,y);zoom=next;restore();onZoom(zoom);
  }
  function reset(){zoom=1;x=y=0;restore();onZoom(zoom);}
  function setList(value){list=!!value;if(stage)stage.style.zoom=list?'1':String(zoom);if(!list)restore();}
  function detach(){scroll=stage=graph=null;}
  function attach(el,canvas,layout){
   scroll=el;stage=canvas;graph=layout;stage.style.zoom=list?'1':String(zoom);
   el.tabIndex=0;el.setAttribute('aria-label','Research tree graph. Drag to pan or use arrow keys to scroll.');restore();
   let drag=null,suppress=false;
   el.addEventListener?.('scroll',()=>{if(scroll===el&&!list&&el.clientWidth){x=el.scrollLeft;y=el.scrollTop;}});
   el.addEventListener?.('wheel',e=>{if(list||!e.deltaY)return;e.preventDefault();const rect=el.getBoundingClientRect();setZoom(zoom*(e.deltaY<0?1.1:1/1.1),e.clientX-rect.left-el.clientLeft,e.clientY-rect.top-el.clientTop);},{passive:false});
   el.addEventListener?.('pointerdown',e=>{if(list||e.button!==0||e.isPrimary===false)return;suppress=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:el.scrollLeft,top:el.scrollTop,moved:false};});
   el.addEventListener?.('pointermove',e=>{if(!drag||drag.id!==e.pointerId||list)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<6)return;if(!drag.moved){drag.moved=true;suppress=true;el.setPointerCapture?.(e.pointerId);el.dataset.dragging='true';}e.preventDefault();el.scrollLeft=drag.left-dx;el.scrollTop=drag.top-dy;x=el.scrollLeft;y=el.scrollTop;});
   function end(e){if(!drag||drag.id!==e.pointerId)return;drag=null;delete el.dataset.dragging;}
   for(const event of ['pointerup','pointercancel','lostpointercapture','pointerleave'])el.addEventListener?.(event,e=>{if(event==='pointerleave'&&drag?.moved)return;end(e);});
   el.addEventListener?.('click',e=>{if(suppress&&e.detail!==0){suppress=false;e.preventDefault();e.stopImmediatePropagation();}},true);
  }
  function reveal(id){if(list||!graph||!scroll)return;const pos=graph.positions.get(id);if(!pos)return;x=Math.max(0,(pos.x+cardW/2)*zoom-(scroll.clientWidth||0)/2);y=Math.max(0,(pos.y+cardH/2)*zoom-(scroll.clientHeight||0)/2);restore();}
  onZoom(zoom);
  return {attach,detach,restore,reset,setList,reveal,zoomBy:direction=>setZoom(zoom*Math.pow(1.25,direction)),get zoom(){return zoom;}};
 }
 return {layout,render,createViewport};
})();
if(typeof module!=='undefined')module.exports=ParkResearchTree;
