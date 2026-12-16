'use strict';
const assert=require('node:assert/strict'),root='../games/gpt-theme-park/assets/models/';
const G=require(root+'geometry.js'),D=require(root+'model-detail.js'),F=require(root+'facilities.js'),S=require(root+'shops.js'),C=require(root+'rides/coaster.js');
// Original direct builder streams, baseline 5e4e87a12e7888d95d1850b59629b5a7f0442ac2.
// Source-authored restaurant positions; controlled empty trauma standby/track fixtures.
const tables=[-6.45,-2.25,2.25,6.45].map(x=>({x,z:3.25}));
const slots=tables.flatMap((t,table)=>[[0,-1.10],[1.10,0],[0,1.10],[-1.10,0]].map(([dx,dz])=>({x:t.x+dx,z:t.z+dz,y:.43,heading:Math.atan2(-dx,-dz),table})));
const M={items:{restaurant:{service:{tables,slots}},trauma_centre:{medicalFacility:{standby:[]}}}};
function capture(id,x,z,level,smooth,part){
 const v=[],g=G.create(()=>v,10);g.setModelProfile(D.profile(level,smooth));let delays;
 if(id==='coaster')delays=C.create(g,{}, {samples:[]},{}).coaster.build({x,z,part});
 else if(['restaurant','burger','lemonadeKiosk'].includes(id))delays=S.create(g,M).models[id].build({x,z,part,paving:false});
 else delays=F.create(g,M).models[id].build({x,z,part});
 return {v,delays:delays||[]};
}
function fingerprint(stream,h){const bytes=new DataView(new ArrayBuffer(8));for(let i=-1;i<stream.length;i++){bytes.setFloat64(0,i<0?stream.length:stream[i],true);for(let k=0;k<8;k++)h=Math.imul(h^bytes.getUint8(k),16777619)}return h>>>0}
const fixtures={universalToilet:[null,'station','track'],outhouse:[null],premium_restroom:[null],recruitment:[null,'site','station','track'],research_centre:[null,'site','station','track'],staff_lounge:[null,'station','track'],staff_recreation_addon:[null],staff_canteen:[null],staff_restroom:[null],staff_training_centre:[null],maintenance_depot:[null],recycling_centre:[null],security_office:[null],security_office_legacy:[null],trauma_centre:[null],restaurant:[null,'station','track'],burger:[null,'station','track'],lemonadeKiosk:[null,'station','track'],coaster:['site','station']};
// v0.5.523 premium art; v0.5.584 Garden Restaurant interior: only approved model fingerprints and totals updated.
const expected={"universalToilet":3432186965,"outhouse":3194283037,"premium_restroom":2186074357,"recruitment":3703013,"research_centre":3417056125,"staff_lounge":4262138901,"staff_recreation_addon":1703074561,"staff_canteen":2770908281,"staff_restroom":773669201,"staff_training_centre":4268107373,"maintenance_depot":565312341,"recycling_centre":3413429181,"security_office":628236965,"security_office_legacy":3968355833,"trauma_centre":1127261645,"restaurant":454557581,"burger":291174617,"lemonadeKiosk":1309012221,"coaster":3353894637};
let cases=0,values=0;
for(const [id,parts] of Object.entries(fixtures)){
 let h=2166136261;
 for(const level of [0,1,2])for(const smooth of [false,true])for(const [x,z] of [[0,0],[7,11],[-3.25,14.5],[23.123,-1.317]])for(const part of parts){
  const {v,delays}=capture(id,x,z,level,smooth,part);
  assert(v.length%30===0&&v.every(Number.isFinite),id+' vertices');
  assert(delays.every(Number.isFinite),id+' delay');
  h=fingerprint(v,h);h=fingerprint(delays,h);cases++;values+=v.length+delays.length;
 }
 assert.equal(h,expected[id],id+' architecture fingerprint');
}
assert.equal(cases,864);assert.equal(values,36472320);
console.log('VAL-01G architecture parity: '+cases+' captures passed.');

 // Rooftop fixture follow-up; the original full-building fingerprints remain authoritative.
const rooftop=require(root+'library/architecture/fixtures.js');
for(const [x,y,z] of [[0,0,0],[23.123,4.35,-1.317]]){
 const v=[],geo=G.create(()=>v,10);rooftop.solarPanel(geo,x,y,z);
 assert.equal(v.length,48*30,'bounded solar panel triangle count');
 assert(v.every(Number.isFinite),'finite solar panel mesh');
 for(let i=0;i<v.length;i+=10){
  assert(Math.abs(v[i]-x)<=.550001&&Math.abs(v[i+2]-z)<=.900001,'solar panel footprint');
  assert(v[i+1]>=y-.000001&&v[i+1]<=y+.503001,'solar panel height');
 }
 const before=[],after=[],ga=G.create(()=>before,10),gb=G.create(()=>after,10);
 const steel=ga.surface('#819197','paintedMetal'),dark=ga.surface('#37454a','paintedMetal');
 ga.box(x,3.37,z,.92,.38,.76,steel);
 for(let i=0;i<3;i++)ga.box(x-.27+i*.27,3.75,z,.09,.05,.55,dark);
 rooftop.roofVentUnit(gb,x,z,{body:[3.37,.92,.38,.76,steel],slat:[3.75,.09,.05,.55,dark],slatXs:[0,1,2].map(i=>x-.27+i*.27)});
 assert.deepEqual(after,before,'roof vent exact parity');
 before.length=after.length=0;
 ga.box(x,4.47,z,2.4,.62,1.75,steel);ga.box(x,5.09,z,2.48,.12,1.83,dark);
 for(let i=0;i<5;i++)ga.box(x,4.55+i*.10,z+.89,2.05,.036,.045,dark);
 rooftop.ventUnit(gb,x,z,z+.89,{body:[4.47,2.4,.62,1.75,steel],cap:[5.09,2.48,.12,1.83,dark],slat:[4.55,.10,2.05,.036,.045,dark],count:5});
 assert.deepEqual(after,before,'capped ventilation exact parity');
}
console.log('Rooftop fixture and solar mesh checks passed.');
