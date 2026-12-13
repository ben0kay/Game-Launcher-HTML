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
  const h=new Float32Array(W*H),moisture=new Float32Array(W*H),ravines=new Float32Array(W*H),key=seed+"/terrain",rng=R.random(seed+"/relief-v2"),lr=R.random(seed+"/lakes-v2"),land=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*W+x,u=(x/(W-1)-.5)*2,v=(y/(H-1)-.5)*2,coast=Math.hypot(u/.87,v/.84);
   h[i]=.66-.59*coast+(R.noise(key,x/62,y/62)-.5)*.56+(R.noise(key,x/17,y/17)-.5)*.17+Math.max(0,R.noise(key+"/ridge",x/35,y/35)-.54)*.55;
   moisture[i]=.72*R.noise(key+"/biome",x/46,y/46)+.28*R.noise(key+"/biome-detail",x/13,y/13);if(h[i]>.28)land.push(i);
  }
  // Independent feature streams keep campaign random draws isolated.
  const peaks=[],lakes=[];
  for(let j=0;j<12&&land.length;j++){
   let best=-1,score=-1;
   for(let n=0;n<80;n++){const i=land[Math.floor(rng()*land.length)],x=i%W,y=(i/W)|0;if(h[i]<.32)continue;
    const d=peaks.length?Math.min(...peaks.map(p=>Math.hypot(x-p.x,y-p.y))):40,s=Math.min(d,55)*(.6+h[i]);if(s>score){score=s;best=i;}}
   if(best<0||score<7)break;const angle=rng()*Math.PI;peaks.push({x:best%W,y:(best/W)|0,r:14+rng()*19,amplitude:.56+rng()*.31,cs:Math.cos(angle),sn:Math.sin(angle)});
  }
  for(let j=0;j<3;j++){
   let best=null,score=-1;
   for(let n=0;n<500;n++){
    const x=18+Math.floor(lr()*(W-36)),y=18+Math.floor(lr()*(H-36)),r=6+lr()*5;
    if(h[y*W+x]<.22||h[y*W+x]>.55||lakes.some(l=>Math.hypot(x-l.x,y-l.y)<35))continue;
    if(peaks.some(p=>Math.hypot(x-p.x,y-p.y)<p.r*.60))continue;
    let rim=Infinity;for(let a=0;a<12;a++){const t=a*Math.PI/6;rim=Math.min(rim,h[Math.round(y+Math.sin(t)*(r+5))*W+Math.round(x+Math.cos(t)*(r+5))]);}
    if(rim<sea+.065)continue;const s=rim-.15*Math.abs(h[y*W+x]-.34);if(s>score){score=s;const t=lr()*Math.PI;best={x,y,r,cs:Math.cos(t),sn:Math.sin(t)};}
   }if(best)lakes.push(best);
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*W+x,base=h[i];if(base<=sea)continue;
   const mask=smooth(sea,sea+.18,base),fine=R.noise(key+"/crags",x/5,y/5),micro=R.noise(key+"/micro",x/2.2,y/2.2);let rise=0;
   for(const p of peaks){const dx=x-p.x,dy=y-p.y,a=dx*p.cs+dy*p.sn,b=-dx*p.sn+dy*p.cs,d=Math.hypot(a/(p.r*1.3),b/(p.r*.65));if(d<2.1)rise+=p.amplitude*Math.exp(-d*d*2.8)*(.72+.28*fine);}
   const winding=R.noise(key+"/ravine",x/33,y/26)+.13*(R.noise(key+"/ravine-detail",x/12,y/12)-.5);
   const cut=(1-smooth(.012,.07,Math.abs(winding-.5)))*smooth(.23,.55,base+rise)*mask;ravines[i]=cut;
   let v=Math.max(sea+.002,base+mask*(rise+(fine-.5)*.065+(micro-.5)*.025)-cut*(.085+rise*.34));
   for(const l of lakes){const dx=x-l.x,dy=y-l.y,a=dx*l.cs+dy*l.sn,b=-dx*l.sn+dy*l.cs,d=Math.hypot(a/(l.r*1.25),b/(l.r*.8))+.12*(fine-.5);
    if(d<1.7){const bowl=sea-.055+.13*d*d;v=Math.min(v,v+(bowl-v)*(1-smooth(.72,1.65,d)));}}
   h[i]=Math.min(C.relief.maxElevation,v);
  }
  return {elevation:h,moisture,ravines,water:classifyWater(h)};
 }
 return {generate,classifyWater};
});
