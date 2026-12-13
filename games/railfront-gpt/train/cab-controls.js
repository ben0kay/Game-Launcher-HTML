'use strict';
(function(R){
 const metal=[.49,.52,.51],rubber=[.075,.095,.095],bezel=[.22,.27,.26],colors={throttle:[.13,.17,.17],brake:[.57,.16,.12]};
 function staticMeshes(m){
  for(const d of R.controls.definitions){
   const x=d.type==='button'?d.center[0]:d.x;
   m.bevelBox(x,2.025,-.574,.23,.045,.018,.005,bezel,8);
   R.cabLabels.text(m,(d.plate||d.id.toUpperCase()),x,2.025,-.562,.021);
   if(d.type==='button'){
    const [x,y,z]=d.center,r=d.id==='engine'?.057:.043;m.tube([x,y-.102,z],[x,y-.019,z],r,r,24,metal,12);m.tube([x,y-.021,z],[x,y-.006,z],r*.81,r*.81,24,rubber,8);
   }else{
    m.bevelBox(d.x,d.y-.035,d.z,.23,.09,.40,.023,rubber,8);
    m.bevelBox(d.x,d.y+.016,d.z,.11,.022,.33,.005,bezel,6);
    m.box(d.x,d.y+.029,d.z,.034,.004,.27,[.035,.046,.046],8);
    for(let i=0;i<=8;i++){const zz=d.z+.14-i*.035;m.box(d.x+.065,d.y+.015,zz,.027,.006,.007,[.76,.78,.69],7);}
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
