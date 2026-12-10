'use strict';
const PlannerModel=(()=>{
 const KEY='bens-life-planner-v1',categories=['Personal','Family','Appointment','Work','Task','Other'];
 const pad=n=>String(n).padStart(2,'0');
 const dateKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 function dateFrom(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;const [y,m,d]=s.split('-').map(Number);if(y<1900||y>2200)return null;const x=new Date(y,m-1,d,12);return dateKey(x)===s?x:null}
 function monthDays(year,month){const first=new Date(year,month,1,12),offset=first.getDay();return Array.from({length:42},(_,i)=>{const d=new Date(year,month,1-offset+i,12);return {date:dateKey(d),day:d.getDate(),inMonth:d.getMonth()===month}})}
 function normalize(e){if(!e||typeof e!=='object'||typeof e.id!=='string'||!e.id.trim()||e.id.length>128||typeof e.title!=='string'||!e.title.trim()||e.title.length>160||!dateFrom(e.date))throw Error('Invalid event record');const time=e.time||'';if(typeof time!=='string'||(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)))throw Error('Invalid time');if(e.notes!=null&&(typeof e.notes!=='string'||e.notes.length>2000))throw Error('Invalid notes');return {id:e.id,title:e.title.trim(),date:e.date,time,category:categories.includes(e.category)?e.category:'Other',notes:e.notes||'',completed:e.completed===true}}
 function read(raw){if(raw===null)return [];const obj=JSON.parse(raw);if(!obj||obj.version!==1||!Array.isArray(obj.events)||obj.events.length>10000)throw Error('Unrecognized calendar data');const seen=new Set();return obj.events.map(e=>{const n=normalize(e);if(seen.has(n.id))throw Error('Duplicate event ID');seen.add(n.id);return n})}
 const serialize=events=>JSON.stringify({version:1,events});
 const sort=(a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time)||a.title.localeCompare(b.title);
 function merge(existing,incoming){const all=new Map(existing.map(e=>[e.id,e]));for(const e of incoming)all.set(e.id,e);if(all.size>10000)throw Error('Too many entries');return [...all.values()].sort(sort)}
 return {KEY,categories,dateKey,dateFrom,monthDays,normalize,read,serialize,sort,merge};
})();
if(typeof module!=='undefined')module.exports=PlannerModel;
