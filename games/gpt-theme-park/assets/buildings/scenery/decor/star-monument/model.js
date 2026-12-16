'use strict';
const ParkStarMonumentModel=(()=>{
 function build(geo,x,z,tools){
  const {box,tri,quad}=geo;
  const {stone}=tools;
  box(x,.04,z,1.18,.18,1.18,stone);box(x,.22,z,.82,.82,.82,'#b7c7c5');box(x,1.04,z,.98,.13,.98,stone);const pts=Array.from({length:10},(_,i)=>{const a=Math.PI/2+i*Math.PI/5,r=i%2?.25:.61;return [x+Math.cos(a)*r,1.72+Math.sin(a)*r]});for(let i=0;i<10;i++){const a=pts[i],b=pts[(i+1)%10];tri([x,1.72,z+.12],[a[0],a[1],z+.12],[b[0],b[1],z+.12],'#e5b752');tri([x,1.72,z-.12],[b[0],b[1],z-.12],[a[0],a[1],z-.12],'#c6933c');quad([a[0],a[1],z-.12],[b[0],b[1],z-.12],[b[0],b[1],z+.12],[a[0],a[1],z+.12],'#bd8b40')}
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkStarMonumentModel;
