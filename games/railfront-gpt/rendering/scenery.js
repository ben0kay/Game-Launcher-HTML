'use strict';
(function(R){
 const T=R.terrain;
 const profiles=Object.freeze([{sides:10,rings:3,clusters:5,tiers:6,trunk:8},{sides:7,rings:2,clusters:3,tiers:4,trunk:5},{sides:6,rings:2,clusters:1,tiers:3,trunk:3}]);
 const shade=(c,s)=>c.map(v=>v*s);
 function leaf(m,x,y,z,rx,ry,rz,seed,p,col){
  const rings=[],norms=[],n=p.sides;
  for(let j=1;j<=p.rings;j++){
   const theta=Math.PI*j/(p.rings+1),a=Math.sin(theta),b=Math.cos(theta),row=[],ns=[];
   for(let i=0;i<n;i++){
    const phi=i*2*Math.PI/n+seed*6,jitter=.83+.30*T.hash(i,j,Math.floor(seed*9000));
    const dx=Math.cos(phi)*a,dz=Math.sin(phi)*a;row.push([x+dx*rx*jitter,y+b*ry,z+dz*rz*jitter]);ns.push(R.mesh.unit(dx/rx,b/ry,dz/rz));
   }
   rings.push(row);norms.push(ns);
  }
  for(let i=0;i<n;i++){const k=(i+1)%n; m.tri([x,y+ry,z],rings[0][k],rings[0][i],shade(col,1.08),5,[[0,1,0],norms[0][k],norms[0][i]]);
   for(let j=0;j<rings.length-1;j++)m.quad(rings[j][i],rings[j][k],rings[j+1][k],rings[j+1][i],col,5,[norms[j][i],norms[j][k],norms[j+1][k],norms[j+1][i]]);
   const j=rings.length-1;m.tri(rings[j][i],rings[j][k],[x,y-ry,z],shade(col,.77),5,[norms[j][i],norms[j][k],[0,-1,0]]);
  }
 }
 function broadleaf(m,t,p,col){
  const {x,y,z,h,tone}=t;
  if(p.trunk)m.tube([x,y-.08,z],[x+h*.035,y+h*.74,z],h*.034,h*.012,p.trunk,[.30,.24,.17],4);
  for(let i=0;i<p.clusters;i++){
   const a=i*2.399+tone*5,off=i===0?0:h*(.15+.04*Math.sin(i*3)),cy=y+h*(i===0?.76:.65+.075*Math.sin(i*2.1));
   const px=x+Math.cos(a)*off,pz=z+Math.sin(a)*off,rx=h*(i===0?(p.clusters===1?.29:.24):.19);
   if(p.clusters>1&&i>0)m.tube([x,y+h*.39,z],[px,cy,pz],h*.016,h*.006,5,[.29,.24,.17],4);
   leaf(m,px,cy,pz,rx,h*(i===0?.24:.18),rx*.89,tone+i*.071,p,shade(col,.91+.17*T.hash(i,Math.floor(tone*1000),7)));
  }
 }
 function conifer(m,t,p,col){
  const {x,y,z,h,tone}=t,n=p.sides;
  if(p.trunk)m.tube([x,y-.08,z],[x,y+h*.96,z],h*.025,h*.008,p.trunk,[.29,.22,.15],4);
  for(let l=0;l<p.tiers;l++){
   const q=l/(p.tiers-1),cy=y+h*(.18+q*.65),rad=h*(.25*(1-q)+.035),tip=[x,cy+h*(.28-.10*q),z],a=[],b=[],phase=tone*6+l*.68;
   for(let i=0;i<n;i++){const phi=i*2*Math.PI/n+phase,j=.73+.5*T.hash(i,l,Math.floor(tone*1000));a.push([x+Math.cos(phi)*rad*j,cy+h*.035*T.hash(i,l,11),z+Math.sin(phi)*rad*j]);b.push([x+Math.cos(phi+.1)*rad*.54,cy+h*.075,z+Math.sin(phi+.1)*rad*.54]);}
   for(let i=0;i<n;i++){const j=(i+1)%n,c=shade(col,.87+.21*T.hash(i,l,19));if(p.clusters>1){m.quad(a[i],b[i],b[j],a[j],c,5);m.tri(b[i],tip,b[j],shade(c,1.10),5);}else m.tri(a[i],tip,a[j],c,5);m.tri(a[j],[x,cy+.03,z],a[i],shade(c,.62),5);}
  }
 }
 function append(m,trees,lod){
  const p=profiles[lod];for(const t of trees){const q=t.tone,col=[.16+q*.07,.29+q*.12,.095+q*.045];if(q<.60)broadleaf(m,t,p,col);else conifer(m,t,p,col);}
 }
 // Small non-alpha grass silhouettes near the railway only, not whole-world blades.
 function grass(m,b,lod){
  if(lod!==0||!T.nearRoute(b,28))return;
  const cx=0,cz=Math.floor(b.z0);
  for(let i=0;i<300;i++){
   const side=i%2?1:-1,z=b.z0+T.hash(cx,cz,i*3+1)*(b.z1-b.z0),x=R.route.xAt(-z)+side*(4.2+T.hash(cx,cz,i*3)*22);
   if(x<b.x0||x>=b.x1)continue;
   const y=T.surface(x,z),h=.12+.23*T.hash(cx,cz,i*3+2),angle=T.hash(cx,cz,i+991)*6.283,col=[.23,.38,.12],top=[.39,.49,.19];
   for(let j=0;j<4;j++){const a=angle+j*1.9,dx=Math.cos(a),dz=Math.sin(a),w=.023+j*.004; m.tri([x-dz*w,y,z+dx*w],[x+dz*w,y,z-dx*w],[x+dx*h*.35,y+h*(1-j*.10),z+dz*h*.35],col,5,null,[col,col,top]);}
  }
 }
 R.scenery={append,grass,profiles};
})(globalThis.Rail);
