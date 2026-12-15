'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../games/gpt-theme-park'),read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const scripts=[...read('index.html').matchAll(/<script src="(assets\/models\/(?:geometry\.js|model-detail\.js|detail-primitives\.js|characters\/[^"?]+\.js))\?v=\d+"/g)].map(([,name])=>read(name));
const api=vm.runInNewContext(scripts.join('\n')+'\nParkCharacterTemplates.create(ParkGeometry)');
function fixtures(){
 const rows=[];let id=0;
 const base={shirt:'#3a9cc2',skin:'#e0a77d',hair:'#4d392f',mobility:'walking',stage:'wandering'};
 for(const [scale,head,shoulder,waist,torso] of [[.72,1.10,.91,.94,.95],[.88,1.02,.96,.79,1],[1,1,1.12,.94,1],[1,1,.95,.79,1.02]])
 for(const style of ["crop","side_part","messy","bob","ponytail","bun","shoulder","pigtails"])for(const [top,bottom] of [["tee","shorts"],["tee","trousers"],["polo","trousers"],["hoodie","trousers"],["blouse","skirt"],["dress","skirt"],["cardigan","trousers"],["cardigan","skirt"],["blouse","shorts"],["jacket","trousers"]])
 for(const mobility of ['walking','wheelchair','cane']){
  rows.push({...base,id:++id,scale,mobility,appearance:{style,top,bottom,head,shoulder,waist,torso,hairColor:'#777b81',topColor:'#3a9cc2',bottomColor:'#405474',shoes:'#343e46',accent:'#eee3ce'}});
 }
 for(const uniform of [undefined,{hatStyle:'helmet',hat:'#e4c65d',pouch:'#405474',trousers:'#405474'},{hatStyle:'cap',hat:'#366c64',bib:'#366c64',tool:'mop',trousers:'#405474'}])
 for(const mobility of ['walking','wheelchair','cane'])rows.push({...base,id:++id,scale:1,role:'Staff',uniform,mobility});
 return rows;
}
let hash=2166136261,total=0;function add(n){hash=Math.imul(hash^Math.round(n*1e6),16777619)}
const rows=fixtures();
for(const g of rows){
 let standing,seated;
 for(const stage of ['wandering','riding','resting','wandering']){
  g.stage=stage;const mesh=api.guestTemplate(g);
  assert(mesh.every(Number.isFinite));assert.equal(mesh.length%30,0);
  if(stage==='wandering'){if(standing)assert.equal(mesh,standing);standing=mesh}
  if(stage==='riding')seated=mesh;
  if(stage==='resting')assert.equal(mesh,seated);
  if(stage==='wandering'||stage==='riding'){total+=mesh.length/10;add(mesh.length);for(const v of mesh)add(v)}
 }
 api.clear();
}
// RED-01 intentional character-only reduction; previous baseline: 3102570 vertices, hash 785974285.
assert.equal(total,2533320);assert.equal(hash>>>0,2175135283);
const g=rows[0],h=rows[1];g.stage=h.stage='wandering';
const standing=api.guestTemplate(g);api.guestTemplate(h);
api.prune(new Set([g.id]));assert.equal(api.cache.size,1);assert.equal(api.guestTemplate(g),standing);
assert.notEqual(api.guestTemplate({...g}),standing,'reused id replaces previous guest');
api.clear();assert.equal(api.cache.size,0);
console.log('Character reduced mesh fingerprint and cache lifecycle: '+rows.length+' appearance/mobility fixtures passed.');

// All profiles remain strictly ordered across the authored appearance and pose fixtures.
let sums={high:0,medium:0,low:0},walking={high:0,medium:0,low:0};
for(const g of rows){for(const stage of ['wandering','riding']){g.stage=stage;let last=Infinity;for(const detail of ['high','medium','low']){const mesh=api.guestTemplate(g,detail);assert(mesh.length<last);assert(mesh.length%30===0&&mesh.every(Number.isFinite));last=mesh.length;if(!g.role){sums[detail]+=mesh.length/30;if(g.mobility==='walking'&&stage==='wandering')walking[detail]+=mesh.length/30;}}}api.clear()}
assert.deepEqual(sums,{high:561536,medium:403520,low:284352});
assert.deepEqual(walking,{high:72384,medium:55648,low:41760});
// Character pole omission removes only degenerate faces; the default world primitive is unchanged.
const G=vm.runInNewContext(scripts.join('\n')+'\nParkGeometry');
let v=[];const geo=G.create(()=>v);geo.sphere(0,0,0,1,1,1,'#ffffff',8,5);const full=v.slice();v=[];geo.sphere(0,0,0,1,1,1,'#ffffff',8,5,false);assert.deepEqual(v,full);v=[];geo.sphere(0,0,0,1,1,1,'#ffffff',8,5,true);assert.equal(v.length/30,64);const expected=[];for(let j=0;j<5;j++)for(let i=0;i<8;i++){const offset=(j*8+i)*60;if(j<4)expected.push(...full.slice(offset,offset+30));if(j>0)expected.push(...full.slice(offset+30,offset+60));}assert.deepEqual(v,expected);
console.log('All reduced LOD profiles and exact nondegenerate sphere faces verified.');

// Medical poses use the same bounded template cache and preserve ordinary art.
const medic={id:'medic-test',role:'Medic',scale:1,stage:'staffWalking',mobility:'walking',shirt:'#b5354a',skin:'#e0a77d',hair:'#4d392f',uniform:{tool:'medicalKit',trousers:'#405474'}};
const normalMedic=api.guestTemplate(medic);
for(const pose of ['front','rear','escort']){
 medic.medicalCarry=pose;
 const mesh=api.guestTemplate(medic);
 assert.notEqual(mesh,normalMedic);assert(mesh.every(Number.isFinite));assert.equal(mesh.length%30,0);
 assert.equal(api.guestTemplate(medic),mesh);
}
delete medic.medicalCarry;assert.equal(api.guestTemplate(medic),normalMedic);
const patient={...rows[0],id:'patient-test',stage:'medicalPatient',mobility:'wheelchair'};
const chair=api.guestTemplate(patient);
patient.medicalBasis={right:[-1,0,0],up:[0,0,1],forward:[0,1,0]};
const lying=api.guestTemplate(patient);
assert.notEqual(lying,chair);assert.equal(patient.mobility,'wheelchair');assert(lying.every(Number.isFinite));
delete patient.medicalBasis;assert.equal(api.guestTemplate(patient),chair);
