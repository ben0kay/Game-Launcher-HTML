'use strict';
(function(B){
// Original fictional facility guard. Static geometry, body and aiming arm group.
function meshes(){
 const body=[],arms=[],flash=[],g=B.geometry;
 const cloth=[.25,.27,.25],armor=[.31,.34,.32],dark=[.12,.14,.15],orange=[.59,.32,.12],visor=[.17,.23,.24];
 function part(out,x,y,z,w,h,d,c,material='grip',bevel=.025){g.bevel(out,{x,y,z,w,h,d,material,bevel},c);}
 function box(out,x,y,z,w,h,d,c,material='steel',emissive=false){g.box(out,{x,y,z,w,h,d,material,emissive},c);}
 for(const sign of [-1,1]){
  const x=sign*.145;
  part(body,x,.42,.025,.22,.73,.25,cloth);part(body,x,.48,-.105,.19,.25,.085,armor,'steel');
  part(body,x,.105,-.065,.23,.20,.36,dark);part(body,x,.18,.075,.22,.25,.22,armor,'steel');
  part(body,sign*.265,1.34,.025,.20,.24,.24,armor,'steel');
  part(body,sign*.275,1.31,.135,.065,.12,.045,orange,'rust');
 }
 part(body,0,.87,.015,.48,.24,.29,cloth);
 part(body,0,1.15,.025,.53,.50,.34,cloth);part(body,0,1.20,-.14,.49,.39,.13,armor,'steel');
 part(body,0,1.17,.21,.37,.41,.16,dark,'steel');part(body,0,.94,-.15,.49,.10,.11,dark,'steel');
 for(const x of [-.17,0,.17])part(body,x,1.04,-.22,.12,.16,.09,orange,'rust');
 part(body,0,1.45,0,.16,.14,.17,dark);part(body,0,1.62,.015,.30,.35,.30,armor,'steel',.06);
 part(body,0,1.71,.025,.37,.24,.36,armor,'steel',.07);part(body,0,1.62,-.156,.31,.115,.055,visor,'steel',.014);
 part(body,0,1.54,-.145,.20,.11,.07,dark,'steel');
 // Local arm pivot is at the shared aim height. Rifle and hands follow pitch.
 for(const sign of [-1,1]){part(arms,sign*.225,-.075,-.16,.16,.18,.32,cloth);part(arms,sign*.125,-.025,-.39,.15,.15,.30,armor,'steel');part(arms,sign*.075,-.025,-.48,.12,.12,.12,dark);}
 part(arms,0,.025,-.38,.13,.14,.43,dark,'steel');part(arms,0,.025,-.61,.095,.085,.20,armor,'steel');part(arms,0,.025,-.71,.065,.065,.10,dark,'steel');
 part(arms,0,-.11,-.35,.085,.15,.10,dark,'steel');part(arms,0,.12,-.40,.075,.045,.09,armor,'steel');
 box(flash,0,.025,-.79,.14,.10,.16,[1,.72,.25],'light',true);box(flash,0,.025,-.84,.23,.045,.10,[1,.89,.50],'light',true);
 return {body:new Float32Array(body),arms:new Float32Array(arms),flash:new Float32Array(flash)};
}
// Column-major yaw * pitch; shared between the body, arm pivot and death pose.
function rotation(out,yaw,pitch){const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);out[0]=c;out[1]=0;out[2]=s;out[3]=-s*sp;out[4]=cp;out[5]=c*sp;out[6]=-s*cp;out[7]=-sp;out[8]=c*cp;return out;}
B.soldierView={meshes,rotation};
})(Blacksite);
