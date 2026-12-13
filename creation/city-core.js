'use strict';
// CITY-01: deterministic flat, rectilinear reference model; no DOM, renderer or clocks.
// Coordinates: x east, z south, y up, metres; origin at north-west of the footprint.
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./city-data.js'):root.NexusCityData);if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusCity=api})(typeof globalThis!=='undefined'?globalThis:this,function(D){
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function normalize(input={}){
  const preset=Object.hasOwn(D.presets,input.preset)?input.preset:D.defaults.preset,base=D.presets[preset],out={seed:String(input.seed??D.defaults.seed).trim().slice(0,80)||D.defaults.seed,preset};
  for(const [k,[a,b]] of Object.entries(D.ranges)){const n=input[k];out[k]=n!==''&&n!=null&&Number.isFinite(+n)?clamp(Math.round(+n),a,b):base[k]}
  return out;
 }
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
 function random(seed,stream){let a=hash(seed+'\u0000'+stream);return ()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
 function axis(size,s,stream){
  const margin=s.roadWidth/2,span=size-2*margin,n=Math.max(2,Math.round(span/s.spacing)),step=span/n,r=random(s.seed,stream),out=[margin];
  // Keep every line ordered and at least 70% of nominal spacing apart.
  for(let i=1;i<n;i++)out.push(Math.round((margin+i*step+(r()-.5)*step*s.variation/200)*100)/100);
  out.push(size-margin);return out;
 }
 function landUse(s,x,z,r){
  const d=Math.hypot((x/s.width-.5)*2,(z/s.depth-.5)*2)/Math.SQRT2;
  const green=s.green/100,industrial=s.industry/100*(.25+.75*d),commercial=s.center/100*Math.max(0,1-d)*.85;
  // Independent weights; normalized with residual residential and a small civic weight.
  const w=[Math.max(.15,1-commercial-industrial),commercial,industrial,.07,green],sum=w.reduce((a,b)=>a+b,0);
  let q=r()*sum;for(let i=0;i<w.length;i++){q-=w[i];if(q<0)return D.uses[i].id}return 'residential';
 }
 function generate(input){
  const s=normalize(input),xs=axis(s.width,s,'streets-x'),zs=axis(s.depth,s,'streets-z'),nx=xs.length,nz=zs.length,half=s.roadWidth/2;
  const nodes=[],roads=[],blocks=[],useCounts=Object.fromEntries(D.uses.map(x=>[x.id,0]));let roadLength=0,blockArea=0;
  const node=(i,j)=>'n-'+i+'-'+j;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)nodes.push({id:node(i,j),x:xs[i],y:0,z:zs[j]});
  function edge(i,j,k,l){const length=Math.hypot(xs[k]-xs[i],zs[l]-zs[j]);roadLength+=length;roads.push({id:'r-'+i+'-'+j+'-'+k+'-'+l,from:node(i,j),to:node(k,l),width:s.roadWidth,length,kind:'reference'})}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){if(i+1<nx)edge(i,j,i+1,j);if(j+1<nz)edge(i,j,i,j+1)}
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){
   const x=xs[i]+half,z=zs[j]+half,width=xs[i+1]-half-x,depth=zs[j+1]-half-z;
   if(width<=0||depth<=0)throw Error('Invalid reference block dimensions');
   const id='b-'+i+'-'+j,use=landUse(s,x+width/2,z+depth/2,random(s.seed,'block:'+id)),area=width*depth;
   blocks.push({id,x,z,width,depth,area,use,polygon:[[x,z],[x+width,z],[x+width,z+depth],[x,z+depth]]});useCounts[use]++;blockArea+=area;
  }
  const area=s.width*s.depth;
  return {schemaVersion:1,units:'m',axes:'x-east,y-up,z-south',settings:s,bounds:{minX:0,minZ:0,maxX:s.width,maxZ:s.depth},ground:{elevation:0},nodes,roads,blocks,stats:{area,roadLength,blockArea,roadArea:Math.max(0,area-blockArea),nodeCount:nodes.length,roadCount:roads.length,blockCount:blocks.length,useCounts},signature:hash(JSON.stringify([s,xs,zs,blocks.map(b=>b.use)])).toString(16).padStart(8,'0')};
 }
 return Object.freeze({normalize,generate,hash,random});
});
