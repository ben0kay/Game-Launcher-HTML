'use strict';
(function(R){
 const C=R.config;
 const v=`attribute vec3 aPosition,aNormal,aColor;attribute float aKind;uniform vec3 uEye,uRight,uUp,uForward,uOffset;uniform float uAspect;uniform mat3 uModel;varying highp vec3 vWorld,vNormal,vColor;varying highp float vDepth,vKind;void main(){vec3 p=uModel*aPosition+uOffset,d=p-uEye;float z=dot(d,uForward);gl_Position=vec4(dot(d,uRight)*${C.focal}/uAspect,dot(d,uUp)*${C.focal},${(C.far+C.near)/(C.far-C.near)}*z-${2*C.far*C.near/(C.far-C.near)},z);vWorld=p;vNormal=uModel*aNormal;vColor=aColor;vDepth=z;vKind=aKind;}`;
 const noise=`float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}`;
 const f=`precision highp float;
 varying highp vec3 vWorld,vNormal,vColor;varying highp float vDepth,vKind;
 uniform vec3 uEye;uniform sampler2D uGrass,uGravel;
 ${noise}
 void main(){
  vec3 n=normalize(vNormal),sunDir=normalize(vec3(-.45,.79,-.40)),view=normalize(uEye-vWorld),c=vColor;
  float d=max(vDepth,0.),ndl=max(dot(n,sunDir),0.),sky=.55+.45*max(n.y,0.),spec=0.;
  float kind=vKind;
  if(kind>2.5&&kind<3.5){
   float macro=noise2(vWorld.xz*.023),patch=noise2(vWorld.xz*.17);
   c=mix(vec3(.25,.34,.14),vec3(.43,.49,.23),macro*.76+patch*.24);
   vec3 tex=texture2D(uGrass,vWorld.xz*.52).rgb;
   c*=mix(vec3(1.),tex*1.21,1.-smoothstep(60.,310.,d));
   // A narrow dusty verge transitions naturally from grass to ballast.
   float verge=clamp(vColor.r,0.,1.)*.65;
   c=mix(c,vec3(.43,.38,.28),verge);
  }else if(kind>.5&&kind<1.5){
   vec3 tex=texture2D(uGravel,vWorld.xz*.60).rgb;
   c*=mix(vec3(.94),tex*1.52,1.-smoothstep(70.,360.,d));
  }else if(kind>1.5&&kind<2.5){
   spec=.30*pow(max(dot(n,normalize(sunDir+view)),0.),40.);
   c*=.87+.22*abs(n.y);
  }else if(kind>3.5&&kind<4.5){
   float bark=noise2(vec2((vWorld.x+vWorld.z)*20.,vWorld.y*.9));c*=.76+.34*bark;
  }else if(kind>4.5&&kind<5.5){
   if(d<180.)c*=.88+.23*noise2(vWorld.xz*10.+vWorld.y*3.);
   ndl=max(ndl,.14);sky=.78+.22*max(n.y,0.);
  }else if(kind>5.5&&kind<6.5){
   spec=.065*pow(max(dot(n,normalize(sunDir+view)),0.),18.);
   c*=.94+.08*noise2(vWorld.xz*37.+vWorld.y*19.);
  }else if(kind>8.5){
   c*=.75+.31*noise2(vec2(vWorld.x*2.,vWorld.z*45.));
  }
  vec3 light=vec3(.48,.55,.62)*sky+vec3(.72,.66,.53)*ndl;
  vec3 col=c*light+spec*vec3(1.,.94,.79);
  if(kind>6.5&&kind<7.5)col=c*1.06;
  if(kind>5.5&&kind<8.5)col=max(col,c*.57);
  float fog=1.-exp(-d*.00155);fog=mix(fog,1.,smoothstep(650.,895.,d));
  gl_FragColor=vec4(mix(col,vec3(.66,.74,.77),fog),1.);
 }`;
 const sv=`attribute vec2 aPosition;varying mediump vec2 vScreen;void main(){vScreen=aPosition;gl_Position=vec4(aPosition,1.,1.);}`;
 const sf=`precision mediump float;varying mediump vec2 vScreen;uniform vec3 uRight,uUp,uForward;uniform float uAspect;
 ${noise}
 void main(){vec3 ray=normalize(uForward+uRight*vScreen.x*uAspect/${C.focal}+uUp*vScreen.y/${C.focal});float h=max(ray.y,0.);vec3 sky=mix(vec3(.66,.74,.77),vec3(.30,.52,.73),pow(h,.48));float sun=max(0.,dot(ray,normalize(vec3(-.45,.79,-.40))));sky+=vec3(.22,.16,.09)*pow(sun,18.)+vec3(.46,.39,.26)*pow(sun,420.);if(h>.025){vec2 p=ray.xz/(h+.16)*2.6;float clouds=noise2(p)*.58+noise2(p*2.2)*.27+noise2(p*4.7)*.15;float cloud=smoothstep(.50,.72,clouds)*smoothstep(.035,.19,h)*.82;sky=mix(sky,vec3(.90,.91,.89),cloud);}gl_FragColor=vec4(sky,1.);}`;
 function sources(gl){const high=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision>0;return {scene:high?[v,f]:[v.replaceAll('highp','mediump'),f.replaceAll('highp','mediump')],sky:[sv,sf]};}
 R.shaders={sources};
})(globalThis.Rail);
