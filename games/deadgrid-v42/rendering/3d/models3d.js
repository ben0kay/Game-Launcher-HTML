// Data-driven low-poly interpretations of existing registry paint families.
// All dimensions are in the existing game's world pixels. Collision is never modified.
const dark="#25313a", metal="#53636b";
const tables=new Set(["table","desk","bench","servery","gametable","holotable","micro","hood","diag"]);
const beds=new Set(["medbed","bunk","lounge"]);
const cabinets=new Set(["locker","rack","shelf","cabinet","samplerack","specimen","recycler","dispenser"]);
const screens=new Set(["console","infoboard","notice","shop","stall"]);
export function wall(m,x,y,o,rx,ry,station,glass){
  const h=o.height||46,c=o.cols||[dark,dark,metal],t=station?13:19;
  const horizontal=rx>1||ry<=1, vertical=ry>1||rx<=1;
  if(glass){m.box(x,y,0,64,12,h,"#36576b",0,"#65859a");m.box(x,y,h-3,64,14,4,metal);m.box(x,y,0,64,14,5,metal);return;}
  const panel=(w,d)=>{m.box(x,y,0,w,d,h,c[0],0,c[2]);m.box(x,y,h,w+2,d+2,3,c[1],0,c[2]);};
  if(horizontal)panel(64,t);if(vertical)panel(t,64);
}
export function prop(m,x,y,o,foot){
  const p=o.paint,h=Math.max(4,o.height||20),c=o.cols||[dark,dark,metal],a=o.accent||o.light?.color||"#b6d4da";
  const w=64*(foot||o.foot||.76);
  const box=(z,ww,dd,hh,col=c[0],top=c[2],dx=0,dy=0,ang=0)=>m.box(x+dx,y+dy,z,ww,dd,hh,col,ang,top);
  if(p==="fire"){m.cylinder(x,y,0,w*.36,h,c[0],c[2]);m.gem(x,y,h,8,8,20,"#ffad38");m.gem(x+2,y-2,h+5,4,4,12,"#ffe88b");return;}
  if(p==="lamp"||p==="sconce"){box(0,13,13,3);box(3,5,5,h-9);box(h-6,15,13,9,a);return;}
  if(p==="arch"){for(const dx of [-24,24])box(0,10,13,h,c[0],c[2],dx);box(h-8,58,16,8,c[0]);box(h-9,42,17,3,a,a);return;}
  if(p==="door"||p==="dockdoor"){box(0,61,14,h,c[0]);box(h-5,63,16,5,c[2]);box(h*.65,5,15,4,a);return;}
  if(p==="planter"||p==="grove"){box(0,w,w,8,c[0]);box(8,w*.88,w*.88,3,"#433c2e");for(let i=0;i<5;i++){const dx=Math.cos(i*2.4)*w*.27,dy=Math.sin(i*2.4)*w*.27;m.gem(x+dx,y+dy,10,w*.22,w*.20,h*(.7+i%3*.32),"#518253");}return;}
  if(p==="reactor"||p==="medpod"){m.cylinder(x,y,0,w*.43,7,c[0],c[2]);m.cylinder(x,y,7,w*.33,h-12,a,a);m.cylinder(x,y,h-5,w*.43,5,c[0],c[2]);for(let i=0;i<4;i++){let t=i*Math.PI/2;m.box(x+Math.cos(t)*w*.36,y+Math.sin(t)*w*.36,6,4,4,h-9,c[0]);}return;}
  if(p==="shuttle"||p==="skiff"||o.detail==="car"){
    box(2,w*.95,w*.74,h*.48,c[0]);box(h*.48,w*.6,w*.48,h*.32,c[2]);box(h*.7,w*.38,w*.46,h*.24,"#41677e","#7ca4b4",w*.12,0);
    for(const dy of [-1,1]){box(3,w*.74,w*.18,h*.55,c[1],c[0],0,dy*w*.46);box(h*.45,w*.18,w*.14,3,a,a,-w*.31,dy*w*.46);}
    return;
  }
  if(beds.has(p)){box(0,w*.7,w*.43,5,c[0]);box(5,w,w*.58,7,c[1]);box(12,w*.92,w*.52,5,c[2]);box(17,w*.22,w*.45,3,"#e2e7e5","#f4f6f4",-w*.31,0);return;}
  if(tables.has(p)||p==="chair"){
    for(const dx of [-1,1])for(const dy of [-1,1])box(0,4,4,h*.72,c[1],c[1],dx*w*.37,dy*w*.32);
    box(h*.72,w,w*.82,Math.max(3,h*.28),c[0],c[2]);
    if(p==="chair")box(h*.75,5,w*.82,h*.52,c[0],c[2],-w*.42);
    else if(["desk","micro","hood","holotable","diag"].includes(p)){box(h,w*.5,w*.36,3,a,a);box(h+3,4,w*.30,9,c[0],c[2],-w*.18);}
    else box(h,w*.22,w*.18,3,a,a,w*.15);
    return;
  }
  if(cabinets.has(p)){box(0,w,w*.62,h,c[0]);for(let i=1;i<=3;i++)box(h*i/4,w*.86,3,2,c[2],a,0,w*.32);return;}
  if(screens.has(p)){box(0,w,w*.72,h*.55,c[0]);box(h*.55,w*.82,w*.25,h*.45,c[1],c[2],-w*.16);box(h*.72,w*.62,w*.27,h*.18,a,a,-w*.15);return;}
  if(p==="divider"){box(0,w,5,h,c[0],c[2]);box(h,w,8,3,a,a);return;}
  if(p==="turret"){m.cylinder(x,y,0,w*.35,h*.5,c[0]);box(h*.5,w*.52,w*.48,h*.32);box(h*.7,w*.8,5,5,metal,metal,w*.25);return;}
  // Generic low block keeps unknown registry entries visible without gameplay special cases.
  box(0,w,w*.84,h,c[0],c[2]);box(h*.72,w*.85,w*.88,2,a,a);
}
export function slidingDoor(m,d,o,rx,ry){
  const x=(d.tx+.5)*64,y=(d.ty+.5)*64,h=o.height||46,c=o.cols||[dark,dark,metal];
  const horizontal=rx>=ry;const a=horizontal?0:Math.PI/2;const len=Math.max(1,30*(1-d.open));
  for(const sign of [-1,1]){
    const k=sign*(31-len/2);
    m.box(x+Math.cos(a)*k,y+Math.sin(a)*k,0,len,12,h,c[0],a,c[2]);
    m.box(x+Math.cos(a)*sign*30,y+Math.sin(a)*sign*30,0,4,14,h,metal,a);
  }
  m.box(x,y,h,64,14,3,d.open>.75?"#56dc8b":"#e8aa50",a);
}
function human(m,p,player,holstered){
  const t=p.T||{},coat=player?"#334657":t.coat||"#657384",skin=player?"#c6a58c":t.skin||"#c9a185",trim=player?"#ef8a37":t.trim||"#75c7da";
  const angle=Math.atan2(p.aimWY??0,p.aimWX??1),dx=Math.cos(angle),dy=Math.sin(angle),sx=-dy,sy=dx;
  const wob=p.moving?Math.sin(p.walkPh||0)*4:0;
  for(const k of [-1,1]){
    const x=p.x+sx*k*4,y=p.y+sy*k*4,step=wob*k;
    m.beam(x,y,13,x+dx*step,y+dy*step,3,5,"#252b33");
    m.box(x+dx*step,y+dy*step,0,8,5,4,"#151d24",angle);
    m.beam(p.x+sx*k*8,p.y+sy*k*8,25,x+dx*(player&&!holstered?12:step*.3),y+dy*(player&&!holstered?12:step*.3),16,5,coat);
  }
  m.box(p.x,p.y,12,11,15,16,coat,angle);
  m.box(p.x+dx*5,p.y+dy*5,21,2,12,5,trim,angle);
  m.cylinder(p.x,p.y,28,5.6,9,skin,player?"#657b88":skin,8);
  if(player&&!holstered){m.box(p.x+dx*13,p.y+dy*13,18,19,5,5,"#293138",angle,metal);m.box(p.x+dx*22,p.y+dy*22,19,10,3,3,"#1d252c",angle);}
}
function alien(m,p){
  const t=p.T||{},r=p.r||14,shape=t.shape||"shambler",col=t.color||"#87965a",ch=t.chitin||t.dark||"#503c69",eye=t.eye||"#bfff77";
  const ang=Math.atan2(p.vy??0,p.vx??1),dx=Math.cos(ang),dy=Math.sin(ang),sx=-dy,sy=dx;
  const hover=t.gait==="hover"?5+Math.sin((p.zigT||0)*5)*2:0,orb=shape==="orb",heavy=shape==="bulwark"||shape==="matron",h=r*(orb?1.8:heavy?2.5:2.9),z=hover+3;
  m.gem(p.x,p.y,z,r*(heavy?.95:.68),r*.65,h,col);
  m.gem(p.x+dx*r*.22,p.y+dy*r*.22,z+h*.55,r*.48,r*.43,h*.49,ch);
  const limbs=shape==="stalker"?6:heavy?6:4;
  if(!orb)for(let i=0;i<limbs;i++){
    const k=i%2?1:-1,along=(Math.floor(i/2)-(limbs/4-.5))*r*.55;
    const x=p.x+sx*k*r*.48+dx*along,y=p.y+sy*k*r*.48+dy*along;
    const ex=p.x+sx*k*r*(1+i%3*.15)+dx*along,ey=p.y+sy*k*r*(1+i%3*.15)+dy*along;
    m.beam(x,y,z+h*.57,ex,ey,z+h*.30,Math.max(3,r*.23),ch);
    m.beam(ex,ey,z+h*.30,ex+dx*r*.35,ey+dy*r*.35,hover+1,Math.max(2,r*.15),col);
  }
  if(orb||t.horns||t.fin)for(let i=0;i<5;i++){const a=i*1.26;m.gem(p.x+Math.cos(a)*r*.58,p.y+Math.sin(a)*r*.58,z+h*.45,r*.22,r*.22,h*.65,ch);}
  for(const k of [-1,1])m.gem(p.x+dx*r*.52+sx*k*r*.23,p.y+dy*r*.52+sy*k*r*.23,z+h*.78,r*.12,r*.12,r*.18,eye);
}
export function actors(m,G,visible){
  if(G.player)human(m,G.player,true,G.holstered);
  for(const n of G.npcs||[])if(!n.dead&&visible(n.x,n.y))human(m,n,false,true);
  for(const z of G.zombies||[])if(!z.dead&&visible(z.x,z.y))alien(m,z);
}
