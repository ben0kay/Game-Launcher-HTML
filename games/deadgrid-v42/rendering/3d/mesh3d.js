// World-space triangle batches: x/y on the deck, z is elevation.
// Flat-shaded faces are baked into vertex colors; no per-object draw calls.
const colors = new Map();
function rgb(c) {
  if (colors.has(c)) return colors.get(c);
  const n = /^#[0-9a-f]{6}$/i.test(c || "") ? parseInt(c.slice(1),16) : 0x62717d;
  const a=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]; colors.set(c,a); return a;
}
export class Mesh {
  constructor(){ this.data=[]; }
  clear(){ this.data.length=0; }
  tri(a,b,c,color,light=1){
    const q=rgb(color), r=q[0]*light,g=q[1]*light,k=q[2]*light;
    for(const p of [a,b,c]) this.data.push(p[0],p[1],p[2],r,g,k);
  }
  quad(a,b,c,d,col,light=1){this.tri(a,b,c,col,light);this.tri(a,c,d,col,light);}
  box(x,y,z,w,d,h,col,angle=0,top=col){
    if(w<=0||d<=0||h<=0)return;
    const cs=Math.cos(angle),sn=Math.sin(angle),p=[];
    for(const zz of [z,z+h]) for(const [u,v] of [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]])p.push([x+u*cs-v*sn,y+u*sn+v*cs,zz]);
    this.quad(p[4],p[5],p[6],p[7],top,1);
    for(let i=0;i<4;i++){const j=(i+1)%4;const l=[.66,.78,.86,.55][i];this.quad(p[i],p[j],p[j+4],p[i+4],col,l);}
  }
  cylinder(x,y,z,r,h,col,top=col,n=8,rx=r,ry=r){
    if(r<=0||h<=0)return;
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
      const p=[x+Math.cos(a)*rx,y+Math.sin(a)*ry,z],q=[x+Math.cos(b)*rx,y+Math.sin(b)*ry,z];
      const u=[p[0],p[1],z+h],v=[q[0],q[1],z+h];
      this.quad(p,q,v,u,col,.65+.25*Math.sin(a+.8));this.tri([x,y,z+h],u,v,top);
    }
  }
  gem(x,y,z,rx,ry,h,col){
    const p=[[x-rx,y,z+h*.4],[x,y-ry,z+h*.4],[x+rx,y,z+h*.4],[x,y+ry,z+h*.4]];
    for(let i=0;i<4;i++){let j=(i+1)%4;this.tri(p[i],p[j],[x,y,z+h],col,[.8,1,.88,.65][i]);this.tri(p[j],p[i],[x,y,z],col,.52);}
  }
  beam(x,y,z,ex,ey,ez,width,col){
    const dx=ex-x,dy=ey-y,dz=ez-z,len=Math.hypot(dx,dy,dz);
    if(len<.01)return;
    const pl=Math.hypot(dx,dy)||1,ux=pl===1&&dx===0&&dy===0?width/2:-dy/pl*width/2,uy=pl===1&&dx===0&&dy===0?0:dx/pl*width/2;
    const vx=-(dz/len)*dx/pl*width/2,vy=-(dz/len)*dy/pl*width/2,vz=pl/len*width/2;
    if(Math.hypot(dx,dy)<.01){this.box(x,y,Math.min(z,ez),width,width,Math.abs(dz),col);return;}
    const p=[];for(const [xx,yy,zz] of [[x,y,z],[ex,ey,ez]])for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])p.push([xx+a*ux+b*vx,yy+a*uy+b*vy,zz+b*vz]);
    for(let i=0;i<4;i++){let j=(i+1)%4;this.quad(p[i],p[j],p[j+4],p[i+4],col,[.66,.85,1,.73][i]);}
    this.quad(p[4],p[5],p[6],p[7],col);
  }
}
