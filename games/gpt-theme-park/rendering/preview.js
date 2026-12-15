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
  // Explicit viewer-only capture. Reuse registered local layers and bounded
  // demo variants, never build a simulated shop or mutate the live park.
  preview.hasImmersive=id=>!!visuals[id]?.immersive;
  preview.captureImmersive=(b,asset)=>{
   const art=visuals[b?.id]?.immersive;
   if(!art||!asset)return null;
   const building={id:b.id,x:0,z:0,rot:0,condition:100},demo=art.demo?.(building);
   const services=demo?.services,parts=[],descriptors=[art.static,art.animated,...(art.attachments??[])].filter(Boolean);
   const centerX=asset.w,centerZ=asset.h; // TILE=2; same footprint center as placed-models.
   const allowed=(layer,seconds)=>!(seconds==null&&(layer===art.animated||layer.pose)&&!layer.rest)&&layer.visible?.(building,null,services)!==false;
   const variant=layer=>layer.variant?layer.variant(building,null,services):undefined;
   const valid=(layer,key)=>!layer.variant||typeof key==='string'||typeof key==='number'&&Number.isFinite(key);
   const profile=geo.getModelProfile();
   try{
    geo.setModelProfile(detail.profile());
    for(const layer of descriptors){
     const keys=new Set();
     for(const seconds of [null,...(demo?.samples??[]).slice(0,8).filter(t=>Number.isFinite(t)&&t>=0)]){
      demo?.seek(seconds);
      if(!allowed(layer,seconds))continue;
      const key=variant(layer);
      if(!valid(layer,key)||keys.has(key))continue;
      keys.add(key);
      const data=captureVertices(()=>layer.build(key));
      if(!data.length||data.length>12000*vertexStride||data.length%(3*vertexStride)||!data.every(Number.isFinite))continue;
      parts.push({data,layer,key});
     }
    }
   }finally{geo.setModelProfile(profile)}
   if(!parts.length)return null;
   const animated=!!demo&&parts.some(p=>p.layer===art.animated||typeof p.layer.pose==='function'||p.layer.visible||p.layer.variant);
   // Each frame only evaluates existing visibility/pose callbacks. All vertices
   // stay in their local cached buffers; shader uniforms handle rigid poses.
   function frame(seconds){
    seconds=Number.isFinite(seconds)&&seconds>=0?seconds:null;
    demo?.seek(seconds);
    return parts.map(({layer,key})=>{
     if(!allowed(layer,seconds)||!Object.is(variant(layer),key))return null;
     const offset={x:layer.anchor?.x??0,y:layer.anchor?.y??0,z:layer.anchor?.z??0,yaw:0,pitch:0};
     if(seconds!=null)layer.pose?.(offset,building,null,seconds*2,services);
     if(![offset.x,offset.y,offset.z,offset.yaw,offset.pitch].every(Number.isFinite))return null;
     const c=Math.cos(offset.yaw),s=Math.sin(offset.yaw),cp=Math.cos(offset.pitch),sp=Math.sin(offset.pitch);
     return {origin:[centerX+offset.x,offset.y,centerZ+offset.z],side:[c,0,s],up:[-s*sp,cp,c*sp],forward:[-s*cp,-sp,c*cp]};
    });
   }
   const meshes=parts.map(p=>p.data);for(const part of parts)delete part.data;
   return {parts:meshes,animated,frame};
  };
  preview.capture=capture;
  // Geometry-only measurement for explicit developer sorting; no canvas or GPU upload.
  preview.triangleCount=b=>capture(b).length/(vertexStride*3);
  return preview;
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkModelPreview;
