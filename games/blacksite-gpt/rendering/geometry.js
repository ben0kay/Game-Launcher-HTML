'use strict';
(function(B){
// One interleaved static mesh: position, face-lit color, emissive factor.
function box(out,o,c){const x=o.x,y=o.y,z=o.z,a=o.w/2,b=o.h/2,d=o.d/2;
 const v=[[x-a,y-b,z-d],[x+a,y-b,z-d],[x+a,y+b,z-d],[x-a,y+b,z-d],[x-a,y-b,z+d],[x+a,y-b,z+d],[x+a,y+b,z+d],[x-a,y+b,z+d]];
 for(const [i,j,k,l,shade] of [[0,1,2,3,.78],[5,4,7,6,.85],[4,0,3,7,.69],[1,5,6,2,.91],[3,2,6,7,1],[4,5,1,0,.55]]){
  for(const n of [i,j,k,i,k,l])out.push(...v[n],c[0]*shade,c[1]*shade,c[2]*shade,Number(!!o.emissive));
 }}
function room(){const out=[];for(const o of B.room.objects)box(out,o,B.room.colors[o.material]);return new Float32Array(out);}
function weapon(){const out=[];const metal=[.25,.27,.26],dark=[.13,.15,.15],grip=[.28,.22,.16],glove=[.27,.30,.23];
 const part=(x,y,z,w,h,d,c)=>box(out,{x,y,z,w,h,d},c);
 part(.29,-.29,-.67,.15,.13,.39,metal);part(.29,-.23,-.71,.14,.10,.36,metal);
 part(.29,-.27,-.91,.095,.085,.12,dark);part(.29,-.25,-.98,.055,.055,.035,dark);
 part(.29,-.39,-.54,.12,.19,.13,grip);part(.29,-.39,-.57,.17,.13,.16,glove);
 part(.36,-.48,-.39,.19,.19,.30,glove);part(.29,-.16,-.83,.024,.036,.027,dark);part(.29,-.16,-.56,.09,.024,.022,dark);
 return new Float32Array(out);}
function flash(){const out=[];box(out,{x:.29,y:-.25,z:-1.10,w:.105,h:.11,d:.19,emissive:true},[1,.68,.19]);box(out,{x:.29,y:-.25,z:-1.14,w:.22,h:.045,d:.11,emissive:true},[1,.86,.48]);return new Float32Array(out);}
B.geometry={box,room,weapon,flash};
})(Blacksite);
