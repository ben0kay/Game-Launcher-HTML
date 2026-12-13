'use strict';

const ParkInspectorShared=(()=>{
 const closureLabels={manual:'Manual closure',breakdown:'Breakdown',hazard:'Hazard',retrofit:'Retrofit shutdown'};
 function create({$,text,M,paint,actions}){
  function priceSection(capability,id){
   const root=id+'-control';
   return {id,root,matches:({b,i})=>!!i[capability]&&M.defaultGuestPrice(b)!==null,
    bind(on){
     $(id).max=M.PRICE_MAX;
     on(id,'input',({b},input)=>{if(M.setGuestPrice(b,input.valueAsNumber))paint();});
     on(id+'-reset','click',({b})=>{if(M.resetGuestPrice(b))paint();});
    },
    paint({b,i}){
     const value=M.guestPrice(b),display=value?'$'+value:'Free',defaultPrice=M.defaultGuestPrice(b);
     // A refresh must not disturb the current slider interaction.
     if($(id).value!==String(value))$(id).value=String(value);
     text(id+'-value',display);
     $(id).setAttribute('aria-valuetext',display);
     $(id+'-reset').disabled=value===defaultPrice;
     $(id+'-reset').title='Restore default ($'+defaultPrice+')';
     if(capability==='service'){
      const label=$(root).querySelector('label');
      const name=i.service.indoor?'Visit fee':'Price per '+(i.service.unit||'item');
      if(label.textContent!==name)label.textContent=name;
     }
    }};
  }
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
    text('building-down-reasons',reasons.map(reason=>closureLabels[reason]).join(' · ')||'No shutdown reasons');
    $('building-manual').hidden=!!r||!!game;
    text('building-manual',b.open===false?'Open building':'Close building');
    const automatic=!!r&&reasons.includes('breakdown'),cost=M.repairCost(b);
    $('building-repair-status').hidden=!automatic;
    if(automatic){
     const {worker,phase,connected,progress,minutes,severity}=crew.repairInfo(b);
     const status=worker?({approach:worker.name+' is on the way',waiting:'Waiting for riders and queue to clear',
      enter:worker.name+' is walking to the ride',work:worker.name+' repairing · '+Math.floor(progress*100)+'%',
      exit:'Repair complete · mechanic leaving'})[phase]:
      !connected?'Connect the ride’s public access':!crew.workers.some(w=>w.roleId==='mechanic')?'Hire a mechanic at the Recruitment Centre':'Waiting for an available mechanic';
     text('building-repair-status',status+' · '+minutes+' park min of work · '+severity.toFixed(1)+'× complexity');
    }
    const repair=$('building-repair');
    repair.hidden=!!game||automatic;
    text('building-repair','Repair · $'+cost.toLocaleString('en-US'));
    repair.disabled=automatic||!!construction||!!(r&&(r.queue.length||r.riders.length||r.evacuating))||
     condition>=100&&!b.breakdown||state.cash<cost;
   }};
  return [maintenance,priceSection('ride','ride-price'),priceSection('carnival','carnival-price'),priceSection('service','shop-price')];
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkInspectorShared;
