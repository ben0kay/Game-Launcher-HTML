'use strict';
const assert=require('node:assert/strict');
const Registry=require('../games/gpt-theme-park/assets/registry.js');
const M=require('../games/gpt-theme-park/model.js');
const profile=Registry.tierProfile;
assert.equal(profile({}).tier,null);
assert.equal(M.assetTier('missing_asset'),Registry.tierProfiles.unranked);
const base={id:'tier_fixture',name:'Tier fixture',w:1,h:1,height:1,cost:1};
for(const cat of ['rides','shops','staff','scenery','attractions']){
 for(let tier=1;tier<=5;tier++){
  const result=Registry.create([{...base,cat,tier}]).items.tier_fixture;
  assert.equal(result.tier,tier);
  assert.equal(profile(result),Registry.tierProfiles[tier]);
  assert(Object.isFrozen(profile(result)));
 }
 const result=Registry.create([{...base,cat}]).items.tier_fixture;
 assert.equal(result.tier,undefined);
 assert.equal(profile(result),Registry.tierProfiles.unranked);
}
for(const tier of [null,0,-1,6,1.5,'4',true,NaN,Infinity])
 assert.throws(()=>Registry.create([{...base,cat:'rides',tier}]),/Invalid asset tier/);
assert(Object.isFrozen(Registry.tierProfiles));
for(const p of Object.values(Registry.tierProfiles)){
 for(const key of ['attractionMultiplier','queuePatienceMultiplier','happinessMultiplier'])
  assert(Number.isFinite(p[key])&&p[key]>0);
}
assert.deepEqual(Registry.tierProfiles.unranked,{tier:null,label:'Unranked',attractionMultiplier:1,queuePatienceMultiplier:1,happinessMultiplier:1});
for(const [id,asset] of Object.entries(M.items))assert.equal(M.assetTier(id),profile(asset));
console.log('Optional building tier metadata, shared profiles, validation and model lookup passed.');

// Owner-selected initial assignments and legacy layout parity.
for(const [id,tier] of Object.entries({"carousel":1,"ferris_wheel":1,"ferris_wheel_legacy":1,"abyss_drop":2,"splash":2,"coaster":3,"custom_coaster_station":4,"mini_roundabout":1,"kraken":2,"kraken_legacy":2})){
 assert.equal(M.items[id].tier,tier,id);
 assert.equal(M.assetTier(id).tier,tier,id);
}
for(const id of ['open_air_stage','burger','lemonade','restaurant'])assert.equal(M.assetTier(id).tier,null,id);
const Rides=require('../games/gpt-theme-park/simulation/rides/rides.js');
const Patience=require('../games/gpt-theme-park/simulation/visitors/queue-patience.js');
const rides=Rides.create(),guest={personality:{thrill:.7},patience:28};
const def={appeal:['thrill']};
const close=(a,b)=>assert(Math.abs(a-b)<1e-9,`${a} != ${b}`);
const weights=[1,1.2,1.44,1.728,2.0736],waits=[1,1.5,2,2.5,3];
for(let tier=1;tier<=5;tier++){
 const p=Registry.tierProfiles[tier],r={id:'fixture',def,tierProfile:p};
 close(p.attractionMultiplier,weights[tier-1]);
 close(p.happinessMultiplier,weights[tier-1]);
 close(p.queuePatienceMultiplier,waits[tier-1]);
 close(rides.recreationWeight(guest,r,{appealPower:3,repeatRide:.35}),.7**3*weights[tier-1]);
 assert.equal(rides.recreationWeight({personality:{thrill:0}},r),0);
 Patience.enter(guest,def,Patience.balance,1.2,p.queuePatienceMultiplier);
 close(guest.rideQueueTolerance,Patience.tolerance(guest,def)*1.2*waits[tier-1]);
 Patience.clear(guest);
}


// Player-facing prestige is separate from the numeric tier API.
assert.equal(M.assetPrestige('carousel'),'Prestige I');
assert.equal(M.assetPrestige('kraken',true),'Prestige II — Established');
assert.equal(M.assetPrestige('coaster'),'Prestige III');
assert.equal(M.assetPrestige('custom_coaster_station',true),'Prestige IV — Signature');
assert.equal(M.assetPrestige('restaurant'),'');
assert.equal(M.assetPrestige('missing_asset'),'');
