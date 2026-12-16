'use strict';
// Independent, versioned personal command library. No shell execution or network calls.
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./command-catalogue.js'):root.TechDeskCommandCatalogue);if(typeof module==='object'&&module.exports)module.exports=api;else root.TechDeskCommands=api})(globalThis,function(C){
 const KEY='nexus-techdesk-commands-v1',shells=Object.freeze({both:'CMD / PowerShell',cmd:'Command Prompt',ps:'PowerShell',run:'Windows Run'}),effects=Object.freeze({read:'Read only',open:'Opens a tool',change:'Changes state',disconnect:'May disconnect remote access'});
 const order=(a,b)=>a.name.localeCompare(b.name,'en',{sensitivity:'base'})||a.id.localeCompare(b.id),byId=(rows,id)=>rows.find(x=>x.id===id);
 function fail(s){throw Error(s)}
 function str(x,max,label,required=false,trim=true){if(typeof x!=='string'||x.length>max||required&&!x.trim())fail('Invalid '+label);return trim?x.trim():x}
 function id(x){x=str(x,80,'ID',true);if(!/^[a-z0-9][a-z0-9-]*$/.test(x))fail('Invalid ID');return x}
 function arr(x,max){if(!Array.isArray(x)||x.length>max)fail('Invalid library collection');return x}
 function unique(xs){if(new Set(xs).size!==xs.length)fail('Duplicate IDs or names')}
 function link(x){x=str(x||'',2048,'reference');if(x&&!/^https:\/\/[^/\s?#@]+(?:[/?#]|$)/i.test(x))fail('Use an HTTPS reference link');if(x&&/[\s\\]/.test(x))fail('Invalid reference link');if(x&&typeof URL==='function'){const u=new URL(x);if(u.protocol!=='https:'||u.username||u.password)fail('Invalid reference link')}return x}
 function group(x){return {id:id(x.id),name:str(x.name,80,'group name',true)}}
 function record(x){const r={id:id(x.id),group:id(x.group),title:str(x.title,160,'title',true),code:str(x.code,4000,'command',true,false),shell:x.shell,effect:x.effect,admin:x.admin,description:str(x.description,2000,'description',true),warning:str(x.warning||'',2000,'warning'),url:link(x.url)};if(!Object.hasOwn(shells,r.shell)||!Object.hasOwn(effects,r.effect)||typeof r.admin!=='boolean')fail('Choose valid shell, effect and elevation');if(['change','disconnect'].includes(r.effect)&&!r.warning)fail('A modifying command requires a warning');return r}
 function groups(s){return [...C.groups,...s.groups].sort(order)}
 function records(s){return [...C.records,...s.records]}
 function validate(s){if(!s||s.version!==1)fail('Unsupported command library version');const g=arr(s.groups,100).map(group),r=arr(s.records,1000).map(record),f=arr(s.favorites,1200).map(id);unique(g.map(x=>x.name.toLowerCase()));const names=new Set([...C.groups,...g].map(x=>x.name.toLowerCase()));for(const x of g){if(!C.groups.some(b=>b.name.toLowerCase()===x.name.toLowerCase()))continue;const base=x.name.slice(0,60);let n=1,name=base+' (personal)';while(names.has(name.toLowerCase()))name=base+' (personal '+(++n)+')';x.name=name;names.add(name.toLowerCase())}const allG=[...C.groups,...g],allR=[...C.records,...r];unique(allG.map(x=>x.id));unique(allG.map(x=>x.name.toLowerCase()));unique(allR.map(x=>x.id));unique(f);if(allR.some(x=>!byId(allG,x.group))||f.some(x=>!byId(allR,x)))fail('Unknown group or favourite');return {version:1,groups:g,records:r,favorites:f}}
 function initial(){return validate({version:1,groups:[],records:[],favorites:[]})}
 // Validate the public catalogue at startup as well.
 C.records.forEach(record);validate(initial());
 function saveGroup(s,x){const g=group(x);if(byId(C.groups,g.id))fail('Built-in groups cannot be renamed');if(C.groups.some(x=>x.name.toLowerCase()===g.name.toLowerCase()))fail('Duplicate IDs or names');return validate({...s,groups:[...s.groups.filter(x=>x.id!==g.id),g]})}
 function saveRecord(s,x){const r=record(x);if(byId(C.records,r.id))fail('Save a personal copy of a built-in command');return validate({...s,records:[...s.records.filter(x=>x.id!==r.id),r]})}
 function remove(s,id){if(!byId(s.records,id))fail('Only personal commands can be removed');return validate({...s,records:s.records.filter(x=>x.id!==id),favorites:s.favorites.filter(x=>x!==id)})}
 function favorite(s,id){if(!byId(records(s),id))fail('Unknown command');return validate({...s,favorites:s.favorites.includes(id)?s.favorites.filter(x=>x!==id):[...s.favorites,id]})}
 function filter(s,{group='',query='',shell='',effect=''}={}){const q=query.trim().toLowerCase(),names=new Map(groups(s).map(x=>[x.id,x.name]));return records(s).filter(x=>(!group||group==='@favorites'&&s.favorites.includes(x.id)||x.group===group)&&(!shell||x.shell===shell||x.shell==='both'&&['cmd','ps'].includes(shell))&&(!effect||x.effect===effect)&&(!q||[x.title,x.code,x.description,x.warning,names.get(x.group),shells[x.shell]].join(' ').toLowerCase().includes(q)))}
 function open(storage){let raw=storage.getItem(KEY),state=raw===null?initial():validate(JSON.parse(raw));return Object.freeze({get state(){return validate(state)},save(next){const v=validate(next);if(storage.getItem(KEY)!==raw)fail('Commands changed in another tab. Reload before saving.');const encoded=JSON.stringify(v);storage.setItem(KEY,encoded);raw=encoded;state=v;return validate(state)},export(){return JSON.stringify(validate(state),null,2)}})}
 return Object.freeze({KEY,shells,effects,groups,records,initial,validate,saveGroup,saveRecord,remove,favorite,filter,open});
});
