'use strict';

const ParkGroundMess=(()=>{
 const types=new Map();
 function register(definition){
  const {id,name,model,cleaningMinutes,presentation,cleanliness,rotation='quarter',source='ground-'+id}=definition;
  if(typeof id!=='string'||!/^[a-z][a-z0-9-]*$/.test(id)||types.has(id)||
   ![name,model,source].every(value=>typeof value==='string'&&value.length)||
   (presentation!==undefined&&(typeof presentation!=='string'||!presentation.length))||!['quarter','none'].includes(rotation)||
   (definition.moodDrain!==undefined&&(!Number.isFinite(definition.moodDrain)||definition.moodDrain<0))||
   !Number.isFinite(cleaningMinutes)||cleaningMinutes<=0||!Number.isFinite(cleanliness)||cleanliness<0||cleanliness>1)
   throw new TypeError('Invalid ground mess definition: '+id);
  types.set(id,Object.freeze({...definition,rotation,source}));
 }
 register({id:'litter',name:'Litter',model:'litter',cleaningMinutes:2.5,presentation:'pickup',cleanliness:1,source:'ground-litter'});
 register({id:'vomit',name:'Vomit',model:'vomit',cleaningMinutes:5,presentation:'mop',cleanliness:1,source:'ground-vomit'});

 function restore(park,source,model){
  if(!Array.isArray(source.groundMess))return;
  const paths=new Set(park.builds.filter(b=>model.publicPath(b.id)).map(model.tileKey));
  const tiles=new Set(),ids=new Set(),records=[];
  for(const row of source.groundMess){
   if(!row||!types.has(row.type)||!paths.has(row.tile)||tiles.has(row.tile)||
    !Number.isSafeInteger(row.id)||row.id<=0||ids.has(row.id))continue;
   tiles.add(row.tile);ids.add(row.id);records.push({tile:row.tile,type:row.type,id:row.id});
  }
  if(records.length)park.groundMess=records;
 }
 const offsets=[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]];
 function create(model,park={},onChange){
  let network,revision=0,serial=0,records=park.groundMess??[];
  const validKey=model.validKey??model.MAP?.validKey;
  const byTile=new Map(),byId=new Map(),positions=new Map(),counts=new Map(),chunks=new Map(),chunkRows=new Map();
  const chunk=key=>{const {x,z}=model.tilePosition(key);return Math.floor(x/16)+':'+Math.floor(z/16);};
  const changed=key=>chunks.set(chunk(key),++revision);
  function add(row){
   byTile.set(row.tile,row);byId.set(row.id,row);
   const key=chunk(row.tile);let bucket=chunkRows.get(key);if(!bucket)chunkRows.set(key,bucket=new Set());bucket.add(row);
   counts.set(row.type,(counts.get(row.type)??0)+1);serial=Math.max(serial,row.id);
   onChange?.(row,types.get(row.type),true);
  }
  records=records.map(row=>Object.freeze({...row}));
  if(records.length)park.groundMess=records;
  for(let i=0;i<records.length;i++){add(records[i]);positions.set(records[i].id,i);}
  const publicTile=key=>network?.distance[key]>=0&&network.paths.has(key);
  function remove(id){
   const row=byId.get(id);
   if(!row)return false;
   byId.delete(id);byTile.delete(row.tile);counts.set(row.type,counts.get(row.type)-1);
   const key=chunk(row.tile),bucket=chunkRows.get(key);bucket.delete(row);if(!bucket.size)chunkRows.delete(key);
   const index=positions.get(id),last=records.pop();
   positions.delete(id);
   if(last!==row){records[index]=last;positions.set(last.id,index);}
   if(!records.length)delete park.groundMess;
   changed(row.tile);onChange?.(row,types.get(row.type),false);
   return true;
  }
  function sync(net){
   network=net;
   // Disconnection affects reachability, not the existence of existing mess.
   // Only demolition of the public tile removes the record.
   for(const row of byId.values())if(!net.paths.has(row.tile))remove(row.id);
  }
  function atOffset(x,z){return model.inside(x,z)?model.tileKey({x,z}):null;}
  function place(type,origin,variation=0){
   if(!types.has(type)||!publicTile(origin)||serial>=Number.MAX_SAFE_INTEGER)return null;
   let tile=origin;
   if(byTile.has(tile)){
    const {x,z}=model.tilePosition(origin);
    const start=(variation>>>0)%offsets.length;
    tile=null;
    for(let i=0;i<offsets.length;i++){
     const [dx,dz]=offsets[(i+start)%offsets.length],key=atOffset(x+dx,z+dz);
     if(key===null||!publicTile(key)||byTile.has(key))continue;
     if(dx&&dz&&!publicTile(atOffset(x+dx,z))&&!publicTile(atOffset(x,z+dz)))continue;
     tile=key;break;
    }
   }
   if(tile===null)return null;
   const row=Object.freeze({tile,type,id:++serial});
   positions.set(row.id,records.length);records.push(row);park.groundMess=records;add(row);changed(tile);
   return row;
  }
  function nearby(key,radius=1){
   if(!validKey(key))return [];
   const limit=Number.isFinite(radius)?Math.max(0,Math.min(12,Math.floor(radius))):0;
   const {x,z}=model.tilePosition(key),found=[];
   for(let dz=-limit;dz<=limit;dz++)for(let dx=-limit;dx<=limit;dx++){
    const row=byTile.get(atOffset(x+dx,z+dz));if(row)found.push(row);
   }
   return found;
  }
  // Only occupied chunks; rows are read when the chunk revision changes.
  function* visualChunks(){for(const [key,rows] of chunkRows)yield [key,{revision:chunks.get(key)??0,rows:rows.values()}]}
  return {sync,place,remove,nearby,visualChunks,type:id=>types.get(id),at:key=>byTile.get(key),count:type=>type===undefined?byTile.size:counts.get(type)??0,
   get revision(){return revision},localRevision:key=>validKey(key)?chunks.get(chunk(key))??0:0,entries:()=>byTile.values()};
 }
 return {register,type:id=>types.get(id),restore,create};
})();
if(typeof module!=='undefined')module.exports=ParkGroundMess;
