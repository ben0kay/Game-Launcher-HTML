'use strict';
// Persistent intent is separate from temporary job reservations.
const ParkStaffAssignments=(()=>{
 const policies=Object.freeze({
  'ride-attendant-post':{roleId:'ride_attendant',capability:'attendantPost'},
  'medical-centre':{roleId:'medic',capability:'medicalFacility',capacity:metadata=>metadata.standby.length}
 });
 const owner=b=>b.x+':'+b.z;
 const key=a=>a.provider+'|'+a.assetId+'|'+a.owner;
 function reference(provider,build){return {provider,assetId:build.id,owner:owner(build)};}
 function supports(provider,roleId,build,items){
  const policy=policies[provider];
  return !!(policy&&policy.roleId===roleId&&build&&items[build.id]?.[policy.capability]);
 }
 const capacity=(provider,build,items)=>policies[provider].capacity?.(items[build.id][policies[provider].capability])??1;
 function normalize(raw,roleId,builds,items,claimed){
  if(!raw||typeof raw!=='object'||!Object.hasOwn(policies,raw.provider)||typeof raw.assetId!=='string'||typeof raw.owner!=='string')return undefined;
  const build=builds.find(b=>b.id===raw.assetId&&owner(b)===raw.owner);
  if(!supports(raw.provider,roleId,build,items))return undefined;
  const value=reference(raw.provider,build),id=key(value);
  const count=claimed.get(id)??0;
  if(count>=capacity(raw.provider,build,items))return undefined;
  claimed.set(id,count+1);return value;
 }
 function create(items,workers){
  const claims=new Map();
  function sync(builds){
   const claimed=new Map();claims.clear();
   for(const w of workers){
    if(w.pendingDismissal)continue;
    const a=normalize(w.record.assignment,w.roleId,builds,items,claimed);
    if(a){w.record.assignment=a;add(a,w);}
    else delete w.record.assignment;
   }
  }
  function add(a,worker){
   const id=key(a),list=claims.get(id)??new Set();
   list.add(worker);claims.set(id,list);
  }
  const assigned=(provider,build)=>claims.get(key(reference(provider,build)))?.values().next().value??null;
  function allows(worker,provider,build){
   const a=worker.record.assignment,claim=assigned(provider,build);
   return (!a||a.provider===provider&&a.assetId===build.id&&a.owner===owner(build))&&(!claim||claim===worker);
  }
  function clear(worker){
   const a=worker.record.assignment;
   if(a)claims.get(key(a))?.delete(worker);
   delete worker.record.assignment;
  }
  function available(worker,provider,build){
   if(!supports(provider,worker.roleId,build,items))return false;
   const list=claims.get(key(reference(provider,build)));
   return list?.has(worker)||(list?.size??0)<capacity(provider,build,items);
  }
  function set(worker,provider,build){
   if(!available(worker,provider,build))return false;
   const a=reference(provider,build);
   clear(worker);worker.record.assignment=a;add(a,worker);return true;
  }
  return {sync,assigned,allows,available,clear,set};
 }
 function moved(records,from,to){
  for(const record of records??[]){
   const a=record.assignment;
   if(a&&a.assetId===from.id&&a.owner===owner(from))record.assignment=reference(a.provider,to);
  }
 }
 return {normalize,create,moved,supports};
})();
if(typeof module!=='undefined')module.exports=ParkStaffAssignments;
