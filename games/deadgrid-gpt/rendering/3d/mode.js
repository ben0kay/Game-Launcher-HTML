"use strict";
// Own the experiment's lifetime, not game state. No WebGL work in 2D mode.
const DeadgridMode3D = (() => {
  function create(canvas,button,onChange){
    let renderer=null;
    function disable(error){
      const old=renderer;renderer=null;if(old)old.destroy();
      button.textContent="3D";button.setAttribute("aria-pressed","false");
      button.title=error?"3D unavailable: "+error:"Switch to 3D";
      button.setAttribute("aria-label",button.title);onChange(false,error);
    }
    button.addEventListener("click",()=>{
      if(renderer){disable();return;}
      try{
        renderer=DeadgridRenderer3D.create(canvas,disable);
        button.textContent="2D";button.title="Return to 2D";button.setAttribute("aria-label",button.title);button.setAttribute("aria-pressed","true");onChange(true);
      }catch(e){disable(e.message);}
    });
    return {
      get active(){return renderer!==null;},
      draw(world,camera,weapon){
        if(!renderer)return false;
        try{renderer.draw(world,camera,weapon);return true;}catch(e){disable(e.message);return false;}
      }
    };
  }
  return {create};
})();
