'use strict';
// Bounded, original synthesized animal-call approximations. No recordings or asset downloads.
(function(root){
 function createAudio(win){
  let context=null,master=null,active=[],timer=null,sequence=0,muted=false;
  const speech=win.speechSynthesis;
  function stop(){sequence++;if(timer!==null){win.clearTimeout(timer);timer=null;}for(const node of active){try{node.stop();}catch{} }active=[];if(speech){try{speech.cancel();}catch{}}}
  function unlock(){if(muted)return;try{const C=win.AudioContext||win.webkitAudioContext;if(!C)return;if(!context){context=new C();master=context.createGain();master.gain.value=.26;master.connect(context.destination);}if(context.state==='suspended')context.resume().catch(()=>{});}catch{}}
  function sound(parts){
   if(muted||!context||context.state!=='running')return;
   let time=context.currentTime+.025;
   for(const part of parts){
    if(part.gap){time+=part.gap;continue;}
    const duration=part.d,env=context.createGain(),filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=part.f*5+650;filter.Q.value=.7;filter.connect(env);env.connect(master);
    env.gain.setValueAtTime(.001,time);env.gain.exponentialRampToValueAtTime(.7,time+.028);env.gain.exponentialRampToValueAtTime(.001,time+duration);
    const tone=context.createOscillator();tone.type='triangle';tone.frequency.setValueAtTime(part.f,time);tone.frequency.exponentialRampToValueAtTime(part.to,time+duration);const toneGain=context.createGain();toneGain.gain.value=1-part.n*.8;tone.connect(toneGain);toneGain.connect(filter);
    const mod=context.createOscillator(),depth=context.createGain();mod.frequency.value=part.v||19;depth.gain.value=part.v?part.f*.075:part.f*.025;mod.connect(depth);depth.connect(tone.frequency);
    const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*duration),context.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    const noise=context.createBufferSource(),noiseGain=context.createGain();noise.buffer=buffer;noiseGain.gain.value=part.n;noise.connect(noiseGain);noiseGain.connect(filter);
    const sources=[tone,mod,noise];for(const node of sources){active.push(node);node.start(time);node.stop(time+duration);node.onended=()=>{active=active.filter(x=>x!==node);try{node.disconnect();}catch{}};}
    tone.onended=()=>{active=active.filter(x=>x!==tone);for(const n of [tone,toneGain,mod,depth,noise,noiseGain,filter,env]){try{n.disconnect();}catch{}}};time+=duration+.025;
   }
  }
  function play(animal){stop();if(muted)return;unlock();const token=sequence;let done=false;
   function finish(){if(done||token!==sequence)return;done=true;if(timer!==null){win.clearTimeout(timer);timer=null;}sound(animal.voice);}
   if(!speech||!win.SpeechSynthesisUtterance){finish();return;}
   try{const utterance=new win.SpeechSynthesisUtterance(animal.name);utterance.lang='en-CA';utterance.rate=.83;utterance.pitch=1.12;utterance.volume=.65;const voices=speech.getVoices();const local=voices.find(v=>v.localService&&/^en[-_]CA$/i.test(v.lang))||voices.find(v=>v.localService&&/^en/i.test(v.lang));if(local)utterance.voice=local;
    utterance.onend=finish;utterance.onerror=finish;timer=win.setTimeout(()=>{if(token===sequence&&!done){done=true;try{speech.cancel();}catch{}done=false;finish();}},2800);speech.speak(utterance);
   }catch{finish();}
  }
  return {unlock,play,stop,setMuted(value){muted=Boolean(value);if(muted)stop();else unlock();},get muted(){return muted;}};
 }
 if(typeof module==='object'&&module.exports)module.exports={createAudio};else root.AnimalFriendsAudio=createAudio(root);
})(typeof globalThis==='object'?globalThis:this);
