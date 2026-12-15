'use strict';
// Detached camera HUD; the scene owns camera state and the app owns gestures.
const ParkCameraCompass=(()=>{
 function create({button,getHeading,onReset}){
  const needle=button.querySelector('[data-compass-needle]');
  const labels=Array.from(button.querySelectorAll('[data-compass-axis]'));
  let lastHeading=null,lastBottom=null;
  button.addEventListener('click',onReset);
  function paint(visible){
   const yaw=visible?getHeading():null;
   const show=visible&&Number.isFinite(yaw);
   if(button.hidden===show)button.hidden=!show;
   if(!show||yaw===lastHeading)return;
   lastHeading=yaw;
   needle.setAttribute('transform','rotate('+(yaw*180/Math.PI)+' 32 32)');
   for(const label of labels){
    const angle=yaw+Number(label.dataset.compassAxis)*Math.PI/2;
    label.setAttribute('x',String(32+24*Math.sin(angle)));
    label.setAttribute('y',String(32-24*Math.cos(angle)));
   }
  }
  function layout(footer,placement,width,height){
   const dock=placement&&!placement.hidden?placement:footer;
   const rect=dock?.getBoundingClientRect();
   // Stay in the corner when clear; lift above a dock that extends into it.
   const bottom=rect&&rect.height>0&&rect.right>width-82?Math.max(8,Math.ceil(height-rect.top+8)):8;
   if(bottom!==lastBottom){lastBottom=bottom;button.style.setProperty('--compass-bottom',bottom+'px')}
  }
  return {paint,layout};
 }
 return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ParkCameraCompass;
