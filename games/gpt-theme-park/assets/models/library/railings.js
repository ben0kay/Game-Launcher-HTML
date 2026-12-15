'use strict';
// Static visual spans only. Consumers own openings, corners, deduplication,
// layout and construction-delay boundaries. Distances are world units.
const ParkModelRailings=(()=>{
 function rodRails(geo,x,z,ax,az,bx,bz,heights,radius,color,sides){
  for(const y of heights)geo.rod([x+ax,y,z+az],[x+bx,y,z+bz],radius,color,sides);
 }
 // Preserve the two original floating-point addition orders.
 function postAndRodRails(geo,x,z,ax,az,bx,bz,{spacing,post,postColor,heights,radius,railColor,sides,worldFirst=false}){
  const dx=bx-ax,dz=bz-az,n=Math.ceil(Math.hypot(dx,dz)/spacing);
  for(let i=0;i<=n;i++){
   const t=i/n,X=worldFirst?x+ax+dx*t:x+(ax+dx*t),Z=worldFirst?z+az+dz*t:z+(az+dz*t);
   geo.box(X,post[0],Z,post[1],post[2],post[3],postColor);
  }
  rodRails(geo,x,z,ax,az,bx,bz,heights,radius,railColor,sides);
 }
 function boxPickets(geo,ax,az,dx,dz,{spacing,y,width,height,depth,color,origin}){
  const count=Math.ceil(Math.hypot(dx,dz)/spacing);
  for(let i=1;i<count;i++){const t=i/count;geo.box(origin?origin[0]+(ax+dx*t):ax+dx*t,y,origin?origin[1]+(az+dz*t):az+dz*t,width,height,depth,color)}
 }
 function krakenPost(geo,x,z,major,{slate,ink,bronze,amber}){
  const ground=.15,w=major?.37:.14,top=major?1.97:1.48;
  geo.box(x,ground,z,w+.12,.17,w+.12,slate);
  geo.box(x,ground+.17,z,w,top-ground-.17,w,ink);
  geo.box(x,top-.13,z,w+.08,.10,w+.08,bronze);
  geo.cylinder(x,top,z,major?.24:.105,.008,major?.47:.30,ink,4);
  if(major){
   geo.box(x,top-.55,z,.39,.28,.39,'#4b4133');
   geo.box(x,top-.50,z,.40,.16,.40,amber);
   geo.box(x,top-.32,z,.43,.07,.43,ink);
  }
 }
 function bracedSpan(geo,x,z,ax,az,bx,bz,{metal,post}){
  const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
  rodRails(geo,x,z,ax,az,bx,bz,[.48,1.24],.052,metal,6);
  const count=Math.ceil(len/1.15);
  for(let i=1;i<count;i++)post(ax+dx*i/count,az+dz*i/count);
  for(let i=0;i<count;i+=2){
   const t=i/count,u=Math.min(i+1,count)/count;
   geo.rod([x+ax+dx*t,.48,z+az+dz*t],[x+ax+dx*u,1.24,z+az+dz*u],.035,metal,5);
  }
 }
 function cappedPost(geo,x,z,{metal,cap}){
  geo.box(x,.04,z,.15,.16,.15,'#a59e88');
  geo.roundedPost(x,.20,z,.06,.93,metal);
  geo.bevelTrim(x,1.13,z,.16,.09,.16,cap);
 }
 function boxRailPanel(geo,A,B,dx,dz,metal){
  for(const h of [.39,1.02])geo.box((A[0]+B[0])/2,h,(A[1]+B[1])/2,Math.abs(dx)||.075,.08,Math.abs(dz)||.075,metal);
  boxPickets(geo,A[0],A[1],dx,dz,{spacing:.54,y:.43,width:.055,height:.59,depth:.055,color:'#456b80'});
 }
 function crossBracedFence(geo,x,z,ax,az,bx,bz,{metal,wire}){
  const length=Math.hypot(bx-ax,bz-az),n=Math.ceil(length/1.2);
  const at=(t,y)=>[x+ax+(bx-ax)*t,y,z+az+(bz-az)*t];
  const post=t=>{const p=at(t,.07);geo.box(p[0],p[1],p[2],.11,2.40,.11,metal)};
  for(let j=0;j<=n;j++)if(j===0||j===n||j%2===0)post(j/n);
  geo.rod(at(0,2.42),at(1,2.42),.038,metal,4);
  geo.rod(at(0,.14),at(1,.14),.025,metal,4);
  for(let j=0;j<n;j++)for(let row=0;row<3;row++){
   const a=j/n,b=(j+1)/n,y=.15+row*.75;
   geo.rod(at(a,y),at(b,y+.75),.013,wire,4);
   geo.rod(at(a,y+.75),at(b,y),.013,wire,4);
  }
 }
 // Crossed flat warning ribbons, local +Z faces approach.
 function warningTapeCross(geo,length,{bottom=.26,top=1.18,z=.11,width=.11}={}){
  const half=length/2-.12,segments=12;
  for(const direction of [-1,1]){
   const depth=z+(direction===1?.012:0),dx=2*half,dy=(top-bottom)*direction,len=Math.hypot(dx,dy);
   const ox=-dy/len*width/2,oy=dx/len*width/2;
   const at=t=>[-half+dx*t,(direction===1?bottom:top)+dy*t];
   for(let i=0;i<segments;i++){
    const a=at(i/segments),b=at((i+1)/segments);
    geo.quad([a[0]+ox,a[1]+oy,depth],[a[0]-ox,a[1]-oy,depth],[b[0]-ox,b[1]-oy,depth],[b[0]+ox,b[1]+oy,depth],i%2?'#fff3db':'#d93831');
   }
  }
 }
 return {warningTapeCross,rodRails,postAndRodRails,boxPickets,krakenPost,bracedSpan,cappedPost,boxRailPanel,crossBracedFence};
})();
if(typeof module!=='undefined')module.exports=ParkModelRailings;
