'use strict';
const ParkDynamicInfluence=(()=>{
 const bucketSize=16;
 function effect({radius,strength=1,bands,falloff}){
  if(!Number.isFinite(radius)||radius<0||!Number.isFinite(strength)||strength<0||
   (falloff!==undefined&&typeof falloff!=='function')||(bands&&falloff))
   throw new TypeError('Invalid influence effect');
  const limit=radius**2;
  let previous=-1;
  const steps=bands?.map(({radius:edge,strength:value})=>{
   if(!Number.isFinite(edge)||edge<=previous||edge<0||edge>radius||!Number.isFinite(value)||value<0)
    throw new TypeError('Invalid influence band');
   previous=edge;
   return {limit:edge**2,value};
  });
  function valueAt(distance){
   if(distance>limit)return 0;
   if(steps){
    for(const step of steps)if(distance<=step.limit)return step.value;
    return 0;
   }
   return falloff?strength*Math.max(0,falloff(Math.sqrt(distance),radius)):strength;
  }
  return Object.freeze({radius,limit,valueAt});
 }
 function create(model,{isOpen=()=>true}={}){
  const sources=new Map(),columns=new Map(),roles=new Map(),radii=new Map();
  const bounds=model.MAP.bounds;
  const minBucketX=Math.floor(bounds.minX/bucketSize),maxBucketX=Math.floor((bounds.maxX-1)/bucketSize);
  const minBucketZ=Math.floor(bounds.minZ/bucketSize),maxBucketZ=Math.floor((bounds.maxZ-1)/bucketSize);
  let disposed=false;
  function registerStaffRole(roleId,{eligible,channels,variants,variantFor}){
   if(roles.has(roleId))throw new TypeError('Duplicate influence role: '+roleId);
   if(variants&&(!variants.length||typeof variantFor!=='function'))throw new TypeError('Invalid staff influence variants');
   const variantProfiles=variants?.map(channels=>compile({eligible,channels,parkOpenOnly:true}));
   const profile=variantProfiles?.[0]??compile({eligible,channels,parkOpenOnly:true});
   roles.set(roleId,{profile,variantProfiles,variantFor,count:0});
   return profile;
  }
  function compile({eligible=()=>true,channels,parkOpenOnly=false}){
   const effects=new Map(Object.entries(channels).map(([id,definition])=>[id,effect(definition)]));
   let radius=0;
   for(const [id,entry] of effects){
    radius=Math.max(radius,entry.radius);
    radii.set(id,Math.max(radii.get(id)??0,entry.radius));
   }
   return {eligible,effects,radius,parkOpenOnly};
  }
  function unindex(row){
   if(!row.bucket)return;
   row.bucket.delete(row);
   if(!row.bucket.size){
    const column=columns.get(row.bx);
    column.delete(row.bz);
    if(!column.size)columns.delete(row.bx);
   }
   row.bucket=null;
  }
  function move(row,tile){
   if(row.tile===tile)return;
   row.tile=tile;
   if(!model.MAP.validKey(tile)){unindex(row);return;}
   const {x,z}=model.tilePosition(tile);
   row.x=x;row.z=z;
   const bx=Math.floor(x/bucketSize),bz=Math.floor(z/bucketSize);
   if(row.bucket&&row.bx===bx&&row.bz===bz)return;
   unindex(row);
   let column=columns.get(bx);
   if(!column)columns.set(bx,column=new Map());
   let bucket=column.get(bz);
   if(!bucket)column.set(bz,bucket=new Set());
   bucket.add(row);
   row.bucket=bucket;row.bx=bx;row.bz=bz;
  }
  function register(id,profile,owner,tile){
   if(typeof id!=='string'||!id||sources.has(id))throw new TypeError('Invalid or duplicate influence source: '+id);
   const row={id,profile,owner,tile:undefined,bucket:null,x:0,z:0,bx:0,bz:0,staffRole:null};
   sources.set(id,row);
   move(row,tile);
   return row;
  }
  function updateStaff(worker,id=worker.id){
   const role=roles.get(worker.roleId);
   if(disposed||!role)return;
   const profile=role.variantProfiles?.[role.variantFor(worker)]??role.profile;
   const tile=profile.eligible(worker)?worker.node:null;
   const row=sources.get(id);
   if(row?.owner===worker){
    row.profile=profile;
    move(row,tile);
   }else if(!row&&model.MAP.validKey(tile)){
    register(id,profile,worker,tile).staffRole=role;
    role.count++;
   }
  }
  function remove(id){
   const row=sources.get(id);
   if(!row)return false;
   if(row.staffRole)row.staffRole.count--;
   unindex(row);return sources.delete(id);
  }
  // A uniform profile (guards) can resolve both monotonic channels from one nearest-source scan.
  function scan(x,z,radius,channel,profile,out,accept){
   let best=profile?Infinity:0,bestDistance=Infinity,bestId=null;
   if(out){out.sourceId=null;out.distanceSquared=Infinity;out.candidates=0;}
   if(!columns.size||radius===undefined||!Number.isFinite(x)||!Number.isFinite(z))return best;
   const open=isOpen();
   if(profile?.parkOpenOnly&&!open)return best;
   const limit=radius**2;
   const minZ=Math.max(minBucketZ,Math.floor((z-radius)/bucketSize));
   const maxZ=Math.min(maxBucketZ,Math.floor((z+radius)/bucketSize));
   const minX=Math.max(minBucketX,Math.floor((x-radius)/bucketSize));
   const maxX=Math.min(maxBucketX,Math.floor((x+radius)/bucketSize));
   for(let bx=minX;bx<=maxX;bx++){
    const column=columns.get(bx);
    if(!column)continue;
    for(let bz=minZ;bz<=maxZ;bz++){
     const bucket=column.get(bz);
     if(!bucket)continue;
     for(const row of bucket){
      if(out)out.candidates++;
      if((profile&&row.profile!==profile)||(row.profile.parkOpenOnly&&!open))continue;
      const dx=row.x-x,dz=row.z-z,distance=dx*dx+dz*dz;
      if(distance>limit||(profile&&distance>=best))continue;
      const channelEffect=profile?null:row.profile.effects.get(channel);
      if(!profile&&(!channelEffect||distance>channelEffect.limit))continue;
      if((row.staffRole&&row.owner.node!==row.tile)||!row.profile.eligible(row.owner))continue;
      if(profile){best=distance;continue;}
      const value=channelEffect.valueAt(distance);
      if(!(value>0)||(accept&&!accept(row.tile)))continue;
      if(value>best||(out&&value===best&&(row.id<bestId))){
       best=value;
       if(out){bestId=row.id;bestDistance=distance;}
      }
     }
    }
   }
   if(out){out.sourceId=bestId;out.distanceSquared=bestDistance;}
   return best;
  }
  function staffCoverage(worker,channel,out){
   const role=roles.get(worker.roleId);
   const profile=role?.variantProfiles?.[role.variantFor(worker)]??role?.profile;
   const effect=profile?.effects.get(channel);
   const row=sources.get(worker.id);
   out.radius=effect?.radius??0;
   out.edge=effect?effect.valueAt(effect.limit)/(effect.valueAt(0)||1):0;
   out.active=!!(effect&&row?.owner===worker&&row.bucket&&row.profile===profile&&
    row.tile===worker.node&&isOpen()&&profile.eligible(worker));
   out.x=out.active?row.x:null;out.z=out.active?row.z:null;
   return out;
  }
  return {
   registerStaffRole,staffCoverage,updateStaff,removeStaff(worker,id=worker.id){
    if(sources.get(id)?.owner===worker)remove(id);
   },
   registerSource(id,profile,tile,owner){
    if(!disposed)register(id,compile(profile),owner,tile);
   },
   updateSource(id,tile){
    const row=sources.get(id);
    if(!row||row.staffRole)return false;
    move(row,tile);return true;
   },
   removeSource:remove,
   hasStaffSources:roleId=>(roles.get(roleId)?.count??0)>0,
   valueAtSource:(channel,id,distanceSquared)=>sources.get(id)?.profile.effects.get(channel)?.valueAt(distanceSquared)??0,
   strongest:(channel,x,z,out,accept)=>scan(x,z,radii.get(channel),channel,null,out,accept),
   nearestDistanceSquared:(profile,x,z)=>scan(x,z,profile.radius,null,profile),
   dispose(){disposed=true;sources.clear();columns.clear();roles.clear();radii.clear();}
  };
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkDynamicInfluence;
