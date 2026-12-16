'use strict';
const ParkLighting=(()=>{
 // The clock drives ambient tint and emissive fixture brightness.
 // Keyframes are cyclic, and smoothstep interpolation avoids abrupt lighting changes.
 const lightKeys=[
  [0,.56,.65,.84,1],[300,.56,.65,.84,1],[360,.73,.76,.88,.60],
  [420,.96,.90,.88,.10],[480,1,1,1,0],[1020,1,1,1,0],
  [1110,1,.91,.77,.06],[1170,.83,.77,.82,.48],[1260,.56,.65,.84,1],[1440,.56,.65,.84,1]
 ];
 function daylight(minutes=720){
  const t=Number.isFinite(minutes)?((minutes%1440)+1440)%1440:720;let i=1;
  while(i<lightKeys.length-1&&t>lightKeys[i][0])i++;
  const a=lightKeys[i-1],b=lightKeys[i],f=(t-a[0])/(b[0]-a[0]),u=f*f*(3-2*f),mix=k=>a[k]+(b[k]-a[k])*u;
  return {ambient:[mix(1),mix(2),mix(3)],night:mix(4),phase:t<330||t>=1260?'Night':t<480?'Dawn':t<1080?'Day':t<1170?'Sunset':'Dusk'};
 }
 // An east-to-west sun arc. Clamp the low-angle projection to park scale.
 function sunShadow(minutes=720,bearing=0){
  const t=Number.isFinite(minutes)?((minutes%1440)+1440)%1440:720;
  if(t<=360||t>=1140)return {x:0,z:0,alpha:0};
  const arc=(t-360)/780*Math.PI,altitude=Math.sin(arc);
  const reach=Math.min(2.25,1/(.27+altitude)-.40),north=-.55*altitude;
  const east=Math.cos(arc),length=Math.hypot(east,north);
  const twilight=Math.min(1,(t-360)/70,(1140-t)/70);
  const angle=bearing*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
  return {x:(east*c-north*s)/length*reach,z:(east*s+north*c)/length*reach,alpha:.28*twilight*twilight*(3-2*twilight)};
 }
 function sunlight(minutes,bearing=0){
  const shadow=sunShadow(minutes,bearing),length=Math.hypot(shadow.x,1,shadow.z);
  return {shadow,direction:[-shadow.x/length,1/length,-shadow.z/length],day:shadow.alpha/.28};
 }
 function groundNoise(size=128){
  const data=new Uint8Array(size*size*2);
  const hash=(x,y,seed)=>{
   let n=Math.imul(x+seed,374761393)^Math.imul(y+seed,668265263);
   n=Math.imul(n^(n>>>13),1274126177);
   return ((n^(n>>>16))>>>24)/255;
  };
  function octave(x,y,cells,seed){
   const a=x*cells/size,b=y*cells/size,i=Math.floor(a),j=Math.floor(b);
   const u=a-i,v=b-j,s=u*u*(3-2*u),t=v*v*(3-2*v),k=(i+1)%cells,l=(j+1)%cells;
   const top=hash(i,j,seed),bottom=hash(i,l,seed);
   return (top+(hash(k,j,seed)-top)*s)*(1-t)+(bottom+(hash(k,l,seed)-bottom)*s)*t;
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const i=(y*size+x)*2;
   data[i]=Math.round(255*(.63*octave(x,y,5,21)+.25*octave(x,y,11,41)+.12*octave(x,y,23,67)));
   data[i+1]=Math.round(255*hash(x,y,91));
  }
  return data;
 }
 // Each renderer owns one lazily uploaded ground texture.
 function create(gl,loc,graphicsSupport){
 let groundTexture=null,allocations=0,releases=0;
 function prepareGroundTexture(){
  if(groundTexture)return true;
  const size=128,texture=gl.createTexture();
  if(!texture){graphicsSupport.ground=false;return false}
  allocations++;gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE_ALPHA,size,size,0,gl.LUMINANCE_ALPHA,gl.UNSIGNED_BYTE,groundNoise(size));
  gl.generateMipmap(gl.TEXTURE_2D);
  if(gl.getError()!==gl.NO_ERROR){gl.deleteTexture(texture);releases++;graphicsSupport.ground=false;return false}
  groundTexture=texture;
  gl.uniform1i(loc.uGroundNoise,0);
  return true;
 }
 const state={lighting:null,sun:null,directional:false,reflection:0,ground:0};
 function apply(menu,minutes,graphics,lightingSupported,height,span,film=null){
 const look=menu?film:null;
 const lighting=look?{ambient:look.ambient,night:0,phase:'Sunset'}:daylight(menu?720:minutes),sun=look?{direction:look.direction,day:1,shadow:{x:0,z:0,alpha:0}}:sunlight(menu?720:minutes,graphics?.sunBearing??0);
 const directional=lightingSupported&&(!!look||graphics?.directionalSunlight===true);
 const reflection=lightingSupported&&(graphics?.reflections??0)>0?(graphics.reflections===2?.92:.48)*(graphics.reflectionStrength??.65):0;
 const ground=!menu&&graphicsSupport.ground&&graphics?.groundDetail&&prepareGroundTexture()?graphics.groundDetail:0;
 gl.uniform1f(loc.uContact,0);
 gl.uniform3f(loc.uAmbient,...lighting.ambient);
 if(lightingSupported){
  gl.uniform1f(loc.uSunEnabled,directional?1:0);
  gl.uniform1f(loc.uFixtureGlow,lighting.night);
  gl.uniform1f(loc.uReflections,reflection);
  gl.uniform1f(loc.uGroundDetail,ground);
  gl.uniform1f(loc.uGroundPixels,height/(2*span));
  gl.uniform1f(loc.uSoftDiffuse,look||graphics?.softDiffuse?1:0);
  gl.uniform1f(loc.uSkyFill,look?.fill??graphics?.ambientFill??1);
  gl.uniform4f(loc.uSunLight,...sun.direction,sun.day*(look?.intensity??graphics?.sunIntensity??.75));
 }gl.clearColor(.09,.15,.25,lighting.night*.86);
 state.lighting=lighting;state.sun=sun;state.directional=directional;state.reflection=reflection;state.ground=ground;
 return state;
 }
 return {apply,resources:()=>({textures:Number(!!groundTexture),bytes:groundTexture?43690:0,allocations,releases})};
 }
 return {daylight,sunShadow,sunlight,groundNoise,create};
})();
if(typeof module!=='undefined')module.exports=ParkLighting;
