'use strict';

const ParkCoasterEditor=(()=>{
 const labels={height:'Height',pitch:'Pitch',yaw:'Yaw',bank:'Banking'};
 const degrees=180/Math.PI;
 function stepped(value,{min,max,step}){
  return Math.max(min,Math.min(max,min+Math.round((value-min)/step)*step));
 }
 function create({root,model,getPark,target,changed,notify,finish,refresh,getRuntime,overlay:overlayOptions}){
  let build,profile,ends,position,values,editing,fields,autoHeading,autoGrade,buttons,list,readout,closing;
  let circuitWarning,warningRoute,world,worldRevision,previewPlan,ghost,dirty,justCommitted=false;
  const api=model.coaster;
  const overlay=overlayOptions?ParkCoasterOverlay.create(overlayOptions):null;
  const runtime=()=>getRuntime?.()?.coasterEditing;
  let selection=null,curveValues=null,curveFields,poseSettings,curveSettings,moveMode=false,paidCheck=null,overlayData=null,previewRevision=null;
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
   editing=index;closing=false;curveValues=null;moveMode=false;
   selection=route().pillars[index]?runtime()?.select(build,'pillar',route().pillars[index].id):null;
   const p=route().pillars[index];
   position=p?{x:p.x,z:p.z}:null;
   if(p)values={height:p.y,pitch:p.pitch,yaw:p.yaw,bank:p.bank};
   else defaults();
   if(autoHeading)autoHeading.checked=!p;
   if(autoGrade)autoGrade.checked=false;
   syncFields();syncActions();invalidate(p);
  }
  function selectSection(id){
   const selected=runtime()?.select(build,'section',id);if(!selected)return false;
   selection=selected;curveValues={...selected.handles};editing=-1;closing=false;moveMode=false;position=null;
   for(const [key,input] of curveFields)input.value=curveValues[key];
   syncActions();invalidate();return true;
  }
  function selectHit(hit){
   if(hit.kind==='pillar'){const index=route().pillars.findIndex(p=>p.id===hit.id);if(index>=0){setEditing(index);return true}}
   if(hit.kind==='section')return selectSection(hit.id);
   return false;
  }
  function syncActions(){
   const r=route();
   list.replaceChildren(option('Add a pillar',-1),...r.pillars.map((_,i)=>option('Pillar '+(i+1),i)),...(runtime()?api.geometry(build).map((record,i)=>option('Span '+(i+1),'section:'+record.section.id)):[]));
   list.value=selection?.kind==='section'?'section:'+selection.id:String(editing);
   if(poseSettings)poseSettings.hidden=selection?.kind==='section';
   if(curveSettings)curveSettings.hidden=selection?.kind!=='section';
   list.options[0].disabled=r.closed;
   buttons.place.textContent=selection||editing>=0?'Apply Changes':'Place Pillar';
   if(buttons.move){buttons.move.hidden=selection?.kind!=='pillar';buttons.move.textContent=moveMode?'Moving · tap ground':'Move pillar';buttons.repair.hidden=true;}
   buttons.remove.hidden=editing<0;
   buttons.cancel.hidden=editing<0&&!closing&&!selection;
   buttons.close.hidden=r.closed||editing>=0||!!selection;
   buttons.close.disabled=r.pillars.length<2;
   buttons.undo.disabled=!api.canUndo(getPark(),build);
  }
  function open(selected){
   justCommitted=false;build=selected;profile=api.profile(build);ends=api.sockets(build);selection=null;paidCheck=overlayData=previewRevision=warningRoute=null;worldRevision=null;moveMode=false;
   const name=element('strong',model.items[build.id].name);
   readout=element('output');
   readout.setAttribute('aria-live','polite');
   list=element('select');
   list.setAttribute('aria-label','Select a draft pillar');
   list.onchange=()=>list.value.startsWith('section:')?selectSection(list.value.slice(8)):setEditing(Number(list.value));
   const settings=element('div');
   settings.className='coaster-fields';poseSettings=settings;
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
   curveSettings=element('div');curveSettings.className='coaster-fields';curveFields=new Map();
   for(const key of ['start','end']){
    const wrap=element('label',key==='start'?'Start tangent':'End tangent'),input=element('input');
    input.type='range';input.min=.1;input.max=profile.span.max;input.step=.1;
    input.oninput=()=>{curveValues[key]=Number(input.value);invalidate()};curveFields.set(key,input);wrap.append(input);curveSettings.append(wrap);
   }
   curveSettings.append(button('Reset curve',()=>{if(!selection)return;curveValues={start:null,end:null};for(const [key,input] of curveFields)input.value=selection.handles[key];invalidate()}));
   const actions=element('div');
   actions.className='coaster-actions';
   buttons={place:button('Place Pillar',()=>commit()),cancel:button('Cancel Edit',cancelEdit),
    remove:button('Remove Pillar',remove),undo:button('Undo',undo),
    close:button('Complete Circuit',complete)};
   if(runtime()){
    buttons.move=button('Move pillar',()=>{moveMode=!moveMode;syncActions();invalidate()});
    buttons.repair=button('Save repair draft',()=>applyAdjustment(true));buttons.repair.hidden=true;
   }
   actions.append(...Object.values(buttons));
   const legend=element('small','● Green: certified · Red: first issue · Grey: unchecked · Diamonds: curve drag');
   legend.className='coaster-validation-legend';
   root.replaceChildren(name,list,settings,curveSettings,actions,readout,...(overlay?[legend]:[]));root.hidden=false;
   setEditing(route().closed?route().pillars.length-1:-1);
  }
  function clear(){
   justCommitted=false;build=profile=ends=world=ghost=null;
   previewPlan=worldRevision=null;selection=curveValues=paidCheck=overlayData=previewRevision=null;overlay?.hide();
   root.hidden=true;
  }
  function cancelEdit(){
   if(closing){closing=false;syncActions();invalidate();return}
   if(selection){if(selection.kind==='section')selectSection(selection.id);else setEditing(editing);return}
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
   if(closing||!tile||!profile.editor.includes('position')||selection&&!moveMode)return;
   const x=(tile.x+.5)*model.TILE,z=(tile.z+.5)*model.TILE;
   if(position?.x===x&&position?.z===z)return;
   justCommitted=false;position={x,z};dirty=true;
  }
  function patch(){
   if(selection?.kind==='section'){
    const delta={};for(const key of ['start','end'])if(curveValues[key]===null||curveValues[key]!==selection.handles[key])delta[key]=curveValues[key];
    return delta;
   }
   const point=proposal()?.point;
   return point&&{x:point.x,y:point.y,z:point.z,yaw:point.yaw,pitch:point.pitch,bank:point.bank};
  }
  function configKey(){return [build.configuration?.trainCars,build.configuration?.trainPassengers].join(':')}
  function updateOverlay(r,plan){
   if(!overlay)return;
   let candidate=plan?.route??r,records;
   try{records=api.geometry(build,candidate)}catch{candidate=r;records=api.geometry(build,r)}
   const changed=!!plan?.sections?.length;
   const diagnostics=plan?.diagnostics?.length?plan.diagnostics:changed&&plan?.ok?[]:paidCheck?.diagnostics??[];
   const certified=!!(plan?plan.ok&&paidCheck?.ok:paidCheck?.ok);
   overlayData={sections:[{id:null,samples:[ends.entry,ends.exit]},...records.map(record=>({id:record.section.id,samples:record.section.samples}))],
    pillars:candidate.pillars,diagnostics,certified,selectedPillar:selection?.kind==='pillar'?selection.id:null,selectedSection:selection?.kind==='section'?selection.id:null};
  }
  function paintOverlay(){overlay?.paint(overlayData)}
  function pick(p,touch){return overlay?.pick(p,touch)}
  function directStart(p,touch){
   if(moveMode)return null;
   const hit=pick(p,touch);if(!hit)return null;
   if(!(selection?.id===hit.id&&selection.kind===hit.kind)&&!selectHit(hit))return null;
   if(hit.kind!=='section'||!hit.handle)return {hit};
   const record=api.geometry(build).find(x=>x.section.id===hit.id);
   if(!record)return {hit};
   const scene=overlayOptions.scene,project=q=>scene.project(q.x,q.y,q.z);
   const tangent=q=>({x:Math.sin(q.yaw)*Math.cos(q.pitch),y:Math.sin(q.pitch),z:Math.cos(q.yaw)*Math.cos(q.pitch)});
   const a=tangent(record.a),b=tangent(record.end),samples=record.section.samples,m=samples[Math.floor(samples.length/2)],base=project(m);
   const axis=(v,sign)=>{const q=project({x:m.x+v.x*.375*sign,y:m.y+v.y*.375*sign,z:m.z+v.z*.375*sign});return q&&base?{x:q.x-base.x,y:q.y-base.y}:null};
   const u=axis(a,1),v=axis(b,-1);
   return {hit,origin:p,initial:{...curveValues},u,v};
  }
  function directMove(drag,p){
   if(!drag.u||!drag.v||selection?.id!==drag.hit.id)return;
   const {u,v,origin,initial}=drag,dx=p.x-origin.x,dy=p.y-origin.y;
   // Damped 2x2 least-squares map from projected midpoint drag to the two
   // existing tangent lengths. No new control points or unconstrained curves.
   const dot=(a,b)=>a.x*b.x+a.y*b.y,lambda=.6,aa=dot(u,u)+lambda,bb=dot(v,v)+lambda,ab=dot(u,v),det=aa*bb-ab*ab;
   const da=u.x*dx+u.y*dy,db=v.x*dx+v.y*dy;
   const bound=n=>Math.max(.1,Math.min(profile.span.max,Math.round(n*10)/10));
   const next={start:bound(initial.start+(bb*da-ab*db)/det),end:bound(initial.end+(aa*db-ab*da)/det)};
   if(next.start===curveValues.start&&next.end===curveValues.end)return;
   curveValues=next;for(const [key,input] of curveFields)input.value=next[key];invalidate();
  }
  function directCancel(drag){
   if(drag.initial&&selection?.id===drag.hit.id){curveValues={...drag.initial};for(const [key,input] of curveFields)input.value=curveValues[key];invalidate()}
  }
  function worldClick(p,touch,tile){
   if(moveMode){if(tile){move(tile);moveMode=false;syncActions();invalidate()}return}
   const hit=pick(p,touch);if(hit&&selectHit(hit))return;
   if(!selection&&tile&&!touch)commit(tile);
  }
  function applyAdjustment(repair=false){
   const ed=runtime(),delta=patch();if(!ed||!selection||!delta||selection.kind==='section'&&!Object.keys(delta).length)return;
   const id=selection.id,kind=selection.kind;
   const result=repair?ed.repair(getPark(),build,selection,delta):ed.commit(getPark(),build,selection,delta);
   if(!result.ok){notify(result.reason);return}
   if(kind==='section')selectSection(id);else setEditing(route().pillars.findIndex(p=>p.id===id));
   paidCheck=warningRoute=null;dirty=true;changed(result.sections??[]);
   if(repair&&result.remainingDiagnostic)notify('Repair saved · '+result.remainingDiagnostic.reason);
  }
  function paint(revision){
   if(!build)return null;
   const park=getPark(),r=route();
   if(justCommitted&&!overlay)return null;
   if(worldRevision!==revision){world=api.environment(park);worldRevision=revision;warningRoute=null;dirty=true}
   const key=configKey();if(previewRevision!==key){previewRevision=key;warningRoute=null;dirty=true}
   const geometryDirty=dirty||!ghost;
   if(geometryDirty){
    dirty=false;
    if(warningRoute!==r){paidCheck=runtime()?.inspect(park,build,world)??null;circuitWarning=paidCheck?.reason??api.readiness(park,build,world).warning;warningRoute=r}
    const proposed=closing?{raw:{...r,closed:true}}:proposal();
    const delta=selection?patch():null;
    previewPlan=selection&&delta?runtime().preview(park,build,selection,delta,world):proposed&&api.preview(park,build,proposed.raw,world,{geometryOnly:true});
    const point=proposed?.point;
    if(point){
     if(autoHeading?.checked){values.yaw=point.yaw;if(fields.has('yaw'))fields.get('yaw').value=point.yaw*degrees}
     if(autoGrade?.checked){values.pitch=point.pitch;if(fields.has('pitch'))fields.get('pitch').value=point.pitch*degrees}
    }
    ghost={coaster:{ok:true,point,socket:previous(),returnSocket:r.closed?null:ends.entry,
     sections:previewPlan?.sections??[],tiles:previewPlan?.tiles??[],support:profile.support}};
    updateOverlay(r,selection?previewPlan:null);
   }
   // Cash changes do not change geometry or collision candidates. Only
   // repaint if affordability crosses the quoted price.
   const plan=previewPlan,available=!!plan?.ok&&plan.change<=park.cash;
   const ok=plan?available:true;
   if(!geometryDirty&&ghost.coaster.ok===ok)return justCommitted?null:ghost;
   if(ghost.coaster.ok!==ok)ghost={coaster:{...ghost.coaster,ok}};
   const point=ghost.coaster.point;
   const price=plan?.change==null?'':plan.change<0?'Refund $'+(-plan.change).toLocaleString():'$'+plan.change.toLocaleString();
   const pose=point?' · '+point.y.toFixed(2)+' wu · '+[point.pitch,point.yaw,point.bank].map(angle=>Math.round(angle*degrees)+'°').join(' / '):'';
   const status=plan?.reason??(plan?(available?(plan.groundRepair?'Existing paid span needs ground-clearance repair':'Ready to build'):'Not enough cash'):'Position a pillar from the highlighted endpoint');
   readout.value=[status,price].filter(Boolean).join(' · ')+pose+(circuitWarning?' · Paid track needs repair: '+circuitWarning:'');
   buttons.place.disabled=closing||!available||!!selection&&!plan?.sections?.length;
   if(buttons.repair)buttons.repair.hidden=!(selection&&paidCheck&&!paidCheck.ok&&paidCheck.diagnostics?.[0]?.code?.startsWith('train-')&&plan?.diagnostics?.[0]?.code?.startsWith('train-'));
   buttons.close.textContent=closing?'Confirm Circuit':'Complete Circuit';
   buttons.close.disabled=r.pillars.length<2||(closing&&!available);
   return justCommitted?null:ghost;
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
   if(selection){applyAdjustment();return}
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
   const result=runtime()?runtime().undo(getPark(),build):api.undo(getPark(),build);
   if(!result.ok){notify(result.reason);return}
   setEditing(route().closed?route().pillars.length-1:-1);changed();
  }
  return {open,clear,commit,move,paint,paintOverlay,worldClick,directStart,directMove,directCancel,cancelEdit,get active(){return !!build}};
 }
 return {create};
})();


// Editor-only screen-space projection of cached authoritative rail samples.
const ParkCoasterOverlay=(()=>{
 const ns='http://www.w3.org/2000/svg';
 const colors={good:'#46cf91',bad:'#ff626b',unknown:'#9eafbf',selected:'#6dc5ff'};
 const distance=(p,a,b)=>{
  const dx=b.x-a.x,dy=b.y-a.y,den=dx*dx+dy*dy;
  const t=den?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/den)):0;
  return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);
 };
 function create({svg,scene,canvas}){
  const doc=svg.ownerDocument,node=(tag,attrs={})=>{const el=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el};
  let data=null,signature='',picks=[],segments=[];
  function hide(){svg.setAttribute('hidden','');data=null;signature='';picks=[];segments=[]}
  function paint(next){
   if(!next||!scene.available){hide();return}
   const rect=canvas.getBoundingClientRect(),project=scene.projector(rect);
   if(!rect.width||!rect.height){hide();return}
   const axes=[[0,0,0],[1,0,0],[0,1,0],[0,0,1]].map(a=>project(...a));
   if(axes.some(q=>!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))){hide();return}
   const key=[rect.left,rect.top,rect.width,rect.height,...axes.flatMap(q=>[q.x,q.y])].join('|');
   if(next===data&&key===signature)return;
   data=next;signature=key;picks=[];segments=[];
   svg.style.left=rect.left+'px';svg.style.top=rect.top+'px';svg.style.width=rect.width+'px';svg.style.height=rect.height+'px';
   svg.setAttribute('viewBox','0 0 '+rect.width+' '+rect.height);
   const screen=p=>project(p.x,p.y+.10,p.z),local=q=>[+(q.x-rect.left).toFixed(1),+(q.y-rect.top).toFixed(1)];
   const paths={good:[],bad:[],unknown:[],selected:[]},markers=[];
   const point=(samples,t)=>{const f=Math.max(0,Math.min(samples.length-1,t*(samples.length-1))),i=Math.min(samples.length-2,Math.floor(f)),a=samples[i],b=samples[i+1],u=f-i;return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u}};
   const line=(a,b,c)=>{if(a&&b){paths[c].push('M'+local(a).join(' ')+'L'+local(b).join(' '));}};
   for(const section of next.sections){
    const samples=section.samples;if(samples.length<2)continue;
    const projected=samples.map(screen);
    for(let i=1;i<projected.length;i++){
     const a=projected[i-1],b=projected[i];if(!a||!b)continue;
     line(a,b,next.certified?'good':'unknown');
     if(section.id===next.selectedSection)line(a,b,'selected');
     if(section.id!==null)segments.push({a,b,id:section.id});
    }
    for(const d of next.diagnostics)for(const where of [d,d.other]){
     if(!where||where.sectionId!==section.id||!where.interval)continue;
     const lo=Math.max(0,where.interval[0]-.012),hi=Math.min(1,where.interval[1]+.012);
     const n=Math.max(1,Math.ceil((hi-lo)*(samples.length-1)));
     for(let j=0;j<n;j++)line(screen(point(samples,lo+(hi-lo)*j/n)),screen(point(samples,lo+(hi-lo)*(j+1)/n)),'bad');
    }
    if(section.id!==null){
     const q=screen(point(samples,.5));if(q){
      picks.push({kind:'section',id:section.id,x:q.x,y:q.y});
      const [x,y]=local(q),selected=section.id===next.selectedSection;
      markers.push(node('rect',{x:x-4,y:y-4,width:8,height:8,rx:2,fill:selected?colors.selected:'#e1b76a',stroke:'#172a3b','stroke-width':1.4}));
     }
    }
   }
   for(const [i,p] of next.pillars.entries()){
    const q=screen(p);if(!q)continue;
    picks.push({kind:'pillar',id:p.id,x:q.x,y:q.y});
    const [x,y]=local(q),selected=p.id===next.selectedPillar;
    markers.push(node('circle',{cx:x,cy:y,r:selected?8:5.5,fill:selected?colors.selected:'#203c52',stroke:'#eaf5ff','stroke-width':1.5}));
    if(selected){const label=node('text',{x:x+10,y:y-9,fill:'#fff','font-size':11,'paint-order':'stroke',stroke:'#172a3b','stroke-width':2});label.textContent='P'+(i+1);markers.push(label)}
   }
   const lines=[];
   for(const c of ['unknown','good','selected','bad'])if(paths[c].length)lines.push(node('path',{d:paths[c].join(' '),fill:'none',stroke:colors[c],'stroke-width':c==='bad'?4:c==='selected'?3:2,'stroke-opacity':c==='unknown'?.65:.95,'stroke-linecap':'round'}));
   svg.replaceChildren(...lines,...markers);svg.removeAttribute('hidden');
  }
  function pick(p,touch=false){
   if(!p)return null;const radius=touch?17:12;
   let hit=null,best=radius;
   for(const q of picks){const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<best){best=d;hit=q}}
   if(hit)return {...hit,handle:hit.kind==='section'};
   best=touch?12:8;
   for(const s of segments){const d=distance(p,s.a,s.b);if(d<best){best=d;hit={kind:'section',id:s.id,handle:false}}}
   return hit;
  }
  return {paint,pick,hide};
 }
 return {create};
})();
