'use strict';
(function(B){
const bounds={minX:-6,maxX:6,minZ:-8,maxZ:8,height:3.8};
const colors={concrete:[.39,.40,.35],floor:[.27,.28,.25],steel:[.22,.26,.25],rust:[.48,.28,.13],wood:[.37,.30,.19],light:[.85,.87,.66],stripe:[.72,.48,.10]};
const objects=[];
function box(id,x,y,z,w,h,d,material,solid=false,emissive=false){objects.push({id,x,y,z,w,h,d,material,solid,emissive});}
box('floor',0,-.12,0,12.4,.24,16.4,'floor');
box('ceiling',0,3.92,0,12.4,.24,16.4,'concrete');
box('north',0,1.9,-8.15,12.6,3.8,.3,'concrete');
box('south',0,1.9,8.15,12.6,3.8,.3,'concrete');
box('west',-6.15,1.9,0,.3,3.8,16,'concrete');
box('east',6.15,1.9,0,.3,3.8,16,'concrete');
for(let i=0;i<5;i++){const z=-6+i*3;
 for(const sign of [-1,1]){box('column-'+sign+'-'+i,sign*5.78,1.9,z,.44,3.8,.45,'steel',true);
 box('base-'+sign+'-'+i,sign*5.72,.12,z,.55,.24,.6,'rust');}
 box('beam-'+i,0,3.63,z,12,.34,.27,'steel');
}
for(const x of [-3.7,3.7]){
 box('pipe-'+x,x,3.3,0,.19,.19,15.8,'rust');
 for(let i=0;i<4;i++)box('pipe-collar-'+x+'-'+i,x,3.3,-6+i*4,.29,.29,.18,'steel');
}
for(const z of [-5,0,5]){
 box('lamp-housing-'+z,0,3.54,z,2.5,.16,.45,'steel');
 box('lamp-'+z,0,3.43,z,2.1,.06,.28,'light',false,true);
}
box('bulkhead',0,1.35,-7.94,2.5,2.7,.12,'steel');
box('door-split',0,1.35,-7.86,.07,2.6,.03,'rust');
for(const x of [-1.36,1.36])box('door-frame-'+x,x,1.45,-7.79,.18,2.9,.22,'rust');
box('door-header',0,2.78,-7.78,2.8,.2,.24,'rust');
box('door-indicator',1.75,1.5,-7.83,.15,.24,.12,'light',false,true);
for(let i=0;i<8;i++)box('hazard-'+i,-1.1+i*.31,.014,-6.8,.16,.028,.45,'stripe');
for(const z of [-4.6,-2.95,4.7]){
 const x=z>0?4.25:-4.25;
 box('crate-'+z,x,.55,z,1.15,1.1,1.15,'wood',true);
 for(const off of [-.38,.38])box('crate-band-'+z+'-'+off,x+off,.56,z,.08,1.12,1.17,'steel');
}
box('console',4.9,.58,-4.2,1.2,1.16,1.7,'steel',true);
box('console-display',4.29,1.01,-4.2,.035,.19,.65,'light',false,true);
for(const x of [-5.75,5.75])box('kickplate-'+x,x,.2,0,.08,.4,15.6,'steel');
// Static details only: no new collision or simulation entities.
for(const sign of [-1,1])for(let i=0;i<4;i++){
 const z=-6+i*4;box('panel-'+sign+'-'+i,sign*5.96,1.02,z,.075,1.58,3.89,'steel');
 box('trim-'+sign+'-'+i,sign*5.90,1.85,z,.08,.10,3.89,'rust');
 for(const y of [.39,1.62])for(const dz of [-1.76,1.76])box('rivet-'+sign+'-'+i+'-'+y+'-'+dz,sign*5.90,y,z+dz,.04,.055,.055,'rust');
}
for(const x of [-1.04,1.04])for(let i=0;i<5;i++)box('bulkhead-rib-'+x+'-'+i,x,.42+i*.48,-7.85,.20,.08,.08,'steel');
for(const x of [-2.2,2.2])box('floor-channel-'+x,x,.007,0,.12,.014,15.6,'steel');
for(let i=0;i<14;i++)box('drain-'+i,-2.2,.021,-6.5+i*.95,.17,.014,.055,'rust');
const colliders=objects.filter(o=>o.solid);
const lamps=objects.filter(o=>o.id.startsWith('lamp-')&&o.emissive);
B.room={bounds,colors,objects,colliders,lamps,spawn:{x:0,z:4,yaw:0}};
})(Blacksite);
