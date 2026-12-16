'use strict';

const ParkInspectorShared=(()=>{
 const closureLabels={manual:'Manual closure',breakdown:'Breakdown',hazard:'Hazard',retrofit:'Retrofit shutdown',maintenance:'Preventative maintenance',sanitation:'Awaiting toilet cleaning'};
 function shutdownLabel(M,b,reasons){return (reasons??[]).map(reason=>reason==='breakdown'?(M.maintenance?.breakdownInfo(b)?.label??closureLabels.breakdown):(closureLabels[reason]??reason)).join(' · ');}
 function create({$,text,M,paint,actions}){
  function priceSection(capability,id){
   const root=id+'-control';
   const money=value=>value?'$'+value.toFixed(2):'Free';
   const percent=value=>{const n=Math.round(value*100)/100;return (n>0?'+':'')+n+'%';};
   let selected=null,upper=100;
   return {id,root,matches:({b,i})=>!!i[capability]&&M.defaultGuestPrice(b)!==null,
    bind(on){
     on(id,'input',({b},input)=>{
      const value=input.valueAsNumber;
      const relative=M.defaultGuestPrice(b)>0;
      // Positive legacy adjustments beyond +100% still fit the upper half.
      const adjustment=relative&&value>0&&upper>100?value*upper/100:value;
      if(relative?M.setGuestPriceAdjustment(b,Math.round(adjustment)):M.setGuestPrice(b,value))paint();
     });
     on(id+'-reset','click',({b})=>{if(M.resetGuestPrice(b))paint();});
    },
    paint({b,i}){
     const value=M.guestPrice(b),display=money(value),defaultPrice=M.defaultGuestPrice(b);
     const adjustment=M.guestPriceAdjustment(b),relative=adjustment!==null,input=$(id);
     if(selected!==b){
      selected=b;
      // Keep legacy prices outside the ordinary +/-100% range reachable without silently changing them.
      upper=relative?Math.min(100*(M.PRICE_MAX/defaultPrice-1),Math.max(100,Math.ceil(adjustment))):M.PRICE_MAX;
     }
     if(relative)upper=Math.min(100*(M.PRICE_MAX/defaultPrice-1),Math.max(upper,Math.ceil(adjustment)));
     input.min=relative?-100:0;input.max=relative?100:M.PRICE_MAX;input.step=relative?'any':.01;
     const sliderValue=relative?(adjustment>0&&upper>100?adjustment*100/upper:adjustment):value;
     if(input.value!==String(sliderValue))input.value=String(sliderValue);
     text(id+'-value',display);
     const detail=relative?'Default '+money(defaultPrice)+' · '+percent(adjustment):'Default Free · absolute price';
     text(id+'-baseline',detail);
     input.title=detail;
     input.setAttribute('aria-valuetext',display+(relative?' ('+percent(adjustment)+' from default)':''));
     input.setAttribute('aria-label',relative?'Price adjustment from default':'Guest price');
     $(id+'-reset').disabled=value===defaultPrice;
     $(id+'-reset').title='Restore default ('+money(defaultPrice)+')';
     if(capability==='service'){
      const label=$(root).querySelector('label');
      const name=i.service.indoor?'Visit fee':'Price per '+(i.service.unit||'item');
      if(label.textContent!==name)label.textContent=name;
     }
    }};
  }
  // Only the selected structure is queried; do not sample park totals here.
  const utilityRows=[['electricity','electricityKw','kW'],['water','waterLitresPerHour','L/h']];
  const formatRate=(value,unit)=>value.toLocaleString('en-US',{maximumFractionDigits:3})+' '+unit;
  const quantityKeys={electricity:'electricityKwh',water:'waterLitres'};
  const utilityVisible=(p,id,key)=>p?.[key]>0||p?.idle?.[key]>0||p?.active?.[key]>0||p?.standby?.[key]>0||
   p?.perService?.[quantityKeys[id]]>0||p?.perDispatch?.[quantityKeys[id]]>0;
  const utilities={id:'utilities',root:'structure-utilities',
   matches:({i})=>utilityRows.some(([id,key])=>utilityVisible(i.utilities,id,key)),
   paint({b,i}){
    const demand=M.utilities.demandFor(b);
    for(const [id,key,unit] of utilityRows){
     const root='structure-utility-'+id,baseline=i.utilities[key]??0,current=demand[key];
     const visible=utilityVisible(i.utilities,id,key),row=$(root);
     if(row.hidden===visible)row.hidden=!visible;
     if(!visible)continue;
     text(root+'-value',formatRate(current,unit));
     const base=$(root+'-baseline'),notes=[];
     const profile=i.utilities;
     const modes=[['Idle','idle'],['Running','active'],['Standby','standby']];
     if(modes.some(([,mode])=>profile[mode])){
      for(const [label,mode] of modes)if(profile[mode])notes.push(label+' '+formatRate(profile[mode][key],unit));
     }else if(baseline&&current!==baseline)notes.push('Base '+formatRate(baseline,unit));
     if(profile.schedule==='night')notes.push('Night only (21:00–05:30)');
     const quantityUnit=id==='electricity'?'kWh':'L';
     const perService=i.utilities.perService?.[quantityKeys[id]],perDispatch=i.utilities.perDispatch?.[quantityKeys[id]];
     if(perService)notes.push(formatRate(perService,quantityUnit)+' per service');
     if(perDispatch)notes.push(formatRate(perDispatch,quantityUnit)+' per dispatch');
     base.hidden=!notes.length;
     if(notes.length)text(root+'-baseline',notes.join(' · '));
    }
   }};
  let approvalShown=null;
  const maintenance={id:'maintenance',root:'building-maintenance',matches:({b})=>M.maintainable(b),
   deactivate(){approvalShown=null;for(const id of ['building-manual','building-repair','building-repair-decline'])$(id).hidden=true;},
   bind(on){
    on('building-manual','click',({b})=>{
     if(M.setDownReason(b,'manual',b.open!==false)){actions.refreshOperatingStatistics?.();paint();actions.invalidate();}
    });
    on('building-repair','click',({b,state})=>{
     if(M.maintenance.awaitingApproval(b)&&actions.openCriticalRepair){actions.openCriticalRepair(b);return;}
     const repaired=M.maintenance.awaitingApproval(b)?
      M.maintenance.approveBreakdown(b,state,approvalShown).ok:M.repairBuilding(b,state);
     if(repaired){actions.refreshOperatingStatistics?.();actions.paintClock();paint();actions.invalidate();}
    });
    on('building-repair-decline','click',({b,state})=>{
     if(M.maintenance.approveBreakdown(b,state,approvalShown,false).ok){paint();actions.invalidate();}
    });
   },
   paint({b,i,r,game,construction,crew,state,operational}){
    const reasons=operational.downReasons,condition=M.condition(b),rating=M.conditionRating(b);
    const conditionLabel=$('building-condition'),meter=$('condition-meter');
    text('building-condition',rating.label+' · '+(condition>0?Math.max(.1,Math.floor(condition*10)/10):0).toFixed(1)+'%');
    conditionLabel.dataset.rating=rating.id;
    conditionLabel.title=i.ride?'Ride happiness gain ×'+rating.happiness.toFixed(2):'Current physical condition';
    meter.style.width=condition+'%';meter.dataset.rating=rating.id;
    meter.parentElement.setAttribute('aria-valuenow',String(condition));
    meter.parentElement.setAttribute('aria-valuetext',conditionLabel.textContent);
    const breakdown=M.maintenance.breakdownInfo(b);
    const policy=M.mechanicRepair(b)?M.maintenance.policies[M.maintenance.policyId(state,b)]:null;
    $('building-down-reasons').hidden=!policy;
    text('building-down-reasons',policy?policy.label+(policy.threshold===null?'':' '+policy.threshold+'%'):'');
    const history=b.maintenanceCounts??{},metrics=b.maintenanceMetrics??{};
    const date=b.lastService===undefined?'No recorded service':M.clock(b.lastService).date+' '+M.clock(b.lastService).time;
    const lastRepair=b.lastRepair===undefined?'—':M.clock(b.lastRepair).date+' '+M.clock(b.lastRepair).time;
    const totals=Object.keys(history).length?
     (history.breakdowns??0)+' breakdowns · '+(history.repairs??0)+' repairs · '+(history.services??0)+' services · '+date+
     ' · Last repair '+lastRepair+' · $'+(metrics.spending??0).toLocaleString('en-US')+' direct · '+
     ((metrics.breakdownMinutes??0)+(metrics.serviceMinutes??0)).toFixed(1)+' park min down':'No recorded maintenance history';
    text('building-maintenance-history','Durability '+M.durability(b)+' · Resistance '+M.resistance(b)+' · '+totals);
    $('building-manual').hidden=!!r||!!game;
    text('building-manual',b.open===false?'Open building':'Close building');
    const automatic=M.mechanicRepair(b)&&reasons.includes('breakdown'),cost=M.repairCost(b);
    const pending=M.maintenance.awaitingApproval(b);
    approvalShown=pending?breakdown.incident:null;
    const service=!automatic&&crew?.serviceInfo?.(b);
    $('building-repair-status').hidden=!automatic&&!service;
    if(service){
     const {worker,phase,connected,progress,completed}=service;
     const status=worker?({approach:worker.name+' is on the way',waiting:'Waiting for guests to clear',
      enter:worker.name+' is approaching the work site',work:worker.name+' · '+worker.stars+'★ servicing · '+Math.floor(progress*100)+'%',
      exit:completed?'Service complete · mechanic leaving':'Service interrupted · mechanic leaving'})[phase]:
      connected?'Service due · waiting for a mechanic':'Service due · connect public access';
     text('building-repair-status',status);
    }
    if(pending){
     text('building-repair-status',breakdown.approval==='declined'?'Parts declined · approval can be reconsidered':'Awaiting approval for repair parts');
    }else if(automatic&&breakdown.mechanics>1){
     const {assigned,present,connected,progress,minutes}=crew.repairInfo(b);
     const status=!connected?'Connect the building’s public access':present===breakdown.mechanics?'Repairing · '+present+'/'+breakdown.mechanics+' present':assigned?'Assembling crew · '+present+'/'+breakdown.mechanics+' present · '+assigned+' assigned':progress?'Interrupted · waiting for full crew':'Waiting for '+breakdown.mechanics+' available mechanics';
     text('building-repair-status',status+' · '+Math.floor(progress*100)+'% · '+minutes+' park min of work');
    }else if(automatic){
     const {worker,phase,connected,progress,minutes,severity}=crew.repairInfo(b);
     const status=worker?({approach:worker.name+' is on the way',waiting:'Waiting for guests to clear',
      enter:worker.name+' is walking to the work site',work:worker.name+' · '+worker.stars+'★ repairing · '+Math.floor(progress*100)+'%',
      exit:'Repair complete · mechanic leaving'})[phase]:
      !connected?'Connect the building’s public access':!crew.workers.some(w=>w.roleId==='mechanic')?'Hire a mechanic at the Recruitment Centre':'Waiting for an available mechanic';
     text('building-repair-status',status+' · '+minutes+' park min of work · '+severity.toFixed(1)+'× complexity');
    }
    const repair=$('building-repair');
    const decline=$('building-repair-decline');
    decline.hidden=!!actions.openCriticalRepair||!pending||breakdown.approval==='declined';
    repair.hidden=!pending&&(!!game||automatic);
    text('building-repair',pending?(actions.openCriticalRepair?'Review repair · $':'Approve parts · $')+breakdown.quote.toLocaleString('en-US'):'Repair · $'+cost.toLocaleString('en-US'));
    const blocked=pending?(!actions.openCriticalRepair&&state.cash<breakdown.quote?'Insufficient funds for repair parts':''):
     automatic?'A mechanic must repair this breakdown':M.maintenance?.claimed(b)?'Maintenance already assigned to a mechanic':construction?'Construction must finish first':
     r?.evacuating?'Wait for the ride to finish evacuating':r?.riders.length?'Wait for all passengers to exit':r?.queue.length?'Close the ride and wait for its queue to clear':
     condition>=100&&!b.breakdown?'Condition is already 100%':state.cash<cost?'Insufficient funds for repair':'';
    repair.disabled=!!blocked;
    repair.title=blocked||(pending?'Review or approve replacement parts; mechanics must complete the repair':'Pay 
   }};
  const sanitation={id:'toilet-cleanliness',matches:({i})=>!!i.sanitation,paint(){},
   summary:({b,crew})=>{
    const phase=crew.toiletCleaningPhase?.(b);
    const status=phase?({approach:'Janitor on the way',waiting:'Waiting for visitors to clear',work:'Cleaning'})[phase]:
     b.sanitationClosed?'Closed · awaiting janitor':'Cleanliness';
    return status+' · '+Math.round(b.toiletCleanliness??100)+'%';
   }};
  const receiver={id:'waste-receiver',matches:({i})=>!!i.wasteReceiver,paint(){},
   summary:({b,crew,construction})=>{
    const info=crew.wasteReceiverInfo?.(b);
    const status=construction?'Under construction':!info?.connected?'Connect a public path':
     info.available?'Accepting deliveries':'Deliveries unavailable';
    return status+' · '+(info?.received??0).toLocaleString()+' waste received'+
     (info?.pending?' · '+info.pending+' loads awaiting recovery'+(info.blocked?' ('+info.blocked+' disconnected)':''):'');
   }};
  const securityOffice={id:'security-office',matches:({i})=>!!i.securityOffice,paint(){},
   summary:({b,i,construction,securityOffices,securityCameras})=>{
    const row=securityOffices?.info(b);
    const status=construction?'Under construction':!row?.connected?'Connect a public path':row.available?'Operational':'Offline';
    return status+' · '+(securityCameras?.assigned(b)??0)+' / '+i.securityOffice.cameraCapacity+' cameras assigned · '+(securityCameras?.active(b)??0)+' active';
   }};
  const securityCamera={id:'security-camera',matches:({i})=>!!i.securityCamera,paint(){},
   summary:({b,i,construction,securityCameras})=>{
    const row=securityCameras?.info(b),office=row?.office;
    return (construction?'Under construction':row?.status??'Unassigned')+' · '+(office?'Office '+office.x+', '+office.z:'No assigned office')+' · '+i.securityCamera.radius+' tile range · rotating detection · '+Math.round(i.securityCamera.deterrence*100)+'% radial deterrence when active';
   }};
  return [utilities,sanitation,receiver,securityOffice,securityCamera,maintenance,priceSection('ride','ride-price'),priceSection('carnival','carnival-price'),priceSection('service','shop-price')];
 }
 return {create,shutdownLabel};
})();
if(typeof module!=='undefined')module.exports=ParkInspectorShared;
+cost.toLocaleString('en-US')+' to restore condition to 100%');
   }};
  const sanitation={id:'toilet-cleanliness',matches:({i})=>!!i.sanitation,paint(){},
   summary:({b,crew})=>{
    const phase=crew.toiletCleaningPhase?.(b);
    const status=phase?({approach:'Janitor on the way',waiting:'Waiting for visitors to clear',work:'Cleaning'})[phase]:
     b.sanitationClosed?'Closed · awaiting janitor':'Cleanliness';
    return status+' · '+Math.round(b.toiletCleanliness??100)+'%';
   }};
  const receiver={id:'waste-receiver',matches:({i})=>!!i.wasteReceiver,paint(){},
   summary:({b,crew,construction})=>{
    const info=crew.wasteReceiverInfo?.(b);
    const status=construction?'Under construction':!info?.connected?'Connect a public path':
     info.available?'Accepting deliveries':'Deliveries unavailable';
    return status+' · '+(info?.received??0).toLocaleString()+' waste received'+
     (info?.pending?' · '+info.pending+' loads awaiting recovery'+(info.blocked?' ('+info.blocked+' disconnected)':''):'');
   }};
  const securityOffice={id:'security-office',matches:({i})=>!!i.securityOffice,paint(){},
   summary:({b,i,construction,securityOffices,securityCameras})=>{
    const row=securityOffices?.info(b);
    const status=construction?'Under construction':!row?.connected?'Connect a public path':row.available?'Operational':'Offline';
    return status+' · '+(securityCameras?.assigned(b)??0)+' / '+i.securityOffice.cameraCapacity+' cameras assigned · '+(securityCameras?.active(b)??0)+' active';
   }};
  const securityCamera={id:'security-camera',matches:({i})=>!!i.securityCamera,paint(){},
   summary:({b,i,construction,securityCameras})=>{
    const row=securityCameras?.info(b),office=row?.office;
    return (construction?'Under construction':row?.status??'Unassigned')+' · '+(office?'Office '+office.x+', '+office.z:'No assigned office')+' · '+i.securityCamera.radius+' tile range · rotating detection · '+Math.round(i.securityCamera.deterrence*100)+'% radial deterrence when active';
   }};
  return [utilities,sanitation,receiver,securityOffice,securityCamera,maintenance,priceSection('ride','ride-price'),priceSection('carnival','carnival-price'),priceSection('service','shop-price')];
 }
 return {create,shutdownLabel};
})();
if(typeof module!=='undefined')module.exports=ParkInspectorShared;
