// Frame-boundary settings coordinator. UI events only request changes;
// the latest request wins, and identical settings do not touch GPU resources.
export const QUALITY=Object.freeze({low:Object.freeze({ratio:.75,shadows:false}),medium:Object.freeze({ratio:1,shadows:true}),high:Object.freeze({ratio:1.4,shadows:true})});
export function createGraphicsSettings({renderer,camera,host,lighting,land,cinematic,deviceRatio=()=>1}){
 let wantedQuality='high',wantedBloom=true,appliedQuality=null,appliedBloom=null,lastWidth=0,lastHeight=0,lastRatio=0,dirty=true;
 function requestQuality(q){if(QUALITY[q]&&wantedQuality!==q){wantedQuality=q;dirty=true;}}
 function requestBloom(value){value=!!value;if(wantedBloom!==value){wantedBloom=value;dirty=true;}}
 function requestResize(){dirty=true;}
 function flush(){
  if(!dirty)return false;dirty=false;
  const q=wantedQuality,p=QUALITY[q],changed=appliedQuality!==q;
  if(changed){
   renderer.shadowMap.enabled=p.shadows;lighting.setQuality(q);land.setQuality(q);
  }
  if(changed||appliedBloom!==wantedBloom)cinematic.configure(q,wantedBloom);
  const width=Math.max(1,host.clientWidth),height=Math.max(1,host.clientHeight),ratio=Math.min(p.ratio,Math.max(.25,deviceRatio()||1));
  if(width!==lastWidth||height!==lastHeight||ratio!==lastRatio){
   // r180 supports a single drawing-buffer update for dimensions and DPR.
   // CSS owns the canvas display size, so no second setSize call is needed.
   renderer.setDrawingBufferSize(width,height,ratio);
   if(width!==lastWidth||height!==lastHeight){camera.aspect=width/height;camera.updateProjectionMatrix();}
   lastWidth=width;lastHeight=height;lastRatio=ratio;
  }
  appliedQuality=q;appliedBloom=wantedBloom;return true;
 }
 return {requestQuality,requestBloom,requestResize,flush,quality:()=>wantedQuality,bloomRequested:()=>wantedBloom};
}
