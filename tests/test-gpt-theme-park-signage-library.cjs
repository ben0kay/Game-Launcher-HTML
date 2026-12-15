'use strict';
const assert=require('node:assert/strict'),root='../games/gpt-theme-park/assets/models/';
const lib={G:require(root+'geometry.js'),D:require(root+'model-detail.js'),F:require(root+'facilities.js'),Q:require(root+'shops.js'),C:require(root+'rides/coaster.js'),S:require(root+'rides/splash.js'),L:require(root+'library/signage.js')};
// Direct ordered Float64 streams captured before VAL-01D on efbda0f7f173355e4b46452b88bfd41ebf302d3d.
// Station-only Skyloop fixture does not evaluate unrelated track geometry.
// The POV price fixture uses a controlled guestPrice provider and real attachment callbacks.
const capture=(lib,id,x,z,level,smooth,part)=>{let v=[];const g=lib.G.create(()=>v,10);g.setModelProfile(lib.D.profile(level,smooth));let delays;const M={items:{lemonade:{service:{price:3.25}}},guestPrice:b=>b.price};if(id==="coaster")delays=lib.C.create(g,M,{samples:[],placement:{delay:()=>0}},{}).coaster.build({x,z,part});else if(id==="splash")lib.S.create(g,{}).splash.build({x,z,part});else if(id.startsWith("pov:")){const detail=lib.Q.create(g,M).models.lemonadeKiosk.immersive;const kind=id.slice(4);if(kind==="equipment")detail.static.build();else if(kind==="fitout")detail.attachments[3].build();else {const a=detail.attachments[2];const price=Number(kind);const key=a.variant({id:"lemonade",price});if(key!=="$"+price.toFixed(2))throw Error("price key changed");a.build(key)}}else delays=lib.F.create(g,M).models[id].build({x,z,part});return {verts:v,delays:delays||[]}};
const fingerprint=function fingerprint(stream,hash){const bytes=new DataView(new ArrayBuffer(8));for(let i=-1;i<stream.length;i++){bytes.setFloat64(0,i<0?stream.length:stream[i],true);for(let k=0;k<8;k++)hash=Math.imul(hash^bytes.getUint8(k),16777619)}return hash>>>0};
const fixtures={
  "universalToilet": [
    null,
    "station",
    "track"
  ],
  "outhouse": [
    null
  ],
  "premium_restroom": [
    null
  ],
  "staff_restroom": [
    null
  ],
  "staff_canteen": [
    null
  ],
  "staff_training_centre": [
    null
  ],
  "staff_lounge": [
    null,
    "station",
    "track"
  ],
  "staff_recreation_addon": [
    null
  ],
  "maintenance_depot": [
    null
  ],
  "recycling_centre": [
    null
  ],
  "recruitment": [
    null,
    "station",
    "track"
  ],
  "security_office": [
    null
  ],
  "coaster": [
    "station"
  ],
  "splash": [
    null,
    "station",
    "track"
  ],
  "pov:equipment": [
    null
  ],
  "pov:fitout": [
    null
  ],
  "pov:0": [
    null
  ],
  "pov:3.25": [
    null
  ],
  "pov:19.99": [
    null
  ],
  "pov:123.45": [
    null
  ]
};
// v0.5.520 approved pictogram change: only outhouse/premium hashes updated.
const expected={
  "universalToilet": 2681777837,
  "outhouse": 3780196045,
  "premium_restroom": 1081969713,
  "staff_restroom": 4211194069,
  "staff_canteen": 1140765185,
  "staff_training_centre": 1470213113,
  "staff_lounge": 2964202221,
  "staff_recreation_addon": 2096399245,
  "maintenance_depot": 1474754873,
  "recycling_centre": 3046849837,
  "recruitment": 1188805885,
  "security_office": 2669814097,
  "coaster": 2993437585,
  "splash": 482585445,
  "pov:equipment": 4144101717,
  "pov:fitout": 898230749,
  "pov:0": 4013124037,
  "pov:3.25": 1505938741,
  "pov:19.99": 355140085,
  "pov:123.45": 476274309
};
let cases=0;
for(const [id,parts] of Object.entries(fixtures)){
 let hash=2166136261;
 for(const level of [0,1,2])for(const smooth of [false,true])for(const [x,z] of [[7,11],[-3.25,14.5]])for(const part of parts){
  const {verts,delays}=capture(lib,id,x,z,level,smooth,part);
  assert(verts.length>0&&verts.length%30===0&&verts.every(Number.isFinite),id);
  assert(delays.every(Number.isFinite),id+' delays');
  hash=fingerprint(verts,hash);hash=fingerprint(delays,hash);cases++;
 }
 assert.equal(hash,expected[id],id+' exact signage geometry');
}
console.log('VAL-01D signage parity: '+cases+' cases passed.');
