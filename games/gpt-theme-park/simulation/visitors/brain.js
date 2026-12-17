'use strict';

const ParkVisitorBrain=(()=>{
 const period=.2,epsilon=1e-9;
 const flushCauses=Object.freeze(['boundary','event','critical','managed','closing','decision','thought','departure','switch','removal']);
 const slotsPerSecond=60,slots=5*slotsPerSecond,validationSlots=slotsPerSecond/2,slotSeconds=1/slotsPerSecond;
 const wheel=size=>Array.from({length:size},()=>new Set());
 const cooldowns=['cooldown','rideDecisionCooldown','recreationCooldown','fullRideCooldown','shopCooldown','carnivalCooldown'];

 function mode(value,legacyHz){
  if(value==='original'||value==='optimized')return value;
  const hz=Number(legacyHz);
  return hz===5||hz===10||hz===20?'optimized':'original';
 }

 function create(Needs,Calendar,onTerminal){
  const dirtPeriod=Calendar.toSimulationSeconds(2);
  // Providers run before the ordered visitor pass and can change another guest.
  // These cursors resolve which clocks that guest has reached in the current slice.
  let now=0,before=0,processed=Infinity,needsProcessed=Infinity,visitProcessed=Infinity,serial=0,metrics=null;
  let intelligence,validation;
  const scheduleMetrics={pending:0,maxDelay:0};
  const through=record=>record.order<=processed?now:before;
  const visitThrough=record=>record.order<=visitProcessed?now:before;
  const descriptors={};
  function remaining(key,readClock){
   return {enumerable:true,configurable:true,
    get(){const value=this.brain[key];return Number.isFinite(value)?Math.max(0,value-readClock(this.brain)):value;},
    set(value){this.brain[key]=Number.isFinite(value)?readClock(this.brain)+value:value;}
   };
  }
  for(const key of cooldowns)descriptors[key]=remaining(key,through);
  descriptors.thinkIn={enumerable:true,configurable:true,
   get(){const b=this.brain,value=b.thinkIn;return Number.isFinite(value)?Math.max(0,value-(b.thoughtHold??through(b))):value;},
   set(value){const b=this.brain;b.thinkIn=Number.isFinite(value)?(b.thoughtHold??through(b))+value:value;b.thoughtImmediate=value<=0;}
  };
  descriptors.visitTime={enumerable:true,configurable:true,
   get(){const b=this.brain;return b.visitSince===null?b.visitBase:b.visitBase+Math.max(0,visitThrough(b)-b.visitSince);},
   set(value){const b=this.brain;b.visitBase=value;if(b.visitSince!==null)b.visitSince=visitThrough(b);b.departureAt=0;}
  };
  descriptors.stage={enumerable:true,configurable:true,
   get(){return this.brain.stage;},
   set(stage){
    const b=this.brain;
    if(b.simple&&stage!==b.stage){
     flush(this,'boundary');
     b.activityEnded=stage==='wandering';b.profile=null;b.route=null;b.reconsider=false;b.validate=false;
     validation[b.slot%validationSlots].delete(this);
     if(stage==='gone')intelligence[b.slot].delete(this);
    }
    if(stage==='gone'){flush(this,'removal');leave(this);this.brain.profile=null;onTerminal();}
    this.brain.stage=stage;
   }
  };
  const fields=[...cooldowns,'thinkIn','visitTime','stage'];

  function enable(g,simple=false){
   const order=++serial,start=order<=processed?now:before;
   const record={order,flush,stage:g.stage,profile:null,since:start,due:start+((g.id%64+64)%64+1)*period/64,
    scenery:0,lossRate:0,tuning:null,dirtySince:g.dirtyExposure>0?start-Calendar.toSimulationSeconds(g.dirtyExposure):null,visitSince:g.inside?start:null,visitBase:g.visitTime,
    departureAt:0,departureMood:-Infinity,thoughtHold:null,thoughtImmediate:g.thinkIn<=0,thinkIn:start+g.thinkIn};
   if(simple){
    intelligence??=wheel(slots);validation??=wheel(validationSlots);
    // A coprime stride spreads sequential arrivals across both schedules.
    Object.assign(record,{simple,slot:((g.id*29%slots)+slots)%slots,elapsed:0,sceneryTime:0,loss:0,
     routineDue:false,reconsider:false,activityEnded:false,route:null,validate:false,dirtyMemory:false,environmentEffect:null});
    if(g.stage!=='gone')intelligence[record.slot].add(g);
   }
   for(const key of cooldowns){
    const value=g[key];record[key]=Number.isFinite(value)?start+value:value;
   }
   Object.defineProperty(g,'brain',{value:record,configurable:true});
   Object.defineProperties(g,descriptors);
   if(g.stage==='gone')onTerminal();
  }

  function disable(g,cause){
   flush(g,cause);
   if(g.brain.simple){
    intelligence[g.brain.slot].delete(g);
    validation[g.brain.slot%validationSlots].delete(g);
   }
   for(const key of fields)Object.defineProperty(g,key,{value:g[key],enumerable:true,configurable:true,writable:true});
   const dirtySince=g.brain.dirtySince;
   if(dirtySince!==null||g.dirtyExposure)g.dirtyExposure=dirtySince===null?0:Calendar.toParkMinutes(now-dirtySince);
   delete g.brain;
  }

  function countWith(counters){metrics=counters;}
  function begin(dt){
   before=now;now+=dt;processed=needsProcessed=visitProcessed=0;
  }
  function schedule(){
   if(!intelligence)return scheduleMetrics;
   const first=Math.floor((before+epsilon)/slotSeconds)+1;
   const last=Math.floor((now+epsilon)/slotSeconds);
   let pending=0,maxDelay=0;
   for(let slot=first;slot<=last;slot++){
    const delay=Math.max(0,now-slot*slotSeconds);
    for(const g of intelligence[slot%slots]){
     g.brain.routineDue=true;pending++;
     maxDelay=Math.max(maxDelay,delay);
    }
    for(const g of validation[slot%validationSlots])g.brain.validate=true;
   }
   scheduleMetrics.pending=pending;scheduleMetrics.maxDelay=maxDelay;
   return scheduleMetrics;
  }
  function cacheRoute(g,route,network){
   const b=g.brain;b.route=route;b.routeNetwork=network;b.validate=false;
   const bucket=validation[b.slot%validationSlots];
   if(route)bucket.add(g);else bucket.delete(g);
  }
  function enter(g){processed=g.brain.order;}

  function settle(g,until,cause,probe){
   const b=g.brain,dt=until-b.since;
   if(b.profile===null||dt<=epsilon)return false;
   b.since=until;
   const mark=probe?.mark();
   Needs.tick(g,dt,b.profile,b.scenery,b.lossRate*dt,null,undefined,undefined,null,b.tuning);
   probe?.end('visitor.needs-execution',mark,'visitor.needs-'+cause);
   if(metrics){
    metrics.calls++;
    if(cause!=='scheduled'){metrics.flushes++;metrics[cause]++;}
   }
   return true;
  }

  function settleSimple(g,cause){
   const b=g.brain,dt=b.elapsed;
   if(dt>epsilon){
    const scenery=b.sceneryTime/dt,loss=b.loss;
    b.elapsed=b.sceneryTime=b.loss=0;
    // Omit the queue entertainment argument to reuse the active relief event.
    Needs.tick(g,dt,b.profile,scenery,loss,null,undefined,undefined,null,b.tuning);
    if(metrics){
     metrics.calls++;
     if(cause!=='scheduled'){metrics.flushes++;metrics[cause]++;}
    }
   }
   if(b.dirtyMemory){
    b.dirtyMemory=false;
    Needs.rememberWithCooldown(g,{kind:'dirtySurroundings',subject:'rubbish nearby'});
   }
   const effect=b.environmentEffect;
   if(effect){b.environmentEffect=null;effect.apply(g,effect);}
   return dt>epsilon||!!effect;
  }
  function accumulateSimple(g,dt,profile,scenery,lossRate,tuning,due){
   const b=g.brain;
   if(b.profile!==profile||b.tuning!==tuning){
    settleSimple(g,'boundary');b.profile=profile;b.tuning=tuning;
   }
   if(profile!==null){b.elapsed+=dt;b.sceneryTime+=scenery*dt;b.loss+=lossRate*dt;}
   if(due)settleSimple(g,'scheduled');
   else if(metrics&&profile!==null)metrics.deferred++;
  }
  function flush(g,cause='event'){if(g.brain.simple)return settleSimple(g,cause);return settle(g,g.brain.order<=needsProcessed?now:before,cause);}

  function integrate(g,profile,scenery,lossRate,tuning,force,probe){
   const b=g.brain;needsProcessed=b.order;
   const boundary=b.profile!==profile||b.scenery!==scenery||b.lossRate!==lossRate||b.tuning!==tuning;
   if(boundary){
    settle(g,before,'boundary',probe);
    b.since=before;b.profile=profile;b.scenery=scenery;b.lossRate=lossRate;b.tuning=tuning;
   }
   // No-needs stages keep their existing decision cadence. Normal active
   // visitors share the already computed needs deadline for routine decisions.
   if(profile===null)return true;
   const due=b.due<=now+epsilon;
   if(due){
    // Usually exactly one deadline elapsed. Only compute skipped periods
    // after a long inactive interval or simulation slice.
    const overdue=now+epsilon-b.due;
    b.due+=overdue<period?period:period*(Math.floor(overdue/period)+1);
   }
   if(force||due)settle(g,now,force||'scheduled',probe);
   else if(metrics)metrics.deferred++;
   return due||!!force||boundary;
  }

  function dirtyExposure(g,exposed){
   const b=g.brain;
   if(!exposed){if(b.dirtySince!==null)b.dirtySince=null;return false;}
   b.dirtySince??=before;
   if(now-b.dirtySince+epsilon<dirtPeriod)return false;
   b.dirtySince=now;
   return true;
  }

  function visit(g){
   const b=g.brain;visitProcessed=b.order;if(b.visitSince===null)b.visitSince=before;
   return b;
  }
  function departureDue(g,b,open){
   return now+1e-6>=b.departureAt||b.departureMood!==-Infinity&&
    (g.mood<b.departureMood||g.money<=0||g.criticalNeed||!open);
  }
  function scheduleDeparture(b,delay,mood=-Infinity){
   b.departureAt=now+Math.max(0,delay);b.departureMood=mood;
  }
  function leave(g){
   const b=g.brain;if(b.visitSince===null)return;
   b.visitBase=g.visitTime;b.visitSince=null;
  }

  function holdThought(g){
   const b=g.brain;b.thoughtHold??=before;
  }
  function thoughtDue(g){
   const b=g.brain;
   if(b.thoughtHold!==null){
    b.thinkIn+=before-b.thoughtHold;b.thoughtHold=null;
   }
   return b.thinkIn<=now+epsilon;
  }

  function end(){processed=needsProcessed=visitProcessed=Infinity;metrics=null;}
  return {enable,disable,countWith,begin,schedule,cacheRoute,enter,end,integrate,accumulateSimple,flush,dirtyExposure,visit,departureDue,scheduleDeparture,leave,holdThought,thoughtDue};
 }

 return {create,mode,flushCauses};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorBrain;
