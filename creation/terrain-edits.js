'use strict';
// Commands are kept separately from seed/settings; replayed after geography.
const TerrainEdits=(()=>{
 const C=typeof module!=='undefined'?require('./terrain-core.js'):TerrainCore,G=typeof module!=='undefined'?require('./terrain-geography.js'):TerrainGeography;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),MODES=['raise','lower','flatten','smooth','sculpt','biome','vegetation','exclude','restore'];
 function sanitize(edits){if(!Array.isArray(edits))return [];return edits.slice(0,100).filter(s=>s&&MODES.includes(s.mode)&&[s.radius,s.strength,s.falloff].every(Number.isFinite)&&Array.isArray(s.points)).map(s=>({mode:s.mode,radius:clamp(s.radius,.008,.15),strength:clamp(s.strength,0,1),falloff:clamp(s.falloff,.15,3),target:Number.isFinite(s.target)?clamp(s.target,0,2000):0,biome:clamp(Math.round(s.biome||2),1,8),points:s.points.slice(0,64).filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)).map(p=>p.map(x=>clamp(x,0,1)))})).filter(s=>s.points.length)}
 function landmarks(list){return Array.isArray(list)?list.slice(0,100).filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string'&&[p.u,p.v].every(Number.isFinite)).map(p=>({id:p.id.slice(0,80),name:p.name.slice(0,60),u:clamp(p.u,0,1),v:clamp(p.v,0,1)})):[]}
 function apply(t,commands,marks){const edits=sanitize(commands),n=Math.min(t.n,256),base=G.coarse(t,n),a=base.slice(),biome=new Uint8Array(n*n),density=new Float32Array(n*n).fill(1),excluded=new Uint8Array(n*n);let changed=false;
 for(const s of edits){for(const [u,v] of s.points){const cx=u*(n-1),cy=v*(n-1),r=s.radius*(n-1);const x0=Math.max(0,Math.floor(cx-r)),x1=Math.min(n-1,Math.ceil(cx+r)),y0=Math.max(0,Math.floor(cy-r)),y1=Math.min(n-1,Math.ceil(cy+r));const prev=s.mode==='smooth'?a.slice():a;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const distance=Math.hypot(x-cx,y-cy)/r;if(distance>=1)continue;const w=Math.pow(1-distance,s.falloff)*s.strength,i=y*n+x;
 switch(s.mode){case 'raise':case 'lower':case 'sculpt':a[i]=clamp(a[i]+(s.mode==='lower'?-1:s.mode==='sculpt'?1-distance:1)*w*24,0,2000);changed=true;break;
 case 'flatten':a[i]+=(s.target-a[i])*w;changed=true;break;
 case 'smooth':{let sum=0,k=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<n&&yy<n){sum+=prev[yy*n+xx];k++}}a[i]+=(sum/k-a[i])*w;changed=true;break}
 case 'biome':if(w>.12)biome[i]=s.biome;break;
 case 'vegetation':density[i]=clamp(density[i]+w*(s.target===0?-1:1),0,2);break;
 case 'exclude':if(w>.12)excluded[i]=1;break;
 case 'restore':if(w>.12){biome[i]=0;density[i]=1;excluded[i]=0}break;
 }}}}
 if(changed){const delta=a.map((v,i)=>v-base[i]);for(let y=0;y<t.n;y++)for(let x=0;x<t.n;x++){const i=y*t.n+x;t.heights[i]=clamp(t.heights[i]+G.sampleGrid(delta,n,x/(t.n-1),y/(t.n-1)),0,2000)}G.range(t)}
 t.manual={n,biome,density,excluded,landmarks:landmarks(marks)};return t}
 function at(t,u,v){const m=t.manual;if(!m)return {biome:0,density:1,excluded:false};const i=Math.round(clamp(v,0,1)*(m.n-1))*m.n+Math.round(clamp(u,0,1)*(m.n-1));return {biome:m.biome[i],density:m.density[i],excluded:!!m.excluded[i]}}
 return {MODES,sanitize,landmarks,apply,at};
})();
if(typeof module!=='undefined')module.exports=TerrainEdits;
