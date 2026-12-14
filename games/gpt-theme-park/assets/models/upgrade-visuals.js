'use strict';

// Author visual effects here, independently from building models and gameplay.
// Coordinates are world units relative to the unrotated building centre.
const ParkUpgradeVisuals=(()=>{
 const stable=/^[a-z][a-z0-9_]*$/, record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const maintained=a=>a?.capabilities?.maintenance==='condition'&&!a.capabilities.placement;
 const anchor=(a,id)=>a?.visualAttachments?.[id];
 const group=(a,id)=>a?.upgradeMaterialGroups?.[id];
 // Only authored, intentionally supported material classes may be targeted.
 const finishMaterials=Object.freeze(['paintedMetal','polishedMetal','plastic','wood']);
 function normalizeAsset(item){
  const out={};
  if(item.visualAttachments!==undefined){
   const raw=item.visualAttachments;
   if(!record(raw))throw Error('Invalid visual attachments for '+item.id);
   const points=Object.create(null);
   for(const [id,p] of Object.entries(raw)){
    if(!stable.test(id)||!record(p)||Object.keys(p).some(k=>!['x','y','z','yaw'].includes(k))||
       ![p.x,p.y,p.z,p.yaw??0].every(Number.isFinite)||Math.abs(p.x)>item.w||Math.abs(p.z)>item.h||p.y<0||p.yaw===null)
     throw Error('Invalid visual attachment '+id+' for '+item.id);
    points[id]=Object.freeze({x:p.x,y:p.y,z:p.z,yaw:p.yaw??0});
   }
   out.visualAttachments=Object.freeze(points);
  }
  if(item.upgradeMaterialGroups!==undefined){
   const raw=item.upgradeMaterialGroups;
   if(!record(raw))throw Error('Invalid upgrade material groups for '+item.id);
   const groups=Object.create(null);
   for(const [id,materials] of Object.entries(raw)){
    if(!stable.test(id)||!Array.isArray(materials)||!materials.length||Array.from(materials).some(m=>!finishMaterials.includes(m))||new Set(materials).size!==materials.length)
     throw Error('Invalid upgrade material group '+id+' for '+item.id);
    groups[id]=Object.freeze([...materials]);
   }
   out.upgradeMaterialGroups=Object.freeze(groups);
  }
  return out;
 }
 const define=d=>Object.freeze(d);
 const definitions=Object.freeze({
  perimeter_lighting:define({
   supports:maintained,
   // Four small inset markers: bounded cost and no extension onto public paths.
   build({geo,item,x,z}){
    for(const dx of [-1,1])for(const dz of [-1,1]){
     const X=x+dx*(item.w-.30),Z=z+dz*(item.h-.30);
     geo.box(X,.12,Z,.28,.13,.28,'#354858');
     geo.box(X,.25,Z,.20,.09,.20,geo.surface('#8beaff','emissive'));
    }
   }
  }),
  reinforced_supports:define({
   supports:a=>!!anchor(a,'machinery'),
   clearance:{anchor:'machinery',radius:.49,height:.67},
   build({geo,item,x,z}){
    const p=anchor(item,'machinery');
    geo.appendPose(()=>{
     geo.box(0,0,0,.72,.14,.60,geo.surface('#526372','paintedMetal'));
     geo.box(0,.14,0,.53,.47,.42,geo.surface('#8097a6','paintedMetal'));
     for(const dx of [-1,1])geo.rod([dx*.30,.12,0],[dx*.18,.61,0],.045,geo.surface('#b6c4cb','polishedMetal'),5);
    },pose(x+p.x,p.y,z+p.z,p.yaw));
   }
  }),
  premium_metal_finish:define({
   supports:a=>!!group(a,'trim'),
   finish({geo,item,vertices,from,to,stride}){
    const ids=group(item,'trim').map(name=>geo.materials[name]?.id);
    for(let i=from;i<to;i+=stride){
     const packed=vertices[i+9],id=Math.floor(packed/2);
     if(!ids.includes(id))continue;
     const shade=packed-id*2;
     vertices[i+3]=.86*shade;vertices[i+4]=.66*shade;vertices[i+5]=.32*shade;
     vertices[i+9]=geo.materials.polishedMetal.id*2+shade;
    }
   }
  }),
  roof_beacon:define({
   supports:a=>!!anchor(a,'roof'),
   attachment:'roof',
   clearance:{anchor:'roof',radius:.24,height:.42},
   build({geo,item,x,z}){
    const p=anchor(item,'roof');
    geo.cylinder(x+p.x,p.y,z+p.z,.24,.22,.18,geo.surface('#43566a','paintedMetal'),8);
   },
   motion(geo){
    geo.box(0,.18,0,.34,.19,.18,geo.surface('#f9ce54','emissive'));
    geo.box(0,.37,0,.38,.05,.22,geo.surface('#465969','paintedMetal'));
   },
   speed:.65
  })
 });
 function clearanceAttachments(item){
  return Object.values(definitions).flatMap(({clearance})=>{
   const point=clearance&&anchor(item,clearance.anchor);
   return point?[{...clearance,anchor:point}]:[];
  });
 }
 function pose(x,y,z,a){
  const c=Math.cos(a),s=Math.sin(a);
  return {x,y,z,side:[c,0,s],up:[0,1,0],forward:[-s,0,c]};
 }
 function validate(entry,items){
  for(const id of entry.effects.visuals){
   if(!Object.hasOwn(definitions,id))throw Error('Upgrade '+entry.id+': Unknown visual effect '+id);
   // Gameplay upgrades may have optional art on only some compatible assets.
   // A visual-only purchase must have a visual on every advertised asset.
  }
  if(entry.effects.visuals.length&&!Object.keys(entry.effects.stats).length&&!entry.effects.capabilities.length&&
     entry.compatibleAssets.some(id=>!entry.effects.visuals.some(v=>definitions[v].supports(items[id]))))
   throw Error('Upgrade '+entry.id+': Visual-only effect incompatible with asset');
 }
 function supported(item,ids){
  return ids.filter(id=>Object.hasOwn(definitions,id)&&definitions[id].supports(item));
 }
 return Object.freeze({definitions,normalizeAsset,validate,supported,pose,clearanceAttachments});
})();
if(typeof module!=='undefined')module.exports=ParkUpgradeVisuals;
