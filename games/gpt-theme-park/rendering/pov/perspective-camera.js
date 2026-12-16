'use strict';
const ParkPerspectiveCamera=(()=>{
 const near=.10;
 const defaultVerticalFov=58;
 const maxTurnRate=100*Math.PI/180;
 const turnResponse=6;
 const turnEpsilon=.001;
 const seatHeadingJump=12*Math.PI/180;
 // Ride motion supplies right; older authored camera poses may supply side.
 const rightOf=b=>b.right??b.side;
 const vector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)&&Math.hypot(...v)>.0001;
 const validBasis=b=>b&&vector(rightOf(b))&&vector(b.up)&&vector(b.forward)?b:null;

 function create(canvas,land,options={}){
  const far=Math.hypot(land.maxX-land.minX,land.maxZ-land.minZ)+200;
  const depthScale=(far+near)/(far-near);
  const depthOffset=-2*far*near/(far-near);
  const fov=resolveVerticalFov(options.fov)*Math.PI/180;
  const halfHeight=Math.tan(fov/2);
  let x=0,y=0,z=0,heading=0,sin=0,cos=1,pitch=0,sp=0,cp=1,turning=false,basis=null;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  function coordinates(px,py,pz){
   const dx=px-x,dy=py-y,dz=pz-z;
   if(basis){const d=[dx,dy,dz];return [-dot(d,rightOf(basis)),dot(d,basis.up),dot(d,basis.forward)]}
   const along=dx*sin+dz*cos;return [-dx*cos+dz*sin,dy*cp-along*sp,along*cp+dy*sp];
  }

  let wasRiding=false,lastSeatHeading=0,lookYaw=0;
  let previousX=null,previousZ=null,phase=0;
  function updateFacing(){
   sin=Math.sin(heading+lookYaw);cos=Math.cos(heading+lookYaw);sp=Math.sin(pitch);cp=Math.cos(pitch);
  }
  function setLookYaw(yaw){
   if(!Number.isFinite(yaw))return false;
   const next=Math.max(-Math.PI/2,Math.min(Math.PI/2,yaw));
   if(next===lookYaw)return false;
   lookYaw=next;
   updateFacing();
   return true;
  }
  const shortestTurn=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));

  function freePose(person,eyeHeight){
   if(![person.x,person.y,person.z,person.heading,person.pitch,eyeHeight].every(Number.isFinite))return false;
   const nextBasis=validBasis(person.basis);
   const changed=x!==person.x||y!==person.y+eyeHeight||z!==person.z||heading!==person.heading||pitch!==person.pitch||lookYaw!==0||basis!==nextBasis;
   x=person.x;y=person.y+eyeHeight;z=person.z;heading=person.heading;pitch=person.pitch;basis=nextBasis;lookYaw=0;turning=false;
   wasRiding=false;previousX=null;previousZ=null;phase=0;updateFacing();return changed;
  }
  function follow(person,eyeHeight,dt=null,headBob=false){
   if(![person.x,person.y??0,person.z,person.heading,eyeHeight].every(Number.isFinite))return false;
   const previousBasis=basis,previousPitch=pitch;
   pitch=0;
   const riding=person.stage==='riding';
   basis=riding?validBasis(person.rideBasis):null;
   const up=basis?.up,forward=basis?.forward;
   const eyeX=person.x+(up?eyeHeight*up[0]:0);
   let eyeY=(person.y||0)+eyeHeight*(up?up[1]:1);
   const distance=previousX===null?0:Math.hypot(person.x-previousX,person.z-previousZ);
   previousX=person.x;previousZ=person.z;
   const walking=headBob&&dt!==null&&!riding&&!wasRiding&&person.stage!=='resting'&&person.stage!=='shopInside'&&person.stage!=='staffResting'&&person.shopSeat==null&&person.mobility!=='wheelchair'&&distance>1e-5&&distance<1.2;
   if(walking){phase=(phase+distance*5.7)%(Math.PI*2);eyeY+=.035*Math.min(1,distance/Math.max(.001,dt)*1.5)*Math.sin(phase)}
   else phase=0;
   const eyeZ=person.z+(up?eyeHeight*up[2]:0);
   const moved=x!==eyeX||y!==eyeY||z!==eyeZ;
   const target=forward&&Math.hypot(forward[0],forward[2])>turnEpsilon?
    Math.atan2(forward[0],forward[2]):person.heading;
   const previous=heading;
   // Carry continuous seat rotation through directly. Only ease the heading
   // difference inherited from boarding or a discontinuous seat pose.
   if(riding&&wasRiding&&dt!==null){
    const seatTurn=shortestTurn(target-lastSeatHeading);
    if(Math.abs(seatTurn)<=seatHeadingJump)heading+=seatTurn;
   }
   const turn=shortestTurn(target-heading);
   if(dt===null||Math.abs(turn)<=turnEpsilon){
    heading=target;
    turning=false;
   }else{
    const seconds=Math.min(Math.max(0,dt),1/15);
    const eased=Math.abs(turn)*-Math.expm1(-turnResponse*seconds);
    heading+=Math.sign(turn)*Math.min(eased,maxTurnRate*seconds);
    turning=true;
   }
   wasRiding=riding;lastSeatHeading=target;
   updateFacing();
   // Ride position changes at boarding and unloading are authoritative.
   // Interpolating them would move the viewer through intervening geometry.
   x=eyeX;y=eyeY;z=eyeZ;
   return moved||basis!==previousBasis||previousPitch!==pitch||Math.abs(shortestTurn(heading-previous))>1e-9;
  }

  function applyProjection(gl,loc,width,height){
   if(basis){
    gl.uniform3f(loc.uRight,...rightOf(basis).map(v=>-v));
    gl.uniform3f(loc.uUp,...basis.up);
    gl.uniform3f(loc.uForward,...basis.forward.map(v=>-v));
   }else{
    gl.uniform3f(loc.uRight,-cos,0,sin);
    if(pitch)gl.uniform3f(loc.uUp,-sin*sp,cp,-cos*sp);else gl.uniform3f(loc.uUp,0,1,0);
    gl.uniform3f(loc.uForward,-sin*cp,pitch?-sp:0,-cos*cp);
   }
   gl.uniform3f(loc.uCenter,x,y,z);
   gl.uniform2f(loc.uScale,height/(width*halfHeight),1/halfHeight);
   gl.uniform2f(loc.uOffset,0,0);
   gl.uniform4f(loc.uClip,depthScale,depthOffset,1,0);
  }

  function project(px,py,pz){
   const rect=canvas.getBoundingClientRect();
   const [right,up,depth]=coordinates(px,py,pz);
   if(!rect.width||!rect.height||depth<near||depth>far)return null;
   const pixels=rect.height/(2*depth*halfHeight);
   return {x:rect.left+rect.width/2+right*pixels,
    y:rect.top+rect.height/2-up*pixels,span:depth*halfHeight};
  }

  function sphereVisibility(width,height,marginPixels=8){
   const margin=2*marginPixels/height;
   const horizontal=halfHeight*(width/height+margin),vertical=halfHeight*(1+margin);
   const sideNormal=Math.hypot(1,horizontal),topNormal=Math.hypot(1,vertical);
   return (px,py,pz,radius)=>{
    // Preserve the allocation-free default path for gameplay culling.
    if(basis){const [right,up,depth]=coordinates(px,py,pz);return !(depth+radius<near||depth-radius>far||Math.abs(right)>depth*horizontal+radius*sideNormal||Math.abs(up)>depth*vertical+radius*topNormal)}
    const dx=px-x,dy=py-y,dz=pz-z,along=dx*sin+dz*cos,depth=along*cp+dy*sp;
    return !(depth+radius<near||depth-radius>far||
     Math.abs(-dx*cos+dz*sin)>depth*horizontal+radius*sideNormal||
     Math.abs(dy*cp-along*sp)>depth*vertical+radius*topNormal);
   };
  }

  function projectedHeight(person,height){
   const depth=basis?coordinates(person.x,person.y||0,person.z)[2]:((person.x-x)*sin+(person.z-z)*cos)*cp+((person.y||0)-y)*sp;
   const conservativeDepth=depth-2.5*Math.max(1,person.scale);
   return conservativeDepth>near&&height>0&&person.scale>0?height*1.8*person.scale/(2*conservativeDepth*halfHeight):Infinity;
  }
  return {follow,freePose,setLookYaw,get x(){return x},get z(){return z},get lookYaw(){return lookYaw},applyProjection,project,sphereVisibility,projectedHeight,get turning(){return turning}};
 }
 function resolveVerticalFov(degrees){return Number.isFinite(degrees)?Math.max(35,Math.min(95,degrees)):defaultVerticalFov;}
 function horizontalFov(degrees,aspect){return 2*Math.atan(Math.tan(resolveVerticalFov(degrees)*Math.PI/360)*aspect);}
 return {create,defaultVerticalFov,resolveVerticalFov,horizontalFov};
})();
if(typeof module!=='undefined')module.exports=ParkPerspectiveCamera;
