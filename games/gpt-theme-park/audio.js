'use strict';
// AUDIO-01 — standalone, lazy, camera-relative Web Audio mixer.
const ParkAudio=(()=>{
 const PREF='gpt-theme-park-audio-v1',clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const buses={construction:.85,rides:.8,ambience:.6,effects:.85,ui:.7};
 const sounds={construction_work:{bus:'construction',priority:50,limit:2,level:.72,loop:true}};
 function prefs(raw){return {enabled:typeof raw?.enabled==='boolean'?raw.enabled:true,volume:Number.isFinite(raw?.volume)?clamp(raw.volume):.55}}
 function spatial(p,r){
  if(!p||!r||r.width<=0||r.height<=0||![p.x,p.y,p.span].every(Number.isFinite))return {gain:0,pan:0};
  const x=(p.x-r.left)/r.width*2-1,y=(p.y-r.top)/r.height*2-1,edge=Math.max(Math.abs(x),Math.abs(y)),zoom=clamp((85-p.span)/57);
  return {gain:clamp((1-edge)/.22)*zoom*zoom*(1-.45*clamp(Math.hypot(x,y)/1.4)),pan:clamp(x*.9,-1,1)};
 }
 function selectVoices(emitters,active=new Set(),max=4){
  const ranked=[],seen=new Set(),counts={},chosen=[];
  for(const e of emitters){const def=sounds[e.sound];if(!def||!Number.isFinite(e.gain)||e.gain<.012||seen.has(e.id))continue;seen.add(e.id);
   const gain=clamp(e.gain),priority=Number.isFinite(e.priority)?e.priority:def.priority;
   ranked.push({...e,gain,pan:clamp(Number.isFinite(e.pan)?e.pan:0,-1,1),def,score:priority+gain*30+(active.has(e.id)?2:0)});
  }
  ranked.sort((a,b)=>b.score-a.score||String(a.id).localeCompare(String(b.id)));
  for(const e of ranked){if(chosen.length>=max)break;if((counts[e.sound]||0)>=e.def.limit)continue;counts[e.sound]=(counts[e.sound]||0)+1;chosen.push(e)}
  return chosen;
 }
 // Original eight-second construction soundscape. Cached once, staggered per site.
 function synthesize(id,rate=22050){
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
  const out=[];for(const b of projects){if(!model.constructionStatus(b,minutes))continue;const f=model.footprint(b.id,b.x,b.z,b.rot);if(!f)continue;
   const p=scene.project((f.x+f.w/2)*2,Math.min(2,(model.items[b.id]?.height||2)*.45),(f.z+f.h/2)*2),s=spatial(p,rect);
   if(s.gain>=.012)out.push({id:'construction:'+model.ownerKey(b),sound:'construction_work',...s});
  }return out;
 }
 function create(Context,initial){
  let settings=prefs(initial),ctx=null,master=null,failed=false,last=-Infinity;
  const channels={},buffers=new Map(),voices=new Map(),retiring=new Set();
  const ramp=(param,value,time=.07)=>{param.cancelScheduledValues(ctx.currentTime);param.setTargetAtTime(value,ctx.currentTime,time)};
  function unlock(){
   if(!settings.enabled||!settings.volume||failed||!Context)return;
   try{if(!ctx){ctx=new Context();master=ctx.createGain();master.gain.value=settings.volume;const comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.knee.value=18;comp.ratio.value=4;comp.attack.value=.008;comp.release.value=.18;master.connect(comp);comp.connect(ctx.destination);for(const [id,level] of Object.entries(buses)){const n=ctx.createGain();n.gain.value=level;n.connect(master);channels[id]=n}}
    if(ctx.state==='suspended'||ctx.state==='interrupted')Promise.resolve(ctx.resume()).catch(()=>{});
   }catch{failed=true;stopAll(true)}
  }
  function buffer(id){if(!buffers.has(id)){const rate=22050,a=synthesize(id,rate),b=ctx.createBuffer(1,a.length,rate);b.getChannelData(0).set(a);buffers.set(id,b)}return buffers.get(id)}
  function disconnect(v){v.source.disconnect();v.gain.disconnect();v.pan?.disconnect();retiring.delete(v)}
  function release(id,immediate=false){const v=voices.get(id);if(!v)return;voices.delete(id);if(immediate){try{v.source.stop()}catch{}disconnect(v);return}retiring.add(v);ramp(v.gain.gain,0,.025);try{v.source.stop(ctx.currentTime+.12)}catch{disconnect(v)}}
  function stopAll(immediate=false){for(const id of [...voices.keys()])release(id,immediate);if(immediate)for(const v of [...retiring]){try{v.source.stop()}catch{}disconnect(v)}last=-Infinity}
  function configure(raw){settings=prefs(raw);if(master)ramp(master.gain,settings.enabled?settings.volume:0,.025);if(!settings.enabled||!settings.volume)stopAll(true)}
  function ready(){return !failed&&settings.enabled&&settings.volume>0&&ctx?.state==='running'}
  function update(now,emitters,run=true){
   if(!run||!ready()){stopAll(true);return}if(now-last<100)return;last=now;
   const chosen=selectVoices(emitters,new Set(voices.keys())),wanted=new Set(chosen.map(e=>e.id));
   for(const id of voices.keys())if(!wanted.has(id))release(id);
   const mix=1/Math.sqrt(Math.max(1,chosen.length));
   for(const e of chosen){let v=voices.get(e.id);
    if(!v){if(voices.size+retiring.size>=4)continue;try{const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?ctx.createStereoPanner():null;
     source.buffer=buffer(e.sound);source.loop=e.def.loop;gain.gain.value=0;source.connect(gain);if(pan){gain.connect(pan);pan.connect(channels[e.def.bus]);pan.pan.value=e.pan}else gain.connect(channels[e.def.bus]);
     v={source,gain,pan};source.onended=()=>{if(voices.get(e.id)===v)voices.delete(e.id);disconnect(v)};
     let hash=0;for(const c of String(e.id))hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
     source.start(0,(hash%7000)/1000);voices.set(e.id,v);
    }catch{failed=true;stopAll(true);return}}
    ramp(v.gain.gain,e.gain*e.def.level*mix);if(v.pan)ramp(v.pan.pan,e.pan);
   }
  }
  return {unlock,configure,ready,update,stopAll,stats:()=>({voices:voices.size,context:ctx?.state||'locked',failed})};
 }
 return {PREF,buses,sounds,prefs,spatial,selectVoices,synthesize,constructionEmitters,create};
})();
if(typeof module!=='undefined')module.exports=ParkAudio;
