'use strict';
(function(root){
 const PREF='gpt-theme-park-recent-assets-v1', LIMIT=10;
 const words=value=>String(value??'').normalize('NFKD').toLowerCase().trim().split(/\s+/).filter(Boolean);
 // Only the authoritative public build catalogue supplies IDs; no second asset list.
 function create({model,store,hidden,resolve}){
  const entries=new Map();
  for(const c of Object.values(model.catalogue)){
   for(const id of [...(c.ids||[]),...(c.groups||[]).flatMap(g=>g.ids||[])]){
    if(entries.has(id)||!model.canFavorite(id)||!model.items[id])continue;
    const item=model.items[id];
    entries.set(id,words([item.name,c.title,...model.buildingTags(id)].join(' ')).join(' '));
   }
  }
  const eligible=id=>entries.has(id)&&!hidden(id);
  function normalize(raw){
   const ids=[];
   if(Array.isArray(raw))for(const id of raw){
    if(entries.has(id)&&!ids.includes(id))ids.push(id);
    if(ids.length===LIMIT)break;
   }
   return ids;
  }
  let history=normalize(model.read(store,PREF)),query='';
  const providers=new Map();
  function register(id,provider){
   if(!/^[a-z][a-z0-9-]*$/.test(id)||providers.has(id)||typeof provider.ids!=='function')throw Error('Invalid build shortcut: '+id);
   providers.set(id,Object.freeze({...provider}));
  }
  register('search',{title:'Search assets',search:true,empty:'No matching discovered assets.',ids:()=>{
   const terms=words(query);
   return [...entries].filter(([id,text])=>eligible(id)&&terms.every(term=>text.includes(term))).map(([id])=>id);
  }});
  register('recent',{title:'Recent assets',empty:'Select a buildable asset to add it here.',ids:()=>history.filter(eligible)});
  function category(id){
   const provider=providers.get(id);
   if(!provider)return null;
   const ids=provider.ids().filter(eligible);
   return {...provider,ids,note:id==='recent'?ids.length+' / '+LIMIT+' recent':ids.length+' matching assets'};
  }
  function remember(id){
   if(!eligible(id)||history[0]===id)return false;
   history=normalize([id,...history]);model.write(store,PREF,history);
   return true;
  }
  function pick(point){
   const target=point&&resolve(point),id=target?.id;
   return eligible(id)?id:null;
  }
  return Object.freeze({register,category,remember,pick,eligible,setQuery:value=>{query=String(value??'')},get query(){return query}});
 }
 const api={create,PREF,LIMIT};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.ParkBuildShortcuts=api;
})(globalThis);
