'use strict';
const ParkInspectorMedical=(()=>{
 const statusLabels={waiting:'Awaiting dispatch',assigned:'Medic en route',treating:'First aid',stabilizing:'Stabilizing', 'awaiting-transport':'Awaiting transport',transporting:'In transit',recovering:'Recovering',discharging:'Discharging',assisting:'Assisted departure',assisted:'Assisted departure'};
 const severityLabels={minor:'Minor',major:'Major',critical:'Critical'};
 const pct=(value,total)=>Number.isFinite(value)&&Number.isFinite(total)&&total>0?Math.max(0,Math.min(100,Math.round(100*value/total))):0;
 function bedView(b,staffed){
  const state=b?.state==='occupied'?'occupied':b?.state==='reserved'?'reserved':'available';
  const severity=severityLabels[b?.severity]??'';
  const progress=state==='occupied'?pct(b.progress,b.recoveryTime):0;
  const status=state==='available'?'Available':state==='reserved'?(b.phase==='transporting'?'Incoming':'Reserved'):b.phase==='discharging'?'Discharging':staffed?'Recovering':'Care paused';
  return {state,severity,progress,status,patient:b?.patient??'',active:state==='occupied'&&staffed&&b.phase==='recovering'};
 }
 function create({$,text,doc,actions}){
  const beds=[],cases=[];
  const put=(node,value)=>{value=String(value);if(node.textContent!==value)node.textContent=value;};
  const attr=(node,key,value)=>{value=String(value);if(node.getAttribute?.(key)!==value)node.setAttribute(key,value);};
  const data=(node,key,value)=>{if(node.dataset[key]!==value)node.dataset[key]=value;};
  const width=(node,value)=>{const v=value+'%';if(node.style.width!==v)node.style.width=v;};
  function element(tag,cls,content){
   const node=doc.createElement(tag);node.className=cls;if(content!==undefined)node.textContent=content;return node;
  }
  function makeBed(index){
   const item=element('article','medical-bed'),title=element('strong','medical-bed-title','Bed '+(index+1));
   const art=element('div','medical-bed-art');
   art.setAttribute('aria-hidden','true');
   art.append(element('i','medical-bed-frame'),element('i','medical-bed-pillow'),element('i','medical-bed-patient'),element('i','medical-bed-blanket'));
   const state=element('span','medical-bed-state'),patient=element('small','medical-bed-name');
   const track=element('div','medical-recovery-track'),fill=element('i','medical-recovery-fill'),progress=element('small','medical-bed-progress');
   track.setAttribute('role','progressbar');track.setAttribute('aria-label','Bed '+(index+1)+' recovery');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');track.append(fill);
   item.append(title,art,state,patient,track,progress);$('medical-bed-status').append(item);
   return {item,state,patient,track,fill,progress};
  }
  function paintBed(row,view){
   data(row.item,'state',view.state);data(row.item,'severity',view.severity.toLowerCase());data(row.item,'active',view.active?'yes':'no');
   put(row.state,view.severity?view.severity+' · '+view.status:view.status);put(row.patient,view.patient||'');
   row.patient.hidden=!view.patient;row.track.hidden=view.state!=='occupied';row.progress.hidden=row.track.hidden;
   width(row.fill,view.progress);attr(row.track,'aria-valuenow',view.progress);put(row.progress,view.progress+'% recovery');
  }
  function paintCases(items){
   const list=$('medical-case-list');const visible=items.slice(0,8);
   visible.forEach((item,index)=>{
    let row=cases[index];
    if(!row){const root=element('div','medical-case-row'),name=element('strong','medical-case-name'),status=element('small','medical-case-status');
     root.append(name,status);list.append(root);row=cases[index]={root,name,status};}
    row.root.hidden=false;data(row.root,'severity',item.severity);put(row.name,(item.patient||'Visitor')+' · '+(severityLabels[item.severity]??'Injury'));
    put(row.status,(statusLabels[item.status]??item.status)+(item.team.length?' · '+item.team.join(', '):''));
   });
   for(let j=visible.length;j<cases.length;j++)cases[j].root.hidden=true;
   const empty=$('medical-case-empty');empty.hidden=items.length>0&&items.length<=8;
   put(empty,items.length>8?'Showing 8 of '+items.length+' active cases':'No active cases');
   text('medical-case-count',items.length?'('+items.length+')':'');
  }
  const section={id:'medical-facility',root:'medical-capacity-controls',matches:({i})=>!!i.medicalFacility,showSummary:false,
   paint({b,i,construction,visitors,state}){
    const root=$('medical-capacity-controls'),info=visitors?.facilities?.medical?.info(b),capacity=i.medicalFacility.capacity,occupied=info?.occupied??0,reserved=info?.reserved??0;
    const staffed=!!info?.careStaff,ready=!!info?.ready;
    data(root,'motion',actions.motion?.()?'on':'off');data(root,'running',state.speed>0?'yes':'no');
    data(root,'status',!ready?'offline':info.busy?'full':occupied&&!staffed?'warning':'ready');
    data(root,'active',occupied&&staffed?'yes':'no');
    text('medical-bed-count',occupied+' / '+capacity);text('medical-reserved-count',reserved);text('medical-free-count',Math.max(0,capacity-occupied-reserved));
    text('medical-access',construction?'Under construction':!info?.connected?'Connect the patient entrance to paving':ready?'Patient entrance connected':'Building unavailable');
    text('medical-admission-status',!ready?'Admissions unavailable':info.busy?'All beds allocated':'Admissions open');
    text('medical-care-status',staffed?'Care duty: '+info.careStaff:occupied?'Care paused · medic needed':'No patients in recovery');
    const p=pct(occupied,capacity),r=pct(reserved,capacity),meter=$('medical-capacity-meter');
    width(meter,p);width($('medical-reserved-meter'),r);attr(meter.parentElement,'aria-valuenow',Math.min(100,p+r));
    attr(meter.parentElement,'aria-valuetext',occupied+' occupied, '+reserved+' reserved of '+capacity+' beds');
    for(let j=0;j<capacity;j++){const row=beds[j]??(beds[j]=makeBed(j));row.item.hidden=false;paintBed(row,bedView(info?.bedStatus?.[j],staffed));}
    for(let j=capacity;j<beds.length;j++)beds[j].item.hidden=true;
    const stats=visitors?.medical?.statistics?.();
    text('medical-park-active',stats?stats.active+' active incidents':'—');text('medical-park-waiting',stats?.waiting??'—');
    text('medical-park-resolved',stats?.resolved??'—');text('medical-park-unmet',stats?.unmet??'—');
    paintCases(visitors?.medical?.inspection?.()??[]);
   },
   deactivate(){const root=$('medical-capacity-controls');data(root,'running','no');data(root,'active','no');}
  };
  return [section];
 }
 return {create,bedView};
})();
if(typeof module!=='undefined')module.exports=ParkInspectorMedical;
