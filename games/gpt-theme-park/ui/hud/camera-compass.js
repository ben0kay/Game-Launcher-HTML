'use strict';
// Detached camera HUD; the scene owns camera state and the app owns gestures.
const ParkCameraCompass=(()=>{
 function create({root,button,zoomLabel,getHeading,getZoomPercent,isOverviewCrowd,onReset}){
  const needle=button.querySelector('[data-compass-needle]');
  let lastHeading=null,lastBottom=null,lastZoom=null,lastOverview=null;
  button.addEventListener('click',onReset);
  function paint(visible){
   const yaw=visible?getHeading():null;
   const show=visible&&Number.isFinite(yaw);
   if(root.hidden===show)root.hidden=!show;
   if(!show)return;
   // The ring and cardinal labels stay fixed; only the needle rotates.
   if(yaw!==lastHeading){
    lastHeading=yaw;
    needle.setAttribute('transform','rotate('+(yaw*180/Math.PI)+' 32 32)');
   }
   const zoom=getZoomPercent(),overview=!!isOverviewCrowd();
   if(zoom!==lastZoom||overview!==lastOverview){
    lastZoom=zoom;lastOverview=overview;
    const label=Number.isFinite(zoom)?'Zoom '+zoom.toFixed(1)+'% · '+(overview?'2D':'3D'):'Zoom —';
    if(zoomLabel.textContent!==label)zoomLabel.textContent=label;
   }
  }
  function layout(footer,placement,width,height){
   const dock=placement&&!placement.hidden?placement:footer;
   const rect=dock?.getBoundingClientRect();
   // Stay in the corner when clear; lift above a dock that extends into it.
   const bottom=rect&&rect.height>0&&rect.right>width-116?Math.max(8,Math.ceil(height-rect.top+8)):8;
   if(bottom!==lastBottom){lastBottom=bottom;root.style.setProperty('--compass-bottom',bottom+'px')}
  }
  return {paint,layout};
 }
 return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ParkCameraCompass;
