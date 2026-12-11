'use strict';
// Bounded coarse-grid geography. Priority-flood routes every interior cell to an edge.
const TerrainGeography=(()=>{
 const C=typeof module!=='undefined'?require('./terrain-core.js'):TerrainCore;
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
 function apply(t){const s=t.settings,n=Math.min(t.n,112),original=coarse(t,n),a=original.slice(),iterations=Math.round(s.erosionSteps),spacing=t.world/(n-1);
 if(s.thermal>0)thermal(a,n,iterations,s.thermal/100,spacing*(.16+s.talus/100*.72));
 // Flow-accumulation erosion is an approximation, not a fluid/sediment solver.
 if(s.hydraulic>0){for(let pass=0;pass<Math.max(1,Math.ceil(iterations/4));pass++){const d=drainage(a,n),delta=new Float32Array(a.length);for(let i=0;i<a.length;i++){const p=d.parent[i];if(p<0)continue;const drop=Math.max(0,a[i]-a[p]);const removed=Math.min(a[i],drop*.10*s.hydraulic/100*Math.min(1,Math.sqrt(d.flow[i])/9));delta[i]-=removed;delta[p]+=removed*s.sediment/100}for(let i=0;i<a.length;i++)a[i]=Math.max(0,a[i]+delta[i])}}
 const d=drainage(a,n),wet=new Uint8Array(a.length),levels=new Float32Array(a.length),carve=new Float32Array(a.length);let rivers=0,lakes=0;
 const threshold=Math.max(12,Math.round(n*n*(.028-s.rivers/100*.024)));
 for(let i=0;i<a.length;i++){const p=d.parent[i],x=i%n,y=Math.floor(i/n);if(s.lakes>0&&d.filled[i]-a[i]>=Math.max(1,8-s.lakes*.07)){wet[i]=2;levels[i]=d.filled[i];lakes++}
 if(s.rivers>0&&p>=0&&d.flow[i]>=threshold&&wet[i]!==2){const depth=Math.min(a[i],s.riverDepth*(.45+.55*Math.min(1,d.flow[i]/(threshold*4))));if(depth>.15){wet[i]=1;levels[i]=a[i]-depth*.26;carve[i]=Math.max(carve[i],depth);rivers++;const radius=1+Math.round(s.riverWidth/55);for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=n||yy>=n)continue;const k=yy*n+xx,dist=Math.hypot(dx,dy);if(dist<=radius)carve[k]=Math.max(carve[k],depth*(1-dist/(radius+1))*.65)}}}}
 for(let i=0;i<a.length;i++)a[i]=Math.max(0,a[i]-carve[i]);
 if(s.thermal>0||s.hydraulic>0||s.rivers>0){const delta=a.map((v,i)=>v-original[i]);for(let y=0;y<t.n;y++)for(let x=0;x<t.n;x++){const i=y*t.n+x;t.heights[i]=Math.max(0,t.heights[i]+sampleGrid(delta,n,x/(t.n-1),y/(t.n-1)))}range(t)}
 t.geography={n,wet,levels,flow:d.flow,parent:d.parent,rivers,lakes};return t}
 function localWater(t,u,v,h){const g=t.geography;if(!g)return null;const x=Math.round(clamp(u,0,1)*(g.n-1)),y=Math.round(clamp(v,0,1)*(g.n-1)),i=y*g.n+x;return g.wet[i]&&h<g.levels[i]?g.levels[i]:null}
 return {sampleGrid,range,coarse,thermal,drainage,apply,localWater};
})();
if(typeof module!=='undefined')module.exports=TerrainGeography;
