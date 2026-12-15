'use strict';
const assert=require('node:assert/strict');
const D=require('../games/gpt-theme-park/assets/models/environment/title-diorama.js');
const G=require('../games/gpt-theme-park/assets/models/geometry.js');
let verts=[],uploads=0;
const geo=G.create(()=>verts,10),stub=(x,z)=>geo.box(x,0,z,.2,1,.2,geo.palette.cream);
const wheelRim=(x,y,z,r)=>geo.rod([x-r,y,z],[x+r,y,z],.08,geo.palette.dark);
const scene=D.create(geo,stub,stub,stub,stub,stub,wheelRim);
const upload=make=>{verts=[];make();assert(verts.length>0&&verts.every(Number.isFinite));return {id:++uploads,count:verts.length/10}};
const prepared=scene.prepare(upload,()=>geo.box(0,0,0,1,1,2,geo.palette.red));
const count=uploads;
function frame(phase,compact=false){
 const draws=[];prepared.draw((m,...args)=>{
  assert(m.count>0);
  for(const value of args){if(typeof value==='number')assert(Number.isFinite(value));if(value&&typeof value==='object'&&!Array.isArray(value))assert([value.x,value.y,value.z,...value.side,...value.up,...value.forward].every(Number.isFinite))}
  draws.push([m.id,args]);
 },phase,compact);return draws;
}
const atRest=frame(0),moving=frame(1.25);
const M=require('../games/gpt-theme-park/model.js');
assert.equal(M.prefs({motion:false}).menuMotion,true);
assert.equal(M.prefs({menuMotion:false}).menuMotion,false);
assert.equal(M.prefs(null,true).menuMotion,false);
assert.equal(M.prefs({menuMotion:true},true).menuMotion,true,'explicit menu choice overrides reduced-motion default');
const walkers=draws=>draws.slice(7,13).map(([,args])=>args[5]);
const start=walkers(frame(0)),after=walkers(frame(.15));
assert.equal(start.length,6);
for(let i=0;i<6;i++)assert(Math.hypot(after[i].x-start[i].x,after[i].z-start[i].z)>.5,'each walker moves in one second');
assert.notDeepEqual(atRest,moving);assert.deepEqual(frame(0),atRest);
assert.equal(frame(1.25,true).length,moving.length-2);
for(let i=0;i<200;i++){const calls=frame(i*Math.PI/100);assert(calls.length<=17);assert(calls.length>=15)}
assert.equal(uploads,count,'menu motion must not upload geometry');
console.log('Title diorama cached geometry, finite animation poses, static repeatability and compact crowd passed.');

const filmFrame=(seconds,compact=false)=>{
 const draws=[];prepared.draw((m,...args)=>{assert(m.count>0);for(const v of args)if(v&&typeof v==='object'&&!Array.isArray(v))assert([v.x,v.y,v.z,...v.side,...v.up,...v.forward].every(Number.isFinite));draws.push([m.id,args]);},seconds*.15,compact,true,seconds);return draws;
};
const filmStart=filmFrame(0),filmUploads=uploads,filmLater=filmFrame(1);
assert(filmUploads>count);
assert.equal(filmStart.length,filmLater.length);
for(let i=2;i<10;i++){
 const a=filmStart[i][1][5],b=filmLater[i][1][5];
 assert.deepEqual(a.up,[0,1,0]);assert.deepEqual(b.up,[0,1,0]);
 assert(Math.abs(Math.hypot(a.x-20.4,a.y-5.8)-4.1)<1e-6);
}
const firstCar=12,firstWalker=15;
assert(Math.hypot(filmLater[firstCar][1][5].x-filmStart[firstCar][1][5].x,filmLater[firstCar][1][5].z-filmStart[firstCar][1][5].z)>2);
const a=filmStart[firstWalker][1][5],b=filmLater[firstWalker][1][5];
assert(Math.hypot(b.x-a.x,b.z-a.z)<=scene.filmPace.walk+.01);
for(let i=0;i<100;i++)filmFrame(i*.25,true);
assert.equal(uploads,filmUploads,'film buffers are reused');
assert.deepEqual(frame(0),atRest,'overview unchanged after cinematic');
console.log('Film pacing, upright cabins, cached detail and original title parity passed.');

const Cinema=require('../games/gpt-theme-park/ui/menu/cinematic.js');
const Anim=require('../games/gpt-theme-park/ui/menu/title-animations.js');
const film=Anim.shots[1].film;
const lap=D.coaster.lapSeconds;
assert.equal(lap,10);
assert.equal(film.duration,8+lap);
assert.equal(film.sample(0).shot.id,'plaza-walk');
assert.equal(film.sample(7.999).shot.id,'plaza-walk');
assert.equal(film.sample(8).shot.id,'coaster-run');
assert.equal(film.sample(8).fade,1);
assert.equal(film.sample(film.duration).shot.id,'plaza-walk');
for(let t=0;t<lap;t+=.025){
 const p=D.filmTrainPose(t),q=D.coasterCameraPose(t),r=D.filmTrainPose(t+lap);
 assert([q.x,q.y,q.z,q.heading,q.pitch].every(Number.isFinite));
 assert(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<1);
 assert(Math.hypot(p.x-r.x,p.y-r.y,p.z-r.z)<1e-6);
 assert(Math.abs(Math.hypot(...p.forward)-1)<1e-6);
 assert(Math.abs(q.pitch)<=Math.PI/2&&q.basis.up.every(Number.isFinite));
}
let clipNext,look,clipTime,coasterTime,camPose,caption={};
const stage={style:{setProperty(){}}},screen={dataset:{},style:{setProperty(){}}};
const controller=Anim.create({canvas:{parentElement:stage,getBoundingClientRect:()=>({left:0,top:0,width:800,height:450})},screen,caption,
 button:{setAttribute(){},addEventListener:(event,fn)=>{clipNext=fn}},scene:{available:true,setTitleCamera:(camera,l,t,c)=>{look=l;clipTime=t;coasterTime=c}},
 invalidate(){},cameraFactory:()=>({freePose:p=>{camPose=p},project:()=>({x:400,y:100})})});
clipNext();controller.update(0,true);
assert.equal(look.layout,'inset');
assert.match(caption.textContent,/DAY AT THE PARK/);
controller.update(8,true);
assert.match(caption.textContent,/COASTER RUN/);
assert.equal(clipTime,8);
assert.deepEqual(camPose,D.coasterCameraPose(0));
controller.update(lap,true);assert.match(caption.textContent,/DAY AT THE PARK/);
controller.update(8,true);assert.equal(coasterTime,0);assert.deepEqual(camPose,D.coasterCameraPose(0));
controller.update(3,true);assert.equal(coasterTime,3);assert.deepEqual(camPose,D.coasterCameraPose(3));
const aligned=[];prepared.draw((m,...args)=>aligned.push(args[5]),.15*clipTime,false,true,clipTime,coasterTime);
const trainPose=D.filmTrainPose(coasterTime);assert(aligned.some(p=>p&&Math.hypot(p.x-trainPose.x,p.y-trainPose.y,p.z-trainPose.z)<1e-8),'rendered train matches POV after playlist repeat');
controller.update(0,false);assert.match(caption.textContent,/DAY AT THE PARK/);
clipNext();assert.equal(look,null);assert.equal(screen.dataset.filmLayout,undefined);
console.log('18-second cinematic timeline, track-aligned POV, captions, loop and motion preference passed.');

assert.equal(film.shots[0].fov,58);assert.equal(film.shots[1].fov,73);
const P=require('../games/gpt-theme-park/rendering/pov/perspective-camera.js');
const rect={left:0,top:0,width:1000,height:562.5};
const lens=P.create({getBoundingClientRect:()=>rect},scene.panoramaBounds,{fov:73});
let visible=0,frames=0,minHeight=Infinity,maxHeight=-Infinity,upSpeed=0,downSpeed=0,upCount=0,downCount=0;
for(let t=.6;t<lap-.85;t+=.05){
 const p=D.coasterCameraPose(t),a=D.filmTrainPose(t),b=D.filmTrainPose(t+.02);
 lens.freePose(p,.01);
 minHeight=Math.min(minHeight,p.y);maxHeight=Math.max(maxHeight,p.y);
 const speed=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/.02;
 if(b.y-a.y>.035){upSpeed+=speed;upCount++}
 if(a.y-b.y>.035){downSpeed+=speed;downCount++}
 if(scene.panoramaLandmarks.some(([x,y,z])=>{const q=lens.project(x,y,z);return q&&q.x>350&&q.x<1000&&q.y>0&&q.y<562.5}))visible++;
 frames++;
}
assert(minHeight>4&&maxHeight>22,'elevated track');
// Vertical and inverted moments intentionally face sky or ground rather than the horizon.
assert(visible/frames>.35,'park visible through the cinematic outside the inversion');
assert(downSpeed/downCount>upSpeed/upCount,'descents faster than climbs');
console.log('Panorama ride lens, elevated camera, visible landmark coverage and grade pacing passed.');

let upsideDown=0,steep=0,banked=0,peak=0,previous=null;
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
for(let t=0;t<lap;t+=.01){
 const p=D.filmTrainPose(t),q=D.coasterCameraPose(t),n=D.filmTrainPose(t+.01);
 const speed=Math.hypot(n.x-p.x,n.y-p.y,n.z-p.z)/.01;peak=Math.max(peak,speed);
 if(p.up[1]<-.7)upsideDown++;if(p.forward[1]<-.65)steep++;if(Math.abs(p.side[1])>.65&&p.up[1]>0)banked++;
 for(const a of [p.side,p.up,p.forward])assert(Math.abs(Math.hypot(...a)-1)<1e-6);
 assert(Math.abs(dot(p.side,p.forward))<1e-6&&Math.abs(dot(p.up,p.forward))<1e-6);
 if(previous)assert(dot(previous,p.up)>.96,'continuous orientation');
 previous=p.up;
 lens.freePose(q,.01);
 const eye=[q.x,q.y+.01,q.z],ahead=eye.map((v,i)=>v+q.basis.forward[i]*4),projected=lens.project(...ahead);
 assert(projected&&Math.abs(projected.x-500)<1e-5&&Math.abs(projected.y-281.25)<1e-5,'full-basis projection');
}
assert(upsideDown>10&&steep>10&&banked>10&&peak>20,'inverted, steep, banked and faster');
console.log('Full inversion, continuous bank, steep drop, fast course and 3D camera projection passed.');
