'use strict';
const fs=require('node:fs'),path=require('node:path');
function runChecks(files){
  const assert=(v,msg)=>{if(!v)throw Error(msg);};
  for(const key of ["engine.js","ui/controls-overlay.js","app.js","rendering/3d/mesh.js","rendering/3d/models.js","rendering/3d/renderer.js"])new Function(files[key]);
  const exec=(src,name,deps={})=>new Function(...Object.keys(deps),src+"\nreturn "+name+";")(...Object.values(deps));
  const Deadgrid=exec(files["engine.js"],"Deadgrid");
  const DeadgridMesh3D=exec(files["rendering/3d/mesh.js"],"DeadgridMesh3D");
  const DeadgridModels3D=exec(files["rendering/3d/models.js"],"DeadgridModels3D");
  const world=Deadgrid.createWorld(),camera=Deadgrid.createCamera(world.player);camera.width=800;camera.height=600;
  const mesh=new DeadgridMesh3D.Mesh();DeadgridModels3D.arena(mesh,world.map);
  assert(mesh.data.length>0&&mesh.data.length%21===0&&mesh.data.every(Number.isFinite),"Invalid arena mesh");
  const vertices=mesh.data.length/7;
  for(let i=0;i<120;i++)Deadgrid.step(world,{x:0,y:0,aim:{x:1000,y:360},fire:true},1/120);
  const before=JSON.stringify(world);
  let creates=0,uploads=0,draws=0,deleted=0,removed=0,losses=0,changes=0,staticUploads=0;
  const events={};const surface={width:0,height:0,setAttribute(){},addEventListener(k,f){events[k]=f;},removeEventListener(k){delete events[k];},getContext(){return gl;},remove(){removed++;}};
  const gl=new Proxy({STATIC_DRAW:1,DYNAMIC_DRAW:2,
    createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({}),getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:(_,n)=>n==="position"?0:1,getUniformLocation:()=>({}),
    isContextLost:()=>false,getExtension:()=>({loseContext(){losses++;events.webglcontextlost?.({preventDefault(){}});}}),
    bufferData:(_,d,usage)=>{assert(d.length%21===0&&d.every(Number.isFinite),"Invalid uploaded triangles");uploads++;if(usage===1)staticUploads++;},
    drawArrays:(_,start,count)=>{assert(count>0&&count%3===0,"Invalid draw");draws++;},deleteBuffer:()=>{deleted++;}
  },{get:(o,k)=>k in o?o[k]:()=>{}});
  const document={createElement(){return surface;}};
  const button={textContent:"3D",setAttribute(){},addEventListener(k,f){this[k]=f;}};
  const canvas={width:800,height:600,parentNode:{insertBefore(){creates++;}}};
  const DeadgridLighting3D=exec(files["rendering/3d/lighting.js"],"DeadgridLighting3D");
  const DeadgridRenderer3D=exec(files["rendering/3d/renderer.js"],"DeadgridRenderer3D",{DeadgridMesh3D,DeadgridModels3D,DeadgridLighting3D,document});
  assert(creates===0,"No GPU before deployment");
  let renderer=DeadgridRenderer3D.create(canvas,()=>{changes++;renderer.destroy();});
  renderer.draw(world,camera,Deadgrid.weapon);assert(staticUploads===1&&draws>=2,"3D render failed");
  renderer.draw(world,camera,Deadgrid.weapon);assert(staticUploads===1,"Static mesh uploaded again");
  assert(JSON.stringify(world)===before,"Renderer mutated simulation");
  const fresh=Deadgrid.createWorld({...world.map,blocks:world.map.blocks.slice()});
  renderer.draw(fresh,camera,Deadgrid.weapon);assert(staticUploads===2,"Changed map did not rebuild");
  renderer.destroy();renderer.destroy();assert(deleted===3&&removed===1&&losses===1,"Resources not released");
  renderer=DeadgridRenderer3D.create(canvas,()=>{changes++;renderer.destroy();});
  renderer.draw(world,camera,Deadgrid.weapon);
  events.webglcontextlost({preventDefault(){}});assert(removed===2&&changes===1,"Lost context cleanup failed");
  assert(!files["index.html"].includes("render.js?")&&!files["index.html"].includes("rendering/3d/mode.js")&&!files["app.js"].includes("drawDeadgrid(")&&files["app.js"].includes("drawDeadgridControls"),"Legacy renderer remains");
  return {vertices,uploads,draws,staticUploads,deployCycles:2};
}
const root=path.join(__dirname,'..','games','deadgrid-gpt');
const files=Object.fromEntries(["engine.js","ui/controls-overlay.js","app.js","index.html","rendering/3d/mesh.js","rendering/3d/models.js","rendering/3d/lighting.js","rendering/3d/renderer.js"].map(f=>[f,fs.readFileSync(path.join(root,f),'utf8')]));
console.log('Deadgrid GPT 3D:',runChecks(files));
