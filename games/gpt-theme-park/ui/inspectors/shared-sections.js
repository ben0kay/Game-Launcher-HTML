'use strict';

const ParkInspectorShared=(()=>{
 const closureLabels={manual:'Manual closure',breakdown:'Breakdown',hazard:'Hazard',retrofit:'Retrofit shutdown',maintenance:'Preventative maintenance',sanitation:'Awaiting toilet cleaning'};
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
      if(M.defaultGuestPrice(b)>0?M.setGuestPriceAdjustment(b,Math.round(value)):M.setGuestPrice(b,value))paint();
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
     input.min=relative?-100:0;input.max=relative?upper:M.PRICE_MAX;input.step=relative?'any':.01;
     const sliderValue=relative?adjustment:value;
     if(input.value!==String(sliderValue))input.value=String(sliderValue);
     text(id+'-value',display);
     const detail=relative?'Default '+money(defaultPrice)+' · '+percent(adjustment):'Default Free · absolute price';
     text(id+'-baseline',detail);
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
  const formatRate=(value,unit)=>value.toLocaleString('en-US',{maximumFractionDigits:2})+' '+unit;
  const utilities={id:'utilities',root:'structure-utilities',
   matches:({i})=>utilityRows.some(([,key])=>(i.utilities?.[key]??0)>0),
   paint({b,i}){
    const demand=M.utilities.demandFor(b);
    for(const [id,key,unit] of utilityRows){
     const root='structure-utility-'+id,baseline=i.utilities[key]??0,current=demand[key];
     const visible=baseline>0,row=$(root);
     if(row.hidden===visible)row.hidden=!visible;
     if(!visible)continue;
     text(root+'-value',formatRate(current,unit));
     const base=$(root+'-baseline'),showBase=current!==baseline;
     if(base.hidden===showBase)base.hidden=!showBase;
     if(showBase)text(root+'-baseline','Base '+formatRate(baseline,unit));
    }
   }};
  const maintenance={id:'maintenance',root:'building-maintenance',matches:({b})=>M.maintainable(b),
   bind(on){
    on('building-manual','click',({b})=>{
     if(M.setDownReason(b,'manual',b.open!==false)){actions.refreshOperatingStatistics?.();paint();actions.invalidate();}
    });
    on('building-repair','click',({b,state})=>{
     if(M.repairBuilding(b,state)){actions.refreshOperatingStatistics?.();actions.paintClock();paint();actions.invalidate();}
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
    const status=reasons.map(reason=>closureLabels[reason]).join(' · ')||'No shutdown reasons';
    const policy=M.mechanicRepair(b)?M.maintenance.policies[M.maintenance.policyId(state,b)]:null;
    text('building-down-reasons',policy?status+' · '+policy.label+(policy.threshold===null?'':' '+policy.threshold+'%'):status);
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
    if(automatic){
     const {worker,phase,connected,progress,minutes,severity}=crew.repairInfo(b);
     const status=worker?({approach:worker.name+' is on the way',waiting:'Waiting for guests to clear',
      enter:worker.name+' is walking to the work site',work:worker.name+' · '+worker.stars+'★ repairing · '+Math.floor(progress*100)+'%',
      exit:'Repair complete · mechanic leaving'})[phase]:
      !connected?'Connect the building’s public access':!crew.workers.some(w=>w.roleId==='mechanic')?'Hire a mechanic at the Recruitment Centre':'Waiting for an available mechanic';
     text('building-repair-status',status+' · '+minutes+' park min of work · '+severity.toFixed(1)+'× complexity');
    }
    const repair=$('building-repair');
    repair.hidden=!!game||automatic;
    text('building-repair','Repair · $'+cost.toLocaleString('en-US'));
    repair.disabled=automatic||M.maintenance?.claimed(b)||!!construction||!!(r&&(r.queue.length||r.riders.length||r.evacuating))||
     condition>=100&&!b.breakdown||state.cash<cost;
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
  const medicalFacility={id:'medical-facility',root:'medical-capacity-controls',matches:({i})=>!!i.medicalFacility,
   paint({b,i,construction,visitors}){
    const info=visitors?.facilities?.medical?.info(b),capacity=i.medicalFacility.capacity,occupied=info?.occupied??0;
    const meter=$('medical-capacity-meter'),percent=Math.round(100*occupied/capacity);
    if(meter.style.width!==percent+'%')meter.style.width=percent+'%';
    meter.parentElement.setAttribute('aria-valuenow',String(percent));
    text('medical-bed-count',occupied+' / '+capacity+' occupied · '+(info?.reserved??0)+' reserved');
    text('medical-access',construction?'Under construction':!info?.connected?'Connect paving at the centre of the patient entrance':info.ready?'Entrance connected · building ready':'Building unavailable');
    text('medical-admission-status',!info?.ready?'Admissions unavailable':info.busy?'All beds allocated':'Admissions open');
    text('medical-care-status',info?.careStaff?'On care duty '+info.careStaff:occupied?'Recovery paused awaiting a medic':'No patients in recovery');
    text('medical-bed-status',info?.bedStatus.map(b=>(b.index+1)+' '+b.state+(b.patient?' ('+b.patient+')':'')).join(' · ')??'');
   },
   summary:({b,visitors})=>{
    const info=visitors?.facilities?.medical?.info(b);
    return (info?.available?'Admissions open':'Admissions unavailable')+' · '+(info?.occupied??0)+' occupied · '+(info?.reserved??0)+' reserved';
   }};
  return [utilities,sanitation,receiver,securityOffice,securityCamera,medicalFacility,maintenance,priceSection('ride','ride-price'),priceSection('carnival','carnival-price'),priceSection('service','shop-price')];
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkInspectorShared;
