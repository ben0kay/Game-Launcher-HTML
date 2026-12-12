'use strict';
const HospitalModel=(function modelFactory(A,L){
 const W=L.owned.w,H=L.owned.h,START=30000,KEY="gpt-theme-hospital-save-v1",types=A.types;
 const fresh=()=>({version:3,cash:START,minute:480,objects:[],nextId:1,speed:1});
 const k=(x,y)=>x+","+y, same=(a,b)=>a[0]===b[0]&&a[1]===b[1], reserved=(x,y)=>x>=11&&x<=12;
 const size=(key,rot=0)=>rot%2?[types[key].h,types[key].w]:[types[key].w,types[key].h];
 const isRoom=o=>types[o.key].family==="room";
 const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]];
 function cellsFor(o){if(isRoom(o))return o.cells;const [w,h]=size(o.key,o.rot),a=[];for(let y=o.y;y<o.y+h;y++)for(let x=o.x;x<o.x+w;x++)a.push([x,y]);return a}
 const contains=(o,x,y)=>isRoom(o)?o.cells.some(c=>c[0]===x&&c[1]===y):x>=o.x&&y>=o.y&&x<o.x+size(o.key,o.rot)[0]&&y<o.y+size(o.key,o.rot)[1];
 const roomAt=(s,x,y)=>s.objects.find(o=>isRoom(o)&&contains(o,x,y));
 const propAt=(s,x,y)=>s.objects.find(o=>!isRoom(o)&&contains(o,x,y));
 const at=(s,x,y)=>propAt(s,x,y)||roomAt(s,x,y);
 function outline(vertices){
  if(!Array.isArray(vertices)||vertices.length<5||vertices.length>2*(W+1)*(H+1)||!vertices.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)&&p[0]>=0&&p[0]<=W&&p[1]>=0&&p[1]<=H)||!same(vertices[0],vertices.at(-1)))return {error:"Close the wall outline first"};
  const seen=new Set([k(...vertices[0])]),edges=[];
  for(let i=1;i<vertices.length;i++){const [x,y]=vertices[i-1],[a,b]=vertices[i];if((x===a)===(y===b))return {error:"Walls must be horizontal or vertical"};const dx=Math.sign(a-x),dy=Math.sign(b-y);let u=x,v=y;while(u!==a||v!==b){const n=[u+dx,v+dy],key=k(...n),closing=i===vertices.length-1&&same(n,vertices[0]);if(seen.has(key)&&!closing)return {error:"Walls cannot cross or touch themselves"};seen.add(key);edges.push([[u,v],n]);[u,v]=n}}
  const cells=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){let inside=false;for(const [[a,b],[c,d]] of edges)if(a===c&&(b>y+.5)!==(d>y+.5)&&a>x+.5)inside=!inside;if(inside)cells.push([x,y])}
  if(!cells.length)return {error:"Room must enclose tiles"};
  return {cells,edges};
 }
 // The actual exterior perimeter has an opening at the main entrance.
 function outerEdge(a,b){return (a[0]===b[0]&&(a[0]===0||a[0]===W))||(a[1]===b[1]&&(a[1]===0||(a[1]===H&&!(Math.min(a[0],b[0])<13&&Math.max(a[0],b[0])>11))))}
 const perimeter=[];for(let x=0;x<W;x++)perimeter.push([x,0]);for(let y=0;y<H;y++)perimeter.push([W,y]);for(let x=W;x>0;x--)perimeter.push([x,H]);for(let y=H;y>0;y--)perimeter.push([0,y]);
 function closureCandidates(vertices){if(vertices.length<2)return [];const a=vertices[0],b=vertices.at(-1);if(same(a,b))return [vertices];const start=perimeter.findIndex(p=>same(p,b)),end=perimeter.findIndex(p=>same(p,a));if(start<0||end<0)return [];const out=[];for(const dir of [1,-1]){let i=start,route=[],prev=b,ok=true;while(i!==end){i=(i+dir+perimeter.length)%perimeter.length;const next=perimeter[i];if(!outerEdge(prev,next)){ok=false;break}route.push(next);prev=next}if(ok)out.push([...vertices,...route])}return out}
 function doorOptions(cells){const set=new Set(cells.map(c=>k(...c))),out=[];for(const [x,y] of cells)for(const [dx,dy,edge] of [[0,-1,[[x,y],[x+1,y]]],[1,0,[[x+1,y],[x+1,y+1]]],[0,1,[[x,y+1],[x+1,y+1]]],[-1,0,[[x,y],[x,y+1]]]])if(!set.has(k(x+dx,y+dy))&&L.contains(L.owned,x+dx,y+dy))out.push({inside:[x,y],outside:[x+dx,y+dy],edge});return out}
 const doorKey=d=>d?d.inside.join(",")+":"+d.outside.join(","):"";
 const doorsOf=o=>o.doors||[];
 function doorBlocked(s,x,y){return s.objects.some(o=>isRoom(o)&&doorsOf(o).some(d=>[d.inside,d.outside].some(c=>same(c,[x,y]))))}
 function accessProtected(s,reach){return s.objects.every(o=>!isRoom(o)||doorsOf(o).every(d=>reach.has(k(...d.outside))))}
 function doorPlan(s,o,d){if(!o||!s.objects.includes(o)||!isRoom(o)||!d)return {error:"Select a room wall"};const candidate=doorOptions(o.cells).find(v=>doorKey(v)===doorKey(d));if(!candidate)return {error:"Doors must face an interior corridor"};if(doorsOf(o).some(v=>doorKey(v)===doorKey(candidate)))return {door:candidate,existing:true};if(roomAt(s,...candidate.outside)||propAt(s,...candidate.outside)||propAt(s,...candidate.inside))return {error:"Clear both sides of the doorway"};if(!reachable(s).has(k(...candidate.outside)))return {error:"Door must connect to an accessible corridor"};return {door:candidate}}
 function addDoor(s,o,d){const p=doorPlan(s,o,d);if(p.error||p.existing)return p.error?p:{error:"Door already exists"};o.doors.push(p.door);return p}
 function removeDoor(o,d){const i=doorsOf(o).findIndex(v=>doorKey(v)===doorKey(d));if(i<0)return false;o.doors.splice(i,1);return true}
 function reachable(s,extra=[]){const blocked=new Set(extra.map(c=>k(...c)));for(const o of s.objects)for(const c of cellsFor(o))blocked.add(k(...c));const start=[11,H-1],seen=new Set([k(...start)]),q=[start];for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,id=k(a,b);if(L.contains(L.owned,a,b)&&!blocked.has(id)&&!seen.has(id)){seen.add(id);q.push([a,b])}}}return seen}
 const cost=(key,n)=>Math.ceil(types[key].cost*n/(types[key].w*types[key].h));
 function roomPlan(s,key,vertices,opts={}){
  const t=types[key];if(!t||t.family!=="room")return {error:"Choose a room type"};if(!opts.legacy&&t.limit&&s.objects.filter(o=>o.key===key).length>=t.limit)return {error:"Only one "+t.name+" allowed"};
  const p=outline(vertices);if(p.error)return p;if(p.cells.length<(t.minArea||4))return {error:"Minimum "+(t.minArea||4)+" tiles"};
  for(const [x,y] of p.cells){if(reserved(x,y))return {error:"Keep the main corridor clear"};if(at(s,x,y)||doorBlocked(s,x,y))return {error:"Room overlaps construction or a doorway"}}
  const reach=reachable(s,p.cells);if(!accessProtected(s,reach))return {error:"Keep existing rooms accessible"};
  const price=cost(key,p.cells.length);if(!opts.ignoreCash&&s.cash<price)return {error:"Not enough cash"};
  return {...p,vertices,price};
 }
 function draftPlan(s,key,vertices){const candidates=closureCandidates(vertices);if(!candidates.length)return {error:"Close the outline or connect both ends to the outer wall"};const plans=candidates.map(v=>roomPlan(s,key,v));return plans.filter(p=>!p.error).sort((a,b)=>a.cells.length-b.cells.length||a.vertices.length-b.vertices.length)[0]||plans[0];
 }
 function buildRoom(s,key,vertices){const p=draftPlan(s,key,vertices);if(p.error)return p;const object={id:s.nextId++,key,x:Math.min(...p.cells.map(c=>c[0])),y:Math.min(...p.cells.map(c=>c[1])),rot:0,vertices:p.vertices.map(c=>[...c]),cells:p.cells,doors:[]};s.objects.push(object);s.cash-=p.price;return {object}}
 function allowed(key,room){const t=types[key];return !!t&&t.family==="prop"&&(!t.rooms||!!room&&t.rooms.includes(room.key))}
 function geometry(s,key,x,y,rot=0,roomId=null){
  const t=types[key];if(!t||t.family!=="prop"||!Number.isInteger(x)||!Number.isInteger(y)||![0,1].includes(rot))return "Invalid prop";
  const room=roomId==null?null:s.objects.find(o=>o.id===roomId&&isRoom(o));if(roomId!=null&&!room||!allowed(key,room))return "Not available in this room";
  const [w,h]=size(key,rot);for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(!L.contains(L.owned,i,j))return "Outside owned hospital";if(reserved(i,j))return "Keep the main corridor clear";if(propAt(s,i,j)||doorBlocked(s,i,j))return "Space or doorway occupied";if(room?(roomAt(s,i,j)!==room):!!roomAt(s,i,j))return room?"Keep furniture inside the selected room":"Select a room to furnish it"}
  if(!room){const reach=reachable(s,cellsFor({key,x,y,rot}));if(!accessProtected(s,reach))return "Keep room access clear"}return "";
 }
 function valid(s,key,x,y,rot=0,roomId=null){return geometry(s,key,x,y,rot,roomId)||(s.cash<types[key].cost?"Not enough cash":"")}
 function place(s,key,x,y,rot=0,roomId=null){const error=valid(s,key,x,y,rot,roomId);if(error)return {error};const object={id:s.nextId++,key,x,y,rot,roomId};s.objects.push(object);s.cash-=types[key].cost;return {object}}
 function remove(s,id){if(!s.objects.some(o=>o.id===id))return false;s.objects=s.objects.filter(o=>o.id!==id&&o.roomId!==id);return true}
 function restore(raw){try{const d=typeof raw==="string"?JSON.parse(raw):raw;if(!d||![1,2,3].includes(d.version)||!Array.isArray(d.objects)||d.objects.length>W*H*2||!Number.isFinite(d.cash)||d.cash<0||d.cash>START||!Number.isFinite(d.minute)||d.minute<0)return null;const s=fresh(),ids=new Set();for(const o of d.objects){if(!o||!types[o.key]||!Number.isSafeInteger(o.id)||o.id<1||o.id>=Number.MAX_SAFE_INTEGER||ids.has(o.id))return null;ids.add(o.id)}
  if(d.version===1){for(const o of d.objects.filter(isRoom)){const [w,h]=size(o.key,o.rot),vertices=rect(o.x,o.y,w,h),p=outline(vertices);if(p.error||p.cells.some(([x,y])=>reserved(x,y)||at(s,x,y)))return null;s.objects.push({id:o.id,key:o.key,x:o.x,y:o.y,rot:0,vertices,cells:p.cells,doors:[]})}for(const o of d.objects.filter(o=>!isRoom(o))){if(geometry(s,o.key,o.x,o.y,o.rot,null))return null;s.objects.push({...o,roomId:null})}}
  else{for(const o of d.objects.filter(isRoom)){const p=outline(o.vertices);if(p.error||p.cells.some(([x,y])=>reserved(x,y)||at(s,x,y)))return null;const rawDoors=d.version===2?(o.door?[o.door]:[]):o.doors;if(!Array.isArray(rawDoors)||rawDoors.length>p.edges.length)return null;const doors=[];for(const v of rawDoors){const door=doorOptions(p.cells).find(d=>doorKey(d)===doorKey(v));if(!door||doors.some(d=>doorKey(d)===doorKey(door)))return null;doors.push(door)}s.objects.push({id:o.id,key:o.key,x:Math.min(...p.cells.map(c=>c[0])),y:Math.min(...p.cells.map(c=>c[1])),rot:0,vertices:o.vertices,cells:p.cells,doors})}for(const o of s.objects.filter(isRoom)){if(doorsOf(o).some(d=>roomAt(s,...d.outside)))return null}for(const o of d.objects.filter(o=>!isRoom(o))){if(geometry(s,o.key,o.x,o.y,o.rot,o.roomId??null))return null;s.objects.push({id:o.id,key:o.key,x:o.x,y:o.y,rot:o.rot,roomId:o.roomId??null})}}
  s.cash=d.cash;s.minute=Math.floor(d.minute);s.speed=[0,1,2,4].includes(d.speed)?d.speed:1;s.nextId=Math.max(1,Number.isSafeInteger(d.nextId)&&d.nextId>0?d.nextId:1,...s.objects.map(o=>o.id+1));return s}catch{return null}}
 return {W,H,START,KEY,types,fresh,size,reserved,contains,at,roomAt,propAt,isRoom,rect,outline,outerEdge,draftPlan,roomPlan,buildRoom,doorOptions,doorsOf,doorPlan,addDoor,removeDoor,allowed,valid,place,remove,restore,cellsFor};
})(typeof module!=='undefined'?require('./assets.js'):HospitalAssets,typeof module!=='undefined'?require('./land.js'):HospitalLand);
if(typeof module!=='undefined')module.exports=HospitalModel;
