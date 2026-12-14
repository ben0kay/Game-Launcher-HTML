'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park');
const core=require(path.join(dir,'simulation/maintenance/cleanliness.js')),panel=require(path.join(dir,'ui/hud/cleanliness-panel.js'));
const model={"KEY_COUNT":25};
model.tilePosition=k=>({x:k%5,z:Math.floor(k/5)});model.inside=(x,z)=>x>=0&&z>=0&&x<5&&z<5;model.tileKey=({x,z})=>z*5+x;
const check=(v,msg)=>assert(v,msg);
const net=(paths,connected=paths)=>({paths:new Set(paths),distance:Array.from({length:25},(_,i)=>connected.includes(i)?0:-1)});
function runChecks(){
 const actualGraph=net([0,1,2]);actualGraph.reachable=[0,1,2];
 const isolated=core.create(model);isolated.syncCoverage(actualGraph);const stable=isolated.snapshot();isolated.syncCoverage(actualGraph);check(isolated.snapshot()===stable,'same graph cache');isolated.reset();check(actualGraph.paths.size===3&&actualGraph.distance[0]===0&&actualGraph.reachable.length===3,'reset does not mutate navigation');
 const aliases={...model,KEY_COUNT:26,tilePosition:k=>k===25?{x:0,z:0}:model.tilePosition(k),MAP:{validKey:k=>k<25}};
 const canonical=core.create(aliases);canonical.syncCoverage(net([0,25]));canonical.register({id:'test'});check(!canonical.upsert('test','alias',25,1)&&canonical.tileScore(25)===null&&canonical.areaScore(25)===null,'reject legacy aliases');

 const c=core.create(model);check(c.snapshot().score===100,'empty');c.syncCoverage(net([0,1,2,3]));check(c.snapshot().usableTiles===4,'coverage');
 c.register({id:'ground-litter'});c.register({id:'bin',weight:.5});c.register({id:'dirty-toilet'});
 check(c.upsert('ground-litter',0,0,1),'litter insert');check(c.snapshot().score===75&&c.tileScore(0)===0&&c.areaScore(0,1)===50,'initial score');
 const snap=c.snapshot();c.upsert('ground-litter',0,0,1);check(c.snapshot()===snap,'idempotence');
 c.upsert('bin','b',1,0);check(c.snapshot().counts.bin.total===1&&c.snapshot().counts.bin.affected===0,'clean bin');c.upsert('bin','b',1,1);check(c.snapshot().score===63,'bin penalty');
 c.upsert('dirty-toilet','t',0,1);check(c.snapshot().score===63,'cap');c.remove('ground-litter',0);check(c.tileScore(0)===0,'overlap removal');c.remove('dirty-toilet','t');check(c.snapshot().score===88,'remove');
 c.upsert('ground-litter','a',2,1);c.syncCoverage(net([0,1,2,3],[0,1]));check(c.snapshot().score===75&&c.tileScore(2)===null&&c.snapshot().counts['ground-litter'].affected===1,'disconnect');
 c.syncCoverage(net([0,1,3]));check(c.snapshot().counts['ground-litter'].total===0&&c.snapshot().score===83,'demolition');
 check(!c.upsert('bin','x',4,1)&&!c.upsert('bin','x',1,2)&&c.areaScore(0,17)===null,'validation');check(Object.isFrozen(c.snapshot().counts.bin),'read only');c.reset();check(c.snapshot().score===100&&c.snapshot().counts.bin.total===0,'reset');check(core.create(model).snapshot().counts.bin===undefined,'new park inactive');
 const nodes=new Map();const $=id=>{if(!nodes.has(id))nodes.set(id,{textContent:'',value:0});return nodes.get(id)};const empty=core.create(model);
 const ui=panel.create({$,getCleanliness:()=>empty,getWorkers:()=>[{roleId:'janitor'},{roleId:'janitor',pendingDismissal:true},{roleId:'mechanic'}]});
 ui.paint();check($('cleanliness-score').textContent==='100%'&&$('cleanliness-meter').value===100&&$('cleanliness-janitors').textContent==='1'&&$('cleanliness-ground').textContent==='Not yet active'&&$('cleanliness-jobs').textContent==='Not yet active','panel initial');
 empty.syncCoverage(net([0]));empty.register({id:'ground-litter'});empty.upsert('ground-litter',0,0,1);ui.paint();check($('cleanliness-score').textContent==='0%'&&$('cleanliness-ground').textContent==='1','panel update');
}
runChecks();
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),app=fs.readFileSync(path.join(dir,'app.js'),'utf8'),sw=fs.readFileSync(path.join(dir,'park-sw.js'),'utf8');
for(const file of ['simulation/maintenance/cleanliness.js','ui/hud/cleanliness-panel.js','app.js']){const url=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).find(u=>u.startsWith(file+'?v='));assert(url,file);assert(sw.includes(url),url);}
assert(html.includes('aria-controls="cleanliness-window"'));assert(html.includes('id="cleanliness-window"'));assert(app.includes("'staff','cleanliness'"));assert(fs.readFileSync(path.join(dir,'simulation/visitors/visitors.js'),'utf8').includes("measure('cleanliness',()=>cleanliness.syncCoverage(net))"));assert(app.includes("$('cleanliness-toggle').hidden=active"));assert(app.includes('parkCleanliness=ParkCleanliness.create(M)'));assert(app.includes("if(next==='cleanliness'&&placementActive())return;"));assert(app.includes("if(insight==='cleanliness'){cleanlinessPanel.paint();return;}"));console.log('LITTER-00 cached cleanliness, coverage, source lifecycle, read-only queries, panel and offline wiring passed.');
