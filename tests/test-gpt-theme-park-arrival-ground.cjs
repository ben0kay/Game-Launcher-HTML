'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../games/gpt-theme-park/model.js'),L=M.LAND,A=M.ARRIVAL,F=M.FRONTAGE;
assert.equal(L.maxZ,304);assert.equal(L.minX,-266);assert.equal(L.maxX,446);assert.equal(L.minZ,-338);
assert.equal(F.roadZ,114);assert.equal(F.parkingZ,148);assert.equal(F.parkingDepth,44);
assert.equal(M.PARKING_SLOTS.length,72);
assert.equal(M.arrivalShoreX(A.startZ),L.minX);
assert.equal(M.arrivalShoreX(216),-106);assert.equal(M.arrivalShoreX(272),-106);
assert.equal(M.arrivalShoreX(152),-213);
assert(A.parkingReserve.minZ>F.parkingZ+F.parkingDepth/2);
for(const rect of [A.parkingReserve,A.coachReserve,A.dockReserve]){
 assert(rect.minZ>A.startZ&&rect.maxZ<=L.maxZ);
 assert(rect.minX>=L.minX&&rect.maxX<=L.maxX);
 for(let z=rect.minZ;z<=rect.maxZ;z++)assert(rect.minX>=M.arrivalShoreX(z));
 assert(!M.inside(Math.floor(rect.minX/M.TILE),Math.floor(rect.minZ/M.TILE)));
}
const state=M.defaults();assert(!M.owned(state,20,75));assert(!M.landPlan(state,{x:20,z:75},{x:22,z:77}).ok);
const {create}=require('../games/gpt-theme-park/assets/models/environment/waterfront.js');
const triangles=[];
const tri=(a,b,c,col)=>triangles.push({points:[a,b,c],col});
const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)};
create({surface:(hex,kind)=>[hex,kind],palette:{ground:'#53884a'},tri,quad},M).arrivalGround();
assert(triangles.length>100&&triangles.length<1500);
for(const t of triangles)for(const [x,y,z] of t.points){assert(Number.isFinite(x)&&Number.isFinite(y)&&Number.isFinite(z));assert(x>=L.minX&&x<=L.maxX&&z>=A.startZ&&z<=L.maxZ)}
for(const t of triangles.filter(t=>Array.isArray(t.col)))for(const [x,,z] of t.points)assert(x>=M.arrivalShoreX(z)-1e-8,'grass must not cover water');
assert(triangles.some(t=>t.col==='#438fa8'));assert(triangles.some(t=>t.col==='#d2c29a'));
console.log('Arrival terrain: reserved zones, unchanged park limits/parking, finite batched coast geometry passed.');
