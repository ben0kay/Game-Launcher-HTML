'use strict';
(function(F){
// Static faceted steel blade, bronze crossguard, wrapped grip, glove and sleeve.
function build(){
 const b=F.geometry.builder();
 function band(a,c,color){for(let i=0;i<a.length;i++){const j=(i+1)%a.length;b.tri(a[i],c[j],a[j],color);b.tri(a[i],c[i],c[j],color);}}
 function caps(a,c,color){for(let i=1;i<a.length-1;i++){b.tri(a[0],a[i],a[i+1],color);b.tri(c[0],c[i+1],c[i],color);}}
 function ring(y,rx,rz,x=0,z=0,n=8){return Array.from({length:n},(_,i)=>[x+Math.cos(i*2*Math.PI/n)*rx,y,z+Math.sin(i*2*Math.PI/n)*rz]);}
 function solid(y0,y1,rx,rz,color,x=0,z=0,rx1=rx,rz1=rz){const a=ring(y0,rx,rz,x,z),c=ring(y1,rx1,rz1,x,z);band(a,c,color);caps(a,c,color);}
 function box(x,y,z,rx,ry,rz,color){const a=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*rx,y-ry,z+j*rz]),c=a.map(v=>[v[0],y+ry,v[2]]);band(a,c,color);caps(a,c,color);}
 const steel=[.65,.72,.77],edge=[.84,.88,.91],dark=[.29,.35,.39],bronze=[.54,.39,.19],gold=[.77,.60,.32],leather=[.19,.12,.075];
 function blade(y,w,d){return [[-w,y,0],[-w*.68,y,-d],[0,y,-d*1.35],[w*.68,y,-d],[w,y,0],[w*.68,y,d],[0,y,d*1.35],[-w*.68,y,d]];}
 const rings=[blade(.12,.058,.012),blade(.29,.052,.012),blade(.68,.043,.009),blade(.78,.028,.006)];
 for(let k=0;k<rings.length-1;k++)for(let i=0;i<8;i++){const j=(i+1)%8,col=i===0||i===3||i===4||i===7?edge:(i<4?steel:dark);b.tri(rings[k][i],rings[k+1][j],rings[k][j],col);b.tri(rings[k][i],rings[k+1][i],rings[k+1][j],col);}
 for(let i=0;i<8;i++)b.tri(rings[3][i],[0,.89,0],rings[3][(i+1)%8],i%2?steel:edge);
 box(0,.105,0,.146,.022,.037,bronze);box(0,.105,0,.042,.035,.045,gold);
 for(const x of [-.139,.139])box(x,.117,0,.022,.033,.038,gold);
 solid(-.19,.082,.029,.029,leather);for(let i=0;i<8;i++)solid(-.18+i*.031,-.17+i*.031,.033,.033,bronze);
 solid(-.25,-.185,.048,.039,bronze,0,0,.035,.035);solid(-.265,-.24,.035,.035,gold);
 solid(-.54,-.13,.087,.070,[.16,.20,.22],.045,.047,.069,.055);
 solid(-.16,.025,.072,.051,[.28,.22,.17],.045,.036,.054,.048);
 for(let i=0;i<4;i++)box(-.014,-.025-i*.037,-.031,.045,.014,.022,[.38,.29,.20]);
 box(.058,.018,-.020,.025,.054,.028,[.34,.25,.18]);solid(-.235,-.197,.089,.073,[.46,.40,.28],.045,.045);
 return b.finish().vertices;
}
F.weaponMesh={build};
})(globalThis.Frost);
