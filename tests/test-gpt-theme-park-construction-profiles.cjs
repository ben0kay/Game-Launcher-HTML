'use strict';
const assert=require('node:assert/strict');
const Registry=require('../games/gpt-theme-park/assets/registry.js');
const definitions=require('../games/gpt-theme-park/assets/definitions.js');
const {items}=Registry.create(definitions);
const check=(actual,expected)=>assert.deepEqual(actual,expected);
const fields=c=>[c.profile,c.shell,c.finish,c.lift];
const kiosk=definitions.find(a=>a.id==='lemonade');
const {construction:omitted,...newKiosk}=kiosk;
const resolved=Registry.create([{...newKiosk,id:'future_kiosk'}]).items.future_kiosk;
check(fields(resolved.construction),['assembly',4,4,2.4]);
const custom=c=>Registry.create([{...newKiosk,construction:c}]).items.lemonade.construction;
check(fields(custom({profile:'track',trackPreset:'skyloop'})),['track',6,10,5.4]);
check(fields(custom({profile:'assembly',shell:8,finish:6,lift:0})),['assembly',8,6,0]);
check(fields(custom({style:'office',shell:6,finish:6})),['assembly',6,6,3.45]);
check(fields(custom({style:'shop',shell:4,finish:4})),['assembly',4,4,2.55]);
for(const c of [null,false,[],{profile:'grow'},{profile:'track'},{profile:null},{style:'bad'},{shell:0},{finish:-1},{shell:Infinity},{lift:-1},{lift:NaN},{shell:'4'}])
 assert.throws(()=>custom(c),/Invalid construction/);
for(const a of definitions){
 const c=a.construction,r=items[a.id].construction;
 if(!c){assert.equal(r,undefined,a.id);continue;}
 check([r.shell,r.finish,r.lift],[c.shell,c.finish,c.lift??({office:3.45,shop:2.55,assembly:5.4}[c.style]??5.4)]);
 assert.equal(r.profile,a.id==='coaster'?'track':'assembly');
}
assert.equal(items.tree.placementEffect,'grow');
assert.equal(items.bench.placementEffect,undefined);
assert.equal(items.recruitment_legacy.construction,undefined);
assert.throws(()=>Registry.create([{...definitions.find(a=>a.id==='tree'),construction:{profile:'assembly'}}]),/Invalid construction/);
assert.equal(newKiosk.construction,undefined);
console.log('Construction profile defaults, overrides, validation and legacy timing parity passed.');
