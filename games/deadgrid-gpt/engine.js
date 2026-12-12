"use strict";

const Deadgrid = (() => {
  const arena = {
    width: 768, height: 640, tile: 64,
    spawn: { x: 384, y: 352 },
    blocks: [
      { x: 96, y: 96, w: 192, h: 64, z: 44, kind: "container" },
      { x: 544, y: 80, w: 128, h: 64, z: 44, kind: "container" },
      { x: 96, y: 384, w: 64, h: 128, z: 38, kind: "container" },
      { x: 528, y: 416, w: 128, h: 64, z: 44, kind: "container" },
      { x: 256, y: 224, w: 48, h: 48, z: 25, kind: "crate" },
      { x: 455, y: 268, w: 40, h: 40, z: 25, kind: "crate" },
      { x: 320, y: 510, w: 44, h: 44, z: 25, kind: "crate" },
    ],
  };

  const weapon = { interval: .16, speed: 660, lifetime: .85, height: 13 };
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const project = (x, y, z = 0) => ({ x: x - y, y: (x + y) / 2 - z });
  const unproject = (x, y) => ({ x: y + x / 2, y: y - x / 2 });

  function createWorld(map = arena) {
    return {
      map,
      player: { ...map.spawn, radius: 12, speed: 174, angle: -Math.PI / 4 },
      bullets: [], impacts: [], cooldown: 0, flash: 0,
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

  function step(world, input, dt) {
    const { map, player } = world;
    const move = unproject(input.x, input.y);
    const magnitude = Math.min(1, Math.hypot(input.x, input.y));
    const distance = player.speed * dt * magnitude / (Math.hypot(move.x, move.y) || 1);
    const x = player.x + move.x * distance;
    const y = player.y + move.y * distance;
    if (!blocked(map, x, player.y, player.radius)) player.x = x;
    if (!blocked(map, player.x, y, player.radius)) player.y = y;

    const aim = input.aim;
    if (input.aimDirection) {
      player.angle = Math.atan2(input.aimDirection.y, input.aimDirection.x);
    } else if (aim && (aim.x !== player.x || aim.y !== player.y)) {
      player.angle = Math.atan2(aim.y - player.y, aim.x - player.x);
    }
    world.cooldown = Math.max(0, world.cooldown - dt);
    world.flash = Math.max(0, world.flash - dt);
    if (input.fire && world.cooldown === 0) {
      const vx = Math.cos(player.angle) * weapon.speed;
      const vy = Math.sin(player.angle) * weapon.speed;
      world.bullets.push({ x: player.x, y: player.y, vx, vy, life: weapon.lifetime });
      world.cooldown = weapon.interval;
      world.flash = .055;
    }

    world.impacts = world.impacts.filter(spark => (spark.life -= dt) > 0);
    world.bullets = world.bullets.filter(bullet => {
      const travel = Math.min(dt, bullet.life);
      const dx = bullet.vx * travel;
      const dy = bullet.vy * travel;
      const hit = Math.min(...map.blocks.map(b => contact(bullet.x, bullet.y, dx, dy, b)));
      const nextX = bullet.x + dx;
      const nextY = bullet.y + dy;
      if (hit <= 1) {
        world.impacts.push({ x: bullet.x + dx * hit, y: bullet.y + dy * hit, life: .14 });
        return false;
      }
      bullet.x = nextX;
      bullet.y = nextY;
      bullet.life -= dt;
      return bullet.life > 0 && nextX > 0 && nextY > 0 && nextX < map.width && nextY < map.height;
    });
  }

  function createCamera(player) {
    const camera = { ...project(player.x, player.y), width: 0, height: 0, zoom: 1 };
    camera.follow = (target, dt) => {
      const point = project(target.x, target.y);
      const blend = 1 - Math.exp(-13 * dt);
      camera.x += (point.x - camera.x) * blend;
      camera.y += (point.y - camera.y) * blend;
    };
    camera.toScreen = (x, y, z = 0) => {
      const point = project(x, y, z);
      return {
        x: (point.x - camera.x) * camera.zoom + camera.width / 2,
        y: (point.y - camera.y) * camera.zoom + camera.height / 2,
      };
    };
    camera.toWorld = (x, y, z = 0) => unproject(
      (x - camera.width / 2) / camera.zoom + camera.x,
      (y - camera.height / 2) / camera.zoom + camera.y + z,
    );
    return camera;
  }

  return { createWorld, createCamera, step, unproject, weapon };
})();
