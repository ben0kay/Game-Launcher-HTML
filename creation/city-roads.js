'use strict';
// CITY-02: planar connected street topology. No canvas, DOM, or district policy.
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./city-data.js'):root.NexusCityData);if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusCityRoads=api})(typeof globalThis!=='undefined'?globalThis:this,function(D){
 const round=n=>Math.round(n*1000)/1000,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const length=p=>p.slice(1).reduce((sum,b,i)=>sum+Math.hypot(b[0]-p[i][0],b[1]-p[i][1]),0);
 function polygonArea(p){let a=0;for(let i=0;i<p.length;i++){const j=(i+1)%p.length;a+=p[i][0]*p[j][1]-p[j][0]*p[i][1]}return Math.abs(a)/2}
 function generate(s,random){
  const nodes=[],roads=[],faces=[],byId=new Map(),byEdge=new Map(),margin=s.arterialWidth/2,spacing=Math.max(s.arterialWidth*1.6,s.spacing*100/s.density,55);
  const node=(id,p)=>{const n={id,x:round(p[0]),y:0,z:round(p[1])};if(byId.has(id))throw Error('Duplicate junction');nodes.push(n);byId.set(id,n);return id};
  const point=id=>{const n=byId.get(id);return [n.x,n.z]};
  function edge(a,b,kind,points=[]){
   const key=[a,b].sort().join('|');if(byEdge.has(key))throw Error('Duplicate road');
   const path=[point(a),...points.map(p=>p.map(round)),point(b)],n=length(path),width=kind==='arterial'?s.arterialWidth:kind==='collector'?s.collectorWidth:s.roadWidth;
   const r={id:'r-'+a.slice(2)+'-'+b.slice(2),from:a,to:b,kind,width,length:n,lanes:D.roadClasses[kind].lanes,laneWidth:round(width/D.roadClasses[kind].lanes),points:path};
   if(!(n>0))throw Error('Zero length road');roads.push(r);byEdge.set(key,r);return r;
  }
  function face(id,ids){
   const polygon=[],boundary=[];
   for(let i=0;i<ids.length;i++){const a=ids[i],b=ids[(i+1)%ids.length],r=byEdge.get([a,b].sort().join('|'));if(!r)throw Error('Missing face edge');
    const path=r.from===a?r.points:r.points.slice().reverse();polygon.push(...path.slice(0,-1));boundary.push(r.id)}
   const area=polygonArea(polygon);if(area>0)faces.push({id,polygon,area,boundary});
  }
  const kind=(index,count)=>index===0||index===count-1||index% s.hierarchy===0?'arterial':index%Math.max(1,Math.floor(s.hierarchy/2))===0?'collector':'local';
  function axis(size,stream){
   const span=size-2*margin,n=Math.max(2,Math.round(span/spacing)),step=span/n,r=random(s.seed,stream),arr=[margin];
   for(let i=1;i<n;i++)arr.push(margin+i*step+(r()-.5)*step*s.variation/200);
   arr.push(size-margin);return arr;
  }
  function grid(){
   const xs=axis(s.width,'streets-x'),zs=axis(s.depth,'streets-z'),nx=xs.length,nz=zs.length;
   const rand=random(s.seed,'road-warp'),phase=rand()*Math.PI*2,phase2=rand()*Math.PI*2,flip=rand()<.5;
   const extentX=s.width-2*margin,extentZ=s.depth-2*margin;
   // Monotone single-axis shear: transverse streets stay straight; longitudinal streets share
   // exactly the same sampled cross sections, so adjacent curves cannot cross.
   function warp(x,z){
    if(s.layout==='grid'||!s.curvature)return [x,z];
    const a=flip?(z-margin)/extentZ:(x-margin)/extentX,b=flip?(x-margin)/extentX:(z-margin)/extentZ;
    // The hybrid envelope depends only on the longitudinal coordinate: no fold at the center.
    const envelope=s.layout==='hybrid'?clamp((Math.abs(b-.5)-.16)/.28,0,1):1;
    const v=a+Math.sin(Math.PI*a)*(.12*s.curvature/100)*envelope*(.72*Math.sin(b*Math.PI*3+phase)+.28*Math.sin(b*Math.PI*7+phase2));
    return flip?[x,margin+v*extentZ]:[margin+v*extentX,z];
   }
   const id=(i,j)=>'n-'+i+'-'+j;
   for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)node(id(i,j),warp(xs[i],zs[j]));
   function connect(i,j,k,l,type){
    const curved=s.layout!=='grid'&&s.curvature>0&&(flip?i!==k:j!==l),points=[];
    if(curved)for(let q=1;q<5;q++){const t=q/5;points.push(warp(xs[i]+(xs[k]-xs[i])*t,zs[j]+(zs[l]-zs[j])*t))}
    edge(id(i,j),id(k,l),type,points);
   }
   for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){if(i+1<nx)connect(i,j,i+1,j,kind(j,nz));if(j+1<nz)connect(i,j,i,j+1,kind(i,nx))}
   for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++)face('b-'+i+'-'+j,[id(i,j),id(i+1,j),id(i+1,j+1),id(i,j+1)]);
  }
  function radial(){
   const rx=s.width/2-margin,rz=s.depth/2-margin,minR=Math.min(rx,rz),rand=random(s.seed,'radial');
   // One common angular ordering and nested homothetic rings guarantee planar junctions.
   // Cap spokes so the central ring still has useful clearance even at small sizes.
   const spokes=clamp(Math.round(2*Math.PI*minR/(spacing*2)/4)*4,8,32),start=Math.min(.62,Math.max(.16,spacing/minR*.65,spokes*s.arterialWidth/(2*Math.PI*minR)*1.12));
   const rings=clamp(Math.round((1-start)*minR/spacing)+1,2,26),phase=(rand()-.5)*Math.PI/spokes,angles=[];
   for(let j=0;j<spokes;j++)angles.push(phase+2*Math.PI*(j+(rand()-.5)*s.variation/300)/spokes);
   const radii=Array.from({length:rings},(_,i)=>start+(1-start)*i/(rings-1));
   const id=(i,j)=>'n-ring-'+i+'-'+(j%spokes),at=(r,a)=>[s.width/2+rx*r*Math.cos(a),s.depth/2+rz*r*Math.sin(a)];
   for(let i=0;i<rings;i++)for(let j=0;j<spokes;j++)node(id(i,j),at(radii[i],angles[j]));
   for(let i=0;i<rings;i++)for(let j=0;j<spokes;j++){
    const a=angles[j],b=j===spokes-1?angles[0]+2*Math.PI:angles[j+1],p=at(radii[i],a),q=at(radii[i],b),points=[];
    for(let k=1;k<5;k++){const t=k/5,arc=at(radii[i],a+(b-a)*t),mix=s.curvature/100;points.push([p[0]+(q[0]-p[0])*t+(arc[0]-(p[0]+(q[0]-p[0])*t))*mix,p[1]+(q[1]-p[1])*t+(arc[1]-(p[1]+(q[1]-p[1])*t))*mix])}
    edge(id(i,j),id(i,j+1),kind(i,rings),points);
    if(i+1<rings)edge(id(i,j),id(i+1,j),j%Math.max(2,Math.floor(spokes/4))===0?'arterial':j%2===0?'collector':'local');
   }
   face('b-center',Array.from({length:spokes},(_,j)=>id(0,j)));
   for(let i=0;i<rings-1;i++)for(let j=0;j<spokes;j++)face('b-ring-'+i+'-'+j,[id(i,j),id(i+1,j),id(i+1,j+1),id(i,j+1)]);
  }
  if(s.layout==='radial')radial();else grid();
  const adj=new Map(nodes.map(n=>[n.id,[]])),classes=Object.fromEntries(Object.keys(D.roadClasses).map(k=>[k,0]));let roadLength=0,rawArea=0;
  for(const r of roads){adj.get(r.from).push(r.to);adj.get(r.to).push(r.from);classes[r.kind]+=r.length;roadLength+=r.length;rawArea+=r.length*r.width}
  const visited=new Set([nodes[0].id]),queue=[nodes[0].id];for(let i=0;i<queue.length;i++)for(const id of adj.get(queue[i]))if(!visited.has(id)){visited.add(id);queue.push(id)}
  if(visited.size!==nodes.length)throw Error('Disconnected street network');
  for(const n of nodes)n.degree=adj.get(n.id).length;
  // Approximate surface coverage: subtract overlap at junctions conservatively.
  // Not a road mesh union; CITY-03 will derive buildable setbacks.
  const roadArea=Math.min(s.width*s.depth,Math.max(0,rawArea-nodes.reduce((a,n)=>a+Math.max(0,n.degree-2)*s.roadWidth*s.roadWidth/2,0)));
  return {nodes,roads,faces,roadLength,roadArea,classes,connected:true};
 }
 return Object.freeze({generate,polygonArea,length});
});
