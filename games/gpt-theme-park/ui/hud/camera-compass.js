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
   // Only the permanent bottom controls reserve corner space. The footer also
   // contains expanding inspectors/catalogues, which must not move the compass.
   const docks=placement&&!placement.hidden?[placement]:
    footer?.querySelectorAll('.bottom-tools,.build-shortcut-dock,.camera-tools,.build-status,.access-legend')??[];
   let bottom=8;
   for(const dock of docks){
    const rect=dock.getBoundingClientRect();
    if(rect.height>0&&rect.width>0&&rect.right>width-116&&rect.left<width)
     bottom=Math.max(bottom,Math.ceil(height-rect.top+8));
   }
   if(bottom!==lastBottom){lastBottom=bottom;root.style.setProperty('--compass-bottom',bottom+'px')}
  }
  return {paint,layout};
 }
 return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ParkCameraCompass;
