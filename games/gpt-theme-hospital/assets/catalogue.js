'use strict';
const HospitalAssetCatalogue=(function(P,R,DoctorDesk,ExamBed,WardBed,Chair){
 const {rounded,ball,cylinder}=P;
 const {chair,desk,bed,plant}=R;
 const entries=[
 {id:"reception",limit:1,minArea:6,name:"Reception",icon:"▤",w:4,h:3,cost:1800,color:"#83c9c2",category:"Rooms",family:"room",parts:[...desk(.55,1.32,2.65),...chair(1.7,.45),...plant(3.05,.35)]},
 {id:"gp",minArea:6,name:"GP office",icon:"✚",w:4,h:4,cost:3200,color:"#a5d1e6",category:"Rooms",family:"room",parts:[...desk(.45,.55),...chair(.9,1.65),...bed(2.45,.7,"#91c9d6"),rounded(.4,2.65,1.05,.42,28,"#d9e6d9"),...plant(2.95,2.9)]},
 {id:"pharmacy",minArea:6,name:"Pharmacy",icon:"✦",w:4,h:3,cost:2800,color:"#b6db9e",category:"Rooms",family:"room",parts:[rounded(.45,.35,3.1,.48,35,"#b6d1b8"),...Array.from({length:6},(_,i)=>rounded(.56+i*.46,.42,.3,.28,6,["#e8a16e","#8cbfdc","#f2d17e"][i%3],{base:35})),...desk(.6,1.65,2.65),...chair(2,.9)]},
 {id:"ward",minArea:8,name:"Ward",icon:"▰",w:5,h:4,cost:4500,color:"#c8bee8",category:"Rooms",family:"room",parts:[...bed(.6,.55,"#8daddd"),...bed(2.05,.55,"#8cc9bd"),...bed(3.5,.55,"#b8a6db"),rounded(.7,2.65,.65,.55,18,"#e7cfaa"),...plant(3.7,2.8)]},
 {id:"bench",name:"Waiting bench",icon:"▱",w:2,h:1,cost:150,color:"#e2a96b",category:"Objects",family:"prop",parts:[rounded(.12,.22,.18,.55,11,"#687e8b"),rounded(1.7,.22,.18,.55,11,"#687e8b"),rounded(.07,.19,1.86,.65,6,"#e1ae72",{base:11}),rounded(.08,.11,1.84,.19,19,"#e9bd83",{base:10}),rounded(.04,.24,.12,.47,5,"#7c9a9c",{base:19}),rounded(1.84,.24,.12,.47,5,"#7c9a9c",{base:19})]},
 {id:"plant",name:"Plant",icon:"♧",w:1,h:1,cost:80,color:"#80c786",category:"Objects",family:"prop",parts:plant(.05,.05)},
 {id:"bathroom",name:"Bathroom",icon:"▣",w:3,h:3,cost:1200,color:"#b8dce0",category:"Rooms",family:"room",minArea:4,parts:[]},
 {id:"reception-desk",name:"Reception desk",icon:"▤",w:3,h:1,cost:500,color:"#83c9c2",category:"Objects",family:"prop",rooms:["reception"],parts:desk(.15,.12,2.65)},
 DoctorDesk,
 ExamBed,
 WardBed,
 {id:"medicine-cabinet",name:"Medicine cabinet",icon:"▦",w:2,h:1,cost:450,color:"#b6db9e",category:"Objects",family:"prop",rooms:["pharmacy"],parts:[rounded(.08,.1,1.84,.7,35,"#b6d1b8"),...Array.from({length:3},(_,i)=>rounded(.2+i*.53,.25,.3,.28,6,["#e8a16e","#8cbfdc","#f2d17e"][i],{base:35}))]},
 {id:"toilet",name:"Toilet",icon:"◉",w:1,h:1,cost:180,color:"#e9f4f1",category:"Objects",family:"prop",rooms:["bathroom"],parts:[cylinder(.25,.3,.5,.58,12,"#d7e9e9"),rounded(.19,.3,.62,.61,7,"#f9f9f0",{base:12}),rounded(.18,.08,.64,.24,26,"#f5faf3"),cylinder(.34,.46,.32,.3,1,"#86afbd",{base:19})]},
 {id:"sink",name:"Sink",icon:"◡",w:1,h:1,cost:120,color:"#e9f4f1",category:"Objects",family:"prop",rooms:["bathroom"],parts:[rounded(.33,.3,.34,.36,20,"#a7c6c4"),rounded(.12,.14,.76,.65,6,"#f4faf6",{base:20}),rounded(.28,.31,.44,.34,1,"#87b8c2",{base:26}),cylinder(.43,.16,.14,.14,8,"#829d9f",{base:26})]},
 Chair,
 {id:"bin",name:"Waste bin",icon:"▥",w:1,h:1,cost:60,color:"#93a9b7",category:"Objects",family:"prop",parts:[cylinder(.24,.24,.52,.52,20,"#90a7ab"),cylinder(.2,.2,.6,.6,4,"#6d8993",{base:20})]}
 ];
 return entries;
})(typeof module!=='undefined'?require('./shared/primitives.js'):HospitalAssetPrimitives,
 typeof module!=='undefined'?require('./shared/recipes.js'):HospitalAssetRecipes,
 typeof module!=='undefined'?require('./props/furniture/doctor-desk/definition.js'):HospitalDoctorDeskDefinition,
 typeof module!=='undefined'?require('./props/medical/exam-bed/definition.js'):HospitalExamBedDefinition,
 typeof module!=='undefined'?require('./props/medical/ward-bed/definition.js'):HospitalWardBedDefinition,
 typeof module!=='undefined'?require('./props/furniture/chair/definition.js'):HospitalChairDefinition);
if(typeof module!=='undefined')module.exports=HospitalAssetCatalogue;
