"use strict";

const Deadgrid = (() => {
  const arena = {
    width: 1536, height: 1280, tile: 64,
    spawn: { x: 384, y: 352 },
    // Industrial fixtures mounted on existing container roofs, no new collision obstacles.
    lamps: [
      {x: 276,y: 148,z: 68,radius: 245,phase: 0, flicker: false, cool: false},
      {x: 555,y: 135,z: 68,radius: 255,phase: 1.7, flicker: true, cool: false},
      {x: 148,y: 397,z: 62,radius: 225,phase: 4.1, flicker: false, cool: true},
      {x: 642,y: 429,z: 68,radius: 260,phase: 3.3, flicker: false, cool: false},
      {x: 823,y: 651,z: 68,radius: 280,phase: 6.7, flicker: true, cool: false},
      {x: 1135,y: 175,z: 72,radius: 265,phase: 2.2, flicker: false, cool: true},
      {x: 1230,y: 772,z: 68,radius: 270,phase: 5.1, flicker: true, cool: true},
      {x: 444,y: 833,z: 68,radius: 280,phase: 0.4, flicker: false, cool: false},
      {x: 572,y: 1043,z: 68,radius: 270,phase: 3.8, flicker: true, cool: false},
      {x: 1140,y: 1093,z: 68,radius: 285,phase: 0.8, flicker: false, cool: true},
    ],
    blocks: [
      { x: 96, y: 96, w: 192, h: 64, z: 44, kind: "container" },
      { x: 544, y: 80, w: 128, h: 64, z: 44, kind: "container" },
      { x: 96, y: 384, w: 64, h: 128, z: 38, kind: "container" },
      { x: 528, y: 416, w: 128, h: 64, z: 44, kind: "container" },
      { x: 256, y: 224, w: 48, h: 48, z: 25, kind: "crate" },
      { x: 455, y: 268, w: 40, h: 40, z: 25, kind: "crate" },
      { x: 320, y: 510, w: 44, h: 44, z: 25, kind: "crate" },
      { x: 890, y: 120, w: 256, h: 64, z: 48, kind: "container" },
      { x: 1280, y: 240, w: 64, h: 192, z: 48, kind: "container" },
      { x: 810, y: 470, w: 64, h: 192, z: 44, kind: "container" },
      { x: 1056, y: 480, w: 192, h: 64, z: 44, kind: "container" },
      { x: 1216, y: 760, w: 192, h: 64, z: 44, kind: "container" },
      { x: 200, y: 820, w: 256, h: 64, z: 44, kind: "container" },
      { x: 96, y: 1040, w: 64, h: 160, z: 44, kind: "container" },
      { x: 560, y: 1030, w: 192, h: 64, z: 44, kind: "container" },
      { x: 960, y: 1080, w: 192, h: 64, z: 44, kind: "container" },
      { x: 550, y: 720, w: 48, h: 48, z: 25, kind: "crate" },
      { x: 1130, y: 690, w: 48, h: 48, z: 25, kind: "crate" },
      { x: 1380, y: 1020, w: 48, h: 48, z: 25, kind: "crate" },
      { x: 380, y: 1120, w: 48, h: 48, z: 25, kind: "crate" },
      { x: 870, y: 890, w: 48, h: 48, z: 25, kind: "crate" },
    ],
  };

  const weapon = { interval: .075, speed: 1120, lifetime: .65, height: 23, muzzle: 38 };
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const project = (x, y, z = 0) => ({ x: x - y, y: (x + y) / 2 - z });
  const unproject = (x, y) => ({ x: y + x / 2, y: y - x / 2 });

  function createWorld(map = arena) {
    return {
      map,
      player: { ...map.spawn, radius: 12, speed: 174, angle: -Math.PI / 4, walk: 0, gait: 0, moveAngle: -Math.PI / 4 },
      bullets: [], impacts: [], dust: [], dustDistance: 0, cooldown: 0, flash: 0, spin: 0,
    };
  }

  function blocked(map, x, y, r) {
    return x < r || y < r || x > map.width - r || y > map.height - r ||
      map.blocks.some(b => {
        const dx = x - clamp(x, b.x, b.x + b.w);
        const dy = y - clamp(y, b.y, b.y + b.h);
        return dx * dx + dy * dy < r * r;
      });
  }

  // A segment against a rectangle returns its first point of contact as a fraction.
  function contact(x, y, dx, dy, b) {
    let first = 0;
    let last = 1;
    for (const [start, delta, min, max] of [[x, dx, b.x, b.x + b.w], [y, dy, b.y, b.y + b.h]]) {
      if (delta === 0) {
        if (start < min || start > max) return Infinity;
        continue;
      }
      const a = (min - start) / delta;
      const c = (max - start) / delta;
      first = Math.max(first, Math.min(a, c));
      last = Math.min(last, Math.max(a, c));
      if (first > last) return Infinity;
    }
    return first;
  }

  function step(world, input, dt, encounter = null) {
    const { map, player } = world;
    const oldX = player.x, oldY = player.y;
    const move = unproject(input.x, input.y);
    const magnitude = Math.min(1, Math.hypot(input.x, input.y));
    const vitals=encounter?.vitals;
    const multiplier=vitals?vitals.movement(input.sprint,magnitude>.001):1;
    const distance = player.speed * multiplier * dt * magnitude / (Math.hypot(move.x, move.y) || 1);
    const x = player.x + move.x * distance;
    const y = player.y + move.y * distance;
    if (!blocked(map, x, player.y, player.radius)) player.x = x;
    if (!blocked(map, player.x, y, player.radius)) player.y = y;

    const moved = Math.hypot(player.x - oldX, player.y - oldY);
    if(vitals){vitals.finishMovement(moved,dt);vitals.tick(dt);}
    player.gait += ((moved > .001 ? 1 : 0) - player.gait) * (1 - Math.exp(-18 * dt));
    if (moved > .001) {
      player.moveAngle = Math.atan2(player.y - oldY, player.x - oldX);
      player.walk += moved * .16;
      world.dustDistance += moved;
      if (world.dustDistance >= 17) {
        world.dustDistance %= 17;
        const a = player.moveAngle, side = Math.sin(player.walk) * 4;
        world.dust.push({ x: oldX - Math.cos(a) * 5 - Math.sin(a) * side,
          y: oldY - Math.sin(a) * 5 + Math.cos(a) * side,
          vx: -Math.cos(a) * 9, vy: -Math.sin(a) * 9, life: .48 });
        if (world.dust.length > 32) world.dust.shift();
      }
    } else world.dustDistance = 0;
    world.dust = world.dust.filter(p => {
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      return p.life > 0;
    });
    const aim = input.aim;
    if (input.aimDirection) {
      player.angle = Math.atan2(input.aimDirection.y, input.aimDirection.x);
    } else if (aim && (aim.x !== player.x || aim.y !== player.y)) {
      player.angle = Math.atan2(aim.y - player.y, aim.x - player.x);
    }
    world.spin += ((input.fire ? 1 : 0) - world.spin) * (1 - Math.exp(-14 * dt));
    world.cooldown = Math.max(0, world.cooldown - dt);
    world.flash = Math.max(0, world.flash - dt);
    if (input.fire && world.cooldown === 0 && (!vitals||vitals.consume(encounter.weapon?.id))) {
      const equipped=encounter?.weapon||weapon;
      const mx=Math.cos(player.angle)*equipped.muzzle,my=Math.sin(player.angle)*equipped.muzzle;
      const wallHit=Math.min(...map.blocks.map(b=>contact(player.x,player.y,mx,my,b)));
      const count=equipped.pellets||1;
      for(let i=0;i<count;i++){
        const angle=encounter?encounter.shotAngle(player.angle,world.spin,player.gait,equipped,i===0):player.angle;
        const shot={x:player.x+mx,y:player.y+my,vx:Math.cos(angle)*equipped.speed,vy:Math.sin(angle)*equipped.speed,life:equipped.lifetime,travelled:0};
        if(encounter){shot.damage=equipped.damage;shot.pierce=equipped.pierce||0;shot.hitIds=[];shot.style=equipped.id;shot.knockback=equipped.knockback||0;}
        const hit=encounter?Math.min(wallHit,encounter.trace(player.x,player.y,mx,my,wallHit,shot)):wallHit;
        if(hit<=1)world.impacts.push({x:player.x+mx*hit,y:player.y+my*hit,life:.14});
        else if(shot.x>0&&shot.y>0&&shot.x<map.width&&shot.y<map.height)world.bullets.push(shot);
      }
      world.cooldown=equipped.interval;
      world.flash=.045;
    }

    world.impacts = world.impacts.filter(spark => (spark.life -= dt) > 0);
    world.bullets = world.bullets.filter(bullet => {
      const travel = Math.min(dt, bullet.life);
      const dx = bullet.vx * travel;
      const dy = bullet.vy * travel;
      const wallHit = Math.min(...map.blocks.map(b => contact(bullet.x, bullet.y, dx, dy, b)));
      const hit = encounter ? Math.min(wallHit, encounter.trace(bullet.x, bullet.y, dx, dy, wallHit, bullet)) : wallHit;
      const nextX = bullet.x + dx;
      const nextY = bullet.y + dy;
      if (hit <= 1) {
        world.impacts.push({ x: bullet.x + dx * hit, y: bullet.y + dy * hit, life: .14 });
        return false;
      }
      bullet.travelled += Math.hypot(dx, dy);
      bullet.x = nextX;
      bullet.y = nextY;
      bullet.life -= dt;
      return bullet.life > 0 && nextX > 0 && nextY > 0 && nextX < map.width && nextY < map.height;
    });
  }

  function createCamera(player) {
    const camera = { ...project(player.x, player.y), width: 0, height: 0, zoom: 1, shakeX: 0, shakeY: 0 };
    let lastHealth=null, remaining=0, cooldown=0;
    const duration=.18, interval=.65, amplitude=3.5;
    camera.impact = (dt,health,enabled=true) => {
      cooldown=Math.max(0,cooldown-dt);
      remaining=Math.max(0,remaining-dt);
      if(enabled && lastHealth!==null && health<lastHealth && cooldown===0){
        remaining=duration;cooldown=interval;
      }
      lastHealth=health;
      if(!enabled)remaining=0;
      const age=duration-remaining, strength=amplitude*(remaining/duration)**2;
      camera.shakeX=Math.sin(age*92)*strength/camera.zoom;
      camera.shakeY=Math.sin(age*113+1.1)*strength*.65/camera.zoom;
    };
    camera.follow = (target, dt) => {
      const point = project(target.x, target.y);
      const blend = 1 - Math.exp(-13 * dt);
      camera.x += (point.x - camera.x) * blend;
      camera.y += (point.y - camera.y) * blend;
    };
    camera.toScreen = (x, y, z = 0) => {
      const point = project(x, y, z);
      return {
        x: (point.x - camera.x - camera.shakeX) * camera.zoom + camera.width / 2,
        y: (point.y - camera.y - camera.shakeY) * camera.zoom + camera.height / 2,
      };
    };
    camera.toWorld = (x, y, z = 0) => unproject(
      (x - camera.width / 2) / camera.zoom + camera.x + camera.shakeX,
      (y - camera.height / 2) / camera.zoom + camera.y + camera.shakeY + z,
    );
    return camera;
  }

  return { createWorld, createCamera, step, unproject, weapon, collision: {blocked,contact} };
})();
