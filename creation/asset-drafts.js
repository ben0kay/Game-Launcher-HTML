'use strict';
// Local working drafts, not shared preferences, library or cloud sync.
const AssetDrafts=(()=>{
 const KEY='nexus-asset-drafts-v1';
 function create(C,R,storage){
  const initial=()=>({version:1,active:'box',families:{},drafts:{},tabs:{}});let data=initial(),available=true;
  function normalize(raw){const d=initial();if(!raw||raw.version!==1)return d;const valid=t=>Object.hasOwn(C.TYPES,t);if(valid(raw.active))d.active=raw.active;for(const type of Object.keys(C.TYPES)){if(raw.drafts&&Object.hasOwn(raw.drafts,type)&&raw.drafts[type]&&typeof raw.drafts[type]==='object')d.drafts[type]=C.sanitize({...raw.drafts[type],type});if(raw.tabs&&R.panels(type).some(p=>p.id===raw.tabs[type]))d.tabs[type]=raw.tabs[type]}for(const f of R.families){const t=raw.families?.[f.id];if(f.types.includes(t))d.families[f.id]=t}return d}
  try{const raw=storage?.getItem(KEY);if(raw&&raw.length<262144)data=normalize(JSON.parse(raw));if(!storage)available=false}catch(e){available=false}
  function persist(){try{if(available)storage.setItem(KEY,JSON.stringify(data))}catch(e){available=false}return available}
  function remember(asset,tab){const s=C.sanitize(asset),type=s.type;data.active=type;data.families[R.familyFor(type).id]=type;data.drafts[type]=s;if(R.panels(type).some(p=>p.id===tab))data.tabs[type]=tab;return persist()}
  function load(type){return C.sanitize(data.drafts[type]||{type})}
  function family(id){const f=R.families.find(x=>x.id===id);return f?.types.includes(data.families[id])?data.families[id]:f?.types[0]}
  return {active:()=>data.active,load,family,tab:type=>data.tabs[type],remember,available:()=>available};
 }
 return {KEY,create};
})();if(typeof module!=='undefined')module.exports=AssetDrafts;