'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/gpt-theme-hospital');
const A=require(path.join(root,'assets.js')),M=require(path.join(root,'model.js'));
const baseline=require('./fixtures/gpt-theme-hospital-assets-01a.json');
assert.deepEqual(A.entries,baseline,'all original definitions and geometry must remain identical during migration');
assert.equal(Object.keys(A.types).length,16);
for(const a of A.entries){
 assert.equal(A.types[a.id],a);assert.ok(Object.isFrozen(a)&&Object.isFrozen(a.parts));
 for(const p of a.parts){assert.ok(Object.isFrozen(p));assert.equal(A.orient(a,p,0),p);assert.deepEqual(A.orient(a,p,1),{...p,x:a.h-p.y-p.h,y:p.x,w:p.h,h:p.w});}
}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),context=vm.createContext({});
for(const [,file] of html.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"/g)){
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
 if(file==='model.js')break;
}
assert.equal(vm.runInContext('JSON.stringify(HospitalAssets.entries)',context),JSON.stringify(baseline));
assert.equal(vm.runInContext('HospitalModel.types===HospitalAssets.types',context),true);
const s=M.fresh(),gp=M.buildRoom(s,'gp',M.rect(2,2,5,5)).object;
assert.ok(gp);assert.ok(M.place(s,'doctor-desk',2,2,1,gp.id).object);assert.ok(M.place(s,'exam-bed',4,2,1,gp.id).object);assert.ok(M.place(s,'chair',2,5,0,gp.id).object);
assert.deepEqual(M.restore(JSON.stringify(s)),s);

// All existing props: both orientations, contextual rules, collision, deletion and save.
for(const a of A.entries.filter(a=>a.family==='prop')){
 for(const rot of [0,1]){
  const state=M.fresh();
  const room=a.rooms?M.buildRoom(state,a.rooms[0],M.rect(2,2,6,6)).object:null;
  if(a.rooms){assert.ok(room);assert.ok(M.valid(state,a.id,2,2,rot,null));}
  const item=M.place(state,a.id,2,2,rot,room?.id??null).object;
  assert.ok(item,a.id+' placement');
  assert.ok(M.valid(state,a.id,2,2,rot,room?.id??null),a.id+' collision');
  assert.deepEqual(M.restore(JSON.stringify(state)),state);
  assert.ok(M.remove(state,item.id));assert.ok(!state.objects.some(o=>o.id===item.id));
  assert.equal(M.valid(state,a.id,2,2,rot,room?.id??null),'');
 }
}

console.log('Hospital asset baseline, classic loader, rotated placement and save checks passed');
