'use strict';
// Bounded coarse-grid geography. Priority-flood routes every interior cell to an edge.
const TerrainGeography=(()=>{
 const C=typeof module!=='undefined'?require('./terrain-core.js'):TerrainCore,F=typeof module!=='undefined'?require('./terrain-features.js'):TerrainFeatures;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),D=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
 function sampleGrid(a,n,u,v){const x=clamp(u,0,1)*(n-1),y=clamp(v,0,1)*(n-1),i=Math.floor(x),j=Math.floor(y),k=Math.min(n-1,i+1),l=Math.min(n-1,j+1),s=x-i,t=y-j;return (a[j*n+i]*(1-s)+a[j*n+k]*s)*(1-t)+(a[l*n+i]*(1-s)+a[l*n+k]*s)*t}
 function range(t){let min=Infinity,max=-Infinity;for(const v of t.heights){min=Math.min(min,v);max=Math.max(max,v)}t.min=min;t.max=max}
 function coarse(t,n){const a=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++)a[y*n+x]=C.sample(t,x/(n-1),y/(n-1));return a}
 function thermal(a,n,iterations,strength,talus){for(let k=0;k<iterations;k++){const delta=new Float32Array(a.length);for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const i=y*n+x;let best=-1,excess=0;for(const [dx,dy] of D){const j=i+dy*n+dx,v=a[i]-a[j]-talus*Math.hypot(dx,dy);if(v>excess){best=j;excess=v}}if(best>=0){const amount=Math.min(a[i],excess*.30*strength);delta[i]-=amount;delta[best]+=amount}}for(let i=0;i<a.length;i++)a[i]+=delta[i]}return a}
 function drainage(a,n){const size=a.length,filled=new Float32Array(size),parent=new Int32Array(size).fill(-1),seen=new Uint8Array(size),order=[],heap=[];
 function push(i){let k=heap.length;heap.push(i);while(k){const p=(k-1)>>1;if(filled[heap[p]]<=filled[i])break;heap[k]=heap[p];k=p}heap[k]=i}
 function pop(){const root=heap[0],end=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let k=i*2+1;if(k+1<heap.length&&filled[heap[k+1]]<filled[heap[k]])k++;if(filled[end]<=filled[heap[k]])break;heap[i]=heap[k];i=k}heap[i]=end}return root}
 function add(i,p){seen[i]=1;parent[i]=p;filled[i]=p<0?a[i]:Math.max(a[i],filled[p]);push(i)}
 for(let i=0;i<size;i++){const x=i%n,y=Math.floor(i/n);if(x===0||y===0||x===n-1||y===n-1)add(i,-1)}
 while(heap.length){const i=pop();order.push(i);const x=i%n,y=Math.floor(i/n);for(const [dx,dy] of D){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=n||yy>=n)continue;const j=yy*n+xx;if(!seen[j])add(j,i)}}
 const flow=new Float32Array(size).fill(1);for(let k=order.length-1;k>=0;k--){const i=order[k];if(parent[i]>=0)flow[parent[i]]+=flow[i]}return {filled,parent,flow,order}}
 // Bounded shallow-water transport, with sediment capacity and conservative outgoing flux.
 function hydraulic(a,n,steps,strength,deposition,spacing){const size=a.length,w=new Float32Array(size),sed=new Float32Array(size);let runoff=0;for(let k=0;k<steps;k++){const dw=new Float32Array(size),ds=new Float32Array(size),dh=new Float32Array(size);for(let i=0;i<size;i++)w[i]+=.18*strength;
 for(let i=0;i<size;i++){const x=i%n,y=Math.floor(i/n),head=a[i]+w[i];let sum=0,slope=0;const next=[];for(const [dx,dy] of D){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=n||yy>=n)continue;const j=yy*n+xx,drop=Math.max(0,head-a[j]-w[j]);if(drop){next.push([j,drop]);sum+=drop;slope=Math.max(slope,drop/(spacing*Math.hypot(dx,dy)))}}const out=Math.min(w[i]*.55,sum*.18),cap=out*Math.sqrt(slope)*15*strength;
 let load=sed[i];if(load<cap){const e=Math.min(a[i],(cap-load)*.35*strength);dh[i]-=e;load+=e;ds[i]+=e}else{const d=(load-cap)*deposition*.5;dh[i]+=d;load-=d;ds[i]-=d}
 if(out>0&&sum>0){const move=load*out/w[i];dw[i]-=out;ds[i]-=move;for(const [j,drop] of next){dw[j]+=out*drop/sum;ds[j]+=move*drop/sum}}
 if(x===0||y===0||x===n-1||y===n-1){const drain=w[i]*.2,loss=load*.2;dw[i]-=drain;ds[i]-=loss;runoff+=loss}}
 for(let i=0;i<size;i++){a[i]=Math.max(0,a[i]+dh[i]);w[i]=Math.max(0,w[i]+dw[i])*.82;sed[i]=Math.max(0,sed[i]+ds[i])}}
 for(let i=0;i<size;i++)a[i]+=sed[i];return runoff}
 function waterField(g,u,v){if(!g)return {coverage:0,level:0};const n=g.n,x=clamp(u,0,1)*(n-1),y=clamp(v,0,1)*(n-1),a=Math.floor(x),b=Math.floor(y),c=Math.min(n-1,a+1),d=Math.min(n-1,b+1),dx=x-a,dy=y-b;let coverage=0,level=0;for(const [i,w] of [[b*n+a,(1-dx)*(1-dy)],[b*n+c,dx*(1-dy)],[d*n+a,(1-dx)*dy],[d*n+c,dx*dy]])if(g.wet[i]){coverage+=w;level+=w*g.levels[i]}return {coverage,level:coverage?level/coverage:0}}
 function inspect(t,u,v){const h=C.sample(t,u,v),d=1/(t.n-1),s=Math.atan(Math.hypot(C.sample(t,u+d,v)-C.sample(t,u-d,v),C.sample(t,u,v+d)-C.sample(t,u,v-d))/(2*d*t.world))*180/Math.PI,norm=(h-t.min)/Math.max(1,t.max-t.min),field=C.climateAt(t,u,v,h),wet=field.wet,snow=t.settings.snowline!==100&&norm>t.settings.snowline/100-(t.settings.palette==='alpine'?.24:0),level=t.settings.water>0?t.min+(t.max-t.min)*t.settings.water/100:-100;return {elevation:norm*100,slope:s,biome:h<level?0:Math.abs(h-level)<8?1:snow?6:s>33?5:t.settings.climateStrength>50&&field.temperature<5?8:t.settings.climateStrength>50&&t.settings.wetlands>30&&wet>.82&&s<12?7:wet>.63-(t.settings.forestCoverage-50)/100*.65&&t.settings.forestCoverage>0?3:wet<.3?4:2}}
 function apply(t){const s=t.settings,placed=F.resolve(t,(u,v)=>inspect(t,u,v));t.features=placed.instances;t.featureReport=placed.report;const auto=t.features.filter(p=>p.source==='auto');if(auto.length){F.stamp(t,auto,'pre');range(t)}const n=Math.min(t.n,112),original=coarse(t,n),a=original.slice(),iterations=Math.round(s.erosionSteps),spacing=t.world/(n-1);
 if(s.thermal>0)thermal(a,n,iterations,s.thermal/100,spacing*(.16+s.talus/100*.72));
 if(s.hydraulic>0)hydraulic(a,n,iterations,s.hydraulic/100,s.sediment/100,spacing);
 if(s.terraces>0||s.cliffs>0){const step=s.terraceHeight,k=s.terraces/100,cl=s.cliffs/100;for(let i=0;i<a.length;i++){const x=a[i]/step,b=Math.floor(x),v=x-b,smooth=v*v*(3-2*v),edge=clamp((v-.32)/.36,0,1);a[i]=Math.max(0,a[i]+(step*(b+smooth)-a[i])*k+(step*(b+edge)-a[i])*cl*.55)}}
 const d=drainage(a,n),wet=new Uint8Array(a.length),levels=new Float32Array(a.length),carve=new Float32Array(a.length);let rivers=0,lakes=0;
 const threshold=Math.max(12,Math.round(n*n*(.028-s.rivers/100*.024)));
 const channel=new Uint8Array(a.length);if(s.lakes>0)for(let i=0;i<a.length;i++)if(d.filled[i]-a[i]>=Math.max(.6,7-s.lakes*.064)){wet[i]=2;levels[i]=d.filled[i];lakes++}
 if(s.rivers>0){for(let i=0;i<a.length;i++)if(d.flow[i]>=threshold)channel[i]=1;
 for(let i=0;i<a.length;i++)if(wet[i]===2&&d.parent[i]>=0&&wet[d.parent[i]]!==2){let p=d.parent[i];while(p>=0&&!channel[p]&&wet[p]!==2){channel[p]=1;p=d.parent[p]}}
 for(const i of d.order){if(!channel[i]||wet[i]===2)continue;const p=d.parent[i],depth=Math.min(a[i],s.riverDepth*(.45+.55*Math.min(1,d.flow[i]/(threshold*4))));if(depth<=.15)continue;wet[i]=1;levels[i]=Math.max(0,a[i]-depth*.22,p>=0&&wet[p]?levels[p]:0);carve[i]=depth;rivers++;const x=i%n,y=Math.floor(i/n),r=.65+s.riverWidth/100*1.8;for(let dz=-Math.ceil(r);dz<=Math.ceil(r);dz++)for(let dx=-Math.ceil(r);dx<=Math.ceil(r);dx++){const xx=x+dx,yy=y+dz;if(xx<0||yy<0||xx>=n||yy>=n)continue;const k=yy*n+xx,dist=Math.hypot(dx,dz);if(dist<r)carve[k]=Math.max(carve[k],depth*(1-dist/r)*.8)}}}
 for(let i=0;i<a.length;i++)a[i]=Math.max(0,a[i]-carve[i]);
 if(s.thermal>0||s.hydraulic>0||s.rivers>0||s.cliffs>0||s.terraces>0){const delta=a.map((v,i)=>v-original[i]);for(let y=0;y<t.n;y++)for(let x=0;x<t.n;x++){const i=y*t.n+x;t.heights[i]=Math.max(0,t.heights[i]+sampleGrid(delta,n,x/(t.n-1),y/(t.n-1)))}range(t)}
 if(t.features.length){F.stamp(t,t.features,'post');range(t)}t.geography={version:2,n,wet,levels,flow:d.flow,parent:d.parent,rivers,lakes};return t}
 function localWater(t,u,v,h){const g=t.geography;if(!g)return null;if(g.version===2){const q=waterField(g,u,v);return q.coverage>.22&&h<q.level?q.level:null}const x=Math.round(clamp(u,0,1)*(g.n-1)),y=Math.round(clamp(v,0,1)*(g.n-1)),i=y*g.n+x;return g.wet[i]&&h<g.levels[i]?g.levels[i]:null}
 return {sampleGrid,range,coarse,thermal,hydraulic,drainage,apply,localWater,waterField};
})();
if(typeof module!=='undefined')module.exports=TerrainGeography;
