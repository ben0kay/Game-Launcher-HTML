'use strict';
(function(B){
const vertex=`attribute vec3 aPosition,aNormal;attribute vec2 aUV;attribute vec4 aTintMaterial;attribute float aEmissive;
uniform mediump vec3 uEye;uniform vec3 uRight,uUp,uForward,uOffset;uniform mat3 uModel;uniform vec3 uModelOrigin;uniform float uAspect;uniform mediump float uWeapon;
varying mediump vec3 vPos,vNormal;varying mediump vec2 vUV;varying mediump vec4 vTintMaterial;varying mediump float vEmissive,vDepth;
void main(){vec3 pos=uModel*aPosition+uModelOrigin;vec3 q=pos+uOffset-uEye;float z=dot(q,uForward);float aspect=mix(uAspect,max(1.15,uAspect),uWeapon);float f=1.43;
gl_Position=vec4(dot(q,uRight)*f/aspect,dot(q,uUp)*f,1.00125078*z-.08005003,z);
vPos=pos;vNormal=uModel*aNormal;vUV=aUV;vTintMaterial=aTintMaterial;vEmissive=aEmissive;vDepth=z;}`;
const M=B.materialContent,scaleCases=M.list.filter(m=>m.scale!==1).map(m=>`if(mat==${m.id}.0)return ${m.scale}.0;`).join('');
const fragment=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uDetail,uContact,uAlbedo,uSurface;uniform float uNormalDetail;uniform mediump vec3 uEye;uniform vec4 uLampLayout;uniform float uFlickerZ;uniform vec4 uBounds;uniform vec3 uLampPower;uniform vec4 uFlash,uEnemyFlash;uniform float uWeaponAmbient;uniform mediump float uWeapon;
varying mediump vec3 vPos,vNormal;varying mediump vec2 vUV;varying mediump vec4 vTintMaterial;varying mediump float vEmissive,vDepth;
vec3 flashLight(vec4 source,vec3 pos,vec3 normal){vec3 delta=source.xyz-pos;float d2=dot(delta,delta);float edge=max(0.,1.-d2/12.25);float f=source.w*edge*edge/(1.+d2*.65);vec3 L=delta*inversesqrt(max(.015,d2));return vec3(1.,.60,.24)*f*(.16+1.2*max(0.,dot(normal,L)));}
float materialScale(float mat){${scaleCases}return 1.;}
void main(){
 vec3 n=normalize(vNormal);float mat=floor(vTintMaterial.a+.5);
 float scale=materialScale(mat);
 vec2 uv=vUV*scale;
 vec2 tile=vec2(mod(mat,${M.columns}.),floor(mat/${M.columns}.));
 vec2 atlas=(tile*${M.tile}.+${M.gutter}.+fract(uv)*${M.tile-2*M.gutter}.)/${M.tile*M.columns}.;
#ifdef USE_ATLAS_GRAD
 vec2 dx=dFdx(uv)*(${M.tile-2*M.gutter}./${M.tile*M.columns}.),dy=dFdy(uv)*(${M.tile-2*M.gutter}./${M.tile*M.columns}.);
 float footprint=max(length(dx),length(dy)),bound=min(1.,(${M.gutter}./${M.tile*M.columns}.)/max(footprint,.00001));dx*=bound;dy*=bound;
 vec4 base=texture2DGradEXT(uAlbedo,atlas,dx,dy),surf=texture2DGradEXT(uSurface,atlas,dx,dy);
#else
 vec4 base=texture2D(uAlbedo,atlas),surf=texture2D(uSurface,atlas);
#endif
 vec3 macro=texture2D(uDetail,vUV*.21).rgb;
 float rough=max(.20,base.a),metal=surf.b;
 vec3 tint=vTintMaterial.rgb*base.rgb*(.79+.37*macro.r);
 if(uWeapon<.5){
  if(mat<.5){float streak=texture2D(uDetail,vec2(vUV.x*1.4,vUV.y*.12)).b;tint*=mix(.72,1.08,streak);tint*=mix(.68,1.,smoothstep(.05,1.0,vPos.y));}
  else if(mat<1.5){float traffic=1.-smoothstep(1.2,4.6,abs(vPos.x));tint*=.77+.28*traffic+.12*macro.g;rough=mix(rough,rough*.68,traffic*macro.r);}
 }
#ifdef USE_DERIVATIVES
 vec3 px=dFdx(vPos),py=dFdy(vPos);vec2 tx=dFdx(uv),ty=dFdy(uv);
 vec3 t=cross(py,n)*tx.x+cross(n,px)*ty.x,b=cross(py,n)*tx.y+cross(n,px)*ty.y;
 float len2=max(dot(t,t),dot(b,b));
 if(uNormalDetail>.5&&len2>1e-10){float k=inversesqrt(len2);vec2 xy=(surf.rg*2.-1.)*.82;n=normalize(n+t*k*xy.x+b*k*xy.y);}
#endif
 float exponent=mix(64.,5.,rough*rough);
 vec3 f0=mix(vec3(.045),clamp(tint*1.5,0.,1.),metal);
 vec3 light=vec3(.15,.16,.17)*surf.a;vec3 spec=vec3(0.);float emission=1.;
 if(uWeapon<.5){
  vec3 V=normalize(uEye-vPos);
  float center=clamp(floor((vPos.z-uLampLayout.x)/uLampLayout.y+.5),0.,uLampLayout.z-1.);
  for(int i=-1;i<=1;i++){float idx=center+float(i);if(idx<0.||idx>=uLampLayout.z)continue;float lz=uLampLayout.x+idx*uLampLayout.y;float power=abs(lz-uFlickerZ)<.1?uLampPower.y:.62;vec3 delta=vec3(0.,uLampLayout.w,lz)-vPos;float dist2=dot(delta,delta);vec3 L=delta*inversesqrt(max(.01,dist2));float falloff=power/(1.+dist2*.19);float ndl=max(0.,dot(n,L));light+=vec3(1.,.83,.60)*falloff*(.12+ndl*1.30);vec3 H=L+V;H*=inversesqrt(max(.001,dot(H,H)));float nh=max(0.,dot(n,H));float vh=max(0.,dot(V,H));float fres=pow(1.-vh,5.);spec+=vec3(1.,.85,.66)*falloff*pow(nh,exponent)*ndl*mix(f0,vec3(1.),fres)*(.85+2.4*(1.-rough));}
  if(vEmissive>.5&&vPos.y>3.35){emission=abs(vPos.z-uFlickerZ)<.35?uLampPower.y:.62;}
  float ao=texture2D(uContact,(vPos.xz-uBounds.xy)/uBounds.zw).r;light*=mix(ao,1.,smoothstep(.05,1.25,vPos.y));
  if(uFlash.w>0.)light+=flashLight(uFlash,vPos,n);
  if(uEnemyFlash.w>0.)light+=flashLight(uEnemyFlash,vPos,n);
 }else{vec3 L=normalize(vec3(-.45,.9,.6));float ndl=max(0.,dot(n,L));light=vec3(.85,.91,1.)*uWeaponAmbient*surf.a+vec3(1.,.86,.69)*ndl*uWeaponAmbient*1.15;
 if(uFlash.w>0.)light+=vec3(1.,.61,.25)*uFlash.w*.55;vec3 H=normalize(L+normalize(-vPos));float h=max(0.,dot(n,H));spec=pow(h,exponent)*f0*uWeaponAmbient*(1.4+2.8*(1.-rough));}
 vec3 color=tint*light*(1.-metal*.48)+spec;
 // Broad reflected fixture/room contribution keeps worn metal readable without reflection passes.
 color+=f0*metal*(.055+.08*macro.g)*(uWeapon>.5?1.6:1.);
 color=mix(color,vTintMaterial.rgb*(.24+1.22*emission),clamp(vEmissive,0.,1.));color=mix(color,vec3(.026,.029,.031),clamp(vDepth*.006,0.,.18)*(1.-uWeapon));
 gl_FragColor=vec4(clamp(color,0.,1.),1.);
}`;
B.shaders={vertex,fragment};
})(Blacksite);
