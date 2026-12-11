'use strict';
// Illustrative JS reference, not a port of native Godot or SEP-A.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.UnitSim=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
const DT=1/60,W=1024,H=640,defaults=Object.freeze({seed:12345,count:1000,speed:36,radius:2.5,range:12,blueProfile:'custom',redProfile:'custom',moveMode:'legacy',meleeRange:1,rangedRange:45,rangedSpeed:.85,preferredRatio:.8,arrivalBand:2,retreat:false,closure:'half',refresh:12,target:'local',targetBudget:96,searchCells:3,retention:10,platoonSize:16,separation:'grid',strength:.65,budget:24,sepIterations:2,sepMaxStep:1,sepIgnoreTiny:0,sepSideSlip:.35,sepStationaryBlockers:true,scenario:'clash',terrain:'flat',blueSlope:50,redSlope:50,reachFilter:true,navMode:'direct',navBudget:512,navQueue:64,navRequests:48,navRepath:3,navRetry:60,combat:false});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function normalize(o={}){const c={...defaults,...o};for(const [k,min,max] of [['seed',0,2147483647],['count',20,5000],['speed',0,120],['radius',1,6],['range',0,100],['meleeRange',0,10],['rangedRange',5,150],['rangedSpeed',.1,2],['preferredRatio',.1,1],['arrivalBand',0,15],['refresh',1,120],['strength',0,1],['budget',4,64],['targetBudget',4,512],['searchCells',1,12],['retention',0,50],['platoonSize',4,64],['sepIterations',1,4],['sepMaxStep',.05,2],['sepIgnoreTiny',0,1],['sepSideSlip',0,1],['blueSlope',0,89],['redSlope',0,89],['navBudget',32,8192],['navQueue',4,128],['navRequests',1,256],['navRepath',1,12],['navRetry',10,240]]){const v=Number(c[k]);c[k]=clamp(Number.isFinite(v)?v:defaults[k],min,max);if(['seed','count','refresh','budget','targetBudget','searchCells','platoonSize','sepIterations','navBudget','navQueue','navRequests','navRepath','navRetry'].includes(k))c[k]=Math.round(c[k])}c.count-=c.count%2;for(const [k,values] of [['blueProfile',['custom','melee','ranged']],['redProfile',['custom','melee','ranged']],['moveMode',['legacy','hold','standoff']],['closure',['half','full']],['target',['slot','local','exact','platoon']],['separation',['off','grid','iterative','forward','deep','soft','lane']],['navMode',['direct','astar','shared','flow','portal']],['terrain',['flat','wall','river','bridge','plateau','slope','choke']],['scenario',['clash','dense','idle','lanes','crush','crossflow','surround','blocker']]])if(!values.includes(c[k]))c[k]=defaults[k];c.reachFilter=c.reachFilter===true;c.retreat=c.retreat===true;c.combat=c.combat===true;c.sepStationaryBlockers=c.sepStationaryBlockers===true;return c}
const MOVE=Object.freeze({IDLE:0,APPROACH:1,HOLD:2,RETREAT:3,ORDER:4,ARRIVED:5});
// Static navigation raster. Cells are conservative centre-space certificates, not an exact mesh.
const TC=8,TW=W/TC,TH=H/TC,TN=TW*TH,LAND=0,WALL=1,WATER=2,BRIDGE=3,SLOPE=4;
function terrainIndex(x,y){return Math.max(0,Math.min(TH-1,Math.floor(y/TC)))*TW+Math.max(0,Math.min(TW-1,Math.floor(x/TC)))}
function buildTerrain(c){
 if(c.terrain==='flat')return null;
 const material=new Uint8Array(TN),slope=new Uint8Array(TN),height=new Uint8Array(TN),los=new Uint8Array(TN);
 for(let y=0;y<TH;y++)for(let x=0;x<TW;x++){const i=y*TW+x,mid=Math.abs(y-TH/2+.5),strip=x>=61&&x<=66;
 if(c.terrain==='wall'&&strip)material[i]=WALL;
 if((c.terrain==='river'||c.terrain==='bridge')&&x>=59&&x<=68)material[i]=c.terrain==='bridge'&&mid<3?BRIDGE:WATER;
 if(c.terrain==='choke'&&strip&&mid>=2)material[i]=WALL;
 if(c.terrain==='plateau'){if(x>=68)height[i]=80;if(x>=62&&x<68){height[i]=(x-61)*12;material[i]=SLOPE;slope[i]=mid<5?28:75}}
 if(c.terrain==='slope'&&x>=57&&x<=70){material[i]=SLOPE;slope[i]=y<TH/2?35:60;height[i]=Math.min(80,(x-56)*6)}
 if(material[i]===WALL||slope[i]>=70)los[i]=1;
 }
 function profile(limit){const blocked=new Uint8Array(TN),raw=new Uint8Array(TN),regions=new Int32Array(TN),nearest=new Int32Array(TN).fill(-1),queue=new Int32Array(TN);
 for(let i=0;i<TN;i++)raw[i]=material[i]===WALL||material[i]===WATER||slope[i]>limit?1:0;
 // Expand obstacle cells conservatively: any point in an adjacent cell might approach
 // the obstacle by less than radius. At radius <=6 and cell 8 this is a one-cell halo.
 for(let y=0;y<TH;y++)for(let x=0;x<TW;x++){const i=y*TW+x;for(let yy=Math.max(0,y-1);yy<=Math.min(TH-1,y+1)&&!blocked[i];yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(TW-1,x+1);xx++)if(raw[yy*TW+xx]){blocked[i]=1;break}}
 function neighbors(i,fn){const x=i%TW,y=(i/TW)|0;if(x)fn(i-1);if(x<TW-1)fn(i+1);if(y)fn(i-TW);if(y<TH-1)fn(i+TW)}
 let count=0,legal=0;for(let i=0;i<TN;i++){if(blocked[i])continue;legal++;if(regions[i])continue;let h=0,t=0;queue[t++]=i;regions[i]=++count;while(h<t){const j=queue[h++];neighbors(j,k=>{if(!blocked[k]&&!regions[k]){regions[k]=count;queue[t++]=k}})}}
 let h=0,t=0;for(let i=0;i<TN;i++)if(!blocked[i]){nearest[i]=i;queue[t++]=i}while(h<t){const j=queue[h++];neighbors(j,k=>{if(nearest[k]<0){nearest[k]=nearest[j];queue[t++]=k}})}
 if(!legal)throw Error('No legal terrain for slope profile.');return {blocked,regions,nearest,count,legal,limit}}
 const blue=profile(c.blueSlope),red=c.redSlope===c.blueSlope?blue:profile(c.redSlope);
 return {material,slope,height,los,profiles:[blue,red],cols:TW,rows:TH,cell:TC,relocated:0};
}
// Supercover traversal: exact cell crossings including both side cells at a corner.
// Closed obstacle cells are conservative; never skip intermediate cells.
function clearSegment(mask,x,y,xx,yy){let ix=Math.floor(x/TC),iy=Math.floor(y/TC),ex=Math.floor(xx/TC),ey=Math.floor(yy/TC);const vx=xx-x,vy=yy-y,sx=Math.sign(vx),sy=Math.sign(vy),dx=sx?TC/Math.abs(vx):Infinity,dy=sy?TC/Math.abs(vy):Infinity;let tx=sx?((sx>0?(ix+1)*TC:ix*TC)-x)/vx:Infinity,ty=sy?((sy>0?(iy+1)*TC:iy*TC)-y)/vy:Infinity;
 const blocked=(a,b)=>a<0||a>=TW||b<0||b>=TH||mask[b*TW+a]!==0;
 if(blocked(ix,iy))return false;
 while(ix!==ex||iy!==ey){if(ix===ex)tx=Infinity;if(iy===ey)ty=Infinity;if(Math.abs(tx-ty)<1e-12){if(blocked(ix+sx,iy)||blocked(ix,iy+sy))return false;ix+=sx;iy+=sy;tx+=dx;ty+=dy}else if(tx<ty){ix+=sx;tx+=dx}else{iy+=sy;ty+=dy}if(blocked(ix,iy))return false}return true}
function acceptTerrain(s,i,xx,yy,stats,correction=false){if(!s.terrain||xx===s.x[i]&&yy===s.y[i])return 1;const mask=s.terrain.profiles[i<s.half?0:1].blocked,x=s.x[i],y=s.y[i];stats.terrainSweeps++;if(clearSegment(mask,x,y,xx,yy))return 1;let lo=0,hi=1;for(let k=0;k<8;k++){const m=(lo+hi)/2;if(clearSegment(mask,x,y,x+(xx-x)*m,y+(yy-y)*m))lo=m;else hi=m}if(correction)stats.terrainSepBlocked++;else stats.terrainMoveBlocked++;return lo}
function regionFor(s,i,j){return s.terrain.profiles[i<s.half?0:1].regions[terrainIndex(s.x[j],s.y[j])]}
function canEngage(s,i,j,stats){if(!s.terrain)return true;const vx=s.x[j]-s.x[i],vy=s.y[j]-s.y[i];if(vx*vx+vy*vy>s.attackReach[i]**2+1e-6)return false; if(stats)stats.losChecks++;const clear=clearSegment(s.terrain.los,s.x[i],s.y[i],s.x[j],s.y[j]);if(!clear&&stats)stats.losBlocked++;return clear}
function reachable(s,i,j,stats){if(!s.terrain||!s.c.reachFilter)return true;if(stats)stats.regionChecks++;const a=regionFor(s,i,i),b=regionFor(s,i,j);if(a>0&&a===b)return true;if(s.kind[i]===2&&(canEngage(s,i,j,stats)||(s.nav&&firingSpot(s,i,j,stats)>=0)))return true;if(stats)stats.unreachableRejected++;return false}
// Bounded, deterministic static-grid routing. All jobs are resumable across ticks.
// Shared routes use exact start/goal cells; flow fields use goal cell only.
const cellX=i=>(i%TW+.5)*TC,cellY=i=>((i/TW|0)+.5)*TC;
function adjacent(i,fn){const x=i%TW,y=i/TW|0;if(x>0)fn(i-1);if(x<TW-1)fn(i+1);if(y>0)fn(i-TW);if(y<TH-1)fn(i+TW)}
function manhattan(a,b){return Math.abs(a%TW-b%TW)+Math.abs((a/TW|0)-(b/TW|0))}
function heapPush(h,i,p){let n=h.length;h.push([i,p]);while(n){const parent=(n-1)>>1;if(h[parent][1]<=p)break;h[n]=h[parent];n=parent}h[n]=[i,p]}
function heapPop(h){const top=h[0],last=h.pop();if(h.length){let i=0;while(i*2+1<h.length){let j=i*2+1;if(j+1<h.length&&h[j+1][1]<h[j][1])j++;if(h[j][1]>=last[1])break;h[i]=h[j];i=j}h[i]=last}return top}
function navCreate(n){return {queue:[],cache:new Map(),pending:new Map(),firing:new Map(),route:Array(n).fill(null),goal:new Int32Array(n).fill(-1),target:new Int32Array(n).fill(-1),cursor:new Int32Array(n),retry:new Int32Array(n),waypoint:new Int32Array(n).fill(-1),remaining:0,fireRemaining:0,peak:0}}
function navStore(map,key,value,cap,release=false){map.delete(key);map.set(key,value);while(map.size>cap){const k=map.keys().next().value,old=map.get(k);map.delete(k);if(release){old.status='evicted';old.path=old.dist=null}}}
function navJob(s,side,start,goal,key,flow){const dist=new Int32Array(TN).fill(-1),parent=flow?null:new Int32Array(TN).fill(-1),closed=flow?null:new Uint8Array(TN),heap=[],fifo=flow?new Int32Array(TN):null;dist[flow?goal:start]=0;if(flow)fifo[0]=goal;else heapPush(heap,start,manhattan(start,goal));return {side,start,goal,key,flow,dist,parent,closed,heap,fifo,head:0,tail:flow?1:0,status:'pending',path:null}}
function finishNav(s,j,ok,stats){const nav=s.nav;j.status=ok?'ready':'failed';j.finishedTick=s.tick;if(ok&&!j.flow){const path=[];for(let i=j.goal;i>=0;i=j.parent[i]){path.push(i);if(i===j.start)break}j.path=path.reverse()}if(ok)stats.navCompleted++;else stats.navFailed++;if(j.key!==null){nav.pending.delete(j.key);navStore(nav.cache,j.key,j,128,true)}// Release search scratch, retaining only the result.
 j.parent=j.closed=j.heap=j.fifo=null;if(!j.flow||!ok)j.dist=null}
function navWork(s,stats){const nav=s.nav;if(!nav)return;nav.remaining=s.c.navRequests;nav.fireRemaining=s.c.navRequests;let budget=s.c.navBudget;
 while(budget>0&&nav.queue.length){const j=nav.queue.shift();if(j.cancelled){j.status='evicted';j.parent=j.closed=j.heap=j.fifo=j.dist=null;continue}const mask=s.terrain.profiles[j.side].blocked;let slice=Math.min(64,budget);
 while(slice>0&&j.status==='pending'){if(j.flow){if(j.head===j.tail){finishNav(s,j,true,stats);break}const i=j.fifo[j.head++];slice--;budget--;stats.navExpansions++;adjacent(i,k=>{if(!mask[k]&&j.dist[k]<0){j.dist[k]=j.dist[i]+1;j.fifo[j.tail++]=k}})}
 else{if(!j.heap.length){finishNav(s,j,false,stats);break}const [i]=heapPop(j.heap);slice--;budget--;stats.navExpansions++;if(j.closed[i])continue;j.closed[i]=1;if(i===j.goal){finishNav(s,j,true,stats);break}adjacent(i,k=>{const d=j.dist[i]+1;if(!mask[k]&&!j.closed[k]&&(j.dist[k]<0||d<j.dist[k])){j.dist[k]=d;j.parent[k]=i;heapPush(j.heap,k,d+manhattan(k,j.goal))}})}}
 if(j.status==='pending')nav.queue.push(j);
 }
 stats.navQueueDepth=nav.queue.length;nav.peak=Math.max(nav.peak,nav.queue.length)
}
function firingSpot(s,i,j,stats){const nav=s.nav;if(!nav||s.kind[i]!==2||j<0)return -1;const side=i<s.half?0:1,p=s.terrain.profiles[side],region=p.regions[terrainIndex(s.x[i],s.y[i])],target=terrainIndex(s.x[j],s.y[j]),reach=s.attackReach[i];if(!region)return -1;
 const key=side+':'+region+':'+target+':'+reach;let candidates=nav.firing.get(key);
 if(!candidates){if(!stats||nav.fireRemaining<=0)return -1;nav.fireRemaining--;if(stats)stats.navFiringSearches++;candidates=[];const tx=cellX(target),ty=cellY(target);for(const ratio of [.9,.65,.4])for(let k=0;k<16;k++){const a=k*Math.PI/8,r=Math.max(0,(reach-TC)*ratio),px=tx+Math.cos(a)*r,py=ty+Math.sin(a)*r;if(px<s.c.radius||px>W-s.c.radius||py<s.c.radius||py>H-s.c.radius)continue;const q=terrainIndex(px,py);if(p.regions[q]!==region||candidates.includes(q))continue;if(clearSegment(s.terrain.los,cellX(q),cellY(q),tx,ty))candidates.push(q)}navStore(nav.firing,key,candidates,256)}
 let best=-1,bd=Infinity;for(const q of candidates){const dx=cellX(q)-s.x[j],dy=cellY(q)-s.y[j];if(dx*dx+dy*dy>reach*reach||!clearSegment(s.terrain.los,cellX(q),cellY(q),s.x[j],s.y[j]))continue;const d=(cellX(q)-s.x[i])**2+(cellY(q)-s.y[i])**2;if(d<bd){bd=d;best=q}}return best
}
function portalPath(s,side,start,goal){const p=s.terrain.profiles[side],sx=start%TW,gx=goal%TW,left=55,right=72;if(!((sx<=left&&gx>=right)||(sx>=right&&gx<=left)))return null;let row=-1,best=Infinity;
 for(let y=0;y<TH;y++){let ok=true;for(let x=left;x<=right;x++)if(p.blocked[y*TW+x]){ok=false;break}if(!ok)continue;const a=y*TW+(sx<=left?left:right),b=y*TW+(sx<=left?right:left);if(!clearSegment(p.blocked,cellX(start),cellY(start),cellX(a),cellY(a))||!clearSegment(p.blocked,cellX(b),cellY(b),cellX(goal),cellY(goal)))continue;const d=manhattan(start,a)+manhattan(goal,b);if(d<best){best=d;row=y}}
 if(row<0)return null;return [start,row*TW+(sx<=left?left:right),row*TW+(sx<=left?right:left),goal]
}
function navInvalidate(s,i,stats){if(s.nav.route[i]){stats.navInvalidated++;const r=s.nav.route[i];if(r.key===null&&r.status==='pending')r.cancelled=true}s.nav.route[i]=null;s.nav.goal[i]=-1;s.nav.cursor[i]=0;s.nav.retry[i]=0}
function navDirection(s,i,j,stats){const nav=s.nav,c=s.c,side=i<s.half?0:1,p=s.terrain.profiles[side],x=s.x[i],y=s.y[i],tx=s.x[j],ty=s.y[j],start=terrainIndex(x,y),enemy=terrainIndex(tx,ty);nav.waypoint[i]=-1;
 if(nav.target[i]!==j){navInvalidate(s,i,stats);nav.target[i]=j}
 // A certificate is checked against the current position and target, not merely a region ID.
 stats.navDirectChecks++;if(clearSegment(p.blocked,x,y,tx,ty)){if(nav.route[i])navInvalidate(s,i,stats);stats.navDirect++;return -2}
 if(canEngage(s,i,j,null)){stats.navDirect++;return -3}
 let goal=enemy;if(s.kind[i]===2){const spot=firingSpot(s,i,j,stats);if(spot>=0){goal=spot;stats.navFiringGoals++}}
 if(!p.regions[start]||p.regions[start]!==p.regions[goal]){stats.navNoRoute++;navInvalidate(s,i,stats);return -1}
 // Reuse the old cell goal until it has drifted beyond the configured threshold.
 if(nav.goal[i]>=0&&(manhattan(nav.goal[i],goal)>=c.navRepath||nav.route[i]&&nav.route[i].status==='ready'&&nav.goal[i]!==goal&&terrainIndex(x,y)===nav.goal[i]))navInvalidate(s,i,stats);
 if(nav.goal[i]>=0&&p.regions[start]===p.regions[nav.goal[i]])goal=nav.goal[i];
 let route=nav.route[i];
 if(route&&route.status==='evicted'){navInvalidate(s,i,stats);route=null}
 if(route&&route.status==='failed'){if(s.tick<route.finishedTick+c.navRetry){stats.navNoRoute++;return -1}navInvalidate(s,i,stats);route=null}
 if(!route){if(s.tick<nav.retry[i]){stats.navWaiting++;return -1}const mode=c.navMode,flow=mode==='flow',key=mode==='astar'?null:side+':'+mode+':'+(flow?'':start+':')+goal;
 if(key!==null&&nav.cache.get(key)?.status==='failed'&&s.tick>=nav.cache.get(key).finishedTick+c.navRetry)nav.cache.delete(key);
 if(key!==null&&(nav.cache.has(key)||nav.pending.has(key))){route=nav.cache.get(key)||nav.pending.get(key);stats.navReuse++}
 else if(nav.remaining<=0||nav.queue.length>=c.navQueue){stats.navDeferred++;stats.navWaiting++;return -1}
 else{nav.remaining--;stats.navRequests++;const path=mode==='portal'?portalPath(s,side,start,goal):null;
 if(path){route={status:'ready',path,flow:false,goal};stats.navPortalRoutes++;stats.navCompleted++;navStore(nav.cache,key,route,128,true)}
 else{route=navJob(s,side,start,goal,key,flow);nav.queue.push(route);if(key!==null)nav.pending.set(key,route)}}
 nav.route[i]=route;nav.goal[i]=goal;nav.cursor[i]=0;nav.retry[i]=s.tick+c.navRetry;
 }
 if(route.status==='pending'){stats.navWaiting++;return -1}
 if(route.status==='failed'){stats.navNoRoute++;return -1}
 let wp=-1;
 if(route.flow){const d=route.dist[start];if(d<0){navInvalidate(s,i,stats);stats.navNoRoute++;return -1}if(d===0)wp=start;else adjacent(start,k=>{if(wp<0&&route.dist[k]===d-1)wp=k})}
 else{const path=route.path;let k=nav.cursor[i];while(k<path.length-1&&Math.hypot(x-cellX(path[k]),y-cellY(path[k]))<.35)k++;if(k<path.length-1&&path[k]===start&&clearSegment(p.blocked,x,y,cellX(path[k+1]),cellY(path[k+1])))k++;nav.cursor[i]=k;wp=path[k]}
 if(wp<0){navInvalidate(s,i,stats);stats.navNoRoute++;return -1}
 if(!clearSegment(p.blocked,x,y,cellX(wp),cellY(wp))){if(route.flow)wp=start;else{navInvalidate(s,i,stats);stats.navWaiting++;return -1}}
 if(Math.hypot(x-cellX(wp),y-cellY(wp))<.1&&wp===route.goal){navInvalidate(s,i,stats);nav.retry[i]=s.tick+c.navRetry;stats.navNoRoute++;return -1}
 nav.waypoint[i]=wp;stats.navFollowing++;return wp
}
function terrainSummary(s){const t=s.terrain;return t?{kind:s.c.terrain,cell:t.cell,cols:t.cols,rows:t.rows,relocated:t.relocated,profiles:t.profiles.map(p=>({slopeLimit:p.limit,regions:p.count,legalCells:p.legal}))}:{kind:'flat',cell:TC,cols:TW,rows:TH,relocated:0,profiles:[{slopeLimit:s.c.blueSlope,regions:1,legalCells:TN},{slopeLimit:s.c.redSlope,regions:1,legalCells:TN}]}}
function create(options){const c=normalize(options);if(c.target==='exact'&&c.count>500)throw Error('Exact nearest reference is limited to 500 total units.');if(c.terrain!=='flat'&&!['clash','dense','idle'].includes(c.scenario))throw Error('Terrain maps require Open clash, Dense contact or Stationary armies.');const terrain=buildTerrain(c);const n=c.count,half=n/2,x=new Float64Array(n),y=new Float64Array(n),hp=new Float64Array(n).fill(100),target=new Int32Array(n).fill(-1),damage=new Float64Array(n),dx=new Float64Array(n),dy=new Float64Array(n),cell=16,cols=Math.ceil(W/cell),rows=Math.ceil(H/cell),heads=new Int32Array(cols*rows),next=new Int32Array(n),enemyHeads=new Int32Array(cols*rows*2),enemyNext=new Int32Array(n),groupCount=Math.ceil(half/c.platoonSize),groupTargets=new Int32Array(groupCount*2).fill(-1);const goalX=new Float64Array(n).fill(NaN),goalY=new Float64Array(n).fill(NaN),fixed=new Uint8Array(n),intentX=new Float64Array(n),intentY=new Float64Array(n),corrX=new Float64Array(n),corrY=new Float64Array(n),corrTravel=new Float64Array(n),pairIds=new Int32Array(c.budget),pairDepth=new Float64Array(c.budget),kind=new Uint8Array(n),attackReach=new Float64Array(n),preferredReach=new Float64Array(n),unitSpeed=new Float64Array(n),mode=new Uint8Array(n),heldTarget=new Int32Array(n).fill(-1),acceptedX=new Float64Array(n),acceptedY=new Float64Array(n),facingX=new Float64Array(n),facingY=new Float64Array(n);let seed=c.seed;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const width=Math.ceil(Math.sqrt(half*1.1)),spacing=c.scenario==='dense'?c.radius*1.7:Math.max(c.radius*2.3,5);
for(let i=0;i<n;i++){const j=i%half,side=i<half?-1:1;x[i]=clamp(W/2+side*((c.scenario==='dense'?40:130)+(j%width)*spacing)+(r()-.5)*.5,c.radius,W-c.radius);y[i]=clamp(H/2+(Math.floor(j/width)-(Math.ceil(half/width)-1)/2)*spacing+(r()-.5)*.5,c.radius,H-c.radius)}
// Authored flat stress layouts. Scripted orders intentionally isolate crowd behavior from target choice.
if(!['clash','dense','idle'].includes(c.scenario)){
 const sp=Math.min(c.radius*(c.scenario==='crush'?1.25:2.15),8),colsFit=Math.ceil(Math.sqrt(half)),rowsFit=Math.ceil(half/colsFit);
 for(let i=0;i<n;i++){const j=i%half,side=i<half?-1:1,u=(j%colsFit-(colsFit-1)/2)*sp,v=(Math.floor(j/colsFit)-(rowsFit-1)/2)*sp;let px=W/2+side*220+u,py=H/2+v;
 if(c.scenario==='lanes'||c.scenario==='crush'){px=W/2+side*(c.scenario==='crush'?110:240)+u;py=H/2+v+(c.scenario==='lanes'?side*sp*.5:0);goalX[i]=W/2-side*220+u;goalY[i]=py}
 if(c.scenario==='crossflow'){if(i<half){px=W/2-260+u;py=H/2+v;goalX[i]=W/2+260+u;goalY[i]=py}else{px=W/2+u;py=H/2-145+v*.65;goalX[i]=px;goalY[i]=H/2+145+v*.65}}
 if(c.scenario==='surround'){if(i<half){const angle=j*2.399963229728653,rad=140+Math.sqrt(j)*Math.min(2.5,c.radius);px=W/2+Math.cos(angle)*rad;py=H/2+Math.sin(angle)*rad;goalX[i]=W/2;goalY[i]=H/2}else{px=W/2+u*.75;py=H/2+v*.75;fixed[i]=1}}
 if(c.scenario==='blocker'){if(i<half){px=W/2-230+u;py=H/2+v;goalX[i]=W/2+200+u;goalY[i]=py}else{const rowWidth=Math.max(1,Math.floor(420/sp));px=W/2+Math.floor(j/rowWidth)*sp;py=H/2+(j%rowWidth-(rowWidth-1)/2)*sp;fixed[i]=1}}
 x[i]=clamp(px+(r()-.5)*.2,c.radius,W-c.radius);y[i]=clamp(py+(r()-.5)*.2,c.radius,H-c.radius);if(Number.isFinite(goalX[i])){goalX[i]=clamp(goalX[i],c.radius,W-c.radius);goalY[i]=clamp(goalY[i],c.radius,H-c.radius)}
 }
}
for(let i=0;i<n;i++){const p=i<half?c.blueProfile:c.redProfile;kind[i]=p==='ranged'?2:p==='melee'?1:0;const gap=p==='ranged'?c.rangedRange:p==='melee'?c.meleeRange:c.range;attackReach[i]=2*c.radius+gap;preferredReach[i]=2*c.radius+gap*c.preferredRatio;unitSpeed[i]=c.speed*(kind[i]===2?c.rangedSpeed:1);facingX[i]=i<half?1:-1}
if(terrain)for(let i=0;i<n;i++){const p=terrain.profiles[i<half?0:1],idx=terrainIndex(x[i],y[i]);if(p.blocked[idx]){const j=p.nearest[idx];x[i]=(j%TW+.5)*TC;y[i]=((j/TW|0)+.5)*TC;terrain.relocated++}}
const regionFallback=terrain?terrain.profiles.map(p=>new Int32Array(p.count+1).fill(-1)):null;
return {c,n,half,x,y,hp,target,damage,dx,dy,terrain,nav:terrain&&c.navMode!=='direct'?navCreate(n):null,crossed:terrain?new Uint8Array(n):null,regionFallback,kind,attackReach,preferredReach,unitSpeed,mode,heldTarget,acceptedX,acceptedY,facingX,facingY,goalX,goalY,fixed,intentX,intentY,corrX,corrY,corrTravel,pairIds,pairDepth,cell,cols,rows,heads,next,enemyHeads,enemyNext,groupCount,groupTargets,tick:0,stats:{},peakCorrection:0,totals:{navRequests:0,navDeferred:0,navExpansions:0,navCompleted:0,navFailed:0,navReuse:0,navInvalidated:0,navWaiting:0,navNoRoute:0,navDirectChecks:0,navDirect:0,navFollowing:0,navPortalRoutes:0,navFiringSearches:0,navFiringGoals:0,navCrossBlue:0,navCrossRed:0,navUniqueCross:0,navQueueDepth:0,regionChecks:0,unreachableRejected:0,noReachableTarget:0,terrainSweeps:0,terrainMoveBlocked:0,terrainSepBlocked:0,terrainMoveRejected:0,terrainSepRejected:0,losChecks:0,losBlocked:0,intentDistance:0,proposedDistance:0,acceptedDistance:0,finalDistance:0,clampedDistance:0,boundaryRejected:0,approaching:0,holding:0,retreating:0,ordered:0,arrived:0,idleUnits:0,holdTransitions:0,blueInRange:0,redInRange:0,blueAttacks:0,redAttacks:0,blueAliveTicks:0,redAliveTicks:0,sepVisits:0,sepBudgetHits:0,sepPasses:0,sepAppliedUnits:0,acquisitions:0,targetSwitches:0,deadReacquires:0,targetVisits:0,gridCells:0,sharedHits:0,inRange:0,aliveUnitTicks:0,targetChecks:0,pairChecks:0,overlaps:0,correction:0,moved:0,attacks:0}}}
function grid(s){s.heads.fill(-1);for(let i=s.n-1;i>=0;i--){if(s.hp[i]<=0)continue;const k=Math.floor(s.y[i]/s.cell)*s.cols+Math.floor(s.x[i]/s.cell);s.next[i]=s.heads[k];s.heads[k]=i}}
// Faction-specific grid buckets keep friendly units out of enemy candidate budgets.
function targetGrid(s){const {enemyHeads:h,enemyNext:next,x,y,hp,half,cols,rows,cell}=s,area=cols*rows;h.fill(-1);for(let i=s.n-1;i>=0;i--){if(hp[i]<=0)continue;const k=(i<half?0:area)+Math.floor(y[i]/cell)*cols+Math.floor(x[i]/cell);next[i]=h[k];h[k]=i}}
function acquire(s,i,enemy,stats,mode,shared=-1){const {c,x,y,hp,half,target,cols,rows,cell,enemyHeads,enemyNext}=s;const old=target[i],oldValid=old>=0&&hp[old]>0,dist=j=>(x[j]-x[i])**2+(y[j]-y[i])**2;let best=-1,bd=Infinity;const slot=i<half?i+half:i-half;
 function consider(j){if(j<0||hp[j]<=0||(j<half)===(i<half)||!reachable(s,i,j,stats))return;const d=dist(j);stats.targetChecks++;if(d<bd||(d===bd&&j<best)){best=j;bd=d}}
 if(hp[slot]>0)consider(slot);else consider(enemy);if(best<0&&s.regionFallback&&c.reachFilter){const r=regionFor(s,i,i);consider(s.regionFallback[i<half?0:1][r]??-1)}
 if(oldValid)consider(old);
 if(mode==='exact'){const start=i<half?half:0,end=start+half;for(let j=start;j<end;j++){stats.targetVisits++;consider(j)}}
 if(mode==='local'){const cx=Math.floor(x[i]/cell),cy=Math.floor(y[i]/cell),offset=i<half?cols*rows:0;let visits=0;outer:for(let r=0;r<=c.searchCells;r++)for(let yy=Math.max(0,cy-r);yy<=Math.min(rows-1,cy+r);yy++)for(let xx=Math.max(0,cx-r);xx<=Math.min(cols-1,cx+r);xx++){if(Math.max(Math.abs(xx-cx),Math.abs(yy-cy))!==r)continue;stats.gridCells++;for(let j=enemyHeads[offset+yy*cols+xx];j!==-1;j=enemyNext[j]){if(visits>=c.targetBudget)break outer;visits++;stats.targetVisits++;consider(j)}}}
 if(mode==='platoon'&&shared>=0&&hp[shared]>0){stats.sharedHits++;consider(shared)}
 if(oldValid&&best>=0&&reachable(s,i,old,null)&&c.retention>0&&best!==old&&bd>=dist(old)*(1-c.retention/100)**2)best=old;return best
}
function step(s,clock){const {c,n,half,x,y,hp,target,damage,dx,dy,cell,cols,rows,heads,next}=s,stats={navRequests:0,navDeferred:0,navExpansions:0,navCompleted:0,navFailed:0,navReuse:0,navInvalidated:0,navWaiting:0,navNoRoute:0,navDirectChecks:0,navDirect:0,navFollowing:0,navPortalRoutes:0,navFiringSearches:0,navFiringGoals:0,navCrossBlue:0,navCrossRed:0,navUniqueCross:0,navQueueDepth:0,regionChecks:0,unreachableRejected:0,noReachableTarget:0,terrainSweeps:0,terrainMoveBlocked:0,terrainSepBlocked:0,terrainMoveRejected:0,terrainSepRejected:0,losChecks:0,losBlocked:0,intentDistance:0,proposedDistance:0,acceptedDistance:0,finalDistance:0,clampedDistance:0,boundaryRejected:0,approaching:0,holding:0,retreating:0,ordered:0,arrived:0,idleUnits:0,holdTransitions:0,blueInRange:0,redInRange:0,blueAttacks:0,redAttacks:0,blueAliveTicks:0,redAliveTicks:0,sepVisits:0,sepBudgetHits:0,sepPasses:0,sepAppliedUnits:0,maxCorrection:0,targetChecks:0,targetVisits:0,gridCells:0,acquisitions:0,targetSwitches:0,deadReacquires:0,sharedHits:0,pairChecks:0,overlaps:0,correction:0,moved:0,attacks:0,inRange:0,aliveUnitTicks:0,aliveBlue:0,aliveRed:0};let mark=clock?clock():0;const times={};function phase(name){if(clock){const now=clock();times[name]=(times[name]||0)+now-mark;mark=now}}
 navWork(s,stats);phase('navigationQueue');
 if(c.target==='local'||c.target==='platoon')targetGrid(s);phase('targetIndex');
 let blue=-1,red=-1;for(let i=0;i<n;i++)if(hp[i]>0){if(i<half){if(blue<0)blue=i}else if(red<0)red=i}
 if(s.regionFallback&&c.reachFilter){for(const a of s.regionFallback)a.fill(-1);for(let j=0;j<n;j++)if(hp[j]>0){const side=j<half?1:0,r=s.terrain.profiles[side].regions[terrainIndex(x[j],y[j])];if(r>0&&s.regionFallback[side][r]<0)s.regionFallback[side][r]=j}}
 if(c.target==='platoon'){for(let side=0;side<2;side++)for(let g=0;g<s.groupCount;g++){const key=side*s.groupCount+g,enemy=side?blue:red,first=side*half+g*c.platoonSize,end=Math.min((side+1)*half,first+c.platoonSize);let leader=first;while(leader<end&&hp[leader]<=0)leader++;const prev=s.groupTargets[key];if(leader>=end||enemy<0){s.groupTargets[key]=-1;continue}if(prev<0||hp[prev]<=0||s.tick%c.refresh===key%c.refresh)s.groupTargets[key]=acquire(s,leader,enemy,stats,'local')}}
 for(let i=0;i<n;i++){if(hp[i]<=0)continue;const enemy=i<half?red:blue,t=target[i];if(enemy<0){target[i]=-1;continue}if((t<0?s.tick===0||s.tick%c.refresh===i%c.refresh:hp[t]<=0||s.tick%c.refresh===i%c.refresh||!reachable(s,i,t,null))){stats.acquisitions++;if(t>=0&&hp[t]<=0)stats.deadReacquires++;const g=(i<half?0:s.groupCount)+Math.floor((i%half)/c.platoonSize);const best=acquire(s,i,enemy,stats,c.target,s.groupTargets[g]);if(t>=0&&best!==t)stats.targetSwitches++;target[i]=best}if(target[i]<0&&s.terrain&&c.reachFilter)stats.noReachableTarget++}
 phase('targeting');
 dx.fill(0);dy.fill(0);damage.fill(0);s.corrX.fill(0);s.corrY.fill(0);s.corrTravel.fill(0);
 // Intent is the desired full-speed displacement, proposal applies the closure clamp,
 // acceptance applies world bounds, and separation is a later independent stage.
 for(let iteration=0;iteration<n;iteration++){const i=s.nav?(iteration+s.tick*c.navRequests)%n:iteration;
 if(s.nav)s.nav.waypoint[i]=-1;
 const previous=s.mode[i],t=target[i],scripted=Number.isFinite(s.goalX[i]);let state=MOVE.IDLE,vx=0,vy=0,amount=0,requested=0;
 if(hp[i]>0&&!s.fixed[i]&&c.scenario!=='idle'){
  if(scripted||t>=0&&hp[t]>0){
   vx=(scripted?s.goalX[i]:x[t])-x[i];vy=(scripted?s.goalY[i]:y[t])-y[i];const d=Math.hypot(vx,vy),speed=s.unitSpeed[i]*DT,reach=s.attackReach[i],stop=c.moveMode==='standoff'?s.preferredReach[i]:reach;
   if(!scripted&&d>1e-9){s.facingX[i]=vx/d;s.facingY[i]=vy/d}
   if(scripted){state=d<=1e-7?MOVE.ARRIVED:MOVE.ORDER;requested=state===MOVE.ORDER?speed:0;amount=Math.min(requested,d)}
   else if(c.moveMode==='legacy'){state=d>reach||(s.terrain&&!canEngage(s,i,t,null))?MOVE.APPROACH:MOVE.HOLD;requested=state===MOVE.APPROACH?speed:0;amount=Math.min(requested,Math.max(0,d-(s.terrain&&!canEngage(s,i,t,null)&&d<=reach?2*c.radius:reach))*(c.closure==='half'?.5:1))}
   else {
    const same=previous===MOVE.HOLD&&s.heldTarget[i]===t,upper=Math.min(reach,stop+c.arrivalBand),lower=Math.max(2*c.radius,stop-c.arrivalBand);
    if(c.moveMode==='standoff'&&c.retreat&&s.kind[i]===2&&d<lower-1e-7){state=MOVE.RETREAT;requested=speed;amount=-Math.min(requested,Math.max(0,stop-d)*(c.closure==='half'?.5:1));if(d<=1e-9){vx=-s.facingX[i];vy=-s.facingY[i]}}
    else if((d<=stop+1e-7||(same&&d<=upper+1e-7))&&(!s.terrain||canEngage(s,i,t,null))){state=MOVE.HOLD}
    else{state=MOVE.APPROACH;requested=speed;amount=Math.min(requested,Math.max(0,d-(s.terrain&&!canEngage(s,i,t,null)&&d<=stop?2*c.radius:stop))*(c.closure==='half'?.5:1))}
   }
   if(s.nav&&!scripted&&state===MOVE.APPROACH){const wp=navDirection(s,i,t,stats);if(wp===-3){state=MOVE.HOLD;amount=requested=0}else if(wp===-1){amount=0}else if(wp>=0){vx=cellX(wp)-x[i];vy=cellY(wp)-y[i];amount=Math.min(speed,Math.hypot(vx,vy));requested=speed}}
   const len=Math.hypot(vx,vy);if(len>1e-9&&amount!==0){dx[i]=vx/len*amount;dy[i]=vy/len*amount;if(scripted){s.facingX[i]=vx/len;s.facingY[i]=vy/len}}
  }
 }
 if(s.nav&&state!==MOVE.APPROACH&&s.nav.route[i])navInvalidate(s,i,stats);
 s.mode[i]=state;s.heldTarget[i]=state===MOVE.HOLD?t:-1;
 if(hp[i]>0){if(state===MOVE.APPROACH)stats.approaching++;else if(state===MOVE.HOLD)stats.holding++;else if(state===MOVE.RETREAT)stats.retreating++;else if(state===MOVE.ORDER)stats.ordered++;else if(state===MOVE.ARRIVED)stats.arrived++;else stats.idleUnits++;if((previous===MOVE.HOLD)!==(state===MOVE.HOLD))stats.holdTransitions++}
 stats.intentDistance+=requested;const proposed=Math.hypot(dx[i],dy[i]);stats.proposedDistance+=proposed;stats.clampedDistance+=Math.max(0,requested-proposed);stats.moved+=proposed;
 }
 if(s.nav){stats.navQueueDepth=s.nav.queue.length;s.nav.peak=Math.max(s.nav.peak,s.nav.queue.length)}
 s.intentX.set(dx);s.intentY.set(dy);phase('movementIntent');
 for(let i=0;i<n;i++){s.acceptedX[i]=s.acceptedY[i]=0;if(hp[i]<=0)continue;let xx=clamp(x[i]+dx[i],c.radius,W-c.radius),yy=clamp(y[i]+dy[i],c.radius,H-c.radius);const bounded=Math.hypot(xx-x[i],yy-y[i]),fraction=acceptTerrain(s,i,xx,yy,stats);stats.terrainMoveRejected+=bounded*(1-fraction);xx=x[i]+(xx-x[i])*fraction;yy=y[i]+(yy-y[i])*fraction;s.acceptedX[i]=xx-x[i];s.acceptedY[i]=yy-y[i];const accepted=Math.hypot(s.acceptedX[i],s.acceptedY[i]);stats.acceptedDistance+=accepted;stats.boundaryRejected+=Math.max(0,Math.hypot(dx[i],dy[i])-bounded);x[i]=xx;y[i]=yy}
 phase('movement');separate(s,stats,phase);phase('separation');
 for(let i=0;i<n;i++){const t=target[i];if(hp[i]<=0)continue;const netX=s.acceptedX[i]+s.corrX[i],netY=s.acceptedY[i]+s.corrY[i];stats.finalDistance+=Math.hypot(netX,netY);if(s.terrain&&(c.terrain==='bridge'||c.terrain==='choke'||c.terrain==='plateau')){const old=x[i]-netX;if(i<half?old<W/2&&x[i]>=W/2:old>W/2&&x[i]<=W/2){if(i<half)stats.navCrossBlue++;else stats.navCrossRed++;if(!s.crossed[i]){s.crossed[i]=1;stats.navUniqueCross++}}}stats.aliveUnitTicks++;const blue=i<half;if(blue)stats.blueAliveTicks++;else stats.redAliveTicks++;const reach=s.attackReach[i];if(t>=0&&hp[t]>0&&(x[t]-x[i])**2+(y[t]-y[i])**2<=reach*reach+1e-6&&canEngage(s,i,t,stats)){stats.inRange++;if(blue)stats.blueInRange++;else stats.redInRange++;if(c.combat){damage[t]+=20*DT;stats.attacks++;if(blue)stats.blueAttacks++;else stats.redAttacks++}}}
for(let i=0;i<n;i++){hp[i]=Math.max(0,hp[i]-damage[i]);if(hp[i]>0){if(i<half)stats.aliveBlue++;else stats.aliveRed++}else if(s.nav&&s.nav.route[i])navInvalidate(s,i,stats)}
phase('combat');s.peakCorrection=Math.max(s.peakCorrection,stats.maxCorrection);s.tick++;s.stats=stats;if(clock)s.phaseTimes=times;for(const k in s.totals)s.totals[k]+=stats[k];return stats}
// Keep the original 3x3 scan as a permanent reference. Forward uses a half stencil
// inspired by the native LabSeparation contract; it is not a native SEP-A port.
function separate(s,stats,phase){const {c,n,x,y,hp,dx,dy,cell,cols,rows,heads,next,fixed,intentX,intentY,corrX,corrY,corrTravel,pairIds,pairDepth}=s;
if(c.separation==='off')return;const passes=c.separation==='iterative'?c.sepIterations:1,cap=c.radius*c.sepMaxStep*(c.separation==='soft'?.5:1)/passes,min=c.radius*2,min2=min*min,forward=c.separation==='forward',deep=c.separation==='deep',soft=c.separation==='soft',lane=c.separation==='lane';
function push(i,j,vx,vy,d){const depth=min-d;if(depth<=c.sepIgnoreTiny)return;let nx=d>1e-9?vx/d:1,ny=d>1e-9?vy/d:0;
 if(lane){const ix=intentX[i]-intentX[j],iy=intentY[i]-intentY[j],l=Math.hypot(ix,iy);if(l>1e-9){let tx=-iy/l,ty=ix/l;if(tx*nx+ty*ny<0){tx=-tx;ty=-ty}const bx=nx*(1-c.sepSideSlip)+tx*c.sepSideSlip,by=ny*(1-c.sepSideSlip)+ty*c.sepSideSlip,bl=Math.hypot(bx,by);if(bl>1e-9){nx=bx/bl;ny=by/bl}}}
 const mi=c.sepStationaryBlockers&&fixed[i]?0:1,mj=c.sepStationaryBlockers&&fixed[j]?0:1,total=mi+mj;if(!total)return;const a=depth*c.strength*(soft?Math.min(1,depth/min):1);dx[i]-=nx*a*mi/total;dy[i]-=ny*a*mi/total;dx[j]+=nx*a*mj/total;dy[j]+=ny*a*mj/total}
for(let pass=0;pass<passes;pass++){grid(s);phase('separationIndex');stats.sepPasses++;dx.fill(0);dy.fill(0);
 for(let i=0;i<n;i++){if(hp[i]<=0)continue;const cx=Math.floor(x[i]/cell),cy=Math.floor(y[i]/cell);let visits=0,found=0,hit=false;
 outer:for(let yy=Math.max(0,cy-1);yy<=Math.min(rows-1,cy+1);yy++)for(let xx=Math.max(0,cx-1);xx<=Math.min(cols-1,cx+1);xx++){if(forward&&(yy<cy||(yy===cy&&xx<cx)))continue;for(let j=heads[yy*cols+xx];j!==-1;j=next[j]){
 if(j===i||(forward&&xx===cx&&yy===cy&&j<i))continue;
 if(visits>=c.budget){hit=true;break outer}visits++;stats.sepVisits++;
 if(!forward&&j<i)continue;stats.pairChecks++;const vx=x[j]-x[i],vy=y[j]-y[i],d2=vx*vx+vy*vy;if(d2>=min2)continue;stats.overlaps++;const d=Math.sqrt(d2);
 if(deep){pairIds[found]=j;pairDepth[found++]=d}else push(i,j,vx,vy,d)
 }}if(hit)stats.sepBudgetHits++;
 // Deep mode spends its correction budget on the four deepest detected contacts per unit.
 if(deep)for(let k=0;k<Math.min(4,found);k++){let best=k;for(let l=k+1;l<found;l++)if(pairDepth[l]<pairDepth[best])best=l;const j=pairIds[best],d=pairDepth[best];pairIds[best]=pairIds[k];pairDepth[best]=pairDepth[k];pairIds[k]=j;pairDepth[k]=d;push(i,j,x[j]-x[i],y[j]-y[i],d)}
 }
 for(let i=0;i<n;i++)if(hp[i]>0){const len=Math.hypot(dx[i],dy[i]),k=len>cap?cap/len:1;let xx=clamp(x[i]+dx[i]*k,c.radius,W-c.radius),yy=clamp(y[i]+dy[i]*k,c.radius,H-c.radius);const fraction=acceptTerrain(s,i,xx,yy,stats,true);stats.terrainSepRejected+=Math.hypot(xx-x[i],yy-y[i])*(1-fraction);xx=x[i]+(xx-x[i])*fraction;yy=y[i]+(yy-y[i])*fraction;const ax=xx-x[i],ay=yy-y[i],distance=Math.hypot(ax,ay);corrX[i]+=ax;corrY[i]+=ay;corrTravel[i]+=distance;stats.correction+=distance;x[i]=xx;y[i]=yy}
 phase('separation');
}
for(let i=0;i<n;i++)if(corrTravel[i]>0){stats.sepAppliedUnits++;stats.maxCorrection=Math.max(stats.maxCorrection,corrTravel[i])}
}
function snapshot(s){return {schema:'nexus-unit-sim-v6',engine:'js-reference-07',hz:60,world:{width:W,height:H,units:'abstract'},config:{...s.c},terrain:terrainSummary(s),navPeak:s.nav?s.nav.peak:0,ticks:s.tick,peakCorrection:s.peakCorrection,stats:{...s.stats},totals:{...s.totals}}}
// Exact pair scan is independent of solver and excluded from measured tick cost.
function quality(s,previous=null){const {n,x,y,hp,target,half,c,cols,rows,cell}=s;grid(s);let alive=0,pairs=0,severe=0,maxDepth=0,depthSum=0,compressed=0,overlapping=0,reversals=0,turnSamples=0,illegalUnits=0,unreachableTargets=0,stalled=0,pursuing=0,valid=0,nearestSamples=0,nearestHits=0,ratioSum=0;const min=c.radius*2,stride=Math.max(1,Math.floor(n/64));const next={x:x.slice(),y:y.slice(),target:target.slice(),mode:s.mode.slice(),tick:s.tick,vx:new Float64Array(n),vy:new Float64Array(n)};const contacts=new Uint32Array(n),depthByUnit=new Float64Array(n),stalledFlags=new Uint8Array(n);
for(let i=0;i<n;i++){if(hp[i]<=0)continue;alive++;if(s.terrain&&regionFor(s,i,i)===0)illegalUnits++;const cx=Math.floor(x[i]/cell),cy=Math.floor(y[i]/cell);for(let yy=Math.max(0,cy-1);yy<=Math.min(rows-1,cy+1);yy++)for(let xx=Math.max(0,cx-1);xx<=Math.min(cols-1,cx+1);xx++)for(let j=s.heads[yy*cols+xx];j!==-1;j=s.next[j]){if(j<=i)continue;const d=Math.hypot(x[j]-x[i],y[j]-y[i]);if(d<min){pairs++;const depth=min-d;contacts[i]++;contacts[j]++;depthByUnit[i]=Math.max(depthByUnit[i],depth);depthByUnit[j]=Math.max(depthByUnit[j],depth);depthSum+=depth;maxDepth=Math.max(maxDepth,depth);if(depth>=c.radius)severe++}}
 if(previous){const vx=x[i]-previous.x[i],vy=y[i]-previous.y[i];next.vx[i]=vx;next.vy[i]=vy;if(previous.vx&&Math.hypot(vx,vy)>.01&&Math.hypot(previous.vx[i],previous.vy[i])>.01){turnSamples++;if(vx*previous.vx[i]+vy*previous.vy[i]<0)reversals++}
 if(!s.fixed[i]&&c.scenario!=='idle'&&c.speed>0){const t=target[i],scripted=Number.isFinite(s.goalX[i]),gx=scripted?s.goalX[i]:x[t],gy=scripted?s.goalY[i]:y[t],oldX=scripted?gx:previous.x[t],oldY=scripted?gy:previous.y[t],gap=scripted?0:c.moveMode==='standoff'?s.preferredReach[i]:s.attackReach[i];if((scripted||(t>=0&&hp[t]>0&&previous.target[i]===t&&s.mode[i]===MOVE.APPROACH&&previous.mode[i]===MOVE.APPROACH))&&Math.hypot(gx-x[i],gy-y[i])>gap+.01){const before=Math.hypot(oldX-previous.x[i],oldY-previous.y[i]);if(before>gap+.01){pursuing++;if(before-Math.hypot(gx-x[i],gy-y[i])<s.unitSpeed[i]*(s.tick-previous.tick)*DT*.05){stalled++;stalledFlags[i]=1}}}}}
 const t=target[i];if(t<0||hp[t]<=0)continue;valid++;if(s.terrain&&regionFor(s,i,i)!==regionFor(s,i,t)&&!(s.kind[i]===2&&canEngage(s,i,t,null)))unreachableTargets++;const distance=Math.hypot(x[t]-x[i],y[t]-y[i]);
 if(i%stride===0){let best=Infinity;for(let j=i<half?half:0;j<(i<half?n:half);j++)if(hp[j]>0)best=Math.min(best,Math.hypot(x[j]-x[i],y[j]-y[i]));if(Number.isFinite(best)){nearestSamples++;if(distance<=best+1e-6)nearestHits++;ratioSum+=best>1e-6?distance/best:distance<=1e-6?1:distance/1e-6}}
}for(let i=0;i<n;i++){if(contacts[i]>0)overlapping++;if(contacts[i]>=3)compressed++}return {metrics:{alive,overlapPairs:pairs,severePairs:severe,maxDepth,meanDepth:pairs?depthSum/pairs:0,overlapping,compressed,reversals,turnSamples,validTargets:valid,nearestSamples,nearestHits,meanDistanceRatio:nearestSamples?ratioSum/nearestSamples:null,illegalUnits,unreachableTargets,pursuing,stalled},next,contacts,depthByUnit,stalledFlags}}
function fingerprint(s){let h=2166136261;for(let i=0;i<s.n;i++){h=Math.imul(h^Math.round(s.x[i]*10000),16777619);h=Math.imul(h^Math.round(s.y[i]*10000),16777619)}return (h>>>0).toString(16).padStart(8,'0')}
const comparable=['target','refresh','targetBudget','searchCells','retention','platoonSize','separation','strength','budget','sepIterations','sepMaxStep','sepIgnoreTiny','sepSideSlip','sepStationaryBlockers','moveMode','range','meleeRange','rangedRange','rangedSpeed','preferredRatio','arrivalBand','retreat','closure','speed','reachFilter','navMode','navBudget','navQueue','navRequests','navRepath','navRetry'];
function compare(a,b){if(!a||!b)return {ok:false,reason:'Capture A first.'};if(a.engine!==b.engine||a.fingerprint!==b.fingerprint||a.ticks!==b.ticks||a.repeats!==b.repeats||a.warmup!==b.warmup)return {ok:false,reason:'Engine, deployment, ticks, repeats or warm-up differ.'};const changed=Object.keys(defaults).filter(k=>a.config[k]!==b.config[k]);return changed.length===1&&comparable.includes(changed[0])?{ok:true,changed:changed[0]}:{ok:false,reason:'Change exactly one targeting, separation, movement or navigation setting; changed: '+(changed.join(', ')||'none')}}
return Object.freeze({DT,W,H,MOVE,TC,TW,TH,buildTerrain,clearSegment,terrainIndex,terrainSummary,defaults,normalize,create,step,snapshot,quality,fingerprint,compare});
});
