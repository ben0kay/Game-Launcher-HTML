'use strict';
const assert=require('node:assert/strict');
const Camera=require('../games/gpt-theme-park/rendering/camera.js');
// Real camera projection/picking with the Skyloop physical dimensions and
// an isolated model: no DOM, WebGL, simulation or physical-clearance changes.
const items={coaster:{cat:'rides',w:12,h:12,height:15.3},shop:{cat:'shops',w:1,h:1,height:3.5},plaza:{cat:'paths',w:1,h:1,height:.2},asymmetric:{cat:'facilities',w:3,h:1,height:9}};
const M={STARTER:{x:0,z:0,w:80,h:80},FRONTAGE:{roadNear:86},TILE:2,items,
 footprint(id,x,z,rot){const {w,h}=items[id];return {x,z,w:rot%2?h:w,h:rot%2?w:h}},
 sceneryAppearance(){throw Error('Picking must not inspect physical scenery height')}};
for(const [width,height] of [[1024,768],[390,844]]){
 const canvas={clientWidth:width,clientHeight:height,getBoundingClientRect:()=>({left:13,top:27,width,height})};
 const C=Camera.create(canvas,M),sky={id:'coaster',x:10,z:10,rot:0};
 for(let rot=0;rot<4;rot++){
  const at=C.project(32,0,32);
  assert.strictEqual(C.hitStructure(at.x,at.y,[sky]),sky);
  // An elevated point inside the old conservative Skyloop box projects
  // onto empty ground behind the ride. It must not be a Skyloop hit.
  const high=C.project(32,15.3,32),ground=C.pick(high.x,high.y);
  const x=Math.floor(ground.x/2),z=Math.floor(ground.z/2);
  assert(x<10||x>=22||z<10||z>=22);
  assert.strictEqual(C.hitStructure(high.x,high.y,[sky]),null);
  const shop={id:'shop',x,z,rot:0};
  assert.strictEqual(C.hitStructure(high.x,high.y,[sky,shop]),shop);
  assert.strictEqual(C.hitStructure(high.x,high.y,[shop,sky]),shop);
  const paving={id:'plaza',x,z,rot:0};
  assert.strictEqual(C.hitStructure(high.x,high.y,[sky,paving]),null);
  // Rotated rectangular ground footprint remains the selection authority.
  const odd={id:'asymmetric',x:30,z:30,rot:1},inside=C.project(61,0,65),outside=C.project(65,0,61);
  assert.strictEqual(C.hitStructure(inside.x,inside.y,[odd]),odd);
  assert.strictEqual(C.hitStructure(outside.x,outside.y,[odd]),null);
  // The gate still supports its dedicated elevated map selection envelope.
  const gate={mapEntrance:true,f:{x:40,z:40,w:4,h:3},height:7},roof=C.project(84,7,83);
  assert.strictEqual(C.hitStructure(roof.x,roof.y,[],gate),gate);
  assert.strictEqual(C.hitStructure(roof.x,roof.y,[]),null);
  C.rotate(Math.PI/2);
 }
}
console.log('Ground-footprint picker: Skyloop empty-air miss, selection behind rides, paths, rotated footprints and permanent gate passed at desktop and phone dimensions.');
