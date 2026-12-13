'use strict';
const fs=require('node:fs'),path=require('node:path');
function runChecks(template, modules, loader) {
  const assert = (x,msg) => { if(!x) throw Error(msg); };
  const execute = (src, names, deps={}) => new Function(...Object.keys(deps),
    src.replace(/^import .*;$/gm,"").replace(/^export /gm,"")+"\nreturn {"+names.join(",")+"};")(...Object.values(deps));
  const {patchGame}=execute(modules["install.js"],["patchGame"]);
  const unpack=html=>JSON.parse(html.split("\n").find(s=>s.startsWith("var SOURCES = ")).slice(14,-1));
  const original=unpack(template), packed=patchGame(template,modules), patched=unpack(packed);
  for(const key of Object.keys(original))if(key!=="game.js")assert(patched[key]===original[key],"Unexpected change to "+key);
  assert(packed.includes("var MUSIC = __DEADGRID_AUDIO_MAP__;"),"Audio placeholder changed");
  assert(loader.includes("install3DExperiment(html,request)")&&loader.includes("downloadOriginal(html)"),"Loader integration changed");
  for(const src of [patched["game.js"],...Object.values(modules)])new Function(src.replace(/^import .*;$/gm,"").replace(/^export /gm,""));
  const {Mesh}=execute(modules["mesh3d.js"],["Mesh"]);
  const models=execute(modules["models3d.js"],["wall","prop","slidingDoor","actors"]);
  const {OBJECT_TYPES}=execute(original["objects.js"],["OBJECT_TYPES"]);
  const mesh=new Mesh();
  for(const o of Object.values(OBJECT_TYPES))models.prop(mesh,0,0,o,o.foot);
  assert(mesh.data.length>0&&mesh.data.length%18===0&&mesh.data.every(Number.isFinite),"Invalid static mesh");
  let created=0,draws=0,uploads=0,deleted=0,detached=0,loseCalls=0;
  const surfaceEvents={};
  const gl=new Proxy({
    createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({}),
    getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:(_,n)=>n==="aPos"?0:1,getUniformLocation:()=>({}),
    getExtension:()=>({loseContext(){loseCalls++;surfaceEvents.webglcontextlost?.({preventDefault(){}});}}),
    isContextLost:()=>false,bufferData:(_,data)=>{assert(data.every(Number.isFinite),"Invalid GPU upload");uploads++;},
    drawArrays:(_,start,count)=>{assert(count>0&&count%3===0,"Invalid GPU draw");draws++;},
    deleteBuffer:()=>{deleted++;}
  },{get:(o,k)=>k in o?o[k]:()=>{}});
  const button={style:{},textContent:"",attrs:{},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this[k]=f;},blur(){}};
  const stage={insertBefore(){created++;}};
  const canvas={width:800,height:600,_cssW:800,_cssH:600,parentNode:stage};
  const doc={createElement(tag){if(tag==="button")return button;return {style:{},width:0,height:0,setAttribute(){},addEventListener(k,f){surfaceEvents[k]=f;},removeEventListener(k){delete surfaceEvents[k];},getContext(){return gl;},remove(){detached++;}};},getElementById(){return{appendChild(){}};}};
  const {createRenderer}=execute(modules["renderer3d.js"],["createRenderer"],{Mesh,...models,document:doc});
  const {createMode3D}=execute(modules["mode3d.js"],["createMode3D"],{createRenderer,document:doc,console:{warn(){}}});
  const mode=createMode3D(canvas);
  const game={MW:3,MH:2,solids:new Uint8Array([1,0,1,0,2,0]),objKind:{0:"wall",2:"slidedoor",4:"medbed"},def:{theme:"station"},floorVar:new Uint8Array(6),runX:new Uint8Array([2,0,2,0,1,0]),runY:new Uint8Array(6),doors:[{i:2,tx:2,ty:0,open:.5}],player:{x:70,y:90,aimWX:0,aimWY:1,moving:true,walkPh:1},holstered:false,npcs:[{x:15,y:20,T:{coat:"#aa9988"}}],zombies:[{x:50,y:90,r:14,T:{shape:"stalker"}}]};
  const cam={x:0,y:0,ox:400,oy:300},api={tile:64,iso:.5,objectById:id=>OBJECT_TYPES[id],floorMats:{deck:{base:"#25313a",alt:"#303b44"}},matIdAt:()=>"deck",windowSpanAt:()=>null};
  assert(!mode.active&&!mode.render(game,cam,api)&&created===0,"2D should not create WebGL");
  button.click();assert(mode.active&&button.textContent==="2D"&&created===1,"3D toggle did not activate");
  assert(mode.render(game,cam,api)&&uploads===2&&draws===2,"First 3D frame failed");
  assert(mode.render(game,cam,api)&&uploads===3&&draws===4,"Static map should be reused");
  game.solids=game.solids.slice();assert(mode.render(game,cam,api)&&uploads===5,"New level must rebuild static map");
  button.click();assert(!mode.active&&button.textContent==="3D"&&deleted===2&&detached===1&&loseCalls===1,"3D teardown failed");
  assert(!mode.render(game,cam,api),"2D should bypass WebGL");
  button.click();assert(mode.active&&mode.render(game,cam,api),"3D reactivation failed");
  surfaceEvents.webglcontextlost({preventDefault(){}});assert(!mode.active&&button.textContent==="3D","Context loss must restore 2D");
  return {objectTypes:Object.keys(OBJECT_TYPES).length,staticVertices:mesh.data.length/6,draws,uploads,toggleCycles:2};
}

const root=path.join(__dirname,'..','games','deadgrid-v42');
const modules=Object.fromEntries(["mesh3d.js","models3d.js","renderer3d.js","mode3d.js","install.js"].map(name=>[name,fs.readFileSync(path.join(root,'rendering','3d',name),'utf8')]));
console.log('DeadGrid 3D:',runChecks(fs.readFileSync(path.join(root,'game-template.txt'),'utf8'),modules,fs.readFileSync(path.join(root,'..','deadgrid-offline.html'),'utf8')));
