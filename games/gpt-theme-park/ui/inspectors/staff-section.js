'use strict';

const ParkInspectorStaff=(()=>{
 function create({$,text,M,doc,paint,actions,focusClose,constructionETA,registerContext}){
  registerContext('lounge',({i,b,crew})=>i.staffRest?crew.loungeInfo(b):null);
  registerContext('welfare',({i,b,crew})=>i.staffWelfare&&!i.staffRest?crew.welfareInfo(b):null);
  const rows=new Map();
  const roster={id:'staff-roster',root:'staff-building-open',matches:({i})=>!!(i.recruitment||i.staffWelfare||i.mechanicBase),
   bind:on=>on('staff-building-open','click',({b,i})=>actions.openStaffRoster(i.staffWelfare?b:null)),
   paint:({i})=>text('staff-building-open',i.mechanicBase?'Engineering policy & staff':i.staffRest?'View resting staff':i.staffWelfare?'View staff visits':'Manage staff')};
  const recruitment={id:'recruitment',root:'recruitment-open',matches:({b,i})=>!!i.recruitment&&!M.constructing(b),
   bind:on=>on('recruitment-open','click',()=>actions.openRecruitment()),paint(){}};
  const recruitmentConstruction={id:'recruitment-construction',matches:({i,construction})=>!!i.recruitment&&!!construction,
   paint(){},summary:({construction})=>'Building Recruitment Centre · '+constructionETA(construction)};
  const lounge={id:'lounge',root:'lounge-inspector',matches:({lounge})=>!!lounge,
   paint({lounge,crew}){
    const list=$('lounge-occupants'),workers=lounge.occupants;
    text('lounge-capacity',workers.length+' / '+lounge.capacity+' inside');
    $('lounge-empty').hidden=!!workers.length;
    for(const [worker,row] of rows){
     if(!workers.includes(worker)){row.item.remove();rows.delete(worker);}
    }
    for(const worker of workers){
     let row=rows.get(worker);
     if(!row){
      const item=doc.createElement('li'),name=doc.createElement('strong'),info=doc.createElement('span');
      const button=doc.createElement('button');
      name.textContent=worker.name;button.type='button';button.textContent='Send back';
      button.setAttribute('aria-label','Send '+worker.name+' back to work');
      button.onclick=()=>{
       if(crew.eject(worker)){
        paint();actions.paintStaff();actions.invalidate();focusClose();
       }
      };
      item.append(name,info,button);list.append(item);
      row={item,info};rows.set(worker,row);
     }
     const status='Stamina '+Math.round(worker.stamina)+'% · Happiness '+Math.round(worker.mood)+'% · Boredom '+Math.round(worker.boredom)+'%';
     if(row.info.textContent!==status)row.info.textContent=status;
    }
   },
   summary:({lounge,construction})=>construction?'Under construction · '+constructionETA(construction):
    lounge.connected?'Staff rest area':'Connect the lounge entrance to a public path',
   deactivate(){
    for(const row of rows.values())row.item.remove();
    rows.clear();
   }};
  const welfare={id:'welfare',matches:({welfare})=>!!welfare,paint(){},
   summary:({welfare,construction})=>{
    const state=construction?'Under construction':!welfare.connected?'Connect the entrance to a public path':
     !welfare.available?'Closed':'Accessible · Free for employees';
    return welfare.occupants.length+' / '+welfare.capacity+' inside · '+welfare.reserved+' reserved · '+state;
   }};
  const views=['overview','mechanics','jobs','history'];
  const priorityLabels=['','Routine','Paid retrofit','Urgent','Emergency'];
  const eventLabels={breakdowns:'Breakdown',repairs:'Repair completed',services:'Service completed',maintenanceClosures:'Closed for service'};
  const depotRows=[];
  let view='overview',lastDepot=null,info=null,infoMinute=null;
  const minutes=n=>(n??0).toFixed(1)+' park min';
  function updateDepotRows(items){
   const list=$('engineering-rows');
   for(let i=items.length;i<depotRows.length;i++)depotRows[i].line.hidden=true;
   items.forEach(({label,locate},index)=>{
    let row=depotRows[index];
    if(!row){
     const line=doc.createElement('div'),description=doc.createElement('span'),button=doc.createElement('button');
     button.type='button';button.textContent='Locate';
     line.append(description,' ',button);list.append(line);
     row={line,description,button};depotRows.push(row);
    }
    row.line.hidden=false;
    if(row.description.textContent!==label)row.description.textContent=label;
    row.button.hidden=!locate;
    row.button.onclick=locate??null;
   });
  }
  const depot={id:'maintenance-depot',root:'depot-engineering',matches:({i})=>!!i.mechanicBase,
   bind(on){
    for(const id of views)on('engineering-'+id,'click',()=>{view=id;infoMinute=null;paint();});
    const field=$('engineering-policy');
    for(const [id,policy] of Object.entries(M.maintenance.policies)){
     const option=doc.createElement('option');option.value=id;
     option.textContent=policy.threshold===null?policy.label+' · repairs only':policy.label+' · '+policy.threshold+'%';
     field.append(option);
    }
    on('engineering-policy','change',({crew},input)=>{if(crew.setMaintenancePolicy(input.value)){infoMinute=null;paint();actions.invalidate();}});
   },
   paint({b,crew,state,construction}){
    if(b!==lastDepot){lastDepot=b;view='overview';infoMinute=null;}
    const minute=Math.floor(state.minutes);
    if(minute!==infoMinute){info=crew.engineeringInfo();infoMinute=minute;}
    for(const id of views)$('engineering-'+id).setAttribute('aria-pressed',String(view===id));
    const {mechanics,work,condition,available,standby}=info;
    const metrics=state.maintenanceMetrics??{},counts=state.maintenanceCounts??{};
    const policyId=M.maintenance.policyId(state),policy=M.maintenance.policies[policyId];
    const field=$('engineering-policy');if(field.value!==policyId)field.value=policyId;
    let detail='',items=[];
    if(view==='overview'){
     const local=crew.depotInfo(b);
     const occupancy=construction?'Under construction':!local?.connected?'Connect a public path':
      local.occupants.length+' / '+local.capacity+' mechanics on standby here';
     const availability=metrics.observedMinutes?Math.round(100*(metrics.availableMinutes??0)/metrics.observedMinutes)+'% of measured scheduled ride minutes available':'No measured ride availability yet';
     detail=occupancy+' · '+available+' of '+mechanics.length+' mechanics available · '+work.length+' engineering jobs · '+
      (condition===null?'No eligible assets':Math.round(condition)+'% average condition')+' · '+availability+' · '+policy.label+' policy';
    }else if(view==='mechanics'){
     detail=mechanics.length?'Park mechanics':'No mechanics employed';
     items=mechanics.map(worker=>({label:worker.name+' · '+worker.stars+'★ · '+
      (worker.payrollPaused?'Payroll suspended':worker.rest?'Welfare break':standby(worker)?'Depot standby':worker.job?.provider.label??'Available'),
      locate:()=>actions.locateEngineeringStaff(worker)}));
    }else if(view==='jobs'){
     detail=work.length?work.length+' engineering jobs'+(work.length>24?' · showing first 24':''):'No active or pending engineering jobs';
     items=work.slice(0,24).map(job=>({label:M.items[job.build.id].name+' · '+job.label+' · '+priorityLabels[job.priority]+' · '+Math.floor(job.progress*100)+'% · '+job.status+
      (job.worker?' · '+job.worker.name:''),locate:()=>actions.locateEngineeringBuild(job.build)}));
    }else{
     detail=state.maintenanceHistory?.length?(counts.breakdowns??0)+' breakdowns · '+(counts.repairs??0)+' repairs · '+(counts.services??0)+
      ' services · $'+(metrics.spending??0).toLocaleString('en-US')+' direct costs · '+minutes(metrics.breakdownMinutes)+
      ' breakdown downtime · '+minutes(metrics.serviceMinutes)+' service downtime · '+minutes(metrics.waitingMinutes)+' awaiting mechanics':
      'No recorded maintenance events yet';
     items=(state.maintenanceHistory??[]).slice().reverse().map(event=>({label:M.clock(event.minute).date+' '+M.clock(event.minute).time+
      ' · '+M.items[event.asset].name+' · '+eventLabels[event.type]+(event.stars?' · '+(M.staffCandidates[event.staff]?.name??'Mechanic')+' '+event.stars+'★':'')+
      (event.cost?' · $'+event.cost.toLocaleString('en-US'):'')}));
    }
    text('engineering-details',detail);
    updateDepotRows(items);
   },
   deactivate(){lastDepot=null;infoMinute=null;}
  };
  return [roster,recruitment,recruitmentConstruction,lounge,welfare,depot];
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkInspectorStaff;
