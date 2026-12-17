import * as T from 'three';
import {rng,clamp} from './world-data.mjs';
export function canvasTexture(w,h,draw,{repeat=1,color=true}={}){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);if(color)t.colorSpace=T.SRGBColorSpace;
 if(repeat!==1){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);}
 t.anisotropy=4;return t;
}
export function noise(seed=1){
 const hash=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
 return (x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b;};
}
export function groundTexture(kind){
 const r=rng(kind==='grass'?42:84),n=noise(315);
 return canvasTexture(512,512,(c,w,h)=>{
  const image=c.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const f=n(x/27,y/27)*.45+n(x/7,y/7)*.35+r()*.2;const j=(y*w+x)*4;
   const base=kind==='grass'?[70,80,44]:[108,88,60];const a=kind==='grass'?[69,75,47]:[72,60,44];
   for(let k=0;k<3;k++)image.data[j+k]=base[k]+a[k]*f;image.data[j+3]=255;
  }c.putImageData(image,0,0);
  for(let i=0;i<9000;i++){let x=r()*w,y=r()*h,s=.5+r()*2.5;
   if(kind==='grass'){c.strokeStyle=['#45533377','#87905b99','#c3ba7966','#43542c99'][i%4];c.lineWidth=.55+r()*.9;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*8,y-2-r()*7);c.stroke();}
   else{c.fillStyle=['#67533f88','#c3b38c99','#9a856c99','#ded1ab77'][i%4];c.beginPath();c.ellipse(x,y,s,s*.5,r()*6.28,0,6.28);c.fill();}
  }
 },{repeat:kind==='grass'?128:1});
}
export function edgeTexture(){return canvasTexture(128,8,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#000');g.addColorStop(.13,'#fff');g.addColorStop(.87,'#fff');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,w,h);},{color:false});}
// Optional CC0 photo material. Resolve actual download URLs through Poly Haven's
// public metadata API; startup and offline-after-library-load never depend on it.
export async function upgradePhotoMaterial(material,asset,repeat,road=false){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
 try{
  const res=await fetch('https://api.polyhaven.com/files/'+asset,{signal:controller.signal});if(!res.ok)throw Error('metadata unavailable');const data=await res.json();
  const find=(keys)=>{for(const k of keys){const a=data[k];if(!a)continue;for(const size of ['1k','2k']){const b=a[size];for(const ext of ['jpg','png']){const url=b?.[ext]?.url;if(typeof url==='string'&&url.startsWith('https://dl.polyhaven.org/'))return url;}}}return null;};
  const color=find(['diff','Diffuse']),normal=find(['nor_gl','Normal (GL)']);if(!color)return false;
  const loader=new T.TextureLoader();loader.setCrossOrigin('anonymous');
  // A bounded timeout avoids indefinitely waiting on the optional asset service.
  const load=url=>Promise.race([loader.loadAsync(url),new Promise((_,reject)=>setTimeout(()=>reject(Error('texture timeout')),10000))]);
  const configure=(t,srgb)=>{if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,road?1:repeat);t.anisotropy=8;return t;};
  const map=configure(await load(color),true);const previous=material.map;material.map=map;material.needsUpdate=true;previous?.dispose();
  if(normal){try{material.normalMap=configure(await load(normal),false);material.normalScale.set(.65,.65);material.needsUpdate=true;}catch{}}
  return true;
 }catch{return false;}finally{clearTimeout(timer);}
}
export function foliageTexture(pine=false){
 const r=rng(pine?427:133);
 return canvasTexture(512,512,(c,w,h)=>{
  function leaf(x,y,a,len,width,hue){c.save();c.translate(x,y);c.rotate(a);const g=c.createLinearGradient(0,-width,0,width);g.addColorStop(0,'hsl('+hue+' 35% 22%)');g.addColorStop(.5,'hsl('+hue+' 43% 43%)');g.addColorStop(1,'hsl('+hue+' 34% 28%)');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(len*.3,-width,len*.77,-width*.8,len,0);c.bezierCurveTo(len*.74,width,len*.26,width*.7,0,0);c.fill();c.strokeStyle='#c5c48e30';c.lineWidth=.7;c.beginPath();c.moveTo(1,0);c.lineTo(len*.8,0);c.stroke();c.restore();}
  c.lineCap='round';
  for(let j=0;j<11;j++){const a=(j-5)*.22,ox=256+(j-5)*9,oy=455,ex=256+Math.sin(a)*213,ey=90+Math.abs(j-5)*22;c.strokeStyle='#6e6246';c.lineWidth=2.5;c.beginPath();c.moveTo(ox,oy);c.quadraticCurveTo(256+(ex-256)*.45,250,ex,ey);c.stroke();
   for(let i=0;i<(pine?42:27);i++){const t=(i+.5)/(pine?42:27),x=ox+(ex-ox)*t+(r()-.5)*18,y=oy+(ey-oy)*t;const side=i%2?1:-1,ang=-Math.PI/2+side*(.6+r()*.9)+a*.35;
    const len=(pine?29:24)+r()*(pine?21:23);leaf(x,y,ang,len,pine?1.6+r()*2.5:5+r()*6,76+r()*27);
    if(!pine&&i%2===0)leaf(x+side*13,y-6,ang+.3,len*.84,6+r()*4,72+r()*25);
   }
  }
  // Silhouette-breaking small sprigs around the perimeter.
  for(let i=0;i<110;i++){const a=r()*6.28,rad=Math.sqrt(r()),x=256+Math.cos(a)*174*rad,y=245+Math.sin(a)*155*rad;leaf(x,y,r()*6.28,10+r()*25,pine?2:4+r()*5,76+r()*25);}
 });
}
export function grassTexture(){
 const r=rng(981);
 return canvasTexture(256,256,(c,w,h)=>{
  for(let i=0;i<82;i++){
   const x=35+r()*186,y=250-r()*23,h=35+r()*185,lean=(r()-.5)*102,wide=1.0+r()*3.4;
   const g=c.createLinearGradient(x,y,x+lean,y-h);g.addColorStop(0,'#3b4c2c');g.addColorStop(.45,['#71804a','#607640','#899653','#a09658'][i%4]);g.addColorStop(1,['#aeb674','#b0b47a','#94aa63','#c3ae6e'][i%4]);c.fillStyle=g;
   c.beginPath();c.moveTo(x-wide,y);c.quadraticCurveTo(x+lean*.08,y-h*.55,x+lean,y-h);c.quadraticCurveTo(x+lean*.52+wide,y-h*.55,x+wide,y);c.fill();
  }
  for(let i=0;i<7;i++){const x=60+r()*136,y=245,h=90+r()*130,dx=(r()-.5)*55;c.strokeStyle='#a4a066';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x,y-h*.5,x+dx,y-h);c.stroke();c.fillStyle='#b4aa76';for(let j=0;j<5;j++){c.beginPath();c.ellipse(x+dx+(j%2?2:-2),y-h+j*5,2.2,4,.5,0,6.28);c.fill();}}
 });
}
