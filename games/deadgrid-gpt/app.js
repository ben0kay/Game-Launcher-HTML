"use strict";

const canvas = document.querySelector("#game-canvas");
const ctx = canvas.getContext("2d");
const keys = new Set();
const moveKeys = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight", "Space", "ShiftRight"]);
const sticks = { move: null, aim: null };
let world = Deadgrid.createWorld();
let camera = Deadgrid.createCamera(world.player);
let cursor = null;
let mouseDown = false;
let touchSprint=false;
const sprintButton=document.querySelector("#sprint"),reloadButton=document.querySelector("#reload");
sprintButton.addEventListener("pointerdown",e=>{if(!playing||!encounter)return;e.preventDefault();touchSprint=true;sprintButton.setPointerCapture?.(e.pointerId);});
for(const event of ["pointerup","pointercancel","lostpointercapture"])sprintButton.addEventListener(event,()=>{touchSprint=false;});
reloadButton.addEventListener("click",()=>{if(playing&&encounter){encounter.reload();canvas.focus({preventScroll:true});}});
let ratio = 1;
let frameId = null;
let playing = false;
let lastTime = null;
let accumulator = 0;
const tick = 1 / 120;
const reducedMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)");
let encounter = null;
const combatAudio = DeadgridAudio.create();
const soundButton = document.querySelector("#sound");
soundButton.addEventListener("click", () => {
  combatAudio.setMuted(!combatAudio.muted);
  soundButton.textContent = combatAudio.muted ? "Sound off" : "Sound on";
  soundButton.setAttribute("aria-pressed", String(!combatAudio.muted));
  canvas.focus({preventScroll:true});
});
const combatHud = DeadgridCombatHud.create(document.querySelector("#combat-hud"),document.querySelector("#vitals"));
const loadoutHud=DeadgridLoadoutHud.create(document.querySelector("#loadout"),DeadgridWeapons,id=>{if(playing&&encounter){encounter.selectWeapon(id);loadoutHud.update(encounter.state.weaponId);canvas.focus({preventScroll:true});}});
function cycleWeapon(delta){if(playing&&encounter){encounter.cycleWeapon(delta);loadoutHud.update(encounter.state.weaponId);}}
let renderer=null;
const menu = DeadgridMainMenu.create(document.querySelector("#title-screen"), DeadgridReleases, startGame);
function stopFrames(){
  if(frameId!==null)cancelAnimationFrame(frameId);
  frameId=null;lastTime=null;accumulator=0;clearInput();
}
function startFrames(){if(playing&&!document.hidden&&frameId===null)frameId=requestAnimationFrame(frame);}
function startGame(){
  if(playing)return;
  menu.setError("");
  try{
    renderer=DeadgridRenderer3D.create(canvas,renderFailed);
    playing=true;menu.setOpen(false);combatAudio.setEnabled(true);
    resetScene(1);startFrames();
  }catch(error){renderFailed(error.message);}
}
function showMenu(){
  playing=false;stopFrames();combatAudio.setEnabled(false);
  const old=renderer;renderer=null;if(old)old.destroy();
  encounter=null;world=Deadgrid.createWorld();camera=Deadgrid.createCamera(world.player);
  sprintButton.hidden=true;reloadButton.hidden=true;
  loadoutHud.update(null);combatHud.update(null);
  menu.setOpen(true);
}
function renderFailed(message){
  showMenu();
  menu.setError("3D unavailable: "+(message||"WebGL error")+". Try Deploy again or enable hardware acceleration.");
}
document.querySelector("#open-menu").addEventListener("click",showMenu);

function resize() {
  const rect = canvas.getBoundingClientRect();
  ratio = Math.min(window.devicePixelRatio || 1, 2);
  camera.width = rect.width;
  camera.height = rect.height;
  camera.zoom = Math.min(1, Math.max(.5, rect.width / 850));
  canvas.width = Math.round(rect.width * ratio);
  canvas.height = Math.round(rect.height * ratio);
}

function clearInput() {
  keys.clear();
  sticks.move = null;
  sticks.aim = null;
  cursor = null;
  mouseDown = false;
  touchSprint=false;
}

function position(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

window.addEventListener("keydown", event => {
  if(playing&&event.code==="Escape"){event.preventDefault();showMenu();return;}
  if(playing&&encounter&&/^Digit[123]$/.test(event.code)){event.preventDefault();encounter.selectWeapon(DeadgridWeapons.list[Number(event.code.slice(-1))-1].id);loadoutHud.update(encounter.state.weaponId);return;}
  if(playing&&encounter&&event.code==="KeyR"){event.preventDefault();if(!event.repeat)encounter.reload();return;}
  if (!playing || !moveKeys.has(event.code) || event.target.closest?.("a, button")) return;
  event.preventDefault();
  keys.add(event.code);
  if (event.code === "Space" && !event.repeat) combatAudio.unlock();
});
window.addEventListener("keyup", event => keys.delete(event.code));
canvas.addEventListener("wheel",event=>{if(!playing||!encounter||!event.deltaY)return;event.preventDefault();cycleWeapon(event.deltaY>0?1:-1);},{passive:false});
window.addEventListener("blur", clearInput);
canvas.addEventListener("pointerdown", event => {
  if (!playing || event.button !== 0) return;
  combatAudio.unlock();
  const point = position(event);
  if (event.pointerType === "mouse") {
    cursor = point;
    mouseDown = true;
    canvas.focus({ preventScroll: true });
  } else {
    const role = point.x < camera.width / 2 ? "move" : "aim";
    if (sticks[role]) return;
    cursor = null;
    sticks[role] = { id: event.pointerId, ...point, dx: 0, dy: 0 };
  }
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove", event => {
  const point = position(event);
  if (event.pointerType === "mouse") {
    cursor = point;
    return;
  }
  const stick = Object.values(sticks).find(control => control?.id === event.pointerId);
  if (!stick) return;
  const dx = point.x - stick.x;
  const dy = point.y - stick.y;
  const scale = Math.max(44, Math.hypot(dx, dy));
  stick.dx = dx / scale;
  stick.dy = dy / scale;
});
function releasePointer(event) {
  if (event.pointerType === "mouse") mouseDown = false;
  for (const role of Object.keys(sticks)) {
    if (sticks[role]?.id === event.pointerId) sticks[role] = null;
  }
}
for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
  canvas.addEventListener(type, releasePointer);
}
canvas.addEventListener("pointerleave", event => {
  if (event.pointerType === "mouse") cursor = null;
});

function resetScene(round = 1) {
  const retained=round>1?encounter?.state.weaponId:null;
  combatAudio.stopAll();
  world = Deadgrid.createWorld();
  camera = Deadgrid.createCamera(world.player);
  encounter = DeadgridCombat.create(world, Deadgrid.collision, round, DeadgridEncounterData.cargoYard, combatAudio.play, Math.random, DeadgridWeapons, DeadgridVitals.create);
  camera.impact(0,encounter.state.health);
  sprintButton.hidden=!encounter;reloadButton.hidden=!encounter;
  if(retained&&encounter)encounter.selectWeapon(retained);
  loadoutHud.update(encounter?.state.weaponId);
  combatHud.update(encounter?.state);
  clearInput();
  resize();
  if(playing)canvas.focus({ preventScroll: true });
}
document.querySelector("#reset").addEventListener("click", () => {if(playing)resetScene(encounter.state.round);});

function sampleInput() {
  const { move, aim } = sticks;
  const x = move?.dx ?? (Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft")));
  const y = move?.dy ?? (Number(keys.has("KeyS") || keys.has("ArrowDown")) - Number(keys.has("KeyW") || keys.has("ArrowUp")));
  if (aim && Math.hypot(aim.dx, aim.dy) > .14) {
    return { x, y, sprint:keys.has("ShiftRight")||touchSprint, aimDirection: Deadgrid.unproject(aim.dx, aim.dy), fire: true };
  }
  return {
    x, y, sprint:keys.has("ShiftRight")||touchSprint,
    aim: cursor && camera.toWorld(cursor.x, cursor.y, encounter.weapon.height),
    fire: mouseDown || keys.has("Space"),
  };
}

function frame(time) {
  frameId=null;
  if(!playing||document.hidden)return;
  accumulator += lastTime === null ? 0 : Math.min((time - lastTime) / 1000, .05);
  lastTime = time;
  while (accumulator >= tick) {
    if (encounter.state.phase !== "dead") {
      Deadgrid.step(world, sampleInput(), tick, encounter);
      encounter.tick(tick);
      if (encounter.state.phase === "complete") resetScene(encounter.state.round + 1);
      camera.follow(world.player, tick);
    }
    camera.impact(tick,encounter.state.health,!reducedMotion?.matches);
    accumulator -= tick;
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  try{renderer.draw(world,camera,encounter.weapon);}catch(error){renderFailed(error.message);return;}
  if(!playing)return;
  ctx.clearRect(0, 0, camera.width, camera.height);
  drawDeadgridControls(ctx, Object.values(sticks), cursor);
  combatHud.update(encounter.state);
  combatHud.overlay(ctx, encounter.state, camera, world.player);
  startFrames();
}

document.addEventListener("visibilitychange", () => {
  combatAudio.setVisible(!document.hidden);
  if(document.hidden)stopFrames();else startFrames();
});
new ResizeObserver(resize).observe(canvas);
resize();
menu.setOpen(true);
