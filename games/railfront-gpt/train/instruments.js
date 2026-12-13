'use strict';
(function(R){
 const L=R.cabLayout,D=L.display;
 const gauges=Object.freeze([
  {id:'speed',x:-.075,y:2.285,z:L.pod.front+.016,r:.132,max:120,major:20,minor:5},
  {id:'brake',x:.265,y:2.285,z:L.pod.front+.016,r:.108,max:4,major:1,minor:.25}
 ]);
 const cream=[.83,.84,.76],metal=[.52,.55,.55],faceColor=[.045,.065,.066];
 const glyphs=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
 const segments={a:[0,.5,.57,.12],b:[.35,.25,.12,.40],c:[.35,-.25,.12,.40],d:[0,-.5,.57,.12],e:[-.35,-.25,.12,.40],f:[-.35,.25,.12,.40],g:[0,0,.57,.12]};
 function digits(m,value,x,y,z,h,color,spacing=.92){
  const text=String(value);
  for(let i=0;i<text.length;i++){
   const xx=x+(i-(text.length-1)*.5)*h*spacing;
   for(const k of glyphs[Number(text[i])]||''){const [dx,dy,w,hh]=segments[k];m.box(xx+dx*h,y+dy*h,z,w*h,hh*h,.001,color,7);}
  }
 }
 function angle(v,max){return (225-R.clamp(v/max,0,1)*270)*Math.PI/180;}
 function staticMeshes(m){
  for(const g of gauges){
   const {x,y,z,r,max,major,minor}=g;
   m.tube([x,y,z-.035],[x,y,z],r*1.12,r*1.12,40,metal,2);
   m.tube([x,y,z],[x,y,z+.012],r,r,40,faceColor,8);
   const face=z+.014;
   for(let i=0;i<=Math.round(max/minor);i++){
    const v=i*minor,t=angle(v,max),big=Math.abs(v/major-Math.round(v/major))<1e-6,outer=r*.91,inner=r*(big?.76:.84),w=big?.0025:.0013;
    const p=(rr,off)=>[x+Math.cos(t)*rr-Math.sin(t)*off,y+Math.sin(t)*rr+Math.cos(t)*off,face];
    m.quad(p(inner,-w),p(outer,-w),p(outer,w),p(inner,w),cream,7);
    if(big)digits(m,Math.round(v),x+Math.cos(t)*r*.58,y+Math.sin(t)*r*.58,face+.001,r*.16,cream,.86);
   }
   R.cabLabels.text(m,g.id==='speed'?'KM/H':'BAR',x,y-r*.34,face+.001,r*.13,cream);
  }
  m.bevelBox(D.x,D.y,D.z,D.w,D.h,.032,.009,[.055,.11,.105],8);
  m.box(D.x,D.y+.012,D.z+.019,D.w-.045,D.h-.052,.008,[.025,.075,.062],7);
  R.cabLabels.text(m,'KM/H',D.x,D.y-.067,D.z+.020,.019,cream);
 }
 function needle(m,g,value){
  const {x,y,z,r,max}=g,t=angle(value,max),face=z+.021,dx=Math.cos(t),dy=Math.sin(t),w=r*.045;
  m.tri([x-dx*r*.22-dy*w,y-dy*r*.22+dx*w,face],[x-dx*r*.22+dy*w,y-dy*r*.22-dx*w,face],[x+dx*r*.79,y+dy*r*.79,face],[.95,.40,.19],7);
  m.tube([x,y,face-.002],[x,y,face+.004],r*.075,r*.075,12,metal,2);
 }
 function readout(t){return {speed:Math.round(t.speed*3.6),needleSpeed:Math.round(t.speed*7.2)/2,pressure:Math.round(t.brakeApplied*40)/10};}
 function dynamicMeshes(m,t){
  const v=readout(t);needle(m,gauges[0],v.needleSpeed);needle(m,gauges[1],v.pressure);
  digits(m,String(v.speed).padStart(3,'0'),D.x,D.y+.012,D.z+.025,.070,[.47,.91,.68]);
 }
 R.instruments={gauges,angle,staticMeshes,dynamicMeshes,readout};
})(globalThis.Rail);
