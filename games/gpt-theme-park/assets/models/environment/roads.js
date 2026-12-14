'use strict';
const ParkRoadModels=(()=>{
 function create(geo,ParkModel,grandEntrance){
  const {palette,tri,quad,box}=geo;

  function gate(includeMainLeaves=true){
   const {LAND:L,FRONTAGE:F,MAP}=ParkModel;
   const {roadZ,roadNear,roadFar,bayX,bayZ,bayNear,bayFar,bayDepth,bayLeft,bayRight,
    taperLeft,taperRight,parkingNear}=F;
   const end=F.roadEastEnd??L.maxX,w=end-L.minX,x=(L.minX+end)/2,road='#596778',walk='#dfd5ba',east=F.eastRoadX,half=F.roadWidth/2;
   if(F.plazaWidth){
    // Local plaza plus roadside walkway; leave the rest of the expanded meadow green.
    box(F.gateX,-.125,(F.gateZ+bayNear)/2,F.plazaWidth,.18,bayNear-F.gateZ,'#c6c7bd');
    const innerEnd=east===undefined?end:east-half;
    box((L.minX+innerEnd)/2,-.13,(bayNear+roadNear)/2,innerEnd-L.minX,.18,roadNear-bayNear,walk);
    for(let z=F.gateZ+6;z<bayNear;z+=6)box(F.gateX,.055,z,F.plazaWidth-.3,.005,.055,'#b0b3a9');
    for(let px=F.gateX-F.plazaWidth/2+6;px<F.gateX+F.plazaWidth/2;px+=6)
     box(px,.055,(F.gateZ+bayNear)/2,.055,.005,bayNear-F.gateZ-.3,'#b0b3a9');
   }else box(x,-.13,(F.gateZ+roadNear)/2,w,.18,roadNear-F.gateZ,walk);
   for(const segment of F.roadSegments??[{axis:'x',from:L.minX,to:end,center:roadZ,width:F.roadWidth}]){
    const length=segment.to-segment.from,mid=(segment.to+segment.from)/2;
    if(segment.axis==='x')box(mid,-.14,segment.center,length,.19,segment.width,road);
    else box(segment.center,-.14,mid,segment.width,.19,length,road);
   }
   box(x,-.13,(roadFar+parkingNear)/2,w,.18,parkingNear-roadFar,walk);
   if(east!==undefined){
    const depth=bayNear-L.minZ,mid=(bayNear+L.minZ)/2;
    box(east-half-2.5,-.13,mid,5,.18,depth,walk);
    box(east+half+2.5,-.13,(roadFar+L.minZ)/2,5,.18,roadFar-L.minZ,walk);
   }
   // Asphalt bay and triangular tapers share their edges with vehicle approaches.
   const a=bayLeft+2,b=bayRight-2;
   box(bayX,.051,bayZ,b-a,.025,bayDepth,road);
   tri([taperLeft,.076,bayFar],[a,.076,bayNear],[a,.076,bayFar],road);
   tri([b,.076,bayNear],[taperRight,.076,bayFar],[b,.076,bayFar],road);
   const line=(a,b,col,width=.10)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*width/2,nz=dx/l*width/2;
    quad([a[0]+nx,.09,a[1]+nz],[b[0]+nx,.09,b[1]+nz],[b[0]-nx,.09,b[1]-nz],[a[0]-nx,.09,a[1]-nz],col);
   };
   const south=MAP.entrances.filter(g=>g.side==='south');
   const crosses=(x,padding)=>south.some(g=>Math.abs(x-g.x)<=g.crossingWidth/2+padding);
   const centerEnd=east===undefined?end:east-3.4;
   for(let X=L.minX+2.5;X<centerEnd;X+=5)if(!crosses(X,1.5))box(X,.055,roadZ,2.65,.016,.13,'#fff4cc');
   const innerEnd=east===undefined?end:east-half+.16;
   for(const [left,right] of [[L.minX,taperLeft],[taperRight,innerEnd]])line([left,roadNear+.16],[right,roadNear+.16],'#c5cdd2');
   if(east!==undefined){
    for(let Z=L.minZ+2.5;Z<roadZ-2;Z+=5)box(east,.055,Z,.13,.016,2.65,'#fff4cc');
    line([east-half+.16,L.minZ],[east-half+.16,roadNear+.16],'#c5cdd2');
    line([east+half-.16,L.minZ],[east+half-.16,roadFar-.16],'#c5cdd2');
   }
   line([taperLeft,bayFar],[a,bayNear+.10],'#d9ddce');
   line([b,bayNear+.10],[taperRight,bayFar],'#d9ddce');
   let curb=a;
   for(const g of south.sort((l,r)=>l.x-r.x)){
    const half=g.crossingWidth/2+.5;
    if(g.x-half>=b||g.x+half<=a)continue;
    if(g.x-half>curb)line([curb,bayNear+.10],[g.x-half,bayNear+.10],'#d9ddce');
    curb=Math.max(curb,g.x+half);
   }
   if(curb<b)line([curb,bayNear+.10],[b,bayNear+.10],'#d9ddce');
   const breaks=[L.minX,...F.driveways.flatMap(X=>[X-5.5,X+5.5]),east===undefined?end:east+half-.16];
   for(let i=0;i<breaks.length;i+=2)line([breaks[i],roadFar-.16],[breaks[i+1],roadFar-.16],'#c5cdd2');
   for(const X of F.coachStops){
    const a=X-5.5,b=X+5.5,near=bayNear+.35,far=bayFar-.35;
    line([a,near],[b,near],'#eac371',.14);
    line([a,near],[a,far],'#eac371',.14);
    line([b,near],[b,far],'#eac371',.14);
    for(let k=0;k<4;k++)line([a+.5+k*2.65,far],[a+1.9+k*2.65,far],'#eac371',.12);
    box(X,.05,(F.plazaWidth?bayNear-.7:F.gateZ+1.15),.12,2.05,.12,palette.dark);
    box(X,1.72,(F.plazaWidth?bayNear-.7:F.gateZ+1.15),.65,.48,.14,palette.teal);
    box(X,1.85,(F.plazaWidth?bayNear-.61:F.gateZ+1.24),.40,.23,.026,palette.cream);
   }
   for(const g of south){
    const width=g.crossingWidth/9;
    box(g.x,.055,(g.z+bayNear)/2,9.8*width,.075,bayNear-g.z,'#f5d9a3');
    for(let i=0;i<6;i++)box(g.x+(-3.9+i*1.55)*width,.095,(bayNear+roadFar)/2,.8*width,.014,roadFar-bayNear-.2,'#f4ecdd');
    grandEntrance(g.x,g.z,includeMainLeaves||g!==MAP.entrances[0]);
   }
  }
  return {gate};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkRoadModels;
