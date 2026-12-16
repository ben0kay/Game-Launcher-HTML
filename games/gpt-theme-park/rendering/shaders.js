'use strict';
// Shader strings and compilation share the existing material table and uniform contract.
const ParkShaders=(()=>{
 function create(gl,materials){
 const vertex=`attribute vec3 aPos; attribute vec3 aColor; attribute float aDelay; uniform float uBuildProgress; uniform float uBuildMotion; uniform float uWallClear; uniform float uSelected; uniform vec2 uInteractionOutline; uniform mediump vec3 uShadow; varying mediump float vCasterHeight; uniform vec3 uAmbient; uniform float uTrain; uniform vec3 uTrainPosition,uTrainSide,uTrainUp,uTrainForward; varying vec3 vColor; varying mediump float vWaterDistance; varying mediump vec3 vLightTint;
#ifdef PARK_SUNLIGHT
attribute vec4 aNormalShade;
uniform float uSunEnabled,uSoftDiffuse,uSkyFill,uReflections,uFixtureGlow;
uniform mediump float uGroundDetail;
varying mediump vec3 vGround;
vec2 materialResponse(float id){
 ${Object.values(materials).map(({id,roughness,reflection})=>`if(id<${id+.5})return vec2(${roughness.toFixed(3)},${reflection.toFixed(3)});`).join('\n ')}
 return vec2(1.0,0.0);
}
vec3 decodeNormal(vec2 encoded){
 vec2 o=encoded*2.0-1.0;
 vec3 n=vec3(o.x,1.0-abs(o.x)-abs(o.y),o.y);
 n.xz+=(step(0.0,n.xz)*-2.0+1.0)*max(0.0,-n.y);
 return normalize(n);
}
uniform vec4 uSunLight;
#endif
 uniform mediump float uContact,uGroundLight; uniform vec3 uRight,uUp,uForward,uCenter; uniform vec2 uScale,uOffset; uniform vec4 uClip; uniform float uAngle; uniform vec2 uRidePivot; uniform float uRideAngle; void main(){vWaterDistance=aDelay;vec3 p=aPos;
#ifdef PARK_SUNLIGHT
vec3 normal=decodeNormal(aNormalShade.xy);
vGround=vec3(0.0);
#endif
 if(uTrain>0.5){p=uTrainPosition+uTrainSide*p.x+uTrainUp*p.y+uTrainForward*p.z;
#ifdef PARK_SUNLIGHT
normal=uTrainSide*normal.x+uTrainUp*normal.y+uTrainForward*normal.z;
#endif
} vec2 r=p.xy-vec2(20.4,5.8); float c=cos(uAngle),s=sin(uAngle); if(uAngle!=0.0){p.xy=vec2(c*r.x-s*r.y,s*r.x+c*r.y)+vec2(20.4,5.8);
#ifdef PARK_SUNLIGHT
normal.xy=vec2(c*normal.x-s*normal.y,s*normal.x+c*normal.y);
#endif
} if(uRideAngle!=0.0){vec2 v=p.xz-uRidePivot;float C=cos(uRideAngle),S=sin(uRideAngle);p.xz=vec2(v.x*C-v.y*S,v.x*S+v.y*C)+uRidePivot;
#ifdef PARK_SUNLIGHT
normal.xz=vec2(C*normal.x-S*normal.z,S*normal.x+C*normal.z);
#endif
} float flash=0.0; bool waiting=uBuildProgress>=0.0 && uBuildProgress<aDelay; if(uBuildProgress>=0.0){float t=clamp((uBuildProgress-aDelay)/0.72,0.0,1.0); float settle=clamp((t-0.68)/0.32,0.0,1.0); p.y+=uBuildMotion*(3.8*(1.0-min(t/0.68,1.0))*(1.0-min(t/0.68,1.0))+0.34*sin(settle*3.14159)*(1.0-settle)); flash=uBuildMotion*max(0.38*(1.0-t),0.65*max(0.0,1.0-abs(t-0.68)*7.0));} if(uWallClear>=0.0){float drop=clamp((uWallClear-aDelay)/0.72,0.0,1.0);p.y-=2.85*drop*drop*(3.0-2.0*drop);waiting=waiting||drop>=1.0;} vCasterHeight=p.y; if(uShadow.z>0.0){p.xz+=uShadow.xy*max(0.0,p.y-0.16);p.y=0.16;} vec3 d=p-uCenter; float depth=-dot(d,uForward); gl_Position=vec4(dot(d,uRight)*uScale.x+uOffset.x,dot(d,uUp)*uScale.y+uOffset.y,depth*uClip.x+uClip.y,depth*uClip.z+uClip.w); if(waiting){gl_Position=vec4(2.0,2.0,2.0,1.0);} if(uSelected<0.0){gl_Position.xy+=uInteractionOutline*gl_Position.w;vColor=vec3(1.0);return;} if(uGroundLight>0.0){vColor=aColor;vLightTint=vec3(1.0,0.72,0.36);if(aDelay>0.0){float tintCode=aDelay-1.0;vLightTint=vec3(floor(tintCode/65536.0),mod(floor(tintCode/256.0),256.0),mod(tintCode,256.0))/255.0;}return;} if(uContact>0.0){vColor=aColor;return;} vec3 surface=aColor*uAmbient;
#ifdef PARK_SUNLIGHT
float materialId=floor(aNormalShade.w*255.0+0.5);
vec3 assetColor=aColor;
if(uGroundDetail>0.0 && materialId>=9.0 && normal.y>0.65 && uShadow.z<=0.0){
 vGround=vec3(p.xz,materialId);
 // Only owned meadow uses the historical vibrant green override. Unowned
 // meadow (13) keeps its authored albedo while sharing the ground texture.
 if(materialId==9.0)assetColor=vec3(0.52,0.73,0.34)*aNormalShade.z;
 surface=assetColor*uAmbient;
}
if(uSunEnabled>0.5 && uShadow.z<=0.0){
 vec3 n=normal*inversesqrt(max(dot(normal,normal),0.0001));
 float ndl=dot(n,uSunLight.xyz);
 float diffuse=mix(max(0.0,ndl),max(0.0,(ndl+0.35)/1.35),uSoftDiffuse);
 float sky=0.5+0.5*n.y;
 vec3 fill=mix(vec3(0.62,0.64,0.67),vec3(0.76,0.80,0.86),sky)*uSkyFill;
 vec3 direct=vec3(1.0,0.91,0.75)*diffuse*uSunLight.w*0.42;
 surface=clamp((assetColor/max(0.60,aNormalShade.z))*(fill+direct)*uAmbient,0.0,1.0);
}
 if(uReflections>0.0 && materialId>0.0 && uShadow.z<=0.0){
  vec2 material=materialResponse(materialId);
  vec3 n=normalize(normal),view=uClip.z>0.0?normalize(-d):normalize(uForward);
  vec3 reflected=reflect(-view,n);
  float sky=mix(0.23,0.78,smoothstep(-0.32,0.85,reflected.y));
  float edge=1.0-clamp(dot(n,view),0.0,1.0);
  float glint=pow(max(0.0,dot(reflected,uSunLight.xyz)),mix(32.0,3.0,material.x))*uSunLight.w;
  vec3 tint=mix(vec3(0.59,0.73,0.89)*sky,vec3(1.0,0.84,0.61),min(0.36,glint));
  float amount=uReflections*material.y*(0.17+0.13*edge*edge);
  surface=mix(surface,tint*uAmbient,amount);
 }
 ${materials.emissive?`// Emissive fixtures use their authored tint and existing packed material ID.
 if(uFixtureGlow>0.0 && materialId==${materials.emissive.id.toFixed(1)} && uShadow.z<=0.0){
  vec3 lit=clamp(aColor/max(0.60,aNormalShade.z)*1.2,0.0,1.0);
  surface=mix(surface,lit,uFixtureGlow);
 }`:''}
#endif
vColor=mix(mix(surface,vec3(1.0,0.97,0.78),flash),vec3(0.43,0.86,1.0),uSelected);}`;
 const fragment=`precision mediump float; varying vec3 vColor; varying mediump float vWaterDistance; varying mediump vec3 vLightTint; uniform float uWaterFlow; uniform float uWaterTime; uniform float uSmokeOpacity; uniform mediump vec3 uShadow; varying mediump float vCasterHeight; uniform mediump float uContact,uGroundLight;
#ifdef PARK_SUNLIGHT
varying mediump vec3 vGround;
uniform mediump float uGroundDetail;
uniform float uGroundPixels;
uniform sampler2D uGroundNoise;
vec3 groundTint(vec3 color){
 if(uGroundDetail<=0.0 || vGround.z<8.5)return color;
 vec2 position=vGround.xy;
 float meadow=max(1.0-step(9.5,vGround.z),step(12.5,vGround.z)*(1.0-step(13.5,vGround.z)));
 float coarse=texture2D(uGroundNoise,position*mix(0.082,0.007,meadow)).r-0.5;
 vec3 tint=mix(vec3(0.14,0.12,0.10),vec3(0.33,0.27,0.14),meadow)*coarse;
 if(uGroundDetail>1.5){
  float near=smoothstep(4.5,17.0,uGroundPixels);
  if(near>0.0){
   float grain=texture2D(uGroundNoise,position*0.047+vec2(0.19,0.34)).a-0.5;
   float mottling=texture2D(uGroundNoise,position*0.21+vec2(0.37,0.57)).r-0.5;
   float gain=(vGround.z>11.5&&vGround.z<12.5)?0.06:0.10;
   tint+=vec3((grain*gain+mottling*0.08)*near);
  }
 }
 return color*(1.0+tint);
}
#endif
void main(){
if(uGroundLight>0.0){
 float fade=1.0-smoothstep(0.05,1.0,length(vColor.xy));
 gl_FragColor=vec4(vLightTint,fade*vColor.z*uGroundLight);
 return;
}
if(uContact>0.0){vec2 p=vColor.xy;float d=vColor.z>0.0?max(abs(p.x),abs(p.y)):length(p);float fade=(1.0-smoothstep(vColor.z>0.0?0.74:0.30,1.0,d))*abs(vColor.z)*uContact;if(fade<0.008)discard;gl_FragColor=vec4(0.16,0.21,0.19,fade);return;}if(uShadow.z>0.0){if(vCasterHeight<0.24)discard;gl_FragColor=vec4(0.09,0.14,0.20,uShadow.z);return;}vec3 col=vColor;
#ifdef PARK_SUNLIGHT
col=groundTint(col);
#endif
if(uWaterFlow>0.5){float p=fract((vWaterDistance-uWaterTime)/2.6);float crest=smoothstep(0.49,0.70,p)*(1.0-smoothstep(0.70,0.88,p));col=mix(col,col*vec3(1.30,1.12,1.07),crest*0.55);}gl_FragColor=vec4(col,uSmokeOpacity>0.0?uSmokeOpacity:1.0);}`;
 function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 function makeProgram(enhanced){
  const result=gl.createProgram(),stages=[];
  try{
   stages.push(shader(gl.VERTEX_SHADER,(enhanced?'#define PARK_SUNLIGHT\n':'')+vertex));
   stages.push(shader(gl.FRAGMENT_SHADER,(enhanced?'#define PARK_SUNLIGHT\n':'')+fragment));
   for(const stage of stages)gl.attachShader(result,stage);
   gl.linkProgram(result);
   if(!gl.getProgramParameter(result,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(result));
   return result;
  }catch(error){gl.deleteProgram(result);throw error}
  finally{for(const stage of stages)gl.deleteShader(stage)}
 }
 return {makeProgram,vertex,fragment};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkShaders;
