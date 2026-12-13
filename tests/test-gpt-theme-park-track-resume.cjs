'use strict';
const assert=require('node:assert/strict'),T=require('../games/gpt-theme-park/simulation/tracks/track.js');
const generic={w:6,h:4,track:{launch:1,return:4,dock:1,speed:2}};
for(let rot=0;rot<4;rot++){
 const b={id:'future_custom_ride',x:10,z:12,rot,route:{points:[],complete:false}};
 assert.deepEqual(T.resumeTile(b,generic),T.anchors(b,generic).launch);
 b.route.points.push({x:19,z:20});assert.deepEqual(T.resumeTile(b,generic),{x:19,z:20});
 b.route.complete=true;assert.equal(T.resumeTile(b,generic),null);
}
assert.equal(T.resumeTile({route:{points:[],complete:false}},{}),null);
assert.equal(T.resumeTile({id:'preset_coaster'},generic),null);
console.log('Generic custom-track resume endpoint: empty, partial, rotated and complete routes passed.');
