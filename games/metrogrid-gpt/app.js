'use strict';
(()=>{
 const canvas=document.getElementById('canvas'),overlay=document.getElementById('preview-canvas');
 const camera=new MetroCamera.Camera(),network=MetroStarterMap.createStarter(),tool=new MetroRoadTool.RoadTool(network);
 let active=false,renderer=null,frame=0,dirty=true,last=0,input,ui,pointer=null;
 const entrance=network.entrances.values().next().value;
 if(entrance){camera.x=(entrance.attachment.x+6)*MetroConfig.map.cellMetres;camera.z=entrance.attachment.z*MetroConfig.map.cellMetres;}
 function schedule(){if(active&&!document.hidden&&!frame)frame=requestAnimationFrame(render);}
 function invalidate(){dirty=true;schedule();}
 function render(now){
  // Keep the pending frame ID set during input to avoid double scheduling.
  if(!active||document.hidden){frame=0;last=0;return;}
  const dt=last?Math.min(.05,(now-last)/1000):0;last=now;input.step(dt);
  if(dirty){dirty=false;renderer.draw(network,tool);}
  frame=0;if(input.moving()||dirty)schedule();else last=0;
 }
 function grid(p){if(!p)return null;const w=camera.unproject(p.x,p.y),s=MetroConfig.map.cellMetres,g={x:Math.round(w.x/s),z:Math.round(w.z/s)};return MetroNetwork.valid(g)?g:null;}
 function status(message){ui.status(message||(tool.typeId?(tool.anchor?'Click end point · Escape cancels':'Click a starting grid point'):'Arrow keys / drag to pan · wheel to zoom'));}
 function select(id){tool.select(id);tool.setHover(grid(pointer));status();invalidate();}
 function cancel(){if(tool.cancelAnchor()){status();invalidate();}else ui.reset();}
 function hover(p){pointer=p;if(tool.setHover(grid(p)))invalidate();}
 function place(p){pointer=p;const result=tool.place(grid(p));if(!result)return;if(result.ok){ui.count(network.edges.size);status('Road built · click to extend or Escape to finish');}else status(result.started?null:result.reason);invalidate();}
 function cameraChanged(){tool.setHover(grid(pointer));invalidate();}
 function zoom(f,p){if(camera.zoomAt(f,p?.x??camera.width/2,p?.y??camera.height/2))cameraChanged();}
 function pan(x,y){if(camera.pan(x,y))cameraChanged();}
 function start(){try{if(!renderer)renderer=new MetroRenderer.Renderer(canvas,overlay,camera);active=true;ui.screen(true);renderer.resize();ui.count(network.edges.size);status('Extend the marked outside connection to start your city');invalidate();}catch(e){active=false;ui.screen(false);ui.error(e.message);}}
 function menu(){active=false;input.clear();ui.reset();if(frame)cancelAnimationFrame(frame);frame=0;last=0;ui.screen(false);document.getElementById('start').textContent='Resume city';}
 ui=MetroUI.bind({start,menu,select,zoom});
 input=MetroInput.connect(canvas,{active:()=>active,building:()=>!!tool.typeId,pan,zoom,hover,place,cancel,invalidate,clearHover(){pointer=null;if(tool.setHover(null))invalidate();}});
 function resize(){if(active&&renderer.resize())cameraChanged();}
 if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(canvas);
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}else{resize();invalidate();}});
})();
