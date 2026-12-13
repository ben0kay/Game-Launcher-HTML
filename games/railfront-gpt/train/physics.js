'use strict';
(function(R){
 const STEP=1/60,START_SECONDS=2.5,approach=(v,target,amount)=>v<target?Math.min(target,v+amount):Math.max(target,v-amount);
 function toggleEngine(t){
  if(t.engine==='off'){t.engine='starting';t.startRemaining=START_SECONDS;t.throttle=0;}
  else{t.engine='off';t.startRemaining=0;t.throttle=0;}
 }
 function setThrottle(t,n){if(Number.isFinite(n))t.throttle=R.clamp(Math.round(n),0,8);}
 function setBrake(t,n){if(Number.isFinite(n))t.brake=R.clamp(Math.round(n*20)/20,0,1);}
 function targets(t){
  const c=t.consist,v=t.speed,remaining=R.route.definition.end-c.frontOverhang-2-t.distance;
  // Use conservative service-brake distance with time for brake buildup.
  const safeDecel=Math.max(.15,c.brakeEffort/c.mass*.75-9.81*.008);
  t.endProtection=t.endProtection||remaining<=Math.max(8,v*v/(2*safeDecel)+v*2.5+8);
  const brake=t.endProtection?1:t.brake;
  const enabled=t.engine==='running'&&brake<.05&&!t.endProtection;
  const governor=R.clamp((c.maxSpeed-v)/2,0,1);
  const traction=enabled?(t.throttle/8)*Math.min(c.tractiveEffort,c.power/Math.max(1,v))*governor:0;
  return {brake,traction};
 }
 function step(t,dt=STEP){
  if(!Number.isFinite(dt)||dt<=0||dt>.1)return;
  R.accessories.step(t,dt);
  if(t.engine==='starting'){t.startRemaining=Math.max(0,t.startRemaining-dt);if(t.startRemaining<=1e-6){t.engine='running';t.startRemaining=0;}}
  const c=t.consist,goal=targets(t),old=t.speed;
  t.brakeApplied=approach(t.brakeApplied,goal.brake,dt*.65);
  t.traction=approach(t.traction,goal.traction,dt*c.tractiveEffort*(goal.traction<t.traction?2:.18));
  const resistance=c.rollingForce+c.dragCoefficient*old*old;
  const braking=c.brakeEffort*t.brakeApplied;
  const grade=R.train.pose(t).grade;
  const force=t.traction-resistance-braking-c.mass*9.81*grade/Math.hypot(1,grade);
  t.speed=R.clamp(old+force/c.mass*dt,0,c.maxSpeed);
  t.distance+=(old+t.speed)*.5*dt;
  const limit=R.route.definition.end-c.frontOverhang-2;
  if(t.distance>=limit){t.distance=limit;t.speed=0;t.traction=0;t.endProtection=true;}
  t.acceleration=(t.speed-old)/dt;
 }
 function active(t){
  const goal=targets(t);
  const grade=R.train.pose(t).grade, downhill=grade<0&&-t.consist.mass*9.81*grade>t.consist.rollingForce+t.consist.brakeEffort*t.brakeApplied;
  return R.accessories.active(t)||t.engine==='starting'||t.speed>0||downhill||Math.abs(goal.brake-t.brakeApplied)>1e-6||Math.abs(goal.traction-t.traction)>1e-4;
 }
 function clock(){
  let last=null,acc=0;
  return {reset(){last=null;acc=0;},advance(t,ms){if(last===null){last=ms;return 0;}acc+=R.clamp((ms-last)/1000,0,.25);last=ms;let count=0;while(acc+1e-9>=STEP){step(t);acc-=STEP;count++;}return count;}};
 }
 R.physics={STEP,START_SECONDS,step,active,clock,toggleEngine,setThrottle,setBrake};
})(globalThis.Rail);
