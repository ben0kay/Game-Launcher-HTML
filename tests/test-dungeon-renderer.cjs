'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const D=require('../creation/dungeon-core.js'),R=require('../creation/dungeon-renderer.js');
const f={size:8,tiles:new Uint8Array(64),owner:new Uint16Array(64),rooms:[{id:1,x:1,y:1,w:3,h:3,cx:2,cy:2},{id:2,x:5,y:1,w:2,h:3,cx:6,cy:2}],settings:{theme:'medieval'}};
for(let z=1;z<=3;z++){for(let x=1;x<=3;x++){f.tiles[z*8+x]=1;f.owner[z*8+x]=1}for(let x=5;x<=6;x++){f.tiles[z*8+x]=1;f.owner[z*8+x]=2}}f.tiles[2*8+4]=2;
const a=R.build(f,{cut:true}),b=R.build(f,{cut:false,roof:true}),c=R.build(f,{doors:false,cut:true});
assert.equal(a.stats.floorTiles,16);assert.equal(a.stats.wallEdges,22);assert.equal(a.stats.doorways,2);assert.equal(b.stats.ceilingTiles,16);assert.equal(c.stats.doorways,0);assert(b.stats.triangles>a.stats.triangles&&a.stats.triangles>c.stats.triangles);assert.deepEqual(R.build(f,{cut:true}),a);
for(const theme of Object.keys(D.themes))for(const size of [64,128,256])for(const cut of [true,false]){
 const map=D.generate({theme,size,count:40,seed:'mesh-test'}),before=map.tiles.slice(),m=R.build(map,{palette:D.themes[theme].palette,cut,roof:true,height:4});
 assert.equal(m.stats.floorTiles,map.floors);assert.equal(m.stats.ceilingTiles,cut?0:map.floors);assert.equal(m.vertices.length,m.stats.triangles*18);assert(m.vertices.every(Number.isFinite));assert.deepEqual(map.tiles,before);assert(m.stats.triangles<1000000);assert(m.stats.wallEdges>0);
 let boundary=0;for(let z=0;z<size;z++)for(let x=0;x<size;x++)if(map.tiles[z*size+x])for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(!map.tiles[(z+dz)*size+x+dx])boundary++;assert.equal(m.stats.wallEdges,boundary);
}
for(const yaw of [0,1,3,6]){const c=R.camera(128,800,600,{yaw,pitch:.8,zoom:1});const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);assert(Math.abs(dot(c.right,c.up))<1e-9);assert(Math.abs(dot(c.right,c.forward))<1e-9);assert(Math.abs(dot(c.up,c.forward))<1e-9);assert(c.scale.every(x=>x>0&&Number.isFinite(x)))}
assert.equal(R.create({getContext:()=>null}),null);
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),html=read('creation-dungeon.html');assert(html.indexOf('creation/dungeon-core.js')<html.indexOf('creation/dungeon-renderer.js'));assert(html.indexOf('creation/dungeon-renderer.js')<html.indexOf('creation/dungeon-app.js'));for(const id of ['gl','view-3d','wall-height','cutaway','roof','doors','pillars','orbit-left','orbit-right','tilt-up','tilt-down','mesh-info'])assert(html.includes('id="dun-'+id+'"'),id);new vm.Script(read('creation/dungeon-renderer.js'));new vm.Script(read('creation/dungeon-app.js'));console.log('36 themed mesh cases, exact coverage and boundary count, doorway frames, options, camera, fallback and dependency order verified');
