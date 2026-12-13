'use strict';
// CITY-02: independent city model. x east, z south, y up, metres.
(function(root,factory){const node=typeof module==='object'&&module.exports,api=factory(node?require('./city-data.js'):root.NexusCityData,node?require('./city-roads.js'):root.NexusCityRoads);if(node)module.exports=api;else root.NexusCity=api})(typeof globalThis!=='undefined'?globalThis:this,function(D,G){
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function normalize(input={}){
  const preset=Object.hasOwn(D.presets,input.preset)?input.preset:D.defaults.preset,base=D.presets[preset],out={seed:String(input.seed??D.defaults.seed).trim().slice(0,80)||D.defaults.seed,preset,layout:Object.hasOwn(D.layouts,input.layout)?input.layout:base.layout};
  for(const [k,[a,b]] of Object.entries(D.ranges)){const n=input[k];out[k]=n!==''&&n!=null&&Number.isFinite(+n)?clamp(Math.round(+n),a,b):base[k]}
  out.collectorWidth=Math.max(out.roadWidth+2,out.collectorWidth);out.arterialWidth=Math.max(out.collectorWidth+2,out.arterialWidth);return out;
 }
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
 function random(seed,stream){let a=hash(seed+'\u0000'+stream);return ()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
 function landUse(s,x,z,r){
  const d=Math.hypot((x/s.width-.5)*2,(z/s.depth-.5)*2)/Math.SQRT2,green=s.green/100,industrial=s.industry/100*(.25+.75*d),commercial=s.center/100*Math.max(0,1-d)*.85;
  const w=[Math.max(.15,1-commercial-industrial),commercial,industrial,.07,green],sum=w.reduce((a,b)=>a+b,0);let q=r()*sum;for(let i=0;i<w.length;i++){q-=w[i];if(q<0)return D.uses[i].id}return 'residential';
 }
 function generate(input){
  const s=normalize(input),g=G.generate(s,random),useCounts=Object.fromEntries(D.uses.map(x=>[x.id,0]));let blockArea=0;
  const blocks=g.faces.map(f=>{const xs=f.polygon.map(p=>p[0]),zs=f.polygon.map(p=>p[1]),x=Math.min(...xs),z=Math.min(...zs),width=Math.max(...xs)-x,depth=Math.max(...zs)-z,use=landUse(s,x+width/2,z+depth/2,random(s.seed,'block:'+f.id));useCounts[use]++;blockArea+=f.area;return {...f,x,z,width,depth,use}});
  return {schemaVersion:2,units:'m',axes:'x-east,y-up,z-south',settings:s,bounds:{minX:0,minZ:0,maxX:s.width,maxZ:s.depth},ground:{elevation:0},nodes:g.nodes,roads:g.roads,blocks,stats:{area:s.width*s.depth,roadLength:g.roadLength,blockArea,roadArea:g.roadArea,roadAreaEstimated:true,nodeCount:g.nodes.length,roadCount:g.roads.length,blockCount:blocks.length,useCounts,roadClassLengths:g.classes,connected:g.connected},signature:hash(JSON.stringify([s,g.nodes,g.roads.map(r=>[r.kind,r.points]),blocks.map(b=>b.use)])).toString(16).padStart(8,'0')};
 }
 return Object.freeze({normalize,generate,hash,random});
});
