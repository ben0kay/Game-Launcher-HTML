'use strict';
(function(B){
const vertex=`attribute vec3 aPosition,aNormal;attribute vec2 aUV;attribute vec4 aTintMaterial;attribute float aEmissive;
uniform mediump vec3 uEye;uniform vec3 uRight,uUp,uForward,uOffset;uniform mat3 uModel;uniform vec3 uModelOrigin;uniform float uAspect;uniform mediump float uWeapon;
varying mediump vec3 vPos,vNormal;varying mediump vec2 vUV;varying mediump vec4 vTintMaterial;varying mediump float vEmissive,vDepth;
void main(){vec3 pos=uModel*aPosition+uModelOrigin;vec3 q=pos+uOffset-uEye;float z=dot(q,uForward);float aspect=mix(uAspect,max(1.15,uAspect),uWeapon);float f=1.43;
gl_Position=vec4(dot(q,uRight)*f/aspect,dot(q,uUp)*f,1.00125078*z-.08005003,z);
vPos=pos;vNormal=uModel*aNormal;vUV=aUV;vTintMaterial=aTintMaterial;vEmissive=aEmissive;vDepth=z;}`;
const fragment=`precision mediump float;
uniform sampler2D uDetail,uContact;uniform mediump vec3 uEye;uniform vec4 uLampLayout;uniform float uFlickerZ;uniform vec4 uBounds;uniform vec3 uLampPower;uniform vec4 uFlash,uEnemyFlash;uniform float uWeaponAmbient;uniform mediump float uWeapon;
varying mediump vec3 vPos,vNormal;varying mediump vec2 vUV;varying mediump vec4 vTintMaterial;varying mediump float vEmissive,vDepth;
vec3 flashLight(vec4 source,vec3 pos,vec3 normal){vec3 delta=source.xyz-pos;float d2=dot(delta,delta);float edge=max(0.,1.-d2/12.25);float f=source.w*edge*edge/(1.+d2*.65);vec3 L=delta*inversesqrt(max(.015,d2));return vec3(1.,.60,.24)*f*(.16+1.2*max(0.,dot(normal,L)));}
void main(){
 vec3 n=normalize(vNormal);float mat=vTintMaterial.a;
 vec3 d=texture2D(uDetail,vUV*.75).rgb;vec3 fine=texture2D(uDetail,vUV*3.5).rgb;
 float grime=.74+.37*d.r+.17*fine.r;float gloss=.10;
 if(mat<1.5){grime*=.83+.28*d.g;if(mat>.5)gloss=.22;}
 else if(mat<3.5){grime*=.83+.28*d.g;gloss=mat<2.5?.55:.18;grime*=.89+.19*fine.b;}
 else if(mat<4.5){grime*=.82+.32*d.b;gloss=.09;}
 else if(mat>6.5){grime*=.85+.22*fine.r;gloss=.13;}
 vec3 tint=vTintMaterial.rgb*grime;
 vec3 light=vec3(.105,.115,.122);float spec=0.;float emission=1.;
 if(uWeapon<.5){
  vec3 V=normalize(uEye-vPos);
  float center=clamp(floor((vPos.z-uLampLayout.x)/uLampLayout.y+.5),0.,uLampLayout.z-1.);
  for(int i=-1;i<=1;i++){float idx=center+float(i);if(idx<0.||idx>=uLampLayout.z)continue;float lz=uLampLayout.x+idx*uLampLayout.y;float power=abs(lz-uFlickerZ)<.1?uLampPower.y:.62;vec3 delta=vec3(0.,uLampLayout.w,lz)-vPos;float dist2=dot(delta,delta);vec3 L=delta*inversesqrt(max(.01,dist2));float falloff=power/(1.+dist2*.19);float ndl=max(0.,dot(n,L));light+=vec3(1.,.83,.60)*falloff*(.12+ndl*1.30);vec3 H=L+V;H*=inversesqrt(max(.001,dot(H,H)));float nh=max(0.,dot(n,H));float h2=nh*nh;float h4=h2*h2;spec+=falloff*h4*h4*h4*ndl;}
  if(vEmissive>.5&&vPos.y>3.35){emission=abs(vPos.z-uFlickerZ)<.35?uLampPower.y:.62;}
  float ao=texture2D(uContact,(vPos.xz-uBounds.xy)/uBounds.zw).r;light*=mix(ao,1.,smoothstep(.05,1.25,vPos.y));
  if(uFlash.w>0.)light+=flashLight(uFlash,vPos,n);
  if(uEnemyFlash.w>0.)light+=flashLight(uEnemyFlash,vPos,n);
 }else{vec3 L=normalize(vec3(-.45,.9,.6));float ndl=max(0.,dot(n,L));light=vec3(.77,.81,.83)*uWeaponAmbient+vec3(1.,.86,.69)*ndl*uWeaponAmbient*.85;
 if(uFlash.w>0.)light+=vec3(1.,.61,.25)*uFlash.w*.55;vec3 H=normalize(L+normalize(-vPos));float h=max(0.,dot(n,H));float h2=h*h;float h4=h2*h2;spec=h4*h4*h4*uWeaponAmbient;}
 vec3 color=tint*light+vec3(.81,.86,.82)*spec*gloss*.31;
 color=mix(color,vTintMaterial.rgb*(.15+1.12*emission),clamp(vEmissive,0.,1.));color=mix(color,vec3(.026,.029,.031),clamp(vDepth*.008,0.,.20)*(1.-uWeapon));
 gl_FragColor=vec4(clamp(color,0.,1.),1.);
}`;
B.shaders={vertex,fragment};
})(Blacksite);
