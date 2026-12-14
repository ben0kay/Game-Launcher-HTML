'use strict';
const ParkPathModels=(()=>{
 // Shared queue centerline for rail rendering and free walking.
 function queueCenterline(x,z,link){
  const a=link.a,d=link.b||[-a[0],-a[1]],points=[],n=12;
  const A=[x+a[0],z+a[1]],B=[x+d[0]*(link.b?1:.85),z+d[1]*(link.b?1:.85)];
  const straight=a[0]+d[0]===0&&a[1]+d[1]===0;
  for(let i=0;i<=n;i++){const t=i/n,u=1-t;
   const px=straight?A[0]+(B[0]-A[0])*t:u*u*A[0]+2*u*t*x+t*t*B[0],pz=straight?A[1]+(B[1]-A[1])*t:u*u*A[1]+2*u*t*z+t*t*B[1];
   const dx=straight?B[0]-A[0]:2*u*(x-A[0])+2*t*(B[0]-x),dz=straight?B[1]-A[1]:2*u*(z-A[1])+2*t*(B[1]-z),l=Math.hypot(dx,dz)||1;
   points.push({x:px,z:pz,nx:-dz/l,nz:dx/l});
  }
  return points;
 }
 function create(geo,ParkModel){
 const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface}=geo;
 // Queue surfaces and railings follow explicit chain links, not incidental neighboring tiles.
 let queueLinks=new Map();
 function prepareQueues(builds,rides){
  queueLinks=new Map();const M=ParkModel,state={builds},map=M.occupancy(state);
  for(const owner of new Set(builds.filter(b=>b.id==='queue').map(b=>b.owner))){
   const q=M.queueInfo(state,owner,map);if(!q)continue;
   const key=rides.get(owner)?.entryKey;
   const preferred=key>=0?M.tilePosition(key):null;
   const connection=preferred&&q.connections?.some(p=>p.x===preferred.x&&p.z===preferred.z)?preferred:q.connection;
   for(let i=0;i<q.chain.length;i++){
    const b=q.chain[i],prev=q.chain[i-1]||{x:b.x-q.entry.dx,z:b.z-q.entry.dz},next=q.chain[i+1]||(i===q.chain.length-1?connection:null);
    queueLinks.set(b,{a:[prev.x-b.x,prev.z-b.z],b:next?[next.x-b.x,next.z-b.z]:null,entrance:i===q.chain.length-1&&!!connection});
   }
  }
 }
 // Cosmetic entrance geometry shares the cached queue tile mesh.
 function queueEntranceArch(x,z,d){
  const nx=-d[1],nz=d[0],cx=x+d[0]*.82,cz=z+d[1]*.82;
  const metal=surface('#3c8b94','paintedMetal'),trim=surface('#d9e8df','paintedMetal');
  const point=(w,y)=>[cx+nx*w,y,cz+nz*w];
  const piece=(w,y,width,height,depth,color)=>{
   const [X,,Z]=point(w,y);box(X,y,Z,d[0]?depth:width,height,d[0]?width:depth,color);
  };
  for(const side of [-1,1]){
   piece(side*.65,.11,.22,.13,.24,palette.dark);
   piece(side*.65,.24,.15,1.34,.16,metal);
   piece(side*.65,1.49,.20,.10,.20,trim);
  }
  // Rounded crown and small cream header, clear of the walking lane.
  const segments=8;
  for(let i=0;i<segments;i++){
   const a=Math.PI*i/segments,b=Math.PI*(i+1)/segments;
   rod(point(.65*Math.cos(a),1.56+.53*Math.sin(a)),point(.65*Math.cos(b),1.56+.53*Math.sin(b)),.085,metal,6);
  }
  piece(0,1.95,.64,.25,.20,trim);
  piece(0,2.17,.66,.05,.22,palette.teal);
 }
 function queueTile(b,x,z,link=queueLinks.get(b)){
  if(!link)return;
  const points=queueCenterline(x,z,link),n=points.length-1,d=link.b||[-link.a[0],-link.a[1]];
  const pt=(p,w,y)=>[p.x+p.nx*w,y,p.z+p.nz*w];
  for(let i=0;i<n;i++){const p=points[i],q=points[i+1];
   quad(pt(p,-.66,.095),pt(q,-.66,.095),pt(q,.66,.095),pt(p,.66,.095),'#597a95');
   quad(pt(p,-.56,.125),pt(q,-.56,.125),pt(q,.56,.125),pt(p,.56,.125),surface('#a7d3e8','queuePath'));
   for(const side of [-1,1])rod(pt(p,side*.65,.55),pt(q,side*.65,.55),.035,palette.teal,6);
  }
  for(const i of [0,6,12])for(const side of [-1,1])rod(pt(points[i],side*.65,.11),pt(points[i],side*.65,.55),.035,palette.dark,6);
  if(link.entrance)queueEntranceArch(x,z,d);
 }
 // Automatic apron is confined to a structure's existing footprint; it never changes ownership,
 // cash or the path graph. Only build it where the matching exterior access tile actually exists.
 function accessAprons(b,builds,map){
  const M=ParkModel,item=M.items[b.id];if(!item.ports)return;
  for(const p of M.buildingPorts(b)){
   const src=builds[map.get(M.tileKey(p))];if(!src)continue;
   if(p.role==='entrance'?(src.id!=='queue'||src.owner!==M.ownerKey(b)||src.order!==0):!M.publicPath(src.id))continue;
   const def=item.ports.find(k=>k.role===p.role),depth=def.apron||1.5,x=(p.x+.5)*2-p.dx*(1+depth/2),z=(p.z+.5)*2-p.dz*(1+depth/2),queue=p.role==='entrance',width=queue?1.32:2;
   const w=p.dx?depth:width,d=p.dz?depth:width;
   box(x,.046,z,w,.072,d,queue?'#597a95':palette.edge);box(x,.119,z,p.dx?depth:width-.19,.035,p.dz?depth:width-.19,queue?surface('#a7d3e8','queuePath'):src.id==='plaza'?surface('#e7dfd1','plazaPath'):surface(palette.path,'gardenPath'));
   if(queue){const nx=-p.dz,nz=p.dx;for(const side of [-1,1]){const X=x+nx*side*.65,Z=z+nz*side*.65;rod([X-p.dx*depth/2,.55,Z-p.dz*depth/2],[X+p.dx*depth/2,.55,Z+p.dz*depth/2],.035,palette.teal,6);rod([X,.12,Z],[X,.55,Z],.035,palette.dark,6)}}
  }
 }
 function pavingTile(id,x,z) {
  box(x,.045,z,2,.07,2,palette.edge);
  box(x,.115,z,2,.035,2,id==='garden'?surface(palette.path,'gardenPath'):surface('#e7dfd1','plazaPath'));
  if(id==='plaza'){
   box(x,.15,z,2,.015,.045,'#c7bbad');
   box(x,.15,z,.045,.015,2,'#c7bbad');
  }
 }
 // Standalone preview uses the same rail and paving geometry without mutating live links.
 function previewQueue(b){queueTile(b,(b.x+.5)*2,(b.z+.5)*2,{a:[0,-1],b:[0,1]});}
 return {prepareQueues,queueTile,previewQueue,accessAprons,pavingTile,queueSignature:b=>JSON.stringify(queueLinks.get(b)??null)};
 }
 return {create,queueCenterline};
})();
if(typeof module!=='undefined')module.exports=ParkPathModels;
