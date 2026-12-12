'use strict';
const ParkRoadModels=(()=>{
 function create(geo,ParkModel,grandEntrance){
 const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface}=geo;
 function gate(){
 const x=40,z=80;
 // Road and coach lay-by share a continuous asphalt surface with a distinct curb.
 const L=ParkModel.LAND,F=ParkModel.FRONTAGE,w=L.maxX-L.minX,road='#596778',walk='#dfd5ba';
 box(40,-.13,83,w,.18,6,walk);box(40,-.14,90,w,.19,8,road);box(40,-.13,98,w,.18,8,walk);
 // Asphalt bay, full-width middle and proper triangular taper at both ends.
 box(40,.051,84,40,.025,4,road);
 tri([14,.076,86],[20,.076,82],[20,.076,86],road);tri([60,.076,82],[66,.076,86],[60,.076,86],road);
 const line=(a,b,col,width=.10)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*width/2,nz=dx/l*width/2;quad([a[0]+nx,.09,a[1]+nz],[b[0]+nx,.09,b[1]+nz],[b[0]-nx,.09,b[1]-nz],[a[0]-nx,.09,a[1]-nz],col)};
 for(let X=L.minX+2.5;X<L.maxX;X+=5)if(Math.abs(X-40)>6)box(X,.055,90,2.65,.016,.13,'#fff4cc');
 // Curb stripes terminate cleanly at the pedestrian crossing and driveway openings.
 for(const [a,b] of [[L.minX,14],[66,L.maxX]])line([a,86.16],[b,86.16],'#c5cdd2');
 line([14,86],[20,82.10],'#d9ddce');line([60,82.10],[66,86],'#d9ddce');
 for(const [a,b] of [[20,35],[45,60]])line([a,82.10],[b,82.10],'#d9ddce');
 const breaks=[L.minX,...F.driveways.flatMap(X=>[X-5.5,X+5.5]),L.maxX];
 for(let i=0;i<breaks.length;i+=2)line([breaks[i],93.84],[breaks[i+1],93.84],'#c5cdd2');
 for(const X of F.coachStops){const a=X-5.5,b=X+5.5;line([a,82.35],[b,82.35],'#eac371',.14);line([a,82.35],[a,85.65],'#eac371',.14);line([b,82.35],[b,85.65],'#eac371',.14);for(let k=0;k<4;k++)line([a+.5+k*2.65,85.65],[a+1.9+k*2.65,85.65],'#eac371',.12);box(X,.05,81.15,.12,2.05,.12,palette.dark);box(X,1.72,81.15,.65,.48,.14,palette.teal);box(X,1.85,81.24,.40,.23,.026,palette.cream)}
 // One continuous zebra crossing over both road lanes and the drop-off lane.
 box(40,.055,81,9.8,.075,2,'#f5d9a3');
 for(let i=0;i<6;i++)box(36.1+i*1.55,.095,88,.8,.014,11.8,'#f4ecdd');
 grandEntrance(F.gateX,F.gateZ);
 }
 return {gate};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkRoadModels;
