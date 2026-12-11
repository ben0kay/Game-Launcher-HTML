'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusDungeon=api;})(typeof globalThis!=='undefined'?globalThis:this,function factory(){
 const themes={
 medieval:{label:"Medieval dungeon",palette:["#171c23","#77756c","#555653","#c6bba3"],shapes:["rect","rect","cross","l","round"],roles:["Entrance","Crypt","Guardroom","Armoury","Cell block","Treasury","Great hall","Shrine"],architecture:"Stone masonry · arched openings",preset:{shape:"mixed",routing:"orthogonal",complexity:45,loops:25,branching:65,chokes:35,spacing:3,width:3}},
 station:{label:"Sci-fi space station",palette:["#101a26","#547b90","#354f68","#9ad7ed"],shapes:["rect","rect","rect","cross"],roles:["Airlock","Medbay","Crew quarters","Laboratory","Cargo hold","Engineering","Command","Mess hall"],architecture:"Modular alloy panels · bulkheads",preset:{shape:"mixed",routing:"orthogonal",complexity:20,loops:55,branching:30,chokes:10,spacing:2,width:4}},
 bunker:{label:"Military bunker",palette:["#1c231f","#727f69","#4b584b","#c5cdb1"],shapes:["rect","rect","l"],roles:["Access checkpoint","Barracks","Armoury","Communications","Storage","Generator","Command post","Infirmary"],architecture:"Reinforced concrete · blast doors",preset:{shape:"mixed",routing:"orthogonal",complexity:20,loops:15,branching:40,chokes:65,spacing:4,width:2}},
 cavern:{label:"Natural caverns",palette:["#171b20","#76685d","#5b4c42","#bf9b80"],shapes:["organic","organic","round","organic"],roles:["Cave mouth","Grotto","Crystal chamber","Rock shelter","Deep pocket","Mineral seam","Great cavern","Fissure"],architecture:"Natural rock · rough tunnels",preset:{shape:"mixed",routing:"winding",complexity:85,loops:35,branching:80,chokes:45,spacing:2,width:3}},
 industrial:{label:"Industrial facility",palette:["#1c2227","#857360","#514d44","#d3b994"],shapes:["rect","rect","l","cross"],roles:["Loading entrance","Workshop","Pump room","Warehouse","Maintenance","Power plant","Assembly hall","Control room"],architecture:"Steel frames · service corridors",preset:{shape:"mixed",routing:"orthogonal",complexity:35,loops:45,branching:45,chokes:20,spacing:3,width:4}},
 temple:{label:"Ancient temple",palette:["#24221f","#a38b64","#756044","#e9cd93"],shapes:["rect","cross","round","rect"],roles:["Gateway","Antechamber","Shrine","Relic vault","Offering room","Sacristy","Grand sanctuary","Gallery"],architecture:"Carved stone · monumental halls",preset:{shape:"mixed",routing:"orthogonal",complexity:35,loops:20,branching:25,chokes:30,spacing:4,width:3}}
 };
 const defaults=Object.freeze({seed:"Nexus-01",size:128,count:18,minRoom:6,maxRoom:16,width:3,theme:"medieval",shape:"mixed",routing:"orthogonal",complexity:45,loops:25,branching:65,chokes:35,spacing:3});
 function norm(o={}){const n=(v,d,a,b)=>Number.isFinite(Number(v))&&v!==null&&v!==""?Math.max(a,Math.min(b,Math.round(Number(v)))):d,choice=(v,a,d)=>a.includes(v)?v:d;const theme=choice(o.theme,Object.keys(themes),defaults.theme),d={...defaults,...themes[theme].preset},size=[64,96,128,192,256].includes(Number(o.size))?Number(o.size):d.size,minRoom=n(o.minRoom,d.minRoom,4,20);return {seed:String(o.seed??d.seed).slice(0,80)||d.seed,size,count:n(o.count,d.count,2,60),minRoom,maxRoom:n(o.maxRoom,d.maxRoom,minRoom,32),width:n(o.width,d.width,1,7),theme,shape:choice(o.shape,["mixed","rect","round","l","cross","organic"],d.shape),routing:choice(o.routing,["orthogonal","winding"],d.routing),complexity:n(o.complexity,d.complexity,0,100),loops:n(o.loops,d.loops,0,100),branching:n(o.branching,d.branching,0,100),chokes:n(o.chokes,d.chokes,0,100),spacing:n(o.spacing,d.spacing,1,8)}}
 function random(seed){let h=2166136261;for(let i=0;i<seed.length;i++)h=Math.imul(h^seed.charCodeAt(i),16777619);return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^h>>>15,1|h);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296}}
 function generate(options){
  const s=norm(options),theme=themes[s.theme],N=s.size,rng=random(s.seed),int=(a,b)=>a+Math.floor(rng()*(b-a+1)),tiles=new Uint8Array(N*N),owner=new Uint16Array(N*N),rooms=[],links=[],margin=Math.ceil(s.width/2)+2;
  function place(x,y,w,h,forced){
   if(rooms.some(r=>x<r.x+r.w+s.spacing&&x+w+s.spacing>r.x&&y<r.y+r.h+s.spacing&&y+h+s.spacing>r.y))return false;
   const shape=forced|| (s.shape==="mixed"?theme.shapes[int(0,theme.shapes.length-1)]:s.shape),r={id:rooms.length+1,x,y,w,h,cx:x+Math.floor(w/2),cy:y+Math.floor(h/2),shape,area:0,role:"",roleIndex:0};const angle=rng()*Math.PI*2,corner=int(0,3),mask=new Uint8Array(w*h),cx=r.cx-x,cy=r.cy-y;
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=(i+.5-w/2)/(w/2),v=(j+.5-h/2)/(h/2),a=Math.atan2(v,u),d=Math.hypot(u,v),cut=(corner&1?u>0.22:u<-.22)&&(corner&2?v>0.22:v<-.22);
    const inside=shape==="rect"||shape==="round"&&d<=1||shape==="l"&&!cut||shape==="cross"&&(Math.abs(u)<=.48||Math.abs(v)<=.48)||shape==="organic"&&d<=.87+(.06+.13*s.complexity/100)*Math.sin(a*3+angle)+.08*Math.cos(a*5-angle);
    if(inside)mask[j*w+i]=1;
   }
   // Keep only the component containing the room center, so small irregular rooms never create islands.
   const start=cy*w+cx;mask[start]=1;const queue=[start];mask[start]=2;for(let p=0;p<queue.length;p++){const k=queue[p],a=k%w,b=(k/w)|0;for(const z of [a>0?k-1:-1,a<w-1?k+1:-1,b>0?k-w:-1,b<h-1?k+w:-1])if(z>=0&&mask[z]===1){mask[z]=2;queue.push(z)}}
   for(const k of queue){const z=(y+((k/w)|0))*N+x+k%w;tiles[z]=1;owner[z]=r.id;r.area++}rooms.push(r);return true;
  }
  for(let i=0;i<s.count*90&&rooms.length<s.count;i++){const w=int(s.minRoom,s.maxRoom),h=int(s.minRoom,s.maxRoom);if(N-w-margin<margin||N-h-margin<margin)continue;place(int(margin,N-w-margin),int(margin,N-h-margin),w,h)}
  let fallback=false;if(rooms.length<2){fallback=true;rooms.length=0;tiles.fill(0);owner.fill(0);const w=Math.min(s.minRoom,Math.floor(N/4));place(margin,margin,w,w,"rect");place(N-margin-w,N-margin-w,w,w,"rect")}
  const dist=(a,b)=>Math.abs(a.cx-b.cx)+Math.abs(a.cy-b.cy),degree=new Uint8Array(rooms.length),pairs=new Set(),key=(a,b)=>Math.min(a,b)+":"+Math.max(a,b);
  function pathBetween(a,b){
   const candidates=[[[a.cx,a.cy],[b.cx,a.cy],[b.cx,b.cy]],[[a.cx,a.cy],[a.cx,b.cy],[b.cx,b.cy]]];
   if(s.routing==="winding"||s.complexity>0){const span=Math.max(2,Math.round(dist(a,b)*(.08+.28*s.complexity/100))),clamp=v=>Math.max(margin,Math.min(N-1-margin,v));for(let i=0;i<4;i++){const x=clamp(Math.round((a.cx+b.cx)/2)+int(-span,span)),y=clamp(Math.round((a.cy+b.cy)/2)+int(-span,span));candidates.push([[a.cx,a.cy],[x,a.cy],[x,y],[b.cx,y],[b.cx,b.cy]],[[a.cx,a.cy],[a.cx,y],[x,y],[x,b.cy],[b.cx,b.cy]])}}
   function score(path){let value=0;for(let i=1;i<path.length;i++){let [x,y]=path[i-1];const [tx,ty]=path[i];while(x!==tx||y!==ty){if(x!==tx)x+=Math.sign(tx-x);else y+=Math.sign(ty-y);const id=owner[y*N+x];value+=1+(id&&id!==a.id&&id!==b.id?12:0)}}return value}
   let best=null,cost=Infinity;for(let i=0;i<candidates.length;i++){const c=candidates[i],v=score(c)+(s.routing==="winding"?(i<2?dist(a,b)*.8:0):0)+rng()*(1+s.complexity/100*dist(a,b)*.5);if(v<cost){cost=v;best=c}}return best.filter((p,i)=>!i||p[0]!==best[i-1][0]||p[1]!==best[i-1][1]);
  }
  function connect(i,j,loop){const a=rooms[i],b=rooms[j],width=s.width>1&&rng()*100<s.chokes?Math.max(1,Math.floor(s.width/2)):s.width,path=pathBetween(a,b),lo=-Math.floor(width/2),hi=lo+width-1;
   function carve(x,y){for(let dy=lo;dy<=hi;dy++)for(let dx=lo;dx<=hi;dx++){const xx=x+dx,yy=y+dy;if(xx>0&&yy>0&&xx<N-1&&yy<N-1&&!tiles[yy*N+xx])tiles[yy*N+xx]=2}}
   for(let p=1;p<path.length;p++){let [x,y]=path[p-1];const [tx,ty]=path[p];carve(x,y);while(x!==tx||y!==ty){if(x!==tx)x+=Math.sign(tx-x);else y+=Math.sign(ty-y);carve(x,y)}}
   links.push({from:a.id,to:b.id,path,width,loop});degree[i]++;degree[j]++;pairs.add(key(i,j));
  }
  const joined=[0],remaining=rooms.map((_,i)=>i).slice(1);
  while(remaining.length){let best=Infinity,from=0,to=0;for(const i of joined)for(const j of remaining){const d=dist(rooms[i],rooms[j]),penalty=1+(100-s.branching)/100*Math.max(0,degree[i]-1)*2.5;const score=d*penalty;if(score<best){best=score;from=i;to=j}}connect(from,to,false);joined.push(to);remaining.splice(remaining.indexOf(to),1)}
  const candidates=[];for(let i=0;i<rooms.length;i++)for(let j=i+1;j<rooms.length;j++)if(!pairs.has(key(i,j)))candidates.push({i,j,score:dist(rooms[i],rooms[j])*(.8+rng()*.4)});candidates.sort((a,b)=>a.score-b.score||a.i-b.i||a.j-b.j);
  const target=Math.round((rooms.length-1)*s.loops/100*.65);for(const c of candidates.slice(0,target))connect(c.i,c.j,true);
  // Assign semantic room types independently of tile rendering.
  const entrance=rooms.reduce((a,b)=>a.cx+a.cy<b.cx+b.cy?a:b),hall=rooms.filter(r=>r!==entrance).reduce((a,b)=>a.area>=b.area?a:b);
  for(const r of rooms){r.roleIndex=r===entrance?0:r===hall?6:[1,2,3,4,5,7][int(0,5)];r.role=theme.roles[r.roleIndex];r.architecture=s.theme;r.degree=degree[r.id-1]}
  let floors=0,corridors=0;for(const t of tiles){if(t)floors++;if(t===2)corridors++}
  return {version:2,settings:s,size:N,tiles,owner,rooms,links,fallback,floors,corridors,diagnostics:{loops:links.filter(l=>l.loop).length,deadEnds:rooms.filter(r=>r.degree===1).length,branches:rooms.filter(r=>r.degree>=3).length,narrow:links.filter(l=>l.width<s.width).length},reachable:validate(tiles,N,rooms)};
 }
 function validate(tiles,N,rooms){if(!rooms.length)return false;const start=rooms[0].cy*N+rooms[0].cx;if(!tiles[start])return false;const seen=new Uint8Array(N*N),q=new Int32Array(N*N);let head=0,tail=0;seen[start]=1;q[tail++]=start;while(head<tail){const k=q[head++],x=k%N,y=(k/N)|0;for(const j of [x>0?k-1:-1,x<N-1?k+1:-1,y>0?k-N:-1,y<N-1?k+N:-1])if(j>=0&&tiles[j]&&!seen[j]){seen[j]=1;q[tail++]=j}}return rooms.every(r=>seen[r.cy*N+r.cx])&&tiles.every((v,i)=>!v||seen[i]===1)}
 return {defaults,themes,norm,generate,validate}
});
