'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const Bins=require(root+'simulation/waste/bins.js'),Ground=require(root+'simulation/waste/ground-mess.js'),Waste=require(root+'simulation/waste/disposal.js'),Balance=require(root+'simulation/visitors/behaviour-settings.js');
const W=48,H=48,key=(x,z)=>z*W+x,inside=(x,z)=>x>=0&&x<W&&z>=0&&z<H;
const M={items:{bin:{wasteDisposal:Bins.resolveDefinition({id:'bin',tags:['waste-disposal']})}},inside,tileKey:({x,z})=>key(x,z),tilePosition:k=>({x:k%W,z:Math.floor(k/W)}),validKey:k=>Number.isInteger(k)&&k>=0&&k<W*H,footprint:(id,x,z)=>({x,z,w:1,h:1}),operationalAvailable:(b,r)=>r&&b.open!==false,publicPath:id=>id==='plaza'};
const builds=Array.from({length:W*H},(_,i)=>({id:'plaza',...M.tilePosition(i)}));
const bs=[{id:'bin',x:25,z:24,wasteFill:100},{id:'bin',x:27,z:24,wasteFill:100},{id:'bin',x:29,z:24,wasteFill:100}];
const blocked=new Set(bs.map(M.tileKey)),pathKeys=builds.map(M.tileKey).filter(k=>!blocked.has(k));
function graph(keys=pathKeys){const paths=new Set(keys);return {paths,distance:Int32Array.from({length:W*H},(_,k)=>paths.has(k)?0:-1),neighbors:k=>{const {x,z}=M.tilePosition(k);return [[x-1,z],[x+1,z],[x,z-1],[x,z+1]].filter(a=>inside(...a)&&paths.has(key(...a))).map(a=>key(...a))}}}
let net=graph(),rev=0;const bins=Bins.create(M);bins.sync(bs,net);const park={builds},mess=Ground.create(M,park);mess.sync(net);
let urgent=false;const waste=Waste.create({bins,mess,network:()=>net,revision:()=>rev,random:()=>0,tryUrgent:()=>urgent?true:null});
const guest=()=>({inside:true,node:key(24,24),target:null,stage:'wandering',visitTime:0,id:1,personality:{binRadius:12,binRetry:1}});
function ready(g){assert(waste.purchase(g,{minutes:1,units:1}));g.visitTime=1;waste.update(g)}
function advance(g){if(g.target!==null){g.node=g.target;g.target=null}return waste.provider.advance(g)}
let g=guest();ready(g);waste.provider.tryStart(g);for(let i=0;i<40&&g.waste;i++)advance(g);assert(!g.waste,'full resolved');assert(waste.metrics.failedDeposits===3,'three visits');assert(mess.count()===1,'one litter');
g=guest();g.node=key(22,24);ready(g);assert(waste.provider.tryStart(g),'approach');const before=waste.metrics.pings;rev++;assert(advance(g),'revalidated hop');assert(waste.metrics.pings===before,'no new ping');assert(g.waste[0].rejected.length===0,'not rejected');
urgent=true;advance(g);assert(g.waste[0].rejected.length===1,'urgent counts');assert(!g.waste[0].destination,'cleared');urgent=false;
g.target=null;g.stage='wandering';assert(waste.provider.tryStart(g),'next approach');const other=g.waste[0].destination.site.build;assert(other!==bs[0],'not first');bins.sync(bs.filter(x=>x!==other),net);assert(advance(g),'third approach');assert(g.waste[0].rejected.length===2,'second counted');const last=g.waste[0].destination.site.build;bins.sync(bs.filter(x=>x!==last&&x!==other),net);advance(g);assert(!g.waste,'third interrupted approach ends waste');
bins.sync(bs,net);g=guest();ready(g);bs[0].wasteFill=99;g.visitTime=31;assert(!waste.provider.tryStart(g),'expired');assert(bs[0].wasteFill===99,'no late deposit');assert(!g.waste,'resolved');
let row=mess.place('litter',key(10,10));assert(row);mess.sync({...net,distance:new Int32Array(net.distance.length).fill(-1)});assert(mess.at(row.tile)===row);mess.sync(graph(pathKeys.filter(k=>k!==row.tile)));assert(!mess.at(row.tile));
const tuned=Balance.normalizeTuning({ageProfiles:[{binRadius:99,binRetry:-1},{binRadius:4.6,binRetry:.44}]});assert(tuned.ageProfiles[0].binRadius===12&&tuned.ageProfiles[0].binRetry===0&&tuned.ageProfiles[1].binRadius===5&&tuned.ageProfiles[1].binRetry===.44);
const search=Waste.searcher(bins);let seed=12345;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};let maxNodes=0,totalNodes=0;
for(let i=0;i<15000;i++){const start=pathKeys[Math.floor(rnd()*pathKeys.length)],radius=1+Math.floor(rnd()*12),rejected=i%5===0?bs:[],c={pings:0,nodes:0};const got=search(net,start,radius,rejected,c);const queue=[[start,0]],seen=new Set([start]);let best=Infinity;for(let j=0;j<queue.length;j++){const [n,depth]=queue[j];if(bins.at(n).some(x=>!rejected.includes(x.build))){best=depth;break}if(depth<radius)for(const k of net.neighbors(n))if(!seen.has(k)){seen.add(k);queue.push([k,depth+1])}}assert((got?.route.length??Infinity)===best,'nearest reachable');assert(c.nodes<=1+2*radius*(radius+1),'bounded');if(got){let prev=start;for(const n of got.route){assert(net.neighbors(prev).includes(n),'adjacent');prev=n}assert(prev===got.node)}maxNodes=Math.max(maxNodes,c.nodes);totalNodes+=c.nodes}
console.log('Waste review: 15000 synthetic search comparisons, '+totalNodes+' visited nodes, max '+maxNodes+' nodes; interruption, deadline and disconnected persistence checks passed.');
