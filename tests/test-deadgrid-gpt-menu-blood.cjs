'use strict';
const fs=require('node:fs'),path=require('node:path');
function runMenuChecks(files){
  const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
  const load=(key,name,deps={})=>new Function(...Object.keys(deps),files[key]+"\nreturn "+name+";")(...Object.values(deps));
  for(const [k,s] of Object.entries(files))if(k.endsWith(".js"))new Function(s);
  const D=load("engine.js","Deadgrid"),DeadgridEncounterData=load("content/encounters.js","DeadgridEncounterData"),DeadgridPursuit=load("simulation/combat/pursuit.js","DeadgridPursuit"),C=load("simulation/combat/encounter.js","DeadgridCombat",{DeadgridEncounterData,DeadgridPursuit});
  const world=D.createWorld(),combat=C.create(world,D.collision),s=combat.state;
  const e={id:777,x:444,y:352,hp:60,radius:12,angle:0};
  s.enemies.push(e);
  combat.trace(400,352,70,0,Infinity);combat.trace(400,352,70,0,Infinity);
  assert(s.blood.length===0,"Nonlethal hit left a death splat");
  combat.trace(400,352,70,0,Infinity);assert(s.blood.length===1&&s.bloodRevision===1&&s.kills===1,"Death did not record splat");
  combat.trace(400,352,70,0,Infinity);assert(s.blood.length===1,"Duplicate blood");
  const M=load("rendering/3d/mesh.js","DeadgridMesh3D"),B=load("rendering/3d/blood.js","DeadgridBlood3D");
  const mesh=new M.Mesh(),fx=new M.Mesh(),cam=D.createCamera(world.player);cam.width=800;cam.height=600;
  const snapshot=JSON.stringify(world);B.ground(mesh,world);B.burst(fx,world,cam);
  assert(mesh.data.length>0&&fx.data.length>0&&[...mesh.data,...fx.data].every(Number.isFinite),"Blood geometry invalid");
  const first=mesh.data.slice();B.ground(mesh,world);assert(JSON.stringify(first)===JSON.stringify(mesh.data),"Decals flicker");
  assert(snapshot===JSON.stringify(world),"Blood renderer mutated simulation");
  s.elapsed+=1;fx.clear();B.burst(fx,world,cam);assert(fx.data.length===0,"Death burst persists");
  B.ground(mesh,world);assert(mesh.data.length===first.length,"Ground splat disappeared");
  assert(!D.createWorld().combat,"Fresh world has stale decals");
  const capped=C.create(D.createWorld(),D.collision,1,{...DeadgridEncounterData.cargoYard,maxBloodSplats:2});
  for(let i=0;i<4;i++){capped.state.enemies.push({id:i,x:400,y:352,hp:20,radius:12});capped.trace(400,352,1,0,Infinity);}
  assert(capped.state.blood.length===2&&capped.state.bloodRevision===4,"Decal bound failed");
  const releases=load("content/releases.js","DeadgridReleases");
  assert(releases.length&&files["index.html"].includes("content/releases.js?v="+releases[0].version),"Release cache version mismatch");
  assert(new Set(releases.map(r=>r.version)).size===releases.length,"Duplicate version");
  // Run the actual app against lightweight DOM/RAF and render/audio stubs.
  let focused=null,frames=0,rafId=0,draw3D=0,audioOn=false,active=false,fail=false,onLost;
  const queued=new Map(),selectors=new Map(),listeners={},bodyClasses=new Set();
  function node(){return {hidden:false,inert:false,textContent:"",children:[],events:{},addEventListener(k,fn){this.events[k]=fn;},setAttribute(){},append(...nodes){this.children.push(...nodes);},focus(){focused=this;},querySelector(k){return select(k);},getBoundingClientRect(){return {width:800,height:600,left:0,top:0};},getContext(){return {setTransform(){},clearRect(){}};}};}
  function select(k){if(!selectors.has(k))selectors.set(k,node());return selectors.get(k);}
  const header=node(),main=node(),footer=node();
  const document={hidden:false,body:{classList:{toggle(k,v){if(v)bodyClasses.add(k);else bodyClasses.delete(k);}}},querySelector:select,querySelectorAll:()=>[header,main,footer],createElement:node,addEventListener(k,fn){listeners[k]=fn;}};
  const window={devicePixelRatio:1,addEventListener(k,fn){listeners[k]=fn;}};
  const menu=load("ui/main-menu.js","DeadgridMainMenu",{document});
  const audio={muted:false,setMuted(v){this.muted=v;},setEnabled(v){audioOn=v;},stopAll(){},unlock(){},setVisible(){},play(){}};
  const factory={create(c,lost){if(fail)throw Error("WebGL unavailable");active=true;onLost=lost;return {draw(){draw3D++;},destroy(){active=false;}};}};
  const deps={document,window,Deadgrid:D,DeadgridCombat:C,DeadgridEncounterData,DeadgridReleases:releases,DeadgridMainMenu:menu,DeadgridWeapons:load("content/weapons.js","DeadgridWeapons"),DeadgridVitals:load("simulation/combat/vitals.js","DeadgridVitals"),DeadgridLoadoutHud:{create(){return {update(){}};}},
    DeadgridRenderer3D:factory,
    DeadgridAudio:{create(){return audio;}},DeadgridCombatHud:{create(){return {update(){},overlay(){}};}},
    ResizeObserver:class{observe(){}},requestAnimationFrame(fn){frames++;queued.set(++rafId,fn);return rafId;},cancelAnimationFrame(id){queued.delete(id);},
    drawDeadgridControls(){}};
  const app=new Function(...Object.keys(deps),files["app.js"]+"\nreturn {get playing(){return playing;},get world(){return world;}};")(...Object.values(deps));
  assert(!app.playing&&queued.size===0&&header.inert&&bodyClasses.has("menu-open"),"Menu did not suspend gameplay");
  assert(select("[data-release-version]").textContent.startsWith("v"+releases[0].version)&&select("[data-release-history]").children.length===releases.length,"Menu release text missing");
  select("#start-combat").events.click();assert(app.playing&&active&&audioOn&&app.world.combat&&queued.size===1&&!header.inert,"3D deployment failed");
  const [id,fn]=queued.entries().next().value;queued.delete(id);fn(1000);
  assert(draw3D===1&&queued.size===1,"Combat frame loop failed");
  select("#open-menu").events.click();assert(!app.playing&&!active&&!audioOn&&!app.world.combat&&queued.size===0,"Return to menu leaked activity");
  fail=true;select("#start-combat").events.click();assert(!app.playing&&!active&&queued.size===0&&select("#deploy-error").textContent.includes("WebGL"),"No error handling");
  fail=false;select("#start-combat").events.click();assert(app.playing&&active&&queued.size===1,"Retry failed");
  onLost("WebGL context lost");assert(!app.playing&&!active&&queued.size===0,"Context loss failed");
  select("#start-combat").events.click();assert(app.playing&&active&&queued.size===1,"Redeploy failed");
  assert(!files["index.html"].includes("start-training")&&!files["index.html"].includes("view-mode"),"Legacy UI remains");
  document.hidden=true;listeners.visibilitychange();assert(queued.size===0,"Hidden game still running");
  document.hidden=false;listeners.visibilitychange();listeners.visibilitychange();assert(queued.size===1,"Duplicate RAF");
  listeners.keydown({code:"Escape",preventDefault(){}});assert(!app.playing&&queued.size===0&&focused===select("#start-combat"),"Escape menu failed");
  return {release:releases[0].version,decals:1,groundVertices:first.length/7,menuFrames:frames,deployLifecycle:true};
}
const root=path.join(__dirname,'..','games','deadgrid-gpt');
const files=Object.fromEntries(["engine.js","app.js","index.html","content/encounters.js","simulation/combat/pursuit.js","simulation/combat/encounter.js","rendering/3d/combat-models.js","rendering/3d/renderer.js","rendering/3d/mesh.js","rendering/3d/models.js","ui/combat-hud.js","audio/combat-audio.js","rendering/3d/blood.js","content/releases.js","ui/main-menu.js","content/weapons.js","simulation/combat/vitals.js"].map(f=>[f,fs.readFileSync(path.join(root,f),'utf8')]));
console.log('Deadgrid GPT menu and decals:',runMenuChecks(files));
