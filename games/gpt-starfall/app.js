'use strict';
// Thin composition root: owns view lifecycle, not world algorithms.
(function(){
 const $=id=>document.getElementById(id);let session=null,camera=null,renderer=null,detach=null;
 function select(id,center=false){if(!session)return;const s=session.select(id);renderer.select(s);if(center&&s){renderer.centerWorld(s.x+.5,s.y+.5);}StarfallUI.showSelection(session,select);}
 function dispose(){detach?.();renderer?.destroy();detach=null;renderer=null;camera=null;session=null;}
 function start(options){
  dispose();$('menu-error').textContent='';try{const world=StarfallWorld.generate(options);session=StarfallSession.create(world);StarfallUI.showWorld(world,select);
   const bounds=StarfallTerrainMesh.bounds(world);camera=StarfallCamera.create(bounds.width,bounds.height);renderer=StarfallMapRenderer.create($('map'),$('minimap'),world,camera);
   detach=StarfallMapInput.attach($('map'),camera,renderer,(x,y)=>select(StarfallWorld.sectorAt(world,x,y)?.id));
   $('map-mode').value='political';$('labels').checked=true;select(null);$('map').focus();
  }catch(e){dispose();StarfallUI.showMenu();$('menu-error').textContent='Could not create the world: '+e.message;}
 }
 StarfallUI.init(start,()=>{dispose();StarfallUI.showMenu();});
 $('map-mode').onchange=e=>renderer?.setMode(e.target.value);
 $('labels').onchange=e=>renderer?.setLabels(e.target.checked);
 $('zoom-in').onclick=()=>{camera?.zoom(1.25);renderer?.invalidate();};
 $('zoom-out').onclick=()=>{camera?.zoom(.8);renderer?.invalidate();};
 $('fit').onclick=()=>{camera?.fit();renderer?.invalidate();};
 $('minimap').onclick=e=>{if(!session)return;const r=e.currentTarget.getBoundingClientRect();renderer.centerWorld((e.clientX-r.left)/r.width*session.world.width,(e.clientY-r.top)/r.height*session.world.height);};
})();
