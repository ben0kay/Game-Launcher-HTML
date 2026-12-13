'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require("../data/config.js"),require("../core/random.js"));else root.StarfallTerrainStyle=factory(root.StarfallConfig,root.StarfallRandom);})(globalThis,function styleFactory(C,R){
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);},rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 function create(world){
  const W=world.width,H=world.height,t=C.themes[world.theme],e=world.elevation,sea=C.seaLevel,colors=new Uint8ClampedArray(W*H*3),factions=new Map(C.factions.map(f=>[f.id,rgb(f.color)])),sectorColors=world.sectors.map(s=>factions.get(s.factionId)),sectorOwners=world.sectors.map(s=>s.factionId);
  const at=(x,y)=>e[clamp(y,0,H-1)*W+clamp(x,0,W-1)];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*W+x,h=e[i],m=world.moisture[i],water=world.water[i],fine=R.noise(world.seed+"/surface",x/3.5,y/3.5),grain=R.noise(world.seed+"/grain",x,y);let color;
   if(water){const shallow=smooth(sea-.14,sea,h);color=mix(t.deep,t.water,water===2?.70+shallow*.3:shallow);if(water===2)color=mix(color,[55,104,115],.18);const ripple=Math.sin(x*.54+y*.18+fine*2)*1.6;color=color.map(v=>v+ripple);}
   else{const dx=(at(x+1,y)-at(x-1,y))*C.relief.heightScale/2,dy=(at(x,y+1)-at(x,y-1))*C.relief.heightScale/2,steep=Math.hypot(dx,dy),light=clamp((.86+dx*.42+dy*.58)/Math.sqrt(1+dx*dx+dy*dy),-.2,1),shade=.49+Math.max(0,light)*.70;
    color=mix(t.low,t.alternate,smooth(.30,.70,m));color=mix(color,t.high,smooth(.33,.72,h)*.73);color=mix(color,t.rock,clamp(smooth(.45,1.8,steep)*.82+world.ravines[i]*.14));color=mix(color,t.shore,(1-smooth(sea+.006,sea+.052,h))*.75);
    const snow=smooth(C.snowline-.055,C.snowline+.075,h+(fine-.5)*.075)*(1-.55*smooth(1,3,steep));color=mix(color,t.peak,snow);const detail=(fine-.5)*8+(grain-.5)*8;color=color.map(v=>v*shade+detail);}
   colors.set(color,i*3);
  }
  function pixel(i,political=false,edge=false,major=false){const s=world.grid[i],a=i*3;let r=colors[a],g=colors[a+1],b=colors[a+2];if(s>=0&&political){const f=sectorColors[s],k=major?.78:edge?.30:.13;r=r*(1-k)+f[0]*k;g=g*(1-k)+f[1]*k;b=b*(1-k)+f[2]*k;}if(edge&&!major){r*=.67;g*=.67;b*=.67;}return [r,g,b];}
  return {pixel,sectorOwners,colors};
 }
 return {create};
});
