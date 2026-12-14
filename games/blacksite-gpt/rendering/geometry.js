'use strict';
(function(B){
// Position, outward normal, metric UV, tint, material, emissive.
const stride=13,materials=B.materialContent.ids;
function vertex(out,p,n,uv,c,id,e){out.push(...p,...n,...uv,...c,id,e);}
function quad(out,a,b,c,d,n,tint,id,e,uv){const v=[a,b,c,d],coords=uv||v.map(p=>Math.abs(n[1])>.5?[p[0],p[2]]:Math.abs(n[0])>.5?[p[2],p[1]]:[p[0],p[1]]);for(const i of [0,1,2,0,2,3])vertex(out,v[i],n,coords[i],tint,id,e);}
function box(out,o,c){const x=o.x,y=o.y,z=o.z,a=o.w/2,b=o.h/2,d=o.d/2,id=materials[o.material]??2,e=Number(!!o.emissive);
 const v=[[x-a,y-b,z-d],[x+a,y-b,z-d],[x+a,y+b,z-d],[x-a,y+b,z-d],[x-a,y-b,z+d],[x+a,y-b,z+d],[x+a,y+b,z+d],[x-a,y+b,z+d]];
 for(const [i,j,k,l,n] of [[1,0,3,2,[0,0,-1]],[4,5,6,7,[0,0,1]],[0,4,7,3,[-1,0,0]],[5,1,2,6,[1,0,0]],[3,7,6,2,[0,1,0]],[0,1,5,4,[0,-1,0]]])quad(out,v[i],v[j],v[k],v[l],n,c,id,e);
}
function bevel(out,o,c){const a=o.w/2,b=o.h/2,r=Math.min(o.bevel||.015,a*.45,b*.45),z0=o.z-o.d/2,z1=o.z+o.d/2,id=materials[o.material]??2;
 const xy=[[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]].map(p=>[p[0]+o.x,p[1]+o.y]);
 for(let i=0;i<8;i++){const p=xy[i],q=xy[(i+1)%8],dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy),n=[dy/len,-dx/len,0];quad(out,[p[0],p[1],z0],[q[0],q[1],z0],[q[0],q[1],z1],[p[0],p[1],z1],n,c,id,0,[[Math.abs(dx)>Math.abs(dy)?p[0]:p[1],z0],[Math.abs(dx)>Math.abs(dy)?q[0]:q[1],z0],[Math.abs(dx)>Math.abs(dy)?q[0]:q[1],z1],[Math.abs(dx)>Math.abs(dy)?p[0]:p[1],z1]]);
  for(const [z,nz,rev] of [[z0,-1,true],[z1,1,false]]){const pts=[[o.x,o.y,z],[p[0],p[1],z],[q[0],q[1],z]];for(const k of rev?[0,2,1]:[0,1,2])vertex(out,pts[k],[0,0,nz],pts[k].slice(0,2),c,id,0);}
 }
}
function pipe(out,o,c){const n=16,r=o.w/2,z0=o.z-o.d/2,z1=o.z+o.d/2,id=materials[o.material];
 for(let i=0;i<n;i++){const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,na=[Math.cos(a),Math.sin(a),0],nb=[Math.cos(b),Math.sin(b),0],p=[o.x+r*na[0],o.y+r*na[1]],q=[o.x+r*nb[0],o.y+r*nb[1]],v=[[p[0],p[1],z0],[q[0],q[1],z0],[q[0],q[1],z1],[p[0],p[1],z1]],norm=[na,nb,nb,na],uv=[[r*a,z0],[r*b,z0],[r*b,z1],[r*a,z1]];for(const k of [0,1,2,0,2,3])vertex(out,v[k],norm[k],uv[k],c,id,0);}
}
function room(){const out=[];for(const o of B.room.objects){const c=B.room.colors[o.material];B.detailGeometry.roomObject(out,o,c,{box,bevel,pipe});}return new Float32Array(out);}
function weapon(){return B.detailGeometry.weapon({box,bevel,pipe});}
function flash(){const out=[];box(out,{x:.29,y:-.23,z:-1.065,w:.085,h:.085,d:.17,emissive:true,material:'light'},[1,.76,.28]);box(out,{x:.29,y:-.23,z:-1.10,w:.20,h:.035,d:.09,emissive:true,material:'light'},[1,.91,.58]);return new Float32Array(out);}
B.geometry={stride,box,bevel,pipe,room,weapon,flash};
})(Blacksite);
