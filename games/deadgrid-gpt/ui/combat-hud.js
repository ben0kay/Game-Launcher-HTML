"use strict";
// Only updates during a combat session; DOM text writes are change-driven.
const DeadgridCombatHud = (() => {
  function create(root){
    const hp=root.querySelector("[data-health]"),count=root.querySelector("[data-count]"),round=root.querySelector("[data-round]"),status=root.querySelector("[data-objective]");
    function set(el,value){if(el.textContent!==value)el.textContent=value;}
    function update(s){
      if(root.hidden===!!s)root.hidden=!s;if(!s)return;
      set(hp,"HP "+s.health+"/"+s.maxHealth);set(count,"Remaining "+(s.total-s.kills)+"/"+s.total);set(round,"Wave "+s.round);
      set(status,s.phase==="dead"?"You died — Reset to retry":s.phase==="exit"?"EXIT OPEN — enter green portal":s.phase==="complete"?"Sector cleared":"Destroy the horde");
    }
    function overlay(ctx,s,camera){
      if(!s)return;
      if(s.hurt>0){ctx.save();ctx.fillStyle="rgba(220,40,40,"+(s.hurt*.5)+")";ctx.fillRect(0,0,camera.width,camera.height);ctx.restore();}
      if(s.phase!=="exit")return;
      const p=camera.toScreen(s.exit.x,s.exit.y,48),x=Math.max(38,Math.min(camera.width-38,p.x)),y=Math.max(75,Math.min(camera.height-24,p.y));
      ctx.save();ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.fillStyle="#a1ffcf";ctx.shadowColor="#000";ctx.shadowBlur=5;
      if(p.x!==x||p.y!==y){const a=Math.atan2(p.y-camera.height/2,p.x-camera.width/2);ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-5,-5);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();ctx.restore();return;}
      ctx.fillText("EXIT",x,y);ctx.restore();
    }
    return {update,overlay};
  }
  return {create};
})();
