'use strict';
const HospitalModel=(function modelFactory(A,L){
 const W=L.owned.w,H=L.owned.h,START=30000,KEY="gpt-theme-hospital-save-v1",types=A.types;
 const fresh=()=>({version:1,cash:START,minute:480,objects:[],nextId:1,speed:1});
 const size=(key,rot=0)=>{const t=types[key];return rot%2?[t.h,t.w]:[t.w,t.h]};
 const reserved=(x,y)=>x>=11&&x<=12;
 const contains=(o,x,y)=>{const [w,h]=size(o.key,o.rot);return x>=o.x&&x<o.x+w&&y>=o.y&&y<o.y+h};
 const at=(s,x,y)=>s.objects.find(o=>contains(o,x,y));
 function geometry(s,key,x,y,rot=0){if(!types[key]||!Number.isInteger(x)||!Number.isInteger(y)||![0,1].includes(rot))return "Invalid selection";const [w,h]=size(key,rot),b=L.owned;if(!L.contains(b,x,y)||!L.contains(b,x+w-1,y+h-1))return "Outside owned hospital";for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(reserved(i,j))return "Keep the main corridor clear";if(at(s,i,j))return "Space occupied"}return ""}
 function valid(s,key,x,y,rot=0){return geometry(s,key,x,y,rot)||(s.cash<types[key].cost?"Not enough cash":"")}
 function place(s,key,x,y,rot=0){const error=valid(s,key,x,y,rot);if(error)return {error};const object={id:s.nextId++,key,x,y,rot};s.objects.push(object);s.cash-=types[key].cost;return {object}}
 function remove(s,id){const i=s.objects.findIndex(o=>o.id===id);if(i<0)return false;s.objects.splice(i,1);return true}
 function restore(raw){try{const d=typeof raw==="string"?JSON.parse(raw):raw;if(!d||d.version!==1||!Array.isArray(d.objects)||d.objects.length>W*H||!Number.isFinite(d.cash)||d.cash<0||d.cash>START||!Number.isFinite(d.minute)||d.minute<0)return null;const s=fresh();for(const o of d.objects){if(!o||!Number.isSafeInteger(o.id)||o.id<1||o.id>=Number.MAX_SAFE_INTEGER||s.objects.some(a=>a.id===o.id)||geometry(s,o.key,o.x,o.y,o.rot))return null;s.objects.push({id:o.id,key:o.key,x:o.x,y:o.y,rot:o.rot})}s.cash=d.cash;s.minute=Math.floor(d.minute);s.nextId=Math.max(1,Number.isSafeInteger(d.nextId)&&d.nextId>0?d.nextId:1,...s.objects.map(o=>o.id+1));s.speed=[0,1,2,4].includes(d.speed)?d.speed:1;return s}catch{return null}}
 return {W,H,START,KEY,types,fresh,size,reserved,contains,at,valid,place,remove,restore};
})(typeof module!=='undefined'?require('./assets.js'):HospitalAssets,typeof module!=='undefined'?require('./land.js'):HospitalLand);
if(typeof module!=='undefined')module.exports=HospitalModel;
