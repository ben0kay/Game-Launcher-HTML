'use strict';

const ParkAssetConfiguration=(()=>{
 const empty=Object.freeze([]);
 const policies=['live-safe','idle-only','close-drain-apply'];
 const numeric=new Set(['stepper','slider']);
 function valid(setting,value,limits){
  if(numeric.has(setting.control))return Number.isFinite(value)&&value>=limits.min&&value<=limits.max&&
   Math.abs((value-limits.min)/limits.step-Math.round((value-limits.min)/limits.step))<1e-7;
  if(setting.control==='toggle')return typeof value==='boolean';
  return setting.choices.some(choice=>choice.value===value);
 }
 function limitsFor(setting,item){return typeof setting.limits==='function'?setting.limits(item):setting.limits;}
 function defaultFor(setting,item){return typeof setting.default==='function'?setting.default(item):setting.default;}
 function create(descriptors){
  const registry=new Map();
  for(const input of descriptors){
   const {id,label,control,policy='live-safe'}=input;
   if(typeof id!=='string'||!/^[a-z][a-zA-Z0-9_]*$/.test(id)||registry.has(id)||typeof label!=='string'||!label.trim()||
    !policies.includes(policy)||typeof input.applies!=='function'||!numeric.has(control)&&!['dropdown','toggle'].includes(control))
    throw new Error('Invalid configuration descriptor: '+id);
   if((input.read!==undefined||input.write!==undefined)&&!(typeof input.read==='function'&&typeof input.write==='function'))throw new Error('Incomplete setting adapter: '+id);
   if(control==='dropdown'&&(!Array.isArray(input.choices)||!input.choices.length||
    input.choices.some(c=>!c||!['string','number','boolean'].includes(typeof c.value)||typeof c.value==='number'&&!Number.isFinite(c.value)||typeof c.label!=='string')||
    new Set(input.choices.map(c=>c.value)).size!==input.choices.length))throw new Error('Invalid setting choices: '+id);
   registry.set(id,Object.freeze({...input,policy,
    ...(input.choices?{choices:Object.freeze(input.choices.map(choice=>Object.freeze({...choice})))}:{}),
    ...(input.limits&&typeof input.limits==='object'?{limits:Object.freeze({...input.limits})}:{})}));
  }
  return Object.freeze({resolve(item){
   if(item.settings===undefined)return empty;
   if(!Array.isArray(item.settings)||new Set(item.settings).size!==item.settings.length)throw new Error('Invalid settings for '+item.id);
   return Object.freeze(item.settings.map(id=>{
    const setting=registry.get(id);
    if(!setting?.applies(item)||setting.policy!=='live-safe'&&!(item.ride&&item.ride.operational!==false||item.service?.indoor))throw new Error('Unsupported setting '+id+' for '+item.id);
    const limits=limitsFor(setting,item),value=defaultFor(setting,item);
    if(numeric.has(setting.control)&&(!limits||![limits.min,limits.max,limits.step].every(Number.isFinite)||limits.min>limits.max||limits.step<=0))
     throw new Error('Invalid setting limits: '+id);
    if(!valid(setting,value,limits))throw new Error('Invalid setting default: '+id);
    return setting;
   }));
  }});
 }
 const visit=(id,label,options)=>({
  id,label,control:'stepper',applies:i=>!!i.service?.indoor,
  read:b=>b[id],write:(model,b,value)=>value===undefined?delete b[id]:model.setVisitSetting(b,id,value),...options
 });
 const Maintenance=typeof ParkConditionMaintenance!=='undefined'?ParkConditionMaintenance:require('../simulation/maintenance/condition.js');
 const fleet=(id,label,{key,min,max,units})=>({
  id,label,units,policy:'close-drain-apply',control:'stepper',applies:item=>!!item.ride?.fleet||key==='dispatch'&&!!item.ride?.trainConfiguration,
  default:item=>(item.ride.fleet??item.ride.trainConfiguration)[key],limits:item=>({min,max:typeof max==='function'?max(item):max,step:1}),
  changed:(build,_model,runtime)=>runtime?.refreshFleet?.(build)
 });
 const train=(id,label,key,maxKey)=>({
  id,label,policy:'close-drain-apply',control:'stepper',applies:item=>!!item.ride?.trainConfiguration,
  default:item=>item.ride.trainConfiguration[key],
  limits:item=>({min:1,max:item.ride.trainConfiguration[maxKey],step:1}),
  changed:(build,_model,runtime)=>runtime?.refreshFleet?.(build)
 });
 const builtins=create([
  train('trainCars','Cars per train','cars','maxCars'),
  train('trainPassengers','Passengers per car','passengers','maxPassengers'),
  fleet('fleetCount','Vehicles',{key:'count',min:1,max:item=>item.ride.fleet.maxCount}),
  fleet('fleetPassengers','Passengers per vehicle',{key:'passengers',min:1,max:item=>item.ride.slots.length}),
  fleet('fleetDispatch','Dispatch timeout',{key:'dispatch',min:5,max:30,units:'s'}),
  fleet('fleetSpacing','Minimum spacing',{key:'spacing',min:4,max:10,units:'world units'}),
  {id:'maintenancePolicy',label:'Maintenance policy',control:'dropdown',default:'inherit',
   description:'Inherit the park policy or choose a servicing threshold for this building.',
   applies:item=>item.conditionProfile?.mechanic===true,
   choices:[{value:'inherit',label:'Inherit park policy'},...Object.entries(Maintenance.policies).map(([value,{label,threshold}])=>
    ({value,label:threshold===null?label:label+' · '+threshold+'%'}))]},
  {id:'maxRideAge',label:'Maximum guest age',control:'slider',inputId:'ride-age-max',rowId:'ride-age-control',units:'years',
   description:'Applies to future admissions.',applies:i=>!!i.ride?.adjustableMaxAge,
   default:i=>i.ride.maxAge,limits:i=>({min:i.ride.minAge??0,max:i.ride.maxAge,step:1}),
   read:b=>b.maxRideAge,write:(model,b,value)=>value===undefined?delete b.maxRideAge:model.setRideMaxAge(b,value)},
  visit('visitCapacity','Capacity',{units:'guests',description:'Limits new admissions. Current guests finish their visits.',
   default:i=>i.service.capacity,limits:i=>({min:1,max:i.service.maxCapacity??24,step:1})}),
  visit('visitSeconds','Base visit seconds',{keepExplicitDefault:true,units:'s',description:'Baseline before guest preferences.',
   default:i=>i.service.seconds,limits:{min:1,max:120,step:.5},
   effective:(value,b,model)=>value/model.upgradeEffects.factor(b,'serviceSpeedMultiplier'),
   tooltip:i=>i.service.durationRange?'Default baseline '+i.service.durationRange.map(v=>v*2).join('–')+' park minutes before guest preferences. Editing sets the baseline.':undefined})
 ]);
 return {create,builtins,valid,limitsFor,defaultFor,empty};
})();
if(typeof module!=='undefined')module.exports=ParkAssetConfiguration;
