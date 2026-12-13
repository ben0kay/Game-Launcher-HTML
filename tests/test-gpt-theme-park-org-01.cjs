'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'../games/gpt-theme-park');
const read=p=>fs.readFileSync(path.join(dir,p),'utf8');
const moves={
 "visitors.js": "simulation/visitors/visitors.js",
 "needs.js": "simulation/visitors/needs.js",
 "staff.js": "simulation/staff/staff.js",
 "rides.js": "simulation/rides/rides.js",
 "shops.js": "simulation/facilities/shops.js",
 "facilities.js": "simulation/facilities/facilities.js",
 "carnival.js": "simulation/facilities/carnival.js",
 "transport.js": "simulation/transport/transport.js",
 "track.js": "simulation/tracks/track.js",
 "track-core.js": "simulation/tracks/track-core.js",
 "coaster.js": "assets/tracks/coaster.js"
};
const scripts=[...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const names=scripts.map(s=>s.split('?')[0]);
const worker=read('park-sw.js');
for(const [old,dest] of Object.entries(moves)){
 assert(!fs.existsSync(path.join(dir,old)),old+' must not remain in root');
 assert.equal(names.filter(x=>x===dest).length,1,dest+' loaded exactly once');
 assert(!names.includes(old),old+' must not be loaded');
 const url=scripts.find(x=>x.split('?')[0]===dest);
 assert(worker.includes("'"+url+"'"),dest+' exact offline URL');
 assert(!new RegExp("['\"]"+old.replace('.','\\.')+"(?:\\?v=\\d+)?['\"]").test(worker),old+' old precache path');
 assert(require(path.join(dir,dest)),dest+' CommonJS exports');
}
function walk(root){return fs.readdirSync(root,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(root,e.name)):e.name.endsWith('.js')?[path.join(root,e.name)]:[]);}
for(const file of walk(dir)){
 const source=fs.readFileSync(file,'utf8');
 for(const match of source.matchAll(/require\(\s*['"](\.[^'"]+)['"]\s*\)/g))
  assert.doesNotThrow(()=>require.resolve(path.resolve(path.dirname(file),match[1])),path.relative(dir,file)+' missing '+match[1]);
}
const ctx=vm.createContext({console});
for(const name of names){
 vm.runInContext(read(name),ctx,{filename:name});
 if(name===moves['staff.js'])break;
}
const browser=vm.runInContext('({M:ParkModel,V:ParkVisitors})',ctx);
const common={M:require(path.join(dir,'model.js')),V:require(path.join(dir,moves['visitors.js']))};
function scenario({M,V}){
 let seed=123;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const s=M.defaults(),sim=V.create({random,cap:20});
 assert(M.placePaths(s,'garden',{x:19,z:39},{x:19,z:30}).ok);
 assert(M.placePaths(s,'plaza',{x:20,z:31},{x:24,z:31}).ok);
 sim.updateNetwork(s.builds);
 const checkpoints=[];
 for(let i=0;i<3200;i++){
  sim.tick(.1);
  if(i%100===99)checkpoints.push(JSON.parse(JSON.stringify({stats:sim.stats(),guests:sim.guests.map(g=>[g.id,g.x,g.z,g.stage,g.ageGroup,g.hunger,g.thirst,g.toilet,g.stamina,g.mood,g.boredom])})));
 }
 assert(sim.stats().departures>0);
 return JSON.stringify({seed,checkpoints,save:M.normalize(JSON.parse(JSON.stringify(s)))});
}
assert.equal(scenario(browser),scenario(common),'seeded browser/classic and CommonJS simulation must match exactly');
console.log('ORG-01: 11 relocated modules, dependency paths, offline URLs and seeded browser/CommonJS parity passed.');
