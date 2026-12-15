'use strict';
const ParkCharacterEquipment=(()=>{
 function create(geo){
  const {box,sphere,rod,tri}=geo;
 function wheelchair(bottomColor){box(0,.28,0,.52,.13,.51,'#39495b');box(0,.38,-.26,.54,.55,.12,'#526578');
   for(const X of [-.32,.32]){sphere(X,.32,0,.065,.32,.32,'#344456',10,6);sphere(X,.32,0,.072,.19,.19,'#9eafbd',8,5)}box(0,.20,.34,.45,.08,.23,'#526578');box(0,.32,.16,.40,.15,.32,bottomColor);
 }
 function cane(s,bodyY){rod([.38*s,.10,.18],[.38*s,bodyY+.25*s,.10],.035,'#98633f',6);box(.38*s,bodyY+.24*s,.10,.13,.06,.10,'#e7bf84')}
 // Shared mop head for carry and work poses. Keep the carry geometry unchanged.
 function mopHead(low,s){
  box(low[0],low[1]-.025*s,low[2],.19*s,.10*s,.19*s,'#5f817b');
  for(const dx of [-.085,0,.085])box(low[0]+dx*s,low[1]-.115*s,low[2]+.055*s,.065*s,.13*s,.18*s,'#e8dfc3');
 }
 function mopWorking(s,bodyY,frame){
  const sweep=[0,-.24,0,.24][frame]*s,low=[sweep,.185*s,.60*s],high=[-.08*s,bodyY+.86*s,.30*s];
  const along=t=>low.map((v,i)=>v+(high[i]-v)*t);
  rod(low,high,.034*s,'#bb9267',6);rod(along(.82),high,.044*s,'#346c62',6);mopHead(low,s);
  return [along(.78),along(.50)];
 }
 // Held tool geometry is authored once per cached character pose, not per frame.
 const staffTools={
  medicalKit(s,bodyY){
   // Compact handheld case positioned beneath the existing right hand.
   const x=.36*s,y=bodyY-.16*s,z=.075*s;
   box(x,y,z,.28*s,.25*s,.23*s,'#b5354a');
   box(x,y+.235*s,z,.29*s,.035*s,.24*s,'#f1eae7');
   box(x,y+.267*s,z,.11*s,.035*s,.08*s,'#465363');
   for(const side of [-1,1])box(x+side*.045*s,y+.25*s,z,.025*s,.055*s,.075*s,'#465363');
   box(x,y+.06*s,z+.118*s,.055*s,.135*s,.018*s,'#f6f4eb');
   box(x,y+.10*s,z+.118*s,.145*s,.055*s,.018*s,'#f6f4eb');
  },
  clipboard(s,bodyY){
   const x=.36*s,y=bodyY+.17*s,z=.16*s;
   box(x,y,z,.23*s,.31*s,.055*s,'#46657b');
   box(x,y+.005*s,z+.033*s,.18*s,.25*s,.013*s,'#f5f2e9');
   box(x,y+.135*s,z+.045*s,.095*s,.035*s,.028*s,'#a9b7bc');
  },
  mop(s,bodyY){
   const low=[.35*s,bodyY+.035*s,.09*s],high=[.29*s,bodyY+1.22*s,-.28*s];
   rod(low,high,.034*s,'#bb9267',6);
   rod([.30*s,bodyY+1.04*s,-.224*s],high,.044*s,'#346c62',6);
   mopHead(low,s);
  }
 };
  // Worn radio shares the cached torso and crowd batch.
  function shoulderRadio(s,y){
   box(.15*s,y+.39*s,.18*s,.105*s,.155*s,.075*s,'#202b36');
   box(.15*s,y+.50*s,.225*s,.064*s,.028*s,.013*s,'#efad55');
   for(let i=0;i<3;i++)box(.15*s,y+(.414+i*.020)*s,.224*s,.065*s,.008*s,.012*s,'#667785');
   rod([.18*s,y+.53*s,.20*s],[.20*s,y+.63*s,.20*s],.014*s,'#263441',4);
  }
  // Static local attachments share the body mesh, LOD and existing crowd batch.
  const merchandiseModels={
   balloon(item,s,bodyY){
    const hand=[.34*s,bodyY+.12*s,.06*s],knot=[.43*s,bodyY+1.12*s,.08*s],center=bodyY+1.35*s;
    rod(hand,knot,.012*s,'#e9e4dc',3);
    sphere(knot[0],center,knot[2],.19*s,.25*s,.19*s,item.color,8,4);
    box(knot[0],knot[1],knot[2],.055*s,.055*s,.055*s,item.color);
   },
   umbrella(item,s,bodyY){
    const x=.34*s,z=.06*s,r=.60*s,rim=bodyY+1.10*s,apex=[x,bodyY+1.32*s,z];
    rod([x,bodyY+.10*s,z],apex,.022*s,'#687784',4);
    for(let i=0;i<8;i++){
     const a=i*Math.PI/4,b=(i+1)*Math.PI/4;
     const p=[x+r*Math.cos(a),rim,z+r*Math.sin(a)],q=[x+r*Math.cos(b),rim,z+r*Math.sin(b)];
     tri(apex,q,p,item.color);tri(apex,p,q,item.color);
    }
    box(x,bodyY+.09*s,z,.07*s,.12*s,.07*s,'#35475b');
   }
  };
  function merchandise(item,s,bodyY){merchandiseModels[item?.model]?.(item,s,bodyY)}
  return {wheelchair,cane,staffTools,merchandise,shoulderRadio,mopWorking};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCharacterEquipment;
