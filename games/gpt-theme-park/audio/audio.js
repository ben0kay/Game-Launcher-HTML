'use strict';
// AUDIO-01 — standalone, lazy, camera-relative Web Audio mixer.
const ParkAudio=(()=>{
 const PREF='gpt-theme-park-audio-v1',clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const buses={construction:.85,rides:.8,ambience:.6,effects:.85,ui:.7};
 const sounds={carnival_water:{bus:'ambience',priority:40,limit:2,level:.38,loop:true},carnival_win:{bus:'effects',priority:75,limit:1,level:.55,loop:false,fixedPitch:true},research_discovery:{bus:'ui',priority:115,limit:1,level:.62,loop:false,fixedPitch:true},construction_complete:{bus:'effects',priority:105,limit:1,level:.78,loop:false},construction_work:{bus:'construction',priority:50,limit:2,level:.72,loop:true},track_land:{bus:'effects',priority:85,limit:2,level:.94,loop:false},path_garden:{bus:'effects',priority:60,limit:2,group:'path',level:.32,loop:false},path_plaza:{bus:'effects',priority:60,limit:2,group:'path',level:.32,loop:false},path_queue:{bus:'effects',priority:60,limit:2,group:'path',level:.32,loop:false}};
 function prefs(raw){return {enabled:typeof raw?.enabled==='boolean'?raw.enabled:true,volume:Number.isFinite(raw?.volume)?clamp(raw.volume):.55}}
 function spatial(p,r){
  if(!p||!r||r.width<=0||r.height<=0||![p.x,p.y,p.span].every(Number.isFinite))return {gain:0,pan:0};
  const x=(p.x-r.left)/r.width*2-1,y=(p.y-r.top)/r.height*2-1,edge=Math.max(Math.abs(x),Math.abs(y)),zoom=clamp((85-p.span)/57);
  return {gain:clamp((1-edge)/.22)*zoom*zoom*(1-.45*clamp(Math.hypot(x,y)/1.4)),pan:clamp(x*.9,-1,1)};
 }
 function selectVoices(emitters,active=new Set(),max=4){
  const ranked=[],seen=new Set(),counts={},groups={},chosen=[];
  for(const e of emitters){const def=sounds[e.sound];if(!def||!Number.isFinite(e.gain)||e.gain<.012||seen.has(e.id))continue;seen.add(e.id);
   const gain=clamp(e.gain),priority=Number.isFinite(e.priority)?e.priority:def.priority;
   ranked.push({...e,gain,pan:clamp(Number.isFinite(e.pan)?e.pan:0,-1,1),def,score:priority+gain*30+(active.has(e.id)?2:0)});
  }
  ranked.sort((a,b)=>b.score-a.score||String(a.id).localeCompare(String(b.id)));
  for(const e of ranked){if(chosen.length>=max)break;if((counts[e.sound]||0)>=e.def.limit||e.def.group&&(groups[e.def.group]||0)>=2)continue;counts[e.sound]=(counts[e.sound]||0)+1;if(e.def.group)groups[e.def.group]=(groups[e.def.group]||0)+1;chosen.push(e)}
  return chosen;
 }
 // Original eight-second construction soundscape. Cached once, staggered per site.
 function synthesize(id,rate=22050){
  if(id==='carnival_water'){
   const out=new Float32Array(Math.round(rate*8)),tau=2*Math.PI;
   let seed=0x93f74c21,low=0,mid=0;
   for(let i=0;i<out.length;i++){
    const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/4294967296*2-1;low+=.025*(noise-low);mid+=.23*(noise-mid);
    const edge=Math.min(1,i/(rate*.08),(out.length-1-i)/(rate*.08));
    out[i]=edge*(.22*(mid-low)+.035*low+.027*Math.sin(tau*54*t))*(.88+.12*Math.sin(tau*.75*t));
   }return out;
  }
  if(id==='carnival_win'){
   const out=new Float32Array(Math.round(rate*.78)),notes=[587.33,739.99,880];
   for(let i=0;i<out.length;i++){
    const t=i/rate;let v=0;
    for(let k=0;k<3;k++){const q=t-k*.115;if(q>0){const hz=notes[k];v+=Math.min(1,q/.012)*Math.exp(-q*9)*(.19*Math.sin(2*Math.PI*hz*q)+.04*Math.sin(4*Math.PI*hz*q));}}
    out[i]=Math.tanh(v)*Math.min(1,(out.length-1-i)/(rate*.06));
   }return out;
  }
  if(id==='research_discovery'){
   const out=new Float32Array(Math.round(rate*1.55)),tau=2*Math.PI;
   const tones=[[0,523.25],[.14,659.25],[.28,783.99],[.48,1046.50],[.48,659.25],[.48,783.99]];
   for(let i=1;i<out.length-1;i++){
    const t=i/rate;let value=0;
    for(const [at,hz] of tones){const q=t-at;if(q<=0)continue;
     const env=Math.min(1,q/.018)*Math.exp(-q*4.8);
     value+=env*(.17*Math.sin(tau*hz*q)+.055*Math.sin(tau*hz*2*q)*Math.exp(-q*5)+.025*Math.sin(tau*hz*3.01*q)*Math.exp(-q*8));
    }
    out[i]=Math.tanh(value)*Math.min(1,(1.55-t)/.12);
   }
   return out;
  }
  // Low-key rolling material feedback. Rounded attacks and band-limited
  // texture keep repeated placements comfortably below construction impacts.
  if(['path_garden','path_plaza','path_queue'].includes(id)){
   const duration=id==='path_queue'?.20:id==='path_garden'?.19:.18;
   const out=new Float32Array(Math.round(rate*duration));let seed=0x2b7a13f9,lo=0,mid=0,soft=0;
   const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
   const pulse=(t,at,width)=>{const q=(t-at)/width;return q>0&&q<1?Math.sin(Math.PI*q)**2:0};
   for(let i=0;i<out.length;i++){
    const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/4294967296*2-1;lo+=.025*(n-lo);mid+=.12*(n-mid);
    const texture=mid-lo,env=smooth(t/.008)*smooth((duration-t)/.045);
    const roll=.58+.42*Math.sin(Math.PI*clamp(t/duration)*2)**2;
    let v=0;
    if(id==='path_garden'){
     // Muted soil and fine gravel brushing into place.
     v=.54*texture*roll+.16*lo+.11*Math.sin(2*Math.PI*66*t)*pulse(t,0,.075);
     v+=.12*texture*(pulse(t,.038,.055)+pulse(t,.102,.068));
    }else if(id==='path_plaza'){
     // Soft, layered slab settling: low rounded weight and a brushed stone tail.
     v=.22*Math.sin(2*Math.PI*83*t)*pulse(t,0,.068)+.075*Math.sin(2*Math.PI*142*t)*pulse(t,.035,.085);
     v+=.40*texture*roll+.12*lo;
    }else{
     // Soft carpet unfurl with two subdued low metallic fastening accents.
     v=.45*mid*roll+.09*Math.sin(2*Math.PI*73*t)*pulse(t,0,.07);
     for(const at of [.035,.105])v+=.075*Math.sin(2*Math.PI*430*(t-at))*pulse(t,at,.042);
    }
    soft+=.22*(v-soft);
    out[i]=Math.tanh(soft*env*1.35)*.85;
   }
   return out;
  }
  if(id==='construction_complete'){
   // Mechanical completion: ratchet, lifting motor, final steel lock and short body resonance.
   // No pitched note sequence; the upward sweep resolves into a decisive low impact.
   const duration=1.08,out=new Float32Array(Math.round(rate*duration)),tau=Math.PI*2;
   let seed=0x5ca2f713,low=0,mid=0;
   const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
   for(let i=1;i<out.length-1;i++){
    const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/4294967296*2-1;low+=.065*(noise-low);mid+=.26*(noise-mid);
    let v=0;
    // Three subdued fastening impacts, each slightly heavier than the last.
    for(let k=0;k<3;k++){
     const q=t-(.012+k*.092);if(q<=0||q>.13)continue;
     const env=smooth(q/.004)*Math.exp(-q*37);
     v+=(.12+k*.025)*env*(Math.sin(tau*(190+k*22)*q)+.6*Math.sin(tau*(603+k*37)*q)+1.1*(mid-low));
    }
    // A brief motor/gear sweep rising in pitch and effort, cut off by the lock.
    const u=t-.075;
    if(u>0&&u<.405){
     const env=smooth(u/.085)*smooth((.405-u)/.045);
     const phase=tau*(78*u+125*u*u);
     v+=env*(.16*Math.sin(phase)+.065*Math.sin(phase*2.02)+.035*Math.sin(phase*4.07)+.12*low)
       *( .84+.16*Math.sin(tau*34*u));
    }
    // Final assembly settles with a broad low thud, inharmonic steel and a short pneumatic release.
    const q=t-.46;
    if(q>0){
     const attack=smooth(q/.006),body=.55*Math.sin(tau*(104*q-34*q*q))*Math.exp(-q*13);
     const steel=(.19*Math.sin(tau*337*q)+.13*Math.sin(tau*591*q)+.065*Math.sin(tau*947*q))*Math.exp(-q*18);
     const ring=(.13*Math.sin(tau*142*q)+.075*Math.sin(tau*216*q))*Math.exp(-q*6);
     const air=.19*(mid-low)*smooth(q/.028)*Math.exp(-q*12);
     const latch=.23*mid*Math.exp(-q*46);
     v+=attack*(body+steel+ring+air+latch);
    }
    out[i]=Math.tanh(v*1.10)*smooth((duration-t)/.12);
   }
   return out;
  }
  if(id==='track_land'){
   const out=new Float32Array(Math.round(rate*.23));let seed=0x379c51f2,low=0;
   for(let i=0;i<out.length;i++){
    const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/4294967296*2-1;low+=.27*(n-low);
    const attack=Math.min(1,t/.0015),end=Math.min(1,(out.length-1-i)/(rate*.025));
    const thud=.43*Math.sin(2*Math.PI*(128*t-100*t*t))*Math.exp(-t*35);
    const metal=(.22*Math.sin(2*Math.PI*745*t)+.15*Math.sin(2*Math.PI*1337*t)+.09*Math.sin(2*Math.PI*2143*t))*Math.exp(-t*23);
    const latch=t>.045?.17*Math.sin(2*Math.PI*470*(t-.045))*Math.exp(-(t-.045)*65):0;
    out[i]=Math.tanh((thud+metal+latch+.34*low*Math.exp(-t*65))*attack*end*1.45)*.85;
   }
   return out;
  }
  if(id!=='construction_work')throw Error('Unknown sound: '+id);
  const length=Math.round(rate*8),out=new Float32Array(length);let seed=0x4da73b21;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const tau=Math.PI*2;let low=0,slow=0;
  for(let i=0;i<length;i++){const t=i/rate,n=rand()*2-1;low+=.055*(n-low);slow+=.012*(low-slow);
   const edge=Math.min(1,i/(rate*.13),(length-1-i)/(rate*.13));
   out[i]=edge*((.035*Math.sin(tau*47*t)+.014*Math.sin(tau*94*t)+.008*Math.sin(tau*141*t))*(.68+.22*Math.sin(tau*.5*t))+.13*slow+.036*low);
  }
  function add(at,duration,fn){const start=Math.round(at*rate),n=Math.round(duration*rate);for(let i=0;i<n;i++)out[(start+i)%length]+=fn(i/rate)}
  for(const at of [.27,.71,1.31,2.53,2.94,3.36,4.74,5.25,6.45,7.05,7.46]){
   const strength=.62+rand()*.38,pitch=.85+rand()*.3;let lp=0;
   add(at,.32,t=>{const n=rand()*2-1;lp+=.24*(n-lp);const attack=Math.min(1,t/.002);
    return strength*attack*((.25*Math.sin(tau*115*pitch*t)*Math.exp(-t*30)+.11*Math.sin(tau*320*pitch*t)*Math.exp(-t*45))+
      (.085*Math.sin(tau*1170*pitch*t)+.06*Math.sin(tau*1865*pitch*t)+.036*Math.sin(tau*2740*pitch*t))*Math.exp(-t*17)+.22*lp*Math.exp(-t*55));
   });
  }
  for(const [at,duration] of [[1.57,.65],[3.65,.83],[5.55,.7],[7.65,.28]]){let lp=0;add(at,duration,t=>{const n=rand()*2-1;lp+=.18*(n-lp);return Math.min(1,t/.05,(duration-t)/.08)*(.35+.65*Math.pow(.5+.5*Math.sin(tau*25*t),3))*(.055*Math.sin(tau*(135*t+10*t*t))+.10*lp+.032*n)})}
  for(let i=0;i<length;i++)out[i]=Math.tanh(out[i]*1.45)*.84;return out;
 }
 function constructionEmitters(projects,model,scene,rect,minutes){
  const out=[];for(const b of projects){const stage=model.constructionStatus(b,minutes);if(!stage||(stage.wallRise??1)<1)continue;const f=model.footprint(b.id,b.x,b.z,b.rot);if(!f)continue;
   const p=scene.project((f.x+f.w/2)*2,Math.min(2,(model.items[b.id]?.height||2)*.45),(f.z+f.h/2)*2),s=spatial(p,rect);
   if(s.gain>=.012)out.push({id:'construction:'+model.ownerKey(b),sound:'construction_work',...s});
  }return out;
 }
 // Existing audio cadence; session observations prevent replay on entry.
 function carnivalAmbience(games,camera,rect,seen){
  const emitters=[],cues=[];
  if(!camera||!games)return {emitters,cues};
  for(const game of games.values()){
   if(game.build?.id!=='carnival_water_blaster')continue;
   const {x,z}=game.front,dist=Math.hypot(x-camera.x,z-camera.z),previous=seen.get(game);
   seen.set(game,game.sessions);
   if(dist>16)continue;
   const s=spatial(camera.project(x,1.4,z),rect),gain=s.gain*clamp(1-dist/16);
   if(gain<.012)continue;
   if(game.time>0&&game.players.some(p=>p.settled))emitters.push({id:'carnival-water:'+game.id,sound:'carnival_water',gain,pan:s.pan});
   if(previous!==undefined&&game.sessions>previous&&game.flash>0&&game.winner>=0)
    cues.push({id:'carnival-win:'+game.id+':'+game.sessions,sound:'carnival_win',x,y:1.4,z});
  }
  emitters.sort((a,b)=>b.gain-a.gain);
  return {emitters:emitters.slice(0,2),cues:cues.slice(0,2)};
 }
 // A generic timeline crossing query: no replay when paused, loaded or rewound.
 function crossedCues(cues,previous,next){return next>previous?cues.filter(c=>c.at>previous&&c.at<=next):[]}
 // Capture the exact construction deadline before the model clears it.
 // No cue for already-completed, instant, overdue-on-load or paused projects.
 function completionCues(projects,model,previous,next){
  const result=[];
  if(!(next>previous))return result;
  for(const b of projects){
   if(!model.constructing(b)||!(b.completesAt>previous&&b.completesAt<=next))continue;
   const f=model.footprint(b.id,b.x,b.z,b.rot);if(!f)continue;
   result.push({id:'complete:'+model.ownerKey(b)+':'+b.completesAt,sound:'construction_complete',
    x:(f.x+f.w/2)*model.TILE,z:(f.z+f.h/2)*model.TILE,y:Math.min(2,(model.items[b.id]?.height||2)*.45)});
  }
  return result;
 }
 function worldCue(c,b,footprint,tile=2){
  const a=b.rot*Math.PI/2,cos=Math.cos(a),sin=Math.sin(a);
  return {...c,x:(b.x+footprint.w/2)*tile+c.x*cos-c.z*sin,z:(b.z+footprint.h/2)*tile+c.x*sin+c.z*cos};
 }
 function trackCues(projects,model,presets,previous,next){
  const result=[];
  if(!(next>previous))return result;
  for(const b of projects){
   if(!model.constructing(b))continue;
   const def=model.items[b.id]?.construction;
   const timeline=presets.timelineFor(def);if(!timeline)continue;
   const finishStart=b.completesAt-def.finish;
   const before=timeline.progress((previous-finishStart)/def.finish),after=timeline.progress((next-finishStart)/def.finish);
   const f=model.footprint(b.id,b.x,b.z,b.rot);if(!f)continue;
   for(const c of crossedCues(timeline.cues,before,after))result.push({...worldCue(c,b,f,model.TILE),id:'track:'+model.ownerKey(b)+':'+b.completesAt+':'+c.id,sound:'track_land'});
  }
  return result;
 }
 // Select the most audible tile in a material wave; never play an offscreen
 // representative when a visible part of the same placement is available.
 const pathSounds={garden:'path_garden',plaza:'path_plaza',queue:'path_queue'};
 function pathCue(group,scene,rect){
  let best=null,gain=0;
  for(const tile of group.tiles){const sound=pathSounds[tile.id];if(!sound)continue;
   const cue={id:group.id,sound,x:tile.x*2+1,y:.15,z:tile.z*2+1};
   const s=spatial(scene.project(cue.x,cue.y,cue.z),rect);
   if(s.gain>gain){best=cue;gain=s.gain}
  }
  return gain>=.012?best:null;
 }
 function create(Context,initial){
  let settings=prefs(initial),ctx=null,master=null,failed=false,last=-Infinity;
  const channels={},buffers=new Map(),voices=new Map(),retiring=new Set(),pending=new Map();
  let fixedNodes=0,voiceNodes=0,musicSources=0,allocations=0,releases=0;
  const ramp=(param,value,time=.07)=>{param.cancelScheduledValues(ctx.currentTime);param.setTargetAtTime(value,ctx.currentTime,time)};
  function unlock(){
   if(!settings.enabled||!settings.volume||failed||!Context)return;
   try{if(!ctx){ctx=new Context();master=ctx.createGain();fixedNodes++;allocations++;master.gain.value=settings.volume;const comp=ctx.createDynamicsCompressor();fixedNodes++;allocations++;comp.threshold.value=-18;comp.knee.value=18;comp.ratio.value=4;comp.attack.value=.008;comp.release.value=.18;master.connect(comp);comp.connect(ctx.destination);for(const [id,level] of Object.entries(buses)){const n=ctx.createGain();fixedNodes++;allocations++;n.gain.value=level;n.connect(master);channels[id]=n}}
    if(ctx.state==='suspended'||ctx.state==='interrupted')Promise.resolve(ctx.resume()).catch(()=>{});
   }catch{failed=true;stopAll(true)}
  }
  function buffer(id){if(!buffers.has(id)){const rate=22050,a=synthesize(id,rate),b=ctx.createBuffer(1,a.length,rate);b.getChannelData(0).set(a);buffers.set(id,b)}return buffers.get(id)}
  function disconnect(v){if(v.disconnected)return;v.disconnected=true;const count=v.pan?3:2;voiceNodes-=count;releases+=count;v.source.disconnect();v.gain.disconnect();v.pan?.disconnect();retiring.delete(v)}
  function release(id,immediate=false){const v=voices.get(id);if(!v)return;voices.delete(id);if(immediate){try{v.source.stop()}catch{}disconnect(v);return}retiring.add(v);ramp(v.gain.gain,0,.025);try{v.source.stop(ctx.currentTime+.12)}catch{disconnect(v)}}
  function stopAll(immediate=false){pending.clear();for(const id of [...voices.keys()])release(id,immediate);if(immediate)for(const v of [...retiring]){try{v.source.stop()}catch{}disconnect(v)}last=-Infinity}
  function configure(raw){settings=prefs(raw);if(master)ramp(master.gain,settings.enabled?settings.volume:0,.025);if(!settings.enabled||!settings.volume)stopAll(true)}
  // Non-spatial media input, independent of positional voices.
  function connectMusic(element){if(!ctx||!master||!ctx.createMediaElementSource)return null;const source=ctx.createMediaElementSource(element),gain=ctx.createGain();gain.gain.value=0;source.connect(gain);gain.connect(master);musicSources++;allocations+=2;let connected=true;return {gain:gain.gain,now:()=>ctx.currentTime,disconnect:()=>{if(!connected)return;connected=false;musicSources--;releases+=2;source.disconnect();gain.disconnect()}}}
  function ready(){return !failed&&settings.enabled&&settings.volume>0&&ctx?.state==='running'}
  // Accept short positional events from any future placement tool. Queue is
  // bounded and ephemeral: never replay a missed/offscreen impact later.
  function enqueueCue(cue,now,scene,rect){
   if(!ready()||!sounds[cue.sound]||sounds[cue.sound].loop||pending.has(cue.id)||voices.has(cue.id))return false;
   const p=spatial(scene.project(cue.x,cue.y,cue.z),rect);if(p.gain<.012)return false;
   if(pending.size>=32)return false;
   pending.set(cue.id,{...cue,...p,expires:now+100});return true;
  }
  function enqueueUI(cue,now){
   const def=sounds[cue.sound];
   if(!ready()||!def||def.bus!=='ui'||def.loop||pending.has(cue.id)||voices.has(cue.id)||pending.size>=32)return false;
   pending.set(cue.id,{...cue,gain:1,pan:0,expires:now+500});return true;
  }
  function update(now,emitters,run=true,allow=()=>true){
   if(!run||!ready()){stopAll(true);return}
   for(const [id,v] of voices)if(!allow(v.event.sound))release(id,true);
   const fresh=[...pending.values()].filter(e=>e.expires>=now&&allow(e.sound));pending.clear();
   if(!fresh.length&&now-last<100)return;last=now;
   const ongoing=[...voices.values()].filter(v=>v.event&&!v.event.def.loop).map(v=>v.event);
   const chosen=selectVoices([...emitters.filter(e=>allow(e.sound)),...ongoing,...fresh],new Set(voices.keys())),wanted=new Set(chosen.map(e=>e.id));
   const impacts=chosen.filter(e=>!e.def.loop&&!e.def.group).length;
   for(const id of voices.keys())if(!wanted.has(id))release(id,impacts>0);
   const mix=1/Math.sqrt(Math.max(1,chosen.length));
   for(const e of chosen){let v=voices.get(e.id);
    if(!v){if(voices.size+retiring.size>=4)continue;try{const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?ctx.createStereoPanner():null;
     source.buffer=buffer(e.sound);source.loop=e.def.loop;gain.gain.value=e.def.loop?0:e.gain*e.def.level*mix;
     source.connect(gain);if(pan){gain.connect(pan);pan.connect(channels[e.def.bus]);pan.pan.value=e.pan}else gain.connect(channels[e.def.bus]);
     v={source,gain,pan,event:e};source.onended=()=>{if(voices.get(e.id)===v)voices.delete(e.id);disconnect(v)};
     let hash=0;for(const c of String(e.id))hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
     if(e.def.loop)source.start(0,(hash%7000)/1000);else{if(source.playbackRate)source.playbackRate.value=e.def.fixedPitch?1:.91+(hash%19)/100;source.start(0)}
     voiceNodes+=pan?3:2;allocations+=pan?3:2;voices.set(e.id,v);
    }catch{failed=true;stopAll(true);return}}
    if(e.def.loop)ramp(v.gain.gain,e.gain*e.def.level*mix*(impacts?.68:1),.035);
    if(v.pan)ramp(v.pan.pan,e.pan);
   }
  }
  return {resources:()=>({activeVoices:voices.size,retiringVoices:retiring.size,musicSources,nodes:fixedNodes+voiceNodes+2*musicSources,buffers:buffers.size,pending:pending.size,allocations,releases}),unlock,configure,connectMusic,ready,enqueueCue,enqueueUI,update,stopAll,stats:()=>({voices:voices.size,context:ctx?.state||'locked',failed})};
 }
 return {PREF,buses,sounds,prefs,spatial,selectVoices,synthesize,constructionEmitters,carnivalAmbience,crossedCues,completionCues,worldCue,trackCues,pathCue,create};
})();
if(typeof module!=='undefined')module.exports=ParkAudio;
