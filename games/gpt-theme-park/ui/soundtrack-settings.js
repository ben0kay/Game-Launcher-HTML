'use strict';
const ParkSoundtrackUI=(()=>{
 function connect({document,store,model,audio,master}){
  const $=id=>document.getElementById(id),C=ParkMusicConfig;
  const enabled=$('music-enabled'),volume=$('music-volume'),shuffle=$('music-shuffle'),now=$('music-now'),skip=$('music-skip');
  let prefs=C.prefs(model.read(store,C.PREF));
  function paint(state){now.textContent=!master().enabled||!master().volume||!prefs.enabled||!prefs.volume?'Soundtrack off':state.title||(!state.hasTracks?'No tracks available':state.blocked?'Tap to enable playback':'Ready to play');skip.disabled=!state.title||!state.enabled}
  const player=ParkSoundtrack.create({connect:element=>audio.connectMusic(element),initial:prefs,master:master(),onChange:paint});
  function sync(){enabled.checked=prefs.enabled;volume.value=String(Math.round(prefs.volume*100));$('music-volume-value').textContent=volume.value+'%';shuffle.checked=prefs.shuffle;paint(player.status())}
  function apply(){prefs=C.prefs({enabled:enabled.checked,volume:+volume.value/100,shuffle:shuffle.checked});model.write(store,C.PREF,prefs);player.configure(prefs);sync()}
  enabled.addEventListener('change',apply);volume.addEventListener('input',apply);shuffle.addEventListener('change',apply);skip.addEventListener('click',()=>player.skip());
  function reset(){prefs=C.prefs(null);model.write(store,C.PREF,prefs);player.configure(prefs);sync()}
  sync();return {sync,reset,unlock:player.unlock,setScreen:player.setScreen,setOverrides:player.setOverrides,setHidden:player.setHidden,masterChanged:()=>player.setMaster(master())};
 }
 return {connect};
})();
