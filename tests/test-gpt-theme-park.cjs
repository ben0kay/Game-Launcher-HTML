'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),file='games/gpt-theme-park.html',dir=path.join(root,'games','gpt-theme-park'),M=require(path.join(dir,'model.js'));
const s=M.defaults();assert.equal(M.GRID,40);assert.equal(s.builds.length,0);assert.equal(s.cash,25000);
assert(M.place(s,'carousel',2,2).ok);assert.equal(s.cash,22500);
assert(!M.place(s,'garden',3,3).ok);assert(!M.place(s,'carousel',39,39).ok);assert(!M.place(s,'tree',20,39).ok);assert(M.place(s,'garden',20,39).ok);
assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(s))),s);assert(M.remove(s,3,3));assert.equal(s.builds.length,1);assert.equal(s.cash,22470);
assert(!M.place({...s,cash:0},'tree',1,1).ok);assert.equal(M.normalize({version:1,minutes:0,speed:0,cash:0}).cash,0);
assert.equal(M.normalize({...s,builds:[{id:'tree',x:-1,z:0,rot:0}]}),null);assert.equal(M.normalize({...s,builds:[{id:'tree',x:1,z:1,rot:0},{id:'garden',x:1,z:1,rot:0}]}),null);
assert(!M.normalize({version:1,minutes:NaN,speed:1,cash:1}));assert(!M.normalize({version:1,minutes:0,speed:3,cash:1}));assert.equal(M.clock(1505).day,2);assert.equal(M.clock(1505).time,'01:05');assert.equal(M.prefs({quality:9,motion:false}).quality,1);assert.equal(M.prefs(null,true).motion,false);
const values=new Map(),store={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};assert(M.write(store,M.SAVE,M.defaults()));assert(M.normalize(M.read(store,M.SAVE)));assert.equal(M.write({setItem(){throw Error('blocked')}},M.SAVE,{}),false);assert.equal(Object.keys(M.catalogue).length,6);
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),app=fs.readFileSync(path.join(dir,'app.js'),'utf8');for(const name of ['model.js','scene.js','app.js']){assert(html.includes(name));new vm.Script(fs.readFileSync(path.join(dir,name),'utf8'))}
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);for(const [,id] of app.matchAll(/\$\('([^']+)'\)/g))assert(ids.includes(id),'Missing element '+id);
assert(fs.readFileSync(path.join(root,file),'utf8').includes('gpt-theme-park/index.html'));
const games=vm.runInNewContext(fs.readFileSync(path.join(root,'arcade/catalog.js'),'utf8')+'\nGAMES;');const g=games.find(g=>g.id==='gpt-theme-park');assert(g&&!g.planned&&g.file===file);assert.equal(g.ideas[0].phases[0].id,'gpt-park-01');assert.equal(g.ideas[0].phases[1].id,'gpt-park-02');assert(fs.readFileSync(path.join(root,'arcade.html'),'utf8').includes('href="'+file+'"'));
console.log('GPT Theme Park Phase 2 construction, save migration, UI and stable arcade link checks passed.');
