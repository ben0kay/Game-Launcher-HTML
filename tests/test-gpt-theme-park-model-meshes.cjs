'use strict';
const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const M=require('../games/gpt-theme-park/model.js');
const {createModelCapture}=require('../games/gpt-theme-park/tools/audit-asset-heights.cjs');
const capture=createModelCapture(M);
// v0.5.520: preserve historical WC hashes and isolate the approved sign
// change in a test-only CPU probe. Actual current art is checked separately.
const fs=require('node:fs'),path=require('node:path');
const facilityPath='assets/buildings/facilities/hygiene/outhouse/model.js';
let oldFacility=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park',facilityPath),'utf8');
const historicalSigns=[
 ["signage.restroomPictograms(geo,x,1.681,z+.766,0,1,{offset:0,scale:.20,spacing:.60,color:'#4c513e',divider:'#92794d'});", "signage.wcLetters(geo,x,1.73,z+.766,{scale:.40,radius:.023*.40,color:'#4c513e'});"]
];
for(const [now,old] of historicalSigns){assert(oldFacility.includes(now),'current sign call');oldFacility=oldFacility.replace(now,old);}
const historicalCapture=createModelCapture(M,{[facilityPath]:oldFacility});
const updatedSigns=new Set(['outhouse']);
function checkedRestroomCapture(options){
 const current=capture(options);
 if(!updatedSigns.has(options.b.id))return current;
 const old=historicalCapture(options),a=old.verts,b=current.verts;
 assert(b.every(Number.isFinite),'finite new sign mesh');
 if(a.length===b.length){assert.deepEqual(b,a,'site geometry unchanged');}
 else {
  assert.equal(a.length-b.length,270,'only sign vertex count changes');
  let start=0;while(start<Math.min(a.length,b.length)&&Object.is(a[start],b[start]))start++;
  start=Math.floor(start/30)*30;
  assert.deepEqual(b.slice(0,start),a.slice(0,start),'pre-sign geometry');
  assert.deepEqual(b.slice(start+1410),a.slice(start+1680),'post-sign geometry');
  if(old.delays){assert.equal(current.delays.length,b.length/10);assert(current.delays.every(v=>v===.12));}
 }
 return old;
}

function restroomFingerprints(){
 const result={};
 for(const id of ['restroom','outhouse','staff_restroom']){
  const raw=createHash('sha256'),float32=createHash('sha256');
  function append({verts,delays=[]}){
   assert(verts.length>0&&verts.length%30===0);
   for(const stream of [verts,delays]){
    const exact=Buffer.allocUnsafe(4+stream.length*8),packed=Buffer.allocUnsafe(4+stream.length*4);
    exact.writeUInt32LE(stream.length);packed.writeUInt32LE(stream.length);
    for(let i=0;i<stream.length;i++){
     const v=stream[i];assert(Number.isFinite(v));
     exact.writeDoubleLE(v,4+i*8);packed.writeFloatLE(v,4+i*4);
    }
    raw.update(exact);float32.update(packed);
   }
  }
  for(const level of [0,1,2])for(const smooth of [false,true])for(const rot of [0,1,2,3]){
   const b={id,x:3,z:5,rot};
   for(const part of [null,'site','station','track'])append(checkedRestroomCapture({b,level,smooth,part}));
   append(checkedRestroomCapture({b,level,smooth,paving:'plaza'}));
  }
  append(checkedRestroomCapture({b:{id,x:3,z:5,rot:2},thumbnail:true}));
  result[id]=[raw.digest('hex'),float32.digest('hex')];
 }
 return result;
}
const exact=restroomFingerprints();
// Captured before extraction on 1ba6e8e with Node 24.24.0. Each asset covers
// four rotations, six profiles, four parts, plaza paving and the real preview.
assert.deepEqual(exact, {
  "restroom": [
    "3875c8d5dba1d06d8db3c50d0a2a9c423db72b0c49b5b7b0bd640198d2253cc4",
    "382ea08d0bfcdc7b31dcd15be1eb5c88cd9f95409ff18011fec5e9cc008d1277"
  ],
  "outhouse": [
    "e5fd5a864b0e29ff98f694634499acf580badea5002b567df778ccd82b7688ae",
    "9dcfcc4b8999a69bade1089bd249cddd04c97ecc1eddf6e21cd7eb854f3ebeb2"
  ],
  "staff_restroom": [
    "3349cd0a084c8f81019173d066b5b3a18649247caf0e9142d8eef6dc0281ed25",
    "4a2f37c0ad6d92a6f8f67af61356349bc714bb1466246b7ca542ccf7eec1b936"
  ]
}, 'exact WC mesh and delay stream parity');
// v0.5.523: owner-approved complete premium art replacement. Retain actual
// placed, stage, paved and thumbnail coverage; direct hashes live in library tests.
let premiumCases=0;
for(const level of [0,1,2])for(const smooth of [false,true])for(const rot of [0,1,2,3]){
 const b={id:'premium_restroom',x:3,z:5,rot},f=M.footprint(b.id,b.x,b.z,b.rot),cx=(f.x+f.w/2)*2,cz=(f.z+f.h/2)*2;
 for(const options of [{part:null},{part:'site'},{part:'station'},{part:'track'},{paving:'plaza'}]){
  const mesh=capture({b,level,smooth,...options});
  assert(mesh.verts.length>0&&mesh.verts.length%30===0&&mesh.verts.every(Number.isFinite));
  let top=0;
  for(let i=0;i<mesh.verts.length;i+=10){
   assert(Math.abs(mesh.verts[i]-cx)<=f.w+1e-6,'premium width');
   assert(Math.abs(mesh.verts[i+2]-cz)<=f.h+1e-6,'premium depth');
   assert(mesh.verts[i+1]<=6.25+1e-6,'premium height');
   top=Math.max(top,mesh.verts[i+1]);
  }
  if(options.part==null||options.paving)assert(Math.abs(top-6.25)<1e-6,'taller lobby');
  if(options.part==='track'&&mesh.delays)assert.equal(mesh.delays.length,mesh.verts.length/10);
  premiumCases++;
 }
}
const premiumThumb=capture({b:{id:'premium_restroom',x:3,z:5,rot:2},thumbnail:true}).verts;
assert(premiumThumb.length>0&&premiumThumb.every(Number.isFinite));premiumCases++;
assert.equal(premiumCases,121);
console.log('363 historical restroom captures and 121 approved premium redesign captures checked.');
if(process.argv.includes('--wc-only'))process.exit(0);

function hash(value){let h=2166136261;for(const n of value){const q=Math.round(n*1e6);h=Math.imul(h^(q|0),16777619)}return h>>>0}
// Historical baseline, with intentional visual refreshes updated (including the staff lounge).
const baseline=[["staff_lounge",0,null,null,null,46800,2458592497,null],["staff_lounge",0,"site",null,null,360,3243395397,null],["staff_lounge",0,"station",null,null,38520,78710449,null],["staff_lounge",0,"track",null,null,8280,1111492309,1790861557],["staff_lounge",1,null,null,null,46800,1970994889,null],["staff_lounge",1,"site",null,null,360,2497615173,null],["staff_lounge",1,"station",null,null,38520,465798281,null],["staff_lounge",1,"track",null,null,8280,2337498709,1790861557],["staff_lounge",2,null,null,null,46800,2410249177,null],["staff_lounge",2,"site",null,null,360,3243395397,null],["staff_lounge",2,"station",null,null,38520,3274666025,null],["staff_lounge",2,"track",null,null,8280,713032325,1790861557],["staff_lounge",3,null,null,null,46800,1148741569,null],["staff_lounge",3,"site",null,null,360,2497615173,null],["staff_lounge",3,"station",null,null,38520,2462858625,null],["staff_lounge",3,"track",null,null,8280,1136431829,1790861557],["staff_lounge_legacy",0,null,null,null,4500,596239584,null],["staff_lounge_legacy",0,"site",null,null,360,3028581189,null],["staff_lounge_legacy",0,"station",null,null,3960,2070595249,null],["staff_lounge_legacy",0,"track",null,null,540,2918878796,4255477469],["staff_lounge_legacy",1,null,null,null,4500,845511160,null],["staff_lounge_legacy",1,"site",null,null,360,3028581189,null],["staff_lounge_legacy",1,"station",null,null,3960,1305457569,null],["staff_lounge_legacy",1,"track",null,null,540,2432357716,4255477469],["staff_lounge_legacy",2,null,null,null,4500,3308150032,null],["staff_lounge_legacy",2,"site",null,null,360,3028581189,null],["staff_lounge_legacy",2,"station",null,null,3960,1554845841,null],["staff_lounge_legacy",2,"track",null,null,540,520909452,4255477469],["staff_lounge_legacy",3,null,null,null,4500,675127752,null],["staff_lounge_legacy",3,"site",null,null,360,3028581189,null],["staff_lounge_legacy",3,"station",null,null,3960,1712645953,null],["staff_lounge_legacy",3,"track",null,null,540,2826204804,4255477469],["recruitment",0,null,null,null,63480,1118293285,null],["recruitment",0,"site",null,null,3600,2399747117,null],["recruitment",0,"station",null,null,19080,3846901561,null],["recruitment",0,"track",null,null,44400,1320408073,2273941285],["recruitment",1,null,null,null,63480,1825964481,null],["recruitment",1,"site",null,null,3600,4174717125,null],["recruitment",1,"station",null,null,19080,1496399913,null],["recruitment",1,"track",null,null,44400,64721717,2273941285],["recruitment",2,null,null,null,63480,3975358265,null],["recruitment",2,"site",null,null,3600,1418427589,null],["recruitment",2,"station",null,null,19080,3983406425,null],["recruitment",2,"track",null,null,44400,3491553501,2273941285],["recruitment",3,null,null,null,63480,3441537621,null],["recruitment",3,"site",null,null,3600,3271149357,null],["recruitment",3,"station",null,null,19080,3268989001,null],["recruitment",3,"track",null,null,44400,312768361,2273941285],["recruitment_legacy",0,null,null,null,4140,2016793017,null],["recruitment_legacy",0,"site",null,null,4140,2016793017,null],["recruitment_legacy",0,"station",null,null,4140,2016793017,null],["recruitment_legacy",0,"track",null,null,4140,2016793017,null],["recruitment_legacy",1,null,null,null,4140,2353585985,null],["recruitment_legacy",1,"site",null,null,4140,2353585985,null],["recruitment_legacy",1,"station",null,null,4140,2353585985,null],["recruitment_legacy",1,"track",null,null,4140,2353585985,null],["recruitment_legacy",2,null,null,null,4140,1719901257,null],["recruitment_legacy",2,"site",null,null,4140,1719901257,null],["recruitment_legacy",2,"station",null,null,4140,1719901257,null],["recruitment_legacy",2,"track",null,null,4140,1719901257,null],["recruitment_legacy",3,null,null,null,4140,1258504841,null],["recruitment_legacy",3,"site",null,null,4140,1258504841,null],["recruitment_legacy",3,"station",null,null,4140,1258504841,null],["recruitment_legacy",3,"track",null,null,4140,1258504841,null],["lemonade",0,null,null,null,26700,2404701163,null],["lemonade",0,"site",null,null,360,3028581189,null],["lemonade",0,"station",null,null,4560,3833539581,null],["lemonade",0,"track",null,null,22140,3630127187,2848926365],["lemonade",1,null,"garden",null,28620,4184058947,null],["lemonade",1,"site","garden",null,3240,2086959429,null],["lemonade",1,"station","garden",null,6480,1295468773,null],["lemonade",1,"track","garden",null,25020,3256630051,2848926365],["lemonade",2,null,null,null,26700,3122759531,null],["lemonade",2,"site",null,null,360,3028581189,null],["lemonade",2,"station",null,null,4560,1036593933,null],["lemonade",2,"track",null,null,22140,2504936035,2848926365],["lemonade",3,null,null,null,26700,4066504699,null],["lemonade",3,"site",null,null,360,3028581189,null],["lemonade",3,"station",null,null,4560,1199951661,null],["lemonade",3,"track",null,null,22140,2787882963,2848926365],["restroom",0,null,null,null,17940,1940450648,null],["restroom",0,"site",null,null,360,3028581189,null],["restroom",0,"station",null,null,7200,3970071313,null],["restroom",0,"track",null,null,10740,177046068,193308557],["restroom",1,null,"garden",null,20820,1684992772,null],["restroom",1,"site","garden",null,3240,2086959429,null],["restroom",1,"station","garden",null,10080,322549777,null],["restroom",1,"track","garden",null,13620,4183468272,193308557],["restroom",2,null,null,null,17940,1432872384,null],["restroom",2,"site",null,null,360,3028581189,null],["restroom",2,"station",null,null,7200,2420200145,null],["restroom",2,"track",null,null,10740,2723348620,193308557],["restroom",3,null,null,null,17940,2362874044,null],["restroom",3,"site",null,null,360,3028581189,null],["restroom",3,"station",null,null,7200,871982833,null],["restroom",3,"track",null,null,10740,1622302104,193308557],["restaurant",0,null,null,null,101940,1127359136,null],["restaurant",0,"site",null,null,360,1872050757,null],["restaurant",0,"station",null,null,22680,1753926937,null],["restaurant",0,"track",null,null,79260,3541623628,3834158557],["restaurant",1,null,"garden",null,140820,3893501576,null],["restaurant",1,"site","garden",null,39240,2922589253,null],["restaurant",1,"station","garden",null,61560,4236392009,null],["restaurant",1,"track","garden",null,118140,2749769476,3834158557],["restaurant",2,null,null,null,101940,4034997008,null],["restaurant",2,"site",null,null,360,1872050757,null],["restaurant",2,"station",null,null,22680,3754035513,null],["restaurant",2,"track",null,null,79260,1354174396,3834158557],["restaurant",3,null,null,null,101940,2440382216,null],["restaurant",3,"site",null,null,360,4106576453,null],["restaurant",3,"station",null,null,22680,566910473,null],["restaurant",3,"track",null,null,79260,487263268,3834158557],["balloon_shop",0,null,null,null,46440,2351037632,null],["balloon_shop",0,"site",null,null,3600,3722807797,null],["balloon_shop",0,"station",null,null,13680,1775270577,null],["balloon_shop",0,"track",null,null,32760,4108748852,1080622389],["balloon_shop",1,null,"garden",null,49320,160834692,null],["balloon_shop",1,"site","garden",null,6480,704637469,null],["balloon_shop",1,"station","garden",null,16560,467557649,null],["balloon_shop",1,"track","garden",null,35640,3388999800,1080622389],["balloon_shop",2,null,null,null,46440,3972053576,null],["balloon_shop",2,"site",null,null,3600,2711401405,null],["balloon_shop",2,"station",null,null,13680,2141339089,null],["balloon_shop",2,"track",null,null,32760,2066388060,1080622389],["balloon_shop",3,null,null,null,46440,3986237748,null],["balloon_shop",3,"site",null,null,3600,260751957,null],["balloon_shop",3,"station",null,null,13680,2617337073,null],["balloon_shop",3,"track",null,null,32760,812008104,1080622389],["burger",0,null,null,null,14940,3705701471,null],["burger",0,"site",null,null,360,3028581189,null],["burger",0,"station",null,null,4560,3833539581,null],["burger",0,"track",null,null,10380,2247642503,938447293],["burger",1,null,"garden",null,16860,1496406775,null],["burger",1,"site","garden",null,3240,2086959429,null],["burger",1,"station","garden",null,6480,1295468773,null],["burger",1,"track","garden",null,13260,750524759,938447293],["burger",2,null,null,null,14940,1238667891,null],["burger",2,"site",null,null,360,3028581189,null],["burger",2,"station",null,null,4560,1036593933,null],["burger",2,"track",null,null,10380,3581034091,938447293],["burger",3,null,null,null,14940,2612257323,null],["burger",3,"site",null,null,360,3028581189,null],["burger",3,"station",null,null,4560,1199951661,null],["burger",3,"track",null,null,10380,1658713475,938447293],["tree",0,null,null,null,22800,3131418308,null],["tree",1,null,null,null,22800,3796091900,null],["tree",2,null,null,"garden",22800,1359654312,null],["tree",3,null,null,null,22800,3580494592,null],["flower",0,null,null,null,15120,636413705,null],["flower",1,null,null,null,15120,2490065193,null],["flower",2,null,null,"garden",15120,464502865,null],["flower",3,null,null,null,15120,4120808113,null],["bench",0,null,null,null,1440,507731597,null],["bench",1,null,null,null,1440,2713503981,null],["bench",2,null,null,"garden",1440,3245541197,null],["bench",3,null,null,null,1440,1604781805,null],["pine",0,null,null,null,4560,2184199425,null],["pine",1,null,null,null,4560,1958136145,null],["pine",2,null,null,"garden",4560,3952503933,null],["pine",3,null,null,null,4560,1629707901,null],["birch",0,null,null,null,13200,4287172964,null],["birch",1,null,null,null,13200,566753464,null],["birch",2,null,null,"garden",13200,997463412,null],["birch",3,null,null,null,13200,3991256048,null],["maple",0,null,null,null,13200,1476698922,null],["maple",1,null,null,null,13200,2135355390,null],["maple",2,null,null,"garden",13200,29256530,null],["maple",3,null,null,null,13200,3345050950,null],["palm",0,null,null,null,3960,739862663,null],["palm",1,null,null,null,3960,1901160023,null],["palm",2,null,null,"garden",3960,2374698203,null],["palm",3,null,null,null,3960,2128573795,null],["roses",0,null,null,null,55380,366577761,null],["roses",1,null,null,null,55380,3376404565,null],["roses",2,null,null,"garden",55380,2629423269,null],["roses",3,null,null,null,55380,1890526161,null],["tulips",0,null,null,null,33900,2679684314,null],["tulips",1,null,null,null,33900,2949893346,null],["tulips",2,null,null,"garden",33900,404250338,null],["tulips",3,null,null,null,33900,2092843314,null],["sunflowers",0,null,null,null,78420,1487891381,null],["sunflowers",1,null,null,null,78420,564867153,null],["sunflowers",2,null,null,"garden",78420,718315589,null],["sunflowers",3,null,null,null,78420,2154405009,null],["shrub",0,null,null,null,10800,622563645,null],["shrub",1,null,null,null,10800,701457077,null],["shrub",2,null,null,"garden",10800,2640325653,null],["shrub",3,null,null,null,10800,2613574149,null],["hedge",0,null,null,null,14760,2752908165,null],["hedge",1,null,null,null,14760,61787045,null],["hedge",2,null,null,"garden",14760,1644734725,null],["hedge",3,null,null,null,14760,1385995653,null],["topiary",0,null,null,null,8760,3851008269,null],["topiary",1,null,null,null,8760,4199654973,null],["topiary",2,null,null,"garden",8760,847846749,null],["topiary",3,null,null,null,8760,1531644709,null],["ornamental_grass",0,null,null,null,300,3775711108,null],["ornamental_grass",1,null,null,null,300,3482018040,null],["ornamental_grass",2,null,null,"garden",300,2244564558,null],["ornamental_grass",3,null,null,null,300,2181421906,null],["iron_bench",0,null,null,null,6000,429335693,null],["iron_bench",1,null,null,null,6000,2485769693,null],["iron_bench",2,null,null,"garden",6000,1948725533,null],["iron_bench",3,null,null,null,6000,42909229,null],["picnic",0,null,null,null,3720,1976562653,null],["picnic",1,null,null,null,3720,1019783141,null],["picnic",2,null,null,"garden",3720,2107957197,null],["picnic",3,null,null,null,3720,1096253925,null],["bin",0,null,null,null,5520,2046623537,null],["bin",1,null,null,null,5520,3741371625,null],["bin",2,null,null,"garden",5520,740442701,null],["bin",3,null,null,null,5520,2443659213,null],["lantern",0,null,null,null,4320,1847880801,null],["lantern",1,null,null,null,4320,1343857073,null],["lantern",2,null,null,"garden",4320,2000800449,null],["lantern",3,null,null,null,4320,3620464177,null],["tall_lamp",0,null,null,null,3360,3159098865,null],["tall_lamp",1,null,null,null,3360,4037612593,null],["tall_lamp",2,null,null,"garden",3360,708664449,null],["tall_lamp",3,null,null,null,3360,1984232625,null],["fountain",0,null,null,null,15360,1432951697,null],["fountain",1,null,null,null,15360,2109769425,null],["fountain",2,null,null,"garden",15360,664125061,null],["fountain",3,null,null,null,15360,4163788637,null],["statue",0,null,null,null,2280,373826029,null],["statue",1,null,null,null,2280,2121032877,null],["statue",2,null,null,"garden",2280,2811379145,null],["statue",3,null,null,null,2280,1297395185,null],["grand_fountain",0,null,null,null,37680,3491336337,null],["grand_fountain",1,null,null,null,37680,3127076797,null],["grand_fountain",2,null,null,"garden",37680,2495959021,null],["grand_fountain",3,null,null,null,37680,1733575121,null],["flower_island",0,null,null,null,94080,2175980861,null],["flower_island",1,null,null,null,94080,342752373,null],["flower_island",2,null,null,"garden",94080,32059425,null],["flower_island",3,null,null,null,94080,3341233953,null],["garden_gazebo",0,null,null,null,21840,782385845,null],["garden_gazebo",1,null,null,null,21840,1972771385,null],["garden_gazebo",2,null,null,"garden",21840,2495543445,null],["garden_gazebo",3,null,null,null,21840,466262993,null],["hedge_row",0,null,null,null,29160,1373652557,null],["hedge_row",1,null,null,null,29160,713746813,null],["hedge_row",2,null,null,"garden",29160,1706288861,null],["hedge_row",3,null,null,null,29160,202225005,null],["lily_pond",0,null,null,null,102480,550469905,null],["lily_pond",1,null,null,null,102480,152503053,null],["lily_pond",2,null,null,"garden",102480,1527739653,null],["lily_pond",3,null,null,null,102480,2948936273,null]];
for(const [id,rot,part,paving,base,length,expected,delay] of baseline){
 const mesh=capture({b:{id,x:3,z:5,rot},paving,base,part});
 if((id==='burger'||id==='lemonade')&&part!=='site'){
  // SHOP-VIS-01 intentionally replaces these model bytes. Site pads and every unrelated fixture remain exact.
  assert(mesh.verts.length>0&&mesh.verts.every(Number.isFinite),id+' '+part);
  if(part==='track')assert.equal(mesh.delays.length,mesh.verts.length/10);
  continue;
 }
 assert.equal(mesh.verts.length,length,id+' '+rot+' '+part);assert(mesh.verts.every(Number.isFinite));
 assert.equal(hash(mesh.verts),expected,id+' '+rot+' '+part);
 assert.equal(mesh.delays?hash(mesh.delays):null,delay,id+' '+rot+' '+part+' delays');
}
console.log('Static model mesh parity and intentional kiosk geometry checks: '+baseline.length+' baseline cases passed.');
