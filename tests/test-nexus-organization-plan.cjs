'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const P=require('../core/organization-plan.cjs'),{apps}=require('../core/application-registry.cjs');
const plan=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/organization-targets.json'),'utf8'));
assert.deepEqual(P.validate(plan),[]);
assert.equal(plan.files.length,plan.counts.tracked);
assert.equal(plan.routes.length,plan.counts.routes);
assert.equal(plan.counts.retain+plan.counts.proposed,plan.counts.tracked);
assert.deepEqual(plan.routes.map(r=>r.id),apps.map(a=>a.id));
for(const p of Object.keys(P.stable)){const r=plan.files.find(r=>r.source===p);assert(r&&r.target===p)}
assert(plan.files.filter(r=>r.owner==='standalone-games').every(r=>r.source===r.target));
assert(plan.routes.find(r=>r.id==='groceries').canonical==='recipes.html#groceries');
assert(plan.routes.find(r=>r.id==='terrain').canonical==='games/creation-studio/terrain/index.html');
const row=plan.files.find(r=>r.source==='utility-toolbox.html');
for(const target of ['../escape.html','/absolute.html','C:/bad.html','utility-toolbox/CON.html','utility-toolbox/a/../b.html','utility-toolbox/x.'])assert(!P.safe(target));
function modified(patch){return {...plan,files:plan.files.map(r=>r.source===row.source?{...r,...patch}:r)}}
assert(P.validate(modified({target:'stock-market/index.html'})).some(e=>e.includes('Target collision')));
assert(P.validate(modified({target:'UTILITY-TOOLBOX/INDEX.HTML'})).length>0);
assert(P.validate(modified({target:'utility-toolbox/roadmap.html/x'})).some(e=>e.includes('File/directory')));
assert(P.validate({...plan,movesAuthorized:true}).length);
assert(P.validate(modified({compatibility:'keep'})).some(e=>e.includes('Legacy route')));
assert(P.validate({...plan,routes:plan.routes.map(r=>r.id==='groceries'?{...r,canonical:'recipes.html'}:r)}).length);
for(const r of plan.files)assert.deepEqual(P.planEntry({path:r.source,sha:r.sha,mode:r.mode,size:r.size}),r);
console.log('ORG-02 pinned ownership, protected paths, stable routes, generators and migration-plan validation passed');
