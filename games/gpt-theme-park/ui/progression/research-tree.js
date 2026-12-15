'use strict';

// Read-only layout and DOM presentation. Technology IDs are used internally;
// unknown cards and connectors never publish an asset name, ID or thumbnail.
const ParkResearchTree=(()=>{
 const cardW=224,cardH=108,colPitch=290,rowPitch=130,pad=14,top=32;
 const target=ref=>ref.slice(ref.indexOf(':')+1);
 const typeOf=row=>row.kind==='upgrade'?'upgrade':'asset';
 function layout(rows,field='',kind=''){
  const byId=new Map(rows.map(r=>[r.id,r])),included=new Set();
  function include(r){
   if(!r||included.has(r.id))return;
   included.add(r.id);
   for(const ref of r.dependencies)if(!ref.startsWith('milestone:'))include(byId.get(target(ref)));
  }
  for(const r of rows)if((!field||r.field===field)&&(!kind||typeOf(r)===kind))include(r);
  const visible=rows.filter(r=>included.has(r.id)).sort((a,b)=>a.depth-b.depth);
  const counts=new Map(),positions=new Map();
  for(const r of visible){
   const depth=r.depth,index=counts.get(depth)??0;
   counts.set(depth,index+1);
   positions.set(r.id,{x:pad+depth*colPitch,y:top+index*rowPitch});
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
  return {visible,positions,links,depths:[...counts.keys()],width:pad*2+Math.max(0,...counts.keys())*colPitch+cardW,height:top+pad+Math.max(1,...counts.values())*rowPitch};
 }
 function render({root,rows,fields,filter='',kind='',node,button,secretArt,fieldIcons,statusLabels,describe,onSelect,thumbnails}){
  const graph=layout(rows,filter,kind),doc=root.ownerDocument??null;
  if(!graph.visible.length){root.replaceChildren(node('p','No research matches these filters.','research-empty'));thumbnails.observe?.(root,[]);return;}
  const scroll=node('div',undefined,'research-tree-scroll'),stage=node('div',undefined,'research-tree-stage'),previews=[];
  stage.style.width=graph.width+'px';stage.style.height=graph.height+'px';
  const ns='http://www.w3.org/2000/svg';
  if(doc?.createElementNS){
   const svg=doc.createElementNS(ns,'svg');
   svg.setAttribute('class','research-tree-links');svg.setAttribute('viewBox','0 0 '+graph.width+' '+graph.height);
   svg.setAttribute('width',String(graph.width));svg.setAttribute('height',String(graph.height));svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
   for(const link of graph.links){const path=doc.createElementNS(ns,'path');path.setAttribute('d',link.d);path.setAttribute('class','research-edge research-edge-'+link.kind);svg.append(path);}
   stage.append(svg);
  }
  for(const depth of graph.depths){
   const heading=node('div',depth===0?'Starting research':'Research tier '+(depth+1),'research-tree-tier');
   heading.style.left=(pad+depth*colPitch)+'px';stage.append(heading);
  }
  const fieldTitle=id=>fields.find(f=>f.id===id)?.title??'Research';
  for(const row of graph.visible){
   const pos=graph.positions.get(row.id),el=button('','research-node research-tree-node'+(row.discovered?'':' research-secret'),()=>onSelect(row));
   el.style.left=pos.x+'px';el.style.top=pos.y+'px';el.dataset.status=row.status;el.dataset.kind=typeOf(row);
   if((kind&&typeOf(row)!==kind)||(filter&&row.field!==filter))el.dataset.prerequisiteContext='true';
   const art=row.discovered?node('span',fieldIcons[row.field]??'✦','research-node-art'):secretArt();
   const copy=node('span',undefined,'research-node-copy');
   copy.append(node('strong',row.discovered?row.title:'Unknown research'),node('small',statusLabels[row.status]));
   const context=(typeOf(row)==='upgrade'?'Upgrade':'New asset')+' · '+fieldTitle(row.field)+' · Tier '+(row.depth+1);
   copy.append(node('small',context,'research-tree-context'));
   if(row.discovered){
    el.dataset.researchId=row.id;
    const assetId=row.previewAssetId??row.assets[0];
    if(assetId)previews.push({target:art,id:assetId,apply(src){const img=node('img');img.src=src;img.alt='';art.replaceChildren(img);}});
   }else el.setAttribute('aria-label','Unknown research · '+statusLabels[row.status]+' · '+context);
   if(row.dependencies.length){
    const requirement=row.discovered?describe(row.prerequisites):row.dependencies.some(ref=>ref.startsWith('milestone:'))?'Includes milestone prerequisite':'Has research prerequisites';
    if(requirement){const note=node('small',requirement,'research-tree-requirement');note.title=requirement;copy.append(note);}
   }
   el.append(art,copy);stage.append(el);
  }
  scroll.append(stage);root.replaceChildren(scroll);thumbnails.observe?.(root,previews);
 }
 return {layout,render};
})();
if(typeof module!=='undefined')module.exports=ParkResearchTree;
