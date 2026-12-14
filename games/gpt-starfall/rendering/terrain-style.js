'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require("../data/config.js"),require("../core/random.js"));else root.StarfallTerrainStyle=factory(root.StarfallConfig,root.StarfallRandom);})(globalThis,function styleFactory(C,R){
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);},rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 function create(world){
  const W=world.width,H=world.height,t=C.themes[world.theme],e=world.elevation,sea=C.seaLevel,colors=new Uint8ClampedArray(W*H*3),factions=new Map(C.factions.map(f=>[f.id,rgb(f.color)])),sectorColors=world.sectors.map(s=>factions.get(s.factionId)),sectorOwners=world.sectors.map(s=>s.factionId);
  const detailSeed=R.hash(world.seed+"/surface-detail-v1");
  const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+detailSeed;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;};
  function noise(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;}
  function detail(k,x,y){const n=noise(x*2.8,y*2.8)-.5;if(world.water[k])return n*2.2;const h=e[k];return n*(h>C.snowline?13:20)+(noise(x*.85,y*.85)-.5)*8;}
  const at=(x,y)=>e[clamp(y,0,H-1)*W+clamp(x,0,W-1)];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*W+x,h=e[i],m=world.moisture[i],water=world.water[i],fine=R.noise(world.seed+"/surface",x/3.5,y/3.5),grain=R.noise(world.seed+"/grain",x,y);let color;
   if(water){const shallow=smooth(sea-.105,sea,h);color=mix(t.deep,t.water,water===2?.68+shallow*.32:shallow);if(water===2)color=mix(color,[65,135,147],.20);const foam=(1-smooth(.001,.010,sea-h))*.13;color=mix(color,[181,221,222],foam);const ripple=Math.sin(x*.54+y*.18+fine*2)*1.8;const rim=smooth(0,30,Math.min(x,y,W-1-x,H-1-y));color=mix(t.deep,color.map(v=>v+ripple),rim);}
   else{const dx=(at(x+1,y)-at(x-1,y))*C.relief.heightScale/2,dy=(at(x,y+1)-at(x,y-1))*C.relief.heightScale/2,steep=Math.hypot(dx,dy),light=clamp((.79+dx*.42+dy*.45)/Math.sqrt(1+dx*dx+dy*dy),-.2,1),shade=.59+Math.max(0,light)*.64;
    color=mix(t.alternate,t.low,smooth(.30,.68,m));color=mix(color,t.high,smooth(.29,.60,h)*.52);color=mix(color,t.rock,clamp(smooth(.22,.78,steep)*.64+world.ravines[i]*.16+smooth(.44,.67,h)*.30));color=mix(color,t.shore,(1-smooth(sea+.003,sea+.024,h))*.55);
    const snow=smooth(C.snowline-.055,C.snowline+.075,h+(fine-.5)*.075)*(1-.42*smooth(.45,1.1,steep));color=mix(color,t.peak,snow);const detail=(fine-.5)*11+(grain-.5)*5;color=color.map(v=>v*shade+detail);}
   colors.set(color,i*3);
  }
  function pixel(i,political=false,edge=false,major=false){const s=world.grid[i],a=i*3;let r=colors[a],g=colors[a+1],b=colors[a+2];if(s>=0&&political){const f=sectorColors[s],k=major?.72:edge?.22:.075;r=r*(1-k)+f[0]*k;g=g*(1-k)+f[1]*k;b=b*(1-k)+f[2]*k;}if(edge&&!major){r*=.80;g*=.80;b*=.80;}return [r,g,b];}
  return {pixel,sectorOwners,colors,detail};
 }
 return {create};
});
