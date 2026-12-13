'use strict';
(function(R){
 function create(canvas,wake){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'high-performance'});if(!gl)throw Error('Hardware-accelerated WebGL is unavailable.');
  const owned=[];let stream=null;
  const dispose=()=>{stream?.dispose();for(const [fn,obj] of owned)gl[fn](obj);owned.length=0;};
  try{
   const src=R.shaders.sources(gl),program=s=>{const p=R.webgl.program(gl,...s);owned.push(['deleteProgram',p]);return p;},scene=program(src.scene),sky=program(src.sky);
   function buffer(vertices){const b=gl.createBuffer();if(!b)throw Error('GPU buffer allocation failed');gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);if(gl.getError()!==gl.NO_ERROR){gl.deleteBuffer(b);throw Error('GPU upload failed');}return b;}
   function record(vertices){return {buffer:buffer(vertices),count:vertices.length/R.mesh.stride,bytes:vertices.byteLength};}
   const cab=record(R.cab.build());owned.push(['deleteBuffer',cab.buffer]);
   const gear={};for(const [id,vertices] of Object.entries({driver:R.steam.wheel(R.steam.spec.driverRadius,12),pilot:R.steam.wheel(R.steam.spec.pilotRadius,8),trail:R.steam.wheel(R.steam.spec.trailRadius,8),rod:R.steam.rods()})){gear[id]=record(vertices);owned.push(['deleteBuffer',gear[id].buffer]);}
   const wiper=record(R.wipers.build());owned.push(['deleteBuffer',wiper.buffer]);
   const glass=record(R.cabInterior.glass());owned.push(['deleteBuffer',glass.buffer]);
   const moving=gl.createBuffer();if(!moving)throw Error('Cab control buffer allocation failed');owned.push(['deleteBuffer',moving]);
   let movingKey='',movingCount=0,movingCapacity=0;
   const quad=buffer(new Float32Array([-1,-1,1,-1,-1,1,1,1]));owned.push(['deleteBuffer',quad]);
   stream=R.stream.create(m=>({...record(m.vertices),x:m.x,z:m.z,lod:m.lod}),m=>gl.deleteBuffer(m.buffer),wake);
   const grass=R.materials.create(gl,'grass');owned.push(['deleteTexture',grass]);
   const gravel=R.materials.create(gl,'gravel');owned.push(['deleteTexture',gravel]);
   const common=['uRight','uUp','uForward','uAspect'],u=R.webgl.uniforms(gl,scene,[...common,'uEye','uOffset','uModel','uGrass','uGravel','uCabLight']),s=R.webgl.uniforms(gl,sky,common);
   const attrs=['aPosition','aNormal','aColor','aKind'].map((n,i)=>({loc:gl.getAttribLocation(scene,n),size:i===3?1:3,offset:i*12})),skyLoc=gl.getAttribLocation(sky,'aPosition');
   const identity=new Float32Array([1,0,0,0,1,0,0,0,1]);
   const stats={triangles:0,drawCalls:0,loaded:0,target:0,bytes:0,lods:[0,0,0]};
   function prepare(camera,train,quality){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),scale=Math.min(quality*Math.min(devicePixelRatio||1,1.25),Math.sqrt(R.config.maxPixels/(w*h)));
    const rw=Math.max(1,Math.floor(w*scale)),rh=Math.max(1,Math.floor(h*scale));
    if(canvas.width!==rw||canvas.height!==rh){canvas.width=rw;canvas.height=rh;}
    R.camera.update(camera,train,rw/rh);stream.tick(camera);return stream.resident.size;
   }
   function draw(camera,train){
    gl.viewport(0,0,canvas.width,canvas.height);stats.triangles=stats.drawCalls=0;stats.lods.fill(0);
    const view=a=>{gl.uniform3fv(a.uRight,camera.right);gl.uniform3fv(a.uUp,camera.up);gl.uniform3fv(a.uForward,camera.forward);gl.uniform1f(a.uAspect,camera.aspect);};
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(scene);view(u);gl.uniform3f(u.uEye,camera.x,camera.y,camera.z);gl.uniform3f(u.uOffset,0,0,0);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,grass);gl.uniform1i(u.uGrass,0);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,gravel);gl.uniform1i(u.uGravel,1);
    for(const a of attrs)gl.enableVertexAttribArray(a.loc);
    function mesh(m){gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);for(const a of attrs)gl.vertexAttribPointer(a.loc,a.size,gl.FLOAT,false,40,a.offset);gl.drawArrays(gl.TRIANGLES,0,m.count);stats.drawCalls++;stats.triangles+=m.count/3;}
    // Opaque cab first; avoid shading landscape behind solid walls.
    const frame=R.route.frame(R.train.pose(train));
    function model(f){gl.uniformMatrix3fv(u.uModel,false,f.basis);gl.uniform3fv(u.uOffset,f.origin);}
    gl.uniform1f(u.uCabLight,train.cabLight?1:0);model(frame);mesh(cab);
    // Small dynamic cockpit batch updates only when a displayed value changes.
    const key=R.cabControls.key(train);
    if(key!==movingKey){
     const vertices=R.cabControls.build(train);gl.bindBuffer(gl.ARRAY_BUFFER,moving);
     if(vertices.byteLength>movingCapacity){movingCapacity=2**Math.ceil(Math.log2(vertices.byteLength));gl.bufferData(gl.ARRAY_BUFFER,movingCapacity,gl.DYNAMIC_DRAW);}
     gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices);movingCount=vertices.length/R.mesh.stride;movingKey=key;
    }
    if(movingCount)mesh({buffer:moving,count:movingCount});
    // Wiper meshes remain static on the GPU; only the two model transforms change.
    gl.uniform1f(u.uCabLight,0);
    for(const f of R.wipers.frames(frame,train)){model(f);mesh(wiper);}
    if(camera.mode!=='cab'&&Math.hypot(camera.x-frame.origin[0],camera.y-frame.origin[1],camera.z-frame.origin[2])<R.config.far+15){for(const g of R.steam.frames(frame,train)){model(g.frame);mesh(gear[g.type]);}}
    gl.uniform3f(u.uOffset,0,0,0);gl.uniformMatrix3fv(u.uModel,false,identity);
    for(const m of stream.resident.values()){stats.lods[m.lod]++;if(R.camera.visible(camera,m.x,m.z))mesh(m);}
    for(const a of attrs)gl.disableVertexAttribArray(a.loc);
    gl.depthMask(false);gl.depthFunc(gl.LEQUAL);gl.useProgram(sky);view(s);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(skyLoc);gl.vertexAttribPointer(skyLoc,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(skyLoc);stats.drawCalls++;
    // Draw translucent glazing after the opaque landscape and sky, with depth testing but no depth writes.
    gl.useProgram(scene);model(frame);for(const a of attrs)gl.enableVertexAttribArray(a.loc);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);mesh(glass);gl.disable(gl.BLEND);
    for(const a of attrs)gl.disableVertexAttribArray(a.loc);gl.depthMask(true);
    stats.loaded=stream.resident.size;stats.target=stream.target;stats.bytes=stream.bytes;return stats;
   }
   return {prepare,draw,stream,dispose};
  }catch(e){dispose();throw e;}
 }
 R.renderer={create};
})(globalThis.Rail);
