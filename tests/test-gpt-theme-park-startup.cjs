'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../games/gpt-theme-park');
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const html=read('index.html'),worker=read('park-sw.js');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
assert(scripts.length>0);
for(const url of scripts){
 const name=url.split('?')[0];
 new vm.Script(read(name),{filename:name});
 assert(worker.includes("'"+url+"'"),url+' must be precached at the exact HTML version');
}
new vm.Script(worker,{filename:'park-sw.js'});
const app=read('app.js');
for(const name of ['paintStructure','frame','openSettings','mobilePreview']){
 assert.equal([...app.matchAll(new RegExp('function '+name+'\\s*\\(','g'))].length,1,name+' must not be duplicated');
}
assert(app.includes("M.tickWear(state.builds,m-lastMinute,Math.random,visitors.rides.rides)"),'wear ticking must remain enabled');
const shared=read('ui/inspectors/shared-sections.js');
assert(shared.includes('cost=M.repairCost(b)')&&shared.includes("cost.toLocaleString('en-US')"),'repair price must be intact');
console.log('Theme park startup: all referenced scripts parse, cache versions match, core functions are not duplicated.');
