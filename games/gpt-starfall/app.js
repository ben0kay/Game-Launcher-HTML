'use strict';
// Thin composition root: owns view lifecycle, not world algorithms.
(function(){
 const $=id=>document.getElementById(id);let session=null,camera=null,renderer=null,detach=null;
 function select(id,center=false){if(!session)return;const s=session.select(id);renderer.select(s);if(center&&s){camera.center(s.x,s.y);renderer.invalidate();}StarfallUI.showSelection(session,select);}
 function dispose(){detach?.();renderer?.destroy();detach=null;renderer=null;camera=null;session=null;}
 function start(options){
  dispose();try{const world=StarfallWorld.generate(options);session=StarfallSession.create(world);StarfallUI.showWorld(world,select);
   camera=StarfallCamera.create(world.width,world.height);renderer=StarfallMapRenderer.create($('map'),$('minimap'),world,camera);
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
 $('minimap').onclick=e=>{if(!session)return;const r=e.currentTarget.getBoundingClientRect();camera.center((e.clientX-r.left)/r.width*session.world.width,(e.clientY-r.top)/r.height*session.world.height);renderer.invalidate();};
})();
