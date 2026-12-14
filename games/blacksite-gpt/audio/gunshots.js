'use strict';
(function(B){
// Original synthesized game effects; generated once, no external assets or requests.
const profiles=Object.freeze({pistol:{duration:.46,decay:22,body:105,weight:.31},rifle:{duration:.69,decay:16,body:75,weight:.47}});
function samples(rate,id){const p=profiles[id],out=new Float32Array(Math.ceil(rate*p.duration));let seed=id==='pistol'?3129:5723,low=0;for(let i=0;i<out.length;i++){const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/2147483648-1;low+=.09*(n-low);const crack=(n-low)*Math.exp(-t*95),body=(low*.8+Math.sin(2*Math.PI*p.body*t)*p.weight)*Math.exp(-t*p.decay),tail=n*.07*Math.exp(-t*8);out[i]=Math.max(-.95,Math.min(.95,(crack*.64+body+tail)*Math.min(1,t*rate/8)));}return out;}
function create(){let ctx=null,master=null,buffers={},enabled=true;const voices=new Set(),limit=12;
 function unlock(){try{if(!ctx){const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;ctx=new Audio();master=ctx.createGain();master.gain.value=.27;master.connect(ctx.destination);for(const id of Object.keys(profiles)){const data=samples(ctx.sampleRate,id),b=ctx.createBuffer(1,data.length,ctx.sampleRate);b.getChannelData(0).set(data);buffers[id]=b;}}ctx.resume()?.catch(()=>{});}catch{}}
 function listener(p){if(!ctx||!enabled||!voices.size)return;const l=ctx.listener,s=Math.sin(p.yaw),c=Math.cos(p.yaw),sp=Math.sin(p.pitch),cp=Math.cos(p.pitch);if(l.positionX){const t=ctx.currentTime;l.positionX.setValueAtTime(p.x,t);l.positionY.setValueAtTime(p.y,t);l.positionZ.setValueAtTime(p.z,t);l.forwardX.setValueAtTime(s*cp,t);l.forwardY.setValueAtTime(sp,t);l.forwardZ.setValueAtTime(-c*cp,t);l.upX.setValueAtTime(-s*sp,t);l.upY.setValueAtTime(cp,t);l.upZ.setValueAtTime(c*sp,t);}else{l.setPosition(p.x,p.y,p.z);l.setOrientation(s*cp,sp,-c*cp,-s*sp,cp,c*sp);}}
 function shot(id,p,position){if(!ctx||ctx.state!=='running'||!enabled||!buffers[id]||voices.size>=limit)return;try{const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buffers[id];gain.gain.value=position?.85:.7;let pan=null;src.connect(gain);if(position){pan=ctx.createPanner();pan.panningModel='HRTF';pan.distanceModel='inverse';pan.refDistance=3;pan.maxDistance=64;pan.rolloffFactor=1;pan.setPosition(position[0],position[1],position[2]);gain.connect(pan);pan.connect(master);}else gain.connect(master);const v={src,gain,pan};voices.add(v);listener(p);src.onended=()=>{voices.delete(v);src.disconnect();gain.disconnect();if(pan)pan.disconnect();};src.start();}catch{}}
 function pause(){for(const v of voices){try{v.src.stop();}catch{}}}
 function setEnabled(value){enabled=!!value;if(!enabled)pause();}
 return {unlock,listener,shot,pause,setEnabled};
}
B.audio={create,samples};
})(Blacksite);
