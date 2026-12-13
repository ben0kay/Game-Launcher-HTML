'use strict';
(()=>{
 const canvas=document.getElementById('canvas'),camera=new MetroCamera.Camera(),network=new MetroNetwork.Network(),tool={typeId:null,anchor:null,hover:null};
 let active=false,renderer=null,frame=0,dirty=true,last=0,input,ui;
 function invalidate(){dirty=true;if(active&&!document.hidden&&!frame)frame=requestAnimationFrame(render);}
 function render(now){frame=0;if(!active||document.hidden)return;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;input.step(dt);if(dirty){dirty=false;renderer.draw(network,tool);}if(input.moving()&&!frame)frame=requestAnimationFrame(render);else if(!input.moving()&&!frame)last=0;}
 const grid=p=>{const w=camera.unproject(p.x,p.y),s=MetroConfig.map.cellMetres;const g={x:Math.round(w.x/s),z:Math.round(w.z/s)};return MetroNetwork.valid(g)?g:null;};
 function status(message){ui.status(message||(tool.typeId?(tool.anchor?'Click end point · Escape cancels':'Click a starting grid point'):'Arrow keys / drag to pan · wheel to zoom'));}
 function select(id){tool.typeId=id;tool.anchor=null;tool.hover=null;status();invalidate();}
 function cancel(){if(tool.anchor){tool.anchor=null;status();invalidate();}else ui.reset();}
 function hover(p){if(!tool.typeId)return;const g=grid(p);if(g?.x===tool.hover?.x&&g?.z===tool.hover?.z)return;tool.hover=g;invalidate();}
 function place(p){const g=grid(p);if(!g||!tool.typeId)return;if(!tool.anchor){tool.anchor=g;tool.hover=g;status();invalidate();return;}const result=network.build(tool.anchor,g,tool.typeId);if(result.ok){tool.anchor=result.end;tool.hover=result.end;ui.count(network.edges.size);status('Road built · click to extend or Escape to finish');}else status(result.reason);invalidate();}
 function zoom(f,p){camera.zoomAt(f,p?.x??camera.width/2,p?.y??camera.height/2);tool.hover=null;invalidate();}
 function pan(x,y){camera.pan(x,y);tool.hover=null;invalidate();}
 function start(){try{if(!renderer)renderer=new MetroRenderer.Renderer(canvas,camera);active=true;ui.screen(true);renderer.resize();ui.count(network.edges.size);status();invalidate();}catch(e){active=false;ui.screen(false);ui.error(e.message);}}
 function menu(){active=false;input.clear();ui.reset();if(frame)cancelAnimationFrame(frame);frame=0;last=0;ui.screen(false);document.getElementById('start').textContent='Resume city';}
 ui=MetroUI.bind({start,menu,select,zoom});
 input=MetroInput.connect(canvas,{active:()=>active,building:()=>!!tool.typeId,pan,zoom,hover,place,cancel,invalidate,clearHover(){tool.hover=null;invalidate();}});
 new ResizeObserver(()=>{if(active){renderer.resize();invalidate();}}).observe(canvas);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}else invalidate();});
})();
