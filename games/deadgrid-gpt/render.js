"use strict";

function drawDeadgrid(ctx, world, camera, sticks, cursor) {
  const { width, height } = camera;
  const { map, player } = world;
  const screen = camera.toScreen;
  const zoom = camera.zoom;

  function polygon(points, color, edge) {
    ctx.beginPath();
    points.forEach((point, index) => {
      const p = screen(...point);
      if (index === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.stroke();
    }
  }

  function slab(x, y, w, h, z, fill, edge) {
    polygon([[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]], fill, edge);
  }

  function line(a, b, color, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function oval(x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawBlock({ x, y, w, h, z, kind }) {
    const crate = kind === "crate";
    slab(x + 8, y + 9, w + 5, h + 5, 0, "#1a2023");
    polygon([[x, y + h], [x + w, y + h], [x + w, y + h, z], [x, y + h, z]],
      crate ? "#5a4c3a" : "#344d4d", "#202c2e");
    polygon([[x + w, y], [x + w, y + h], [x + w, y + h, z], [x + w, y, z]],
      crate ? "#3d352b" : "#263a3d", "#202c2e");
    slab(x, y, w, h, z, crate ? "#8c7956" : "#597372", "#141f21");
    for (let rib = 12; rib < w - 5; rib += crate ? 18 : 14) {
      line(screen(x + rib, y + h, 5), screen(x + rib, y + h, z - 4), "#1e2b2d", 2 * zoom);
    }
    slab(x + 4, y + 4, w - 8, h - 8, z, crate ? "#7b684a" : "#506764");
  }

  function drawPlayer() {
    const { x, y, angle } = player;
    const p = screen(x, y);
    const body = screen(x, y, Deadgrid.weapon.height);
    const direction = (distance, height) => screen(
      x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, height,
    );
    oval(p.x + 4 * zoom, p.y + 2 * zoom, 16 * zoom, 8 * zoom, "#0e191e");
    oval(body.x, body.y + 3 * zoom, 13 * zoom, 10 * zoom, "#31544e");
    line(body, direction(25, Deadgrid.weapon.height), "#141f23", 7 * zoom);
    line(direction(12, Deadgrid.weapon.height), direction(25, Deadgrid.weapon.height), "#b6c7b8", 3 * zoom);
    oval(body.x, body.y - 4 * zoom, 8 * zoom, 7 * zoom, "#92d5bd");
    if (world.flash > 0) {
      const tip = direction(28, Deadgrid.weapon.height);
      oval(tip.x, tip.y, 4 * zoom, 3 * zoom, "#ffd17b");
    }
  }

  ctx.fillStyle = "#10171b";
  ctx.fillRect(0, 0, width, height);
  ctx.lineWidth = 1;
  slab(0, 0, map.width, map.height, 0, "#2a363b", "#71827c");
  for (let x = 0; x < map.width; x += map.tile) {
    for (let y = 0; y < map.height; y += map.tile) {
      slab(x, y, Math.min(map.tile, map.width - x), Math.min(map.tile, map.height - y), 0,
        (x / map.tile + y / map.tile) % 2 ? "#303b40" : "#2d383d", "#263238");
    }
  }
  for (let x = 24; x < map.width - 25; x += 36) slab(x, 324, 18, 3, 0, "#aa925c");
  slab(8, 8, map.width - 16, 3, 0, "#8d9a85");
  slab(8, map.height - 11, map.width - 16, 3, 0, "#8d9a85");
  slab(8, 8, 3, map.height - 16, 0, "#8d9a85");
  slab(map.width - 11, 8, 3, map.height - 16, 0, "#8d9a85");

  const drawables = map.blocks.map(b => ({ depth: b.x + b.w + b.y + b.h, draw: () => drawBlock(b) }));
  drawables.push({ depth: player.x + player.y, draw: drawPlayer });
  for (const b of world.bullets) {
    drawables.push({ depth: b.x + b.y, draw: () => line(
      screen(b.x - b.vx * .014, b.y - b.vy * .014, Deadgrid.weapon.height),
      screen(b.x, b.y, Deadgrid.weapon.height), "#ffd78b", 2.2 * zoom,
    ) });
  }
  drawables.sort((a, b) => a.depth - b.depth).forEach(item => item.draw());
  for (const impact of world.impacts) {
    const p = screen(impact.x, impact.y, Deadgrid.weapon.height);
    ctx.globalAlpha = impact.life / .14;
    line({ x: p.x - 4, y: p.y + 3 }, { x: p.x + 4, y: p.y - 5 }, "#ffbb6b", 2);
    ctx.globalAlpha = 1;
  }

  for (const stick of sticks) {
    if (!stick) continue;
    oval(stick.x, stick.y, 44, 44, "#9be3cc26");
    oval(stick.x + stick.dx * 44, stick.y + stick.dy * 44, 15, 15, "#9be3cc80");
  }
  if (cursor) {
    const { x, y } = cursor;
    line({ x: x - 8, y }, { x: x + 8, y }, "#d8f5e8");
    line({ x, y: y - 8 }, { x, y: y + 8 }, "#d8f5e8");
  }
}
