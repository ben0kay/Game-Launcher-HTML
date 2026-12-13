'use strict';
const assert=require('node:assert/strict'),C=require('../games/gpt-theme-park/simulation/visitors/route-choice.js'),R=require('../games/gpt-theme-park/simulation/visitors/route-preview.js');
const size=8,length=size*size,blocked=new Set([18,26,34]);
const paths=new Set(Array.from({length},(_,i)=>i).filter(i=>!blocked.has(i)));
function neighbors(k){const x=k%size,z=Math.floor(k/size);return [x>0?k-1:-1,x<size-1?k+1:-1,z>0?k-size:-1,z<size-1?k+size:-1].filter(n=>paths.has(n))}
function original(roots){const next=new Int32Array(length).fill(-1),distance=new Int32Array(length).fill(-1),q=[...roots];for(const k of roots)distance[k]=0;for(const k of q)for(const n of neighbors(k))if(distance[n]<0){distance[n]=distance[k]+1;next[n]=k;q.push(n)}return {next,distance}}
for(const roots of [[0],[0,7],[63]]){
 const net={...C.build(length,neighbors,roots),paths,roots,neighbors},old=original(roots);
 assert.deepEqual(net.next,old.next);assert.deepEqual(net.distance,old.distance);
 const route=C.routeMap(net,roots[0]),legacy=original([roots[0]]);
 assert.deepEqual(route,legacy.next);
 const seeded=C.build(length,neighbors,[roots[0]]).next;
 for(const node of paths)for(const guest of [1,42,12345]){
  assert.equal(C.choose(route,node,guest),C.choose(seeded,node,guest));
 }
 const used=new Set();
 for(let id=1;id<=300;id++)for(const k of paths){
  assert.equal(C.choose(net.next,k,id,false),old.next[k]);
  if(net.distance[k]<=0)continue;
  const n=C.choose(net.next,k,id);
  assert(neighbors(k).includes(n));assert.equal(net.distance[n],net.distance[k]-1);assert.equal(n,C.choose(net.next,k,id));
  if(k===63&&roots[0]===0)used.add(n);
 }
 if(roots[0]===0&&roots.length===1)assert.equal(used.size,2);
 const g={id:42,node:55,target:C.choose(net.next,55,42),x:7,z:6,stage:'leaving'};
 const center=k=>({x:k%size,z:Math.floor(k/size)});
 const preview=R.read(g,net,{center,outside:99,departureLabels:{},chooseHop:(route,k)=>C.choose(route,k,g.id)});
 let k=g.target;const expected=[{x:g.x,z:g.z},center(k)];while(net.next[k]>=0){k=C.choose(net.next,k,g.id);expected.push(center(k))}expected.push({x:center(k).x,z:99});
 assert.deepEqual(preview.points,expected);assert.equal(g.node,55);
}
const plain=new Int32Array([-1,0]);assert.equal(C.choose(plain,1,1),0);
console.log('Canonical maps, varied equal-length hops, gate roots, obstacles, stable choices, and route preview passed.');
