"use strict";
// Screen-space crosshair and touch controls over the WebGL world.
function drawDeadgridControls(ctx, sticks, cursor) {
  ctx.lineWidth = 1;
  function oval(x,y,rx,ry,color) {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
  }
  function line(a,b,color) {
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=color;ctx.stroke();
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
