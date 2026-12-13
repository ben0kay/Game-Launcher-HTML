'use strict';
(function(R){
 // One metric layout for console geometry, instrument faces, labels and control picking.
 const desk=Object.freeze({top:2.08,bottom:1.93,front:-.43,back:-1.46,width:2.70});
 const pod=Object.freeze({x:.36,y:2.285,z:-1.30,w:1.34,h:.41,d:.34,front:-1.13});
 const display=Object.freeze({x:.72,y:2.285,z:pod.front+.020,w:.34,h:.19});
 const lever=Object.freeze({w:.30,d:.40,baseHeight:.072,pivotY:desk.top+.085,z:-.86});
 const switches=Object.freeze({y:desk.top+.079,z:-.84});
 const labelZ=-.555;
 function label(d){return {x:d.type==='button'?d.center[0]:d.x,y:desk.top+.009,z:labelZ,h:d.id==='cab-light'||d.id==='throttle'?.022:.027};}
 function append(m){
  const paint=[.28,.33,.33],edge=[.16,.20,.21],body=[.39,.43,.41],dark=[.085,.105,.109];
  const bevel=(x,y,z,w,h,d,r,c,k=6)=>m.bevelBox(x,y,z,w,h,d,r,c,k);
  const depth=desk.front-desk.back,center=(desk.front+desk.back)/2;
  // Flat top with a separate lower support and front edge. No large sloping polygon.
  bevel(0,(desk.top+desk.bottom)/2,center,desk.width,desk.top-desk.bottom,depth,.032,paint);
  bevel(0,1.76,-1.10,2.50,.34,.66,.032,body);
  bevel(0,1.955,desk.front-.018,desk.width,.050,.048,.010,edge,8);
  // Raised, vertical-faced instrument binnacle and short glare hood.
  bevel(pod.x,pod.y,pod.z,pod.w,pod.h,pod.d,.025,dark,8);
  m.box(pod.x,pod.y,pod.front+.004,pod.w-.065,pod.h-.055,.008,[.12,.15,.15],8);
  bevel(pod.x,pod.y+pod.h/2+.017,pod.z+.025,pod.w+.045,.045,pod.d+.085,.012,edge,8);
  for(const x of [pod.x-pod.w/2+.045,pod.x+pod.w/2-.045])for(const y of [2.15,2.415]){
   m.tube([x,y,pod.front+.009],[x,y,pod.front+.014],.009,.009,8,[.48,.51,.50],12);
  }
 }
 R.cabLayout={desk,pod,display,lever,switches,label,append};
})(globalThis.Rail);
