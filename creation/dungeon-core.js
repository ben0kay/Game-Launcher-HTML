'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusDungeon=api;})(typeof globalThis!=='undefined'?globalThis:this,function dungeonFactory(){
 const defaults=Object.freeze({seed:"Nexus-01",size:128,count:18,minRoom:6,maxRoom:16,width:3});
 function norm(o={}){const n=(v,d,a,b)=>Number.isFinite(Number(v))&&v!==null&&v!==""?Math.max(a,Math.min(b,Math.round(Number(v)))):d;const size=[64,96,128,192,256].includes(Number(o.size))?Number(o.size):defaults.size;const minRoom=n(o.minRoom,6,4,20);return {seed:String(o.seed??defaults.seed).slice(0,80)||defaults.seed,size,count:n(o.count,18,2,60),minRoom,maxRoom:n(o.maxRoom,16,minRoom,32),width:n(o.width,3,1,7)}}
 function random(seed){let h=2166136261;for(let i=0;i<seed.length;i++)h=Math.imul(h^seed.charCodeAt(i),16777619);return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^h>>>15,1|h);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296}}
 function generate(options){const s=norm(options),N=s.size,rng=random(s.seed),int=(a,b)=>a+Math.floor(rng()*(b-a+1)),tiles=new Uint8Array(N*N),rooms=[],links=[];const margin=Math.ceil(s.width/2)+2;
  function place(x,y,w,h){if(rooms.some(r=>x<r.x+r.w+2&&x+w+2>r.x&&y<r.y+r.h+2&&y+h+2>r.y))return false;const r={id:rooms.length+1,x,y,w,h,cx:x+Math.floor(w/2),cy:y+Math.floor(h/2)};rooms.push(r);for(let j=y;j<y+h;j++)tiles.fill(1,j*N+x,j*N+x+w);return true}
  for(let i=0;i<s.count*90&&rooms.length<s.count;i++){const w=int(s.minRoom,s.maxRoom),h=int(s.minRoom,s.maxRoom);if(N-w-margin<margin||N-h-margin<margin)continue;place(int(margin,N-w-margin),int(margin,N-h-margin),w,h)}
  // Guaranteed usable fallback for very crowded settings, explicitly reported.
  let fallback=false;if(rooms.length<2){fallback=true;rooms.length=0;tiles.fill(0);const w=Math.min(s.minRoom,Math.floor(N/4)),h=w;place(margin,margin,w,h);place(N-margin-w,N-margin-h,w,h)}
  function carve(x,y){const lo=-Math.floor(s.width/2),hi=lo+s.width-1;for(let dy=lo;dy<=hi;dy++)for(let dx=lo;dx<=hi;dx++){const a=x+dx,b=y+dy;if(a>0&&b>0&&a<N-1&&b<N-1&&!tiles[b*N+a])tiles[b*N+a]=2}}
  function segment(x,y,tx,ty){carve(x,y);while(x!==tx||y!==ty){if(x!==tx)x+=Math.sign(tx-x);else y+=Math.sign(ty-y);carve(x,y)}}
  const joined=[0],remaining=rooms.map((_,i)=>i).slice(1);
  while(remaining.length){let best=Infinity,from=0,to=0;for(const i of joined)for(const j of remaining){const a=rooms[i],b=rooms[j],d=Math.abs(a.cx-b.cx)+Math.abs(a.cy-b.cy);if(d<best){best=d;from=i;to=j}}const a=rooms[from],b=rooms[to],horizontal=rng()<.5,mx=horizontal?b.cx:a.cx,my=horizontal?a.cy:b.cy;segment(a.cx,a.cy,mx,my);segment(mx,my,b.cx,b.cy);links.push({from:a.id,to:b.id,bend:[mx,my]});joined.push(to);remaining.splice(remaining.indexOf(to),1)}
  let floors=0,corridors=0;for(const t of tiles){if(t)floors++;if(t===2)corridors++}
  return {version:1,settings:s,size:N,tiles,rooms,links,fallback,floors,corridors,reachable:validate(tiles,N,rooms)}
 }
 function validate(tiles,N,rooms){if(!rooms.length)return false;const start=rooms[0].cy*N+rooms[0].cx;if(!tiles[start])return false;const seen=new Uint8Array(N*N),q=new Int32Array(N*N);let head=0,tail=0;seen[start]=1;q[tail++]=start;while(head<tail){const k=q[head++],x=k%N,y=(k/N)|0;for(const j of [x>0?k-1:-1,x<N-1?k+1:-1,y>0?k-N:-1,y<N-1?k+N:-1])if(j>=0&&tiles[j]&&!seen[j]){seen[j]=1;q[tail++]=j}}return rooms.every(r=>seen[r.cy*N+r.cx])&&tiles.every((v,i)=>!v||seen[i]===1)}
 return {defaults,norm,generate,validate}
});
