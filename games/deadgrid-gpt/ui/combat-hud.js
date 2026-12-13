"use strict";
// Only updates during a combat session; DOM text writes are change-driven.
const DeadgridCombatHud = (() => {
  function create(root,vitalsRoot){
    const meters=["health","stamina","ammo"].map(id=>({bar:vitalsRoot.querySelector("[data-meter="+id+"]"),text:vitalsRoot.querySelector("[data-value="+id+"]")}));
    function meter(i,value,max,text){const m=meters[i];if(m.bar.max!==max)m.bar.max=max;if(m.bar.value!==value)m.bar.value=value;set(m.text,text);}
    const count=root.querySelector("[data-count]"),round=root.querySelector("[data-round]"),status=root.querySelector("[data-objective]");
    function set(el,value){if(el.textContent!==value)el.textContent=value;}
    function update(s){
      if(root.hidden===!!s)root.hidden=!s;if(vitalsRoot.hidden===!!s)vitalsRoot.hidden=!s;if(!s)return;
      const stamina=Math.round(s.stamina??100),max=s.maxStamina??100,ammo=s.magazines?.[s.weaponId];
      meter(0,s.health,s.maxHealth,s.health+"/"+s.maxHealth);meter(1,stamina,max,stamina+"/"+max);
      if(ammo){const reloading=ammo.reload>0;meter(2,reloading?Math.round((1-ammo.reload/ammo.duration)*100):ammo.rounds,reloading?100:ammo.max,reloading?"R "+(Math.ceil(ammo.reload*10)/10).toFixed(1)+"s":ammo.rounds+"/"+ammo.max);}
      else meter(2,1,1,"∞");
      set(count,"Remaining "+(s.total-s.kills)+"/"+s.total);set(round,"Wave "+s.round);
      set(status,s.phase==="dead"?"You died — Reset to retry":s.phase==="exit"?"EXIT OPEN — enter green portal":s.phase==="complete"?"Sector cleared":"Destroy the horde");
    }
    function overlay(ctx,s,camera,player){
      if(!s)return;
      if(s.hurt>0){ctx.save();ctx.fillStyle="rgba(220,40,40,"+(s.hurt*.5)+")";ctx.fillRect(0,0,camera.width,camera.height);ctx.restore();}
      const mag=s.magazines?.[s.weaponId];
      if(player&&mag?.reload>0&&s.phase!=="dead"){
        const p=camera.toScreen(player.x,player.y,53),r=9,progress=1-mag.reload/mag.duration;
        ctx.save();ctx.translate(p.x,p.y);
        ctx.beginPath();ctx.arc(0,0,r+3,0,Math.PI*2);ctx.fillStyle="rgba(12,19,25,.86)";ctx.fill();
        ctx.lineWidth=1.7;ctx.strokeStyle="#54636a";ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
        ctx.strokeStyle="#ffd28a";ctx.beginPath();ctx.arc(0,0,r,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);ctx.stroke();
        ctx.beginPath();ctx.arc(0,0,4,-.5,Math.PI*1.48);ctx.stroke();
        ctx.beginPath();ctx.moveTo(4,-4);ctx.lineTo(4,0);ctx.lineTo(0,0);ctx.stroke();
        ctx.restore();
      }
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
