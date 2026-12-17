// Original synthetic vehicle audio: low diesel-like harmonics, filtered
// mechanical rumble and track chatter. No downloads or per-frame sound nodes.
export function createVehicleAudio(){
 let ctx=null,master=null,engine=null,sub=null,rumble=null,track=null,engineGain=null,rumbleGain=null,trackGain=null,filter=null,noise=null;
 let enabled=true,paused=false,failed=false,pending=null,timer=1,lastLeft=null,lastRight=null;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const smooth=(p,v,t,k=.085)=>p.setTargetAtTime(v,t,k);
 function volume(){if(master&&ctx)smooth(master.gain,enabled&&!paused?.44:0,ctx.currentTime,.035);}
 function init(){
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)throw Error('Web Audio unavailable');
  ctx=new Context();master=ctx.createGain();master.gain.value=0;
  const compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-15;compressor.ratio.value=4;master.connect(compressor);compressor.connect(ctx.destination);
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noise.getChannelData(0);let seed=5321,v=0;
  for(let i=0;i<d.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;v=.78*v+.22*(seed/4294967296*2-1);d[i]=v*.9;}
  engineGain=ctx.createGain();engineGain.gain.value=.10;filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=290;filter.Q.value=.7;engineGain.connect(filter);filter.connect(master);
  engine=ctx.createOscillator();engine.type='sawtooth';engine.frequency.value=34;engine.connect(engineGain);engine.start();
  sub=ctx.createOscillator();sub.type='triangle';sub.frequency.value=17;const subGain=ctx.createGain();subGain.gain.value=.17;sub.connect(subGain);subGain.connect(filter);sub.start();
  function noiseLayer(freq,type){const source=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();source.buffer=noise;source.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=.7;g.gain.value=0;source.connect(f);f.connect(g);g.connect(master);source.start();return {source,g};}
  const r=noiseLayer(160,'lowpass'),t=noiseLayer(1050,'bandpass');rumble=r.source;rumbleGain=r.g;track=t.source;trackGain=t.g;volume();
 }
 function unlock(){
  if(failed||!enabled)return Promise.resolve(false);if(pending)return pending;
  try{if(!ctx)init();if(ctx.state==='running'){volume();return Promise.resolve(true);}
   pending=ctx.resume().then(()=>{volume();return ctx.state==='running';}).catch(()=>false).finally(()=>{pending=null;});return pending;
  }catch(e){failed=true;console.warn('Vehicle audio unavailable',e);return Promise.resolve(false);}
 }
 function update(state,input,dt){
  const travel=(Math.abs(state.leftTravel-(lastLeft??state.leftTravel))+Math.abs(state.rightTravel-(lastRight??state.rightTravel)))*.5;
  lastLeft=state.leftTravel;lastRight=state.rightTravel;
  if(!ctx||ctx.state!=='running'||failed)return;
  timer+=dt;if(timer<.075)return;timer=0;
  const speed=clamp(Math.abs(state.speed)/13.5,0,1),load=(input.forward||input.reverse)?.17:0,turn=(input.left||input.right)?.12:0;
  const motion=clamp(speed+turn+(travel>.001?.05:0),0,1),rev=clamp(.12+speed*.72+load+turn,0,1),now=ctx.currentTime;
  smooth(engine.frequency,27+rev*46,now);smooth(sub.frequency,13.5+rev*23,now);
  smooth(filter.frequency,210+rev*410,now);smooth(engineGain.gain,.12+rev*.08,now);
  smooth(rumbleGain.gain,.11+rev*.17,now);smooth(trackGain.gain,motion*.34,now);
  smooth(rumble.playbackRate,.65+rev*.8,now);smooth(track.playbackRate,.55+motion*2,now);
 }
 function fire(){
  if(!ctx||ctx.state!=='running'||!enabled||paused)return;
  // Short synthesized low thump and mechanical report; bounded by reload.
  const now=ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type='lowpass';f.frequency.setValueAtTime(1050,now);f.frequency.exponentialRampToValueAtTime(95,now+.38);
  g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(.95,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+.48);s.connect(f);f.connect(g);g.connect(master);s.start(now);s.stop(now+.5);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();};
 }
 return {unlock,update,fire,setEnabled(v){enabled=!!v;volume();},setPaused(v){paused=!!v;volume();},reset(){lastLeft=lastRight=null;timer=1;},available:()=>!failed};
}
