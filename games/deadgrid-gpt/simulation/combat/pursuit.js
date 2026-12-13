"use strict";
// Shared flow field: one reverse BFS at 4 Hz; no independent search per enemy.
const DeadgridPursuit = (() => {
  function create(map,collision,radius){
    const cell=32,cols=Math.ceil(map.width/cell),rows=Math.ceil(map.height/cell),n=cols*rows;
    const free=new Uint8Array(n),edges=new Uint8Array(n),dist=new Int32Array(n),queue=new Int32Array(n);
    const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    const point=i=>({x:(i%cols+.5)*cell,y:(Math.floor(i/cols)+.5)*cell});
    function index(x,y){const c=Math.floor(x/cell),r=Math.floor(y/cell);return c>=0&&c<cols&&r>=0&&r<rows?r*cols+c:-1;}
    const expanded=map.blocks.map(b=>({x:b.x-radius,y:b.y-radius,w:b.w+2*radius,h:b.h+2*radius}));
    function clear(x,y,tx,ty){
      if(collision.blocked(map,tx,ty,radius))return false;
      const dx=tx-x,dy=ty-y;
      if(!expanded.some(b=>collision.contact(x,y,dx,dy,b)<=1))return true;
      // Expanded rectangles conservatively include rounded corners. Use the
      // actual circle collision in ambiguous cases (including corner escape).
      const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4));
      for(let i=1;i<=steps;i++)if(collision.blocked(map,x+dx*i/steps,y+dy*i/steps,radius))return false;
      return true;
    }
    for(let i=0;i<n;i++){const p=point(i);free[i]=!collision.blocked(map,p.x,p.y,radius);}
    function neighbor(i,d){const x=i%cols+dirs[d][0],y=Math.floor(i/cols)+dirs[d][1];return x>=0&&x<cols&&y>=0&&y<rows?y*cols+x:-1;}
    for(let i=0;i<n;i++)if(free[i]){
      const p=point(i);
      for(let d=0;d<4;d++){const j=neighbor(i,d);if(j>=0&&free[j]){const q=point(j);if(clear(p.x,p.y,q.x,q.y))edges[i]|=1<<d;}}
    }
    dist.fill(-1);
    function nearest(x,y,reachable=false){
      const i=index(x,y);
      if(i>=0&&free[i]&&(!reachable||dist[i]>=0)){const p=point(i);if(clear(x,y,p.x,p.y))return i;}
      let best=-1,score=Infinity;
      for(let j=0;j<n;j++)if(free[j]&&(!reachable||dist[j]>=0)){
        const p=point(j),d=(x-p.x)**2+(y-p.y)**2;
        if(d<score&&clear(x,y,p.x,p.y)){best=j;score=d;}
      }
      return best;
    }
    function rebuild(x,y){
      dist.fill(-1);let start=nearest(x,y);
      // A large enemy may not fit where the smaller player stands.
      // Seed the closest clear cell on the player's side of cover instead.
      if(start<0&&collision.blocked(map,x,y,radius)){
        let best=Infinity;
        for(let i=0;i<n;i++)if(free[i]){
          const p=point(i),d=(p.x-x)**2+(p.y-y)**2;
          if(d<best&&!map.blocks.some(b=>collision.contact(x,y,p.x-x,p.y-y,b)<=1)){start=i;best=d;}
        }
      }
      if(start<0)return;
      let read=0,write=0;queue[write++]=start;dist[start]=0;
      while(read<write){const i=queue[read++];for(let d=0;d<4;d++)if(edges[i]&(1<<d)){const j=neighbor(i,d);if(dist[j]<0){dist[j]=dist[i]+1;queue[write++]=j;}}}
    }
    function target(x,y,px,py){
      if(clear(x,y,px,py))return {x:px,y:py};
      const i=nearest(x,y,true);if(i<0)return {x,y};
      let best=i;
      for(let d=0;d<4;d++)if(edges[i]&(1<<d)){
        const j=neighbor(i,d);if(dist[j]>=0&&dist[j]<dist[best]){const q=point(j);if(clear(x,y,q.x,q.y))best=j;}
      }
      return point(best);
    }
    function reachable(x,y){const i=index(x,y);return i>=0&&dist[i]>=0&&!collision.blocked(map,x,y,radius)&&clear(x,y,point(i).x,point(i).y);}
    function fallback(px,py,minDistance,accept=()=>true){let best=null,score=-Infinity;for(let i=0;i<n;i++)if(dist[i]>=0){const p=point(i),d=Math.hypot(p.x-px,p.y-py);if(d>=minDistance&&d>score&&accept(p)){best=p;score=d;}}return best;}
    return {rebuild,target,reachable,fallback,clear};
  }
  return {create};
})();
