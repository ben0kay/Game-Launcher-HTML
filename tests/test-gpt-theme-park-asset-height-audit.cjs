'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../games/gpt-theme-park');
const M=require(path.join(dir,'model.js'));
const {audit,meshBounds}=require(path.join(dir,'tools/audit-asset-heights.cjs'));
assert.throws(()=>meshBounds([]),/Missing/);
assert.throws(()=>meshBounds(Array(30).fill(NaN)),/Nonfinite/);
assert.throws(()=>meshBounds(Array(30).fill(0)),/positive/);
const triangle=Array(30).fill(0);triangle[1]=-.2;triangle[11]=3;triangle[21]=2;
assert.deepEqual(meshBounds(triangle),{minX:0,minY:-.2,minZ:0,maxX:0,maxY:3,maxZ:0});
const rows=audit();
assert.equal(rows.length,Object.keys(M.items).length);
assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
for(const row of rows){
 const item=M.items[row.id];
 if(item.capabilities?.placement==='landPurchase')assert.equal(row.status,'exempt');
 else if(item.ride&&item.ride.operational!==false)assert.equal(row.status,'deferred-motion');
 else {assert(row.measured>0&&Number.isFinite(row.measured),row.id);assert(row.cases>=24,row.id);assert(item.height+1e-6>=row.measured,row.id);
  for(const bound of row.bounds){
   const padding=(item.clearancePadding??0)+1e-6;
   assert(Math.max(-bound.min[0],bound.max[0])<=bound.width/2+padding,row.id+' X');
   assert(Math.max(-bound.min[2],bound.max[2])<=bound.depth/2+padding,row.id+' Z');
  }
 }
 assert.equal(row.declared,item.height??null,'read-only metadata');
}
const byId=Object.fromEntries(rows.map(r=>[r.id,r]));
assert.equal(byId.garden.measured,.15);
assert.equal(byId.plaza.measured,.165);
assert.equal(byId.queue.status,'contextual-path');
assert(byId.queue.archHeight>byId.queue.railHeight);
assert(byId.tree.pavedMaxScaleHeight>byId.tree.measured);
assert.deepEqual(audit({assetId:'burger'}),[byId.burger]);
assert.throws(()=>audit({assetId:'unknown_asset'}),/Unknown asset/);
for(const name of ['index.html','park-sw.js'])assert(!fs.readFileSync(path.join(dir,name),'utf8').includes('audit-asset-heights.cjs'),'development audit must not load or precache in browser');
console.log('Read-only height audit covers every definition; geometry, queue variants, scenery scale, isolation and single-asset mode passed.');
