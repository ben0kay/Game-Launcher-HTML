'use strict';
const TextureCore=(()=>{
 const families={grass:['Grass / forest floor','#526b36','#9eac60',9,65,48,18],dirt:['Dirt / soil','#72513c','#b79a70',7,70,55,25],rock:['Rock / cliff','#6a6b67','#b8b6a8',5,65,65,35],sand:['Sand','#b89b68','#e2cf9b',8,55,30,18],concrete:['Concrete','#737a7c','#b5b7b1',8,55,32,40],metal:['Brushed metal','#555f68','#a3aeb5',10,60,45,30],wood:['Wood grain','#775135','#c09b65',7,55,55,22],brick:['Brick masonry','#944e39','#c17c5b',6,55,52,25]};
 const FAMILIES=Object.fromEntries(Object.entries(families).map(([k,[label,base,accent,scale,detail,contrast,wear]])=>[k,{label,base,accent,scale,detail,contrast,wear}]));
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),wrap=(x,n)=>((x%n)+n)%n,lerp=(a,b,t)=>a+(b-a)*t,smooth=x=>x*x*(3-2*x),unit=x=>clamp(x,0,1);
 function hashSeed(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
 function hash(x,y,seed){let h=Math.imul(x,374761393)+Math.imul(y,668265263)+seed;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295}
 function noise(u,v,nx,ny,seed){const x=u*nx,y=v*ny,i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j),p=wrap(i,nx),q=wrap(j,ny),r=wrap(i+1,nx),s=wrap(j+1,ny);return lerp(lerp(hash(p,q,seed),hash(r,q,seed),a),lerp(hash(p,s,seed),hash(r,s,seed),a),b)}
 function sanitize(input={}){const family=Object.hasOwn(FAMILIES,input.family)?input.family:'rock',p=FAMILIES[family],s={family,seed:String(input.seed||'Nexus-Material-01').slice(0,80),resolution:[128,256,512,1024].includes(+input.resolution)?+input.resolution:512};for(const k of ['base','accent'])s[k]=typeof input[k]==='string'&&/^#[0-9a-f]{6}$/i.test(input[k])?input[k].toLowerCase():p[k];for(const [k,a,b] of [['scale',2,24],['detail',0,100],['contrast',0,100],['wear',0,100]])s[k]=Number.isFinite(+input[k])?Math.round(clamp(+input[k],a,b)):p[k];return s}
 const DEFAULTS=sanitize();
 function preset(family,existing={}){return sanitize({family,seed:existing.seed,resolution:existing.resolution})}
 function rgb(s){return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16))}
 function sampler(input){const s=sanitize(input),seed=hashSeed(s.seed+'|'+s.family),base=rgb(s.base),accent=rgb(s.accent),f=s.scale,d=s.detail/100,w=s.wear/100,contrast=s.contrast/100;
 const n=(u,v,a,b,k=0)=>noise(u,v,a,b,seed+k*7919);
 return function sample(u,v){u=wrap(u,1);v=wrap(v,1);const coarse=n(u,v,f,f,1),mid=n(u,v,f*3,f*3,2),fine=n(u,v,f*9,f*9,3),grain=n(u,v,256,256,4),wear=n(u,v,Math.max(2,Math.round(f/2)),Math.max(2,Math.round(f/2)),5);let t=.5,shade=1;
 switch(s.family){
 case 'grass':{const tufts=n(u,v,f*4,f*5,6);t=.22+.36*coarse+.25*tufts+d*(fine-.5)*.45;shade=1-w*.34*Math.max(0,.55-wear)*2+d*(grain-.5)*.12;break}
 case 'dirt':t=.25+.45*coarse+.18*mid+d*(fine-.5)*.35;shade=1+d*(grain-.5)*.2-w*.16*Math.max(0,.5-wear)*2;break;
 case 'rock':{const a=n(u+.07*(mid-.5),v+.07*(coarse-.5),f,f,6),ridge=1-Math.abs(a*2-1),crack=Math.pow(Math.max(0,1-ridge),9);t=.23+.45*a+.17*mid+d*(fine-.5)*.42;shade=1-crack*(.35+w*.35)+d*(grain-.5)*.16;break}
 case 'sand':{const wave=.5+.5*Math.sin(Math.PI*2*(v*f+coarse*.42+u));t=.43+.16*coarse+.12*wave+d*(fine-.5)*.22;shade=1+d*(grain-.5)*.13-w*.12*Math.max(0,.5-wear)*2;break}
 case 'concrete':{const pit=Math.pow(Math.max(0,1-fine),8);t=.43+.22*coarse+.13*mid+d*(grain-.5)*.2;shade=1-pit*d*.55-w*.25*Math.max(0,.6-wear);break}
 case 'metal':{const brushed=n(u,v,Math.max(2,Math.round(f/2)),f*14,6),scratch=Math.pow(Math.max(0,1-n(u,v,3,192,8)),20);t=.40+.29*brushed+.14*coarse+d*(grain-.5)*.13;shade=1-w*.36*scratch-w*.18*Math.max(0,.5-wear);break}
 case 'wood':{const bend=n(u,v,3,f,6),wave=.5+.5*Math.sin(Math.PI*2*(u*f*3+bend*1.3));t=.22+.40*wave+.19*coarse+d*(fine-.5)*.25;shade=1-w*.30*Math.pow(1-wave,5)+d*(grain-.5)*.08;break}
 case 'brick':{const rows=f*2,cols=f,yy=v*rows,row=Math.floor(yy),xx=u*cols+(row%2)*.5,bx=wrap(Math.floor(xx),cols),by=wrap(row,rows),edge=Math.min(wrap(xx,1),1-wrap(xx,1),wrap(yy,1),1-wrap(yy,1)),joint=.045+.025*w,bevel=unit((edge-joint)/.055),mortar=78+35*fine;if(edge<joint)return [mortar,mortar*.98,mortar*.91].map(Math.round);t=.22+.43*hash(bx,by,seed+8)+.18*mid+d*(fine-.5)*.23;shade=.65+.35*bevel-w*.24*Math.max(0,.45-wear);break}
 }
 t=unit(.5+(t-.5)*(.65+contrast*1.75));return base.map((b,i)=>Math.round(clamp(lerp(b,accent[i],t)*shade,0,255)))}
 }
 function generate(input){const settings=sanitize(input),n=settings.resolution,pixels=new Uint8ClampedArray(n*n*4),sample=sampler(settings);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const c=sample((x+.5)/n,(y+.5)/n),i=(y*n+x)*4;pixels[i]=c[0];pixels[i+1]=c[1];pixels[i+2]=c[2];pixels[i+3]=255}return {settings,n,pixels}}
 return {FAMILIES,DEFAULTS,sanitize,preset,sampler,generate,noise};
})();if(typeof module!=='undefined')module.exports=TextureCore;