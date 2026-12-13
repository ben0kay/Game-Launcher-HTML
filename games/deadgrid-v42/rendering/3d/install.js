// Patch the verified v4.2 export in memory only; never change the archived
// template, audio chunks, original hash, or download. Fail closed on drift.
const MODULES=["mesh3d.js","models3d.js","renderer3d.js","mode3d.js"];
function once(source,from,to){
  const i=source.indexOf(from);
  if(i<0||source.indexOf(from,i+from.length)>=0)throw Error("3D patch anchor missing or ambiguous: "+from.slice(0,70));
  return source.slice(0,i)+to+source.slice(i+from.length);
}
export function patchGame(html,modules){
  const mark="var SOURCES = ",start=html.indexOf(mark),end=html.indexOf("\n",start);
  if(start<0||end<0||html[end-1]!==";")throw Error("Packed sources not found");
  const sources=JSON.parse(html.slice(start+mark.length,end-1));
  let g=sources["game.js"];
  g='import { createMode3D } from "./mode3d.js";\n'+g;
  g=once(g,'  const camera = makeCamera(canvas);','  const camera = makeCamera(canvas);\n  const mode3D = createMode3D(canvas);');
  g=once(g,'    // bg\n    const bg = ctx.createLinearGradient(0, 0, 0, vh);','    const cam = camera.view();\n    const is3D = mode3D.active && mode3D.render(G, cam, {tile:TILE,iso:ISO_K,objectById,floorMats:FLOOR_MATS,matIdAt,windowSpanAt});\n    // bg\n    if (!is3D) {\n    const bg = ctx.createLinearGradient(0, 0, 0, vh);');
  g=once(g,'    const cam = camera.view();\n    const p = G.player;','    }\n    const p = G.player;');
  g=once(g,'    // --- floor ---','    if (!is3D) {\n    // --- floor ---');
  g=once(g,'    // --- blood decals:','    }\n    // --- blood decals:');
  g=once(g,'    for (const it of items) {\n      if (it.kind === "player")','    for (const it of items) {\n      if (is3D) {\n        if (it.kind === "portal") drawPortal(it.pt, cam);\n        else if (it.kind === "npc" && (it.npc === G.hoverNpc || G.talk?.npc === it.npc)) {\n          const s = worldToScreen(it.npc.x,it.npc.y,38,cam);ctx.save();ctx.fillStyle="#ffe6a1";ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.fillText(talkName(it.npc),s.x,s.y);ctx.restore();\n        }\n        continue;\n      }\n      if (it.kind === "player")');
  g=once(g,'    if (G.canopies && G.canopies.length) {','    if (!is3D && G.canopies && G.canopies.length) {');
  sources["game.js"]=g;
  for(const name of MODULES){if(!modules[name]||sources[name])throw Error("Missing or conflicting module "+name);sources[name]=modules[name];}
  const orderMark="var ORDER = ",oi=html.indexOf(orderMark,end),oe=html.indexOf("\n",oi);
  if(oi<0||oe<0||html[oe-1]!==";")throw Error("Packed order not found");
  const order=JSON.parse(html.slice(oi+orderMark.length,oe-1)),gi=order.indexOf("game.js");
  if(gi<0)throw Error("Game module missing");
  order.splice(gi,0,...MODULES);
  // Script-safe JSON: retain original module strings but prevent literal HTML end tags.
  const packed=JSON.stringify(sources).replace(/</g,"\\u003c");
  return html.slice(0,start)+mark+packed+";"+html.slice(end,oi)+orderMark+JSON.stringify(order)+";"+html.slice(oe);
}
export async function install3DExperiment(html,request){
  const pairs=await Promise.all(MODULES.map(async n=>[n,await (await request("deadgrid-v42/rendering/3d/"+n)).text()]));
  return patchGame(html,Object.fromEntries(pairs));
}
