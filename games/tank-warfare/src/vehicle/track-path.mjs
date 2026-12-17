// Pure distance-based track sampling, including reversing and pivot turns.
// A single instance belongs to a vehicle; render storage is shared separately.
export const TRACK_STYLE=Object.freeze({offset:1.53,spacing:.54,width:.66,capacity:4096});
const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function contact(s,side){return {x:s.x+Math.cos(s.yaw)*side*TRACK_STYLE.offset,z:s.z-Math.sin(s.yaw)*side*TRACK_STYLE.offset,yaw:s.yaw};}
export function createTrackPath(emit){
 let previous=null,carry=[0,0];
 function reset(){previous=null;carry[0]=carry[1]=0;}
 function update(state){
  const current={x:state.x,z:state.z,yaw:state.yaw};
  if(!previous){previous=current;return;}
  const shift=Math.hypot(current.x-previous.x,current.z-previous.z),turn=angleDelta(current.yaw,previous.yaw);
  if(shift>8){reset();previous=current;return;}
  if(shift<1e-7&&Math.abs(turn)<1e-7)return;
  // Split the swept arc, so pivoting tracks don't leave straight chord gaps.
  const steps=Math.max(1,Math.ceil((shift+Math.abs(turn)*TRACK_STYLE.offset)/.24));
  for(let step=0;step<steps;step++){
   const interpolate=t=>({x:previous.x+(current.x-previous.x)*t,z:previous.z+(current.z-previous.z)*t,yaw:previous.yaw+turn*t});
   const a=interpolate(step/steps),b=interpolate((step+1)/steps);
   for(let i=0;i<2;i++){
    const side=i?1:-1,p=contact(a,side),q=contact(b,side),dist=Math.hypot(q.x-p.x,q.z-p.z);if(dist<1e-8)continue;
    let d=TRACK_STYLE.spacing-carry[i];
    while(d<=dist+1e-8){const t=Math.min(1,d/dist);emit({x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t,yaw:a.yaw+angleDelta(b.yaw,a.yaw)*t,side});d+=TRACK_STYLE.spacing;}
    carry[i]=(carry[i]+dist)%TRACK_STYLE.spacing;if(carry[i]>TRACK_STYLE.spacing-1e-8)carry[i]=0;
   }
  }
  previous=current;
 }
 return {update,reset};
}
export function createTrackRing(capacity=TRACK_STYLE.capacity){
 let head=0,count=0;
 return {push(){const i=head;head=(head+1)%capacity;count=Math.min(capacity,count+1);return i;},reset(){head=count=0;},count:()=>count,capacity};
}
