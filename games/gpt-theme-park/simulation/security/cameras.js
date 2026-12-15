'use strict';
// SEC-02B: explicit persisted office links, derived camera status and static coverage.
const ParkSecurityCameras=(()=>{
 const keyValid=v=>typeof v==='string'&&/^-?\d+:-?\d+$/.test(v)&&v.length<=40;
 function copyLink(build,source,items){
  if(items[build.id]?.securityCamera&&keyValid(source.securityOfficeKey))build.securityOfficeKey=source.securityOfficeKey;
 }
 function clearRemoved(builds,removed,items,key){
  const lost=new Set(removed.filter(b=>items[b.id]?.securityOffice).map(key));
  if(lost.size)for(const b of builds)if(items[b.id]?.securityCamera&&lost.has(b.securityOfficeKey))delete b.securityOfficeKey;
 }
 function remapOffice(builds,from,to,items,key){
  if(!items[from.id]?.securityOffice||!items[to.id]?.securityOffice)return;
  const old=key(from),next=key(to);
  for(const b of builds)if(items[b.id]?.securityCamera&&b.securityOfficeKey===old)b.securityOfficeKey=next;
 }
 function sanitize(builds,items,key){
  const valid=new Set(builds.filter(b=>items[b.id]?.securityOffice).map(key));
  for(const b of builds)if(items[b.id]?.securityCamera&&!valid.has(b.securityOfficeKey))delete b.securityOfficeKey;
 }
 function create(model,offices,coverage,{powered=()=>true}={}){
  let cameras=[],officeBuilds=[],officeMap=new Map(),rows=new Map(),counts=new Map(),activeCounts=new Map(),tiles=new Map(),signature='';
  const isCamera=b=>!!model.items[b?.id]?.securityCamera;
  const isOffice=b=>!!model.items[b?.id]?.securityOffice;
  function sync(builds){
   cameras=builds.filter(isCamera).sort((a,b)=>model.ownerKey(a).localeCompare(model.ownerKey(b)));
   officeBuilds=builds.filter(isOffice);officeMap=new Map(officeBuilds.map(b=>[model.ownerKey(b),b]));
   sample();
  }
  function sample(){
   const next=new Map(),used=new Map(),live=new Map(),active=[];
   for(const b of cameras){
    const office=officeMap.get(b.securityOfficeKey),o=offices.info(office),key=b.securityOfficeKey;
    const assigned=office?(used.get(key)??0)+1:0;
    if(office)used.set(key,assigned);
    const config=model.items[b.id].securityCamera;
    const status=!office?'Unassigned':!o||!o.available?'Office offline':assigned>o.capacity?'Office full':!model.operationalAvailable(b)||!powered(b)?'Camera offline':'Active';
    const enabled=status==='Active';
    if(enabled){active.push(b);live.set(key,(live.get(key)??0)+1);}
    next.set(b,Object.freeze({office,key:model.ownerKey(b),status,active:enabled,radius:config.radius,deterrence:config.deterrence}));
   }
   rows=next;counts=used;activeCounts=live;
   const rev=active.map(b=>model.ownerKey(b)+':'+b.id).join('|');
   if(rev!==signature){
    signature=rev;const map=new Map();
    for(const b of active){
     const c=model.items[b.id].securityCamera,r=c.radius;
     for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
      if(dx*dx+dz*dz>r*r||!model.inside(b.x+dx,b.z+dz))continue;
      const k=model.tileKey({x:b.x+dx,z:b.z+dz});
      map.set(k,Math.max(map.get(k)??0,c.deterrence));
     }
    }
    tiles=map;
   }
  }
  function targets(camera){
   if(!cameras.includes(camera))return [];
   return officeBuilds.filter(b=>{
    const o=offices.info(b),key=model.ownerKey(b);
    return o?.available&&((counts.get(key)??0)-(camera.securityOfficeKey===key?1:0))<o.capacity;
   });
  }
  function assign(camera,office){
   if(!targets(camera).includes(office))return {ok:false,reason:'Choose an operational Security Office with a free camera slot'};
   camera.securityOfficeKey=model.ownerKey(office);sample();return {ok:true};
  }
  function unassign(camera){if(!cameras.includes(camera))return false;delete camera.securityOfficeKey;sample();return true;}
  coverage.registerCategory({id:'cctv',capacity:()=>tiles.size,query(x,z,out){
   const value=tiles.get(model.tileKey({x,z}));
   out.detection=value!==undefined;out.deterrence=value??0;
  }});
  return Object.freeze({sync,sample,targets,assign,unassign,info:b=>rows.get(b)??null,
   assigned:office=>counts.get(model.ownerKey(office))??0,active:office=>activeCounts.get(model.ownerKey(office))??0,
   camerasFor:office=>cameras.filter(b=>b.securityOfficeKey===model.ownerKey(office)),
   feedPose(b){const c=model.items[b?.id]?.securityCamera;if(!c)return null;return {x:(b.x+.5)*model.TILE,y:c.viewHeight,z:(b.z+.5)*model.TILE,heading:b.rot*Math.PI/2,pitch:c.viewPitch};}});
 }
 return {create,copyLink,clearRemoved,remapOffice,sanitize};
})();
if(typeof module!=='undefined')module.exports=ParkSecurityCameras;
