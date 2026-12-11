'use strict';
// Illustrative JS reference, not a port of native Godot or SEP-A.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.UnitSim=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
const DT=1/60,W=1024,H=640,defaults=Object.freeze({seed:12345,count:1000,speed:36,radius:2.5,range:12,refresh:12,target:'local',separation:'grid',strength:.65,budget:24,scenario:'clash',combat:false});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function normalize(o={}){const c={...defaults,...o};for(const [k,min,max] of [['seed',0,2147483647],['count',20,5000],['speed',0,120],['radius',1,6],['range',0,100],['refresh',1,120],['strength',0,1],['budget',4,64]]){const v=Number(c[k]);c[k]=clamp(Number.isFinite(v)?v:defaults[k],min,max);if(['seed','count','refresh','budget'].includes(k))c[k]=Math.round(c[k])}c.count-=c.count%2;for(const [k,values] of [['target',['slot','local']],['separation',['off','grid']],['scenario',['clash','dense','idle']]])if(!values.includes(c[k]))c[k]=defaults[k];c.combat=c.combat===true;return c}
function create(options){const c=normalize(options),n=c.count,half=n/2,x=new Float64Array(n),y=new Float64Array(n),hp=new Float64Array(n).fill(100),target=new Int32Array(n).fill(-1),damage=new Float64Array(n),dx=new Float64Array(n),dy=new Float64Array(n),cell=16,cols=Math.ceil(W/cell),rows=Math.ceil(H/cell),heads=new Int32Array(cols*rows),next=new Int32Array(n);let seed=c.seed;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const width=Math.ceil(Math.sqrt(half*1.1)),spacing=c.scenario==='dense'?c.radius*1.7:Math.max(c.radius*2.3,5);
for(let i=0;i<n;i++){const j=i%half,side=i<half?-1:1;x[i]=clamp(W/2+side*((c.scenario==='dense'?40:130)+(j%width)*spacing)+(r()-.5)*.5,c.radius,W-c.radius);y[i]=clamp(H/2+(Math.floor(j/width)-(Math.ceil(half/width)-1)/2)*spacing+(r()-.5)*.5,c.radius,H-c.radius)}
return {c,n,half,x,y,hp,target,damage,dx,dy,cell,cols,rows,heads,next,tick:0,stats:{},totals:{targetChecks:0,pairChecks:0,overlaps:0,correction:0,moved:0,attacks:0}}}
function grid(s){s.heads.fill(-1);for(let i=s.n-1;i>=0;i--){if(s.hp[i]<=0)continue;const k=Math.floor(s.y[i]/s.cell)*s.cols+Math.floor(s.x[i]/s.cell);s.next[i]=s.heads[k];s.heads[k]=i}}
function step(s){const {c,n,half,x,y,hp,target,damage,dx,dy,cell,cols,rows,heads,next}=s,stats={targetChecks:0,pairChecks:0,overlaps:0,correction:0,moved:0,attacks:0,aliveBlue:0,aliveRed:0};if(c.target==='local')grid(s);
let blue=-1,red=-1;for(let i=0;i<n;i++)if(hp[i]>0){if(i<half){if(blue<0)blue=i}else if(red<0)red=i}
for(let i=0;i<n;i++){if(hp[i]<=0)continue;const enemy=i<half?red:blue;let t=target[i];if(enemy<0){target[i]=-1;continue}
if(t<0||hp[t]<=0||s.tick%c.refresh===i%c.refresh){let best=i<half?i+half:i-half;if(hp[best]<=0)best=enemy;let bd=(x[best]-x[i])**2+(y[best]-y[i])**2;stats.targetChecks++;
if(t>=0&&hp[t]>0){const d=(x[t]-x[i])**2+(y[t]-y[i])**2;stats.targetChecks++;if(d<bd){best=t;bd=d}}
if(c.target==='local'){let checks=0,cx=Math.floor(x[i]/cell),cy=Math.floor(y[i]/cell);outer:for(let yy=Math.max(0,cy-3);yy<=Math.min(rows-1,cy+3);yy++)for(let xx=Math.max(0,cx-3);xx<=Math.min(cols-1,cx+3);xx++)for(let j=heads[yy*cols+xx];j!==-1;j=next[j]){if(checks++>=c.budget*4)break outer;if((j<half)===(i<half))continue;stats.targetChecks++;const d=(x[j]-x[i])**2+(y[j]-y[i])**2;if(d<bd){best=j;bd=d}}}target[i]=best}}
dx.fill(0);dy.fill(0);damage.fill(0);
for(let i=0;i<n;i++){const t=target[i];if(hp[i]<=0||t<0||hp[t]<=0)continue;const vx=x[t]-x[i],vy=y[t]-y[i],d=Math.hypot(vx,vy),reach=c.radius*2+c.range;if(c.scenario!=='idle'&&d>reach){const a=Math.min(c.speed*DT,Math.max(0,(d-reach)/2));dx[i]=vx/d*a;dy[i]=vy/d*a;stats.moved+=a}}
for(let i=0;i<n;i++)if(hp[i]>0){x[i]=clamp(x[i]+dx[i],c.radius,W-c.radius);y[i]=clamp(y[i]+dy[i],c.radius,H-c.radius)}
if(c.separation==='grid'){grid(s);dx.fill(0);dy.fill(0);const min=c.radius*2;
for(let i=0;i<n;i++){if(hp[i]<=0)continue;const cx=Math.floor(x[i]/cell),cy=Math.floor(y[i]/cell);let checks=0;outer:for(let yy=Math.max(0,cy-1);yy<=Math.min(rows-1,cy+1);yy++)for(let xx=Math.max(0,cx-1);xx<=Math.min(cols-1,cx+1);xx++)for(let j=heads[yy*cols+xx];j!==-1;j=next[j]){if(j===i)continue;if(checks++>=c.budget)break outer;if(j<i)continue;stats.pairChecks++;let vx=x[j]-x[i],vy=y[j]-y[i],d2=vx*vx+vy*vy;if(d2>=min*min)continue;stats.overlaps++;let d=Math.sqrt(d2);if(d<1e-9){vx=1;vy=0;d=0}const a=(min-d)*c.strength*.5,inv=d>1e-9?1/d:1;dx[i]-=vx*inv*a;dy[i]-=vy*inv*a;dx[j]+=vx*inv*a;dy[j]+=vy*inv*a}}
for(let i=0;i<n;i++)if(hp[i]>0){const len=Math.hypot(dx[i],dy[i]),k=len>c.radius?c.radius/len:1,xx=clamp(x[i]+dx[i]*k,c.radius,W-c.radius),yy=clamp(y[i]+dy[i]*k,c.radius,H-c.radius);stats.correction+=Math.hypot(xx-x[i],yy-y[i]);x[i]=xx;y[i]=yy}}
if(c.combat){const reach=c.radius*2+c.range;for(let i=0;i<n;i++){const t=target[i];if(hp[i]>0&&t>=0&&hp[t]>0&&(x[t]-x[i])**2+(y[t]-y[i])**2<=reach*reach){damage[t]+=20*DT;stats.attacks++}}}
for(let i=0;i<n;i++){hp[i]=Math.max(0,hp[i]-damage[i]);if(hp[i]>0){if(i<half)stats.aliveBlue++;else stats.aliveRed++}}
s.tick++;s.stats=stats;for(const k in s.totals)s.totals[k]+=stats[k];return stats}
function snapshot(s){return {schema:'nexus-unit-sim-v1',engine:'js-reference-01',hz:60,world:{width:W,height:H,units:'abstract'},config:{...s.c},ticks:s.tick,stats:{...s.stats},totals:{...s.totals}}}
return Object.freeze({DT,W,H,defaults,normalize,create,step,snapshot});
});
