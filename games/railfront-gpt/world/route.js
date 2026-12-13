'use strict';
(function(R){
 const C=R.config,half=C.worldSize/2,interval=4;
 // Gentle repeating S curves and broad vertical grades. q is the longitudinal
 // design coordinate; public distance is measured along the 3D centreline.
 const profile=Object.freeze({curveAmplitude:48,curveScale:285,gradeAmplitude:12,gradeScale:1700});
 const xAt=q=>profile.curveAmplitude*(1-Math.cos(q/profile.curveScale));
 const dxAt=q=>profile.curveAmplitude/profile.curveScale*Math.sin(q/profile.curveScale);
 const ddxAt=q=>profile.curveAmplitude/(profile.curveScale**2)*Math.cos(q/profile.curveScale);
 const bedAt=q=>profile.gradeAmplitude*Math.sin(q/profile.gradeScale);
 const dyAt=q=>profile.gradeAmplitude/profile.gradeScale*Math.cos(q/profile.gradeScale);
 const speedAt=q=>Math.hypot(1,dxAt(q),dyAt(q));
 const lengths=new Float64Array(2*half/interval+1),zero=half/interval;
 for(let i=1;i<lengths.length;i++){const q=-half+(i-.5)*interval;lengths[i]=lengths[i-1]+interval*speedAt(q);}
 const origin=lengths[zero];
 const definition=Object.freeze({id:'main-line',start:-origin,end:lengths[lengths.length-1]-origin,qStart:-half,qEnd:half,gauge:1.435,ballastTop:.46,sleeperTop:.53,railTop:.65,shoulder:3.1,profile});
 function distanceAt(q){const u=(R.clamp(q,-half,half)+half)/interval,i=Math.min(lengths.length-2,Math.floor(u));return lengths[i]+(lengths[i+1]-lengths[i])*(u-i)-origin;}
 function coordinate(distance){
  const d=R.clamp(distance,definition.start,definition.end)+origin;
  let lo=0,hi=lengths.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(lengths[m]<=d)lo=m;else hi=m;}
  return -half+interval*(lo+(d-lengths[lo])/(lengths[hi]-lengths[lo]));
 }
 function at(q){
  q=R.clamp(q,-half,half);const dx=dxAt(q),dy=dyAt(q),yaw=Math.atan(dx),pitch=Math.atan2(dy,Math.hypot(1,dx));
  return {q,x:xAt(q),y:bedAt(q)+definition.railTop,z:-q,yaw,pitch,grade:dy/Math.hypot(1,dx)};
 }
 function sample(distance){return at(coordinate(distance));}
 function project(x,z){
  let q=R.clamp(-z,-half,half);
  // Closest horizontal point on this smooth, non-self-intersecting route.
  for(let i=0;i<4;i++){const dx=dxAt(q),error=xAt(q)-x;q=R.clamp(q-(error*dx+q+z)/(1+dx*dx+error*ddxAt(q)),-half,half);}
  const p=at(q),offset=(x-p.x)*Math.cos(p.yaw)+(z-p.z)*Math.sin(p.yaw);
  return {...p,distance:distanceAt(q),offset};
 }
 function crossSection(q,offset,height=0){const p=at(q);return [p.x+Math.cos(p.yaw)*offset,p.y-definition.railTop+height,p.z+Math.sin(p.yaw)*offset];}
 function contains(z){return z>=-half&&z<=half;}
 // Cab local +Z points backwards, +Y is up relative to the rail pitch.
 function frame(p){
  const s=Math.sin(p.yaw),c=Math.cos(p.yaw),sp=Math.sin(p.pitch),cp=Math.cos(p.pitch);
  const basis=[c,0,s,-s*sp,cp,c*sp,-s*cp,-sp,c*cp];
  const origin=[p.x-basis[3]*definition.railTop,p.y-basis[4]*definition.railTop,p.z-basis[5]*definition.railTop];
  return {basis,origin};
 }
 function vector(f,v){const m=f.basis;return [m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];}
 function point(f,v){const a=vector(f,v);return a.map((n,i)=>n+f.origin[i]);}
 R.route={definition,profile,xAt,bedAt,dxAt,at,sample,distanceAt,coordinate,project,crossSection,contains,frame,vector,point};
})(globalThis.Rail);
