'use strict';
const ParkMapSlots=(()=>{
 const mapName=value=>typeof value==='string'?value.trim():'';
 const mapKey=name=>mapName(name).toLowerCase();
 const validStars=value=>Number.isInteger(value)&&value>=0&&value<=10;

 function read(store,key){
  try{return JSON.parse(store.getItem(key))}catch{return null}
 }
 function write(store,key,value){
  try{store.setItem(key,JSON.stringify(value));return true}catch{return false}
 }
 function create(normalize,prepare,{legacyKey,mapsKey}){
  function savedMaps(store){
   const raw=read(store,mapsKey),maps=[];
   if(Array.isArray(raw))for(const entry of raw){
    const name=mapName(entry?.name);
    if(!name||name.length>60)continue;
    const park=normalize(entry.park);
    if(park)maps.push({name,park,...(validStars(entry.ratingStars)?{ratingStars:entry.ratingStars}:{})});
   }
   const legacy=normalize(read(store,legacyKey));
   if(legacy)maps.push({name:'Previous park (legacy save)',park:legacy,legacy:true});
   return maps;
  }

  function saveMap(store,name,state,currentName=null,ratingStars){
   name=mapName(name);
   if(!name||name.length>60)return {ok:false,reason:'Enter a map name of up to 60 characters'};
   const park=normalize(state);
   if(!park)return {ok:false,reason:'This park could not be saved'};

   // Read the stored slots directly. The load menu filters incompatible parks.
   let maps;
   try{
    const raw=store.getItem(mapsKey);
    maps=raw==null?[]:JSON.parse(raw);
   }catch{
    return {ok:false,reason:'Saved maps could not be read. Existing data was kept.'};
   }
   if(!Array.isArray(maps))return {ok:false,reason:'Saved maps could not be read. Existing data was kept.'};

   const key=mapKey(name),matches=maps.filter(entry=>mapKey(entry?.name)===key);
   if(matches.length){
    if(matches.length>1||key!==mapKey(currentName))return {ok:false,reason:'That map name is already taken. Choose another name.'};
    if(!normalize(matches[0].park))return {ok:false,reason:'That saved map cannot be read. Choose another name.'};
   }
   prepare(park);
   const next=[{name,park,...(validStars(ratingStars)?{ratingStars}:{})},...maps.filter(entry=>entry!==matches[0])];
   return write(store,mapsKey,next)?{ok:true,name}:{ok:false,reason:'Unable to save. Browser storage may be full or unavailable.'};
  }

  return {savedMaps,saveMap};
 }
 return {read,write,create};
})();
if(typeof module!=='undefined')module.exports=ParkMapSlots;
