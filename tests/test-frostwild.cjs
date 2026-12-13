'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/frostwild-gpt'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ctx=vm.createContext({console});
const scripts=[...html.matchAll(/<script defer src="([^"?]+)\?[^"]+"><\/script>/g)].map(m=>m[1]);
assert(scripts.length>=12);
for(const file of scripts){const code=fs.readFileSync(path.join(root,file),'utf8');new vm.Script(code,{filename:file});if(!['app.js','input/controls.js','ui/interface.js'].includes(file))vm.runInContext(code,ctx);}
const F=ctx.Frost,world=F.placements.generate(),again=F.placements.generate();
assert.equal(JSON.stringify(world),JSON.stringify(again));assert(world.trees.length>500);
const mesh=F.chunks.build(world);assert.equal(mesh.chunks.length,100);let count=0;
for(const c of mesh.chunks){
 assert.equal(c.first,count);assert(c.count>0&&c.count%3===0);assert.equal(c.vertices.length,c.count*11);assert(c.vertices.every(Number.isFinite));
 for(let i=0;i<c.vertices.length;i+=11){const v=c.vertices;assert(Math.hypot(v[i]-c.x,v[i+1]-c.y,v[i+2]-c.z)<=c.r);assert(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<.001);}
 count+=c.count;
}
assert.equal(count,mesh.count);assert(count*44<64*1024*1024);
const c=F.camera.update(F.camera.create(),{x:0,y:2,z:8,yaw:0,pitch:0},16/9);
assert(F.camera.visible(c,{x:0,y:2,z:-20,r:1}));assert(!F.camera.visible(c,{x:0,y:2,z:40,r:1}));
const visible=mesh.chunks.filter(o=>F.camera.visible(c,o));assert(visible.length>0&&visible.length<100);
assert(F.camera.visible(c,{x:12,y:2,z:-2,r:8}),'sphere crossing frustum must remain visible');
const res=F.camera.resolution(3840,2160,2,1.5);assert(res[0]*res[1]<=F.config.maxPixels);
const terrain=F.terrain;assert.equal(terrain.ground(0,8),terrain.height(0,8));
const a=terrain.height(0,0),b=terrain.height(2,0),d=terrain.height(0,2);assert(Math.abs(terrain.ground(.5,.5)-(a+(b-a)*.25+(d-a)*.25))<1e-9);
const collision=F.collision.create([{x:0,z:0,r:1}]),p={x:-2,z:0};collision.move(p,4,0);assert(p.x<=-1);collision.move(p,-2,0);assert(p.x<-2);
const edge={x:145,z:145};collision.move(edge,20,20);assert(edge.x<=145&&edge.z<=145);
const player=F.player.create();F.player.look(player,10,10,true);assert(player.yaw>0&&player.pitch>0);F.player.look(player,0,20,false);assert(player.pitch<0);
const empty=F.collision.create([]),one=F.player.create(),diag=F.player.create();F.player.update(one,empty,new Set(['ArrowUp']),.05);F.player.update(diag,empty,new Set(['ArrowUp','ArrowRight']),.05);assert(Math.abs(Math.hypot(one.x,one.z-8)-Math.hypot(diag.x,diag.z-8))<1e-9);
const fake={FRAGMENT_SHADER:1,HIGH_FLOAT:2,getShaderPrecisionFormat:()=>({precision:23})};const sh=F.shaders.sources(fake);assert(sh.scene.every(s=>s.includes('highp')));assert(sh.sky.every(s=>s.includes('highp')));
console.log('Frostwild checks passed: '+mesh.count/3+' triangles; '+visible.length+'/100 visible chunks at test camera; '+Math.round(mesh.count*44/1048576)+' MiB static GPU buffer.');
