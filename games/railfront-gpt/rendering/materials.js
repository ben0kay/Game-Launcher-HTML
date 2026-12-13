'use strict';
(function(R){
 // Tileable material textures generated once, not per chunk or frame.
 const size=256,wrap=(v,n)=>((v%n)+n)%n;
 function rnd(x,y,seed){let a=Math.imul(x+193,374761393)^Math.imul(y+591,668265263)^Math.imul(seed+71,1274126177);a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967295;}
 function value(x,y,n,s){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,fx=u*u*(3-2*u),fy=v*v*(3-2*v);const h=(i,j)=>rnd(wrap(i,n),wrap(j,n),s);return (h(a,b)*(1-fx)+h(a+1,b)*fx)*(1-fy)+(h(a,b+1)*(1-fx)+h(a+1,b+1)*fx)*fy;}
 function pixels(type){
  const data=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=x/size,v=y/size,index=(y*size+x)*4;let rgb;
   if(type==='grass'){
    const coarse=value(u*8,v*8,8,1),fine=value(u*48,v*48,48,3),grain=rnd(x,y,4),streak=value(u*96,v*96,96,5),g=.68+.19*coarse+.16*fine+.10*grain+.07*streak;
    rgb=[g*(.88+.12*coarse),g,g*(.76+.14*fine)];
   }else{
    const n=44,px=u*n,py=v*n,gx=Math.floor(px),gy=Math.floor(py);let d1=10,d2=10,id=0;
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
     const ix=gx+i,iy=gy+j,a=wrap(ix,n),b=wrap(iy,n),dx=ix+.18+.64*rnd(a,b,11)-px,dy=iy+.18+.64*rnd(a,b,12)-py,d=dx*dx+dy*dy;
     if(d<d1){d2=d1;d1=d;id=rnd(a,b,13);}else if(d<d2)d2=d;
    }
    const edge=R.clamp((Math.sqrt(d2)-Math.sqrt(d1))*8,0,1),light=.46+.49*id+.07*rnd(x,y,14),g=(.44+.56*edge)*light;
    rgb=[g*(1.03+.05*id),g,g*(.92+.07*id)];
   }
   for(let k=0;k<3;k++)data[index+k]=Math.round(R.clamp(rgb[k],0,1)*255);data[index+3]=255;
  }
  return data;
 }
 function create(gl,type){
  const tex=gl.createTexture();if(!tex)throw Error('Material texture allocation failed');
  try{gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels(type));
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
   const ext=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
   if(gl.getError()!==gl.NO_ERROR)throw Error('Material texture upload failed');return tex;
  }catch(e){gl.deleteTexture(tex);throw e;}
 }
 R.materials={create,pixels,size};
})(globalThis.Rail);
