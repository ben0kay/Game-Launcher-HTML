'use strict';
// Asset IDs are persistent save keys. Add catalogue records and local-space parts here; never recycle IDs.
const HospitalAssets=(function assetFactory(){
 const shape=(kind,x,y,w,h,z,color,opts={})=>({kind,x,y,w,h,z,color,...opts});
 const rounded=(x,y,w,h,z,color,opts)=>shape("rounded",x,y,w,h,z,color,opts);
 const ball=(x,y,w,h,z,color,opts)=>shape("ball",x,y,w,h,z,color,opts);
 const cylinder=(x,y,w,h,z,color,opts)=>shape("cylinder",x,y,w,h,z,color,opts);
 const chair=(x,y,c="#4b9aa6")=>[rounded(x,y,.58,.58,7,"#54747d"),rounded(x+.03,y+.03,.52,.52,5,c,{base:7}),rounded(x+.02,y,.54,.15,18,c,{base:5})];
 const desk=(x,y,w=1.5)=>[rounded(x,y,w,.67,22,"#9bc7bd",{radius:.08}),rounded(x-.035,y-.04,w+.07,.75,4,"#f0dec0",{base:22}),rounded(x+.18,y+.13,.4,.13,10,"#354f65",{base:26}),rounded(x+.22,y+.27,.32,.18,1,"#f6f9f2",{base:26})];
 const bed=(x,y,c="#78b2d7")=>[rounded(x,y,.9,1.65,10,"#93a9b7"),rounded(x-.02,y-.02,.94,1.69,6,"#fffdf2",{base:10}),rounded(x+.07,y+.10,.76,.36,5,"#fffdf8",{base:16}),rounded(x+.04,y+.52,.82,1.08,5,c,{base:16,radius:.14}),rounded(x,y,.9,.11,28,"#92aeb8")];
 const plant=(x,y)=>[cylinder(x+.17,y+.17,.56,.56,13,"#c88755"),cylinder(x+.13,y+.13,.64,.64,4,"#e1a675",{base:12}),ball(x+.05,y+.05,.8,.8,28,"#50a949",{base:15}),ball(x+.02,y+.13,.42,.42,20,"#6ecb52",{base:15}),ball(x+.43,y+.12,.4,.4,19,"#388c50",{base:18}),ball(x+.24,y-.03,.45,.45,19,"#8bd45b",{base:25})];
 const entries=[
 {id:"reception",limit:1,minArea:6,name:"Reception",icon:"▤",w:4,h:3,cost:1800,color:"#83c9c2",category:"Rooms",family:"room",parts:[...desk(.55,1.32,2.65),...chair(1.7,.45),...plant(3.05,.35)]},
 {id:"gp",minArea:6,name:"GP office",icon:"✚",w:4,h:4,cost:3200,color:"#a5d1e6",category:"Rooms",family:"room",parts:[...desk(.45,.55),...chair(.9,1.65),...bed(2.45,.7,"#91c9d6"),rounded(.4,2.65,1.05,.42,28,"#d9e6d9"),...plant(2.95,2.9)]},
 {id:"pharmacy",minArea:6,name:"Pharmacy",icon:"✦",w:4,h:3,cost:2800,color:"#b6db9e",category:"Rooms",family:"room",parts:[rounded(.45,.35,3.1,.48,35,"#b6d1b8"),...Array.from({length:6},(_,i)=>rounded(.56+i*.46,.42,.3,.28,6,["#e8a16e","#8cbfdc","#f2d17e"][i%3],{base:35})),...desk(.6,1.65,2.65),...chair(2,.9)]},
 {id:"ward",minArea:8,name:"Ward",icon:"▰",w:5,h:4,cost:4500,color:"#c8bee8",category:"Rooms",family:"room",parts:[...bed(.6,.55,"#8daddd"),...bed(2.05,.55,"#8cc9bd"),...bed(3.5,.55,"#b8a6db"),rounded(.7,2.65,.65,.55,18,"#e7cfaa"),...plant(3.7,2.8)]},
 {id:"bench",name:"Waiting bench",icon:"▱",w:2,h:1,cost:150,color:"#e2a96b",category:"Objects",family:"prop",parts:[rounded(.12,.22,.18,.55,11,"#687e8b"),rounded(1.7,.22,.18,.55,11,"#687e8b"),rounded(.07,.19,1.86,.65,6,"#e1ae72",{base:11}),rounded(.08,.11,1.84,.19,19,"#e9bd83",{base:10}),rounded(.04,.24,.12,.47,5,"#7c9a9c",{base:19}),rounded(1.84,.24,.12,.47,5,"#7c9a9c",{base:19})]},
 {id:"plant",name:"Plant",icon:"♧",w:1,h:1,cost:80,color:"#80c786",category:"Objects",family:"prop",parts:plant(.05,.05)},
 {id:"bathroom",name:"Bathroom",icon:"▣",w:3,h:3,cost:1200,color:"#b8dce0",category:"Rooms",family:"room",minArea:4,parts:[]},
 {id:"reception-desk",name:"Reception desk",icon:"▤",w:3,h:1,cost:500,color:"#83c9c2",category:"Objects",family:"prop",rooms:["reception"],parts:desk(.15,.12,2.65)},
 {id:"doctor-desk",name:"Doctor desk",icon:"▤",w:2,h:1,cost:450,color:"#a5d1e6",category:"Objects",family:"prop",rooms:["gp"],parts:desk(.15,.12,1.65)},
 {id:"exam-bed",name:"Examination bed",icon:"▰",w:1,h:2,cost:350,color:"#91c9d6",category:"Objects",family:"prop",rooms:["gp"],parts:bed(.05,.1,"#91c9d6")},
 {id:"ward-bed",name:"Hospital bed",icon:"▰",w:1,h:2,cost:400,color:"#8daddd",category:"Objects",family:"prop",rooms:["ward"],parts:bed(.05,.1)},
 {id:"medicine-cabinet",name:"Medicine cabinet",icon:"▦",w:2,h:1,cost:450,color:"#b6db9e",category:"Objects",family:"prop",rooms:["pharmacy"],parts:[rounded(.08,.1,1.84,.7,35,"#b6d1b8"),...Array.from({length:3},(_,i)=>rounded(.2+i*.53,.25,.3,.28,6,["#e8a16e","#8cbfdc","#f2d17e"][i],{base:35}))]},
 {id:"toilet",name:"Toilet",icon:"◉",w:1,h:1,cost:180,color:"#e9f4f1",category:"Objects",family:"prop",rooms:["bathroom"],parts:[cylinder(.25,.3,.5,.58,12,"#d7e9e9"),rounded(.19,.3,.62,.61,7,"#f9f9f0",{base:12}),rounded(.18,.08,.64,.24,26,"#f5faf3"),cylinder(.34,.46,.32,.3,1,"#86afbd",{base:19})]},
 {id:"sink",name:"Sink",icon:"◡",w:1,h:1,cost:120,color:"#e9f4f1",category:"Objects",family:"prop",rooms:["bathroom"],parts:[rounded(.33,.3,.34,.36,20,"#a7c6c4"),rounded(.12,.14,.76,.65,6,"#f4faf6",{base:20}),rounded(.28,.31,.44,.34,1,"#87b8c2",{base:26}),cylinder(.43,.16,.14,.14,8,"#829d9f",{base:26})]},
 {id:"chair",name:"Chair",icon:"▱",w:1,h:1,cost:90,color:"#4b9aa6",category:"Objects",family:"prop",parts:chair(.2,.2)},
 {id:"bin",name:"Waste bin",icon:"▥",w:1,h:1,cost:60,color:"#93a9b7",category:"Objects",family:"prop",parts:[cylinder(.24,.24,.52,.52,20,"#90a7ab"),cylinder(.2,.2,.6,.6,4,"#6d8993",{base:20})]}
 ];
 const registry=Object.create(null);
 for(const a of entries){if(!/^[a-z][a-z0-9-]*$/.test(a.id)||registry[a.id]||!Number.isInteger(a.w)||!Number.isInteger(a.h)||a.w<1||a.h<1||a.cost<0||!["room","prop"].includes(a.family))throw Error("Invalid asset "+a.id);for(const p of a.parts){if(!["rounded","ball","cylinder"].includes(p.kind)||![p.x,p.y,p.w,p.h,p.z,p.base??0].every(Number.isFinite)||p.w<=0||p.h<=0||p.z<=0||p.x<0||p.y<0||p.x+p.w>a.w+.00001||p.y+p.h>a.h+.00001)throw Error("Invalid asset part "+a.id);Object.freeze(p)}Object.freeze(a.parts);if(a.rooms)Object.freeze(a.rooms);registry[a.id]=Object.freeze(a)}
 function orient(a,p,rot){return rot%2?{...p,x:a.h-p.y-p.h,y:p.x,w:p.h,h:p.w}:p}
 return Object.freeze({types:Object.freeze(registry),entries:Object.freeze(entries),orient});
})();
if(typeof module!=='undefined')module.exports=HospitalAssets;
