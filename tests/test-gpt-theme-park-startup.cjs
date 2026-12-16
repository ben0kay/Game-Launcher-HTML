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
// Catch missing static shell elements before browser bootstrap (WILD-17A).
const shellIds=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
for(const [,id] of app.matchAll(/\$\('([^']+)'\)/g))assert(shellIds.has(id),'app requires missing HTML element #'+id);
for(const name of ['paintStructure','frame','mobilePreview']){
 assert.equal([...app.matchAll(new RegExp('function '+name+'\\s*\\(','g'))].length,1,name+' must not be duplicated');
}
assert.equal((read('ui/settings/dialog.js').match(/function openSettings\s*\(/g)||[]).length,1,'settings dialog owns openSettings');
assert(!/function openSettings\s*\(/.test(app),'app must not duplicate the settings controller');
assert(/M\.tickWear\(state\.builds,m-lastMinute,Math\.random,visitors\.rides\.rides(?:,null,state(?:,settings\.developerTuning)?)?\)/.test(app),'wear ticking must remain enabled');
// Syntax checking alone does not exercise classic-script initialization order.
// Run the actual browser sequence through the model, without Node require.
const names=scripts.map(url=>url.split('?')[0]);
const before=(a,b)=>assert(names.indexOf(a)>=0&&names.indexOf(a)<names.indexOf(b),a+' must precede '+b);
for(const target of ['simulation/tracks/profiles.js','simulation/tracks/coaster-construction.js','model.js'])before('simulation/tracks/track-core.js',target);
before('simulation/tracks/coaster-construction.js','model.js');
for(const name of ['coaster','miniature-railway']){
 before('simulation/tracks/track-core.js','assets/tracks/'+name+'.js');
 before('assets/tracks/'+name+'.js','assets/tracks/presets.js');
 before('assets/models/rides/'+name+'.js','rendering/scene.js');
}
before('assets/tracks/presets.js','simulation/rides/motion.js');
before('rendering/gpu-timer.js','rendering/scene.js');
const exterior='assets/models/environment/transport/';
for(const family of ['parking','coach','port','bridge','roads'])before(exterior+family+'/definition.js',exterior+'definitions.js');
before(exterior+'definitions.js','maps/configuration.js');
for(const family of ['coach','port','bridge'])before(exterior+family+'/mesh.js','assets/models/environment/transport-sites.js');
before('assets/models/environment/transport-sites.js','rendering/scene.js');
before('assets/models/environment/transport/security/definition.js','assets/models/environment/transport/definitions.js');
before('assets/models/environment/transport/security/mesh.js','assets/models/environment/transport-sites.js');
before('simulation/visitors/virtual-waiting-zone.js','simulation/transport/gate.js');
before('simulation/visitors/virtual-waiting-zone.js','simulation/transport/security-admission.js');
before('simulation/transport/security-admission.js','simulation/visitors/visitors.js');
before('simulation/visitors/spawn-traits.js','simulation/visitors/visitors.js');
before('simulation/visitors/spawn-traits.js','ui/guide/visitor-guide.js');
const context=vm.createContext({console});
for(const name of names){
 vm.runInContext(read(name),context,{filename:name});
 if(name==='simulation/staff/staff.js')break;
}
assert(vm.runInContext('typeof ParkModel !== "undefined" && !!ParkModel.defaults() && typeof ParkCoasterConstruction.create === "function" && typeof ParkRides.create === "function"',context),'classic browser model must initialize without CommonJS');
assert(vm.runInContext(`(() => {
 const park = ParkModel.defaults();
 const visitors = ParkVisitors.create({park,securityOptions:{}});
 const crew = ParkStaff.create(park, Math.random,{
  jobProviders:[visitors.securityResponse],
  securityCoverage:visitors.securityIncidents.coverage
 });
 visitors.updateNetwork(park.builds);
 crew.sync(park.builds,visitors.network);
 visitors.tick(.1);
 crew.tick(.1);
 return visitors.securityIncidents.statistics().active === 0;
})()`,context),'SEC-01 must initialize in classic script order without CommonJS');
const shared=read('ui/inspectors/shared-sections.js');
assert(shared.includes('cost=M.repairCost(b)')&&shared.includes("cost.toLocaleString('en-US')"),'repair price must be intact');
console.log('Theme park startup: all referenced scripts parse, cache versions match, core functions are not duplicated.');
