'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),V=require('../games/gpt-theme-park/visitors.js');
const scene=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/scene.js'),'utf8');
const ParkGeometry=require('../games/gpt-theme-park/assets/models/geometry.js');
const geometry='let verts=[];const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface}=ParkGeometry.create(()=>verts);';
const template=scene.slice(scene.indexOf(' const guestTemplates='),scene.indexOf(' let crowdData='));
const api=vm.runInNewContext('(()=>{'+geometry+'\n'+template+';return {guestTemplate,cache:guestTemplates}})()', {ParkGeometry});
const styles=new Set(),outfits=new Set();let maxTriangles=0;const guests=[];
for(const [age,ageGroup,scale] of [[8,'Child',.72],[16,'Teen',.88],[35,'Adult',1],[72,'Older adult',1]])for(const gender of ['male','female'])for(let i=1;i<=80;i++){
 const g={id:i,age,ageGroup,scale,gender,shirt:'#3a9cc2',skin:'#e0a77d',hair:'#4d392f',mobility:'walking',stage:'wandering'};
 g.appearance=V.appearanceFor(g);assert.deepEqual(g.appearance,V.appearanceFor(g));
 styles.add(g.appearance.style);outfits.add(g.appearance.outfit);
 const standing=api.guestTemplate(g);assert(standing.every(Number.isFinite));assert(standing.length%30===0);
 assert.equal(api.guestTemplate(g),standing);
 g.stage='riding';const seated=api.guestTemplate(g);assert(seated.every(Number.isFinite));assert(seated!==standing);
 g.stage='resting';assert.equal(api.guestTemplate(g),seated);
 g.stage='wandering';assert.equal(api.guestTemplate(g),standing);
 maxTriangles=Math.max(maxTriangles,standing.length/30,seated.length/30);
 if(i===1)guests.push(g);
}
assert.equal(styles.size,V.hairStyles.length);assert.equal(outfits.size,Object.keys(V.outfits).length);
assert(guests[0].appearance.head>guests[4].appearance.head);
assert(guests[4].appearance.shoulder>guests[5].appearance.shoulder);
assert(maxTriangles<450,'visitor geometry remains bounded: '+maxTriangles);
for(const mobility of ['wheelchair','cane']){
 const g={...guests[5],id:mobility,mobility,stage:'riding'};
 assert(api.guestTemplate(g).every(Number.isFinite));
}
const staff={id:'staff:test',role:'Mechanic',scale:1,shirt:'#f5f2e9',skin:'#b9815d',hair:'#392d2a',mobility:'walking',stage:'staffIdle'};
assert(api.guestTemplate(staff).every(Number.isFinite));
const sim=V.create({random:()=>.4,cap:2});sim.updateNetwork([{id:'garden',x:19,z:39}]);
for(let i=0;i<100;i++)sim.tick(.1);
assert(sim.guests.length);for(const g of sim.guests){assert(g.appearance);assert(Object.isFrozen(g.appearance))}
const g=sim.guests[0],a=g.appearance;sim.tick(.1);assert.equal(g.appearance,a);
console.log('Visitor appearance: '+styles.size+' hairstyles, '+outfits.size+' outfits, '+maxTriangles+' maximum tested walking/seated triangles, stable profiles, seated cache and mobility fixtures passed.');
