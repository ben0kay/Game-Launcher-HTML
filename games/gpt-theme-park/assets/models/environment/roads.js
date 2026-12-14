'use strict';
const ParkRoadModels=(()=>{
 function create(geo,ParkModel,grandEntrance){
  const {palette,tri,quad,box}=geo;

  function gate(includeMainLeaves=true){
   const {LAND:L,FRONTAGE:F,MAP}=ParkModel;
   const {roadZ,roadNear,roadFar,bayX,bayZ,bayNear,bayFar,bayDepth,bayLeft,bayRight,
    taperLeft,taperRight,parkingNear}=F;
   const w=L.maxX-L.minX,x=(L.minX+L.maxX)/2,road='#596778',walk='#dfd5ba';
   box(x,-.13,(F.gateZ+roadNear)/2,w,.18,roadNear-F.gateZ,walk);
   box(x,-.14,roadZ,w,.19,F.roadWidth,road);
   box(x,-.13,(roadFar+parkingNear)/2,w,.18,parkingNear-roadFar,walk);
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
   for(let X=L.minX+2.5;X<L.maxX;X+=5)if(!crosses(X,1.5))box(X,.055,roadZ,2.65,.016,.13,'#fff4cc');
   for(const [left,right] of [[L.minX,taperLeft],[taperRight,L.maxX]])line([left,roadNear+.16],[right,roadNear+.16],'#c5cdd2');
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
   const breaks=[L.minX,...F.driveways.flatMap(X=>[X-5.5,X+5.5]),L.maxX];
   for(let i=0;i<breaks.length;i+=2)line([breaks[i],roadFar-.16],[breaks[i+1],roadFar-.16],'#c5cdd2');
   for(const X of F.coachStops){
    const a=X-5.5,b=X+5.5,near=bayNear+.35,far=bayFar-.35;
    line([a,near],[b,near],'#eac371',.14);
    line([a,near],[a,far],'#eac371',.14);
    line([b,near],[b,far],'#eac371',.14);
    for(let k=0;k<4;k++)line([a+.5+k*2.65,far],[a+1.9+k*2.65,far],'#eac371',.12);
    box(X,.05,F.gateZ+1.15,.12,2.05,.12,palette.dark);
    box(X,1.72,F.gateZ+1.15,.65,.48,.14,palette.teal);
    box(X,1.85,F.gateZ+1.24,.40,.23,.026,palette.cream);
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
