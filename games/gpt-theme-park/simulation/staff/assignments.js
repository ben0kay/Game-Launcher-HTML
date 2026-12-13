'use strict';
// Persistent intent is separate from temporary job reservations.
const ParkStaffAssignments=(()=>{
 const policies=Object.freeze({'ride-attendant-post':Object.freeze({roleId:'ride_attendant',capability:'attendantPost'})});
 const owner=b=>b.x+':'+b.z;
 const key=a=>a.provider+'|'+a.assetId+'|'+a.owner;
 function reference(provider,build){return {provider,assetId:build.id,owner:owner(build)};}
 function supports(provider,roleId,build,items){
  const policy=policies[provider];
  return !!(policy&&policy.roleId===roleId&&build&&items[build.id]?.[policy.capability]);
 }
 function normalize(raw,roleId,builds,items,claimed){
  if(!raw||typeof raw!=='object'||!Object.hasOwn(policies,raw.provider)||typeof raw.assetId!=='string'||typeof raw.owner!=='string')return undefined;
  const build=builds.find(b=>b.id===raw.assetId&&owner(b)===raw.owner);
  if(!supports(raw.provider,roleId,build,items))return undefined;
  const value=reference(raw.provider,build),id=key(value);
  if(claimed.has(id))return undefined;
  claimed.add(id);return value;
 }
 function create(items,workers){
  const claims=new Map();
  function sync(builds){
   const claimed=new Set();claims.clear();
   for(const w of workers){
    if(w.pendingDismissal)continue;
    const a=normalize(w.record.assignment,w.roleId,builds,items,claimed);
    if(a){w.record.assignment=a;claims.set(key(a),w);}
    else delete w.record.assignment;
   }
  }
  const assigned=(provider,build)=>claims.get(key(reference(provider,build)))??null;
  function allows(worker,provider,build){
   const a=worker.record.assignment,claim=assigned(provider,build);
   return (!a||a.provider===provider&&a.assetId===build.id&&a.owner===owner(build))&&(!claim||claim===worker);
  }
  function clear(worker){
   const a=worker.record.assignment;
   if(a&&claims.get(key(a))===worker)claims.delete(key(a));
   delete worker.record.assignment;
  }
  function set(worker,provider,build){
   if(!supports(provider,worker.roleId,build,items))return false;
   const claim=assigned(provider,build);if(claim&&claim!==worker)return false;
   clear(worker);const a=reference(provider,build);worker.record.assignment=a;claims.set(key(a),worker);return true;
  }
  return {sync,assigned,allows,clear,set};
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
