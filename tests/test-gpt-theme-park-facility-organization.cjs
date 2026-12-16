'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root='../games/gpt-theme-park/';
const G=require(root+'assets/models/geometry.js'),D=require(root+'assets/models/model-detail.js');
const F=require(root+'assets/definitions/facilities.js'),M=require(root+'model.js');
const Models=require(root+'assets/models/facilities.js'),Decor=require(root+'assets/models/decor.js'),Tools=require(root+'assets/models/scenery-tools.js');
const items=Object.fromEntries(Object.values(F).flat().map(a=>[a.id,a])),fixture={items,constructing:b=>!!b.constructing};
const folders={"staff_lounge":"staff/staff-lounge","staff_recreation_addon":"staff/staff-lounge","staff_lounge_legacy":"staff/staff-lounge","recruitment":"staff/recruitment-centre","recruitment_legacy":"staff/recruitment-centre","research_centre":"staff/research-centre","staff_canteen":"staff/staff-canteen","staff_restroom":"staff/staff-restroom","staff_training_centre":"staff/training-centre","maintenance_depot":"staff/maintenance-depot","trauma_centre":"medical/trauma-centre","security_office":"security/security-office","security_office_legacy":"security/security-office","security_camera":"security/cctv-camera","restroom":"hygiene/universal-toilet","outhouse":"hygiene/outhouse","premium_restroom":"hygiene/premium-restroom","recycling_centre":"waste/recycling-centre","bin":"waste/park-bin"};
const expected={"maintenance_depot":2565346493,"staff_training_centre":434191981,"staff_canteen":3724966749,"staff_restroom":1144295253,"staff_lounge":3650176441,"staff_recreation_addon":3825103917,"staff_lounge_legacy":1480679799,"recruitment":3555212323,"research_centre":2331337853,"recruitment_legacy":608146205,"security_camera":3671792717,"trauma_centre":4239526005,"security_office":1629292509,"security_office_legacy":2094829949,"recycling_centre":963507125,"universalToilet":1087180409,"outhouse":3198017269,"premium_restroom":3799223957,"bin":1927341573};
assert.equal(Object.keys(items).length,19);
assert.equal(new Set(Object.values(folders)).size,15);
for(const [id,slug] of Object.entries(folders)){
 const record=require(root+'assets/buildings/facilities/'+slug+'/definition.js');
 assert.strictEqual(items[id],Array.isArray(record)?record.find(a=>a.id===id):record);
}
for(const id of ['staff_lounge_legacy','recruitment_legacy','security_office_legacy','staff_recreation_addon'])assert(!M.catalogue.facilities.ids.includes(id));
function hash(str){let h=2166136261;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619);return h>>>0}
for(const [id,expectedHash] of Object.entries(expected)){
 const checks=[];
 for(const level of [0,1,2])for(const smooth of [false,true])for(const [x,z] of [[7,11],[-3.25,14.5]])for(const part of [null,'site','station','track']){
  const verts=[],geo=G.create(()=>verts,10);geo.setModelProfile(D.profile(level,smooth));
  const ret=(id==='bin'?Decor.create(geo,Tools).variants.bin(id,x,z):Models.create(geo,fixture).models[id].build({x,z,part,paving:false,preview:true}))??null;
  assert(verts.every(Number.isFinite),id+' finite geometry');
  checks.push(hash(JSON.stringify({verts:verts.map(n=>Math.round(n*1e6)),ret:Array.isArray(ret)?ret.map(n=>Math.round(n*1e6)):ret})));
 }
 assert.equal(hash(JSON.stringify(checks)),expectedHash,id+' pre-move geometry and construction delays');
}
const {createMeshProbe}=require(root+'tools/audit-asset-heights.cjs'),probe=createMeshProbe(M);
for(const id of Object.keys(items)){
 const verts=probe({b:{id,x:10,z:10,rot:0},level:1,smooth:true,base:false,paving:false,thumbnail:true});
 assert(verts.length>0&&verts.every(Number.isFinite),id+' CPU audit preview');
}
const gameDir=path.resolve(__dirname,root),html=fs.readFileSync(path.join(gameDir,'index.html'),'utf8'),sw=fs.readFileSync(path.join(gameDir,'park-sw.js'),'utf8');
const urls=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const slug of new Set(Object.values(folders)))for(const suffix of ['definition','model']){
 const url=urls.find(u=>u.startsWith('assets/buildings/facilities/'+slug+'/'+suffix+'.js?'));assert(url&&sw.includes("'"+url+"'"));
}
console.log('ORG-ASSET-03A/B: nineteen definition records, fifteen local models, pre-move geometry and construction fingerprints, CPU audit and cache.');
