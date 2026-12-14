'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const Core=require(root+'simulation/tracks/track-core.js');
const station='custom_coaster_station';
const point=(id,x,y,z,yaw=Math.PI/2)=>({id,x,y,z,yaw,pitch:0,bank:0});
const park=M.defaults();
const upper=M.place(park,station,10,22).build;
assert(upper);
const pillars=[point('rise',45,8,46.7),point('level',61,8,46.7)];
const route={...upper.coasterRoute,pillars};
const p={x:25,z:23};
assert(M.placePaths(park,'plaza',p,p).ok);
const before=park.cash;
const high=M.coaster.edit(park,upper,route);
assert(high.ok,high.reason);
assert.equal(park.cash,before-high.change);
assert(M.place(park,'tree',27,23).ok,'scenery fits below the elevated section');
assert(!M.place(park,'tree',30,23).ok,'pillar footing retains ground ownership');
const otherPath={x:26,z:23};
assert(M.placePaths(park,'plaza',otherPath,otherPath).ok);
const lowPath={x:19,z:23};
assert(!M.placePaths(park,'plaza',lowPath,lowPath).ok,'insufficient pedestrian headroom');
const index=M.coaster.spatial(park);
const section=M.coaster.geometry(upper).at(-1).section;
const interval=index.at(26,23).find(cell=>cell.owner===upper);
assert(interval.minY>2.5);
assert(!M.coaster.footprintBlocked({id:'queue',x:26,z:23,rot:0},index));
assert(M.coaster.footprintBlocked({id:'coaster',x:26,z:18,rot:1},index),'fixed operating box blocks the track');
assert.strictEqual(M.coaster.spatial(park).at(26,23).find(cell=>cell.owner===upper),interval);

for(const [x,z] of [[27,23],[25,23],[26,23]])assert(M.remove(park,x,z));
const lower=M.place(park,station,25,5,1).build;
assert(lower);
const exit=M.coaster.sockets(lower).exit;
const cross=(height)=>({...lower.coasterRoute,pillars:[
 point('approach',exit.x,height,exit.z+12,0),
 point('cross',exit.x,height,exit.z+28,0),
 point('leave',exit.x,height,exit.z+40,0)
]});
const snapshot=JSON.stringify(park);
// With the precision envelope a level 4 wu crossing is separated;
// 5.25 wu overlaps the upper span's reserved bottom at about 7.25 wu.
const separated=M.coaster.preview(park,lower,cross(4));
assert(separated.ok,separated.reason);
assert(!M.coaster.edit(park,lower,cross(5.25)).ok,'overlapping precision clearance must reject');
assert.equal(JSON.stringify(park),snapshot);
const cash=park.cash;
park.cash=0;
assert.match(M.coaster.edit(park,lower,cross(1.25)).reason,/cash/i);
assert.equal(lower.coasterRoute.pillars.length,0);
park.cash=cash;
const crossing=M.coaster.edit(park,lower,cross(1.25));
assert(crossing.ok,crossing.reason);
const crossingTile={x:Math.floor(exit.x/M.TILE),z:23};
const shared=M.coaster.spatial(park).at(crossingTile.x,crossingTile.z);
assert(shared.some(a=>a.owner===upper&&shared.some(b=>b.owner===lower&&b.maxY<a.minY)));
assert.strictEqual(M.coaster.geometry(upper).at(-1).section,section);
const loaded=M.normalize(JSON.parse(JSON.stringify(park)));
assert(loaded);
assert(M.coaster.spatial(loaded).at(crossingTile.x,crossingTile.z).length>=2);
assert.equal(M.coaster.readiness(loaded,loaded.builds.find(b=>b.id===station)).operational,false);
assert(M.coaster.undo(park,lower).ok);

const limits=M.coaster.profile(upper).constructionClearance;
const start=point('a',0,2,0),straight=point('b',8,2,0);
assert.equal(Core.pillarIssue(start,straight,limits),'');
assert.match(Core.pillarIssue(start,{...straight,y:15},limits),/gradient/i);
assert.match(Core.pillarIssue({...start,bank:-1},{...straight,x:3,bank:1},limits),/banking/i);
assert.match(Core.pillarIssue(start,{...straight,yaw:-Math.PI/2},limits),/reverses/i);
console.log('Coaster clearance: elevated scenery and paving, support reservations, crossings, payment, cache reuse and saves passed.');
