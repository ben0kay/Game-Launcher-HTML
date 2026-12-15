'use strict';
const ParkMedicInspector=(()=>{
 const labels={available:'Available for dispatch',assigned:'Responding to patient',treating:'Providing first aid',stabilizing:'Stabilizing patient','awaiting-transport':'Awaiting transport',transporting:'Transporting patient','centre-approach':'Heading to Trauma Centre',standby:'Centre standby','ward-care':'Supervising recovery'};
 const active=new Set(['assigned','treating','stabilizing','transporting','ward-care','centre-approach']);
 function create({inspector,getMedical}){
  const {$,text}=inspector,root=$('staff-medical'),meter=$('staff-medical-progress'),fill=$('staff-medical-fill');
  function paint({person}){
   const info=getMedical()?.medicInfo(person);if(!info)return;
   const s=info.stats,status=labels[info.status]??info.status;
   root.dataset.active=active.has(info.status)?'yes':'no';root.dataset.severity=info.severity??'none';
   text('staff-medical-status',status);
   text('staff-medical-detail',info.patient?(info.severity[0].toUpperCase()+info.severity.slice(1)+' · '+info.patient+' · '+info.team+'/'+info.required+' medics'):
    info.centre?'Trauma Centre · '+(info.status==='ward-care'?info.occupied+'/'+info.capacity+' occupied beds':info.status==='standby'?'Standby post':'Travel to post'):'No active medical case');
   const percent=info.progress==null?null:Math.round(info.progress);
   meter.hidden=percent==null;const width=(percent??0)+'%';if(fill.style.width!==width)fill.style.width=width;
   meter.setAttribute('aria-valuenow',String(percent??0));text('staff-medical-progress-label',percent==null?'':percent+'% complete');
   text('staff-medical-efficiency',Math.round(info.qualification*100)+'% treatment efficiency');
   for(const key of ['responses','treatments','transports','recoveries'])text('staff-medical-'+key,s[key]);
   text('staff-medical-average',s.averageResponse==null?'—':s.averageResponse.toFixed(1)+' min');
  }
  return {id:'staff-medical',kind:'staff',root:'staff-medical',matches:({person})=>person.roleId==='medic'&&!!getMedical(),paint,
   deactivate(){root.dataset.active='no';}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkMedicInspector;
