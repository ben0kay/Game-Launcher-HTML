'use strict';
(function(R){
 const metal=[.49,.52,.51],rubber=[.075,.095,.095],bezel=[.22,.27,.26],colors={throttle:[.13,.17,.17],brake:[.57,.16,.12]};
 function staticMeshes(m){
  const L=R.cabLayout,base=L.desk.top;
  for(const d of R.controls.definitions){
   const p=L.label(d),width=d.id==='cab-light'?.225:.205;
   m.bevelBox(p.x,base+.003,p.z,width,.008,.052,.0015,bezel,8);
   R.cabLabels.top(m,d.plate||d.id.toUpperCase(),p.x,p.y,p.z,p.h);
   if(d.type==='button'){
    const [x,y,z]=d.center,r=d.id==='engine'?.057:.043;
    m.tube([x,base+.001,z],[x,base+.015,z],r*1.22,r*1.22,24,bezel,8);
    m.tube([x,base+.015,z],[x,y-.019,z],r,r,24,metal,12);
    m.tube([x,y-.021,z],[x,y-.006,z],r*.81,r*.81,24,rubber,8);
   }else{
    const {w,d:depth,baseHeight}=L.lever;
    m.bevelBox(d.x,base+baseHeight/2,d.z,w,baseHeight,depth,.017,rubber,8);
    const top=base+baseHeight+.012,slot=.055,side=(w-.05-slot)/2;
    for(const s of [-1,1])m.bevelBox(d.x+s*(slot/2+side/2),top,d.z,side,.026,depth-.028,.006,bezel,6);
    for(const s of [-1,1])m.bevelBox(d.x,top,d.z+s*(depth/2-.041),slot,.026,.055,.005,bezel,6);
    for(let i=0;i<=8;i++){
     const zz=d.z+.126-i*.0315;m.box(d.x+.079,top+.015,zz,.035,.003,.007,[.76,.78,.69],7);
    }
    for(const x of [d.x-.115,d.x+.115])for(const z of [d.z-.15,d.z+.15])
     m.tube([x,top+.013,z],[x,top+.018,z],.009,.009,8,metal,12);
   }
  }
 }
 function dynamicMeshes(m,t){
  for(const d of R.controls.definitions){
   if(d.type==='button'){
    const [x,y,z]=d.center,on=d.id==='wiper'?t.wipers:t.cabLight;
    const c=d.id==='engine'?(t.engine==='running'?[.20,.78,.38]:t.engine==='starting'?[.95,.57,.12]:[.63,.16,.12]):on?[.22,.70,.55]:[.23,.28,.28];
    const r=d.id==='engine'?.040:.031;m.tube([x,y-.007,z],[x,y+.012,z],r,r*.9,24,c,7);
   }else{
    const a=R.controls.pivot(d),h=R.controls.handle(d,t);
    m.tube(a,h,.021,.018,12,metal,2);
    m.tube([h[0]-.065,h[1],h[2]],[h[0]+.065,h[1],h[2]],.041,.041,16,colors[d.id],8);
    m.tube([h[0]-.067,h[1],h[2]],[h[0]-.059,h[1],h[2]],.034,.034,12,metal,2);
   }
  }
 }
 function key(t){
  const v=R.instruments.readout(t);
  return [t.engine,t.throttle,t.brake,v.speed,v.needleSpeed,v.pressure,t.wipers,t.cabLight].join(':');
 }
 function build(t){
  const m=R.mesh.builder();dynamicMeshes(m,t);R.instruments.dynamicMeshes(m,t);R.cabInterior.light(m,t);return m.finish();
 }
 R.cabControls={staticMeshes,dynamicMeshes,key,build};
})(globalThis.Rail);
