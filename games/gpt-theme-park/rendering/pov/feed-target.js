'use strict';
// Reusable single offscreen target for sequential secondary views.
const ParkFeedTarget=(()=>{
 function flipRows(source,destination,width,height){
  const stride=width*4;
  for(let y=0;y<height;y++)destination.set(source.subarray((height-1-y)*stride,(height-y)*stride),y*stride);
 }
 function create(gl){
  let fb=null,color=null,depth=null,w=0,h=0,pixels=null,image=null;
  const allocations=[0,0,0],releases=[0,0,0];
  function dispose(){
   if(fb){gl.deleteFramebuffer(fb);releases[0]++}
   if(color){gl.deleteTexture(color);releases[1]++}
   if(depth){gl.deleteRenderbuffer(depth);releases[2]++}
   fb=color=depth=pixels=image=null;w=h=0;
  }
  function allocate(width,height){
   if(fb&&w===width&&h===height)return;
   dispose();fb=gl.createFramebuffer();color=gl.createTexture();depth=gl.createRenderbuffer();
   if(fb)allocations[0]++;if(color)allocations[1]++;if(depth)allocations[2]++;
   if(!fb||!color||!depth)throw Error('CCTV framebuffer allocation failed');
   const oldTexture=gl.getParameter(gl.TEXTURE_BINDING_2D),oldDepth=gl.getParameter(gl.RENDERBUFFER_BINDING);
   try{
    gl.bindTexture(gl.TEXTURE_2D,color);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,height);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('CCTV framebuffer incomplete');
    w=width;h=height;pixels=new Uint8Array(w*h*4);
   }finally{gl.bindTexture(gl.TEXTURE_2D,oldTexture);gl.bindRenderbuffer(gl.RENDERBUFFER,oldDepth);}
  }
  function capture(canvas,width,height,draw){
   if(gl.isContextLost()||!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>640||height>640)return false;
   const context=canvas.getContext('2d');if(!context)return false;
   const previous=gl.getParameter(gl.FRAMEBUFFER_BINDING);
   try{
    allocate(width,height);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);draw();
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
    image??=context.createImageData(w,h);flipRows(pixels,image.data,w,h);context.putImageData(image,0,0);
    return true;
   }catch(error){dispose();return false;}
   finally{gl.bindFramebuffer(gl.FRAMEBUFFER,previous);}
  }
  return {capture,dispose,resources:()=>({framebuffers:Number(!!fb),textures:Number(!!color),
   renderbuffers:Number(!!depth),bytes:w*h*6,pixelBytes:(pixels?.byteLength??0)+(image?.data.byteLength??0),
   counts:[allocations.slice(),releases.slice()]})};
 }
 return {create,flipRows};
})();
if(typeof module!=='undefined')module.exports=ParkFeedTarget;
