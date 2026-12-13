'use strict';
(()=>{
 const canvas=document.getElementById('canvas'),overlay=document.getElementById('preview-canvas');
 const camera=new MetroCamera.Camera(),network=MetroStarterMap.createStarter(),tool=new MetroRoadTool.RoadTool(network);
 const traffic=new MetroTraffic.Traffic(network);let trafficHud=0;
 let active=false,renderer=null,frame=0,dirty=true,last=0,input,ui,pointer=null;
 const entrance=network.entrances.values().next().value;
 if(entrance){camera.x=(entrance.attachment.x+6)*MetroConfig.map.cellMetres;camera.z=entrance.attachment.z*MetroConfig.map.cellMetres;}
 function schedule(){if(active&&!document.hidden&&!frame)frame=requestAnimationFrame(render);}
 function invalidate(){dirty=true;schedule();}
 function render(now){
  // Keep the pending frame ID set during input to avoid double scheduling.
  if(!active||document.hidden){frame=0;last=0;return;}
  const dt=last?Math.min(.05,(now-last)/1000):0;last=now;input.step(dt);if(traffic.advance(dt))dirty=true;
  if(traffic.enabled&&(trafficHud+=dt)>.25){trafficHud=0;ui.traffic(traffic);}
  
  if(dirty){dirty=false;renderer.draw(network,tool,traffic);}
  frame=0;if(input.moving()||dirty||traffic.enabled)schedule();else last=0;
 }
 function grid(p){
  if(!p)return null;const w=camera.unproject(p.x,p.y),s=MetroConfig.map.cellMetres,g={x:w.x/s,z:w.z/s};
  if(!MetroRoadShape.valid(g))return null;
  return ["demolish","split","inspect","junction"].includes(tool.mode)||tool.mode==="edit"&&!tool.selected?g:network.snapPoint(g);
 }
 function status(message){
  let hint='Arrow keys / drag to pan · wheel to zoom';
  if(tool.mode==='junction')hint='Click an intersection to configure traffic control';
  else if(tool.mode==='inspect')hint='Click a road section to inspect speed and direction';
  else if(tool.mode==='demolish')hint='Click a road section to demolish · starter road protected';
  else if(tool.mode==='split')hint='Click a road to insert a midpoint junction';
  else if(tool.mode==='edit')hint=tool.selected?'Click a new curve control point':'Click a curve to edit its control point';
  else if(tool.typeId)hint=!tool.anchor?'Click a starting point':tool.mode!=='straight'&&!tool.control?'Click a '+(tool.mode==='bend'?'bend node':'curve control point'):'Click end point · Escape cancels';
  ui.status(message||hint);
 }
 function toggleTraffic(){traffic.toggle(!traffic.enabled);ui.traffic(traffic);invalidate();}
 function select(id){tool.select(id);ui.inspect(null);ui.inspectJunction(null);tool.setHover(grid(pointer));status();invalidate();}
 function mode(value){tool.setMode(value);ui.inspect(null);ui.inspectJunction(null);tool.setHover(grid(pointer));status();invalidate();}
 function cancel(){if(tool.cancelAnchor()){ui.inspect(null);ui.inspectJunction(null);status();invalidate();}else ui.reset();}
 function hover(p){pointer=p;if(tool.setHover(grid(p)))invalidate();}
 function sync(){ui.count(network.lengthCells);ui.undoEnabled(network.history.length>0);ui.inspect(tool.mode==='inspect'?network.edges.get(tool.selected):null);ui.inspectJunction(tool.mode==='junction'?network.junctions.get(tool.selected):null);}
 function editJunction(value){if(tool.mode!=='junction'||!tool.selected)return;const result=network.setJunctionMode(tool.selected,value);tool.refresh();sync();status(result.ok?'Intersection control updated':result.reason);invalidate();}
 function editRoad(kind,value){const id=tool.selected;if(tool.mode!=='inspect'||!id)return;const result=kind==='flip'?network.flip(id):network.setSpeed(id,value);traffic.applyChange(result.change);tool.refresh();sync();status(result.ok?(kind==='flip'?'Road direction reversed':'Speed limit updated'):result.reason);invalidate();}
 function undo(){const result=network.undo();traffic.applyChange(result.change);tool.reset();sync();status(result.ok?'Last road edit undone':result.reason);invalidate();}
 function place(p){pointer=p;const result=tool.place(grid(p));if(!result)return;if(tool.mode==='inspect'||tool.mode==='junction'){sync();status(result.started?null:result.reason);invalidate();return;}if(result.ok){traffic.applyChange(result.change);sync();status(tool.typeId&&["straight","bend","curve"].includes(tool.mode)?'Road built · click to extend or Escape to finish':'Road updated');}else status(result.started?null:result.reason);invalidate();}
 function cameraChanged(){tool.setHover(grid(pointer));invalidate();}
 function zoom(f,p){if(camera.zoomAt(f,p?.x??camera.width/2,p?.y??camera.height/2))cameraChanged();}
 function pan(x,y){if(camera.pan(x,y))cameraChanged();}
 function start(){try{if(!renderer)renderer=new MetroRenderer.Renderer(canvas,overlay,camera);active=true;ui.screen(true);renderer.resize();sync();status('Extend the marked outside connection to start your city');invalidate();}catch(e){active=false;ui.screen(false);ui.error(e.message);}}
 function menu(){active=false;input.clear();ui.reset();if(frame)cancelAnimationFrame(frame);frame=0;last=0;ui.screen(false);document.getElementById('start').textContent='Resume city';}
 ui=MetroUI.bind({start,menu,select,zoom,mode,undo,editRoad,editJunction,toggleTraffic});
 input=MetroInput.connect(canvas,{active:()=>active,building:()=>tool.active,pan,zoom,hover,place,cancel,undo,invalidate,clearHover(){pointer=null;if(tool.setHover(null))invalidate();}});
 function resize(){if(active&&renderer.resize())cameraChanged();}
 if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(canvas);
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}else{resize();invalidate();}});
})();
