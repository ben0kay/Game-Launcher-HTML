'use strict';
const Effects=require('../games/gpt-theme-park/simulation/progression/upgrade-effects.js');
const Registry=require('../games/gpt-theme-park/simulation/progression/upgrade-registry.js');
let count=0;
function ok(v,msg){if(!v)throw Error(msg);count++;}
function near(a,b,msg){ok(Math.abs(a-b)<1e-10,msg+': '+a+' != '+b);}
function rejects(fn,regex){let err;try{fn();}catch(e){err=e;}ok(err&&regex.test(err.message),'Expected '+regex+' got '+err);}
const items={ride:{ride:{},capabilities:{maintenance:'condition'}},wheel:{ride:{wheel:{}},capabilities:{maintenance:'condition'}},shop:{service:{seconds:10},capabilities:{maintenance:'condition'}},path:{}};
const progression={research:{test:{acquisitionFee:0}},milestone:{}};
const entry=(asset,effects,extra={})=>({name:'Fixture',description:'Test',blueprint:'test',compatibility:{assets:[asset]},installation:{cost:0,duration:1},effects,...extra});
const definitions={a:entry('ride',{stats:{conditionDecayMultiplier:.8,boardingSpeedMultiplier:1.2}}),
 b:entry('ride',{stats:{conditionDecayMultiplier:.75,breakdownRiskMultiplier:.5},capabilities:['ride.dispatch_when_queue_empty']},{requiresInstalled:['a']}),
 c:entry('ride',{stats:{boardingSpeedMultiplier:4},capabilities:['ride.dispatch_when_queue_empty']}),
 d:entry('ride',{stats:{conditionDecayMultiplier:.1}}),e:entry('ride',{stats:{conditionDecayMultiplier:.1}}),
 choice1:entry('ride',{stats:{boardingSpeedMultiplier:2}},{exclusiveGroup:'choice'}),
 choice2:entry('ride',{stats:{boardingSpeedMultiplier:3}},{exclusiveGroup:'choice'}),
 dependent:entry('ride',{stats:{boardingSpeedMultiplier:2}},{requiresInstalled:['choice1']}),
 service:entry('shop',{stats:{serviceSpeedMultiplier:2}})};
const make=d=>Registry.create(items,progression,d),reg=make(definitions),fx=Effects.create(reg);
const one={id:'ride',installedUpgrades:['a','b']},two={id:'ride'};
near(fx.factor(one,'conditionDecayMultiplier'),.6,'Multiplicative wear');
near(fx.factor(one,'boardingSpeedMultiplier'),1.2,'Loading speed');
near(fx.factor(one,'breakdownRiskMultiplier'),.5,'Hazard');
ok(fx.hasCapability(one,'ride.dispatch_when_queue_empty'),'Capability granted');
near(fx.factor(two,'conditionDecayMultiplier'),1,'Independent buildings');
near(fx.factor({id:'ride',upgradeWork:{id:'a'}},'conditionDecayMultiplier'),1,'Active work not installed');
near(fx.factor({id:'ride',installedUpgrades:['b','a','a','unknown']},'conditionDecayMultiplier'),.6,'Dedup and stable stacking');
ok(JSON.stringify(fx.resolve(one))===JSON.stringify(fx.resolve({id:'ride',installedUpgrades:['b','a']})),'Deterministic order');
near(fx.factor({id:'ride',installedUpgrades:['b']},'conditionDecayMultiplier'),1,'Missing prerequisite');
near(fx.factor({id:'shop',installedUpgrades:['a']},'conditionDecayMultiplier'),1,'Incompatible ignored');
near(fx.factor({id:'ride',installedUpgrades:['a','c']},'boardingSpeedMultiplier'),4,'Clamp upper');
near(fx.factor({id:'ride',installedUpgrades:['d','e']},'conditionDecayMultiplier'),.1,'Clamp lower');
near(fx.factor({id:'ride',installedUpgrades:['choice2','dependent','choice1']},'boardingSpeedMultiplier'),1,'Conflicts and dependants suppressed');
ok(fx.resolve({id:'ride',installedUpgrades:['a','b','c']}).capabilities.length===1,'Unique grants');
near(fx.factor({id:'shop',installedUpgrades:['service']},'serviceSpeedMultiplier'),2,'Service');
ok(fx.resolve(one)===fx.resolve(one),'Cache reused');
const previous=fx.resolve(one);one.installedUpgrades.push('c');
ok(fx.resolve(one)!==previous,'In-place list invalidates cache');
one.installedUpgrades.reverse();near(fx.factor(one,'boardingSpeedMultiplier'),4,'Reordered cache correct');
one.id='shop';near(fx.factor(one,'boardingSpeedMultiplier'),1,'Asset changed invalidates');
one.id='ride';one.installedUpgrades=[];near(fx.factor(one,'boardingSpeedMultiplier'),1,'Removal restores baseline');
const proposed=fx.preview(two,'a');near(proposed.stats.conditionDecayMultiplier,.8,'Preview');
ok(!two.installedUpgrades,'Preview did not mutate');
ok(Object.isFrozen(proposed.stats)&&Object.isFrozen(proposed.capabilities)&&Object.isFrozen(proposed.installed),'Immutable output');
rejects(()=>make({x:entry('ride',{stats:{unknown:1}})}),/Unknown stat effect/);
rejects(()=>make({x:entry('ride',{stats:{boardingSpeedMultiplier:0}})}),/out of range/);
rejects(()=>make({x:entry('path',{stats:{conditionDecayMultiplier:.8}})}),/incompatible/);
rejects(()=>make({x:entry('shop',{stats:{breakdownRiskMultiplier:.8}})}),/incompatible/);
rejects(()=>make({x:entry('ride',{capabilities:['track.waterfall']})}),/Unknown capability/);
rejects(()=>make({x:entry('wheel',{capabilities:['ride.dispatch_when_queue_empty']})}),/incompatible/);
rejects(()=>fx.factor(two,'typo'),/Unknown stat/);
rejects(()=>fx.hasCapability(two,'typo'),/Unknown capability/);
ok(Effects.create(make({})).resolve(one).stats.conditionDecayMultiplier===1,'Empty live registry baseline');
console.log('RES-07B: '+count+' assertions passed.');
