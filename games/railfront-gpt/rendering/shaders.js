'use strict';
(function(R){
 const C=R.config;
 const v='attribute vec3 aPosition,aNormal,aColor;attribute float aKind;uniform vec3 uEye,uRight,uUp,uForward,uOffset;uniform float uAspect;varying highp vec3 vWorld,vNormal,vColor;varying highp float vDepth,vKind;void main(){vec3 p=aPosition+uOffset,d=p-uEye;float z=dot(d,uForward);gl_Position=vec4(dot(d,uRight)*'+C.focal+'/uAspect,dot(d,uUp)*'+C.focal+','+((C.far+C.near)/(C.far-C.near))+'*z-'+(2*C.far*C.near/(C.far-C.near))+',z);vWorld=p;vNormal=aNormal;vColor=aColor;vDepth=z;vKind=aKind;}';
 const f='precision highp float;varying highp vec3 vWorld,vNormal,vColor;varying highp float vDepth,vKind;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec3 c=vColor;float sun=max(0.,dot(normalize(vNormal),normalize(vec3(-.5,.8,.35))));if(vDepth<100.&&((vKind>.5&&vKind<1.5)||vKind>2.5)){float gravel=1.-step(2.,vKind);float grain=hash(floor(vWorld.xz*mix(8.,25.,gravel)));float amount=mix(.15,.38,gravel)*(1.-smoothstep(18.,100.,vDepth));c*=1.+(grain-.5)*amount;}c*=.68+.50*sun;float fog=smoothstep(150.,850.,vDepth);gl_FragColor=vec4(mix(c,vec3(.66,.77,.82),fog),1.);}';
 const sv='attribute vec2 aPosition;varying mediump vec2 vScreen;void main(){vScreen=aPosition;gl_Position=vec4(aPosition,1.,1.);}';
 const sf='precision mediump float;varying mediump vec2 vScreen;uniform vec3 uRight,uUp,uForward;uniform float uAspect;void main(){vec3 ray=normalize(uForward+uRight*vScreen.x*uAspect/'+C.focal+'+uUp*vScreen.y/'+C.focal+');float h=pow(max(0.,ray.y),.55);vec3 sky=mix(vec3(.66,.77,.82),vec3(.28,.53,.78),h);float sun=max(0.,dot(ray,normalize(vec3(-.5,.8,.35))));sky+=vec3(.23,.18,.10)*pow(sun,35.);gl_FragColor=vec4(sky,1.);}';
 function sources(gl){const high=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision>0;return {scene:high?[v,f]:[v.replaceAll('highp','mediump'),f.replaceAll('highp','mediump')],sky:[sv,sf]};}
 R.shaders={sources};
})(globalThis.Rail);
