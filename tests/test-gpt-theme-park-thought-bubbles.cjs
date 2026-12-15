'use strict';
const assert=require('node:assert/strict'),B=require('../games/gpt-theme-park/ui/visitors/thought-bubbles.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js'),M=require('../games/gpt-theme-park/model.js'),C=require('../games/gpt-theme-park/rendering/camera.js');
let created=0,rects=0,projectors=0,projections=0;const attached=new Set();
const document={createElement(){created++;return {dataset:{},style:{},remove(){attached.delete(this)}}}};
const host={append(n){attached.add(n)}},canvas={getBoundingClientRect(){rects++;return {left:0,top:0,right:500,bottom:500,width:500,height:500}}};
const bubbles=B.create({document,host,canvas,projector(){projectors++;return (x,y,z)=>{projections++;return {x,z,y:100,span:50}}}});
const guests=Array.from({length:2000},(_,i)=>({id:i+1,x:100,z:100,scale:1,thought:'excited',stage:'wandering'}));
const info=id=>({icon:id,color:'happy',label:id}),paint=(now,display='change',selected=null,max=24)=>bubbles.paint({now,guests,display,selected,max,thoughtInfo:info});
paint(0);assert.equal(attached.size,24);assert.equal(projections,24);assert.equal(rects,1);assert.equal(projectors,1);
paint(16);assert.equal(projections,24);assert.equal(created,24);
paint(50);assert.equal(projections,48);assert.equal(rects,2);
guests[1999].thought='sad';bubbles.changed(guests[1999]);paint(110,'change',2000);assert.equal(attached.size,25);assert([...attached].some(n=>n.textContent==='sad'));
paint(2500,'change',2000);assert([...attached].some(n=>n.style.opacity!=='1'));
paint(3111,'change',2000);assert.equal(attached.size,0);
guests[25].thought='happy';bubbles.changed(guests[25]);paint(3201);assert.equal(attached.size,1);assert.equal(created,25);
bubbles.removed(guests[25]);assert.equal(attached.size,0);
paint(3300,'hidden');bubbles.changed(guests[24]);assert.equal(bubbles.hasWork,false);
paint(3400,'always',null,12);assert.equal(attached.size,12);bubbles.clear();assert.equal(attached.size,0);
let events=[],departures=[];const v=V.create({onThoughtChange:g=>events.push(g.thought),onVisitorRemoved:g=>departures.push(g.id)});
v.updateNetwork([{id:'garden',x:19,z:39}]);assert.equal(v.spawnGuests(1,10),1);
{const g=v.guests[0];const old=events.length;g.thought=g.thought;assert.equal(events.length,old);g.thought='sad';assert.equal(events.at(-1),'sad');g.stage='gone';v.tick(.05);assert(departures.includes(g.id))}
const camera=C.create(canvas,M);const snapshot=camera.projector(canvas.getBoundingClientRect());assert.deepEqual(snapshot(12,2,15),camera.project(12,2,15));
console.log('Thought bubble cap, throttled projection, event expiry, selected guest, pooled DOM, mode reset and camera parity passed.');

 // RED-THOUGHT-01: ordinary icon positioning at 20 Hz, camera changes
 // immediate, staff status resolution once per discovery, shared lazy projection.
 {
  let projected=0,statusReads=0,reads=0;
  const surface=B.createSurface({document,host,canvas,projector(){reads++;return (x,y,z)=>{projected++;return {x:100,y:100,span:10}}}});
  const channel=surface.create({priority:true,thoughtId:g=>{statusReads++;return g.thought}});
  const people=[{id:'staff:1',scale:1,stage:'wandering',thought:'routine'},{id:'staff:2',scale:1,stage:'wandering',thought:'emergency'}];
  const draw=(now,cameraKey='a',display='always',max=1)=>channel.paint({now,cameraKey,display,max,guests:people,thoughtInfo:id=>({icon:id,label:id,priority:id==='emergency'?1:0}),projection:surface.frame()});
  draw(0);assert.equal(projected,1);assert.equal(statusReads,2);assert.equal(reads,1);
  draw(16);draw(32);assert.equal(projected,1);assert.equal(statusReads,2);assert.equal(reads,1);
  draw(40,'b');assert.equal(projected,2);assert.equal(statusReads,2);
  draw(50,'b');assert.equal(projected,3);assert.equal(statusReads,2);
  draw(100,'b');assert.equal(projected,4);assert.equal(statusReads,4);
  assert([...attached].some(n=>n.dataset.thought==='emergency'));
  people[1].thought='routine';draw(150,'b');assert.equal(statusReads,4);
  draw(200,'b');assert.equal(statusReads,6);
  assert([...attached].every(n=>n.dataset.thought==='routine'));
  draw(201,'b','hidden');assert.equal(attached.size,0);
  draw(220,'b');assert.equal(attached.size,1);draw(221,'b','always',2);assert.equal(attached.size,2);
  channel.clear();
  const camera=C.create(canvas,M),key=camera.projectionKey();
  camera.rotate(.1);assert.notEqual(camera.projectionKey(),key);
  const rotated=camera.projectionKey();camera.zoom(.9);assert.notEqual(camera.projectionKey(),rotated);
 }
 console.log('RED-THOUGHT-01 cadence, camera bypass, staff scan reuse, caps and hidden mode passed.');
