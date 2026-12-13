'use strict';
(function(R){
 // Compact vector-stroke lettering in local cab space; no per-frame textures or DOM labels.
 const glyph={
  C:[[1,1,0,1],[0,1,0,0],[0,0,1,0]],D:[[0,0,0,1],[0,1,.75,1],[.75,1,1,.75],[1,.75,1,.25],[1,.25,.75,0],[.75,0,0,0]],P:[[0,0,0,1],[0,1,1,1],[1,1,1,.5],[1,.5,0,.5]],W:[[0,1,.23,0],[.23,0,.5,.55],[.5,.55,.77,0],[.77,0,1,1]],
  A:[[0,0,.5,1],[.5,1,1,0],[.22,.43,.78,.43]],B:[[0,0,0,1],[0,1,.8,1],[.8,1,1,.75],[1,.75,.8,.5],[.8,.5,0,.5],[.8,.5,1,.25],[1,.25,.8,0],[.8,0,0,0]],
  E:[[1,1,0,1],[0,1,0,0],[0,0,1,0],[0,.5,.8,.5]],G:[[1,.85,.8,1],[.8,1,0,1],[0,1,0,0],[0,0,1,0],[1,0,1,.45],[1,.45,.55,.45]],
  H:[[0,0,0,1],[1,0,1,1],[0,.5,1,.5]],I:[[.5,0,.5,1],[.15,0,.85,0],[.15,1,.85,1]],K:[[0,0,0,1],[0,.48,1,1],[0,.48,1,0]],L:[[0,1,0,0],[0,0,1,0]],
  M:[[0,0,0,1],[0,1,.5,.45],[.5,.45,1,1],[1,1,1,0]],N:[[0,0,0,1],[0,1,1,0],[1,0,1,1]],O:[[0,0,0,1],[0,1,1,1],[1,1,1,0],[1,0,0,0]],
  R:[[0,0,0,1],[0,1,.85,1],[.85,1,1,.75],[1,.75,.85,.5],[.85,.5,0,.5],[.4,.5,1,0]],S:[[1,1,0,1],[0,1,0,.5],[0,.5,1,.5],[1,.5,1,0],[1,0,0,0]],T:[[0,1,1,1],[.5,1,.5,0]],'/':[[0,0,1,1]]
 };
 function text(m,label,x,y,z,h,color=[.78,.80,.72]){
  const w=h*.61,space=w*1.45,thick=h*.045,left=x-(label.length-1)*space/2-w/2;
  for(let i=0;i<label.length;i++)for(const [ax,ay,bx,by] of glyph[label[i]]||[]){
   const a=[left+i*space+ax*w,y+ay*h-h*.5,z],b=[left+i*space+bx*w,y+by*h-h*.5,z],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*thick,ny=dx/l*thick;
   m.quad([a[0]+nx,a[1]+ny,z],[a[0]-nx,a[1]-ny,z],[b[0]-nx,b[1]-ny,z],[b[0]+nx,b[1]+ny,z],color,7);
  }
 }
 // Lettering on horizontal desk plates; positive glyph Y points away from driver.
 function top(m,label,x,y,z,h,color){
  text({quad(a,b,c,d,col,kind){const p=v=>[v[0],y,z-v[1]];m.quad(p(a),p(b),p(c),p(d),col,kind);}},label,x,0,0,h,color);
 }
 R.cabLabels={text,top};
})(globalThis.Rail);
