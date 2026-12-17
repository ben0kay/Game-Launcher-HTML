'use strict';
const HospitalScene=(()=>{
 const M=HospitalModel,A=HospitalAssets,L=HospitalLand,canvas=document.getElementById('world'),ctx=canvas.getContext('2d');
 const ground=document.createElement('canvas'),gc=ground.getContext('2d');
 let vw=1,vh=1,ratio=1,scale=1,panX=0,panY=0,groundKey='',g=ctx,previewOrigin=null;
 const tw=44,th=24;
 function fit(land=false){const b=land?L.world:L.owned;scale=Math.max(.12,Math.min(1.45,(vw-34)/((b.w+b.h)*tw/2),(vh-190)/((b.w+b.h)*th/2+70)));panX=0;panY=0}
 function resize(q=1){vw=canvas.clientWidth;vh=canvas.clientHeight;ratio=Math.max(.5,Math.min(2,(devicePixelRatio||1)*q));canvas.width=Math.max(1,Math.round(vw*ratio));canvas.height=Math.max(1,Math.round(vh*ratio));ground.width=canvas.width;ground.height=canvas.height;groundKey='';fit()}
 function origin(){if(previewOrigin)return previewOrigin;return [vw/2+panX-(M.W-M.H)*tw*scale/4,vh*.5+panY-(M.W+M.H)*th*scale/4]}
 function pt(x,y,z=0){const [ox,oy]=origin();return [ox+(x-y)*tw*scale/2,oy+(x+y)*th*scale/2-z*scale]}
 function vertex(px,py){const [ox,oy]=origin(),a=(px-ox)/(tw*scale/2),b=(py-oy)/(th*scale/2);return [Math.round((a+b)/2),Math.round((b-a)/2)]}
 function cell(px,py){const [ox,oy]=origin(),a=(px-ox)/(tw*scale/2),b=(py-oy)/(th*scale/2);return [Math.floor((a+b)/2),Math.floor((b-a)/2)]}
 function poly(points,fill,stroke){g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=Math.max(.55,scale*.8);g.stroke()}}
 function tile(x,y,w,h,color,edge,z=0){poly([pt(x,y,z),pt(x+w,y,z),pt(x+w,y+h,z),pt(x,y+h,z)],color,edge)}
 function tone(c,k){const v=parseInt(c.slice(1),16);return '#'+[v>>16&255,v>>8&255,v&255].map(n=>Math.round(Math.max(0,Math.min(255,n*k))).toString(16).padStart(2,'0')).join('')}
 function outline(x,y,w,h,r){r=Math.min(r,w/2,h/2);const p=[];for(const [cx,cy,start] of [[x+r,y+r,Math.PI],[x+w-r,y+r,Math.PI*1.5],[x+w-r,y+h-r,0],[x+r,y+h-r,Math.PI*.5]])for(let i=0;i<=4;i++){let a=start+i*Math.PI/8;p.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return p}
 function extrude(points,z,c,base=0){const bottom=points.map(p=>pt(...p,base)),top=points.map(p=>pt(...p,base+z));for(let i=0;i<points.length;i++){const j=(i+1)%points.length,dx=points[j][0]-points[i][0],dy=points[j][1]-points[i][1];if(dx-dy>=-1e-8)continue;poly([bottom[i],bottom[j],top[j],top[i]],tone(c,.75+.12*Math.abs(dx)/(Math.hypot(dx,dy)||1)))}poly(top,c,tone(c,1.12))}
 function rounded(x,y,w,h,z,c,base=0,r=.13){extrude(outline(x,y,w,h,r),z,c,base)}
 function cylinder(x,y,w,h,z,c,base=0){const p=Array.from({length:20},(_,i)=>{const a=i*Math.PI/10;return [x+w/2+Math.cos(a)*w/2,y+h/2+Math.sin(a)*h/2]});extrude(p,z,c,base)}
 function shadow(x,y,w,h,alpha=.18){const p=pt(x+w/2+.12,y+h/2+.12);g.beginPath();g.ellipse(p[0],p[1],Math.max(1,(w+h)*tw*scale*.24),Math.max(1,(w+h)*th*scale*.2),0,0,Math.PI*2);g.fillStyle='rgba(24,54,45,'+alpha+')';g.fill()}
 function ball(x,y,w,h,z,c,base=0){const p=pt(x+w/2,y+h/2,base+z*.55),rx=Math.max(1,(w+h)*tw*scale*.22),ry=Math.max(1,z*scale*.62);const grad=g.createRadialGradient(p[0]-rx*.35,p[1]-ry*.42,0,p[0],p[1],Math.max(rx,ry));grad.addColorStop(0,tone(c,1.3));grad.addColorStop(.55,c);grad.addColorStop(1,tone(c,.67));g.fillStyle=grad;g.beginPath();g.ellipse(p[0],p[1],rx,ry,0,0,Math.PI*2);g.fill()}
 function text(t,x,y,z=0,color='#234651',size=11){if(scale<.45)return;const [a,b]=pt(x,y,z);g.fillStyle=color;g.font='600 '+Math.max(8,size*scale)+'px system-ui';g.textAlign='center';g.fillText(t,a,b)}
 function visible(x,y,pad=80){const p=pt(x,y);return p[0]>-pad&&p[0]<vw+pad&&p[1]>-pad&&p[1]<vh+pad}
 function groundDraw(grid){const key=[vw,vh,ratio,scale,panX,panY,grid].join('|');if(key===groundKey)return;groundKey=key;g=gc;g.setTransform(ratio,0,0,ratio,0,0);const sky=g.createLinearGradient(0,0,0,vh);sky.addColorStop(0,'#79b96a');sky.addColorStop(1,'#5b9d54');g.fillStyle=sky;g.fillRect(0,0,vw,vh);const b=L.world,o=L.owned,r=L.road;tile(b.x,b.y,b.w,b.h,'#83bd54');
 // Continuous noise patches, drawn at coarse detail when zoomed out. No random flicker.
 const step=scale<.38?3:1;
 for(let y=b.y;y<b.y+b.h;y+=step)for(let x=b.x;x<b.x+b.w;x+=step){if(!visible(x,y,step*tw*scale+50))continue;const n=L.grass(x+.5,y+.5),c='hsl('+Math.round(91+n*20)+' '+Math.round(45+n*16)+'% '+Math.round(40+n*15)+'%)';tile(x,y,Math.min(step,b.x+b.w-x)+.015,Math.min(step,b.y+b.h-y)+.015,c)}
 // Organic tuft clusters are outside the clinic and road, deterministic and view-culled.
 if(scale>=.38)for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){if(L.contains(o,x,y)||L.contains(r,x,y)||!visible(x,y)||L.hash(x,y,4)>.56)continue;const n=L.grass(x,y),count=scale<.7?2:4;for(let i=0;i<count;i++){const u=x+.13+L.hash(x,y,10+i)*.7,v=y+.13+L.hash(x,y,20+i)*.7,p=pt(u,v),h=(3+L.hash(x,y,30+i)*7)*scale;g.strokeStyle=n>.5?'#4a943b88':'#a2d775aa';g.lineWidth=Math.max(.6,scale*.85);g.lineCap='round';g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(p[0]-h*.16,p[1]-h*.55,p[0]-h*.4,p[1]-h);g.moveTo(p[0],p[1]);g.quadraticCurveTo(p[0]+h*.24,p[1]-h*.5,p[0]+h*.55,p[1]-h*.75);g.stroke()}}
 // Access road and pale walkway continue through the expanded grounds.
 tile(7,M.H,10,b.y+b.h-M.H,'#9ea99d');tile(7.25,M.H,9.5,b.y+b.h-M.H,'#7a9092');tile(r.x,r.y,r.w,r.h,'#dce1ce');for(let y=M.H+1;y<b.y+b.h;y+=2){tile(8,y,.14,.85,'#e8e4ca');tile(15.85,y,.14,.85,'#e8e4ca')}
 tile(-.45,-.45,M.W+.9,M.H+.9,'#4a773f');tile(-.15,-.15,M.W+.3,M.H+.3,'#aebeb0');tile(0,0,M.W,M.H,'#dce6dc');
 for(let y=0;y<M.H;y++)for(let x=0;x<M.W;x++){const c=M.reserved(x,y)?((x+y)%2?'#e8f1e5':'#f3f5e9'):((x+y)%2?'#d1e0db':'#dce8e1');tile(x,y,1,1,c,grid?'#91aaa1':'#ffffff25')}
 g=ctx;
 }
 function wall(x,y,w,h,height=38){rounded(x,y,w,h,height,'#e8f2e7',0,.08);rounded(x-.025,y-.025,w+.05,h+.05,4,'#badbd0',height,.08)}
 function backWalls(){wall(0,0,M.W,.22,42);wall(0,0,.22,M.H,42);for(let x=2;x<M.W-1;x+=4){rounded(x,.23,1.65,.10,19,'#86c9d5',13,.04);rounded(x+.74,.33,.09,.04,19,'#e7f2eb',13,.02)}for(let y=2;y<M.H-1;y+=4){rounded(.23,y,.10,1.65,19,'#86c9d5',13,.04);rounded(.33,y+.74,.04,.09,19,'#e7f2eb',13,.02)}}
 function frontWalls(){wall(M.W-.22,0,.22,M.H,12);wall(0,M.H-.22,11,.22,12);wall(13,M.H-.22,M.W-13,.22,12);rounded(10.62,M.H-.28,.33,.55,43,'#49a8a2');rounded(13.05,M.H-.28,.33,.55,43,'#49a8a2');rounded(10.52,M.H-.42,2.95,.78,10,'#e8f8e9',40,.18);text('✚',12,M.H+.03,48,'#237a79',22);text('MAIN ENTRANCE',12,M.H+1.5,0,'#365c50',13)}
 function part(o,p){const x=o.x+p.x,y=o.y+p.y,b=p.base||0;if(p.kind==='ball')ball(x,y,p.w,p.h,p.z,p.color,b);else if(p.kind==='cylinder')cylinder(x,y,p.w,p.h,p.z,p.color,b);else rounded(x,y,p.w,p.h,p.z,p.color,b,p.radius??.1)}
 function drawParts(o,parts){for(const p of parts)if(!p.base&&p.kind!=='ball')shadow(o.x+p.x,o.y+p.y,p.w,p.h,.11);for(const p of parts)part(o,p)}
 function drawAsset(o){const a=A.types[o.key];drawParts(o,a.parts.map(p=>A.orient(a,p,o.rot)))} 
 // Render a local, isolated thumbnail with the same primitives and rotation as the world.
 // No camera, ground cache, game state or persistent canvas ownership is changed.
 function preview(target,a,rot=0){
  const context=target.getContext('2d');if(!context)return false;
  const prevG=g,prevScale=scale,prevOrigin=previewOrigin;
  const w=rot%2?a.h:a.w,h=rot%2?a.w:a.h,room=a.family==='room';
  const parts=room?[]:a.parts.map(p=>A.orient(a,p,rot));
  const z=room?40:Math.max(0,...parts.map(p=>p.z+(p.base||0)));
  const x=room?1:0,y=x,pad=12;
  try{
   g=context;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,target.width,target.height);
   scale=Math.min((target.width-pad*2)/((w+h)*tw/2+8),(target.height-pad*2)/((w+h)*th/2+z+8));
   previewOrigin=[target.width/2-(w-h)*tw*scale/4-(x-y)*tw*scale/2,target.height/2-((w+h)*th/2-z)*scale/2-(x+y)*th*scale/2];
   if(room){
    const vertices=M.rect(x,y,w,h),plan=M.outline(vertices);
    if(plan.error){tile(x,y,w,h,a.color,'#91aaa1');return true;}
    const o={key:a.id,vertices,cells:plan.cells,doors:[]};roomFloor(o);roomWalls(o,false);roomWalls(o,true);
   }else{
    tile(x,y,w,h,'#dce8e1','#91aaa1');drawParts({x,y},parts);
   }
   return true;
  }finally{g=prevG;scale=prevScale;previewOrigin=prevOrigin;}
 }
 function roomFloor(o){const a=A.types[o.key];for(const [x,y] of o.cells)tile(x,y,1,1,a.color,'#ffffff24');}
 function roomWalls(o,front){const p=M.outline(o.vertices);if(p.error)return;const set=new Set(o.cells.map(c=>c.join(',')));for(const [a,b] of p.edges){const [x,y]=a,[u,v]=b,horizontal=y===v,xx=Math.min(x,u),yy=Math.min(y,v);const near=horizontal?set.has(xx+','+(yy-1)):set.has((xx-1)+','+yy);if(near!==front)continue;if(M.outerEdge(a,b))continue;const door=M.doorsOf(o).some(({edge:d})=>((d[0][0]===x&&d[0][1]===y&&d[1][0]===u&&d[1][1]===v)||(d[1][0]===x&&d[1][1]===y&&d[0][0]===u&&d[0][1]===v)));if(door){tile(xx-(horizontal?0:.12),yy-(horizontal?.12:0),horizontal?1:.24,horizontal?.24:1,'#f7d69a','#ae8e62',1);for(const offset of [.02,.86])rounded(xx+(horizontal?offset:0),yy+(horizontal?0:offset),.12,.12,front?10:32,'#459fa1');if(!front)rounded(xx,yy,horizontal?1:.13,horizontal?.13:1,4,'#87c6bd',32);continue}wall(xx,yy,horizontal?1:.13,horizontal?.13:1,front?10:35)}}
 function edgeAt(room,px,py){if(!room)return null;let best=null,dist=Infinity;for(const d of M.doorOptions(room.cells)){const [a,b]=d.edge;for(const z of [0,8,18,30]){const p=pt(...a,z),q=pt(...b,z),dx=q[0]-p[0],dy=q[1]-p[1],t=Math.max(0,Math.min(1,((px-p[0])*dx+(py-p[1])*dy)/(dx*dx+dy*dy||1))),n=Math.hypot(px-p[0]-dx*t,py-p[1]-dy*t)+z*.055;if(n<dist){dist=n;best=d}}}return dist<=Math.max(10,Math.min(22,12*scale))?best:null}
 function draw(s,hover,selected,grid,draft=null,doorPreview=null){if(!ctx||!gc)return;groundDraw(grid);g=ctx;g.setTransform(1,0,0,1,0,0);g.drawImage(ground,0,0);g.setTransform(ratio,0,0,ratio,0,0);backWalls();const rooms=s.objects.filter(M.isRoom),props=s.objects.filter(o=>!M.isRoom(o));for(const o of rooms)roomFloor(o);if(selected&&M.isRoom(selected))for(const [x,y] of selected.cells)tile(x,y,1,1,'#5eece429','#1debe3',1);for(const o of rooms)roomWalls(o,false);for(const o of props.sort((a,b)=>(a.x+a.y)-(b.x+b.y)))drawAsset(o);for(const o of rooms){roomWalls(o,true);const c=o.cells.reduce((a,b)=>b[1]>a[1]?b:a,o.cells[0]);text(A.types[o.key].name,c[0]+.5,c[1]+.7,3,'#284c56',12)}frontWalls();if(selected&&!M.isRoom(selected)){const [w,h]=M.size(selected.key,selected.rot);tile(selected.x,selected.y,w,h,'#5eece42b','#1debe3',2)}if(hover){const [w,h]=M.size(hover.key,hover.rot);tile(hover.x,hover.y,w,h,hover.error?'#ff66765c':'#6bf5b353',hover.error?'#ff5162':'#08f0a3',3)}if(draft){if(draft.plan&&!draft.plan.error)for(const [x,y] of draft.plan.cells)tile(x,y,1,1,'#6bf5b353','#08f0a3',3);const v=draft.vertices;const line=(a,b,c)=>{g.beginPath();g.moveTo(...pt(...a,4));g.lineTo(...pt(...b,4));g.strokeStyle=c;g.lineWidth=3;g.stroke()};for(let i=1;i<v.length;i++)line(v[i-1],v[i],'#55efd6');if(v.length&&draft.cursor&&!draft.closed)line(v.at(-1),draft.cursor,'#f1e4a2');for(const a of v){const p=pt(...a,4);g.beginPath();g.arc(p[0],p[1],4,0,Math.PI*2);g.fillStyle='#f5fff9';g.fill()}if(draft.plan&&!draft.plan.error){const v=draft.plan.vertices;for(let i=draft.vertices.length;i<v.length;i++)line(v[i-1],v[i],'#eacb70')}}if(doorPreview?.door){const [a,b]=doorPreview.door.edge;const p=pt(...a,5),q=pt(...b,5);g.beginPath();g.moveTo(...p);g.lineTo(...q);g.lineWidth=5;g.strokeStyle=doorPreview.error?'#ff5162':doorPreview.existing?'#f5c765':'#08f0a3';g.stroke()}}
 function zoom(f){scale=Math.max(.12,Math.min(2.6,scale*f))}
 function pan(dx,dy){panX+=dx;panY+=dy}
 return {fit,resize,cell,vertex,edgeAt,draw,zoom,pan,preview};
})();