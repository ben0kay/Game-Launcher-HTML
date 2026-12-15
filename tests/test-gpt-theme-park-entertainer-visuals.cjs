'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../games/gpt-theme-park'),read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const scripts=[...read('index.html').matchAll(/<script src="(assets\/models\/(?:geometry\.js|model-detail\.js|detail-primitives\.js|characters\/[^"?]+\.js))\?v=\d+"/g)].map(([,n])=>read(n));
const {T,G,C}=vm.runInNewContext(scripts.join('\n')+'\n'+read('assets/staff/catalogue.js')+'\n({T:ParkCharacterTemplates,G:ParkGeometry,C:ParkStaffCatalogue})');
const cat=C.create(),role=cat.staffRoles.entertainer,api=T.create(G),seen=new Set();
for(const [id,candidate] of cat.staffApplicants('entertainer')){
 const costume=role.costumeFor(id);seen.add(costume.uniform.costume);
 const g={...costume,id:'staff:'+id,role:'Entertainer',scale:1,stage:'staffWalking',mobility:'walking',skin:candidate.skin,hair:candidate.portrait.hair,shirt:costume.uniform.shirt};
 assert.equal(role.costumeFor(id).uniform.costume,g.uniform.costume);
 const neutral=api.guestTemplate(g);
 for(const detail of ['high','medium','low'])for(let frame=0;frame<=6;frame++){
  const t=api.guestTemplate(g,detail,null,frame);
  assert(t.length%30===0&&t.every(Number.isFinite));assert.equal(t,api.guestTemplate(g,detail,null,frame));
  if(detail==='low')assert.equal(t,api.guestTemplate(g,detail));
  if(frame>0&&detail==='high')assert.notEqual(t,neutral);
  for(let j=0;j<t.length;j+=10)assert(Math.hypot(t[j],t[j+1]+.155,t[j+2])<=2.5,'existing culling envelope');
 }
 const time=14-g.gestureOffset+.6,service={coverage:()=>({active:true})};
 assert(T.gestureFrame(g,time,true,'high',service,{})>0);
 assert.equal(T.gestureFrame(g,time,false,'high',service,{}),0);
 assert.equal(T.gestureFrame(g,time,true,'low',service,{}),0);
 assert.equal(T.gestureFrame(g,time,true,'high',{coverage:()=>({active:false})},{}),0);
 assert.equal(T.gestureFrame({...g,stage:'staffResting'},time,true,'high',service,{}),0);
}
assert.equal(seen.size,4);api.prune(new Set());assert.equal(api.cache.size,0);
const sw=read('park-sw.js'),html=read('index.html');for(const name of ["assets/staff/catalogue.js","simulation/staff/staff.js","assets/models/characters/staff.js","assets/models/characters/body.js","assets/models/characters/templates.js","rendering/crowd.js","rendering/scene.js"]){
 const url=[...html.matchAll(/<script src="([^"]+)"/g)].find(m=>m[1].startsWith(name+'?v='))[1];assert(sw.includes("'"+url+"'"));
}
console.log('OPS-10D.2 costume identity, geometry bounds, cached gesture poses, inactive/reduced motion and precache passed.');
