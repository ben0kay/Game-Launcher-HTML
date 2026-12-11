'use strict';
// FMS-02/03. Elevation normalized; land 0..1 maps to 0..6000 stylized meters. Flow indices use row-major cells, -1 for ocean.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusFantasyGeography=api;})(typeof globalThis!=='undefined'?globalThis:this,function geographyFactory(){
 const defaults={mountains:65,ridges:45,valleys:45,rivers:55,lakes:50,warmth:50,moisture:55,equator:85,shadow:55};
 const biomes=[["Ocean",[25,75,108]],["Lake",[48,127,157]],["Snow",[225,235,235]],["Tundra",[154,171,155]],["Alpine",[133,132,122]],["Boreal forest",[64,110,94]],["Temperate forest",[65,130,82]],["Grassland",[149,172,97]],["Desert",[211,174,103]],["Savanna",[183,165,85]],["Tropical forest",[32,114,72]],["Wetlands",[75,139,133]]];
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
 function normalize(o){return Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,o[k]!=null&&o[k]!==""&&Number.isFinite(+o[k])?clamp(Math.round(+o[k]),0,100):v]))}
 function neighbors(i,w,h,fn,diagonal=false){const x=i%w,y=(i/w)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy||!diagonal&&dx&&dy)continue;const X=x+dx,Y=y+dy;if(X>=0&&X<w&&Y>=0&&Y<h)fn(Y*w+X)}}
 // Priority-flood, deterministic tie-breaking. Every non-ocean cell points to an earlier settled cell.
 function drainage(elevation,ocean,w,h){
  const N=w*h,filled=elevation.slice(),flow=new Int32Array(N).fill(-1),visited=ocean.slice(),order=new Int32Array(N),heap=new Int32Array(N);let count=0,len=0;
  const less=(a,b)=>filled[a]<filled[b]||filled[a]===filled[b]&&a<b;
  function push(i){let p=len++;while(p){const q=(p-1)>>1;if(!less(i,heap[q]))break;heap[p]=heap[q];p=q}heap[p]=i}
  function pop(){const v=heap[0],last=heap[--len];if(len){let p=0;while(p*2+1<len){let q=p*2+1;if(q+1<len&&less(heap[q+1],heap[q]))q++;if(!less(heap[q],last))break;heap[p]=heap[q];p=q}heap[p]=last}return v}
  function visit(j,i){if(visited[j])return;visited[j]=1;flow[j]=i;filled[j]=Math.max(elevation[j],filled[i],0);push(j)}
  // Seed only ocean-adjacent non-ocean cells. Ocean itself is a terminal sink.
  for(let i=0;i<N;i++)if(ocean[i])neighbors(i,w,h,j=>visit(j,i),true);
  while(len){const i=pop();order[count++]=i;neighbors(i,w,h,j=>visit(j,i),true)}
  return {filled,flow,order:order.subarray(0,count)}
 }
 function generate(map,s,seed,noise,components){
  const w=map.width,h=map.height,N=w*h,land=map.landMask,ocean=new Uint8Array(N),dist=new Int32Array(N).fill(-1),queue=new Int32Array(N);let a=0,b=0;
  // Distinguish ocean (edge-connected water) from enclosed inland lakes.
  for(let x=0;x<w;x++)for(const i of [x,(h-1)*w+x])if(!land[i]&&!ocean[i]){ocean[i]=1;queue[b++]=i}
  for(let y=0;y<h;y++)for(const i of [y*w,y*w+w-1])if(!land[i]&&!ocean[i]){ocean[i]=1;queue[b++]=i}
  while(a<b){const i=queue[a++];neighbors(i,w,h,j=>{if(!land[j]&&!ocean[j]){ocean[j]=1;queue[b++]=j}})}
  // Manhattan distance to existing water, for coastal shelves and inland climate.
  a=0;b=0;for(let i=0;i<N;i++)if(!land[i]){dist[i]=0;queue[b++]=i}while(a<b){const i=queue[a++];neighbors(i,w,h,j=>{if(dist[j]<0){dist[j]=dist[i]+1;queue[b++]=j}})}
  const elevation=new Float32Array(N),temperature=new Float32Array(N),humidity=new Float32Array(N),ridgeStrength=s.mountains/100,frequency=2+s.ridges*.065;
  let peak=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,u=x/(w-1),v=y/(h-1);if(!land[i]){elevation[i]=ocean[i]?Math.min(0,map.relief[i]*.20):0;continue}
   const coast=smooth(dist[i]/Math.max(3,h*.055)),warpX=(noise(u*3,v*3,seed+551)-.5)*.24,warpY=(noise(u*3,v*3,seed+552)-.5)*.24,X=u+warpX,Y=v+warpY;
   const ridge=Math.pow(1-Math.abs(noise((X+.48*Y)*frequency,(Y-.35*X)*frequency*1.8,seed+601)*2-1),3.2),belt=smooth((noise(X*3.1,Y*3.1,seed+602)-.25)/.50),foothill=noise(X*9,Y*9,seed+603),rough=noise(X*23,Y*23,seed+604),valley=Math.pow(1-Math.abs(noise(X*8,Y*8,seed+605)*2-1),6)*s.valleys/100;
   const base=.025+Math.max(0,map.relief[i])*.25+foothill*.09,high=ridge*belt*ridgeStrength*(.67+.25*rough),z=clamp((base+high+rough*.045-valley*.11)*coast+.003,.002,1);elevation[i]=z;peak=Math.max(peak,z)
  }
  // A stylized north-to-south or symmetric latitude model; altitude lapse and western rain shadow.
  const eq=s.equator/100,warm=(s.warmth-50)*.36,wet=(s.moisture-50)*.012;for(let y=0;y<h;y++){let barrier=0;for(let x=0;x<w;x++){const i=y*w+x,u=x/(w-1),v=y/(h-1),lat=Math.abs(v-eq)/Math.max(.5,eq,1-eq),z=Math.max(0,elevation[i]);barrier=ocean[i]?0:Math.max(z,barrier*.965);
   temperature[i]=clamp(33-49*Math.pow(lat,1.1)-z*34+warm+(noise(u*5,v*5,seed+801)-.5)*6,-45,48);
   const maritime=Math.exp(-dist[i]/Math.max(4,h*.14)),dryBelt=Math.exp(-Math.pow((lat-.36)/.19,2))*.18,rainShadow=Math.max(0,barrier-z)*s.shadow/100*.85;
   humidity[i]=clamp(.36+maritime*.27+wet+(noise(u*5.5,v*5.5,seed+802)-.5)*.44+(noise(u*13,v*13,seed+803)-.5)*.12-dryBelt-rainShadow);
  }}
  const d=drainage(elevation,ocean,w,h),lakeMask=new Uint8Array(N),candidate=new Uint8Array(N),lakeDepth=.006+(100-s.lakes)*.00045;
  for(let i=0;i<N;i++)if(!ocean[i]&&(!land[i]||s.lakes>0&&d.filled[i]-elevation[i]>lakeDepth))candidate[i]=1;
  const lakes=components(candidate,w,h),minLake=Math.max(3,Math.round(N*(.00020-.00015*s.lakes/100))),keep=new Uint8Array(lakes.sizes.length);
  for(let i=1;i<keep.length;i++)if(lakes.sizes[i]>=minLake)keep[i]=1;
  for(let i=0;i<N;i++)if(!ocean[i]&&!land[i])keep[lakes.labels[i]]=1;
  let lakeCells=0,lakeCount=0;for(let i=1;i<keep.length;i++)lakeCount+=keep[i];for(let i=0;i<N;i++)if(candidate[i]&&keep[lakes.labels[i]]){lakeMask[i]=1;lakeCells++}
  const accumulation=new Float32Array(N),riverMask=new Uint8Array(N);for(let i=0;i<N;i++)if(land[i])accumulation[i]=.25+humidity[i]*.75;
  for(let k=d.order.length-1;k>=0;k--){const i=d.order[k],j=d.flow[i];if(j>=0)accumulation[j]+=accumulation[i]}
  const riverThreshold=Math.max(5,N*(.0016-.0014*s.rivers/100));let riverCells=0;
  if(s.rivers>0)for(let i=0;i<N;i++)if(land[i]&&!lakeMask[i]&&accumulation[i]>=riverThreshold){riverMask[i]=1;riverCells++}
  const biome=new Uint8Array(N),biomeCounts=Array(biomes.length).fill(0);
  for(let i=0;i<N;i++){let id=0;if(lakeMask[i])id=1;else if(land[i]){const t=temperature[i],m=humidity[i],z=elevation[i];if(t<-5||z>.72&&t<8)id=2;else if(z>.58)id=4;else if(t<3)id=3;else if(m>.72&&z<.10&&(riverMask[i]||dist[i]<Math.max(2,h*.025)))id=11;else if(t<11)id=m>.37?5:3;else if(t>22)id=m<.29?8:m<.53?9:10;else if(m<.24)id=8;else if(m>.49)id=6;else id=7;}biome[i]=id;biomeCounts[id]++}
  return {elevation,temperature,humidity,oceanMask:ocean,lakeMask,riverMask,biome,flow:d.flow,filledElevation:d.filled,accumulation,stats:{...map.stats,peakElevation:Math.round(peak*6000),lakeCells,lakeCount,riverCells,biomeCounts,riverThreshold}}
 }
 return {defaults,biomes,normalize,generate,drainage};
});
