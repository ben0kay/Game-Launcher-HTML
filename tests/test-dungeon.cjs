'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const D=require('../creation/dungeon-core.js');
let cases=0;
for(const size of [64,96,128,192,256])for(const count of [2,18,60])for(const width of [1,3,7])for(const seed of ['alpha','beta','Nexus-01']){
 const opts={size,count,width,seed,loops:0,spacing:2,minRoom:count===60?20:6,maxRoom:count===60?32:16},a=D.generate(opts),b=D.generate(opts);
 assert.deepEqual(a,b);assert(a.reachable);assert(a.rooms.length>=2&&a.rooms.length<=count);assert.equal(a.links.length,a.rooms.length-1);assert.equal(a.tiles.length,size*size);
 for(let i=0;i<size;i++)assert(!a.tiles[i]&&!a.tiles[(size-1)*size+i]&&!a.tiles[i*size]&&!a.tiles[i*size+size-1]);
 for(let i=0;i<a.rooms.length;i++)for(let j=i+1;j<a.rooms.length;j++){const x=a.rooms[i],y=a.rooms[j];assert(x.x+x.w+2<=y.x||y.x+y.w+2<=x.x||x.y+x.h+2<=y.y||y.y+y.h+2<=x.y)}
 cases++;
}
assert.notDeepEqual(D.generate({seed:'one'}).tiles,D.generate({seed:'two'}).tiles);
const isolated=new Uint8Array(25);isolated[6]=1;isolated[18]=1;assert.equal(D.validate(isolated,5,[{cx:1,cy:1},{cx:3,cy:3}]),false);
const n=D.norm({size:999,width:999,count:-10,minRoom:20,maxRoom:4});assert.equal(n.size,128);assert.equal(n.width,7);assert.equal(n.count,2);assert.equal(n.maxRoom,20);
const html=fs.readFileSync(require('node:path').join(__dirname,'../creation-dungeon.html'),'utf8');for(const id of ['canvas','generate','tabs','status','seed','size','count','minRoom','maxRoom','width','fit','plus','minus','full'])assert(html.includes('id="dun-'+id+'"'),id);
new vm.Script(fs.readFileSync(require('node:path').join(__dirname,'../creation/dungeon-app.js'),'utf8'));
for(const theme of Object.keys(D.themes))for(const size of [64,128,256])for(const shape of ['mixed','rect','round','l','cross','organic'])for(const width of [1,7])for(const loops of [0,100]){
 const opts={theme,size,shape,width,loops,count:size===64?60:18,minRoom:size===64?20:4,maxRoom:size===64?32:18,seed:'alpha',spacing:8},a=D.generate(opts),b=D.generate(opts);
 assert.deepEqual(a,b);assert(a.reachable);assert(a.rooms.length>=2);assert.equal(a.links.length,a.rooms.length-1+a.diagnostics.loops);assert.equal(a.diagnostics.loops,a.links.filter(l=>l.loop).length);
 const pairs=new Set();for(const l of a.links){const k=[l.from,l.to].sort((x,y)=>x-y).join(':');assert(!pairs.has(k));pairs.add(k);assert(l.width>=1&&l.width<=width);for(let i=1;i<l.path.length;i++)assert(l.path[i][0]===l.path[i-1][0]||l.path[i][1]===l.path[i-1][1])}
 for(const r of a.rooms){assert(D.themes[theme].roles.includes(r.role));assert(r.area>0);assert.equal(a.owner[r.cy*size+r.cx],r.id);assert.equal(a.tiles[r.cy*size+r.cx],1)}
 for(let i=0;i<size;i++)assert(!a.tiles[i]&&!a.tiles[(size-1)*size+i]&&!a.tiles[i*size]&&!a.tiles[i*size+size-1]);cases++;
}
assert(D.generate({loops:100}).diagnostics.loops>D.generate({loops:0}).diagnostics.loops);
assert.notDeepEqual(D.generate({theme:'station'}).tiles,D.generate({theme:'cavern'}).tiles);
for(const id of ['theme','shape','routing','spacing','complexity','loops','branching','chokes','graph','role-key'])assert(html.includes('id="dun-'+id+'"'),id);
console.log(cases+' deterministic layouts, connectivity, separation, border, normalization, UI hooks and script syntax verified');
