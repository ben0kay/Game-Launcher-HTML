"use strict";
// Independent combat resource state, no DOM or renderer dependency.
const DeadgridVitals=(()=>{
  function create(state,loadout,config){
    const magazines=Object.fromEntries((loadout?.list||[]).map(w=>[w.id,{rounds:w.magazine,max:w.magazine,reload:0,duration:w.reloadTime}]));
    Object.assign(state,{stamina:config.max,maxStamina:config.max,sprinting:false,magazines});
    let recovery=0,exhausted=false;
    function movement(request,moving){
      if(!request)exhausted=false;
      state.sprinting=!!(request&&moving&&!exhausted&&state.stamina>0);
      return state.sprinting?config.multiplier:1;
    }
    function finishMovement(moved,dt){
      if(state.sprinting&&moved>.001){
        state.stamina=Math.max(0,state.stamina-config.drain*dt);recovery=config.delay;
        if(!state.stamina){exhausted=true;state.sprinting=false;}
      }else{
        state.sprinting=false;recovery=Math.max(0,recovery-dt);
        if(!recovery)state.stamina=Math.min(config.max,state.stamina+config.recover*dt);
      }
    }
    function reload(id){const m=magazines[id];if(!m||m.reload>0||m.rounds===m.max)return false;m.reload=m.duration;return true;}
    function tick(dt){for(const m of Object.values(magazines))if(m.reload>0){m.reload=Math.max(0,m.reload-dt);if(!m.reload)m.rounds=m.max;}}
    function consume(id){const m=magazines[id];if(!m)return true;if(m.reload>0)return false;if(!m.rounds){reload(id);return false;}m.rounds--;if(!m.rounds)reload(id);return true;}
    return {movement,finishMovement,reload,tick,consume};
  }
  return {create};
})();
