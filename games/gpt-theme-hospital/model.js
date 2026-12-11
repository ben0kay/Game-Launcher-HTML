'use strict';
const HospitalModel = (function hospitalModel(){
 const W=24,H=18,START=30000,KEY="gpt-theme-hospital-save-v1";
 const types={reception:{name:"Reception",icon:"▤",w:4,h:3,cost:1800,color:"#4da9ac",category:"Rooms"},gp:{name:"GP office",icon:"✚",w:4,h:4,cost:3200,color:"#68b7d0",category:"Rooms"},pharmacy:{name:"Pharmacy",icon:"✦",w:4,h:3,cost:2800,color:"#8dc58a",category:"Rooms"},ward:{name:"Ward",icon:"▰",w:5,h:4,cost:4500,color:"#a6a0d5",category:"Rooms"},bench:{name:"Waiting bench",icon:"▱",w:2,h:1,cost:150,color:"#e2a96b",category:"Objects"},plant:{name:"Plant",icon:"♧",w:1,h:1,cost:80,color:"#80c786",category:"Objects"}};
 const fresh=()=>({version:1,cash:START,minute:480,objects:[],nextId:1,speed:1});
 const size=(key,rot=0)=>{const t=types[key];return rot%2?[t.h,t.w]:[t.w,t.h]};
 const reserved=(x,y)=>x>=11&&x<=12;
 const contains=(o,x,y)=>{const [w,h]=size(o.key,o.rot);return x>=o.x&&x<o.x+w&&y>=o.y&&y<o.y+h};
 const at=(s,x,y)=>s.objects.find(o=>contains(o,x,y));
 function valid(s,key,x,y,rot=0){if(!types[key]||!Number.isInteger(x)||!Number.isInteger(y)||![0,1].includes(rot))return "Invalid selection";const [w,h]=size(key,rot);if(x<0||y<0||x+w>W||y+h>H)return "Outside hospital";if(s.cash<types[key].cost)return "Not enough cash";for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(reserved(i,j))return "Keep the main corridor clear";if(at(s,i,j))return "Space occupied"}return ""}
 function place(s,key,x,y,rot=0){const error=valid(s,key,x,y,rot);if(error)return {error};const object={id:s.nextId++,key,x,y,rot};s.objects.push(object);s.cash-=types[key].cost;return {object}}
 function remove(s,id){const i=s.objects.findIndex(o=>o.id===id);if(i<0)return false;s.objects.splice(i,1);return true}
 function restore(raw){try{const d=typeof raw==="string"?JSON.parse(raw):raw;if(!d||d.version!==1||!Array.isArray(d.objects)||d.objects.length>W*H||!Number.isFinite(d.cash)||d.cash<0||d.cash>START||!Number.isFinite(d.minute)||d.minute<0)return null;const s=fresh();for(const o of d.objects){if(!o||!Number.isInteger(o.id)||o.id<1||s.objects.some(a=>a.id===o.id))return null;const p=place(s,o.key,o.x,o.y,o.rot);if(p.error)return null;p.object.id=o.id}s.cash=d.cash;s.minute=Math.floor(d.minute);s.nextId=Math.max(1,...s.objects.map(o=>o.id+1));s.speed=[0,1,2,4].includes(d.speed)?d.speed:1;return s}catch{return null}}
 return {W,H,START,KEY,types,fresh,size,reserved,contains,at,valid,place,remove,restore};
})();
if(typeof module !== 'undefined') module.exports=HospitalModel;
