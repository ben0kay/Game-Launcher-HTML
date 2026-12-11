'use strict';
// Renderer-independent preview lighting recipes. No asset state or geometry mutation.
const StudioLighting=(()=>{
 const PRESETS={
 daylight:{label:'Natural daylight',azimuth:315,elevation:48,intensity:105,ambient:38,keyColor:'#fff1d4',ambientColor:'#b9d6ff',fill:12,rim:8,fillColor:'#d5e6ff',rimColor:'#fff0c8',shadow:65,softness:22,background:'#819bb2',groundColor:'#a0a79a'},
 overcast:{label:'Overcast',azimuth:310,elevation:65,intensity:35,ambient:83,keyColor:'#edf3ff',ambientColor:'#e1e8f0',fill:18,rim:8,fillColor:'#d8e6ef',rimColor:'#e4e9f0',shadow:25,softness:85,background:'#84909d',groundColor:'#a2a7a7'},
 sunset:{label:'Golden hour',azimuth:265,elevation:14,intensity:130,ambient:24,keyColor:'#ffb56b',ambientColor:'#8ca9e0',fill:10,rim:15,fillColor:'#d5dcff',rimColor:'#ffd1a0',shadow:78,softness:25,background:'#675568',groundColor:'#a59483'},
 moon:{label:'Moonlight',azimuth:325,elevation:42,intensity:26,ambient:12,keyColor:'#a7c7ff',ambientColor:'#647eb9',fill:5,rim:12,fillColor:'#6c9fd5',rimColor:'#b5caff',shadow:55,softness:30,background:'#101a35',groundColor:'#485568'},
 studio:{label:'Neutral studio',azimuth:315,elevation:50,intensity:95,ambient:42,keyColor:'#fff9ee',ambientColor:'#dce3ed',fill:38,rim:45,fillColor:'#e5f0ff',rimColor:'#ffffff',shadow:48,softness:50,background:'#253340',groundColor:'#65717b'},
 scifi:{label:'Sci-fi cinematic',azimuth:290,elevation:30,intensity:110,ambient:12,keyColor:'#56cfff',ambientColor:'#556f9a',fill:45,rim:90,fillColor:'#b849ff',rimColor:'#ff5c78',shadow:65,softness:18,background:'#101522',groundColor:'#33374b'},
 indoor:{label:'Warm indoor',azimuth:300,elevation:65,intensity:85,ambient:32,keyColor:'#ffd3a1',ambientColor:'#d5b9a0',fill:25,rim:12,fillColor:'#ffecce',rimColor:'#f8bc87',shadow:50,softness:60,background:'#3d332c',groundColor:'#93816f'},
 desert:{label:'Desert sunlight',azimuth:320,elevation:72,intensity:160,ambient:42,keyColor:'#fff0c5',ambientColor:'#c6d7ed',fill:12,rim:10,fillColor:'#ffe1ae',rimColor:'#fff7d5',shadow:85,softness:8,background:'#a7c1d4',groundColor:'#b5a080'},
 unlit:{label:'Unlit / base colour',azimuth:315,elevation:45,intensity:0,ambient:100,keyColor:'#ffffff',ambientColor:'#ffffff',fill:0,rim:0,fillColor:'#ffffff',rimColor:'#ffffff',shadow:0,softness:0,background:'#28313d',groundColor:'#707781',unlit:true,tone:'none'}
 };
 const DEFAULTS={preset:'daylight',exposure:0,tone:'filmic',ground:true,shadows:true,unlit:false,...PRESETS.daylight};delete DEFAULTS.label;
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ranges={azimuth:[0,360],elevation:[8,90],intensity:[0,200],ambient:[0,150],fill:[0,150],rim:[0,150],shadow:[0,100],softness:[0,100],exposure:[-3,3]},colors=['keyColor','ambientColor','fillColor','rimColor','background','groundColor'];
 function preset(name){const key=Object.hasOwn(PRESETS,name)?name:'daylight',s={...DEFAULTS,...PRESETS[key],preset:key};delete s.label;return s}
 function sanitize(input={}){const s={...preset(input.preset),...input};if(!Object.hasOwn(PRESETS,s.preset))s.preset='daylight';for(const [k,[a,b]] of Object.entries(ranges))s[k]=Number.isFinite(+s[k])?clamp(+s[k],a,b):DEFAULTS[k];for(const k of colors)if(typeof s[k]!=='string'||!/^#[0-9a-f]{6}$/i.test(s[k]))s[k]=DEFAULTS[k];for(const k of ['ground','shadows','unlit'])s[k]=s[k]===true||s[k]===1||s[k]==='1';if(!['none','filmic','reinhard'].includes(s.tone))s.tone='filmic';return Object.fromEntries(Object.keys(DEFAULTS).map(k=>[k,s[k]]))}
 function direction(azimuth,elevation){const a=azimuth*Math.PI/180,e=elevation*Math.PI/180;return [Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)]}
 function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)}
 function linear(c){return c.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)}
 function lights(input){const s=sanitize(input);return {settings:s,key:direction(s.azimuth,s.elevation),fill:direction(s.azimuth+125,32),rim:direction(s.azimuth+200,45),keyColor:linear(rgb(s.keyColor)),ambientColor:linear(rgb(s.ambientColor)),fillColor:linear(rgb(s.fillColor)),rimColor:linear(rgb(s.rimColor))}}
 // Bounded area-light approximation: centre plus six angular samples.
 function shadowSamples(input){const s=sanitize(input);if(s.unlit||!s.ground||!s.shadows||!s.intensity||!s.shadow)return [];const amount=s.shadow/100,soft=s.softness/100,offsets=soft>0?[[0,0],...Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)])]:[[0,0]],alpha=1-Math.pow(1-Math.min(.97,amount),1/offsets.length);return offsets.map(([a,b])=>({direction:direction(s.azimuth+a*soft*12,clamp(s.elevation+b*soft*9,8,89.99)),alpha}))}
 function project(point,groundY,dir){const t=Math.max(0,point[1]-groundY)/Math.max(.001,dir[1]);return [point[0]-dir[0]*t,groundY,point[2]-dir[2]*t]}
 return {PRESETS,DEFAULTS,preset,sanitize,direction,rgb,linear,lights,shadowSamples,project};
})();if(typeof module!=='undefined')module.exports=StudioLighting;