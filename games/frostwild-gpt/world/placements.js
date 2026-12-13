'use strict';
(function(F){
const {hash,trail}=F.terrain;
function generate(){
 const trees=[],rocks=[],SPAWN=F.config.spawn;
 for(let z=-148;z<149;z+=7)for(let x=-148;x<149;x+=7){
  const seed=hash(x,z);if(seed<.28)continue;
  const px=x+(hash(x+19,z)-.5)*5.4,pz=z+(hash(x,z-31)-.5)*5.4;
  if(Math.abs(px-trail(pz))<3.1||Math.hypot(px-SPAWN.x,pz-SPAWN.z)<5)continue;
  const h=5+hash(x+7,z+11)*8;trees.push({x:px,z:pz,h,seed,r:h*.026+.28});
 }
 for(let z=-145;z<146;z+=9)for(let x=-145;x<146;x+=9){
  const seed=hash(x+700,z);if(seed<.72)continue;
  const px=x+hash(x,z+13)*3,pz=z+hash(x+24,z)*3;
  if(Math.abs(px-trail(pz))<2||Math.hypot(px-SPAWN.x,pz-SPAWN.z)<2)continue;
  const radius=.35+seed*.75;rocks.push({x:px,z:pz,seed,radius,r:radius+.28});
 }
 return {trees,rocks};
}
F.placements={generate};
})(globalThis.Frost);
