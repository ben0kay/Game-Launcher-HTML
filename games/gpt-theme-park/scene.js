'use strict';
const ParkScene=(()=>{
 const canvas=document.getElementById('world'),fallback=document.getElementById('world-fallback');
 // Clock-driven ambient lighting. Night strength is also a future emissive/light-source input.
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
 function unavailable(){return {draw(){},resize(){},fit(){},overview(){},entrance(){},pan(){},rotate(){},zoom(){},pick(){return null},project(){return null},hitStructure(){return null},daylight,sunShadow,sunlight,groundNoise,graphicsSupport:{sunlight:false,shadows:false,reflections:false,contact:false,ground:false},renderStats:()=>({triangles:0,drawCalls:0,bufferBytes:0}),available:false}}
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:true,premultipliedAlpha:false});
 if(!gl){fallback.hidden=false;return unavailable()}
 const shadowSupported=gl.getContextAttributes?.()?.stencil===true;
 let groundTexture=null;
 const graphicsSupport={sunlight:false,shadows:shadowSupported,reflections:false,contact:shadowSupported,ground:false};
 function prepareGroundTexture(){
  if(groundTexture)return true;
  const size=128,texture=gl.createTexture();
  if(!texture){graphicsSupport.ground=false;return false}
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE_ALPHA,size,size,0,gl.LUMINANCE_ALPHA,gl.UNSIGNED_BYTE,groundNoise(size));
  gl.generateMipmap(gl.TEXTURE_2D);
  if(gl.getError()!==gl.NO_ERROR){gl.deleteTexture(texture);graphicsSupport.ground=false;return false}
  groundTexture=texture;
  gl.uniform1i(loc.uGroundNoise,0);
  return true;
 }
 let lightingSupported=false,drawCalls=0,bufferBytes=0;
 const bufferSizes=new Map(),vertexStride=10,gpuStride=7,vertexBytes=gpuStride*Float32Array.BYTES_PER_ELEMENT;
 function writeNormal(bytes,offset,x,y,z,shade){
  // Octahedral normals leave a byte for material ID without increasing the GPU stride.
  const length=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;
  x/=length;z/=length;
  const u=y<0?(1-Math.abs(z))*(Math.sign(x)||1):x;
  const v=y<0?(1-Math.abs(x))*(Math.sign(z)||1):z;
  const material=Math.floor(shade/2);
  bytes[offset]=Math.round(127.5*(u+1));
  bytes[offset+1]=Math.round(127.5*(v+1));
  bytes[offset+2]=Math.round(255*(shade-2*material));
  bytes[offset+3]=material;
 }
 function bufferUpload(buffer,data,usage){
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,usage);
  const bytes=data.byteLength;
  bufferBytes+=bytes-(bufferSizes.get(buffer)??0);bufferSizes.set(buffer,bytes);
 }
 function releaseBuffer(buffer){
  bufferBytes-=bufferSizes.get(buffer)??0;bufferSizes.delete(buffer);gl.deleteBuffer(buffer);
 }
 function renderStats(){return {triangles:Math.round(triangles),drawCalls,bufferBytes}}
 let boundaryShadowMesh,boundaryShadowKey=null,contactMesh,contactGuests,contactKey=null;
 let program,staticMesh,spinMesh,landMesh,gridMesh,plotMesh,buildMesh,ghostMesh,fxMesh,visitorMesh,accessMesh,selectedMesh,selectionOutline,trainMesh,boatMesh,carMeshes,coachMesh,loc={},size={w:0,h:0}; let landKey='',plotKey='',buildKey='',ghostKey='',rideKey='',selectionKey='',rideMeshes=new Map(),constructionMeshes=new Map(),triangles=0; let carnivalKey='',carnivalMesh;
 let waterMesh,waterKey=-1;
 let barrierKey='',barrierRevision=-1,barrierCandidates=[],barrierMesh;
 const hoardingMeshes=new Map(),HOARD_HEIGHT=2.65,HOARD_CLEAR=3.2; const camera={x:40,z:42,yaw:.58,span:45};
 const vertex=`attribute vec3 aPos; attribute vec3 aColor; attribute float aDelay; uniform float uBuildProgress; uniform float uBuildMotion; uniform float uWallClear; uniform float uSelected; uniform mediump vec3 uShadow; varying mediump float vCasterHeight; uniform vec3 uAmbient; uniform float uTrain; uniform vec3 uTrainPosition,uTrainSide,uTrainUp,uTrainForward; varying vec3 vColor; varying mediump float vWaterDistance;
#ifdef PARK_SUNLIGHT
attribute vec4 aNormalShade;
uniform float uSunEnabled,uSoftDiffuse,uSkyFill,uReflections;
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
 uniform mediump float uContact; uniform vec3 uRight,uUp,uForward,uCenter; uniform vec2 uScale,uOffset; uniform float uAngle; uniform vec2 uRidePivot; uniform float uRideAngle; void main(){vWaterDistance=aDelay;vec3 p=aPos;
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
} float flash=0.0; bool waiting=uBuildProgress>=0.0 && uBuildProgress<aDelay; if(uBuildProgress>=0.0){float t=clamp((uBuildProgress-aDelay)/0.72,0.0,1.0); float settle=clamp((t-0.68)/0.32,0.0,1.0); p.y+=uBuildMotion*(3.8*(1.0-min(t/0.68,1.0))*(1.0-min(t/0.68,1.0))+0.34*sin(settle*3.14159)*(1.0-settle)); flash=uBuildMotion*max(0.38*(1.0-t),0.65*max(0.0,1.0-abs(t-0.68)*7.0));} if(uWallClear>=0.0){float drop=clamp((uWallClear-aDelay)/0.72,0.0,1.0);p.y-=2.85*drop*drop*(3.0-2.0*drop);waiting=waiting||drop>=1.0;} vCasterHeight=p.y; if(uShadow.z>0.0){p.xz+=uShadow.xy*max(0.0,p.y-0.16);p.y=0.16;} vec3 d=p-uCenter; gl_Position=vec4(dot(d,uRight)*uScale.x+uOffset.x,dot(d,uUp)*uScale.y+uOffset.y,-dot(d,uForward)*0.0009,1.0); if(waiting){gl_Position=vec4(2.0,2.0,2.0,1.0);} if(uContact>0.0){vColor=aColor;return;} vec3 surface=aColor*uAmbient;
#ifdef PARK_SUNLIGHT
float materialId=floor(aNormalShade.w*255.0+0.5);
vec3 assetColor=aColor;
if(uGroundDetail>0.0 && materialId>=9.0 && normal.y>0.65 && uShadow.z<=0.0){
 vGround=vec3(p.xz,materialId);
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
  vec3 n=normalize(normal),view=normalize(uForward);
  vec3 reflected=reflect(-view,n);
  float sky=mix(0.23,0.78,smoothstep(-0.32,0.85,reflected.y));
  float edge=1.0-clamp(dot(n,view),0.0,1.0);
  float glint=pow(max(0.0,dot(reflected,uSunLight.xyz)),mix(32.0,3.0,material.x))*uSunLight.w;
  vec3 tint=mix(vec3(0.59,0.73,0.89)*sky,vec3(1.0,0.84,0.61),min(0.36,glint));
  float amount=uReflections*material.y*(0.17+0.13*edge*edge);
  surface=mix(surface,tint*uAmbient,amount);
 }
#endif
vColor=mix(mix(surface,vec3(1.0,0.97,0.78),flash),vec3(0.43,0.86,1.0),uSelected);}`;
 const fragment=`precision mediump float; varying vec3 vColor; varying mediump float vWaterDistance; uniform float uWaterFlow; uniform float uWaterTime; uniform mediump vec3 uShadow; varying mediump float vCasterHeight; uniform mediump float uContact;
#ifdef PARK_SUNLIGHT
varying mediump vec3 vGround;
uniform mediump float uGroundDetail;
uniform float uGroundPixels;
uniform sampler2D uGroundNoise;
vec3 groundTint(vec3 color){
 if(uGroundDetail<=0.0 || vGround.z<8.5)return color;
 vec2 position=vGround.xy;
 float meadow=1.0-step(9.5,vGround.z);
 float coarse=texture2D(uGroundNoise,position*mix(0.082,0.007,meadow)).r-0.5;
 vec3 tint=mix(vec3(0.14,0.12,0.10),vec3(0.33,0.27,0.14),meadow)*coarse;
 if(uGroundDetail>1.5){
  float near=smoothstep(4.5,17.0,uGroundPixels);
  if(near>0.0){
   float grain=texture2D(uGroundNoise,position*0.047+vec2(0.19,0.34)).a-0.5;
   float mottling=texture2D(uGroundNoise,position*0.21+vec2(0.37,0.57)).r-0.5;
   float gain=vGround.z>11.5?0.06:0.10;
   tint+=vec3((grain*gain+mottling*0.08)*near);
  }
 }
 return color*(1.0+tint);
}
#endif
void main(){if(uContact>0.0){vec2 p=vColor.xy;float d=vColor.z>0.0?max(abs(p.x),abs(p.y)):length(p);float fade=(1.0-smoothstep(vColor.z>0.0?0.74:0.30,1.0,d))*abs(vColor.z)*uContact;if(fade<0.008)discard;gl_FragColor=vec4(0.16,0.21,0.19,fade);return;}if(uShadow.z>0.0){if(vCasterHeight<0.24)discard;gl_FragColor=vec4(0.09,0.14,0.20,uShadow.z);return;}vec3 col=vColor;
#ifdef PARK_SUNLIGHT
col=groundTint(col);
#endif
if(uWaterFlow>0.5){float p=fract((vWaterDistance-uWaterTime)/2.6);float crest=smoothstep(0.49,0.70,p)*(1.0-smoothstep(0.70,0.88,p));col=mix(col,col*vec3(1.30,1.12,1.07),crest*0.55);}gl_FragColor=vec4(col,1.0);}`;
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
 let verts=[];
 const geo=ParkGeometry.create(()=>verts,vertexStride);
 const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
 const treeModels=ParkTreeModels.create(geo,ParkSceneryTools),flowerModels=ParkFlowerModels.create(geo,ParkSceneryTools),shrubModels=ParkShrubModels.create(geo,ParkSceneryTools),furnitureModels=ParkFurnitureModels.create(geo,ParkSceneryTools),decorModels=ParkDecorModels.create(geo,ParkSceneryTools);
 const {tree,roundedTree}=treeModels,{flower}=flowerModels,{bench}=furnitureModels,{lamp}=decorModels;
 const sceneryModels={...treeModels.variants,...flowerModels.variants,...shrubModels.variants,...furnitureModels.variants,...decorModels.variants};
 const {kiosk,balloonShop,restaurant,burger,lemonadeKiosk}=ParkShopModels.create(geo,ParkModel);
 const {restroom,recruitmentOffice,staffLounge,legacyStaffLounge,legacyRecruitment}=ParkFacilityModels.create(geo,ParkModel);
 function path(x,z,w,d){box(x,.015,z,w,.085,d,palette.edge);box(x,.10,z,w-.09,.025,d-.09,palette.path)}
 function makeStatic(){
 box(14,-.84,14,28,.84,28,palette.ground);
 for(let x=0;x<7;x++)for(let z=0;z<7;z++)box(2+4*x,0,2+4*z,4,.035,4,(x+z)%2?palette.grass:palette.grass2);
 path(14,14,3.1,28);path(14,12,23,3.1);path(14,21,19,2.6);
 path(8,17.4,2.1,8.5);path(20.4,17,2.4,8.5);
 // Entrance, flower beds and an open plaza.
 box(10.7,.12,26.1,1.2,2.7,1.2,palette.cream);box(17.3,.12,26.1,1.2,2.7,1.2,palette.cream);
 roof(10.7,2.82,26.1,1.65,1.6,.82,palette.red);roof(17.3,2.82,26.1,1.65,1.6,.82,palette.red);
 box(14,2.45,26.1,6.7,.65,.64,palette.teal);box(14,2.62,26.46,3.8,.27,.08,palette.gold);
 path(14,23.4,6.2,4.2);
 for(const x of [11,17]){flower(x,23);lamp(x,21.5);bench(x,19)}
 for(const [x,z,s] of [[2.5,2.8,1.1],[5.2,2.8,.9],[9.1,2.8,1],[17.6,2.5,1],[24.6,2.6,1.15],[26,7,1],[26,15,1.15],[25.7,22,1.1],[2.2,7.5,.95],[2.6,16,1],[3,25,1.1],[7,25,.85],[22,25,.9],[25,26,1]])tree(x,z,s);
 for(const x of [6,11,17,22])lamp(x,10.1);
 // Ferris wheel support and platform, fixed frame.
 cylinder(20.4,.05,7.1,4.05,4.05,.24,palette.edge,32);cylinder(20.4,.29,7.1,3.8,3.8,.1,palette.cream,32);
 for(const z of [6.55,7.65]){rod([17.2,.4,z],[20.4,5.8,z],.16,palette.dark);rod([23.6,.4,z],[20.4,5.8,z],.16,palette.dark)}
 rod([20.4,5.8,6.1],[20.4,5.8,8.1],.22,palette.gold);
 // Carousel with striped cone roof and decorative poles.
 cylinder(7.8,.05,7.1,3.25,3.25,.25,palette.edge,32);cylinder(7.8,.30,7.1,2.9,2.9,.2,palette.gold,32);
 cylinder(7.8,.5,7.1,.38,.38,2.8,palette.teal);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,X=7.8+Math.cos(a)*2,Z=7.1+Math.sin(a)*2;rod([X,.52,Z],[X,3.15,Z],.055,palette.gold);sphere(X,1.13,Z,.38,.33,.2,i%2?palette.blue:palette.red);sphere(X+.25,1.37,Z,.22,.3,.18,i%2?palette.blue:palette.red)}
 for(let i=0;i<24;i++){const a=i*Math.PI/12,b=(i+1)*Math.PI/12;tri([7.8,4.45,7.1],[7.8+2.95*Math.cos(b),3.1,7.1+2.95*Math.sin(b)],[7.8+2.95*Math.cos(a),3.1,7.1+2.95*Math.sin(a)],i%2?palette.cream:palette.red)}
 cylinder(7.8,3,7.1,2.97,2.97,.1,palette.gold,32);sphere(7.8,4.53,7.1,.19,.22,.19,palette.gold);
 kiosk(5,18.5);kiosk(23.3,18.5);flower(4.7,15.8);flower(23.5,15.8);bench(10.3,14.6);bench(17.7,14.6);
 // Small decorative fountain.
 cylinder(14,.12,16.7,1.45,1.45,.23,palette.edge,32);cylinder(14,.35,16.7,1.3,1.3,.08,palette.blue,32);cylinder(14,.43,16.7,.24,.22,.8,palette.cream);sphere(14,1.24,16.7,.32,.12,.32,palette.blue,12,6);
 for(let i=0;i<7;i++){const x=1.6+i*4.1;box(x,.03,1,.13,.6,.13,palette.wood);box(x,.39,1,3.8,.09,.09,palette.cream)}
 }
 function wheelRim(cx,cy,z,r){for(let i=0;i<36;i++){const a=i*2*Math.PI/36,b=(i+1)*2*Math.PI/36;for(const Z of [z-.24,z+.24])rod([cx+r*Math.cos(a),cy+r*Math.sin(a),Z],[cx+r*Math.cos(b),cy+r*Math.sin(b),Z],.09,palette.teal,6)}
 }
 function makeWheel(){const cx=20.4,cy=5.8,z=7.1,r=4.1;wheelRim(cx,cy,z,r);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,X=cx+r*Math.cos(a),Y=cy+r*Math.sin(a);rod([cx,cy,z],[X,Y,z],.065,palette.dark);rod([X,Y,z-.38],[X,Y,z+.38],.09,palette.gold);sphere(X,Y,z,.40,.39,.49,[palette.red,palette.gold,palette.blue,palette.cream][i%4],12,7)}sphere(cx,cy,z,.31,.31,.42,palette.gold)}
 
 function gate(){
 const x=40,z=80;
 // Road and coach lay-by share a continuous asphalt surface with a distinct curb.
 const L=ParkModel.LAND,F=ParkModel.FRONTAGE,w=L.maxX-L.minX,road='#596778',walk='#dfd5ba';
 box(40,-.13,83,w,.18,6,walk);box(40,-.14,90,w,.19,8,road);box(40,-.13,98,w,.18,8,walk);
 // Asphalt bay, full-width middle and proper triangular taper at both ends.
 box(40,.051,84,40,.025,4,road);
 tri([14,.076,86],[20,.076,82],[20,.076,86],road);tri([60,.076,82],[66,.076,86],[60,.076,86],road);
 const line=(a,b,col,width=.10)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*width/2,nz=dx/l*width/2;quad([a[0]+nx,.09,a[1]+nz],[b[0]+nx,.09,b[1]+nz],[b[0]-nx,.09,b[1]-nz],[a[0]-nx,.09,a[1]-nz],col)};
 for(let X=L.minX+2.5;X<L.maxX;X+=5)if(Math.abs(X-40)>6)box(X,.055,90,2.65,.016,.13,'#fff4cc');
 // Curb stripes terminate cleanly at the pedestrian crossing and driveway openings.
 for(const [a,b] of [[L.minX,14],[66,L.maxX]])line([a,86.16],[b,86.16],'#c5cdd2');
 line([14,86],[20,82.10],'#d9ddce');line([60,82.10],[66,86],'#d9ddce');
 for(const [a,b] of [[20,35],[45,60]])line([a,82.10],[b,82.10],'#d9ddce');
 const breaks=[L.minX,...F.driveways.flatMap(X=>[X-5.5,X+5.5]),L.maxX];
 for(let i=0;i<breaks.length;i+=2)line([breaks[i],93.84],[breaks[i+1],93.84],'#c5cdd2');
 for(const X of F.coachStops){const a=X-5.5,b=X+5.5;line([a,82.35],[b,82.35],'#eac371',.14);line([a,82.35],[a,85.65],'#eac371',.14);line([b,82.35],[b,85.65],'#eac371',.14);for(let k=0;k<4;k++)line([a+.5+k*2.65,85.65],[a+1.9+k*2.65,85.65],'#eac371',.12);box(X,.05,81.15,.12,2.05,.12,palette.dark);box(X,1.72,81.15,.65,.48,.14,palette.teal);box(X,1.85,81.24,.40,.23,.026,palette.cream)}
 // One continuous zebra crossing over both road lanes and the drop-off lane.
 box(40,.055,81,9.8,.075,2,'#f5d9a3');
 for(let i=0;i<6;i++)box(36.1+i*1.55,.095,88,.8,.014,11.8,'#f4ecdd');
 grandEntrance(F.gateX,F.gateZ);
 }
 // Each leaf is authored in hinge-local coordinates. 0 = shut, 1 = folded open.
 // Today the entrance is always open; a future gate controller can supply a pose.
 function gateLeafPose(x,z,side,open=1,width=4.05){
  const angle=Math.PI*Math.max(0,Math.min(1,open)),c=Math.cos(angle),s=Math.sin(angle);
  return {width,point:(u,y,v=0)=>[x+side*u*c+v*s,y,z-u*s+side*v*c]};
 }
 function gateLeaf(x,z,side,open=1){
  const {width,point}=gateLeafPose(x,z,side,open);
  const iron='#28565f',gold='#d4ac61';
  const bar=(u,y,U,Y,r,col,v=0)=>rod(point(u,y,v),point(U,Y,v),r,col,6);
  const top=u=>3.75+.80*Math.sin(u/width*Math.PI/2);
  bar(0,.22,width,.22,.105,iron);
  bar(0,.95,width,.95,.075,iron);
  bar(0,.22,0,top(0),.11,iron);
  bar(width,.22,width,top(width),.10,iron);
  for(let i=0;i<9;i++){
   const u=width*i/8,U=width*(i+1)/8;
   if(i<8)bar(u,top(u),U,top(U),.095,iron);
   if(i>0&&i<8){
    bar(u,.25,u,top(u)-.04,.055,iron);
    const q=point(u,top(u)+.10);
    cylinder(q[0],q[1]-.06,q[2],.095,0,.23,gold,6);
   }
  }
  // Decorative diamonds and gold accents stay attached to the moving leaf.
  for(const u of [width*.28,width*.72]){
   const w=.34,y=2.10,h=.48;
   bar(u-w,y,u,y+h,.055,gold);bar(u,y+h,u+w,y,.055,gold);
   bar(u+w,y,u,y-h,.055,gold);bar(u,y-h,u-w,y,.055,gold);
  }
  bar(.12,.52,width-.12,.52,.045,gold);
  for(const y of [.52,3.12])cylinder(x,y,z,.14,.14,.21,gold,10);
 }
 // A solid, layered elliptical arch; built with the existing static mesh primitives.
 function entranceArch(x,z,span,rise,spring){
  const point=(a,outer,Z)=>[x+(span+outer)*Math.cos(a),spring+(rise+outer)*Math.sin(a),Z];
  const stone='#efd9b2',teal='#397b83',gold='#d4ac61';
  for(let i=0;i<32;i++){
   const a=Math.PI*i/32,b=Math.PI*(i+1)/32,front=z+.66,back=z-.66;
   for(const Z of [front,back]){
    const ring=(r,R,offset,col)=>quad(point(a,r,Z+offset),point(b,r,Z+offset),point(b,R,Z+offset),point(a,R,Z+offset),col);
    const off=Z===front?.035:-.035;
    ring(-.32,.32,0,stone);ring(-.32,-.22,off,gold);ring(.13,.32,off,teal);
   }
   for(const r of [-.32,.32])quad(point(a,r,front),point(a,r,back),point(b,r,back),point(b,r,front),r>0?teal:stone);
  }
 }
 function grandEntrance(x,z){
  const stone='#ebd9b5',base='#ae9476',teal='#397b83',gold='#d4ac61',roofColor='#d85f54';
  for(const side of [-1,1]){
   const X=x+side*5.45;
   cylinder(X,.04,z,1.43,1.43,.40,base,16);
   cylinder(X,.44,z,1.23,1.23,5.45,stone,16);
   for(const y of [.65,4.52,5.55])cylinder(X,y,z,1.29,1.29,.18,gold,16);
   for(const face of [-1,1]){
    box(X,1.05,z+face*1.20,.78,3.22,.10,teal);
    box(X,1.19,z+face*1.26,.52,2.94,.04,stone);
    box(X,4.66,z+face*1.24,.86,.64,.10,teal);
    box(X,4.81,z+face*1.31,.53,.33,.06,gold);
   }
   cylinder(X,5.89,z,1.40,1.40,.28,teal,16);
   cylinder(X,6.17,z,1.32,1.32,.14,gold,16);
   cylinder(X,6.31,z,1.14,1.14,1.36,stone,16);
   cylinder(X,7.67,z,1.34,1.34,.22,teal,16);
   cylinder(X,7.89,z,1.42,.78,.70,roofColor,16);
   cylinder(X,8.59,z,.78,.12,.98,roofColor,16);
   cylinder(X,9.57,z,.19,.11,.26,gold,8);
   rod([X,9.80,z],[X,10.58,z],.045,gold,6);
   // Pennants are real geometry on the tower poles.
   tri([X,10.53,z],[X+side*.83,10.30,z],[X,10.04,z],side===-1?palette.red:palette.teal);
   tri([X,10.53,z],[X,10.04,z],[X+side*.83,10.30,z],side===-1?palette.red:palette.teal);
   gateLeaf(x+side*4.05,z+1.36,-side,1);
  }
  entranceArch(x,z,5.45,2.95,4.90);
  // Suspended marquee and central sun crest, clear of the pedestrian route.
  box(x,6.02,z,5.80,1.12,.82,teal);
  for(const face of [-1,1]){
   box(x,6.15,z+face*.44,5.48,.86,.08,gold);
   box(x,6.24,z+face*.50,5.20,.68,.06,teal);
   for(let i=0;i<7;i++){
    const X=x+(i-3)*.70,Y=6.56;
    sphere(X,Y,z+face*.57,.16,.16,.08,i%2?stone:gold,8,5);
   }
  }
  cylinder(x,7.92,z,.42,.42,.16,gold,12);
  sphere(x,8.35,z,.49,.49,.37,gold,12,8);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   rod([x+.48*Math.cos(a),8.35+.48*Math.sin(a),z],[x+.76*Math.cos(a),8.35+.76*Math.sin(a),z],.075,gold,6);
  }
  for(const side of [-1,1]){lamp(x+side*10.6,81.38);flower(x+side*10.6,80.95)}
 }
 // Permanent park perimeter: one cached land mesh; independent of construction hoarding.
 // Keep the existing boundary offsets and width so purchased land and gate access stay unchanged.
 function perimeter(segments,contactRadius=0){
  const style={thickness:.85,spacing:5,base:'#b49b7d',stone:'#e1cba3',panel:'#f0dbb4',teal:'#397b83',gold:'#d4ac61',pillar:'#ebd9b5'};
  const posts=new Set();
  const wall=(x,z,len,alongX)=>{
   const band=(y,h,depth,color,length=len,offset=0)=>!contactRadius&&box(x+(alongX?offset:0),y,z+(alongX?0:offset),alongX?length:depth,h,alongX?depth:length,color);
   band(0,.38,.97,style.base);
   band(.38,4.02,style.thickness,style.stone);
   band(.43,.16,.98,style.gold);
   band(4.10,.17,.96,style.gold);
   band(4.40,.32,1.00,style.teal);
   band(4.72,.14,1.07,style.gold);
   const sections=Math.max(1,Math.ceil(len/style.spacing)),bay=len/sections;
   for(let i=0;i<sections;i++){
    // A shallow raised sandstone panel reads on both sides without separate face meshes.
    if(bay>1.45)band(.88,2.95,.89,style.panel,bay-1.18,-len/2+(i+.5)*bay);
   }
   for(let i=0;i<=sections;i++){
    const v=-len/2+i*bay,X=x+(alongX?v:0),Z=z+(alongX?0:v);
    const key=Math.round(X*20)+':'+Math.round(Z*20);
    if(posts.has(key))continue;
    posts.add(key);
    if(contactRadius){contactPatch(X,Z,contactRadius,contactRadius,-.79);continue}
    box(X,0,Z,1.02,.45,1.02,style.base);
    box(X,.45,Z,.94,4.36,.94,style.pillar);
    box(X,.70,Z,1.00,.14,1.00,style.gold);
    box(X,4.81,Z,1.13,.21,1.13,style.teal);
    box(X,5.02,Z,1.04,.12,1.04,style.gold);
    cylinder(X,5.14,Z,.53,.18,.32,style.teal,8);
    cylinder(X,5.46,Z,.19,.10,.14,style.gold,8);
   }
  };
  const T=ParkModel.TILE;
  for(const {alongX,line,side,start,end} of segments){
   const center=(start+end)*T/2,edge=line*T+side*.63;
   wall(alongX?center:edge,alongX?edge:center,(end-start)*T+1.28,alongX);
  }
 }
 function parking(){
  const F=ParkModel.FRONTAGE,x=F.parkingX,z=F.parkingZ,w=F.parkingWidth,d=F.parkingDepth,road='#596778',asphalt='#697687';
  box(x,-.13,z,w+.9,.18,d+.9,'#c6bd9f');box(x,.05,z,w,.04,d,asphalt);
  // Broad driveway mouths merge into the road, then narrow into uninterrupted parking aisles.
  for(const X of F.driveways){
   box(X,.058,98,7.6,.05,8,road);quad([X-5.5,.075,94],[X+5.5,.075,94],[X+3.8,.075,97],[X-3.8,.075,97],road);
   box(X,.095,z,7.6,.012,d,'#626f80');
   for(const Z of F.parkingAisles){for(const sign of [-1,1])box(X+sign*2.95,.115,Z,.11,.01,3.2,'#dbe2de')}
  }
  for(const s of ParkModel.PARKING_SLOTS){
   const col=s.accessible?'#dbeaf2':'#dce2de';
   if(s.accessible)box(s.x,.099,s.z,2.9,.012,5.2,'#5187b0');
   for(const side of [-1,1])box(s.x+side*1.5,.119,s.z,.075,.012,5.2,col);
   const rear=s.z+(s.aisle>s.z?-2.6:2.6);box(s.x,.119,rear,3,.012,.08,col);
   if(s.accessible){disk(s.x,s.z+.2,.65,.65,'#e0edf5',.135);disk(s.x,s.z+.2,.48,.48,'#5187b0',.139);box(s.x-.15,.142,s.z-.70,.13,.01,1.20,'#e0edf5');box(s.x+.15,.142,s.z-.30,.7,.01,.13,'#e0edf5');disk(s.x-.15,s.z-1.0,.18,.18,'#e0edf5',.14)}
  }
  // Central pedestrian route is continuous, with crossings across the two driving aisles.
  box(x,.105,z,4.5,.025,d,'#d6ccb5');box(x,.06,98,4.5,.065,8,'#d6ccb5');
  for(const Z of F.parkingAisles){box(x,.132,Z,4.5,.015,6.2,asphalt);for(let i=0;i<4;i++)box(x-1.55+i*1.03,.154,Z,.53,.012,5.7,'#f2e9d4')}
  for(const X of [x-27,x+27])for(const Z of [z-1,z+1]){if(Z===z+1)continue;box(X,.107,Z,2.4,.12,2.1,'#9fbd75');lamp(X,Z)}
 }
 // The arrival district is static, batched terrain; no water physics or extra
 // rendering pass. Shared shore coordinates also reserve a straight dock frontage.
 function arrivalGround(){
  const L=ParkModel.LAND,A=ParkModel.ARRIVAL,shore=ParkModel.arrivalShoreX;
  const cuts=[...new Set([...A.shore.map(p=>p.z),...Array.from({length:Math.ceil((L.maxZ-A.startZ)/8)+1},(_,i)=>Math.min(L.maxZ,A.startZ+i*8))])].sort((a,b)=>a-b);
  const edge=(x,d)=>Math.max(L.minX,x-d);
  const strip=(a,b,l0,r0,l1,r1,y0,y1,col)=>{
   if(r0<=l0&&r1<=l1)return;
   const p=[l0,y0,a],q=[l1,y0,b],r=[r1,y1,b],t=[r0,y1,a];
   if(r1>l1)tri(p,q,r,col);
   if(r0>l0)tri(p,r,t,col);
  };
  const waterY=-.10;
  for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i],x0=shore(a),x1=shore(b);
   const x=(v,d)=>edge(v,d);
   const grass=surface(Math.floor((a-L.minZ)/8)%2?'#83b85b':'#89bd61','meadow');
   strip(a,b,x0,L.maxX,x1,L.maxX,.036,.036,grass);
   strip(a,b,x(x0,4),x0,x(x1,4),x1,waterY,.036,'#d2c29a');
   strip(a,b,x(x0,10),x(x0,4),x(x1,10),x(x1,4),waterY,waterY,'#80bdbd');
   strip(a,b,x(x0,22),x(x0,10),x(x1,22),x(x1,10),waterY,waterY,'#5ba7b7');
   strip(a,b,L.minX,x(x0,22),L.minX,x(x1,22),waterY,waterY,'#438fa8');
   // Outer visible land edge remains a thin earth bank, not a floating grass sheet.
   quad([L.maxX,-.85,a],[L.maxX,-.85,b],[L.maxX,.036,b],[L.maxX,.036,a],palette.ground);
  }
  const end=shore(L.maxZ);
  quad([end,-.85,L.maxZ],[L.maxX,-.85,L.maxZ],[L.maxX,.036,L.maxZ],[end,.036,L.maxZ],palette.ground);
  // Subtle short water glints, baked once with the terrain. Keep the future
  // docking edge clear and avoid adding animation work to the frame loop.
  for(let z=A.startZ+18;z<L.maxZ-4;z+=12){
   for(let x=L.minX+9+(Math.floor(z/12)%2)*6;x<shore(z+1)-26;x+=20){
    const len=3+((Math.abs(Math.floor(x*3+z))%5)*.6),y=waterY+.008;
    quad([x,y,z],[x+.45,y,z+.22],[x+len,y,z+.36],[x+len-.55,y,z+.13],'#66a8b9');
   }
  }
 }
 function land(parcels=[],segments=ParkModel.boundary({parcels})){
  const L=ParkModel.LAND,w=L.maxX-L.minX,end=ParkModel.ARRIVAL.startZ;
  box((L.minX+L.maxX)/2,-.85,(L.minZ+end)/2,w,.85,end-L.minZ,palette.ground);
  for(let z=L.minZ;z<end;z+=8){const d=Math.min(8,end-z);box((L.minX+L.maxX)/2,.001,z+d/2,w,.035,d,surface(((z-L.minZ)/8)%2?'#83b85b':'#89bd61','meadow'))}
  arrivalGround();
  for(let z=0;z<80;z+=8)box(40,.037,z+4,80,.008,8,surface((z/8)%2?palette.grass:palette.grass2,'meadow'));
  const size=ParkModel.PLOT*ParkModel.TILE;
  for(const p of parcels)box(p.x*2+size/2,.037,p.z*2+size/2,size,.008,size,surface(palette.grass2,'meadow'));
  gate();parking();perimeter(segments);
 }
 function grid(parcels=[]){
  for(let i=0;i<=40;i++){
   const p=i*2,line=i%5===0?.075:.045,c=i%5===0?'#508746':'#6aa34e';
   box(p,.047,40,line,.008,80,c);box(40,.047,p,80,.008,line,c);
  }
  const size=ParkModel.PLOT*2;
  for(const p of parcels)for(let k=0;k<=ParkModel.PLOT;k++){
   const x=p.x*2,z=p.z*2,d=k*2;
   box(x+d,.047,z+size/2,.045,.008,size,'#6aa34e');
   box(x+size/2,.047,z+d,size,.008,.045,'#6aa34e');
  }
 }
 function plotOutline(p,color,y=.075){
  const size=ParkModel.PLOT*2,x=p.x*2,z=p.z*2,mid=size/2;
  for(const edge of [.15,size-.15]){
   box(x+edge,y,z+mid,.10,.045,size-.3,color);
   box(x+mid,y,z+edge,size-.3,.045,.10,color);
  }
 }

 const wheelColors=[palette.red,palette.gold,palette.blue,palette.cream];
 const ferrisRimMeshes=new Map();let ferrisCabinMeshes=[];
 function ferrisRim(id='ferris_wheel'){
  const w=ParkModel.items[id].ride.wheel,r=w.radius;
  wheelRim(0,0,0,r);
  for(let i=0;i<w.cars;i++){
   const a=i*2*Math.PI/w.cars,X=r*Math.sin(a),Y=-r*Math.cos(a);
   for(const Z of [-.24,.24])rod([0,0,Z],[X,Y,Z],.064,palette.dark,6);
   rod([X,Y,-.48],[X,Y,.48],.09,surface(palette.gold,'polishedMetal'),6);
  }
  sphere(0,0,0,.34,.34,.52,palette.gold,12,8);
  if(id==='ferris_wheel'){
   // Decorative inner ring and short triangulated rim braces, baked into the rim mesh.
   const inner=r-.52,segments=40;
   for(let i=0;i<segments;i++){
    const a=i*2*Math.PI/segments,b=(i+1)*2*Math.PI/segments;
    for(const Z of [-.24,.24]){
     rod([inner*Math.cos(a),inner*Math.sin(a),Z],[inner*Math.cos(b),inner*Math.sin(b),Z],.055,palette.gold,5);
     if(i%2===0)rod([inner*Math.cos(a),inner*Math.sin(a),Z],[r*Math.cos(b),r*Math.sin(b),Z],.035,'#a9d3d4',5);
    }
    if(i%2===0)for(const Z of [-.34,.34])sphere(r*Math.cos(a),r*Math.sin(a),Z,.105,.105,.075,i%4===0?'#fff0ba':'#e6f4f0',6,4);
   }
   for(let i=0;i<8;i++){const a=i*Math.PI/4;for(const Z of [-.23,.23])rod([.48*Math.cos(a),.48*Math.sin(a),Z],[inner*Math.cos(a+.16),inner*Math.sin(a+.16),Z],.042,'#6c9da2',5)}
   sphere(0,0,0,.49,.49,.55,palette.teal,12,8);
   for(const Z of [-.54,.54])sphere(0,0,Z,.30,.30,.10,palette.gold,12,6);
  }
 }
 function ferrisCabin(color){
  color=surface(color,'paintedMetal');
  const trim=surface(palette.gold,'polishedMetal');
  // The hanger is the origin; the cabin hangs below it and never spins with the rim.
  for(const X of [-.70,.70])for(const Z of [-.48,.48]){
   rod([X,.10,Z],[X,-1.53,Z],.035,palette.dark,5);
   rod([0,0,0],[X,.10,Z],.045,trim,5);
  }
  box(0,-1.71,0,1.58,.15,1.30,palette.dark);
  box(0,-1.56,-.49,1.56,.95,.17,color);
  box(0,-1.46,-.20,1.32,.19,.65,color);
  for(const X of [-.72,.72])box(X,-1.56,0,.12,.70,1.12,color);
  box(0,-1.56,.55,1.55,.38,.11,color);
  rod([-.72,-.90,.55],[.72,-.90,.55],.036,trim,6);
  for(const X of [-.72,.72])rod([X,-1.18,.55],[X,-.90,.55],.036,trim,6);
  for(const X of [-.72,.72])box(X,-1.50,.04,.025,.09,.99,trim);
  box(0,-1.48,.615,1.40,.075,.035,trim);
  for(const X of [-.49,.49])sphere(X,-1.29,.62,.065,.065,.04,'#fff0ba',6,4);
  // Open cabins keep seated visitors visible; no roof intersects heads.
 }
 function ferrisBase(x,z,id){
  if(id==='ferris_wheel'){grandFerrisBase(x,z);return}
  box(x,.025,z,11.76,.13,7.76,'#c1bba9');
  box(x,.16,z+.1,9.4,.12,3.8,'#e4dac1');
  const hub=ParkModel.items[id].ride.wheel.hub;
  for(const Z of [-1.35,1.35]){
   for(const X of [-3.1,3.1]){
    box(x+X,.16,z+Z,.68,.30,.68,palette.dark);
    rod([x+X,.46,z+Z],[x,hub,z+Z],.21,'#e9d3a0',8);
   }
   rod([x,hub,z+Z],[x,hub,z],.18,palette.dark,8);
  }
  // Front loading apron, clear entrance and exit, low side landscaping.
  box(x,.28,z+1.7,7.4,.12,1.55,'#cfbd9c');
  for(const X of [-5.3,5.3]){
   box(x+X,.16,z+2.4,.75,.30,2.10,'#9b9c87');
   for(const Z of [-.68,0,.68])sphere(x+X,.66,z+2.4+Z,.28,.28,.28,'#69a35d',8,5);
  }
  for(const X of [-5.1,5.1])for(let i=0;i<5;i++){
   const Z=z-3.2+i*1.12;box(x+X,.16,Z,.13,.87,.13,palette.dark);
   if(i<4)box(x+X,.81,Z+.56,.10,.08,1.12,palette.teal);
  }
  for(const X of [-4.9,0,4.9])box(x+X,.16,z+3.55,.14,.85,.14,palette.dark);
  box(x,.88,z+3.55,1.15,.10,.12,palette.teal);
 }
 function grandFerrisBase(x,z){
  const hub=ParkModel.items.ferris_wheel.ride.wheel.hub,stone='#ddd2b6',navy='#294b5d',cream='#f3e5c2',teal='#3b9297';
  box(x,.025,z,15.76,.13,7.76,'#b8baa8');
  box(x,.16,z,13.8,.12,5.9,stone);
  box(x,.28,z+.75,11.7,.12,2.75,'#ccbda1');
  for(const Z of [-1.60,1.60]){
   for(const X of [-4.7,4.7]){
    box(x+X,.16,z+Z,.92,.30,.86,navy);
    rod([x+X,.46,z+Z],[x,hub,z+Z],.25,cream,8);
    rod([x+X*.95,.59,z+Z],[x+.46*X,hub*.57,z+Z],.085,teal,6);
    rod([x+X,.53,z+Z],[x,hub*.57,z+Z],.08,palette.gold,6);
   }
   rod([x,hub,z+Z],[x,hub,z],.24,navy,8);
   sphere(x,hub,z+Z,.33,.33,.21,palette.gold,10,6);
  }
  // Loading apron is unobstructed at the two front ports (local x ±5).
  for(const X of [-7.15,7.15]){
   box(x+X,.16,z+2.20,.82,.40,2.55,'#9e9f89');
   for(const Z of [-.82,0,.82])sphere(x+X,.65,z+2.20+Z,.31,.33,.30,'#6ba15e',8,5);
   for(let i=0;i<6;i++){
    const Z=z-3.25+i*1.24;
    box(x+X,.16,Z,.15,.88,.15,navy);
    if(i<5){box(x+X,.91,Z+.62,.11,.10,1.24,teal);box(x+X,.55,Z+.62,.08,.07,1.24,navy)}
   }
  }
  for(const X of [-6.45,-3.35,3.35,6.45]){
   box(x+X,.16,z+3.48,.23,1.05,.23,navy);
   sphere(x+X,1.31,z+3.48,.16,.16,.16,'#fff0b6',8,5);
  }
  box(x,.16,z+3.49,5.45,.30,.28,navy);
  for(const X of [-2.60,2.60])box(x+X,.46,z+3.49,.16,.62,.16,teal);
  box(x,1.08,z+3.49,5.40,.12,.18,teal);
  box(x,.65,z+3.48,2.68,.45,.18,navy);
  box(x,.73,z+3.60,2.42,.29,.05,palette.gold);
  // Three small wheel motifs on the front sign.
  for(const X of [-.70,0,.70])sphere(x+X,.88,z+3.64,.13,.13,.04,teal,8,5);
 }
 function appendWheelPart(make,pose){
  const from=verts.length;make();
  for(let j=from;j<verts.length;j+=vertexStride){
   const X=verts[j],Y=verts[j+1],Z=verts[j+2];
   verts[j]=pose.x+X*pose.side[0]+Y*pose.up[0]+Z*pose.forward[0];
   verts[j+1]=pose.y+X*pose.side[1]+Y*pose.up[1]+Z*pose.forward[1];
   verts[j+2]=pose.z+X*pose.side[2]+Y*pose.up[2]+Z*pose.forward[2];
   const nx=verts[j+6],ny=verts[j+7],nz=verts[j+8];
   for(let axis=0;axis<3;axis++)verts[j+6+axis]=nx*pose.side[axis]+ny*pose.up[axis]+nz*pose.forward[axis];
  }
 }
 function ferrisPreview(b){
  appendWheelPart(()=>ferrisRim(b.id),ParkRides.wheelPose(b));
  for(let i=0;i<ParkModel.items[b.id].ride.wheel.cars;i++)appendWheelPart(()=>ferrisCabin(wheelColors[i%4]),ParkRides.wheelPose(b,0,i));
 }
 function carouselBase(x,z){disk(x+.3,z+.25,3.85,3.7,'#78b64e');cylinder(x,.05,z,3.8,3.8,.23,palette.edge,48)}
 function carousel(x,z){
 cylinder(x,.28,z,3.55,3.55,.20,palette.gold,48);
 cylinder(x,.48,z,.48,.48,3.05,palette.teal,24);cylinder(x,.48,z,1.0,.75,.20,palette.cream,24);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,X=x+Math.cos(a)*2.5,Z=z+Math.sin(a)*2.5,col=i%2?palette.blue:palette.red;
 rod([X,.52,Z],[X,3.65,Z],.07,palette.gold,12);if(i===0){box(X,.48,Z,.94,.10,1.06,palette.teal);for(const side of [-1,1])box(X+side*.49,.58,Z,.07,.39,1.06,palette.gold);box(X,.58,Z-.50,.94,.39,.07,palette.teal);continue}sphere(X,1.2,Z,.55,.37,.36,col);sphere(X+.31,1.53,Z,.25,.34,.24,col);sphere(X+.5,1.65,Z,.20,.16,.21,palette.cream)}
 for(let i=0;i<32;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;const p=[x+3.45*Math.cos(a),3.4,z+3.45*Math.sin(a)],q=[x+3.45*Math.cos(b),3.4,z+3.45*Math.sin(b)],P=[x+1.8*Math.cos(a),4.55,z+1.8*Math.sin(a)],Q=[x+1.8*Math.cos(b),4.55,z+1.8*Math.sin(b)];const col=i%4<2?palette.red:palette.cream;quad(p,P,Q,q,col);tri([x,5.15,z],Q,P,col)}
 cylinder(x,3.27,z,3.5,3.5,.14,palette.gold,48);for(let i=0;i<24;i++){let a=i*Math.PI/12;sphere(x+3.44*Math.cos(a),3.25,z+3.44*Math.sin(a),.13,.13,.13,palette.cream,10,6)}
 sphere(x,5.2,z,.30,.35,.30,palette.gold);
 }
 // Queue surfaces and railings follow explicit chain links, not incidental neighboring tiles.
 let queueLinks=new Map();
 function prepareQueues(builds,rides){
  queueLinks=new Map();const M=ParkModel,state={builds},map=M.occupancy(state);
  for(const owner of new Set(builds.filter(b=>b.id==='queue').map(b=>b.owner))){
   const q=M.queueInfo(state,owner,map);if(!q)continue;
   const key=rides.get(owner)?.entryKey;
   const connection=key>=0?M.tilePosition(key):q.connection;
   for(let i=0;i<q.chain.length;i++){
    const b=q.chain[i],prev=q.chain[i-1]||{x:b.x-q.entry.dx,z:b.z-q.entry.dz},next=q.chain[i+1]||(i===q.chain.length-1?connection:null);
    queueLinks.set(b,{a:[prev.x-b.x,prev.z-b.z],b:next?[next.x-b.x,next.z-b.z]:null});
   }
  }
 }
 function queueTile(b,x,z){
  const link=queueLinks.get(b);if(!link)return;
  const a=link.a,d=link.b||[-a[0],-a[1]],points=[],n=12;
  const A=[x+a[0],z+a[1]],B=[x+d[0]*(link.b?1:.85),z+d[1]*(link.b?1:.85)];
  const straight=a[0]+d[0]===0&&a[1]+d[1]===0;
  for(let i=0;i<=n;i++){const t=i/n,u=1-t;
   const px=straight?A[0]+(B[0]-A[0])*t:u*u*A[0]+2*u*t*x+t*t*B[0],pz=straight?A[1]+(B[1]-A[1])*t:u*u*A[1]+2*u*t*z+t*t*B[1];
   const dx=straight?B[0]-A[0]:2*u*(x-A[0])+2*t*(B[0]-x),dz=straight?B[1]-A[1]:2*u*(z-A[1])+2*t*(B[1]-z),l=Math.hypot(dx,dz)||1;
   points.push({x:px,z:pz,nx:-dz/l,nz:dx/l});
  }
  const pt=(p,w,y)=>[p.x+p.nx*w,y,p.z+p.nz*w];
  for(let i=0;i<n;i++){const p=points[i],q=points[i+1];
   quad(pt(p,-.66,.095),pt(q,-.66,.095),pt(q,.66,.095),pt(p,.66,.095),'#597a95');
   quad(pt(p,-.56,.125),pt(q,-.56,.125),pt(q,.56,.125),pt(p,.56,.125),surface('#a7d3e8','queuePath'));
   for(const side of [-1,1])rod(pt(p,side*.65,.55),pt(q,side*.65,.55),.035,palette.teal,6);
  }
  for(const i of [0,6,12])for(const side of [-1,1])rod(pt(points[i],side*.65,.11),pt(points[i],side*.65,.55),.035,palette.dark,6);
 }
 // Draw the orientation independently of access arrows, straddling the front
 // footprint boundary so the model cannot conceal the arrowhead.
 function facingArrow(f){
  const length=1.75,half=Math.min(1.05,f.width*.40),tail=half*.35;
  const v=(d,w,y)=>[f.x+f.dx*d-f.dz*w,y,f.z+f.dz*d+f.dx*w];
  const arrow=(extra,y,col)=>{
   quad(v(-.34-extra,-tail-extra,y),v(.65,-tail-extra,y),v(.65,tail+extra,y),v(-.34-extra,tail+extra,y),col);
   tri(v(.55-extra,-half-extra,y),v(length+extra,0,y),v(.55-extra,half+extra,y),col);
  };
  arrow(.09,.36,'#213447');arrow(0,.38,'#ffe56c');
 }
 function accessArrow(p,valid=true){
  const x=(p.x+.5)*2,z=(p.z+.5)*2,sign=p.role==='entrance'?-1:1,dx=p.dx*sign,dz=p.dz*sign,nx=-dz,nz=dx,col=p.role==='entrance'?'#1689cf':'#ef983d';
  const v=(d,w,y=.32)=>[x+dx*d+nx*w,y,z+dz*d+nz*w];
  box(x,.16,z,1.72,.07,1.72,valid?'#e6f5e9':'#ef8e87');
  quad(v(-.66,-.15),v(.14,-.15),v(.14,.15),v(-.66,.15),col);
  tri(v(.10,-.48),v(.80,0),v(.10,.48),col);
 }
 function roundaboutSwings(x,z){
  cylinder(x,2.48,z,.96,.42,.28,'#efa758',18);
  for(const [i,slot] of ParkModel.items.mini_roundabout.ride.slots.entries()){
   const X=x+slot.x,Z=z+slot.z,color=['#e76869','#62acd4','#f5bd54','#74bd90'][i];
   rod([x,2.53,z],[X,2.53,Z],.078,'#3f7a85',7);
   for(const side of [-1,1]){
    const u=slot.z*.16*side,v=-slot.x*.16*side;
    rod([X+u,2.53,Z+v],[X+u,.59,Z+v],.027,'#a4b8bc',5);
   }
   box(X,.47,Z,.62,.14,.62,color);
   box(X-slot.x*.16,.61,Z-slot.z*.16,.19,.29,.19,color);
  }
 }
 function ridePart(b){const f=ParkModel.footprint(b.id,b.x,b.z,b.rot),x=(f.x+f.w/2)*2,z=(f.z+f.h/2)*2;switch(b.id){case 'carousel':carousel(x,z);break;case 'mini_roundabout':roundaboutSwings(x,z);break;}return undefined}
 // Static coaster assembly: twin rails, ties, lift, columns, station and parked train.
 // Skyloop visuals only: the authored track and all operational transforms stay in coaster.js.
 function coasterSite(x,z){
  const steel='#cc8e38',deck='#ead194';
  box(x,.05,z+10,22,.12,3.8,'#a59b84');
  for(const X of [-10.9,-5.45,0,5.45,10.9]){
   for(const Z of [8.25,11.9]){
    box(x+X,.03,z+Z,.43,.13,.43,'#555966');
    rod([x+X,.16,z+Z],[x+X,5.55,z+Z],.071,steel,5);
   }
   for(const h of [1.65,3.35,5.05])rod([x+X,h,z+8.25],[x+X,h,z+11.9],.057,steel,5);
  }
  for(const Z of [8.25,11.9])for(let i=0;i<4;i++){
   const X=x-10.9+i*5.45;
   for(const h of [1.65,3.35,5.05])rod([X,h,z+Z],[X+5.45,h,z+Z],.055,steel,5);
   for(const h of [.20,1.85,3.50])rod([X,h,z+Z],[X+5.45,h+1.45,z+Z],.045,'#a86b3a',5);
   box(X+2.73,3.25,z+Z,5.2,.11,.56,deck);
  }
  for(const [X,Z] of [[-9,6.9],[-7.6,6.9],[8.6,6.9]]){box(x+X,.045,z+Z,1.05,.28,.73,'#b18e59');box(x+X,.33,z+Z,.93,.14,.65,'#e4b96f')}
 }
 function coaster(x,z,part){
  if(part==='site'){coasterSite(x,z);return}
  const delays=part==='track'?[]:null;
  function assignDelay(start,delay){if(delays)for(let j=start;j<verts.length/vertexStride;j++)delays.push(delay)}

  const samples=ParkCoaster.samples,rail='#f06b3e',support='#315b79',tie='#f1bc64',navy='#173d58',blue='#3c85a0',cream='#f0dfb7',gold='#f0b553';
  const at=(p,k,h=0)=>[x+p.x+p.side[0]*k+p.up[0]*h,p.y+p.side[1]*k+p.up[1]*h,z+p.z+p.side[2]*k+p.up[2]*h];
  // Soft-edged visual foundation, landscaped rather than a solid grass square.
  if(part!=='track')for(const [X,Z,W,D] of [[0,10.15,21.6,3.6]]){box(x+X,.041,z+Z,W,.07,D,'#aab49a');box(x+X,.112,z+Z,W-.18,.035,D-.16,'#ded1b2')}
  if(part!=='station'){
  for(let i=0;i<samples.length;i++){
   const start=verts.length/vertexStride,p=samples[i],q=samples[(i+1)%samples.length];
   for(const side of [-1,1])rod(at(p,.43*side),at(q,.43*side),.105,rail,6);
   rod(at(p,0,-.25),at(q,0,-.25),.13,support,5);
   if(i%2===0){rod(at(p,-.53,-.065),at(p,.53,-.065),.074,tie,5);rod(at(p,-.43),at(p,0,-.25),.047,support,4);rod(at(p,.43),at(p,0,-.25),.047,support,4)}
   if(i%8===0&&!p.loop&&p.y>1.7){const foot=at(p,0,-.30),X=foot[0],Z=foot[2];disk(X+.17,Z+.17,.67,.62,'#80af5c',.043);box(X,.048,Z,.94,.16,.94,'#b3b8ad');box(X,.208,Z,.71,.12,.71,'#d5d7c9');rod([X,.328,Z],foot,.17,support,6);
    if(p.y>4.0){const a=at(p,-.45,-.12),b=at(p,.45,-.12);rod([X,.40,Z],a,.095,support,5);rod([X,.40,Z],b,.095,support,5);box(X,.33,Z,.42,.26,.42,navy)}
   }
   assignDelay(start,ParkCoaster.placement.delay(i));
  }
  const inversionStart=verts.length/vertexStride;
  // Loop support attachment points follow the authored rail spine.
  const loop=samples.filter(p=>p.loop);
  for(const [fraction,outer] of [[.22,-1],[.72,1]]){
   const p=loop[Math.floor(loop.length*fraction)],foot=at(p,0,-.36),Z=z+p.z+outer*2.2,X=foot[0];
   for(const dx of [-.65,.65]){box(X+dx,.047,Z,.88,.19,.88,'#b5b9ad');box(X+dx,.237,Z,.62,.11,.62,'#d4d6c9');rod([X+dx,.35,Z],[X,foot[1],Z],.16,support,6)}
   rod([X,foot[1],Z],foot,.17,support,6);rod([X,.35,Z],[X,foot[1],Z],.12,blue,5);
  }
  assignDelay(inversionStart,ParkCoaster.placement.delay(samples.findIndex(p=>p.loop)));
  }
  if(part!=='track'){
  // Aero-themed station: a curved roof running along the long axis, layered eaves,
  // warm masonry, glazed end pavilions and clear entry/exit portals.
  box(x,.15,z+10.15,20.9,.31,3.42,'#b7a58c');box(x,.46,z+10.15,20.7,.25,3.34,cream);box(x,.71,z+10.15,20.7,.10,3.34,'#f4e5c4');
  const panel=(X,Z,W,H)=>{box(x+X,1.43,z+Z,W+.18,H+.18,.09,navy);box(x+X,1.52,z+Z+.06,W,H,.05,'#5a9eb7');for(const dx of [-W*.25,W*.25])box(x+X+dx,1.52,z+Z+.10,.065,H,.035,'#b6d6de');box(x+X,1.52+H*.70,z+Z+.10,W,.08,.035,'#b6d6de')};
  for(const X of [-9.4,9.4]){
   box(x+X,.81,z+10.27,2.45,2.8,2.95,'#d9c49d');box(x+X,.81,z+10.27,2.58,.27,3.06,'#af9d83');panel(X,11.76,1.45,1.08);
   for(const dx of [-1.08,1.08])box(x+X+dx,1.08,z+11.79,.16,2.36,.15,'#f3e5c7');
   box(x+X,3.61,z+10.27,2.8,.16,3.25,gold);cylinder(x+X,3.77,z+10.27,1.52,1.10,.78,navy,12);cylinder(x+X,4.55,z+10.27,1.10,.12,.58,blue,12);sphere(x+X,5.19,z+10.27,.14,.18,.14,gold,8,5);
  }
  for(const X of [-7,-3.5,0,3.5,7]){box(x+X,.81,z+11.10,.34,2.87,.34,navy);box(x+X,.81,z+11.10,.49,.26,.49,'#b9a381');box(x+X,3.52,z+11.10,.48,.18,.48,gold);box(x+X,.81,z+9.38,.23,2.85,.23,support)}
  // Low glazed panels between columns, leaving the actual port locations open.
  for(const X of [-5.25,-1.75,1.75,5.25]){box(x+X,.81,z+11.64,2.60,.40,.18,'#c9b28b');box(x+X,1.21,z+11.64,2.60,.12,.20,gold)}
  for(const X of [-7,7]){
   const col=X<0?'#328fbe':'#e8ab4f';
   for(const side of [-1,1]){box(x+X+side*.80,.81,z+11.79,.18,1.93,.20,navy);box(x+X+side*.80,2.57,z+11.79,.24,.16,.23,col)}
   box(x+X,2.72,z+11.79,1.84,.26,.25,col);
   for(const side of [-1,1]){sphere(x+X+side*.61,2.87,z+11.90,.075,.075,.075,'#fff2bc',6,4)}
  }
  // Barrel roof with longitudinal ridge and alternating narrow standing seams.
  const left=x-8.2,right=x+8.2,roofZ=z+10.28,half=1.64,base=3.68;
  box(x,base-.10,roofZ,17.0,.18,3.40,navy);
  for(let j=0;j<10;j++){
   const a=Math.PI*j/10,b=Math.PI*(j+1)/10,Z1=roofZ+half*Math.cos(a),Z2=roofZ+half*Math.cos(b),Y1=base+.12+.91*Math.sin(a),Y2=base+.12+.91*Math.sin(b);
   quad([left,Y1,Z1],[left,Y2,Z2],[right,Y2,Z2],[right,Y1,Z1],j%2?'#3f819a':'#397991');
   for(const X of [left,right])tri([X,base+.12,roofZ],[X,Y1,Z1],[X,Y2,Z2],navy);
   for(const X of [-7.8,-5.2,-2.6,0,2.6,5.2,7.8])rod([x+X,Y1+.026,Z1],[x+X,Y2+.026,Z2],.037,'#64a2b3',4);
  }
  for(const Z of [roofZ-half,roofZ+half]){box(x,base-.02,Z,17.0,.17,.18,gold);box(x,base+.16,Z,17.0,.10,.12,navy)}
  // Sculpted aviation-style marquee. Letter strokes are geometry, not pixel blocks.
  const signZ=z+11.74;
  box(x,3.80,signZ,10.5,1.58,.37,navy);box(x,3.89,signZ+.19,10.15,1.40,.10,gold);box(x,3.98,signZ+.255,9.87,1.22,.06,'#204b68');
  const letters={S:[[.82,1],[.18,1],[0,.82],[0,.61],[.18,.50],[.64,.50],[.82,.36],[.82,.17],[.64,0],[0,0]],K:[[0,0],[0,1],null,[.82,1],[0,.47],[.84,0]],Y:[[0,1],[.42,.53],[.84,1],null,[.42,.53],[.42,0]],L:[[0,1],[0,0],[.84,0]],O:[[.19,0],[0,.18],[0,.82],[.19,1],[.65,1],[.84,.82],[.84,.18],[.65,0],[.19,0]],P:[[0,0],[0,1],[.66,1],[.84,.83],[.84,.65],[.66,.49],[0,.49]]};
  for(const [i,ch] of [...'SKYLOOP'].entries()){let prev=null;for(const pt of letters[ch]){if(!pt){prev=null;continue}const v=[x+(i-3)*1.12+(pt[0]-.42)*.94,4.19+pt[1]*.84,signZ+.296];if(prev)rod(prev,v,.065,'#fff3cf',6);prev=v}}
  for(const side of [-1,1]){const X=x+side*4.60;rod([X-side*.31,4.57,signZ+.30],[X+side*.16,4.86,signZ+.30],.06,'#72d2e1',5);rod([X-side*.31,4.57,signZ+.30],[X+side*.16,4.28,signZ+.30],.06,'#72d2e1',5)}
  for(let i=0;i<13;i++)sphere(x+(i-6)*.76,3.91,signZ+.31,.06,.06,.035,'#ffe3a0',6,4);
  }
  if(part!=='station'){
  // Low navy safety railing with amber post caps. Use the same delay buffer as
  // track segments; static objects, thumbnails and rotated rides share the geometry.
  const fence=ParkCoaster.fencePanels(ParkModel.items.coaster.ports),posts=new Set();
  for(const [i,panel] of fence.entries()){
   const start=verts.length/vertexStride,[ax,az]=panel.a,[bx,bz]=panel.b,dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
   const A=[x+ax,z+az],B=[x+bx,z+bz],metal='#31556b',cap='#e1ab52';
   for(const P of [A,B]){
    const key=P.map(v=>v.toFixed(4)).join(':');if(posts.has(key))continue;posts.add(key);
    box(P[0],.04,P[1],.15,.16,.15,'#a59e88');box(P[0],.20,P[1],.12,.93,.12,metal);box(P[0],1.13,P[1],.16,.09,.16,cap);
   }
   for(const h of [.39,1.02])box((A[0]+B[0])/2,h,(A[1]+B[1])/2,Math.abs(dx)||.075,.08,Math.abs(dz)||.075,metal);
   const bars=Math.ceil(len/.54);
   for(let j=1;j<bars;j++){const t=j/bars;box(A[0]+dx*t,.43,A[1]+dz*t,.055,.59,.055,'#456b80')}
   assignDelay(start,.12+2.38*i/Math.max(1,fence.length-1));
  }
  const plantingStart=verts.length/vertexStride;
  // A few low planting islands within the empty centre; keep clear of every rail.
  for(const [X,Z,W,D] of [[-4.5,.8,3.9,2.0],[1.2,2.0,3.4,1.9],[-2.2,5.1,2.9,1.15],[-6.3,-10.25,2.2,1.15],[-2.6,-10.25,2.2,1.15]]){
   const clear=samples.every(p=>Math.hypot(p.x-X,p.z-Z)>Math.hypot(W,D)/2+.9);if(!clear)continue;
   box(x+X,.045,z+Z,W,.14,D,'#c5b69b');box(x+X,.185,z+Z,W-.22,.045,D-.22,'#779e58');
   for(let i=0;i<5;i++){const xx=x+X+(i-2)*W*.17,zz=z+Z+(i%2?.20:-.20);sphere(xx,.39,zz,.31,.23,.28,i%2?'#6fa650':'#4c924d',8,5);sphere(xx,.59,zz,.09,.075,.09,i%2?'#f4c357':'#ef876b',6,4)}
  }
  assignDelay(plantingStart,2.44);
  }
  return delays;
 }
 function coasterCar(){
  // Same car envelope, seat locations and local axes; bevel-like stacked silhouette.
  box(0,.07,0,1.50,.22,2.06,'#20384e');box(0,.29,0,1.54,.16,2.12,'#c97532');box(0,.45,0,1.42,.13,1.98,'#efb64c');
  for(const end of [-1,1]){const Z=end*.96;box(0,.50,Z,1.39,.26,.18,'#cf623b');box(0,.76,Z,1.24,.10,.15,'#f1b958');box(0,.57,Z+end*.102,.52,.14,.032,navyColor())}
  for(const side of [-1,1]){box(side*.73,.50,0,.13,.29,1.80,'#dd793e');box(side*.73,.78,0,.14,.075,1.83,'#ffd07a');box(side*.80,.52,0,.025,.10,1.04,'#f0d39c');for(const Z of [-.70,.70]){box(side*.56,-.07,Z,.20,.22,.34,'#283644');box(side*.61,.015,Z,.11,.13,.18,'#8492a0')}}
  for(const Z of [-.43,.43]){box(0,.50,Z-.31,1.32,.66,.15,'#234e69');box(0,.55,Z,1.30,.12,.50,'#4c91a7');for(const X of [-.32,.32])box(X,.70,Z-.34,.43,.32,.12,'#427d95');rod([-.64,1.00,Z+.20],[.64,1.00,Z+.20],.048,'#20384e',6)}
 }
 // Colourful waterside pavilion; keep the existing docks and channel openings.
 function splashStation(x,z,part=null){
  const teal='#1c93a5',navy='#17495d',sand='#f0dbac',cream='#fff0cb',coral='#ef8d54',aqua='#64d4db';
  if(part!=='track'){
   for(const X of [x-4.65,x,x+4.65])box(X,.045,z+.3,X===x?3.55:1.8,.35,6.9,sand);
   box(x,.045,z+3.48,11.75,.34,.98,sand);
   // Colourful corner pillars, contrasting bases and striped tile edging.
   for(const X of [x-5.38,x+5.38])for(const Z of [z-3.16,z+3.08]){
    box(X,.045,Z,.72,.43,.72,navy);cylinder(X,.475,Z,.30,.23,2.57,teal,10);
    for(const h of [.65,1.54,2.71])cylinder(X,h,Z,.29,.29,.14,cream,10);
    cylinder(X,2.94,Z,.36,.36,.16,coral,10);
   }
   for(const side of [-1,1])for(let i=0;i<8;i++)box(x+side*5.35,.40,z-2.8+i*.79,.34,.04,.37,i%2?cream:aqua);
  }
  if(part!=='station'){
   // Broad striped canopy with a wave crest and playful splash droplets.
   for(let i=0;i<7;i++)roof(x,3.10,z-2.94+i*.98,11.54,.985,1.05,i%2? '#2198ab':'#36b9c7');
   box(x,3.00,z+3.53,11.58,.20,.25,cream);
   for(let i=0;i<14;i++)box(x-5.39+i*.83,2.79,z+3.53,.78,.22,.32,i%2?coral:cream);
   // Rounded crest on a dark, raised sign above the front roofline.
   box(x,3.48,z+3.45,7.22,1.20,.36,navy);
   box(x,3.57,z+3.66,6.98,1.00,.08,'#187f94');
   box(x,4.65,z+3.45,7.36,.12,.40,cream);
   const glyphs={S:[[1,1],[0,1],[0,.52],[1,.52],[1,0],[0,0]],P:[[0,0],[0,1],[1,1],[1,.53],[0,.53]],L:[[0,1],[0,0],[1,0]],A:[[0,0],[.5,1],[1,0],null,[.22,.42],[.78,.42]],H:[[0,0],[0,1],null,[0,.5],[1,.5],null,[1,0],[1,1]]};
   for(const [i,letter] of [...'SPLASH'].entries()){
    let before=null;
    for(const point of glyphs[letter]){
     if(!point){before=null;continue}
     const next=[x+(i-2.5)*.88+(point[0]-.5)*.55,3.77+point[1]*.64,z+3.74];
     if(before)rod(before,next,.055,cream,6);before=next;
    }
   }
   // A crest of sculpted water above the sign, visible from the overhead camera.
   for(const [u,h,r] of [[-1.36,4.81,.30],[-.75,5.02,.36],[0,5.19,.43],[.74,5.02,.36],[1.35,4.81,.30]]){
    sphere(x+u,h,z+3.32,r,r*1.25,.24,aqua,10,6);
    sphere(x+u-.07,h+.13,z+3.39,r*.40,r*.45,.09,'#d9f7ef',6,4);
   }
   // Life rings on the corner pillars, without narrowing the passenger lanes.
   for(const side of [-1,1]){
    const X=x+side*5.35,Z=z+3.44;
    for(let i=0;i<16;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8;rod([X+.39*Math.cos(a),2.05+.39*Math.sin(a),Z],[X+.39*Math.cos(b),2.05+.39*Math.sin(b),Z],.105,i%4<2?coral:cream,5)}
   }
  }
 }
 function splashBoat(){
  const hull='#e87936',accent='#ffd468';
  const rings=[{z:-.94,w:.30},{z:-.69,w:.58},{z:.53,w:.58},{z:.96,w:.32},{z:1.12,w:.08}];
  for(let i=1;i<rings.length;i++){
   const a=rings[i-1],b=rings[i];
   for(const sign of [-1,1]){
    const rail=(p,y,k)=>[sign*p.w*k,y,p.z];
    quad(rail(a,-.20,.72),rail(b,-.20,.72),rail(b,.13,1),rail(a,.13,1),hull);
    quad(rail(a,.13,1),rail(b,.13,1),rail(b,.20,.89),rail(a,.20,.89),accent);
   }
   quad([-a.w,.04,a.z],[-b.w,.04,b.z],[b.w,.04,b.z],[a.w,.04,a.z],'#633e33');
  }
  for(const Z of [-.42,.39]){
   box(0,.05,Z,1.01,.17,.36,'#46788d');
   box(0,.17,Z-.2,1.01,.22,.085,'#28546c');
  }
  box(0,.12,-.91,.53,.16,.08,hull);
 }
 function channelSections(points){
  const sections=points.map((p,i)=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
   const d=Math.hypot(b.x-a.x,b.z-a.z)||1;
   return (w,y)=>[p.x+(b.z-a.z)*w/d,y+(p.y||0),p.z-(b.x-a.x)*w/d];
  });
  return sections;
 }
 // Arc length is stored in the existing auxiliary vertex buffer. The GPU
 // scrolls soft bands downstream; no particles, per-frame mesh uploads or routes.
 function waterFlow(line){
  if(!line||line.points.length<2)return [];
  const {points}=line,sections=channelSections(points),distance=[];
  for(let i=1;i<points.length;i++){
   const a=sections[i-1],b=sections[i],start=points[i-1].s,end=points[i].s;
   quad(a(.55,.271),b(.55,.271),b(-.32,.271),a(-.32,.271),'#47bdce');
   distance.push(start,end,end,start,end,start);
  }
  return distance;
 }
 function channel(line,color=null,occupied=null){
  const {points}=line;
  const sections=channelSections(points);
  const period=ParkTrack.same(points[0],points.at(-1))?line.length:0;
  const spans=points.slice(1).map((point,i)=>{
   const side=(j,width)=>{const [x,,z]=sections[j](width,0);return {x,z}};
   const corners=[side(i,-.79),side(i,.79),side(i+1,.79),side(i+1,-.79)];
   return {start:points[i].s,end:point.s,period,corners,
    minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),
    minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z))};
  });
  let lastSupport=-Infinity;
  for(let i=1;i<sections.length;i++){
   const a=sections[i-1],b=sections[i],point=points[i];
   const edge=(w,y,t)=>a(w,y).map((v,j)=>v+(b(w,y)[j]-v)*t);
   const strip=(w,y,W,Y,c,lo=0,hi=1)=>quad(edge(w,y,lo),edge(w,y,hi),edge(W,Y,hi),edge(W,Y,lo),color||c);
   if(color){strip(-.38,.66,.38,.66,color);continue}
   // Water extends under the bank caps to meet the other branch through the opening.
   strip(-.76,.265,.76,.265,'#47bdce');
   const raised=(point.y||0)>0||(points[i-1].y||0)>0;
   if(raised)strip(.79,.045,-.79,.045,'#275767');
   if(occupied&&point.y>.85&&point.s-lastSupport>3.2){
    const free=(x,z)=>!occupied.has(ParkModel.tileKey({x:Math.floor(x/2),z:Math.floor(z/2)}));
    const edges=[b(-.56,0),b(.56,0)];
    if(edges.every(([x,,z])=>[-.25,.25].every(dx=>[-.25,.25].every(dz=>free(x+dx,z+dz))))){
     for(const [x,y,z] of edges){
      box(x,.045,z,.5,.13,.5,'#abafa2');
      cylinder(x,.175,z,.135,.175,y-.175,'#537882',8);
     }
     rod(b(-.67,.03),b(.67,.03),.095,'#315d68',6);
     lastSupport=point.s;
    }
   }
   const visible=width=>{
    const [ax,,az]=a(width,0),[bx,,bz]=b(width,0);
    return ParkTrack.bankSpans({x:ax,z:az},{x:bx,z:bz},spans[i-1],spans);
   };
   for(const [lo,hi] of visible(-.39))strip(-.42,.269,-.36,.269,'#84dfdf',lo,hi);
   for(const sign of [-1,1]){
    for(const [lo,hi] of visible(.69*sign)){
     strip(.58*sign,.265,.66*sign,.53,'#348c9c',lo,hi);
     strip(.66*sign,.53,.76*sign,.53,'#b0e5dd',lo,hi);
     strip(.76*sign,.53,.79*sign,.045,'#317183',lo,hi);
    }
   }
  }
 }
 function trackGhost(g){
  const T=ParkTrack,p=T.center(g.tail),a=T.center(g.before),r=T.center(g.return);
  const l=Math.hypot(p.x-a.x,p.z-a.z),dx=(p.x-a.x)/l,dz=(p.z-a.z)/l;
  const arrow=(d,w)=>[p.x+dx*d+dz*w,.78,p.z+dz*d-dx*w];
  quad(arrow(-.54,-.19),arrow(-.54,.19),arrow(.51,.19),arrow(.51,-.19),'#ffe46f');
  tri(arrow(.43,-.66),arrow(.43,.66),arrow(1.65,0),'#fff2a0');
  cylinder(r.x,.09,r.z,.56,.56,.08,'#ffbc45',18);
  for(const offset of [-.46,.46])cylinder(r.x+offset,.12,r.z,.073,.052,.68,'#edaa4e',8);
  if(!g.target)return;
  const t=T.center(g.target);
  if(g.ok){channel(g.line,'#65eec0');cylinder(t.x,.66,t.z,.23,.19,.10,'#e6fff0',12)}
  else if(Number.isFinite(t.x)&&Number.isFinite(t.z)&&Math.hypot(t.x-p.x,t.z-p.z)<34)rod([p.x,.65,p.z],[t.x,.65,t.z],.09,'#e86660',6);
 }
 function navyColor(){return '#28485d'}
 // Automatic apron is confined to a structure's existing footprint; it never changes ownership,
 // cash or the path graph. Only build it where the matching exterior access tile actually exists.
 function accessAprons(b,builds,map){
  const M=ParkModel,item=M.items[b.id];if(!item.ports)return;
  for(const p of M.buildingPorts(b)){
   const src=builds[map.get(M.tileKey(p))];if(!src)continue;
   if(p.role==='entrance'?(src.id!=='queue'||src.owner!==M.ownerKey(b)||src.order!==0):!M.publicPath(src.id))continue;
   const def=item.ports.find(k=>k.role===p.role),depth=def.apron||1.5,x=(p.x+.5)*2-p.dx*(1+depth/2),z=(p.z+.5)*2-p.dz*(1+depth/2),queue=p.role==='entrance',width=queue?1.32:2;
   const w=p.dx?depth:width,d=p.dz?depth:width;
   box(x,.046,z,w,.072,d,queue?'#597a95':palette.edge);box(x,.119,z,p.dx?depth:width-.19,.035,p.dz?depth:width-.19,queue?surface('#a7d3e8','queuePath'):src.id==='plaza'?surface('#e7dfd1','plazaPath'):surface(palette.path,'gardenPath'));
   if(queue){const nx=-p.dz,nz=p.dx;for(const side of [-1,1]){const X=x+nx*side*.65,Z=z+nz*side*.65;rod([X-p.dx*depth/2,.55,Z-p.dz*depth/2],[X+p.dx*depth/2,.55,Z+p.dz*depth/2],.035,palette.teal,6);rod([X,.12,Z],[X,.55,Z],.035,palette.dark,6)}}
  }
 }
 function selectOutline(b){const f=ParkModel.footprint(b.id,b.x,b.z,b.rot),x=(f.x+f.w/2)*2,z=(f.z+f.h/2)*2,w=f.w*2,d=f.h*2,col='#76e9ff';
  for(const side of [-1,1]){box(x,.22,z+side*(d/2+.05),w+.24,.065,.19,col);box(x+side*(w/2+.05),.22,z,.19,.065,d+.24,col)}
  for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2]){box(X,.20,Z,.30,.45,.30,col)}
 }
 function pavingTile(id,x,z) {
  box(x,.045,z,2,.07,2,palette.edge);
  box(x,.115,z,2,.035,2,id==='garden'?surface(palette.path,'gardenPath'):surface('#e7dfd1','plazaPath'));
  if(id==='plaza'){
   box(x,.15,z,2,.015,.045,'#c7bbad');
   box(x,.15,z,.045,.015,2,'#c7bbad');
  }
 }
 // Compact scenery variants share the existing mesh primitives and static batch.
 function sceneryVariant(id,x,z){sceneryModels[id]?.(id,x,z)}
 function waterBlaster(x,z,part=null){
  const cream='#fff0c9',teal='#329fa7',plum='#654974',coral='#ed785f',gold='#f4c257';
  if(part!=='track'){
  box(x,.025,z,7.82,.14,5.75,'#ac8b77');
  box(x,.16,z-1.88,7.42,1.73,.31,plum);
  box(x,.20,z-1.47,7.25,.51,.85,teal);
  for(const side of [-1,1]){
   const sx=x+side*3.55;
   cylinder(sx,.17,z-1.70,.19,.15,3.08,plum,10);
   cylinder(sx,.17,z+.74,.13,.11,2.86,teal,10);
   sphere(sx,3.53,z-1.70,.21,.23,.21,gold,8,5);
   for(let i=0;i<3;i++)cylinder(sx,.65+i*.76,z+.74,.14,.14,.22,cream,10);
  }
  }
  if(part!=='station'){
  for(let i=0;i<10;i++){
   const sx=x-3.46+i*.77,cloth=i%2?cream:coral;
   roof(sx,2.93,z-.46,.82,3.19,.63,cloth);
   sphere(sx,2.90,z+1.11,.40,.16,.16,cloth,8,5);
  }
  box(x,3.43,z-1.90,5.52,.52,.24,plum);
  for(let i=0;i<7;i++)sphere(x-2.36+i*.79,3.67,z-1.74,.13,.13,.12,i%2?gold:cream,8,5);
  }
  if(part!=='track'){
  for(let i=0;i<4;i++){
   const sx=x+(i-1.5)*1.65,color=['#e7bd65','#77b96c','#e785a2','#78b8db'][i];
   box(sx,.16,z+.10,1.14,.52,.44,i%2?coral:teal);
   cylinder(sx,.65,z+.10,.13,.12,.24,plum,8);
   rod([sx,.88,z+.22],[sx,.95,z-.31],.10,color,8);
   sphere(sx,1.05,z-1.38,.39,.37,.28,color,10,7);
   sphere(sx,1.44,z-1.33,.28,.27,.23,color,10,6);
   for(const sign of [-1,1]){
    sphere(sx+sign*.19,1.64,z-1.34,.10,i===2?.29:.13,.09,color,8,5);
    sphere(sx+sign*.10,1.47,z-1.125,.037,.045,.026,'#26283a',7,4);
   }
   sphere(sx,1.36,z-1.105,.11,.055,.06,i===0?'#ef8550':cream,8,4);
   box(sx,1.80,z-1.70,.20,.89,.14,'#303048');
   box(sx,.18,z+2.16,.98,.025,.06,i%2?coral:gold);
  }
  }
  if(part!=='station')for(const sx of [-3.08,3.08]){
   rod([x+sx,3.67,z-1.90],[x+sx,4.55,z-1.90],.045,plum,6);
   tri([x+sx,4.48,z-1.89],[x+sx,4.12,z-1.89],[x+sx+Math.sign(sx)*.47,4.30,z-1.89],gold);
  }
 }
 function carnivalEffects(game,animate){
  const {front,def}=game;
  const at=(x,z,y)=>{const p=ParkCarnival.local(front,x,z);return [p.x,y,p.z];};
  for(const player of game.players){
   if(!player.settled||game.time<=0)continue;
   const x=ParkCarnival.stationX(game.width,def.capacity,player.slot);
   const m=at(x,-1.61,1.82);
   box(m[0],m[1],m[2],.13,Math.max(.02,player.progress*.80),.13,'#5ef0c7');
   if(animate){
    const sway=Math.sin(game.time*11+player.slot)*.07;
    rod(at(x,-.29,.96),at(x+sway,-.90,1.21),.032,'#9befe9',5);
    rod(at(x+sway,-.90,1.21),at(x,-1.29,1.38),.025,'#5bd7ed',5);
    const scatter=at(x+sway,-1.20,1.39);
    sphere(scatter[0],scatter[1],scatter[2],.08,.07,.07,'#dcfff7',6,4);
   }
  }
  if(game.flash>0&&(!animate||Math.floor(game.flash*6)%2===0)){
   const x=ParkCarnival.stationX(game.width,def.capacity,game.winner);
   for(let i=0;i<5;i++){
    const p=at(x+(i-2)*.16,-1.25,2.82+Math.sin(i)*.15);
    sphere(p[0],p[1],p[2],.085,.085,.085,i%2?'#fff4af':'#ffbd45',7,4);
   }
  }
 }
 function object(b,paving=null,sceneryBase=null,part=null){
 const M=ParkModel,f=M.footprint(b.id,b.x,b.z,b.rot),x=(f.x+f.w/2)*2,z=(f.z+f.h/2)*2;
 if(paving)for(let Z=f.z;Z<f.z+f.h;Z++)for(let X=f.x;X<f.x+f.w;X++)pavingTile(paving,X*2+1,Z*2+1);
 const from=verts.length;let delays;
 const item=M.items[b.id];
 const assembly=item.construction?.style==='assembly';
 if(assembly&&part==='site'){box(x,.03,z,f.w*2-.24,.09,f.h*2-.24,'#bcb19a');return}
 switch(item.capabilities?.model??b.id){
 case 'queue':queueTile(b,x,z);break;
 case 'garden':case 'plaza':pavingTile(b.id,x,z);break;
 case 'mini_roundabout':
  if(part==='track')roundaboutSwings(x,z);
  else {cylinder(x,.04,z,2.5,2.47,.13,'#68aab0',28);cylinder(x,.18,z,.17,.15,2.41,'#557e91',12)}
  break;
 case 'carousel':if(part!=='track')carouselBase(x,z);else carousel(x,z);break;
 case 'ferris_wheel':case 'ferris_wheel_legacy':if(part!=='track')ferrisBase(x,z,b.id);else ferrisPreview({...b,rot:0,x:f.x+(f.w-M.items[b.id].w)/2,z:f.z+(f.h-M.items[b.id].h)/2});break;
 case 'coaster':delays=coaster(x,z,part);break;
 case 'splash':splashStation(x,z,part);break;
 case 'staff_lounge':staffLounge(x,z,part);break;
 case 'staff_lounge_legacy':legacyStaffLounge(x,z,part,paving);break;
 case 'carnival_water_blaster':waterBlaster(x,z,part);break;
 case 'recruitment':delays=recruitmentOffice(x,z,part);break;
 case 'recruitment_legacy':legacyRecruitment(x,z,part,paving);break;
 case 'universalToilet':restroom(x,z,part);break;
 case 'restaurant':restaurant(x,z,part);break;
 case 'balloon_shop':delays=balloonShop(x,z,part);break;
 case 'burger':burger(x,z,part,paving);break;
 case 'lemonadeKiosk':lemonadeKiosk(x,z,part,paving);break;
 case 'shadeTree':roundedTree(x,z);break;
 case 'flowerBed':flower(x,z);break;
 case 'parkBench':bench(x,z);break;
 default:if(M.items[b.id].cat==='scenery')sceneryVariant(b.id,x,z);break;
 }
 if(sceneryBase)for(let i=from;i<verts.length;i+=vertexStride){if(f.w*f.h===1||verts[i+1]>.055)verts[i+1]+=.14}
 if(b.rot&&b.id!=='queue'){const a=b.rot*Math.PI/2,c=Math.cos(a),s=Math.sin(a);for(let i=from;i<verts.length;i+=vertexStride){const X=verts[i]-x,Z=verts[i+2]-z;verts[i]=x+X*c-Z*s;verts[i+2]=z+X*s+Z*c;const nx=verts[i+6],nz=verts[i+8];verts[i+6]=nx*c-nz*s;verts[i+8]=nx*s+nz*c}}
 if(assembly&&part==='track')return Array((verts.length-from)/vertexStride).fill(.12);
 return delays;
 }
 function makeGhost(g){if(g?.demolition&&g.f){const f=g.f;box((f.x+f.w/2)*2,.25,(f.z+f.h/2)*2,f.w*2-.1,.045,f.h*2-.1,'#c66d65');for(const p of g.extras||[]){const x=(p.x+p.w/2)*2,z=(p.z+p.h/2)*2;box(x,.22,z,p.w*2,.055,p.h*2,'#e49185')} }if(g?.track){trackGhost(g);return}if(g?.land){for(const p of g.plots){box(p.x*2+3,.06,p.z*2+3,5.7,.013,5.7,g.ok?'#a1e9ba':'#e9a19a');plotOutline(p,g.ok?'#35ca9c':'#ee6c6c',.105)}return}if(!g||!g.f)return;if(g.preview){object(g.preview,g.paving,g.sceneryBase);if(ParkModel.items[g.preview.id]?.ride?.wheel)ferrisPreview(g.preview)}const f=g.f,x=(f.x+f.w/2)*2,z=(f.z+f.h/2)*2,w=f.w*2,d=f.h*2,col=g.ok?'#35ca9c':'#ee6c6c';const y=.18;if(g.queue||g.path){const size=g.queue?1.72:1.84;for(const p of g.tiles||[])box((p.x+.5)*2,.064,(p.z+.5)*2,size,.05,size,g.ok?'#a1e9ba':'#e9a19a')}else if(g.ports){const x0=f.x,z0=f.z,x1=f.x+f.w,z1=f.z+f.h;for(let Z=z0;Z<z1;Z++)for(let X=x0;X<x1;X++)box(X*2+1,.064,Z*2+1,1.84,.05,1.84,g.ok?'#a1e9ba':'#e9a19a')}box(x,y,z-d/2+.07,w,.06,.14,col);box(x,y,z+d/2-.07,w,.06,.14,col);box(x-w/2+.07,y,z,.14,.06,d,col);box(x+w/2-.07,y,z,.14,.06,d,col);for(const X of [x-w/2+.13,x+w/2-.13])for(const Z of [z-d/2+.13,z+d/2-.13])box(X,y,Z,.24,.32,.24,col);for(const p of g.ports||[])accessArrow(p,g.ok);if(g.shop){const {x,z,dx,dz,edge}=g.shop;box(x+dx*(edge-.23),.22,z+dz*(edge-.23),dx?.23:3.5,.06,dz?.23:3.5,col)}if(g.facing)facingArrow(g.facing)}
function roadVehicle(coach,color){const w=coach?2.45:1.63,d=coach?8.5:3.6,h=coach?2.55:1.14;
  box(0,.25,0,w,.36,d,'#293e50');box(0,.61,0,w*.96,h-.40,d*.98,color);
  if(coach){box(0,h+.20,0,w*.98,.18,d*.99,'#e7e6d8');for(const side of [-1,1])for(let i=0;i<6;i++)box(side*(w*.49+.01),1.36,-2.95+i*1.11,.035,.82,.87,'#365d78');box(0,1.40,d*.492,w*.81,.93,.035,'#426781');box(0,1.48,-d*.492,w*.78,.82,.035,'#3e5b70');for(const side of [-1,1])box(side*(w*.49+.01),.76,0,.025,.18,d*.87,'#f1c87c');box(w*.49+.02,.68,2.82,.04,1.62,.76,'#7598aa')}
  else{box(0,1.00,-.28,w*.83,.70,d*.55,color);box(0,1.14,.72,w*.71,.42,.04,'#426782');box(0,1.14,-1.27,w*.72,.39,.04,'#426782');for(const side of [-1,1]){box(side*w*.42,1.17,-.23,.035,.38,1.59,'#426782');box(side*w*.42,1.17,-.25,.045,.38,.09,color)}}
  for(const side of [-1,1]){for(const Z of [-d*.31,d*.31]){box(side*w*.46,.12,Z,.28,coach?.66:.46,coach?.91:.61,'#28303c');box(side*w*.53,.25,Z,.06,coach?.31:.20,coach?.42:.28,'#a4b2bc')}box(side*w*.31,.77,d*.50,.30,.19,.055,'#fff1c6');box(side*w*.31,.77,-d*.50,.26,.16,.055,'#d85d54')}
 }
function upload(make,existing=null,usage=gl.STATIC_DRAW){
 verts=[];const delays=make(),buffer=existing?.buffer??gl.createBuffer(),count=verts.length/vertexStride;
 const packed=new Float32Array(count*gpuStride),bytes=new Uint8Array(packed.buffer);
 for(let i=0,j=0;i<verts.length;i+=vertexStride,j+=gpuStride){
  for(let k=0;k<6;k++)packed[j+k]=verts[i+k];
  writeNormal(bytes,j*4+24,verts[i+6],verts[i+7],verts[i+8],verts[i+9]);
 }
 bufferUpload(buffer,bytes,usage);verts=[];
 const delayBuffer=delays?gl.createBuffer():null;
 if(delayBuffer)bufferUpload(delayBuffer,new Float32Array(delays),gl.STATIC_DRAW);
 return {buffer,count,delayBuffer};
}

 try{
  try{program=makeProgram(true);lightingSupported=true}
  catch(error){console.warn('Park sunlight unavailable:',error);program=makeProgram(false)}
  graphicsSupport.sunlight=graphicsSupport.reflections=graphicsSupport.ground=lightingSupported;
  gl.useProgram(program);for(const key of ['aPos','aColor','aDelay','aNormalShade'])loc[key]=gl.getAttribLocation(program,key);for(const key of ['uRight','uUp','uForward','uCenter','uScale','uOffset','uAngle','uBuildProgress','uBuildMotion','uWallClear','uRidePivot','uRideAngle','uSelected','uTrain','uTrainPosition','uTrainSide','uTrainUp','uTrainForward','uAmbient','uSunEnabled','uSoftDiffuse','uSkyFill','uSunLight','uReflections','uGroundDetail','uGroundPixels','uGroundNoise','uContact','uShadow','uWaterFlow','uWaterTime'])loc[key]=gl.getUniformLocation(program,key);trainMesh=upload(coasterCar);boatMesh=upload(splashBoat);carMeshes=['#d9685c','#518bb7','#e7bc65','#69988b','#d4dce5','#a18bc4'].map(color=>upload(()=>roadVehicle(false,color)));coachMesh=upload(()=>roadVehicle(true,'#4a88a7'));staticMesh=upload(makeStatic);spinMesh=upload(makeWheel);for(const id of ['ferris_wheel','ferris_wheel_legacy'])ferrisRimMeshes.set(id,upload(()=>ferrisRim(id)));ferrisCabinMeshes=wheelColors.map(color=>upload(()=>ferrisCabin(color)));landMesh=upload(land);gridMesh=upload(grid);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)}catch(e){console.warn('Park renderer:',e);fallback.hidden=false;return unavailable()}
 function resize(quality){const phone=window.matchMedia?.('(max-width:760px) and (orientation:portrait)').matches;const ratio=Math.min(window.devicePixelRatio||1,phone?1.25:1.6)*quality;const w=Math.max(1,Math.round(canvas.clientWidth*ratio)),h=Math.max(1,Math.round(canvas.clientHeight*ratio));if(w!==size.w||h!==size.h){canvas.width=w;canvas.height=h;size={w,h};gl.viewport(0,0,w,h)}}
 const elev=.72;
 function aspect(){return Math.max(.1,canvas.clientWidth/Math.max(1,canvas.clientHeight))}
 // Generic one-shot camera focus, independent of employee/guest logic.
 let focusTarget=null;
 function focusAt(x,z,smooth=true){
  if(!Number.isFinite(x)||!Number.isFinite(z))return false;
  const span=Math.max(7,Math.min(camera.span,16/Math.min(1,aspect())));
  if(smooth)focusTarget={x,z,span};else{focusTarget=null;Object.assign(camera,{x,z,span})}
  return true;
 }
 function cancelFocus(){focusTarget=null}
 function stepFocus(dt){
  if(!focusTarget)return false;
  const t=focusTarget,k=1-Math.exp(-Math.max(0,dt)*11);
  for(const key of ['x','z','span'])camera[key]+=(t[key]-camera[key])*k;
  if(Math.max(Math.abs(camera.x-t.x),Math.abs(camera.z-t.z),Math.abs(camera.span-t.span))<.04){Object.assign(camera,t);focusTarget=null}
  return true;
 }
 function focusing(){return !!focusTarget}
 function fit(parcels=[]){cancelFocus();
  let minX=0,minZ=0,maxX=80;
  for(const p of parcels){minX=Math.min(minX,p.x*2);minZ=Math.min(minZ,p.z*2);maxX=Math.max(maxX,(p.x+ParkModel.PLOT)*2)}
  camera.x=(minX+maxX)/2;camera.z=(minZ+86)/2;
  camera.span=Math.max((86-minZ)/2,(maxX-minX+38)/2/aspect());
 }
 function overview(){cancelFocus();const L=ParkModel.LAND;camera.x=(L.minX+L.maxX)/2;camera.z=(L.minZ+L.maxZ)/2;const radius=Math.hypot(L.maxX-L.minX,L.maxZ-L.minZ)/2;camera.span=Math.max(radius,radius/aspect())}
 function entrance(){cancelFocus();camera.x=40;camera.z=70;camera.span=Math.max(23,17/aspect())}
 function rotate(a){cancelFocus();camera.yaw=(camera.yaw+a)%(Math.PI*2)}
 function zoom(f){cancelFocus();camera.span=Math.max(7,Math.min(Math.max(420,420/aspect()),camera.span*f))}
 function pan(dx,dy){cancelFocus();const unit=2*camera.span/Math.max(1,canvas.clientHeight),c=Math.cos(camera.yaw),s=Math.sin(camera.yaw),v=dy*unit/Math.sin(elev);camera.x=Math.max(ParkModel.LAND.minX-10,Math.min(ParkModel.LAND.maxX+10,camera.x-dx*unit*c-v*s));camera.z=Math.max(ParkModel.LAND.minZ-10,Math.min(ParkModel.LAND.maxZ+10,camera.z+dx*unit*s-v*c))}
 function hitStructure(clientX,clientY,builds){const p=pick(clientX,clientY);if(!p)return null;const sx=Math.sin(camera.yaw)/Math.tan(elev),sz=Math.cos(camera.yaw)/Math.tan(elev);let best=null,depth=-Infinity;for(const b of builds){const item=ParkModel.items[b.id];if(!item||item.cat==='paths')continue;const f=ParkModel.footprint(b.id,b.x,b.z,b.rot),height=item.height??(item.cat==='shops'?3.5:b.id==='tree'?4:1.1);let lo=0,hi=height;for(const [v,d,a,e] of [[p.x,sx,f.x*2,(f.x+f.w)*2],[p.z,sz,f.z*2,(f.z+f.h)*2]]){if(Math.abs(d)<1e-8){if(v<a||v>e){lo=1;hi=0}}else{const t1=(a-v)/d,t2=(e-v)/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2))}}if(lo<=hi&&hi>depth){depth=hi;best=b}}return best}
 function pick(clientX,clientY){const r=canvas.getBoundingClientRect(),a=r.width/r.height;if(!r.width||!r.height)return null;const u=((clientX-r.left)/r.width*2-1)*camera.span*a,v=-((1-(clientY-r.top)/r.height*2)*camera.span)/Math.sin(elev),c=Math.cos(camera.yaw),s=Math.sin(camera.yaw);return {x:camera.x+u*c+v*s,z:camera.z-u*s+v*c}}
 // Reuse small low-poly visitor templates; upload one dynamic crowd batch.
 const guestTemplates=new Map();
 // Shared tapered garment and low-poly hair pieces.
 function garment(y,h,bottom,top,depth,color){
  const a=[-bottom/2,y,-depth/2],b=[bottom/2,y,-depth/2],c=[bottom/2,y,depth/2],d=[-bottom/2,y,depth/2],
   A=[-top/2,y+h,-depth/2],B=[top/2,y+h,-depth/2],C=[top/2,y+h,depth/2],D=[-top/2,y+h,depth/2];
  quad(A,D,C,B,color);quad(a,b,B,A,color);quad(b,c,C,B,color);quad(c,d,D,C,color);quad(d,a,A,D,color);quad(a,d,c,b,color);
 }
 function guestHair(a,s,y){
  const r=a.head*s,color=a.hairColor;
  sphere(0,y+.15*r,-.035*r,.265*r,.14*r,.25*r,color,8,4);
  switch(a.style){
   case 'crop':break;
   case 'side_part':sphere(-.07*r,y+.19*r,.035*r,.20*r,.11*r,.22*r,color,6,3);break;
   case 'messy':for(const x of [-.13,.02,.15])sphere(x*r,y+.23*r,-.015*r,.10*r,.09*r,.13*r,color,5,3);break;
   case 'bob':case 'shoulder':{
    const h=(a.style==='shoulder'?.45:.28)*r;
    box(0,y+.09*r-h,-.19*r,.43*r,h,.16*r,color);
    for(const side of [-1,1])box(side*.205*r,y+.07*r-h,-.035*r,.12*r,h,.26*r,color);
    break;
   }
   case 'ponytail':sphere(0,y+.04*r,-.29*r,.11*r,.13*r,.13*r,color,6,3);box(0,y-.27*r,-.32*r,.15*r,.31*r,.15*r,color);break;
   case 'bun':sphere(0,y+.21*r,-.21*r,.15*r,.14*r,.15*r,color,6,3);break;
   case 'pigtails':for(const side of [-1,1]){sphere(side*.25*r,y-.01*r,-.09*r,.105*r,.13*r,.11*r,color,5,3);box(side*.27*r,y-.22*r,-.11*r,.13*r,.22*r,.14*r,color)}break;
  }
 }
 function visitorBody(g,s,bodyY,seated,chair){
  const a=g.appearance,w=.46*s*a.shoulder,waist=w*a.waist,depth=.34*s*a.torso,headY=bodyY+.74*s,r=a.head*s;
  garment(bodyY,.60*s,waist,w,depth,a.topColor);
  sphere(0,headY,0,.26*r,.29*r,.25*r,g.skin,8,5);
  guestHair(a,s,headY);
  const long=['hoodie','cardigan','jacket'].includes(a.top);
  if(a.top==='polo'||a.top==='blouse')box(0,bodyY+.49*s,depth*.49,.14*s,.11*s,.035*s,a.accent);
  if(a.top==='hoodie')sphere(0,bodyY+.51*s,-depth*.48,.21*s,.17*s,.12*s,a.topColor,6,3);
  if(a.top==='cardigan'||a.top==='jacket')box(0,bodyY+.06*s,depth*.50,.12*s,.46*s,.035*s,a.accent);
  for(const side of [-1,1]){
   const shoulder=[side*(w/2+.025*s),bodyY+.46*s,0],elbow=[side*(w/2+.085*s),bodyY+.25*s,.035*s],hand=[side*(w/2+.105*s),bodyY+.12*s,.06*s];
   rod(shoulder,long?hand:elbow,.083*s,a.topColor,5);
   if(!long)rod(elbow,hand,.065*s,g.skin,5);
   else box(hand[0],hand[1]-.07*s,hand[2],.12*s,.12*s,.12*s,g.skin);
  }
  const trousers=a.bottom==='trousers',skirt=a.bottom==='skirt',shorts=a.bottom==='shorts';
  if(chair){box(0,.28,0,.52,.13,.51,'#39495b');box(0,.38,-.26,.54,.55,.12,'#526578');
   for(const X of [-.32,.32]){sphere(X,.32,0,.065,.32,.32,'#344456',10,6);sphere(X,.32,0,.072,.19,.19,'#9eafbd',8,5)}box(0,.20,.34,.45,.08,.23,'#526578');box(0,.32,.16,.40,.15,.32,a.bottomColor);
  }else{
   if(skirt){
    if(seated)box(0,bodyY-.12*s,.09*s,Math.max(waist,.42*s),.18*s,.37*s,a.bottomColor);
    else garment(bodyY-.29*s,.32*s,Math.max(w,.51*s),waist,depth+.08*s,a.bottomColor);
   }
   for(const side of [-1,1]){
    const x=side*(seated?.17:.12)*s;
    if(seated){
     box(x,-.05,.10*s,.15*s,.15*s,.42*s,a.bottomColor);
     box(x,-.33*s,.27*s,.15*s,.35*s,.16*s,trousers?a.bottomColor:g.skin);
     box(x,-.37*s,.34*s,.19*s,.12*s,.25*s,a.shoes);
    }else{
     box(x,.12*s,0,.17*s,.37*s,.19*s,trousers?a.bottomColor:g.skin);
     if(shorts)box(x,.32*s,0,.19*s,.17*s,.21*s,a.bottomColor);
     box(x,.08*s,.05*s,.20*s,.13*s,.29*s,a.shoes);
    }
   }
   if(g.mobility==='cane'){rod([.38*s,.10,.18],[.38*s,bodyY+.25*s,.10],.035,'#98633f',6);box(.38*s,bodyY+.24*s,.10,.13,.06,.10,'#e7bf84')}
  }
 }
 function staffUniform(g,s,bodyY){
  const u=g.uniform;if(!u)return;
  if(u.bib){
   box(0,bodyY+.06*s,0,.47*s,.36*s,.35*s,u.bib);
   for(const side of [-1,1])box(side*.13*s,bodyY+.34*s,0,.075*s,.26*s,.36*s,u.bib);
  }
  if(u.hatStyle==='helmet'){
   cylinder(0,bodyY+.91*s,0,.29*s,.29*s,.04*s,u.hat,12);
   sphere(0,bodyY+.97*s,0,.25*s,.16*s,.25*s,u.hat,10,5);
  }else if(u.hatStyle==='cap'){
   sphere(0,bodyY+.91*s,0,.265*s,.13*s,.25*s,u.hat,10,5);
   box(0,bodyY+.86*s,.21*s,.38*s,.045*s,.24*s,u.hat);
  }
  if(u.pouch)box(-.25*s,bodyY+.015*s,-.02*s,.16*s,.20*s,.20*s,u.pouch);
  staffTools[u.tool]?.(s,bodyY);
 }
 // Held tool geometry is authored once per cached character pose, not per frame.
 const staffTools={
  mop(s,bodyY){
   const low=[.35*s,bodyY+.035*s,.09*s],high=[.29*s,bodyY+1.22*s,-.28*s];
   rod(low,high,.034*s,'#bb9267',6);
   rod([.30*s,bodyY+1.04*s,-.224*s],high,.044*s,'#346c62',6);
   box(low[0],low[1]-.025*s,low[2],.19*s,.10*s,.19*s,'#5f817b');
   for(const dx of [-.085,0,.085])box(low[0]+dx*s,low[1]-.115*s,low[2]+.055*s,.065*s,.13*s,.18*s,'#e8dfc3');
  }
 };
 function guestTemplate(g){
  const seated=(g.stage==='riding'||g.stage==='resting'||g.shopSeat!=null)&&!g.accessibleSeat&&g.mobility!=='wheelchair',cacheKey=seated?'seated':'normal';
  let cached=guestTemplates.get(g.id);if(cached?.guest===g&&cached[cacheKey])return cached[cacheKey];
  if(cached?.guest!==g){cached={guest:g};guestTemplates.set(g.id,cached)}
  const saved=verts;verts=[];const s=g.scale,chair=g.mobility==='wheelchair',bodyY=chair?.45:seated?.12*s:.48*s;
  if(g.appearance&&!g.role)visitorBody(g,s,bodyY,seated,chair);
  else{
  box(0,bodyY,0,.46*s,.60*s,.34*s,g.shirt);
  sphere(0,bodyY+.74*s,0,.26*s,.29*s,.25*s,g.skin,8,5);
  sphere(0,bodyY+.90*s,-.035,.265*s,.15*s,.25*s,g.hair,8,4);
  staffUniform(g,s,bodyY);
  for(const side of [-1,1]){rod([side*.25*s,bodyY+.46*s,0],[side*.34*s,bodyY+.12*s,.06],.075*s,g.skin,5)}
  if(chair){box(0,.28,0,.52,.13,.51,'#39495b');box(0,.38,-.26,.54,.55,.12,'#526578');
   for(const X of [-.32,.32]){sphere(X,.32,0,.065,.32,.32,'#344456',10,6);sphere(X,.32,0,.072,.19,.19,'#9eafbd',8,5)}box(0,.20,.34,.45,.08,.23,'#526578');box(0,.32,.16,.40,.15,.32,(g.uniform?.trousers??'#405474'));
  }else{
   for(const side of [-1,1]){if(seated){box(side*.22*s,-.05,.10*s,.15*s,.15*s,.42*s,(g.uniform?.trousers??'#405474'));box(side*.22*s,-.33*s,.27*s,.15*s,.35*s,.16*s,(g.uniform?.trousers??'#405474'));box(side*.22*s,-.37*s,.34*s,.19*s,.12*s,.25*s,'#3a4148')}else{box(side*.12*s,.12,0,.17*s,.37*s,.19*s,(g.uniform?.trousers??'#405474'));box(side*.12*s,.08,.05,.20*s,.13*s,.29*s,'#3a4148')}}
   if(g.mobility==='cane'){rod([.38*s,.10,.18],[.38*s,bodyY+.25*s,.10],.035,'#98633f',6);box(.38*s,bodyY+.24*s,.10,.13,.06,.10,'#e7bf84')}
  }
  }
  const data=new Float32Array(verts);verts=saved;cached[cacheKey]=data;return data;
 }
 let crowdData=new Float32Array(0),crowdBytes=new Uint8Array(0);
 const visibleGuest=g=>!(g.externalDelay>0)&&(g.stage!=='shopInside'||g.shopSeat!=null)&&g.stage!=='staffResting'&&!g.hidden;
 function crowd(guests,animate,directional){
  guests=guests.filter(visibleGuest);const active=new Set(guests.map(g=>g.id));for(const id of guestTemplates.keys())if(!active.has(id))guestTemplates.delete(id);
  const templates=guests.map(guestTemplate),count=templates.reduce((n,t)=>n+t.length/vertexStride*gpuStride,0);
  if(crowdData.length<count){crowdData=new Float32Array(Math.max(count,crowdData.length*2,1024));crowdBytes=new Uint8Array(crowdData.buffer)}
  let o=0;
  for(let k=0;k<guests.length;k++){const g=guests[k],t=templates[k],a=g.heading,c=Math.cos(a),s=Math.sin(a),bob=animate&&g.stage!=='riding'&&g.stage!=='resting'&&g.shopSeat==null&&g.mobility!=='wheelchair'?Math.abs(Math.sin(g.walk))*.055:0;
   const basis=g.rideBasis;
   for(let i=0;i<t.length;i+=vertexStride){
    const x=t[i],y=t[i+1],nx=t[i+6],ny=t[i+7],nz=t[i+8];
    let z=t[i+2];
    if(animate&&g.stage!=='riding'&&g.stage!=='resting'&&g.shopSeat==null&&g.mobility!=='wheelchair'&&y<.48*g.scale){
     z+=Math.sin(g.walk+(x<0?Math.PI:0))*.11*(1-y/(.48*g.scale));
    }
    if(basis){
     const {right,up,forward}=basis;
     crowdData[o]=g.x+x*right[0]+(y+.10)*up[0]+z*forward[0];
     crowdData[o+1]=g.y+x*right[1]+(y+.10)*up[1]+z*forward[1];
     crowdData[o+2]=g.z+x*right[2]+(y+.10)*up[2]+z*forward[2];
     if(directional)writeNormal(crowdBytes,o*4+24,
      nx*right[0]+ny*up[0]+nz*forward[0],nx*right[1]+ny*up[1]+nz*forward[1],
      nx*right[2]+ny*up[2]+nz*forward[2],t[i+9]);
    }else{
     crowdData[o]=g.x+x*c+z*s;
     crowdData[o+1]=y+.10+(g.y||0)+bob;
     crowdData[o+2]=g.z-x*s+z*c;
     if(directional)writeNormal(crowdBytes,o*4+24,nx*c+nz*s,ny,-nx*s+nz*c,t[i+9]);
    }
    crowdData[o+3]=t[i+3];crowdData[o+4]=t[i+4];crowdData[o+5]=t[i+5];
    o+=gpuStride;
   }
  }
  if(!visitorMesh)visitorMesh={buffer:gl.createBuffer(),count:0};bufferUpload(visitorMesh.buffer,crowdBytes.subarray(0,count*4),gl.DYNAMIC_DRAW);visitorMesh.count=count/gpuStride;return visitorMesh;
 }
 function preview(b,canvas){if(!b||!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;const saved=verts;verts=[];const item=ParkModel.items[b.id],obj={...b,x:0,z:0,rot:0};object(obj);if(item.ride?.kind==='coaster'){for(let i=0;i<ParkCoaster.cars;i++){const start=verts.length;coasterCar();const p=ParkCoaster.pose(obj,i,0);for(let j=start;j<verts.length;j+=vertexStride){const X=verts[j],Y=verts[j+1],Z=verts[j+2];verts[j]=p.x+X*p.side[0]+Y*p.up[0]+Z*p.forward[0];verts[j+1]=p.y+X*p.side[1]+Y*p.up[1]+Z*p.forward[1];verts[j+2]=p.z+X*p.side[2]+Y*p.up[2]+Z*p.forward[2]}}}else if(item.ride?.wheel)ferrisPreview(obj);else if(item.ride)ridePart(obj);const data=verts;verts=saved;const W=canvas.width,H=canvas.height,ang=.58,el=.65,co=Math.cos(ang),si=Math.sin(ang),ce=Math.cos(el),se=Math.sin(el);const pts=[],faces=[];let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;for(let i=0;i<data.length;i+=vertexStride){const x=data[i],y=data[i+1],z=data[i+2],X=x*co-z*si,Y=-x*si*se+y*ce-z*co*se,D=x*si*ce+y*se+z*co*ce;pts.push([X,Y,D]);minX=Math.min(minX,X);maxX=Math.max(maxX,X);minY=Math.min(minY,Y);maxY=Math.max(maxY,Y)}const scale=Math.min((W-20)/Math.max(1,maxX-minX),(H-16)/Math.max(1,maxY-minY));for(let i=0;i<pts.length;i+=3)faces.push([i,(pts[i][2]+pts[i+1][2]+pts[i+2][2])/3]);faces.sort((a,b)=>a[1]-b[1]);ctx.clearRect(0,0,W,H);for(const [i] of faces){const j=i*vertexStride;ctx.fillStyle='rgb('+[data[j+3],data[j+4],data[j+5]].map(v=>Math.round(v*255)).join(',')+')';ctx.beginPath();for(let k=0;k<3;k++){const p=pts[i+k],x=W/2+(p[0]-(minX+maxX)/2)*scale,y=H/2-(p[1]-(minY+maxY)/2)*scale;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.fill()}}
 function project(x,y,z){const r=canvas.getBoundingClientRect(),a=r.width/Math.max(1,r.height),c=Math.cos(camera.yaw),s=Math.sin(camera.yaw),dx=x-camera.x,dz=z-camera.z;return {x:r.left+r.width*(.5+(dx*c-dz*s)/(2*camera.span*a)),y:r.top+r.height*(.5-(-dx*s*Math.sin(elev)+y*Math.cos(elev)-dz*c*Math.sin(elev))/(2*camera.span)),span:camera.span}}
 function replace(mesh,make){if(mesh){releaseBuffer(mesh.buffer);if(mesh.delayBuffer)releaseBuffer(mesh.delayBuffer)}return upload(make)}
 function maintenanceBarrier(x,z,length,vertical=false){
  const piece=(offset,y,w,h,depth,color)=>{
   box(x+(vertical?0:offset),y,z+(vertical?offset:0),vertical?depth:w,h,vertical?w:depth,color);
  };
  for(const side of [-1,1]){
   piece(side*(length/2-.09),.03,.20,.12,.45,'#343d46');
   piece(side*(length/2-.09),.11,.11,.73,.12,'#cc7c33');
  }
  piece(0,.42,length,.27,.14,'#ec923b');
  const stripes=Math.max(2,Math.round(length/.42));
  for(let n=0;n<stripes;n+=2)piece((n+.5)*length/stripes-length/2,.43,length/stripes,.25,.152,'#fff2d7');
 }
 // One panel per perimeter tile, with all corners joined and no public tiles occupied.
 function hoardingPanels(b){
  const f=ParkModel.footprint(b.id,b.x,b.z,b.rot),inset=.12;
  const x0=f.x*2+inset,x1=(f.x+f.w)*2-inset,z0=f.z*2+inset,z1=(f.z+f.h)*2-inset;
  const panels=[];
  for(const z of [z0,z1])for(let i=0;i<f.w;i++)panels.push({x:x0+(i+.5)*(x1-x0)/f.w,z,length:(x1-x0)/f.w,vertical:false});
  for(const x of [x0,x1])for(let i=0;i<f.h;i++)panels.push({x,z:z0+(i+.5)*(z1-z0)/f.h,length:(z1-z0)/f.h,vertical:true});
  // Deterministic shuffled pairs with tiny offsets; no per-frame random work.
  let seed=((b.x+1)*73856093^(b.z+1)*19349663^(b.rot+1)*83492791)>>>0;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const groups=Array.from({length:Math.ceil(panels.length/2)},(_,i)=>i);
  for(let i=groups.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[groups[i],groups[j]]=[groups[j],groups[i]]}
  return panels.map((panel,i)=>({...panel,delay:groups[Math.floor(i/2)]/Math.max(1,groups.length-1)*2.24+rnd()*.18}));
 }
 function hoarding(b,stagger=false){
  const delays=[];
  for(const [i,p] of hoardingPanels(b).entries()){
   const start=verts.length/vertexStride;
   const piece=(offset,y,w,h,depth,color)=>box(p.x+(p.vertical?0:offset),y,p.z+(p.vertical?offset:0),p.vertical?depth:w,h,p.vertical?w:depth,color);
   // Solid industrial blue-grey panels with cream caps and a visible amber safety stripe.
   piece(0,.025,p.length,HOARD_HEIGHT,.16,i%3===0?'#647b89':'#778d99');
   piece(0,2.50,p.length,.16,.19,'#d7d5c8');
   piece(0,1.94,p.length,.19,.18,'#dca45c');
   piece(0,.06,p.length,.18,.19,'#3b4c58');
   piece(-p.length/2+.055,.025,.11,HOARD_HEIGHT,.22,'#4e6473');
   if(stagger)for(let v=start;v<verts.length/vertexStride;v++)delays.push(p.delay);
  }
  return stagger?delays:undefined;
 }
 function hoardingAnimating(){for(const site of hoardingMeshes.values())if(site.wallTime!==site.target)return true;return false}
 function closedBuildingBarriers(b,r){
  // Entrance safety barricade remains separate from the animated perimeter.
  const start=r?.lane?.pts[0];
  if(start&&r.entryKey>=0){
   const entry=ParkModel.tilePosition(r.entryKey);
   maintenanceBarrier(start.x,start.z,1.85,Math.abs(start.x-(entry.x*2+1))>Math.abs(start.z-(entry.z*2+1)));
  }else{
   const p=ParkModel.buildingPorts(b).find(port=>port.role==='entrance');
   if(p)maintenanceBarrier(p.x*2+1,p.z*2+1,1.75,!!p.dx);
  }
 }
 function contactPatch(x,z,rx,rz,weight){
  for(const [u,v] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){
   // Colour channels carry local coordinates and signed rectangular/round weight.
   verts.push(x+u*rx,.174,z+v*rz,u,v,weight,0,1,0,1);
  }
 }
 function staticContact(builds,parcels,high){
  const M=ParkModel,rim=high?.86:.68;
  const trees=new Set(M.catalogue.scenery.groups.find(group=>group.key==='trees').ids);
  perimeter(M.boundary({parcels}),rim);
  for(const b of builds){
   const item=M.items[b.id];
   if(!item||item.cat==='paths'||M.constructing(b))continue;
   const f=M.footprint(b.id,b.x,b.z,b.rot),scenery=item.cat==='scenery';
   const x=(f.x+f.w/2)*M.TILE,z=(f.z+f.h/2)*M.TILE;
   if(scenery&&trees.has(b.id))contactPatch(x,z,rim*1.2,rim*1.2,-.88);
   else if(!scenery)contactPatch(x,z,f.w*M.TILE/2+rim,f.h*M.TILE/2+rim,.94);
   else if(high)contactPatch(x,z,f.w*M.TILE/2+.24,f.h*M.TILE/2+.24,-.58);
  }
 }
 function guestContact(guests,high){
  for(const g of guests){
   if(!visibleGuest(g)||g.stage==='riding'||g.shopSeat!=null||(g.y??0)>.45)continue;
   const reach=(g.scale??1)*(high?.50:.36);
   contactPatch(g.x,g.z,reach,reach*.76,-.74);
  }
 }
 function waterAnimating(){return !!waterMesh?.count}
 function draw(menu,angle,quality,builds=[],ghost=null,showGrid=false,revision=0,fx=null,guests=[],animate=true,rides=new Map(),selection=null,minutes=720,vehicles=[],parcels=[],landTool=false,carnivals=null,placementMotion=animate,dynamicShadows=false,graphics=null){triangles=0;drawCalls=0;resize(quality);if(gl.isContextLost())return;const lighting=daylight(menu?720:minutes),sun=sunlight(menu?720:minutes,graphics?.sunBearing??0);
 const directional=lightingSupported&&graphics?.directionalSunlight===true;
 const reflection=lightingSupported&&(graphics?.reflections??0)>0?(graphics.reflections===2?.92:.48)*(graphics.reflectionStrength??.65):0;
 const ground=!menu&&graphicsSupport.ground&&graphics?.groundDetail&&prepareGroundTexture()?graphics.groundDetail:0;
 const contact=shadowSupported&&!menu?(graphics?.contactOcclusion??0):0;
 gl.uniform1f(loc.uContact,0);
 gl.uniform3f(loc.uAmbient,...lighting.ambient);
 if(lightingSupported){
  gl.uniform1f(loc.uSunEnabled,directional?1:0);
  gl.uniform1f(loc.uReflections,reflection);
  gl.uniform1f(loc.uGroundDetail,ground);
  gl.uniform1f(loc.uGroundPixels,size.h/(2*camera.span));
  gl.uniform1f(loc.uSoftDiffuse,graphics?.softDiffuse?1:0);
  gl.uniform1f(loc.uSkyFill,graphics?.ambientFill??1);
  gl.uniform4f(loc.uSunLight,...sun.direction,sun.day*(graphics?.sunIntensity??.75));
 }gl.clearColor(.09,.15,.25,lighting.night*.86);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const a=size.w/size.h,yaw=menu?.58:camera.yaw,el=menu?.67:elev,c=Math.cos(yaw),s=Math.sin(yaw),ce=Math.cos(el),se=Math.sin(el);
 gl.uniform3f(loc.uRight,c,0,-s);gl.uniform3f(loc.uUp,-s*se,ce,-c*se);gl.uniform3f(loc.uForward,s*ce,se,c*ce);gl.uniform3f(loc.uCenter,menu?14:camera.x,menu?2:0,menu?14:camera.z);const span=menu?Math.max(a>1.15?21:19,23/a):camera.span;gl.uniform2f(loc.uScale,1/(span*a),1/span);gl.uniform2f(loc.uOffset,menu&&a>1.15?.35:0,menu&&a<=1.15?.43:0);
 function mesh(m,angle=0,progress=-1,spin=0,pivot=[0,0],tint=0,pose=null,motion=1,wallClear=-1){if(!m||!m.count)return;gl.uniform1f(loc.uWallClear,wallClear);gl.uniform1f(loc.uTrain,pose?1:0);if(pose){gl.uniform3f(loc.uTrainPosition,pose.x,pose.y,pose.z);gl.uniform3f(loc.uTrainSide,...pose.side);gl.uniform3f(loc.uTrainUp,...pose.up);gl.uniform3f(loc.uTrainForward,...pose.forward);}gl.uniform1f(loc.uSelected,tint);gl.uniform1f(loc.uRideAngle,spin);gl.uniform2f(loc.uRidePivot,pivot[0],pivot[1]);triangles+=m.count/3;gl.uniform1f(loc.uAngle,angle);gl.uniform1f(loc.uBuildProgress,progress);gl.uniform1f(loc.uBuildMotion,motion);gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);gl.enableVertexAttribArray(loc.aPos);gl.vertexAttribPointer(loc.aPos,3,gl.FLOAT,false,vertexBytes,0);gl.enableVertexAttribArray(loc.aColor);gl.vertexAttribPointer(loc.aColor,3,gl.FLOAT,false,vertexBytes,12);if(lightingSupported){gl.enableVertexAttribArray(loc.aNormalShade);gl.vertexAttribPointer(loc.aNormalShade,4,gl.UNSIGNED_BYTE,true,vertexBytes,24)}if(m.delayBuffer){gl.bindBuffer(gl.ARRAY_BUFFER,m.delayBuffer);gl.enableVertexAttribArray(loc.aDelay);gl.vertexAttribPointer(loc.aDelay,1,gl.FLOAT,false,4,0)}else{gl.disableVertexAttribArray(loc.aDelay);gl.vertexAttrib1f(loc.aDelay,0)}gl.drawArrays(gl.TRIANGLES,0,m.count);drawCalls++}
 function overlay(m){
  if(directional)gl.uniform1f(loc.uSunEnabled,0);
  if(reflection)gl.uniform1f(loc.uReflections,0);
  if(ground)gl.uniform1f(loc.uGroundDetail,0);
  gl.uniform3f(loc.uAmbient,1,1,1);mesh(m);gl.uniform3f(loc.uAmbient,...lighting.ambient);
  if(directional)gl.uniform1f(loc.uSunEnabled,1);
  if(reflection)gl.uniform1f(loc.uReflections,reflection);
  if(ground)gl.uniform1f(loc.uGroundDetail,ground);
 }
 if(menu){guestTemplates.clear();mesh(staticMesh);mesh(spinMesh,angle);return triangles}
 function beginGroundShade(clear){
  if(clear)gl.clear(gl.STENCIL_BUFFER_BIT);
  gl.enable(gl.STENCIL_TEST);
  gl.stencilFunc(gl.EQUAL,0,0xff);
  gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
 }
 function endGroundShade(){
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.disable(gl.STENCIL_TEST);
 }
 function drawContact(ownedKey,projected){
  const strength=(graphics?.contactStrength??.75)*(contact===2?.29:.19)*(1-lighting.night*.48);
  if(!contact||!strength){
   if(contactMesh)releaseBuffer(contactMesh.buffer);
   if(contactGuests)releaseBuffer(contactGuests.buffer);
   contactMesh=contactGuests=contactKey=null;
   return;
  }
  const level=contact===2,key=revision+':'+ownedKey+':'+contact;
  if(contactKey!==key){
   contactKey=key;contactMesh=replace(contactMesh,()=>staticContact(builds,parcels,level));
  }
  if(guests.length)contactGuests=upload(()=>guestContact(guests,level),contactGuests,gl.DYNAMIC_DRAW);
  else if(contactGuests){releaseBuffer(contactGuests.buffer);contactGuests=null}
  // Keep pixels shaded by the sun pass out of the contact pass.
  beginGroundShade(!projected);
  gl.uniform1f(loc.uContact,strength);
  mesh(contactGuests);
  mesh(contactMesh);
  gl.uniform1f(loc.uContact,0);
  endGroundShade();
 }
 // Project existing silhouettes once per pixel. A stencil mask keeps the
 // overlapping triangles of each object from repeatedly darkening the ground.
 function drawSunShadows(ownedKey){
  if(!dynamicShadows||!shadowSupported){
   if(boundaryShadowMesh){releaseBuffer(boundaryShadowMesh.buffer);boundaryShadowMesh=null;boundaryShadowKey=null}
   return;
  }
  const shadow=sun.shadow;
  if(!shadow.alpha)return;
  if(boundaryShadowKey!==ownedKey){
   boundaryShadowKey=ownedKey;
   boundaryShadowMesh=replace(boundaryShadowMesh,()=>{gate();perimeter(ParkModel.boundary({parcels}))});
  }
  beginGroundShade(true);
  gl.uniform3f(loc.uShadow,shadow.x,shadow.z,shadow.alpha);
  mesh(boundaryShadowMesh);
  mesh(buildMesh);
  mesh(selectedMesh);
  gl.uniform3f(loc.uShadow,0,0,0);
  endGroundShade();
  return true;
 }
 const ownedKey=parcels.map(p=>p.x+':'+p.z).join(',');
 if(landKey!==ownedKey){
  landKey=ownedKey;
  landMesh=replace(landMesh,()=>land(parcels));
  gridMesh=replace(gridMesh,()=>grid(parcels));
 }
 const availableKey=landTool?ownedKey+'+':'';
 if(plotKey!==availableKey){
  plotKey=availableKey;
  plotMesh=replace(plotMesh,()=>{if(landTool)for(const p of ParkModel.availableLand({parcels}))plotOutline(p,'#83cbb0')});
 }
 if(rideKey!==revision){for(const m of rideMeshes.values())releaseBuffer(m.buffer);rideMeshes=new Map();for(const b of builds)if(ParkModel.items[b.id]?.ride&&ParkModel.items[b.id].ride.operational!==false&&ParkModel.items[b.id].ride.spinRate)rideMeshes.set(ParkModel.ownerKey(b),upload(()=>ridePart(b)));rideKey=revision}
 for(const [b,parts] of constructionMeshes)if(!ParkModel.constructing(b)||!builds.includes(b)){
  for(const m of Object.values(parts)){releaseBuffer(m.buffer);if(m.delayBuffer)releaseBuffer(m.delayBuffer)}
  constructionMeshes.delete(b);
 }
 const park={builds};
 const selectedKey=selection?selection.id+':'+ParkModel.ownerKey(selection):'';const keyBuild=revision+':'+(fx?fx.id:'static')+':'+selectedKey;
 if(buildKey!==keyBuild){
 prepareQueues(builds,rides);accessMesh=replace(accessMesh,()=>{for(const b of builds)for(const p of ParkModel.buildingPorts(b))accessArrow(p)});
 const pending=new Set(fx?fx.tiles:[]),map=ParkModel.occupancy({builds});
 const paths=new Set(builds.filter(b=>ParkModel.publicPath(b.id)).map(ParkModel.tileKey));
 buildMesh=replace(buildMesh,()=>{builds.forEach(b=>{
  if(!pending.has(b)&&b!==selection&&!ParkModel.constructing(b))object(b,ParkModel.shopPaving(park,b,map),ParkModel.sceneryPaving(park,b,map));
  if(b.route)channel(rides.get(ParkModel.ownerKey(b))?.track||ParkModel.trackLine(b,paths),null,map);
  accessAprons(b,builds,map);
 })});
 if(fx){fxMesh=replace(fxMesh,()=>{const delays=[];for(let index=0;index<fx.tiles.length;index++){const b=fx.tiles[index],before=verts.length/vertexStride;object(b);const delay=fx.delays[index];for(let i=before;i<verts.length/vertexStride;i++)delays.push(delay)}return delays})}
 else if(fxMesh){releaseBuffer(fxMesh.buffer);releaseBuffer(fxMesh.delayBuffer);fxMesh=null}
 buildKey=keyBuild;
 }
 if(waterKey!==revision){
  waterKey=revision;const paths=new Set(builds.filter(b=>ParkModel.publicPath(b.id)).map(ParkModel.tileKey));
  waterMesh=replace(waterMesh,()=>{const distances=[];for(const b of builds)if(b.route){const line=rides.get(ParkModel.ownerKey(b))?.track||ParkModel.trackLine(b,paths);distances.push(...waterFlow(line))}return distances});
 }
 const sk=revision+':'+selectedKey;if(selectionKey!==sk){selectedMesh=replace(selectedMesh,()=>{if(selection&&!ParkModel.constructing(selection))object(selection,ParkModel.shopPaving(park,selection,ParkModel.occupancy(park)),ParkModel.sceneryPaving(park,selection,ParkModel.occupancy(park)))});selectionOutline=replace(selectionOutline,()=>{if(selection)selectOutline(selection)});selectionKey=sk}
 if(barrierRevision!==revision){
  barrierRevision=revision;barrierCandidates=builds.filter(b=>ParkModel.items[b.id].cat!=='paths');
 }
 const closed=barrierCandidates.filter(b=>ParkModel.isDown(b)&&['closed','broken','hazard'].includes(ParkModel.buildingState(b,rides.get(ParkModel.ownerKey(b))||carnivals?.get(ParkModel.ownerKey(b)))));
 const closedSet=new Set(closed),nextBarrierKey=revision+':'+closed.map(ParkModel.ownerKey).join(',');
 if(barrierKey!==nextBarrierKey){
  barrierKey=nextBarrierKey;
  barrierMesh=replace(barrierMesh,()=>{for(const b of closed)closedBuildingBarriers(b,rides.get(ParkModel.ownerKey(b)))});
 }
 // One cached, reversible perimeter animation for construction, setup and closure.
 // wallTime is the existing sink shader's timeline: 0 = up; HOARD_CLEAR = hidden.
 // The rise runs that timeline backwards, faster, and reversals never jump.
 const liveBuilds=new Set(barrierCandidates);
 const needsHoarding=b=>ParkModel.constructing(b)||(!!ParkModel.items[b.id]?.ride&&rides.get(ParkModel.ownerKey(b))?.ready===false);
 const releaseHoarding=site=>{releaseBuffer(site.mesh.buffer);if(site.mesh.delayBuffer)releaseBuffer(site.mesh.delayBuffer)};
 for(const [b,site] of hoardingMeshes){
  if(!liveBuilds.has(b)){releaseHoarding(site);hoardingMeshes.delete(b);continue}
  const target=needsHoarding(b)||closedSet.has(b)?0:HOARD_CLEAR;
  const dt=site.target===target?Math.max(0,minutes-site.last):0;
  site.target=target;site.last=minutes;
  const stage=ParkModel.constructionStatus(b,minutes);
  if(!placementMotion)site.wallTime=target;
  else if(stage&&target===0)site.wallTime=HOARD_CLEAR*(1-stage.wallRise);
  else if(target===0)site.wallTime=Math.max(0,site.wallTime-dt*HOARD_CLEAR/ParkModel.HOARD_RISE);
  else site.wallTime=Math.min(HOARD_CLEAR,site.wallTime+dt);
  if(Math.abs(site.wallTime-target)<1e-8)site.wallTime=target;
  if(site.wallTime===HOARD_CLEAR&&target===HOARD_CLEAR){releaseHoarding(site);hoardingMeshes.delete(b)}
 }
 for(const b of barrierCandidates)if((needsHoarding(b)||closedSet.has(b))&&!hoardingMeshes.has(b)){
  const stage=ParkModel.constructionStatus(b,minutes);
  const wallTime=!placementMotion?0:stage?HOARD_CLEAR*(1-stage.wallRise):HOARD_CLEAR;
  hoardingMeshes.set(b,{mesh:upload(()=>hoarding(b,true)),wallTime,target:0,last:minutes});
 }
 const animated=carnivals?[...carnivals.values()].filter(g=>(g.time>0&&g.players.length)||g.flash>0):[];
 const nextCarnivalKey=animated.length?revision+':'+animate+':'+animated.map(g=>
  g.id+'/'+g.sessions+'/'+Math.floor(g.time*12)+'/'+Math.ceil(g.flash*12)).join(','):'';
 if(carnivalKey!==nextCarnivalKey){
  carnivalKey=nextCarnivalKey;
  carnivalMesh=replace(carnivalMesh,()=>{for(const game of animated)carnivalEffects(game,animate)});
 }
 const key=ghost?JSON.stringify(ghost):'';if(ghostKey!==key){ghostMesh=replace(ghostMesh,()=>makeGhost(ghost));ghostKey=key}
 mesh(landMesh);if(landTool)mesh(plotMesh);for(const v of vehicles){const a=v.heading||0,si=Math.sin(a),co=Math.cos(a);mesh(v.type==='coach'?coachMesh:carMeshes[v.color%carMeshes.length],0,-1,0,[0,0],0,{x:v.x,y:.09,z:v.z,side:[co,0,-si],up:[0,1,0],forward:[si,0,co]})}if(showGrid){overlay(gridMesh)}mesh(buildMesh);mesh(selectedMesh,0,-1,0,[0,0],.20);drawContact(ownedKey,drawSunShadows(ownedKey));if(animate&&waterMesh?.count){gl.uniform1f(loc.uWaterFlow,1);gl.uniform1f(loc.uWaterTime,(minutes*.8)%2.6);mesh(waterMesh);gl.uniform1f(loc.uWaterFlow,0)}mesh(barrierMesh);for(const site of hoardingMeshes.values())mesh(site.mesh,0,-1,0,[0,0],0,null,1,site.wallTime===0?-1:site.wallTime);mesh(carnivalMesh);if(selection){overlay(selectionOutline)}for(const b of builds){if(ParkModel.constructing(b)){
  let parts=constructionMeshes.get(b);
  if(!parts){
   const paving=ParkModel.shopPaving(park,b,ParkModel.occupancy(park));
   parts={station:upload(()=>object(b,paving,null,'station'))};
   if(b.id==='coaster'||['shop','office','assembly'].includes(ParkModel.items[b.id]?.construction?.style)){
    parts.site=upload(()=>object(b,null,null,'site'));
    parts.track=upload(()=>object(b,null,null,'track'));
   }
   constructionMeshes.set(b,parts);
  }
  const stage=ParkModel.constructionStatus(b,minutes)||{wallRise:1,shell:1,finish:1};
  const lift=stage.shell*stage.shell*(3-2*stage.shell);
  if(stage.shell<1)mesh(parts.site);
  if(stage.wallRise>=1&&(placementMotion||stage.shell>=1))mesh(parts.station,0,-1,0,[0,0],b===selection?.20:0,
   {x:0,y:placementMotion?-(ParkModel.items[b.id]?.construction?.lift??(ParkModel.items[b.id]?.construction?.style==='office'?3.45:ParkModel.items[b.id]?.construction?.style==='shop'?2.55:5.4))*(1-lift):0,z:0,side:[1,0,0],up:[0,1,0],forward:[0,0,1]});
  if(stage.finish>0)mesh(parts.track,0,ParkCoaster.placement.progress(stage.finish),0,[0,0],b===selection?.20:0,null,placementMotion?1:0);
  continue;
 }if(!ParkModel.items[b.id]?.ride||ParkModel.items[b.id].ride.operational===false)continue;const id=ParkModel.ownerKey(b),r=rides.get(id),f=ParkModel.footprint(b.id,b.x,b.z,b.rot);if(ParkModel.items[b.id].ride.wheel){const angle=r?.angle||0,tint=b===selection?.20:0;mesh(ferrisRimMeshes.get(b.id),0,-1,0,[0,0],tint,ParkRides.wheelPose(b,angle));for(let i=0;i<ParkModel.items[b.id].ride.wheel.cars;i++)mesh(ferrisCabinMeshes[i%4],0,-1,0,[0,0],tint,ParkRides.wheelPose(b,angle,i));continue}if(b.route){if(r?.track)mesh(boatMesh,0,-1,0,[0,0],b===selection?.20:0,ParkRides.trackPose(r));continue}if(ParkModel.items[b.id].ride.kind==='coaster'){const phase=r?.phase==='running'?r.time/r.def.duration:0;for(let i=0;i<ParkCoaster.cars;i++)mesh(trainMesh,0,-1,0,[0,0],b===selection?.20:0,ParkCoaster.pose(b,i,phase));continue}mesh(rideMeshes.get(id),0,-1,b.rot*Math.PI/2+(r?.angle||0),[(f.x+f.w/2)*2,(f.z+f.h/2)*2],b===selection?.20:0)}if(showGrid){overlay(accessMesh)}if(fx)mesh(fxMesh,0,fx.progress);if(ghost){overlay(ghostMesh)}if(guests.length)mesh(crowd(guests,animate,directional));else guestTemplates.clear();return Math.round(triangles);
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback.hidden=false});canvas.addEventListener('webglcontextrestored',()=>{location.reload()});
 return {draw,resize,fit,overview,entrance,pan,rotate,zoom,focusAt,stepFocus,focusing,cancelFocus,pick,project,hitStructure,preview,daylight,sunShadow,sunlight,groundNoise,graphicsSupport,renderStats,hoardingPanels,hoardingAnimating,waterAnimating,available:true};
})();
