'use strict';

const ParkInspectorRides=(()=>{
 const closedLabels={closed:'Closed',broken:'Broken down',hazard:'Hazard closure',retrofit:'Retrofit shutdown'};
 function create({$,text,M,C,doc,paint,actions,constructionETA,registerContext}){
  registerContext('r',({i,key,visitors})=>i.ride?visitors.rides.rides.get(key):undefined);
  registerContext('game',({i,key,visitors})=>i.carnival?visitors.carnival.games.get(key):undefined);
  function rideStatus({b,i,r,construction,stateName}){
   const show=r.def.motion==='stationary';
   if(stateName==='closing'&&r.unloading?.length)return 'Unloading '+r.unloading.length+' passengers';
   if(stateName==='closing')return r.phase==='running'?(show?'Finishing current show':'Finishing current ride'):'Clearing the queue';
   if(closedLabels[stateName])return closedLabels[stateName];
   if(construction){
    const stage=construction.shell<1?'Building structure':i.construction?.style==='assembly'?'Installing ride components':'Installing track';
    return stage+' · '+constructionETA(construction);
   }
   if(b.route&&!b.route.complete)return 'Track incomplete';
   if(r.circuitIssue)return r.circuitIssue;
   if(!r.ready)return r.warnings.length>1?'Connect queue and exit':r.warnings[0]?.label||'Connect ride access';
   if(r.unloading?.length)return 'Unloading '+r.unloading.length+' passengers'+(r.fleet&&r.phase==='running'?' · Other boats running':'');
   if(r.def.motion==='stationary')return r.phase==='running'?'Show in progress · '+Math.max(0,Math.ceil(r.duration-r.time))+'s left':r.riders.length?'Seating audience · '+Math.max(0,Math.ceil((r.def.dispatchDelay??10)/M.upgradeEffects.factor(b,'boardingSpeedMultiplier')-r.sinceBoarding))+'s to start':'Waiting for audience';
   if(r.def.wheel)return r.phase==='running'?'Indexing next gondola':'Boarding / unloading gondola';
   return r.phase==='running'?'Running':r.def.walkUp?'Walk-up boarding':'Boarding / waiting';
  }
  const ride={id:'ride-operations',root:'ride-controls',showSummary:false,matches:({r})=>!!r,
   deactivate(){for(const id of ['ride-status','ride-open','track-resume'])$(id).hidden=true;},
   bind(on){
    on('ride-attendant-assign','click',({b})=>actions.assignRideFromInspector?.(b,$('ride-attendant-choice').value));
    on('ride-attendant-clear','click',({b})=>actions.clearRideAssignment?.(b));
    on('track-resume','click',({b})=>{if(b.route&&!b.route.complete)actions.beginTrack(b);});
    on('ride-open','click',({b,r,visitors})=>{
     visitors.setRideOpen(r,b.open===false);actions.refreshOperatingStatistics?.();paint();actions.invalidate();
    });
   },
   paint(ctx){
    const {b,r,stateName}=ctx,show=r.def.motion==='stationary';
    for(const [id,label] of [['ride-capacity',show?'Audience':'Seats'],['ride-cycles',show?'Shows':'Cycles']]){
     const node=$(id).previousElementSibling;if(node&&node.textContent!==label)node.textContent=label;
    }
    $('track-resume').hidden=!b.route||b.route.complete;
    text('ride-status',rideStatus(ctx));
    $('ride-status').hidden=!!closedLabels[stateName];
    $('ride-open').hidden=false;
    const capacity=r.capacity??r.slots?.length??r.def.slots.length,physical=r.physicalCapacity??capacity;
    const composition=r.fleetPlan?' · '+r.fleetPlan.count+' vehicles':r.def.trainConfiguration&&r.circuit?' · '+r.circuit.cars+' cars':'';
    text('ride-capacity',r.riders.length+' / '+capacity+(physical!==capacity?' · '+physical+' physical':'')+composition);
    text('ride-queue',r.def.walkUp?'Walk-up':r.queue.length+' / '+r.queueCapacity);
    $('ride-queue').closest('.ride-field').hidden=!!r.def.walkUp;
    $('seat-meter').style.width=(100*r.riders.length/Math.max(1,capacity))+'%';
    $('queue-meter').style.width=(100*r.queue.length/Math.max(1,r.queueCapacity))+'%';
    $('ride-status').dataset.state=stateName==='active'?(r.phase==='running'?'running':'loading'):stateName;
    const supportsPost=!!ctx.i.attendantPost,staffing=r.attendantState?.read();
    $('ride-attendant-fields').hidden=!supportsPost;
    $('ride-automatic').hidden=supportsPost;
    text('ride-automatic',show?'Performers: automatic · no staff required':'Staff: automatic operation');
    if(supportsPost){
     const labels={'unstaffed':'Unstaffed','unavailable':'Post unavailable','en-route':'En route','on-post':'On post',assigned:'Assigned · awaiting post','on-break':'On break','leaving':'Leaving post','payroll-paused':'Payroll paused'};
     const owner=staffing?.assignedWorker??staffing?.worker;
     text('ride-attendant-name',staffing?.worker?.name??staffing?.assignedWorker?.name??'None');
     $('ride-attendant-name').hidden=!owner;
     const stars=staffing?.worker?staffing.stars:(staffing?.assignedWorker?.stars??0);
     text('ride-attendant-stars',stars?'★'.repeat(stars)+'☆'.repeat(5-stars):'—');
     $('ride-attendant-stars').hidden=!stars;
     text('ride-attendant-status',labels[staffing?.status]??'Post unavailable');
     const bonus=Math.round(((staffing?.queueToleranceMultiplier??1)-1)*100);
     const unload=Math.round(((staffing?.unloadingSpeedMultiplier??1)-1)*100);
     text('ride-attendant-bonus',[bonus>0?'Queue patience +'+bonus+'%':'',unload>0?'Unloading speed +'+unload+'%':''].filter(Boolean).join(' · ')||'No active bonus');
     $('ride-attendant-bonus').hidden=bonus<=0&&unload<=0;
     // Only roster identity is read while painting; route validation is done
     // by crew.assign on explicit action, not on every inspector refresh.
     const options=(ctx.crew?.workers??[]).filter(w=>w.roleId==='ride_attendant'&&!w.pendingDismissal&&(!owner||owner===w));
     const choice=$('ride-attendant-choice'),key=M.ownerKey(b)+'|'+options.map(w=>w.record.id).join(',');
     if(choice.dataset.staffKey!==key){
      const previous=choice.value;while(choice.lastElementChild)choice.lastElementChild.remove();
      const blank=doc.createElement('option');blank.value='';blank.textContent='Choose attendant';choice.appendChild(blank);
      for(const w of options){const option=doc.createElement('option');option.value=w.record.id;option.textContent=w.name+' · '+w.stars+'★';choice.appendChild(option);}
      choice.value=options.some(w=>w.record.id===previous)?previous:(owner?.record?.id??'');choice.dataset.staffKey=key;
     }
     $('ride-attendant-assign').disabled=!options.length||!!staffing?.assignedWorker;
     choice.disabled=!options.length||!!staffing?.assignedWorker;
     $('ride-attendant-clear').hidden=!staffing?.assignedWorker;
     text('ride-attendant-assignment',staffing?.assignedWorker?'Permanent assignment':'Automatic assignment');
     $('ride-attendant-assignment').hidden=!owner;
    }
    text('ride-cycles',r.cycles);
    text('ride-revenue','$'+r.revenue.toLocaleString('en-US'));
    text('ride-open',b.open===false?(show?'Open show':'Open ride'):(show?'Close show':'Close ride'));
    $('ride-open').setAttribute('aria-pressed',String(b.open!==false));
   }};
  const age={id:'ride-age',matches:({i})=>!!i.ride,
   paint(){},
   tags({b,i},labels){
    const maxAge=M.rideMaxAge(b),minAge=i.ride.minAge;
    if(maxAge!=null)labels.push(minAge!=null?'Ages '+minAge+'–'+maxAge:'Ages '+maxAge+' and under');
    else if(minAge!=null)labels.push('Ages '+minAge+'+');
   }};
  const carnival={id:'carnival-operations',root:'carnival-controls',showSummary:false,matches:({game})=>!!game,
   deactivate(){for(const id of ['carnival-open','carnival-service'])$(id).hidden=true;},
   bind(on){
    on('carnival-open','click',({game})=>{
     M.setDownReason(game.build,'manual',game.build.open!==false);
     game.evacuating=M.isDown(game.build)&&!!(game.players.length||game.exiting.length||game.waiting.some(e=>e.arrival));
     actions.refreshOperatingStatistics?.();paint();actions.invalidate();
    });
    on('carnival-service','click',({game,state,visitors})=>{
     if(visitors.carnival.service(game,state)){actions.refreshOperatingStatistics?.();actions.paintClock();paint();actions.invalidate();}
    });
    on('carnival-wait','change',({game},input)=>{
     const value=input.valueAsNumber;
     if(Number.isFinite(value))game.build.waitLimit=Math.max(1,game.waiting.length,Math.min(8,Math.round(value)));
     paint(true);
    });
   },
   paint({game,state,construction,operational},force){
    const playing=game.players.length,waiting=game.waiting.length,def=game.def,condition=C.condition(game),limit=C.limit(game),cost=M.repairCost(game.build);
    text('carnival-status',construction?'Under construction · '+constructionETA(construction):
     operational.down?(game.evacuating?'Closing · finishing the session':'Closed'):
     !game.ready?'Connect the front to gate-connected plaza paving':
     condition<M.items[game.build.id].conditionProfile.threshold?'Maintenance needed':playing?'Game in progress':waiting?'Waiting to start':'Ready for players');
    text('carnival-counts',playing+' / '+def.capacity+' playing · '+waiting+' / '+limit+' waiting or on their way');
    text('carnival-stats',game.sessions+' games · $'+game.revenue+' revenue · '+Math.round(condition)+'% condition');
    text('carnival-staffing',def.staffRequired?def.staffRequired+' staff required':'Self-service');
    text('carnival-open',game.build.open===false?'Open game':'Close game');
    $('carnival-open').hidden=false;
    const repair=$('carnival-service');
    repair.hidden=false;
    text('carnival-service','Service · $'+cost.toLocaleString('en-US'));
    const blocked=playing?'Wait for active players to finish':condition>=100?'Condition is already 100%':state.cash<cost?'Insufficient funds for repair':'';
    repair.disabled=!!blocked;
    repair.title=blocked||('Pay $'+cost.toLocaleString('en-US')+' to restore condition to 100%');
    const input=$('carnival-wait');
    if(force||doc.activeElement!==input)input.value=limit;
   }};
  return [ride,age,carnival];
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkInspectorRides;
