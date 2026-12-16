'use strict';
const ParkOverlays=(()=>{
 function create(geo,ParkModel,visuals,{object,trackGhost,plotOutline}={}){
 const {box,quad,tri}=geo;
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
  const x=(p.x+.5)*2,z=(p.z+.5)*2;
  box(x,.16,z,1.72,.07,1.72,valid?'#e6f5e9':'#ef8e87');
  function arrow(role,offset=0,scale=1){
   const sign=role==='entrance'?-1:1,dx=p.dx*sign,dz=p.dz*sign,nx=-dz,nz=dx,col=role==='entrance'?'#1689cf':'#d84d4d';
   const v=(d,w,y=.32)=>[x+p.dz*offset+dx*d*scale+nx*w*scale,y,z-p.dx*offset+dz*d*scale+nz*w*scale];
   quad(v(-.66,-.15),v(.14,-.15),v(.14,.15),v(-.66,.15),col);
   tri(v(.10,-.48),v(.80,0),v(.10,.48),col);
  }
  if(p.role==='shared'){arrow('entrance',-.42,.72);arrow('exit',.42,.72)}
  else arrow(p.role);
 }
 function selectOutline(b,hover=false){const f=b.mapEntrance?b.f:ParkModel.footprint(b.id,b.x,b.z,b.rot),x=(f.x+f.w/2)*2,z=(f.z+f.h/2)*2,w=f.w*2,d=f.h*2,col=hover?'#a6c9d2':'#76e9ff';
  const thickness=hover?.11:.19,extension=hover?.14:.24,corner=hover?.19:.30;
  for(const side of [-1,1]){box(x,.22,z+side*(d/2+.05),w+extension,.065,thickness,col);box(x+side*(w/2+.05),.22,z,thickness,.065,d+extension,col)}
  for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2]){box(X,.20,Z,corner,hover?.23:.45,corner,col)}
 }
 // Full-height, open selection cage. Coordinates use the rotated footprint
 // and catalogue height; ordinary placement ghosts retain their old style.
 function assignmentOutline(f){
  if(!Number.isFinite(f.height)||f.height<=0){makeGhost({f,ok:true});return}
  const x=(f.x+f.w/2)*2,z=(f.z+f.h/2)*2,pad=.28;
  const w=f.w*2+pad*2,d=f.h*2+pad*2,bottom=.18,top=f.height+.55;
  const t=.22,col='#75ff9a',corner='#c6ffcd';
  for(const y of [bottom,top]){
   for(const s of [-1,1]){
    box(x,y,z+s*d/2,w+t,t,t,col);
    box(x+s*w/2,y,z,t,t,d+t,col);
   }
   for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2])
    box(X,y-.06,Z,.36,t+.12,.36,corner);
  }
  for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2])
   box(X,bottom,Z,t,top-bottom+t,t,col);
 }
 function coasterTrack(sections,color){
  for(const section of sections){
   const {samples,supports}=section;
   for(let i=1;i<samples.length;i++){
    const a=samples[i-1],b=samples[i],length=Math.hypot(b.x-a.x,b.z-a.z)||1;
    const x=(b.z-a.z)*.14/length,z=(a.x-b.x)*.14/length;
    quad([a.x-x,a.y,a.z-z],[b.x-x,b.y,b.z-z],[b.x+x,b.y,b.z+z],[a.x+x,a.y,a.z+z],color);
   }
   for(const p of supports)box((p.minX+p.maxX)/2,p.minY,(p.minZ+p.maxZ)/2,.18,p.maxY-p.minY,.18,color);
  }
 }
 function coasterGhost(g){
  const tile=ParkModel.TILE,color=g.ok?'#45ed93':'#ff655f';
  const cells=new Map();
  for(const p of g.tiles){
   const key=p.x+':'+p.z;
   if(!cells.has(key)||p.support)cells.set(key,p);
  }
  for(const p of cells.values())box((p.x+.5)*tile,.09,(p.z+.5)*tile,
   p.support?tile*.86:tile*.94,.04,p.support?tile*.86:tile*.94,p.support?'#d8bd68':color);
  coasterTrack(g.sections,color);
  for(const [p,marker] of [[g.socket,'#64ddff'],[g.returnSocket,'#ffca65'],[g.point,color]]){
   if(!p)continue;
   box(p.x,p.y,p.z,.45,.32,.45,marker);
   const x=Math.sin(p.yaw),z=Math.cos(p.yaw),slope=Math.sin(p.pitch),run=Math.cos(p.pitch);
   const roll=Math.sin(p.bank??0)*.48,wing=Math.cos(p.bank??0)*.48;
   tri([p.x+z*wing,p.y+.25+roll,p.z-x*wing],
    [p.x+x*1.3*run,p.y+.25+1.3*slope,p.z+z*1.3*run],
    [p.x-z*wing,p.y+.25-roll,p.z+x*wing],marker);
  }
  if(g.point){
   const {x,y,z}=g.point;
   box(x,0,z,.22,y,.22,color);
   box(x,.13,z,g.support.width,.10,g.support.depth,color);
  }
 }
 function makeGhost(g){
  if(g?.coaster){coasterGhost(g.coaster);return}
  if(g?.assignmentFootprints){for(const f of g.assignmentFootprints)assignmentOutline(f);return}
  if(g?.demolition&&g.f){
   const f=g.f;
   box((f.x+f.w/2)*2,.25,(f.z+f.h/2)*2,f.w*2-.1,.045,f.h*2-.1,'#c66d65');
   for(const p of g.extras||[])box((p.x+p.w/2)*2,.22,(p.z+p.h/2)*2,p.w*2,.055,p.h*2,'#e49185');
  }
  if(g?.attachments)for(const child of g.attachments){
   const f=ParkModel.footprint(child.id,child.x,child.z,child.rot);
   makeGhost({f,ok:g.ok,preview:child});
  }
  if(g?.sceneryLine){
   for(const {f,ok} of g.entries)makeGhost({f,ok,ports:[]});
   return;
  }
  if(g?.track){trackGhost(g);return}
  if(g?.land){
   for(const p of g.plots){
    box(p.x*2+3,.06,p.z*2+3,5.7,.013,5.7,g.ok?'#a1e9ba':'#e9a19a');
    plotOutline(p,g.ok?'#35ca9c':'#ee6c6c',.105);
   }
   return;
  }
  if(!g||!g.f)return;
  if(g.preview){
   object(g.preview,g.paving,g.sceneryBase,null,!!ParkModel.items[g.preview.id]?.securityCamera);
   visuals[g.preview.id]?.ghost?.(g.preview);
  }
  const f=g.f,x=(f.x+f.w/2)*2,z=(f.z+f.h/2)*2,w=f.w*2,d=f.h*2,col=g.ok?'#35ca9c':'#ee6c6c';
  const y=.18;
  if(g.queue||g.path){
   const size=g.queue?1.72:1.84;
   for(const p of g.tiles||[])box((p.x+.5)*2,.064,(p.z+.5)*2,size,.05,size,g.ok?'#a1e9ba':'#e9a19a');
  }else if(g.ports){
   for(let Z=f.z;Z<f.z+f.h;Z++)for(let X=f.x;X<f.x+f.w;X++)box(X*2+1,.064,Z*2+1,1.84,.05,1.84,g.ok?'#a1e9ba':'#e9a19a');
  }
  box(x,y,z-d/2+.07,w,.06,.14,col);box(x,y,z+d/2-.07,w,.06,.14,col);
  box(x-w/2+.07,y,z,.14,.06,d,col);box(x+w/2-.07,y,z,.14,.06,d,col);
  for(const X of [x-w/2+.13,x+w/2-.13])for(const Z of [z-d/2+.13,z+d/2-.13])box(X,y,Z,.24,.32,.24,col);
  for(const p of g.ports||[])accessArrow(p,g.ok);
  if(g.shop){
   const {x,z,dx,dz,edge}=g.shop;
   box(x+dx*(edge-.23),.22,z+dz*(edge-.23),dx?.23:3.5,.06,dz?.23:3.5,col);
  }
  if(g.facing)facingArrow(g.facing);
 }
 return {accessArrow,facingArrow,selectOutline,makeGhost,coasterTrack};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkOverlays;
