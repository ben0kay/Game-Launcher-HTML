'use strict';
const ParkSoundtrack=(()=>{
 const C=typeof module!=='undefined'?require('./config.js'):ParkMusicConfig,R=typeof module!=='undefined'?require('./registry.js'):ParkMusicRegistry;
 function create({connect,makeMedia=()=>new Audio(),catalogue=R.tracks,initial,master={enabled:true,volume:1},onChange=()=>{},schedule=setTimeout,cancel=clearTimeout,random=Math.random}){
  let prefs=C.prefs(initial),global=master,screen='menu',overrides={},hidden=false,unlocked=false,blocked=false;
  let current=null,outgoing=null,cleanup=null,playlist=null,bag=[],previous=null,failed=new Set();
  const allowed=()=>unlocked&&!hidden&&prefs.enabled&&prefs.volume>0&&global.enabled&&global.volume>0;
  const available=()=>R.select(screen,overrides,catalogue,failed);
  function status(){const list=available();return {title:current?.track.title||null,playlist:list.key,hasTracks:!!list.entries.length,blocked,enabled:allowed()}}
  function notify(){onChange(status())}
  function gain(v,target,seconds=0){if(!v)return;const p=v.route.gain,t=v.route.now();if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{const old=p.value;p.cancelScheduledValues(t);p.setValueAtTime(old,t)}if(seconds)p.linearRampToValueAtTime(target,t+seconds);else p.setValueAtTime(target,t)}
  function dispose(v){if(!v)return;v.media.onended=v.media.onerror=v.media.ontimeupdate=null;v.media.pause();v.media.removeAttribute('src');v.media.load();v.route.disconnect()}
  function clearOutgoing(){if(cleanup!==null){cancel(cleanup);cleanup=null}dispose(outgoing);outgoing=null}
  function stop(){clearOutgoing();dispose(current);current=null}
  function fadeOut(v,seconds){if(!v)return;outgoing=v;if(!seconds){clearOutgoing();return}gain(v,0,seconds);cleanup=schedule(()=>{cleanup=null;if(outgoing===v){dispose(v);outgoing=null}},seconds*1000+50)}
  function next(fade=C.fadeSeconds){
   if(!allowed()||blocked||current?.pending){notify();return}
   const list=available();
   if(list.key!==playlist){playlist=list.key;bag=[];previous=null}
   if(!list.entries.length){clearOutgoing();const old=current;current=null;fadeOut(old,fade);notify();return}
   if(!bag.length)bag=R.queue(list.entries,prefs.shuffle,previous,random);
   const track=bag.shift();if(!track)return;
   clearOutgoing();
   let media,route;
   try{media=makeMedia();media.preload='metadata';route=connect(media)}catch{route=null}
   if(!route){bag.unshift(track);blocked=true;notify();return}
   const old=current,v={media,route,track,pending:true};outgoing=old;current=v;gain(v,0);
   function failure(err){
    if(current!==v)return;
    dispose(v);current=outgoing;outgoing=null;
    if(err?.name==='NotAllowedError'){blocked=true;bag.unshift(track);notify();return}
    failed.add(track.id);bag=bag.filter(t=>t.id!==track.id);next(0);
   }
   media.onerror=()=>failure();
   media.onended=()=>{if(current===v&&!v.pending)next(0)};
   media.ontimeupdate=()=>{
    if(current!==v||v.pending||!Number.isFinite(media.duration)||media.duration<=C.fadeSeconds*2)return;
    const remaining=media.duration-media.currentTime;if(remaining>0&&remaining<=C.fadeSeconds)next(remaining)
   };
   try{media.src=track.src;Promise.resolve(media.play()).then(()=>{
    if(current!==v)return;v.pending=false;previous=track.id;const prior=outgoing;outgoing=null;fadeOut(prior,fade);gain(v,prefs.volume,fade);notify()
   },failure)}catch(err){failure(err)}
   notify();
  }
  function reconcile(){
   if(!allowed()){stop();notify();return}
   const list=available();
   if(list.key!==playlist){bag=[];previous=null;if(current?.pending)stop();next();return}
   if(!current&&!blocked)next();else if(current&&!current.pending){gain(current,prefs.volume,.12);notify()}
  }
  function unlock(){unlocked=true;if(!blocked&&current)return;const retry=blocked;blocked=false;if(retry)next();else reconcile()}
  function configure(raw){const was=prefs.shuffle;prefs=C.prefs(raw);if(was!==prefs.shuffle)bag=[];reconcile()}
  function setMaster(raw){global=raw;reconcile()}
  function setScreen(value){if(!['menu','game'].includes(value)||value===screen)return;screen=value;failed=new Set();blocked=false;reconcile()}
  function setOverrides(raw={}){overrides={event:raw.event,seasonal:raw.seasonal,theme:raw.theme};reconcile()}
  function setHidden(value){hidden=!!value;if(!hidden)blocked=false;reconcile()}
  function skip(){if(!current?.pending){blocked=false;next()}}
  return {unlock,configure,setMaster,setScreen,setOverrides,setHidden,skip,status,stop};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkSoundtrack;
