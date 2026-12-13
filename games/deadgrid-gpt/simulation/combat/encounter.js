"use strict";
// Renderer-independent optional combat session. The engine retains movement,
// collision and projectile ownership. No encounter is created or ticked in 2D.
const DeadgridCombat = (() => {
  function circleHit(x,y,dx,dy,e){
    const ox=x-e.x,oy=y-e.y,c=ox*ox+oy*oy-e.radius*e.radius;
    if(c<=0)return 0;
    const a=dx*dx+dy*dy;if(!a)return Infinity;
    const b=ox*dx+oy*dy,disc=b*b-a*c;if(disc<0)return Infinity;
    const t=(-b-Math.sqrt(disc))/a;return t>=0&&t<=1?t:Infinity;
  }
  function create(world,collision,round=1,def=DeadgridEncounterData.cargoYard,feedback=null,random=Math.random,loadout=null,createVitals=null){
    const base=DeadgridEncounterData.enemies[def.enemyId],fields=new Map();
    function field(radius){if(!fields.has(radius)){const f=DeadgridPursuit.create(world.map,collision,radius);f.rebuild(world.player.x,world.player.y);fields.set(radius,f);}return fields.get(radius);}
    const nav=field(base.radius);
    const pool=(def.spawnPools||[]).filter(p=>p.round<=round).at(-1)?.ids||[def.enemyId];
    let selected=loadout?.list[0]||null;
    function selectWeapon(id){if(!loadout)return;const next=loadout.get(id);if(next!==selected){selected=next;world.cooldown=Math.max(world.cooldown,.16);world.flash=0;world.spin=0;state.weaponId=next.id;}}
    function cycleWeapon(delta){if(loadout)selectWeapon(loadout.cycle(selected.id,delta).id);}
    const state={round,phase:"combat",total:Math.min(def.maxWave,def.firstWave+(round-1)*def.waveIncrement),spawned:0,kills:0,health:def.playerHp,maxHealth:def.playerHp,
      elapsed:0,hurt:0,enemies:[],portals:[],blood:[],bloodRevision:0,exit:{...def.exit,radius:def.exitRadius,active:false}};
    world.combat=state;
    if(selected)state.weaponId=selected.id;
    const vitals=createVitals?createVitals(state,loadout,def.sprint):null;
    function emit(kind,pos){if(feedback)try{feedback(kind,pos,world.player);}catch{}}
    function shotAngle(angle,spin,gait,weapon=selected,notify=true){
      const spread=weapon?.spread||def.weaponSpread;
      if(notify)emit(weapon?.sound||"shot",world.player);
      if(!spread)return angle;
      const half=(spread.baseDegrees+spread.sustainedDegrees*Math.max(0,Math.min(1,spin))+spread.movingDegrees*Math.max(0,Math.min(1,gait)))*Math.PI/180;
      return angle+(random()-random())*half;
    }
    let delay=def.initialDelay,navTimer=0,nextId=1,spawnIndex=0;
    nav.rebuild(world.player.x,world.player.y);
    if(!nav.reachable(state.exit.x,state.exit.y)){
      const spot=nav.fallback(world.player.x,world.player.y,0);
      if(!spot)throw Error("Encounter arena has no reachable exit");
      Object.assign(state.exit,spot);
    }
    function chooseSpawn(type){
      const nav=field(type.radius),p=world.player;
      const available=spot=>!state.portals.some(q=>Math.hypot(q.x-spot.x,q.y-spot.y)<45)&&!state.enemies.some(e=>Math.hypot(e.x-spot.x,e.y-spot.y)<30);
      for(let i=0;i<def.spawnPoints.length;i++){
        const spot=def.spawnPoints[spawnIndex++%def.spawnPoints.length];
        if(Math.hypot(spot.x-p.x,spot.y-p.y)>=def.minSpawnDistance&&nav.reachable(spot.x,spot.y)&&available(spot))return spot;
      }
      return nav.fallback(p.x,p.y,def.minSpawnDistance,available);
    }
    // Segment hits are sorted before damage; a projectile can never hit the
    // same enemy twice, even while it remains inside the collision circle.
    function trace(x,y,dx,dy,wallHit,projectile=null){
      if(state.phase!=="combat")return Infinity;
      const hits=[];
      for(const e of state.enemies){
        if(projectile?.hitIds?.includes(e.id))continue;
        const t=circleHit(x,y,dx,dy,e);
        if(t<wallHit&&t<=1)hits.push({e,t});
      }
      hits.sort((a,b)=>a.t-b.t);
      for(const {e:victim,t} of hits){
        victim.hp-=projectile?.damage??def.bulletDamage;victim.hit=.13;
        if(victim.hp>0&&projectile?.knockback){
          const type=DeadgridEncounterData.enemies[victim.type]||base;
          const vx=projectile.vx??dx,vy=projectile.vy??dy,len=Math.hypot(vx,vy)||1;
          const force=projectile.knockback*(1-(type.knockResist||0));
          victim.kx=(victim.kx||0)+vx/len*force;victim.ky=(victim.ky||0)+vy/len*force;
          const cap=Math.max(1,Math.hypot(victim.kx,victim.ky)/150);victim.kx/=cap;victim.ky/=cap;
          victim.recoil=Math.max(victim.recoil||0,Math.min(.12,force/1000));
        }
        if(victim.hp<=0){
          state.enemies.splice(state.enemies.indexOf(victim),1);state.kills++;
          const angle=dx||dy?Math.atan2(dy,dx):victim.angle||0;
          state.blood.push({x:victim.x,y:victim.y,angle,seed:((victim.id||0)*2654435761+round)>>>0,time:state.elapsed});
          if(state.blood.length>(def.maxBloodSplats||64))state.blood.shift();
          state.bloodRevision++;
        }
        if(!projectile||!projectile.pierce)return t;
        projectile.hitIds.push(victim.id);projectile.pierce--;
      }
      return Infinity;
    }
    function tick(dt){
      if(state.phase==="dead"||state.phase==="complete")return;
      state.elapsed+=dt;state.hurt=Math.max(0,state.hurt-dt);
      const p=world.player;
      if(state.phase==="exit"){
        // Let the last spawn rift finish collapsing after the exit unlocks.
        for(const q of state.portals)q.age+=dt;
        state.portals=state.portals.filter(q=>{if(q.age<q.warmup+q.collapse)return true;emit("riftCollapse",q);return false;});
        if(Math.hypot(p.x-state.exit.x,p.y-state.exit.y)<=state.exit.radius)state.phase="complete";
        return;
      }
      navTimer-=dt;if(navTimer<=0){for(const f of fields.values())f.rebuild(p.x,p.y);navTimer=.25;}
      delay-=dt;
      const pending=state.portals.filter(q=>!q.emerged).length;
      if(delay<=0&&state.spawned+pending<state.total&&state.enemies.length+pending<def.maxAlive){
        const type=DeadgridEncounterData.enemies[pool[(state.spawned+pending)%pool.length]]||base;
        const spot=chooseSpawn(type);
        if(spot){state.portals.push({...spot,type:type.id,id:nextId++,age:0,warmup:def.warmup,collapse:def.collapse,emerged:false});delay=def.spawnInterval;emit("riftCharge",spot);}else delay=.25;
      }
      for(const q of state.portals){
        q.age+=dt;
        if(!q.emerged&&q.age>=q.warmup){
          q.emerged=true;state.spawned++;emit("riftEmerge",q);
          const type=DeadgridEncounterData.enemies[q.type]||base;
          state.enemies.push({id:q.id,type:type.id,x:q.x,y:q.y,hp:type.hp,maxHp:type.hp,radius:type.radius,speed:type.speed,angle:0,walk:0,hit:0,attack:0,emerge:.25});
        }
      }
      state.portals=state.portals.filter(q=>{if(q.age<q.warmup+q.collapse)return true;emit("riftCollapse",q);return false;});
      for(const e of state.enemies){
        const type=DeadgridEncounterData.enemies[e.type]||base,nav=field(type.radius);
        e.recoil=Math.max(0,(e.recoil||0)-dt);e.hit=Math.max(0,e.hit-dt);e.attack=Math.max(0,e.attack-dt);e.emerge=Math.max(0,e.emerge-dt);
        // Apply damped impulses before pursuit and strike range tests.
        if(Math.abs(e.kx||0)+Math.abs(e.ky||0)>.1){
          const nx=e.x+(e.kx||0)*dt,ny=e.y+(e.ky||0)*dt;
          if(!collision.blocked(world.map,nx,e.y,e.radius))e.x=nx;else e.kx=0;
          if(!collision.blocked(world.map,e.x,ny,e.radius))e.y=ny;else e.ky=0;
          const decay=Math.exp(-13*dt);e.kx=(e.kx||0)*decay;e.ky=(e.ky||0)*decay;
        }
        const d=Math.hypot(p.x-e.x,p.y-e.y),reach=p.radius+e.radius+3;
        const inReach=()=>d<=reach&&!world.map.blocks.some(b=>collision.contact(e.x,e.y,p.x-e.x,p.y-e.y,b)<=1);
        // Wind up, strike once, recover. Dodge or cover can prevent damage.
        if((e.wind||0)>0){
          e.wind=Math.max(0,e.wind-dt);e.attackPose=-(1-e.wind/type.windup);
          if(e.wind===0){
            e.strike=type.strikeTime;e.attackPose=1;
            if(inReach()){state.health=Math.max(0,state.health-type.damage);state.hurt=.2;if(!state.health){state.phase="dead";break;}}
          }
          continue;
        }
        if((e.strike||0)>0){e.strike=Math.max(0,e.strike-dt);e.attackPose=e.strike/type.strikeTime;continue;}
        e.attackPose=0;
        if(inReach()){
          e.angle=Math.atan2(p.y-e.y,p.x-e.x);
          if(e.attack<=0&&e.emerge<=0){e.attack=type.attackInterval;e.wind=type.windup;}
          continue;
        }
        if(e.recoil>0)continue;
        const goal=nav.target(e.x,e.y,p.x,p.y);
        let dx=goal.x-e.x,dy=goal.y-e.y,mag=Math.hypot(dx,dy);if(mag<.001)continue;
        dx/=mag;dy/=mag;
        if(type.weave&&nav.clear(e.x,e.y,p.x,p.y)){const w=type.weave*Math.sin(e.walk*.62+e.id);const ox=dx;dx-=dy*w;dy+=ox*w;}
        for(const other of state.enemies)if(other!==e){
          const ax=e.x-other.x,ay=e.y-other.y,ad=Math.hypot(ax,ay);
          if(ad>0&&ad<e.radius+other.radius){const k=(1-ad/(e.radius+other.radius))*.25;dx+=ax/ad*k;dy+=ay/ad*k;}
        }
        const limp=1+(type.stagger||0)*Math.sin(e.walk*.63+e.id*1.73);
        const len=Math.hypot(dx,dy)||1,step=Math.min(mag,e.speed*limp*dt);
        const ox=e.x,oy=e.y,nx=ox+dx/len*step,ny=oy+dy/len*step;
        if(!collision.blocked(world.map,nx,oy,e.radius))e.x=nx;
        if(!collision.blocked(world.map,e.x,ny,e.radius))e.y=ny;
        const moved=Math.hypot(e.x-ox,e.y-oy);if(moved>.001){e.angle=Math.atan2(e.y-oy,e.x-ox);e.walk+=moved*.17;}
      }
      if(state.phase==="combat"&&state.spawned===state.total&&state.kills===state.total&&!state.portals.some(q=>!q.emerged)){
        state.exit.active=true;state.phase="exit";emit("exitOpen",state.exit);
      }
    }
    return {state,trace,tick,shotAngle,selectWeapon,cycleWeapon,vitals,reload:()=>vitals?.reload(selected?.id),get weapon(){return selected;}};
  }
  return {create,circleHit};
})();
