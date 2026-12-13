'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/metrogrid-gpt'),context=vm.createContext({});
for(const f of ['core/config.js','world/road-network.js','rendering/camera.js','rendering/map-renderer.js','input/controls.js','content/releases.js','ui/hud.js','app.js']){const script=new vm.Script(fs.readFileSync(path.join(root,f),'utf8'),{filename:f});if(['core/config.js','world/road-network.js','rendering/camera.js'].includes(f))script.runInContext(context);}
const {MetroConfig:C,MetroNetwork:N,MetroCamera:K}=vm.runInContext('({MetroConfig,MetroNetwork,MetroCamera})',context);
const a=(x,z)=>({x,z}),id=C.roadTypes[0].id,n=new N.Network();
assert.equal(C.type(id).lanesForward+C.type(id).lanesBackward,2);
assert(n.build(a(2,2),a(6,2),id).ok);assert(n.build(a(4,0),a(4,4),id).ok);assert.equal(n.degree(a(4,2)),4);assert.equal(n.edges.size,8);
assert(!n.build(a(6,2),a(2,2),id).ok);assert.equal(n.edges.size,8);assert(!n.build(a(-1,2),a(2,2),id).ok);assert(!n.build(a(0,0),a(0,0),id).ok);assert(!n.build(a(0,0),a(1,0),'invalid').ok);
assert.equal(n.plan(a(2,2),a(3,5),id).end.x,2);assert([...n.visible(3,1,5,3)].length>0);
assert(n.build(a(6,2),a(8,2),id).ok);assert.equal(n.degree(a(6,2)),2);
const cam=new K.Camera();cam.width=800;cam.height=600;const p=cam.project(1000,1050),q=cam.unproject(p.x,p.y);assert(Math.abs(q.x-1000)<1e-8&&Math.abs(q.z-1050)<1e-8);const b=cam.unproject(350,320);cam.zoomAt(1.5,350,320);const t=cam.unproject(350,320);assert(Math.abs(t.x-b.x)<1e-8&&Math.abs(t.z-b.z)<1e-8);cam.pan(100000,100000);assert(cam.x>=0&&cam.x<=2048&&cam.z>=0&&cam.z<=2048);console.log('Metrogrid topology, catalogue, camera and script syntax passed.');
