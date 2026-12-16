'use strict';
// Authoring only. No browser, service worker, runtime imports or writes.
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const STRIDE=10,EPSILON=1e-6;
const unavailable=()=>{throw Error('GPU operations are unavailable in the CPU model probe')};
function createCpuProbe(model,tail,sourceOverrides={}){
 // Reuse the actual CPU initialization boundary used by model-mesh regressions.
 const scripts=[...read('index.html').matchAll(/<script src="(assets\/models\/[^"?]+\.js|assets\/buildings\/[^"?]+\/(?:model|interior|train-model)\.js|simulation\/tracks\/profiles\.js|rendering\/(?:shadows|upgrade-visuals|placed-models|transport-construction|vehicle-batches|preview)\.js)\?v=\d+"/g)].map(m=>sourceOverrides[m[1]]??read(m[1]));
 const scene=read('rendering/scene.js'),start=scene.indexOf(' let verts=[];'),end=scene.indexOf(' const object=ParkPlacedModels.create(');
 if(!scripts.length||start<0||end<=start)throw Error('CPU model setup changed; update the authoring probe');
 const object='const object=ParkPlacedModels.create(geo,ParkModel,visuals,pavingTile,()=>verts,vertexStride);';
 const body=scripts.join('\n')+'\nconst vertexStride='+STRIDE+';\n'+scene.slice(start,end)+object+tail;
 return new Function('ParkModel','ParkRides','ParkCoaster','ParkCarnival','ParkTrack','ParkTrackPresets','ParkTransport','upload','releaseMesh',body)(
  model,require('../simulation/rides/rides.js'),require('../assets/tracks/coaster.js'),
  require('../simulation/facilities/carnival.js'),require('../simulation/tracks/track.js'),require('../assets/tracks/presets.js'),require('../simulation/transport/transport.js'),unavailable,unavailable);
}
function createModelCapture(model,sourceOverrides){
 return createCpuProbe(model,`
 const preview=ParkModelPreview.create(geo,ParkModelDetail,visuals,object,make=>{verts=[];make();return verts},vertexStride);
 return ({b,level,smooth,base,paving,part,queueLink,thumbnail})=>{
  verts=[];geo.setModelProfile(ParkModelDetail.profile(level,smooth));
  if(thumbnail)return {verts:preview.capture(b)};
  if(queueLink)queueTile(b,(b.x+.5)*2,(b.z+.5)*2,queueLink);
  else {
   const delays=object(b,paving,base,part??null);
   return {verts,delays};
  }
  return {verts};
 };
 `,sourceOverrides);
}
function createMeshProbe(model){
 const capture=createModelCapture(model);
 return options=>capture(options).verts;
}
function meshBounds(verts){
 if(!verts.length||verts.length%(STRIDE*3)!==0)throw Error('Missing or incomplete triangle mesh');
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<verts.length;i+=STRIDE){
  for(let axis=0;axis<3;axis++){
   const value=verts[i+axis];
   if(!Number.isFinite(value))throw Error('Nonfinite mesh position');
   min[axis]=Math.min(min[axis],value);max[axis]=Math.max(max[axis],value);
  }
 }
 if(max[1]<=0)throw Error('No positive physical height');
 return {minX:min[0],minY:min[1],minZ:min[2],maxX:max[0],maxY:max[1],maxZ:max[2]};
}
const round=n=>Math.round(n*1e6)/1e6;
const directions=[[0,-1],[1,0],[0,1],[-1,0]];
const queueLinks=()=>directions.flatMap(a=>[
 {a,b:null,entrance:false},
 ...directions.filter(b=>b!==a).flatMap(b=>[{a,b,entrance:false},{a,b,entrance:true}])
]);
function audit(options={}){
 const model=options.model??require('../model.js'),assetId=options.assetId??null;
 if(assetId!==null&&!Object.hasOwn(model.items,assetId))throw Error('Unknown asset: '+assetId);
 const probe=options.probe??createMeshProbe(model),rows=[];
 for(const item of Object.values(model.items)){
  if(assetId!==null&&item.id!==assetId)continue;
  const declared=item.height??null,base={id:item.id,name:item.name,declared};
  if(item.capabilities?.placement==='landPurchase'){rows.push({...base,status:'exempt',reason:'Nonphysical land purchase'});continue}
  // Custom coaster stations keep a fixed static footprint even when their
  // independently certified routes are operational.
  if(item.ride&&item.ride.operational!==false&&!item.coasterProfile){rows.push({...base,status:'deferred-motion',reason:'Full operating envelope requires separate motion audit'});continue}
  let highest=-Infinity,lowest=Infinity,placedHighest=-Infinity,archHighest=-Infinity,railHighest=-Infinity,cases=0;
  const bounds=[];
  function sample(b,level,smooth,options={}){
   try{
    const bound=meshBounds(probe({b,level,smooth,...options})),f=model.footprint(b.id,b.x,b.z,b.rot),tile=model.TILE??2;
    const x=(f.x+f.w/2)*tile,z=(f.z+f.h/2)*tile;
    const label=options.queueLink?JSON.stringify(options.queueLink):options.base?'paved-max-scale':'base';
    const existing=bounds.find(row=>row.rotation===b.rot&&row.variant===label);
    const min=[bound.minX-x,bound.minY,bound.minZ-z],max=[bound.maxX-x,bound.maxY,bound.maxZ-z];
    if(existing){
     for(let axis=0;axis<3;axis++){
      existing.min[axis]=Math.min(existing.min[axis],min[axis]);
      existing.max[axis]=Math.max(existing.max[axis],max[axis]);
     }
    }else bounds.push({rotation:b.rot,variant:label,min,max,width:f.w*tile,depth:f.h*tile});
    cases++;return bound;
   }
   catch(error){throw Error(item.id+' profile '+level+':'+smooth+' rotation '+b.rot+': '+error.message)}
  }
  for(const level of [0,1,2])for(const smooth of [false,true]){
   if(item.capabilities?.placement==='queuePath'){
    // The ordinary placed-model builder needs live links; test the actual
    // queue builder with all legal direction pairs, endpoints and arches.
    for(const queueLink of queueLinks()){
     const {maxY,minY}=sample({id:item.id,x:8,z:8,rot:0},level,smooth,{queueLink});
     lowest=Math.min(lowest,minY);
     if(queueLink.entrance)archHighest=Math.max(archHighest,maxY);
     else railHighest=Math.max(railHighest,maxY);
    }
    continue;
   }
   for(const rot of [0,1,2,3]){
    const b={id:item.id,x:8,z:8,rot};
    const {minY,maxY}=sample(b,level,smooth);
    lowest=Math.min(lowest,minY);highest=Math.max(highest,maxY);
    if(item.capabilities?.placement==='scenery'){
     const placed=model.sceneryRandomizable(item.id)?{...b,sceneryVariant:{yaw:0,height:1.1}}:b;
     placedHighest=Math.max(placedHighest,sample(placed,level,smooth,{base:'garden'}).maxY);
    }
   }
  }
  if(item.capabilities?.placement==='queuePath'){
   rows.push({...base,status:'contextual-path',measured:round(Math.max(railHighest,archHighest)),railHeight:round(railHighest),archHeight:round(archHighest),bounds,minY:round(lowest),cases,reason:'Queue rails and arch measured; surface/headroom contract pending'});continue;
  }
  const status=declared===null?'missing':Math.abs(declared-highest)<=EPSILON?'match':declared<highest?'below-mesh':'above-mesh';
  rows.push({...base,status,measured:round(highest),minY:round(lowest),delta:declared===null?null:round(highest-declared),
   ...(Number.isFinite(placedHighest)?{pavedMaxScaleHeight:round(placedHighest)}:{}),
   ...(item.carnival?{note:'Static booth only; operating effects not certified'}:{}),bounds,cases});
 }
 return rows;
}
function main(args=process.argv.slice(2)){
 let assetId=null,json=false;
 for(let i=0;i<args.length;i++){
  if(args[i]==='--json')json=true;
  else if(args[i]==='--asset'&&args[i+1]&&!args[i+1].startsWith('--'))assetId=args[++i];
  else throw Error('Usage: node games/gpt-theme-park/tools/audit-asset-heights.cjs [--asset ID] [--json]');
 }
 const rows=audit({assetId});
 if(json)console.log(JSON.stringify(rows,null,2));
 else{
  console.table(rows.map(({id,declared,measured,delta,status,pavedMaxScaleHeight,cases})=>({id,declared,measured,delta,status,pavedMaxScaleHeight,cases})));
  console.log('Read-only static geometry audit; no definitions modified. See --json for contextual queue and scenery details.');
 }
}
module.exports={audit,createCpuProbe,createMeshProbe,createModelCapture,meshBounds,main};
if(require.main===module){try{main()}catch(err){console.error(err.message);process.exitCode=1}}
