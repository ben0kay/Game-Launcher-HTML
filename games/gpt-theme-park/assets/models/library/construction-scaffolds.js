'use strict';
// Pure construction art. Callers own footprint, stage timing, caching and rotation.
const ParkConstructionScaffolds=(()=>{
 const SIDES=['back','right','front','left'];
 const finite=(...v)=>v.every(Number.isFinite);
 const styles=Object.freeze({
  perimeter:Object.freeze({steel:'#9b8764',brace:'#b8a17a',deck:'#87765a'}),
  station:Object.freeze({steel:'#cc8e38',brace:'#a86b3a',deck:'#ead194',footing:'#555966'})
 });
 function style(name){const s=Object.hasOwn(styles,name)&&styles[name];if(!s)throw new RangeError('Unknown scaffold style '+name);return s}
 // Partial sites choose sides; narrow/tall sites use the same bounded recipe.
 function perimeter(geo,s,{sides=SIDES}={}){
  const {box,rod}=geo;
  if(!finite(s.x,s.z,s.w,s.d,s.height)||s.w<=.76||s.d<=.76||s.height<=0||s.height>12||!Array.isArray(sides)||sides.some(side=>!SIDES.includes(side)))throw new RangeError('Invalid scaffold perimeter');
  const x0=s.x-s.w/2+.38,x1=s.x+s.w/2-.38,z0=s.z-s.d/2+.38,z1=s.z+s.d/2-.38;
  const tiers=Math.min(4,Math.max(1,Math.ceil(s.height/2.7))),{steel,brace,deck}=style('perimeter');
  const runs=[[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]],[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]]];
  for(const [index,[a,b]] of runs.entries()){
   if(!sides.includes(SIDES[index]))continue;
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),bays=Math.min(6,Math.max(1,Math.ceil(length/2.8)));
   const at=(i,y)=>[a[0]+dx*i/bays,y,a[1]+dz*i/bays];
   for(let i=0;i<bays;i++){
    const p=at(i,.13);
    box(p[0],.13,p[2],.13,s.height,.13,steel);
    for(let t=0;t<tiers;t++){
     const lo=.16+t*s.height/tiers,hi=.13+(t+1)*s.height/tiers;
     rod(at(i,hi),at(i+1,hi),.045,steel,4);
     rod(at(i,lo),at(i+1,hi),.033,brace,4);
     rod(at(i,hi),at(i+1,lo),.033,brace,4);
    }
   }
   for(let t=1;t<=tiers;t++){
    const y=.13+t*s.height/tiers-.08;
    box((a[0]+b[0])/2,y,(a[1]+b[1])/2,dx?length:.22,.08,dz?length:.22,deck);
   }
   if(!sides.includes(SIDES[(index+1)%4]))box(b[0],.13,b[1],.13,s.height,.13,steel);
  }
 }
 // Two straight rows with transverse ties, feet and working decks.
 function linear(geo,x,z,{posts,rows,heights=[1.65,3.35,5.05],height=5.55,tieEnd,braceStarts=[.20,1.85,3.50],braceRise=1.45,deckHeight=3.25,deckOffset,deckLength,baySpan}){
  const {box,rod}=geo,{steel,brace,deck,footing}=style('station');
  if(!Array.isArray(posts)||posts.length<2||posts.length>25||!Array.isArray(rows)||rows.length!==2||!Array.isArray(heights)||heights.length>4||!Array.isArray(braceStarts)||braceStarts.length>4||!finite(x,z,...posts,...rows,...heights,...braceStarts,height,tieEnd,braceRise,deckHeight,deckOffset,deckLength,baySpan)||height<=0||height>12||deckLength<=0||baySpan<=0||rows[1]<=rows[0]||posts.some((v,i)=>i>0&&Math.abs(v-posts[i-1]-baySpan)>1e-8))throw new RangeError('Invalid linear scaffold');
  for(const X of posts){
   for(const Z of rows){
    box(x+X,.03,z+Z,.43,.13,.43,footing);
    rod([x+X,.16,z+Z],[x+X,height,z+Z],.071,steel,5);
   }
   for(const h of heights)rod([x+X,h,z+rows[0]],[x+X,h,z+tieEnd],.057,steel,5);
  }
  for(const Z of rows)for(let i=0;i<posts.length-1;i++){
   const X=x+posts[0]+i*baySpan;
   for(const h of heights)rod([X,h,z+Z],[X+baySpan,h,z+Z],.055,steel,5);
   for(const h of braceStarts)rod([X,h,z+Z],[X+baySpan,h+braceRise,z+Z],.045,brace,5);
   box(X+deckOffset,deckHeight,z+Z,deckLength,.11,.56,deck);
  }
 }
 function materialStack(geo,x,z){
  geo.box(x,.045,z,1.05,.28,.73,'#b18e59');
  geo.box(x,.33,z,.93,.14,.65,'#e4b96f');
 }
 return {perimeter,linear,materialStack,style};
})();
if(typeof module!=='undefined')module.exports=ParkConstructionScaffolds;
