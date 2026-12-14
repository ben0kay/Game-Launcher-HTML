'use strict';
const ParkModelPreview=(()=>{
 function create(geo,detail,visuals,object,captureVertices,vertexStride){
  // Both thumbnail and interactive inspection read the same registered rest-pose geometry.
  function capture(b){
   if(!b)return [];
   const profile=geo.getModelProfile();
   try{
    return captureVertices(()=>{
     geo.setModelProfile(detail.profile());
     const obj={...b,x:0,z:0,rot:0};
     object(obj,null,null,null,true);
     visuals[b.id]?.preview?.(obj);
    });
   }finally{
    geo.setModelProfile(profile);
   }
  }
  function preview(b,canvas,onTriangles){
   if(!b||!canvas)return false;
   const ctx=canvas.getContext('2d');
   if(!ctx)return false;
   const data=capture(b);
   // Report the very same normal-detail rest mesh that the thumbnail draws.
   onTriangles?.(data.length/(vertexStride*3));
   const W=canvas.width,H=canvas.height;
   ctx.clearRect(0,0,W,H);
   if(!data.length)return false;
   const ang=.58,el=.65,co=Math.cos(ang),si=Math.sin(ang),ce=Math.cos(el),se=Math.sin(el);
   const pts=[],faces=[];
   let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
   for(let i=0;i<data.length;i+=vertexStride){
    const x=data[i],y=data[i+1],z=data[i+2];
    const X=x*co-z*si,Y=-x*si*se+y*ce-z*co*se,D=x*si*ce+y*se+z*co*ce;
    pts.push([X,Y,D]);
    minX=Math.min(minX,X);maxX=Math.max(maxX,X);minY=Math.min(minY,Y);maxY=Math.max(maxY,Y);
   }
   const scale=Math.min((W-20)/Math.max(1,maxX-minX),(H-16)/Math.max(1,maxY-minY));
   for(let i=0;i<pts.length;i+=3)faces.push([i,(pts[i][2]+pts[i+1][2]+pts[i+2][2])/3]);
   faces.sort((a,b)=>a[1]-b[1]);
   ctx.clearRect(0,0,W,H);
   for(const [i] of faces){
    const j=i*vertexStride;
    ctx.fillStyle='rgb('+[data[j+3],data[j+4],data[j+5]].map(v=>Math.round(v*255)).join(',')+')';
    ctx.beginPath();
    for(let k=0;k<3;k++){
     const p=pts[i+k],x=W/2+(p[0]-(minX+maxX)/2)*scale,y=H/2-(p[1]-(minY+maxY)/2)*scale;
     if(k)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    }
    ctx.closePath();ctx.fill();
   }
   return true;
  }
  preview.capture=capture;
  // Geometry-only measurement for explicit developer sorting; no canvas or GPU upload.
  preview.triangleCount=b=>capture(b).length/(vertexStride*3);
  return preview;
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkModelPreview;
