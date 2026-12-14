'use strict';
// Real animal recordings, with one current selection and a bounded decoded-audio cache.
(function(root){
 function createAudio(win){
  let context=null,master=null,node=null,media=null,timer=null,sequence=0,muted=false;
  const speech=win.speechSynthesis,cache=new Map();
  function stop(){sequence++;if(timer!==null){win.clearTimeout(timer);timer=null;}if(node){try{node.stop();}catch{}node=null;}if(media){try{media.pause();media.currentTime=0;}catch{}media=null;}if(speech){try{speech.cancel();}catch{}}}
  function unlock(){if(muted)return;try{const C=win.AudioContext||win.webkitAudioContext;if(!C)return;if(!context){context=new C();master=context.createGain();master.gain.value=.38;master.connect(context.destination);}if(context.state==='suspended')context.resume().catch(()=>{});}catch{}}
  function load(animal){
   if(!context||typeof win.fetch!=='function')return Promise.resolve(null);
   if(cache.has(animal.id))return cache.get(animal.id);
   const task=(async()=>{for(const url of [animal.recording.ogg,animal.recording.mp3]){try{const res=await win.fetch(url,{referrerPolicy:'no-referrer',signal:typeof win.AbortSignal?.timeout==='function'?win.AbortSignal.timeout(4500):undefined});if(!res.ok)continue;return await context.decodeAudioData(await res.arrayBuffer());}catch{}}return null;})();
   cache.set(animal.id,task);task.then(buffer=>{if(!buffer&&cache.get(animal.id)===task)cache.delete(animal.id);});return task;
  }
  function prepare(animals){unlock();if(!muted)for(const animal of animals)load(animal);}
  function fallback(animal,token,onUnavailable){
   if(token!==sequence||muted)return;
   if(typeof win.Audio!=='function'){onUnavailable?.();return;}
   let index=0;const urls=[animal.recording.ogg,animal.recording.mp3];
   function tryNext(){if(token!==sequence||muted)return;if(index>=urls.length){onUnavailable?.();return;}const clip=new win.Audio();media=clip;clip.preload='auto';clip.volume=.38;clip.referrerPolicy='no-referrer';let failed=false;const fail=()=>{if(failed||token!==sequence)return;failed=true;try{clip.pause();}catch{}tryNext();};clip.onerror=fail;clip.onended=()=>{if(media===clip)media=null;};clip.src=urls[index++];try{const p=clip.play();if(p&&p.catch)p.catch(fail);}catch{fail();}}
   tryNext();
  }
  async function sound(animal,token,pending,onUnavailable){
   const buffer=await pending;if(token!==sequence||muted)return;
   if(buffer&&context?.state==='running'){try{const source=context.createBufferSource();source.buffer=buffer;source.connect(master);node=source;source.onended=()=>{if(node===source)node=null;source.disconnect();};source.start();return;}catch{}}
   fallback(animal,token,onUnavailable);
  }
  function play(animal,onUnavailable){stop();if(muted)return;unlock();const token=sequence,pending=load(animal);let done=false;
   function finish(){if(done||token!==sequence)return;done=true;if(timer!==null){win.clearTimeout(timer);timer=null;}sound(animal,token,pending,onUnavailable);}
   if(!speech||!win.SpeechSynthesisUtterance){finish();return;}
   try{const utterance=new win.SpeechSynthesisUtterance(animal.name);utterance.lang='en-CA';utterance.rate=.83;utterance.pitch=1.12;utterance.volume=.65;const voices=speech.getVoices();const local=voices.find(v=>v.localService&&/^en[-_]CA$/i.test(v.lang))||voices.find(v=>v.localService&&/^en/i.test(v.lang));if(local)utterance.voice=local;
    utterance.onend=finish;utterance.onerror=finish;timer=win.setTimeout(()=>{if(token===sequence&&!done){done=true;try{speech.cancel();}catch{}done=false;finish();}},2800);speech.speak(utterance);
   }catch{finish();}
  }
  return {unlock,prepare,play,stop,setMuted(value){muted=Boolean(value);if(muted)stop();else unlock();},get muted(){return muted;}};
 }
 if(typeof module==='object'&&module.exports)module.exports={createAudio};else root.AnimalFriendsAudio=createAudio(root);
})(typeof globalThis==='object'?globalThis:this);
