'use strict';

const ParkCoasterEditor=(()=>{
 const labels={height:'Height',pitch:'Pitch',yaw:'Yaw',bank:'Banking'};
 const degrees=180/Math.PI;
 function stepped(value,{min,max,step}){
  return Math.max(min,Math.min(max,min+Math.round((value-min)/step)*step));
 }
 function create({root,model,getPark,target,changed,notify,finish,refresh}){
  let build,profile,ends,position,values,editing,fields,autoHeading,autoGrade,buttons,list,readout,closing;
  let circuitWarning,warningRoute,world,worldRevision,previewPlan,ghost,dirty,justCommitted=false;
  const api=model.coaster;
  const document=root.ownerDocument;
  const route=()=>build.coasterRoute??api.empty;
  const previous=()=>editing<0?route().pillars.at(-1)??ends.exit:route().pillars[editing-1]??ends.exit;
  function defaults(){
   const p=previous();
   values=Object.fromEntries(Object.keys(labels).map(key=>[key,stepped(key==='height'?p.y:p[key],profile.limits[key])]));
  }
  function invalidate(point){justCommitted=false;dirty=true;refresh(point)}
  function element(tag,text){
   const node=document.createElement(tag);
   if(text)node.textContent=text;
   return node;
  }
  function option(label,value){
   const node=element('option',label);
   node.value=String(value);
   return node;
  }
  function button(text,action){
   const node=element('button',text);
   node.type='button';
   node.onclick=action;
   return node;
  }
  function syncFields(){
   for(const [key,input] of fields)input.value=values[key]*(key==='height'?1:degrees);
  }
  function setEditing(index){
   editing=index;closing=false;
   const p=route().pillars[index];
   position=p?{x:p.x,z:p.z}:null;
   if(p)values={height:p.y,pitch:p.pitch,yaw:p.yaw,bank:p.bank};
   else defaults();
   if(autoHeading)autoHeading.checked=!p;
   if(autoGrade)autoGrade.checked=false;
   syncFields();syncActions();invalidate(p);
  }
  function syncActions(){
   const r=route();
   list.replaceChildren(option('Add a pillar',-1),...r.pillars.map((_,i)=>option('Pillar '+(i+1),i)));
   list.value=String(editing);
   list.options[0].disabled=r.closed;
   buttons.place.textContent=editing<0?'Place Pillar':'Apply Changes';
   buttons.remove.hidden=editing<0;
   buttons.cancel.hidden=editing<0&&!closing;
   buttons.close.hidden=r.closed||editing>=0;
   buttons.close.disabled=r.pillars.length<2;
   buttons.undo.disabled=!api.canUndo(getPark(),build);
  }
  function open(selected){
   justCommitted=false;build=selected;profile=api.profile(build);ends=api.sockets(build);
   const name=element('strong',model.items[build.id].name);
   readout=element('output');
   readout.setAttribute('aria-live','polite');
   list=element('select');
   list.setAttribute('aria-label','Select a draft pillar');
   list.onchange=()=>setEditing(Number(list.value));
   const settings=element('div');
   settings.className='coaster-fields';
   fields=new Map();
   for(const [key,label] of Object.entries(labels)){
    if(!profile.editor.includes(key))continue;
    const wrap=element('label',label),input=element('input'),scale=key==='height'?1:degrees;
    input.type='range';
    for(const bound of ['min','max','step'])input[bound]=profile.limits[key][bound]*scale;
    input.oninput=()=>{
     values[key]=stepped(Number(input.value)/scale,profile.limits[key]);
     if(key==='yaw'&&autoHeading)autoHeading.checked=false;
     if(key==='pitch'&&autoGrade)autoGrade.checked=false;
     invalidate();
    };
    fields.set(key,input);wrap.append(input);settings.append(wrap);
   }
   function toggle(key,label){
    if(!profile.editor.includes(key))return null;
    const wrap=element('label',label),input=element('input');
    input.type='checkbox';input.onchange=()=>invalidate();wrap.append(input);settings.append(wrap);
    return input;
   }
   autoHeading=toggle('autoHeading','Auto heading');
   autoGrade=toggle('autoGrade','Auto grade');
   if(profile.editor.includes('reset'))settings.append(button('Reset orientation',()=>{
    const height=values.height;
    defaults();values.height=height;
    values.pitch=stepped(0,profile.limits.pitch);values.bank=stepped(0,profile.limits.bank);
    if(autoHeading)autoHeading.checked=true;
    if(autoGrade)autoGrade.checked=false;
    syncFields();invalidate();
   }));
   const actions=element('div');
   actions.className='coaster-actions';
   buttons={place:button('Place Pillar',()=>commit()),cancel:button('Cancel Edit',cancelEdit),
    remove:button('Remove Pillar',remove),undo:button('Undo',undo),
    close:button('Complete Circuit',complete)};
   actions.append(...Object.values(buttons));
   root.replaceChildren(name,list,settings,actions,readout);root.hidden=false;
   setEditing(route().closed?route().pillars.length-1:-1);
  }
  function clear(){
   justCommitted=false;build=profile=ends=world=ghost=null;
   previewPlan=worldRevision=null;
   root.hidden=true;
  }
  function cancelEdit(){
   if(closing){closing=false;syncActions();invalidate();return}
   if(editing<0||route().closed){finish();return}
   setEditing(-1);
  }
  function proposal(){
   if(!position)return null;
   const r=route(),p=previous(),old=r.pillars[editing];
   if(!old&&r.closed)return null;
   let id=old?.id;
   if(!id){
    let next=r.pillars.length+1;
    while(r.pillars.some(pillar=>pillar.id==='pillar-'+next))next++;
    id='pillar-'+next;
   }
   const {x,z}=position,{height:y}=values;
   const next=editing>=0?r.pillars[editing+1]:null;
   const headingTarget=old&&(next??(r.closed?ends.entry:null))||{x,y,z};
   const dx=headingTarget.x-p.x,dz=headingTarget.z-p.z;
   const yaw=autoHeading?.checked?stepped(Math.atan2(dx,dz),profile.limits.yaw):values.yaw;
   const pitch=autoGrade?.checked?stepped(Math.atan2(headingTarget.y-p.y,Math.hypot(dx,dz)),profile.limits.pitch):values.pitch;
   const point={id,x,y,z,yaw,pitch,bank:values.bank,...(old?.handle===undefined?{}:{handle:old.handle})};
   const pillars=[...r.pillars];
   pillars[editing<0?pillars.length:editing]=point;
   return {raw:{...r,pillars},point};
  }
  function move(tile){
   if(closing||!tile||!profile.editor.includes('position'))return;
   const x=(tile.x+.5)*model.TILE,z=(tile.z+.5)*model.TILE;
   if(position?.x===x&&position?.z===z)return;
   justCommitted=false;position={x,z};dirty=true;
  }
  function paint(revision){
   if(!build)return null;
   const park=getPark(),r=route();
   if(justCommitted)return null;
   if(worldRevision!==revision){world=api.environment(park);worldRevision=revision;warningRoute=null;dirty=true}
   const geometryDirty=dirty||!ghost;
   if(geometryDirty){
    dirty=false;
    if(warningRoute!==r){circuitWarning=api.readiness(park,build,world).warning;warningRoute=r}
    const proposed=closing?{raw:{...r,closed:true}}:proposal();
    previewPlan=proposed&&api.preview(park,build,proposed.raw,world,{geometryOnly:true});
    const point=proposed?.point;
    if(point){
     if(autoHeading?.checked){values.yaw=point.yaw;if(fields.has('yaw'))fields.get('yaw').value=point.yaw*degrees}
     if(autoGrade?.checked){values.pitch=point.pitch;if(fields.has('pitch'))fields.get('pitch').value=point.pitch*degrees}
    }
    ghost={coaster:{ok:true,point,socket:previous(),returnSocket:r.closed?null:ends.entry,
     sections:previewPlan?.sections??[],tiles:previewPlan?.tiles??[],support:profile.support}};
   }
   // Cash changes do not change geometry or collision candidates. Only
   // repaint if affordability crosses the quoted price.
   const plan=previewPlan,available=!!plan?.ok&&plan.change<=park.cash;
   const ok=plan?available:true;
   if(!geometryDirty&&ghost.coaster.ok===ok)return ghost;
   if(ghost.coaster.ok!==ok)ghost={coaster:{...ghost.coaster,ok}};
   const point=ghost.coaster.point;
   const price=plan?.change==null?'':plan.change<0?'Refund $'+(-plan.change).toLocaleString():'$'+plan.change.toLocaleString();
   const pose=point?' · '+point.y.toFixed(2)+' wu · '+[point.pitch,point.yaw,point.bank].map(angle=>Math.round(angle*degrees)+'°').join(' / '):'';
   const status=plan?.reason??(plan?(available?(plan.groundRepair?'Existing paid span needs ground-clearance repair':'Ready to build'):'Not enough cash'):'Position a pillar from the highlighted endpoint');
   readout.value=[status,price].filter(Boolean).join(' · ')+pose+(circuitWarning?' · Paid track needs repair: '+circuitWarning:'');
   buttons.place.disabled=closing||!available;
   buttons.close.textContent=closing?'Confirm Circuit':'Complete Circuit';
   buttons.close.disabled=r.pillars.length<2||(closing&&!available);
   return ghost;
  }
  function save(raw){
   const before=route(),previous=new Set(api.geometry(build).map(record=>record.section));
   const result=api.edit(getPark(),build,raw);
   if(!result.ok){notify(result.reason);return}
   const sections=route()===before?[]:api.geometry(build).map(record=>record.section).filter(section=>!previous.has(section));
   dirty=true;closing=false;
   if(route().closed&&editing<0)setEditing(route().pillars.length-1);
   else syncActions();
   if(sections.length){
    // The previous ghost must not hide the falling paid mesh. Keep the
    // editor open; moving the pointer or changing a control starts a new preview.
    justCommitted=true;ghost=previewPlan=null;buttons.place.disabled=true;
    readout.value=route().closed?'Circuit laid':'Track placed · Move to position the next pillar';
   }
   changed(sections);
  }
  function complete(){
   if(closing){save({...route(),closed:true});return}
   closing=true;syncActions();invalidate();
  }
  function commit(tile=target()){
   if(closing)return;
   if(tile)move(tile);
   const proposed=proposal();
   if(proposed)save(proposed.raw);
  }
  function remove(){
   const r=route();
   if(editing<0)return;
   const pillars=r.pillars.filter((_,i)=>i!==editing);
   const result=api.edit(getPark(),build,{...r,pillars,closed:r.closed&&pillars.length>=2});
   if(!result.ok){notify(result.reason);return}
   setEditing(route().closed?Math.min(editing,pillars.length-1):-1);changed();
  }
  function undo(){
   const result=api.undo(getPark(),build);
   if(!result.ok){notify(result.reason);return}
   setEditing(route().closed?route().pillars.length-1:-1);changed();
  }
  return {open,clear,commit,move,paint,cancelEdit,get active(){return !!build}};
 }
 return {create};
})();
