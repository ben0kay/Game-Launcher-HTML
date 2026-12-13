'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../games/gpt-theme-park'),M=require(path.join(dir,'model.js'));
const U=require(path.join(dir,'tools/audit-ride-boxes.cjs'));
const box=U.declaredBox({w:12,h:12,height:9});
assert.deepEqual(U.exceed(box,{min:[-12,0,-12],max:[12,9,12]}),[]);
assert.equal(U.exceed(box,{min:[-12,-.1,-12],max:[12,9.5,13]}).length,3);
assert(Math.abs(U.range(1,1,0,Math.PI/2)[1]-Math.SQRT2)<1e-10);
const rows=U.audit({steps:32});
assert.deepEqual(rows.map(r=>r.id).sort(),Object.values(M.items).filter(x=>x.ride).map(x=>x.id).sort());
for(const r of rows){
 assert(r.static?.max.every(Number.isFinite),r.id+' static mesh');
 assert(!['unsupported-motion','unverified-stationary'].includes(r.status),r.id+' lacks an audit profile');
 if(r.mode==='custom-track'){assert(r.routeProfile.routeRadius>0);assert(!r.continuousEnvelope)}
 else {assert(r.poses>0&&r.continuousEnvelope.max.every(Number.isFinite),r.id+' operating envelope')}
 // A3 reports pre-existing escapes; A4 resolves them. Strict CLI makes
 // any unresolved fixed envelope a failing authoring gate when requested.
}
for(const f of ['index.html','park-sw.js'])assert(!fs.readFileSync(path.join(dir,f),'utf8').includes('audit-ride-boxes.cjs'));
console.log('Ride box audit: registered ride coverage, analytical extrema, static/motion evidence and browser isolation.');
