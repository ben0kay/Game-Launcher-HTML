"use strict";
// Lazy procedural Web Audio. No asset downloads, timer or extra frame loop.
const DeadgridAudio = (() => {
  function create(AudioContext=window.AudioContext||window.webkitAudioContext){
    let ctx=null,master=null,noise=null,enabled=false,muted=false,visible=true;
    const voices=new Set(),limit=32;
    function stopAll(){for(const v of [...voices]){try{v.source.stop();}catch{}v.finish();}}
    function gain(){if(master&&ctx)master.gain.setTargetAtTime(enabled&&visible&&!muted?.42:0,ctx.currentTime,.018);}
    function unlock(){
      if(!enabled||!visible||muted||!AudioContext)return;
      try{
        if(!ctx){
          ctx=new AudioContext();master=ctx.createGain();master.gain.value=.42;master.connect(ctx.destination);
          noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.5),ctx.sampleRate);
          const d=noise.getChannelData(0);let seed=173;
          for(let i=0;i<d.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=seed/2147483648-1;}
        }
        gain();if(ctx.state==="suspended"||ctx.state==="interrupted")ctx.resume().catch(()=>{});
      }catch{}
    }
    function setEnabled(on){enabled=on;if(on)unlock();else{gain();stopAll();if(ctx&&ctx.state==="running")ctx.suspend().catch(()=>{});}}
    function setVisible(on){visible=on;if(!on){gain();stopAll();if(ctx&&ctx.state==="running")ctx.suspend().catch(()=>{});}else if(enabled)unlock();}
    function setMuted(on){muted=on;gain();if(on)stopAll();else unlock();}
    function voice(source,filter,env,pan,start,duration){
      while(voices.size>=limit){const v=voices.values().next().value;try{v.source.stop();}catch{}v.finish();}
      const nodes=[source];let end=source;
      if(filter){end.connect(filter);nodes.push(filter);end=filter;}
      end.connect(env);nodes.push(env);end=env;
      if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;end.connect(p);end=p;nodes.push(p);}
      end.connect(master);
      const v={source,finish(){if(!voices.delete(v))return;for(const n of nodes)try{n.disconnect();}catch{}}};
      voices.add(v);source.onended=v.finish;
      try{source.start(start);source.stop(start+duration+.015);}catch{v.finish();}
    }
    function tone(start,dur,from,to,vol,pan,type="sine",attack=.006){
      const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(from,start);o.frequency.exponentialRampToValueAtTime(Math.max(15,to),start+dur);
      g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),start+Math.min(attack,dur*.5));g.gain.exponentialRampToValueAtTime(.0001,start+dur);
      voice(o,null,g,pan,start,dur);
    }
    function hiss(start,dur,freq,endFreq,vol,pan,attack=.002,type="bandpass",q=.9){
      const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=noise;n.loop=true;
      f.type=type;f.Q.value=q;f.frequency.setValueAtTime(freq,start);f.frequency.exponentialRampToValueAtTime(Math.max(30,endFreq),start+dur);
      g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),start+Math.min(attack,dur*.5));g.gain.exponentialRampToValueAtTime(.0001,start+dur);
      voice(n,f,g,pan,start,dur);
    }
    function play(kind,pos,listener){
      if(!enabled||muted||!visible||!ctx||ctx.state!=="running")return;
      try{
        const distance=Math.hypot(pos.x-listener.x,pos.y-listener.y);
        const v=kind==="shot"?1:Math.max(0,1-distance/1050)**1.35;if(v<.025)return;
        const pan=kind==="shot"?0:Math.max(-.85,Math.min(.85,((pos.x-listener.x)-(pos.y-listener.y))/650)),t=ctx.currentTime+.004;
        if(kind==="shot"){
          hiss(t,.06,2800,520,.34*v,pan,.002,"bandpass",.65);
          tone(t,.065,152,48,.24*v,pan,"triangle");tone(t+.009,.034,820,280,.09*v,pan,"square");
        }else if(kind==="scatterShot"){
          hiss(t,.17,1800,180,.48*v,pan,.002,"bandpass",.55);tone(t,.16,95,32,.42*v,pan,"triangle");hiss(t+.10,.07,950,420,.12*v,pan);
        }else if(kind==="railShot"){
          tone(t,.18,1200,110,.26*v,pan,"triangle");tone(t,.25,220,38,.32*v,pan,"sine");hiss(t,.11,4100,700,.25*v,pan);
        }else if(kind==="riftCharge"){
          tone(t,.72,48,128,.22*v,pan,"triangle",.29);tone(t+.025,.68,190,510,.12*v,pan,"sine",.22);
          hiss(t,.77,260,1600,.25*v,pan,.42,"bandpass",1.1);
        }else if(kind==="riftEmerge"){
          tone(t,.24,135,37,.35*v,pan,"triangle");hiss(t,.21,2100,240,.34*v,pan,.008,"bandpass",.75);
          tone(t,.23,680,145,.12*v,pan,"sine");
        }else if(kind==="riftCollapse"){
          hiss(t,.19,2500,420,.2*v,pan,.005,"bandpass",1.2);tone(t,.18,390,80,.15*v,pan,"triangle");
        }else if(kind==="exitOpen"){
          for(let i=0;i<3;i++)tone(t+i*.085,.45,220*Math.pow(1.5,i),220*Math.pow(1.5,i),.14*v,pan,"sine",.04);
          hiss(t,.5,520,2400,.12*v,pan,.13);
        }
      }catch{} // Audio failure must never interrupt gameplay.
    }
    return {setEnabled,setVisible,setMuted,unlock,play,stopAll,get muted(){return muted;}};
  }
  return {create};
})();
