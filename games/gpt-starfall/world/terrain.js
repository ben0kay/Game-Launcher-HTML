'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require("../data/config.js"),require("../core/random.js"));else root.StarfallTerrain=factory(root.StarfallConfig,root.StarfallRandom);})(globalThis,function terrainFactory(C,R){
 const {width:W,height:H,seaLevel:sea}=C,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function smooth(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}
 // Flood-fill the ocean; enclosed water is a lake, not coastal access.
 function classifyWater(h,w=W,l=H,level=sea){
  const water=new Uint8Array(w*l),queue=new Int32Array(w*l);let first=0,last=0;
  function add(i){if(i>=0&&i<water.length&&!water[i]&&h[i]<=level){water[i]=1;queue[last++]=i;}}
  for(let x=0;x<w;x++){add(x);add((l-1)*w+x);}for(let y=0;y<l;y++){add(y*w);add(y*w+w-1);}
  while(first<last){const i=queue[first++],x=i%w,y=(i/w)|0;if(x)add(i-1);if(x<w-1)add(i+1);if(y)add(i-w);if(y<l-1)add(i+w);}
  for(let i=0;i<water.length;i++)if(!water[i]&&h[i]<=level)water[i]=2;return water;
 }
 function generate(seed){
  const h=new Float32Array(W*H),moisture=new Float32Array(W*H),ravines=new Float32Array(W*H),key=seed+"/terrain",detail=seed+"/continental-v4",rr=R.random(seed+"/ranges-v4"),lr=R.random(seed+"/lakes-v4"),cfg=C.continent,land=[];
  // Preserve the existing coastline; inland elevations no longer rise toward a single central dome.
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*W+x,u=(x/(W-1)-.5)*2,v=(y/(H-1)-.5)*2,coast=Math.hypot(u/.87,v/.84);
   const warp=(R.noise(key+'/coast',x/47,y/47)-.5)*.13;
   const raw=.59-.55*coast+(R.noise(key,x/75,y/75)-.5)*.52+(R.noise(key,x/24,y/24)-.5)*.14+Math.max(0,R.noise(key+'/ridge',x/46,y/46)-.50)*.30+warp-(1-smooth(0,19,Math.min(x,y,W-1-x,H-1-y)))*.35;
   if(raw<=sea)h[i]=raw;
   else{const inland=smooth(sea,sea+.16,raw),regional=.14+.15*R.noise(detail+"/plateau",x/31,y/31)+.09*R.noise(detail+"/rolling",x/11,y/11);h[i]=sea+.003+inland*regional;if(raw>sea+.16)land.push(i);}
   moisture[i]=.68*R.noise(detail+"/biome",x/29,y/29)+.32*R.noise(detail+"/biome-detail",x/8,y/8);
  }
  // Distributed ranges with staggered peaks, each much smaller than the previous massifs.
  const ranges=[],peaks=[];
  for(let j=0;j<cfg.rangeCount&&land.length;j++){
   let best=-1,score=-1;
   for(let n=0;n<150;n++){
    const i=land[Math.floor(rr()*land.length)],x=i%W,y=(i/W)|0;let d=Infinity;
    for(const p of ranges)d=Math.min(d,Math.hypot(x-p.x,y-p.y));
    if(d<cfg.rangeMinSpacing)continue;const s=Math.min(d,45)*(.9+.2*rr());if(s>score){score=s;best=i;}
   }
   if(best<0)break;
   const x=best%W,y=(best/W)|0,angle=rr()*Math.PI,cs=Math.cos(angle),sn=Math.sin(angle),count=3+Math.floor(rr()*4),spacing=4+rr()*2.8;ranges.push({x,y});
   for(let k=0;k<count;k++){
    const offset=(k-(count-1)/2)*spacing,bend=(rr()-.5)*4,px=x+cs*offset-sn*bend,py=y+sn*offset+cs*bend;
    if(px<2||py<2||px>=W-2||py>=H-2||h[Math.floor(py)*W+Math.floor(px)]<sea+.10)continue;
    peaks.push({x:px,y:py,r:4+rr()*3.5,amplitude:.31+rr()*.35,cs,sn});
   }
  }
  // Bounded peak stamps, max blended to prevent neighboring ranges accumulating into a plateau.
  const relief=new Float32Array(W*H);
  for(const p of peaks){
   const reach=Math.ceil(p.r*2.6);
   for(let y=Math.max(0,Math.floor(p.y-reach));y<=Math.min(H-1,Math.ceil(p.y+reach));y++)for(let x=Math.max(0,Math.floor(p.x-reach));x<=Math.min(W-1,Math.ceil(p.x+reach));x++){
    const dx=x-p.x,dy=y-p.y,a=(dx*p.cs+dy*p.sn)/(p.r*1.15),b=(-dx*p.sn+dy*p.cs)/(p.r*.72),d=a*a+b*b;
    if(d>5)continue;const i=y*W+x;relief[i]=Math.max(relief[i],p.amplitude*Math.exp(-d*1.35));
   }
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*W+x,base=h[i];if(base<=sea)continue;
   const mask=smooth(sea,sea+.12,base),fine=R.noise(detail+"/crags",x/3.3,y/3.3),micro=R.noise(detail+"/micro",x/1.8,y/1.8),rise=relief[i]*(.91+.18*fine);
   const winding=R.noise(detail+"/ravine",x/19,y/15)+.13*(R.noise(detail+"/ravine-detail",x/7,y/7)-.5);
   const cut=(1-smooth(.018,.085,Math.abs(winding-.5)))*smooth(.22,.46,base+rise)*mask;ravines[i]=cut;
   h[i]=Math.min(C.relief.maxElevation,Math.max(sea+.002,base+mask*(rise+(fine-.5)*.025+(micro-.5)*.010)-cut*(.022+rise*.065)));
  }
  // Place separate inland basins after relief; verify an enclosed land buffer.
  const lakes=[];
  for(let j=0;j<cfg.lakeCount;j++){
   let best=null,score=-Infinity;
   for(let n=0;n<850;n++){
    const x=14+Math.floor(lr()*(W-28)),y=14+Math.floor(lr()*(H-28)),r=3.5+lr()*4.8,angle=lr()*Math.PI,center=h[y*W+x];
    if(center<sea+.11||center>.51||lakes.some(l=>Math.hypot(x-l.x,y-l.y)<Math.max(cfg.lakeMinSpacing,1.9*(r+l.r)+4)))continue;
    const reach=Math.ceil(r*1.9+2);let valid=true;
    for(let yy=y-reach;yy<=y+reach&&valid;yy++)for(let xx=x-reach;xx<=x+reach;xx++){if(xx<0||yy<0||xx>=W||yy>=H||h[yy*W+xx]<=sea+.025){valid=false;break;}}
    if(!valid)continue;const s=1-Math.abs(center-.32)*2+lr()*.12;if(s>score){score=s;best={x,y,r,cs:Math.cos(angle),sn:Math.sin(angle)};}
   }
   if(best)lakes.push(best);else break;
  }
  for(const l of lakes){
   const reach=Math.ceil(l.r*1.9+2);
   for(let y=l.y-reach;y<=l.y+reach;y++)for(let x=l.x-reach;x<=l.x+reach;x++){
    const i=y*W+x,dx=x-l.x,dy=y-l.y,a=(dx*l.cs+dy*l.sn)/(l.r*1.25),b=(-dx*l.sn+dy*l.cs)/(l.r*.8),d=Math.hypot(a,b)+.12*(R.noise(detail+"/lake-shore",x/2.6,y/2.6)-.5);
    if(d>=1.5)continue;const bowl=sea-.045+.087*d*d,blend=1-smooth(.75,1.5,d);h[i]=Math.min(h[i],h[i]+(bowl-h[i])*blend);
   }
  }
  return {elevation:h,moisture,ravines,water:classifyWater(h)};
 }
 return {generate,classifyWater};
});
