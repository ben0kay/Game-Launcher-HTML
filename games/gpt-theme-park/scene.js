'use strict';
const ParkScene=(()=>{
 const canvas=document.getElementById('world'),fallback=document.getElementById('world-fallback');
 const {daylight,sunShadow,sunlight,groundNoise}=ParkLighting;
 function unavailable(){return {draw(){},resize(){},fit(){},overview(){},entrance(){},pan(){},rotate(){},zoom(){},pick(){return null},project(){return null},hitStructure(){return null},daylight,sunShadow,sunlight,groundNoise,graphicsSupport:{sunlight:false,shadows:false,reflections:false,contact:false,ground:false},renderStats:()=>({triangles:0,drawCalls:0,bufferBytes:0}),available:false}}
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:true,premultipliedAlpha:false});
 if(!gl){fallback.hidden=false;return unavailable()}
 const shadowSupported=gl.getContextAttributes?.()?.stencil===true;
 const graphicsSupport={sunlight:false,shadows:shadowSupported,reflections:false,contact:shadowSupported,ground:false};
 let lightingSupported=false,drawCalls=0;
 const buffers=ParkMeshBuffers.create(gl);
 const {createBuffer,bufferUpload,releaseBuffer,releaseMesh}=buffers;
 const vertexStride=10,gpuStride=7,vertexBytes=gpuStride*Float32Array.BYTES_PER_ELEMENT;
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
 function renderStats(){return {triangles:Math.round(triangles),drawCalls,bufferBytes:buffers.bufferBytes}}
 let program,staticMesh,spinMesh,landMesh,gridMesh,plotMesh,buildMesh,ghostMesh,fxMesh,visitorMesh,accessMesh,selectedMesh,selectionOutline,carMeshes,coachMesh,loc={},size={w:0,h:0}; let landKey='',plotKey='',buildKey='',ghostKey='',rideKey='',selectionKey='',constructionMeshes=new Map(),triangles=0; let carnivalKey='',carnivalMesh;
 let waterMesh,waterKey=-1;
 let barrierKey='',barrierRevision=-1,barrierCandidates=[],barrierMesh;
 const hoardingMeshes=new Map(),HOARD_HEIGHT=2.65,HOARD_CLEAR=3.2;
 const {makeProgram}=ParkShaders.create(gl,ParkGeometry.materials);
 const lightingPass=ParkLighting.create(gl,loc,graphicsSupport);
 let verts=[];
 const geo=ParkGeometry.create(()=>verts,vertexStride);
 let distantModels=false;
 function updateModelProfile(graphics){
  distantModels=ParkModelDetail.distant(view.span,distantModels);
  const next=ParkModelDetail.profile(distantModels?0:graphics?.modelDetail,graphics?.smoothModels);
  if(geo.getModelProfile()===next)return;
  geo.setModelProfile(next);
  buildKey=selectionKey=ghostKey=null;
  for(const parts of constructionMeshes.values())for(const mesh of Object.values(parts))releaseMesh(mesh);
  constructionMeshes.clear();growthMeshes.clear();
 }
 const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,vertexCount}=geo;
 const treeModels=ParkTreeModels.create(geo),flowerModels=ParkFlowerModels.create(geo,ParkSceneryTools),shrubModels=ParkShrubModels.create(geo,ParkSceneryTools),furnitureModels=ParkFurnitureModels.create(geo,ParkSceneryTools),decorModels=ParkDecorModels.create(geo,ParkSceneryTools);
 const {tree}=treeModels,{flower}=flowerModels,{bench}=furnitureModels,{lamp}=decorModels;
 const sceneryVariants={...treeModels.variants,...flowerModels.variants,...shrubModels.variants,...furnitureModels.variants,...decorModels.variants};
 const {kiosk,models:shopModels}=ParkShopModels.create(geo,ParkModel);
 const {models:facilityModels}=ParkFacilityModels.create(geo,ParkModel);
 const rideMeshes=new Map();
 const ferrisModels=ParkFerrisModels.create(geo,ParkModel,ParkRides);
 const {wheelRim}=ferrisModels;
 const shadowGeometry=ParkShadows.geometry(()=>verts,ParkModel);
 const {contactPatch}=shadowGeometry;
 const {grandEntrance,perimeter}=ParkEntranceModels.create(geo,ParkModel,lamp,flower,contactPatch);
 const {gate}=ParkRoadModels.create(geo,ParkModel,grandEntrance);
 const {parking}=ParkParkingModels.create(geo,ParkModel,lamp);
 const {arrivalGround}=ParkWaterfrontModels.create(geo,ParkModel);
 const {land,grid,plotOutline}=ParkTerrainModels.create(geo,ParkModel,arrivalGround,gate,parking,perimeter);
 const {prepareQueues,queueTile,previewQueue,accessAprons,pavingTile}=ParkPathModels.create(geo,ParkModel);
 const {roadVehicle}=ParkVehicleModels.create(geo);
 const {makeStatic,makeWheel}=ParkTitleDiorama.create(geo,tree,flower,bench,lamp,kiosk,wheelRim);
 const {channel,waterFlow,trackGhost}=ParkCustomTrackModels.create(geo,ParkModel,ParkTrack);
 const visuals=ParkVisualRegistry.create(ParkModel.items,
  {
   queue:{build:({b,x,z})=>queueTile(b,x,z),preview:previewQueue},
   garden:{build:({b,x,z})=>pavingTile(b.id,x,z)},
   plaza:{build:({b,x,z})=>pavingTile(b.id,x,z)}
  },
  ParkSpinnerModels.create(geo,ParkModel),
  ferrisModels.models,
  ParkCoasterModels.create(geo,ParkModel,ParkCoaster),
  ParkSplashModels.create(geo,ParkRides),
  ParkCarnivalModels.create(geo,ParkCarnival),
  shopModels,facilityModels,treeModels.models,flowerModels.models,furnitureModels.models,
  Object.fromEntries(Object.entries(sceneryVariants).map(([id,build])=>[id,{build:({x,z})=>build(id,x,z)}]))
 );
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
 function selectOutline(b){const f=ParkModel.footprint(b.id,b.x,b.z,b.rot),x=(f.x+f.w/2)*2,z=(f.z+f.h/2)*2,w=f.w*2,d=f.h*2,col='#76e9ff';
  for(const side of [-1,1]){box(x,.22,z+side*(d/2+.05),w+.24,.065,.19,col);box(x+side*(w/2+.05),.22,z,.19,.065,d+.24,col)}
  for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2]){box(X,.20,Z,.30,.45,.30,col)}
 }
 function object(b,paving=null,sceneryBase=null,part=null){
 const M=ParkModel,f=M.footprint(b.id,b.x,b.z,b.rot),x=(f.x+f.w/2)*2,z=(f.z+f.h/2)*2;
 if(paving)for(let Z=f.z;Z<f.z+f.h;Z++)for(let X=f.x;X<f.x+f.w;X++)pavingTile(paving,X*2+1,Z*2+1);
 const from=verts.length;
 const item=M.items[b.id];
 const assembly=item.construction?.style==='assembly';
 if(assembly&&part==='site'){box(x,.03,z,f.w*2-.24,.09,f.h*2-.24,'#bcb19a');return}
 const delays=visuals[b.id]?.build({b,item,f,x,z,part,paving});
 if(sceneryBase)for(let i=from;i<verts.length;i+=vertexStride){if(f.w*f.h===1||verts[i+1]>.055)verts[i+1]+=.14}
 if(b.rot&&b.id!=='queue'){const a=b.rot*Math.PI/2,c=Math.cos(a),s=Math.sin(a);for(let i=from;i<verts.length;i+=vertexStride){const X=verts[i]-x,Z=verts[i+2]-z;verts[i]=x+X*c-Z*s;verts[i+2]=z+X*s+Z*c;const nx=verts[i+6],nz=verts[i+8];verts[i+6]=nx*c-nz*s;verts[i+8]=nx*s+nz*c}}
 if(assembly&&part==='track')return Array((verts.length-from)/vertexStride).fill(.12);
 return delays;
 }
 function makeGhost(g){if(g?.demolition&&g.f){const f=g.f;box((f.x+f.w/2)*2,.25,(f.z+f.h/2)*2,f.w*2-.1,.045,f.h*2-.1,'#c66d65');for(const p of g.extras||[]){const x=(p.x+p.w/2)*2,z=(p.z+p.h/2)*2;box(x,.22,z,p.w*2,.055,p.h*2,'#e49185')} }if(g?.track){trackGhost(g);return}if(g?.land){for(const p of g.plots){box(p.x*2+3,.06,p.z*2+3,5.7,.013,5.7,g.ok?'#a1e9ba':'#e9a19a');plotOutline(p,g.ok?'#35ca9c':'#ee6c6c',.105)}return}if(!g||!g.f)return;if(g.preview){object(g.preview,g.paving,g.sceneryBase);visuals[g.preview.id]?.ghost?.(g.preview)}const f=g.f,x=(f.x+f.w/2)*2,z=(f.z+f.h/2)*2,w=f.w*2,d=f.h*2,col=g.ok?'#35ca9c':'#ee6c6c';const y=.18;if(g.queue||g.path){const size=g.queue?1.72:1.84;for(const p of g.tiles||[])box((p.x+.5)*2,.064,(p.z+.5)*2,size,.05,size,g.ok?'#a1e9ba':'#e9a19a')}else if(g.ports){const x0=f.x,z0=f.z,x1=f.x+f.w,z1=f.z+f.h;for(let Z=z0;Z<z1;Z++)for(let X=x0;X<x1;X++)box(X*2+1,.064,Z*2+1,1.84,.05,1.84,g.ok?'#a1e9ba':'#e9a19a')}box(x,y,z-d/2+.07,w,.06,.14,col);box(x,y,z+d/2-.07,w,.06,.14,col);box(x-w/2+.07,y,z,.14,.06,d,col);box(x+w/2-.07,y,z,.14,.06,d,col);for(const X of [x-w/2+.13,x+w/2-.13])for(const Z of [z-d/2+.13,z+d/2-.13])box(X,y,Z,.24,.32,.24,col);for(const p of g.ports||[])accessArrow(p,g.ok);if(g.shop){const {x,z,dx,dz,edge}=g.shop;box(x+dx*(edge-.23),.22,z+dz*(edge-.23),dx?.23:3.5,.06,dz?.23:3.5,col)}if(g.facing)facingArrow(g.facing)}
function upload(make,existing=null,usage=gl.STATIC_DRAW){
 verts=[];const delays=make(),buffer=existing?.buffer??createBuffer(),count=verts.length/vertexStride;
 const packed=new Float32Array(count*gpuStride),bytes=new Uint8Array(packed.buffer);
 for(let i=0,j=0;i<verts.length;i+=vertexStride,j+=gpuStride){
  for(let k=0;k<6;k++)packed[j+k]=verts[i+k];
  writeNormal(bytes,j*4+24,verts[i+6],verts[i+7],verts[i+8],verts[i+9]);
 }
 bufferUpload(buffer,bytes,usage);verts=[];
 const delayBuffer=delays?createBuffer():null;
 if(delayBuffer)bufferUpload(delayBuffer,new Float32Array(delays),gl.STATIC_DRAW);
 return {buffer,count,delayBuffer};
}

 try{
  try{program=makeProgram(true);lightingSupported=true}
  catch(error){console.warn('Park sunlight unavailable:',error);program=makeProgram(false)}
  graphicsSupport.sunlight=graphicsSupport.reflections=graphicsSupport.ground=lightingSupported;
  gl.useProgram(program);for(const key of ['aPos','aColor','aDelay','aNormalShade'])loc[key]=gl.getAttribLocation(program,key);for(const key of ['uRight','uUp','uForward','uCenter','uScale','uOffset','uAngle','uBuildProgress','uBuildMotion','uWallClear','uRidePivot','uRideAngle','uSelected','uTrain','uTrainPosition','uTrainSide','uTrainUp','uTrainForward','uAmbient','uSunEnabled','uSoftDiffuse','uSkyFill','uSunLight','uReflections','uGroundDetail','uGroundPixels','uGroundNoise','uContact','uShadow','uWaterFlow','uWaterTime'])loc[key]=gl.getUniformLocation(program,key);ParkVisualRegistry.prepare(visuals,ParkModel.items,upload);carMeshes=['#d9685c','#518bb7','#e7bc65','#69988b','#d4dce5','#a18bc4'].map(color=>upload(()=>roadVehicle(false,color)));coachMesh=upload(()=>roadVehicle(true,'#4a88a7'));staticMesh=upload(makeStatic);spinMesh=upload(makeWheel);landMesh=upload(land);gridMesh=upload(grid);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)}catch(e){console.warn('Park renderer:',e);fallback.hidden=false;return unavailable()}
 function resize(quality){const phone=window.matchMedia?.('(max-width:760px) and (orientation:portrait)').matches;const ratio=Math.min(window.devicePixelRatio||1,phone?1.25:1.6)*quality;const w=Math.max(1,Math.round(canvas.clientWidth*ratio)),h=Math.max(1,Math.round(canvas.clientHeight*ratio));if(w!==size.w||h!==size.h){canvas.width=w;canvas.height=h;size={w,h};gl.viewport(0,0,w,h)}}
 const view=ParkCamera.create(canvas,ParkModel);
 const {fit,overview,entrance,pan,rotate,zoom,focusAt,stepFocus,focusing,cancelFocus,pick,project,hitStructure}=view;
 // Reuse small low-poly visitor templates; upload one dynamic crowd batch.
 const characterTemplates=ParkCharacterTemplates.create(ParkGeometry,vertexStride);
 const {guestTemplate}=characterTemplates;
 let crowdData=new Float32Array(0),crowdBytes=new Uint8Array(0);
 const visibleGuest=g=>!(g.externalDelay>0)&&(g.stage!=='shopInside'||g.shopSeat!=null)&&g.stage!=='staffResting'&&!g.hidden;
 function crowd(guests,animate,directional){
  guests=guests.filter(visibleGuest);const active=new Set(guests.map(g=>g.id));characterTemplates.prune(active);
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
  if(!visitorMesh)visitorMesh={buffer:createBuffer(),count:0};bufferUpload(visitorMesh.buffer,crowdBytes.subarray(0,count*4),gl.DYNAMIC_DRAW);visitorMesh.count=count/gpuStride;return visitorMesh;
 }
 function preview(b,canvas){if(!b||!canvas)return false;const ctx=canvas.getContext('2d');if(!ctx)return false;const saved=verts,profile=geo.getModelProfile();let data;try{verts=[];geo.setModelProfile(ParkModelDetail.profile());const obj={...b,x:0,z:0,rot:0};object(obj);visuals[b.id]?.preview?.(obj);data=verts;}finally{verts=saved;geo.setModelProfile(profile);}ctx.clearRect(0,0,canvas.width,canvas.height);if(!data.length)return false;const W=canvas.width,H=canvas.height,ang=.58,el=.65,co=Math.cos(ang),si=Math.sin(ang),ce=Math.cos(el),se=Math.sin(el);const pts=[],faces=[];let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;for(let i=0;i<data.length;i+=vertexStride){const x=data[i],y=data[i+1],z=data[i+2],X=x*co-z*si,Y=-x*si*se+y*ce-z*co*se,D=x*si*ce+y*se+z*co*ce;pts.push([X,Y,D]);minX=Math.min(minX,X);maxX=Math.max(maxX,X);minY=Math.min(minY,Y);maxY=Math.max(maxY,Y)}const scale=Math.min((W-20)/Math.max(1,maxX-minX),(H-16)/Math.max(1,maxY-minY));for(let i=0;i<pts.length;i+=3)faces.push([i,(pts[i][2]+pts[i+1][2]+pts[i+2][2])/3]);faces.sort((a,b)=>a[1]-b[1]);ctx.clearRect(0,0,W,H);for(const [i] of faces){const j=i*vertexStride;ctx.fillStyle='rgb('+[data[j+3],data[j+4],data[j+5]].map(v=>Math.round(v*255)).join(',')+')';ctx.beginPath();for(let k=0;k<3;k++){const p=pts[i+k],x=W/2+(p[0]-(minX+maxX)/2)*scale,y=H/2-(p[1]-(minY+maxY)/2)*scale;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.fill()}return true}
 function replace(mesh,make){return buffers.replace(mesh,make,upload)}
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
 const shadowPass=ParkShadows.create(gl,loc,shadowSupported,{
  replace,upload,releaseBuffer,
  staticContact:(builds,parcels,high)=>shadowGeometry.staticContact(builds,parcels,high,perimeter),
  guestContact:(guests,high)=>shadowGeometry.guestContact(guests,high,visibleGuest),
  boundary:parcels=>{gate();perimeter(ParkModel.boundary({parcels}))}
 });
 const growthMeshes=ParkSceneryGrowth.meshes({upload,release:releaseMesh,footprint:ParkModel.footprint,build:b=>object(b)});
 function waterAnimating(){return !!waterMesh?.count}
 function draw(menu,angle,quality,builds=[],ghost=null,showGrid=false,revision=0,fx=null,guests=[],animate=true,rides=new Map(),selection=null,minutes=720,vehicles=[],parcels=[],landTool=false,carnivals=null,placementMotion=animate,dynamicShadows=false,graphics=null,growth=null){triangles=0;drawCalls=0;resize(quality);if(gl.isContextLost())return;const {lighting,sun,directional,reflection,ground}=lightingPass.apply(menu,minutes,graphics,lightingSupported,size.h,view.span);
 const contact=shadowSupported&&!menu?(graphics?.contactOcclusion??0):0;
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);view.applyProjection(gl,loc,menu,size.w,size.h);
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
 if(menu){growthMeshes.clear();characterTemplates.clear();mesh(staticMesh);mesh(spinMesh,angle);return triangles}
 updateModelProfile(graphics);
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
 if(rideKey!==revision){
  for(const m of rideMeshes.values())releaseBuffer(m.buffer);
  rideMeshes.clear();
  for(const b of builds){
   const build=visuals[b.id]?.motion?.build;
   if(build&&ParkModel.items[b.id].ride?.operational!==false)rideMeshes.set(ParkModel.ownerKey(b),upload(()=>build(b)));
  }
  rideKey=revision;
 }
 for(const [b,parts] of constructionMeshes)if(!ParkModel.constructing(b)||!builds.includes(b)){
  for(const m of Object.values(parts))releaseMesh(m);
  constructionMeshes.delete(b);
 }
 const park={builds};
 growthMeshes.sync(growth);
 const growthKey=growth?growth.id:'static',growing=new Set(growth?.entries.map(e=>e.build)||[]);
 const selectedKey=selection?selection.id+':'+ParkModel.ownerKey(selection):'';const keyBuild=revision+':'+(fx?fx.id:'static')+':'+growthKey+':'+selectedKey;
 if(buildKey!==keyBuild){
 prepareQueues(builds,rides);accessMesh=replace(accessMesh,()=>{for(const b of builds)for(const p of ParkModel.buildingPorts(b))accessArrow(p)});
 const pending=new Set(fx?fx.tiles:[]),map=ParkModel.occupancy({builds});
 const paths=new Set(builds.filter(b=>ParkModel.publicPath(b.id)).map(ParkModel.tileKey));
 buildMesh=replace(buildMesh,()=>{builds.forEach(b=>{
  if(!pending.has(b)&&!growing.has(b)&&b!==selection&&!ParkModel.constructing(b))object(b,ParkModel.shopPaving(park,b,map),ParkModel.sceneryPaving(park,b,map));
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
 const sk=revision+':'+growthKey+':'+selectedKey;if(selectionKey!==sk){selectedMesh=replace(selectedMesh,()=>{if(selection&&!growing.has(selection)&&!ParkModel.constructing(selection))object(selection,ParkModel.shopPaving(park,selection,ParkModel.occupancy(park)),ParkModel.sceneryPaving(park,selection,ParkModel.occupancy(park)))});selectionOutline=replace(selectionOutline,()=>{if(selection)selectOutline(selection)});selectionKey=sk}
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
 const releaseHoarding=site=>releaseMesh(site.mesh);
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
  carnivalMesh=replace(carnivalMesh,()=>{for(const game of animated)visuals[game.build?.id]?.effect?.(game,animate)});
 }
 const key=ghost?JSON.stringify(ghost):'';if(ghostKey!==key){ghostMesh=replace(ghostMesh,()=>makeGhost(ghost));ghostKey=key}
 mesh(landMesh);if(landTool)mesh(plotMesh);for(const v of vehicles){const a=v.heading||0,si=Math.sin(a),co=Math.cos(a);mesh(v.type==='coach'?coachMesh:carMeshes[v.color%carMeshes.length],0,-1,0,[0,0],0,{x:v.x,y:.09,z:v.z,side:[co,0,-si],up:[0,1,0],forward:[si,0,co]})}if(showGrid){overlay(gridMesh)}mesh(buildMesh);mesh(selectedMesh,0,-1,0,[0,0],.20);growthMeshes.draw(growth,mesh,selection);shadowPass.drawContact(ownedKey,shadowPass.drawSunShadows(ownedKey,dynamicShadows,sun,parcels,buildMesh,selectedMesh,mesh,()=>growthMeshes.draw(growth,mesh)),graphics,contact,lighting,revision,builds,parcels,guests,mesh);if(animate&&waterMesh?.count){gl.uniform1f(loc.uWaterFlow,1);gl.uniform1f(loc.uWaterTime,(minutes*.8)%2.6);mesh(waterMesh);gl.uniform1f(loc.uWaterFlow,0)}mesh(barrierMesh);for(const site of hoardingMeshes.values())mesh(site.mesh,0,-1,0,[0,0],0,null,1,site.wallTime===0?-1:site.wallTime);mesh(carnivalMesh);if(selection){overlay(selectionOutline)}for(const b of builds){if(ParkModel.constructing(b)){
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
 }
 const motion=visuals[b.id]?.motion;
 if(motion&&ParkModel.items[b.id].ride?.operational!==false){
  const key=ParkModel.ownerKey(b);
  motion.draw(mesh,b,rides.get(key),b===selection?.20:0,motion.build?rideMeshes.get(key):null);
 }
 }if(showGrid){overlay(accessMesh)}if(fx)mesh(fxMesh,0,fx.progress);if(ghost){overlay(ghostMesh)}if(guests.length)mesh(crowd(guests,animate,directional));else characterTemplates.clear();return Math.round(triangles);
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback.hidden=false});canvas.addEventListener('webglcontextrestored',()=>{location.reload()});
 return {draw,resize,fit,overview,entrance,pan,rotate,zoom,focusAt,stepFocus,focusing,cancelFocus,pick,project,hitStructure,preview,daylight,sunShadow,sunlight,groundNoise,graphicsSupport,renderStats,hoardingPanels,hoardingAnimating,waterAnimating,available:true};
})();
