'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require("../data/config.js"),require("../core/random.js"));else root.StarfallTerrainStyle=factory(root.StarfallConfig,root.StarfallRandom);})(globalThis,function styleFactory(C,R){
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);},rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 function create(world){
  const W=world.width,H=world.height,t=C.themes[world.theme],e=world.elevation,sea=C.seaLevel,colors=new Uint8ClampedArray(W*H*3),factions=new Map(C.factions.map(f=>[f.id,rgb(f.color)])),sectorColors=world.sectors.map(s=>factions.get(s.factionId)),sectorOwners=world.sectors.map(s=>s.factionId);
  const at=(x,y)=>e[clamp(y,0,H-1)*W+clamp(x,0,W-1)];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*W+x,h=e[i],m=world.moisture[i],water=world.water[i],fine=R.noise(world.seed+"/surface",x/3.5,y/3.5),grain=R.noise(world.seed+"/grain",x,y);let color;
   if(water){const shallow=smooth(sea-.20,sea,h);color=mix(t.deep,t.water,water===2?.68+shallow*.32:shallow);if(water===2)color=mix(color,[65,135,147],.20);const foam=(1-smooth(.002,.024,sea-h))*.18;color=mix(color,[181,221,222],foam);const ripple=Math.sin(x*.54+y*.18+fine*2)*1.8;const rim=smooth(0,18,Math.min(x,y,W-1-x,H-1-y));color=mix(t.deep,color.map(v=>v+ripple),rim);}
   else{const dx=(at(x+1,y)-at(x-1,y))*C.relief.heightScale/2,dy=(at(x,y+1)-at(x,y-1))*C.relief.heightScale/2,steep=Math.hypot(dx,dy),light=clamp((.79+dx*.42+dy*.45)/Math.sqrt(1+dx*dx+dy*dy),-.2,1),shade=.70+Math.max(0,light)*.48;
    color=mix(t.alternate,t.low,smooth(.30,.68,m));color=mix(color,t.high,smooth(.29,.60,h)*.52);color=mix(color,t.rock,clamp(smooth(.22,.78,steep)*.64+world.ravines[i]*.16+smooth(.44,.67,h)*.30));color=mix(color,t.shore,(1-smooth(sea+.003,sea+.024,h))*.55);
    const snow=smooth(C.snowline-.055,C.snowline+.075,h+(fine-.5)*.075)*(1-.42*smooth(.45,1.1,steep));color=mix(color,t.peak,snow);const detail=(fine-.5)*11+(grain-.5)*5;color=color.map(v=>v*shade+detail);}
   colors.set(color,i*3);
  }
  function pixel(i,political=false,edge=false,major=false){const s=world.grid[i],a=i*3;let r=colors[a],g=colors[a+1],b=colors[a+2];if(s>=0&&political){const f=sectorColors[s],k=major?.72:edge?.22:.075;r=r*(1-k)+f[0]*k;g=g*(1-k)+f[1]*k;b=b*(1-k)+f[2]*k;}if(edge&&!major){r*=.80;g*=.80;b*=.80;}return [r,g,b];}
  return {pixel,sectorOwners,colors};
 }
 return {create};
});
