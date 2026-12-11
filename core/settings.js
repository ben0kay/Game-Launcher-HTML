'use strict';
// CORE-07: allowlisted, typed browser preferences. Never enumerate localStorage.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusSettings=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const themes=Object.freeze({classic:'Nexus Classic',midnight:'Midnight',tactical:'Tactical',light:'Light'});
 const widgets=Object.freeze({quick:'Quick launch',updates:"What's New",agenda:'Coming up',news:'Latest headlines',ai:'AI Intelligence',watch:'Watchlist',grocery:'Grocery list',recent:'Recently visited'});
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const bool=(v,d)=>typeof v==='boolean'?v:d;
 const choice=(v,options,d)=>options.includes(v)?v:d;
 const object=v=>plain(v)?v:{};
 const json={decode:JSON.parse,encode:JSON.stringify};
 const raw={decode:v=>v,encode:v=>v};
 const flag={decode:v=>v!=='0',encode:v=>v?'1':'0'};
 const schemas=Object.freeze({
  appearance:{label:'Portal appearance & homepage',key:'nexus-appearance-v1',version:1,codec:json,normalize(v){
   const p=v?.version===1?object(v):{};
   return {version:1,theme:choice(p.theme,Object.keys(themes),'classic'),homeTheme:choice(p.homeTheme,['inherit',...Object.keys(themes)],'inherit'),density:choice(p.density,['standard','compact','comfortable'],'standard'),width:choice(p.width,['standard','wide','narrow'],'standard'),hidden:Array.isArray(p.hidden)?Object.keys(widgets).filter(k=>p.hidden.includes(k)):[]};
  }},
  'arcade-library':{label:'Arcade sorting & density',key:'bens-arcade-library-preferences-v1',version:1,codec:json,normalize(v){const p=object(v);return {sort:choice(p.sort,['default','az','za','updated','oldest','played'],'default'),compact:bool(p.compact,false),mobileCompact:bool(p.mobileCompact,true)}}},
  'arcade-cards':{label:'Arcade card appearance',key:'bens-arcade-card-customization-v1',version:1,codec:json,normalize(v){const p=object(v),m=['large','compact','list'];return {desktop:choice(p.desktop,m,null),mobile:choice(p.mobile,m,null),description:choice(p.description,['auto','show','hide'],'auto'),art:bool(p.art,true),metadata:bool(p.metadata,true),secondary:choice(p.secondary,['inline','menu'],'inline')}}},
  'gps-drive':{label:'GPS driving camera',key:'nexus-gps-drive-v1',version:1,codec:json,normalize(v){const p=object(v);return {adaptive:bool(p.adaptive,true),pitch:choice(p.pitch,[0,25,38,50],38),hud:bool(p.hud,true)}}},
  'gps-smooth':{label:'GPS motion smoothing',key:'nexus-gps-smooth-v1',version:1,codec:flag,normalize:v=>bool(v,true)},
  'gps-render':{label:'GPS rendering profile',key:'nexus-gps-render-v1',version:1,codec:raw,normalize:v=>choice(v,['auto','performance','battery'],'auto')},
  'gps-skin':{label:'GPS map skin',key:'nexus-gps-skin-v1',version:1,codec:raw,normalize:v=>choice(v,['classic','nexus-dark'],'classic')},
  'gps-graphics':{label:'GPS map graphics',key:'nexus-gps-graphics-v1',version:1,codec:json,normalize(v){const p=object(v);return {buildings:bool(p.buildings,true),terrain:bool(p.terrain,false),relief:choice(p.relief,[1,1.5,2],1),nature:bool(p.nature,true),roads:bool(p.roads,true),lod:bool(p.lod,true)}}}
 });
 for(const s of Object.values(schemas))Object.freeze(s);
 const schema=id=>{if(typeof id!=='string'||!Object.hasOwn(schemas,id))throw Error('Unknown preference group');return schemas[id]};
 const ids=()=>Object.keys(schemas);
 const groups=()=>ids().map(id=>({id,label:schemas[id].label,version:schemas[id].version}));
 const normalize=(id,v)=>schema(id).normalize(v);
 const defaults=id=>normalize(id,null);
 function read(host,id){const s=schema(id);try{const value=host.localStorage.getItem(s.key);return value===null?defaults(id):s.normalize(s.codec.decode(value))}catch{return defaults(id)}}
 function save(host,id,value){const s=schema(id),next=s.normalize(value);try{host.localStorage.setItem(s.key,s.codec.encode(next));return {ok:true,value:next}}catch{return {ok:false,value:next}}}
 function reset(host,id){const s=schema(id);try{host.localStorage.removeItem(s.key);return {ok:true,value:defaults(id)}}catch{return {ok:false,value:defaults(id)}}}
 function selected(list){if(!Array.isArray(list)||!list.length)throw Error('Select at least one preference group.');for(const id of list)schema(id);return ids().filter(id=>list.includes(id))}
 function exportBackup(host,list){const entries={};const storage=host.localStorage;
  for(const id of selected(list)){const s=schema(id),rawValue=storage.getItem(s.key);let value=defaults(id);if(rawValue!==null){try{value=s.normalize(s.codec.decode(rawValue))}catch{}}entries[id]={version:s.version,value}}
  return JSON.stringify({format:'nexus-preferences',version:1,groups:entries},null,2);
 }
 function same(a,b){if(a===b)return true;if(Array.isArray(a)||Array.isArray(b))return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));if(!plain(a)||!plain(b))return false;return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));}
 // Future schema versions may supply migrations[fromVersion](value). Only accept a
 // complete validated chain; never treat an unknown newer schema as defaults.
 function migrate(id,entry){const s=schema(id);if(!plain(entry)||!Number.isInteger(entry.version)||entry.version<1||entry.version>s.version||!Object.hasOwn(entry,'value'))throw Error('Unsupported preference version: '+id);
  let value=entry.value;for(let version=entry.version;version<s.version;version++){const step=s.migrations?.[version];if(typeof step!=='function')throw Error('No migration for '+id);value=step(value)}
  const next=s.normalize(value);if(!same(value,next))throw Error('Invalid preference values: '+id);return next;
 }
 function parseBackup(text){if(typeof text!=='string'||text.length>65536)throw Error('Preference backup must be JSON under 64 KiB.');let b;try{b=JSON.parse(text)}catch{throw Error('Invalid JSON backup.')}
  if(!plain(b)||b.format!=='nexus-preferences'||b.version!==1||!plain(b.groups))throw Error('Unsupported preference backup format.');
  const list=selected(Object.keys(b.groups)),out={};for(const id of list)out[id]=migrate(id,b.groups[id]);return out;
 }
 // Preflight all selected entries and capture only allowlisted keys. Roll back
 // attempted writes on storage failure; report if rollback itself is blocked.
 function transaction(host,values,list,remove){
  let storage,keys=[],before=new Map(),attempted=[];
  try{keys=selected(list);storage=host.localStorage;
   for(const id of keys){const s=schema(id);if(!remove&&(!Object.hasOwn(values,id)||!same(values[id],s.normalize(values[id]))))throw Error('Invalid or missing preference: '+id);before.set(id,storage.getItem(s.key))}
   for(const id of keys){const s=schema(id);attempted.push(id);if(remove)storage.removeItem(s.key);else storage.setItem(s.key,s.codec.encode(values[id]))}
   return {ok:true,ids:keys};
  }catch(e){let rollback=true;for(const id of attempted.reverse()){try{const s=schema(id),v=before.get(id);if(v===null)storage.removeItem(s.key);else storage.setItem(s.key,v)}catch{rollback=false}}return {ok:false,rollback,error:String(e.message||e)}}
 }
 const applyBackup=(host,text,list)=>{try{return transaction(host,parseBackup(text),list,false)}catch(e){return {ok:false,rollback:true,error:String(e.message||e)}}};
 const resetSelected=(host,list)=>transaction(host,{},list,true);
 return Object.freeze({themes,widgets,groups,normalize,defaults,read,save,reset,exportBackup,parseBackup,applyBackup,resetSelected});
});
