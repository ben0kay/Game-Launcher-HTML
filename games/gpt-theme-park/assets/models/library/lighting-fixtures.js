'use strict';
// Shared fixture styles: ground metadata and mesh recipes use the same named profile.
// Ground colour may intentionally differ from visible bulb colour (legacy amber pools).
const ParkLightingFixtures=(()=>{
 const styles=Object.freeze({
  fenceCap:Object.freeze({ground:Object.freeze({height:1.22,radius:2.4,strength:.24,color:'#8beaff'})}),
  gardenLantern:Object.freeze({poleHeight:2.3525,bulb:'#f5d6a0',ground:Object.freeze({height:2.34,radius:2.9375,strength:.30})}),
  tallParkLamp:Object.freeze({poleHeight:4.86,bulb:'#ffe4a6',ground:Object.freeze({height:4.76,radius:5.55,strength:.32})})
 });
 function style(id){if(!Object.hasOwn(styles,id))throw Error('Unknown lighting fixture '+id);return styles[id]}
 function source(id,position={},overrides={}){return {...position,...style(id).ground,...overrides}}
 const key=(x,z)=>x.toFixed(4)+':'+z.toFixed(4);
 function sources(id,points,overrides={}){
  if(!Array.isArray(points)||points.length>128||points.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)))throw Error('Invalid fixture positions');
  const seen=new Set();
  return points.map(([x,z])=>({x:Math.round(x*1e4)/1e4,z:Math.round(z*1e4)/1e4})).filter(({x,z})=>{const k=key(x,z);if(seen.has(k))return false;seen.add(k);return true}).map(p=>source(id,p,overrides));
 }
 function colorIndex(lights){return new Map((lights??[]).map(light=>[key(light.x,light.z),light.color]))}
 function capMaterial(geo,color,fallback){return color?geo.surface(color,'emissive'):fallback}
 function gardenLanternHead(geo,x,z,H,dark){
  const {cylinder,rod,surface}=geo;
  cylinder(x,H-.18,z,.22,.20,.33,surface(style('gardenLantern').bulb,'emissive'),8);for(let i=0;i<4;i++){const a=i*Math.PI/2;rod([x+.20*Math.cos(a),H-.17,z+.20*Math.sin(a)],[x+.20*Math.cos(a),H+.16,z+.20*Math.sin(a)],.025,dark,4)}cylinder(x,H+.15,z,.29,.035,.26,dark,8);
 }
 function tallParkLampHead(geo,x,z,H,dark){
  const {rod,box,surface}=geo;
  rod([x-.58,H,z],[x+.58,H,z],.055,dark);for(const dx of [-.52,.52]){box(x+dx,H-.08,z,.42,.20,.34,dark);box(x+dx,H-.12,z,.33,.05,.26,surface(style('tallParkLamp').bulb,'emissive'))}
 }
 return {style,source,sources,key,colorIndex,capMaterial,gardenLanternHead,tallParkLampHead};
})();
if(typeof module!=='undefined')module.exports=ParkLightingFixtures;
