'use strict';

const ParkModelSignage=(()=>{
 // Ordered stroke endpoints for the existing lettering with four-sided rods.
 const wcStrokes=[
  [-.48,.21,-.39,0],[-.39,0,-.30,.13],[-.30,.13,-.21,0],[-.21,0,-.12,.21],
  [.39,.20,.12,.20],[.12,.20,.12,0],[.12,0,.39,0]
 ];
 function wcLetters(geo,x,y,z,{scale,radius,color}){
  for(const [ax,ay,bx,by] of wcStrokes){
   geo.rod([x+ax*scale,y+ay*scale,z],[x+bx*scale,y+by*scale,z],radius,color,4);
  }
 }
 // Shared 3x5 glyph data; each legacy style retains its supported alphabet and spacing.
 const glyphs={
  "0":["111","101","101","101","111"],
  "1":["010","110","010","010","111"],
  "2":["111","001","111","100","111"],
  "3":["111","001","111","001","111"],
  "4":["101","101","111","001","001"],
  "5":["111","100","111","001","111"],
  "6":["111","100","111","101","111"],
  "7":["111","001","010","010","010"],
  "8":["111","101","111","101","111"],
  "9":["111","101","111","001","111"],
  "A":["010","101","111","101","101"],
  "B":["110","101","110","101","110"],
  "C":["111","100","100","100","111"],
  "E":["111","100","110","100","111"],
  "F":["111","100","110","100","100"],
  "N":["101","111","111","111","101"],
  "O":["111","101","101","101","111"],
  "S":["111","100","111","001","111"],
  "T":["111","010","010","010","010"],
  "W":["101","101","111","111","101"],
  "M":["101","111","111","101","101"],
  "I":["111","010","010","010","111"],
  "D":["110","101","101","101","110"],
  "P":["110","101","110","100","100"],
  "R":["110","101","110","101","101"],
  "Y":["101","101","010","010","010"],
  "L":["100","100","100","100","111"],
  "U":["101","101","101","101","111"],
  "G":["111","100","101","101","111"],
  "$":["010","111","110","011","010"],
  ".":["000","000","000","000","010"],
  "H":["101","101","111","101","101"],
  "J":["001","001","001","101","111"],
  "K":["101","101","110","101","101"],
  "Q":["111","101","101","111","001"],
  "V":["101","101","101","101","010"],
  "X":["101","101","010","101","101"],
  "Z":["111","001","010","100","111"]
 };
 const welfareAlphabet="ACEFNOSTWMIDPRYLUG",shopAlphabet="0123456789$.FRESHLMONAD";
 const fullAlphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$.";
 function welfareText(geo,x,y,z,label,pixel,color='#f6edda'){
  const width=(label.length*4-1)*pixel;
  for(let i=0;i<label.length;i++){
   const ch=label[i],glyph=welfareAlphabet.includes(ch)?glyphs[ch]:null;if(!glyph)continue;
   for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(glyph[r][c]==='1'){
    const X=x-width/2+(i*4+c)*pixel,Y=y+(4-r)*pixel;
    geo.quad([X,Y,z],[X+pixel*.9,Y,z],[X+pixel*.9,Y+pixel*.9,z],[X,Y+pixel*.9,z],color);
   }
  }
 }
 function shopText(geo,text,x,y,z,width,height,color,alphabet=shopAlphabet){
  const pixel=Math.min(width/Math.max(1,text.length*4-1),height/5),left=x-(text.length*4-1)*pixel/2;
  for(let i=0;i<text.length;i++){
   const ch=text[i],glyph=alphabet.includes(ch)?glyphs[ch]:null;if(!glyph)continue;
   for(let row=0;row<5;row++)for(let col=0;col<3;){
    if(glyph[row][col]!=='1'){col++;continue}
    let end=col+1;while(end<3&&glyph[row][end]==='1')end++;
    const X=left+(i*4+col)*pixel,Y=y+(4-row)*pixel,R=X+(end-col)*pixel;
    geo.quad([X,Y,z],[R,Y,z],[R,Y+pixel,z],[X,Y+pixel,z],color);
    col=end;
   }
  }
 }
 // Keep each distinctive rod font's authored paths and point arithmetic.
 function strokePaths(geo,text,font,point,radius,color,sides){
  for(let i=0;i<text.length;i++){
   let prev=null;
   for(const p of font[text[i]]||[]){
    if(!p){prev=null;continue}
    const next=point(i,p);if(prev)geo.rod(prev,next,radius,color,sides);prev=next;
   }
  }
 }
 function strokeSegments(geo,text,font,point,radius,color,sides){
  for(let i=0;i<text.length;i++)for(const [a,b,c,d] of font[text[i]]||[])
   geo.rod(point(i,a,b),point(i,c,d),radius,color,sides);
 }
 // Frame followed by inset, with absolute Y/Z, width/height/depth/material.
 function framedPanel(geo,x,frame,inset){
  geo.box(x,...frame);geo.box(x,...inset);
 }
 // Mounted shop sign: ordered frame/inset, optional accent, text, then mounts.
 function mountedShopPanel(geo,x,{frame,inset,accent,text,mounts=[]}){
  framedPanel(geo,x,frame,inset);
  if(accent)geo.box(x,...accent);
  if(text)shopText(geo,text[0],x,...text.slice(1));
  for(const [a,b,radius,color,sides] of mounts)geo.rod(a,b,radius,color,sides);
 }
 // Existing universal restroom pictogram. Normal points along a cardinal face.
 // Scale is for an intentional sign-size variant, never a building-footprint multiplier.
 function restroomPictograms(geo,x,y,z,dx,dz,{offset=.892,scale=1,spacing=.42,kind='pair',color='#fff9e7',divider='#70b8c2'}={}){
  const P=(u,v)=>[x+dx*offset+dz*(u*scale),y+v*scale,z+dz*offset-dx*(u*scale)];
  const rect=(u,v,w,h,c)=>geo.quad(P(u,v),P(u+w,v),P(u+w,v+h),P(u,v+h),c);
  const disk=(u,v,r,c)=>{for(let i=0;i<12;i++){const a=i*Math.PI/6,b=(i+1)*Math.PI/6;geo.tri(P(u,v),P(u+Math.cos(a)*r,v+Math.sin(a)*r),P(u+Math.cos(b)*r,v+Math.sin(b)*r),c)}};
  if(!['pair','male','female'].includes(kind))throw Error('Unknown restroom pictogram kind');
  if(kind==='pair')rect(-.018,.08,.036,1.04,divider);
  const figures=kind==='pair'?[[-spacing,false],[spacing,true]]:[[0,kind==='female']];
  for(const [u,skirt] of figures){
   disk(u,.98,.125,color);
   rect(u-.12,.49,.24,.32,color);
   rect(u-.25,.51,.10,.27,color);rect(u+.15,.51,.10,.27,color);
   if(skirt)geo.tri(P(u-.24,.36),P(u+.24,.36),P(u,.80),color);
   rect(u-.12,.09,.085,skirt?.28:.40,color);rect(u+.035,.09,.085,skirt?.28:.40,color);
  }
 }
 function restroomPylon(geo,x,z,{navy,white,gold}){
  geo.box(x,2.84,z,.20,1.04,.20,navy);
  geo.box(x,3.78,z,1.76,1.46,1.76,navy);
  geo.box(x,3.76,z,1.82,.11,1.82,gold);
  geo.box(x,5.19,z,1.82,.12,1.82,gold);
  for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]])
   restroomPictograms(geo,x,3.96,z,dx,dz,{color:white});
 }
 // Stepped meter: point maps horizontal, vertical and face-normal offsets.
 function segmentedMeter(geo,point,{count=12,width=.46,height=3.6,progress=0,active=false}={}){
  if(!Number.isSafeInteger(count)||count<1||count>64||!Number.isFinite(width)||width<=0||!Number.isFinite(height)||height<=0||!Number.isFinite(progress))throw new Error('Invalid segmented meter');
  const filled=Math.max(0,Math.min(count,Math.floor(progress*count+1e-8)));
  for(let i=0;i<(active?filled:count);i++){
   const y=i*height/count,h=height/count*.68,z=active ? .025 : 0;
   const c=active?geo.surface(i<count*.5?'#2bf6a0':i<count*.83?'#ffda4a':'#ff527a','emissive'):'#29394d';
   geo.quad(point(-width/2,y,z),point(width/2,y,z),point(width/2,y+h,z),point(-width/2,y+h,z),c);
  }
 }
 // Coloured fairground bulbs along an explicit local span, using the existing material.
 function marqueeBulbs(geo,a,b,{count,radius=.09,colors=['#ff7a6f','#ffda67','#66e6cd','#a9b9ff','#f4a8df']}={}){
  if(!Array.isArray(a)||!Array.isArray(b)||a.length!==3||b.length!==3||![...a,...b,radius].every(Number.isFinite)||radius<=0||
   !Number.isSafeInteger(count)||count<1||count>64||!Array.isArray(colors)||!colors.length||colors.some(c=>typeof c!=='string'||!/^#[0-9a-f]{6}$/i.test(c)))throw Error('Invalid marquee bulbs');
  for(let i=0;i<count;i++){
   const t=count===1?.5:i/(count-1),p=a.map((v,j)=>v+(b[j]-v)*t);
   geo.sphere(...p,radius,radius,radius,geo.surface(colors[i%colors.length],'emissive'),8,5);
  }
 }
 // Local +Z faces the approach. Reuse the existing glyph renderer.
 function doNotCross(geo,x,y,z){
  geo.box(x,y,z,1.12,.45,.07,'#343b43');
  geo.box(x,y+.025,z+.037,1.06,.40,.012,'#b9282b');
  welfareText(geo,x,y+.235,z+.046,'DO NOT',.035,'#fff9ea');
  welfareText(geo,x,y+.040,z+.046,'CROSS',.035,'#fff9ea');
 }
 return {fullAlphabet,doNotCross,marqueeBulbs,segmentedMeter,wcLetters,welfareText,shopText,strokePaths,strokeSegments,framedPanel,mountedShopPanel,restroomPictograms,restroomPylon};
})();
if(typeof module!=='undefined')module.exports=ParkModelSignage;
