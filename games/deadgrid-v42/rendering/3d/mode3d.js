import { createRenderer } from "./renderer3d.js";
// No WebGL context, geometry, or extra animation loop exists in 2D mode.
export function createMode3D(canvas){
  let renderer=null;
  const btn=document.createElement("button");
  btn.type="button";btn.className="pill";btn.textContent="3D";btn.title="Switch to experimental 3D";
  btn.setAttribute("aria-pressed","false");btn.setAttribute("aria-label","Switch to experimental 3D");
  Object.assign(btn.style,{marginLeft:"auto",cursor:"pointer",borderColor:"#527d82",color:"#a9eaf0",minWidth:"48px"});
  document.getElementById("topbarEl").appendChild(btn);
  function off(error){
    const old=renderer;renderer=null;if(old)old.destroy();
    btn.textContent="3D";btn.setAttribute("aria-pressed","false");btn.setAttribute("aria-label","Switch to experimental 3D");
    btn.title=error?"3D unavailable: "+error:"Switch to experimental 3D";
    if(error)console.warn("[DeadGrid 3D] switched to 2D:",error);
  }
  btn.addEventListener("click",()=>{
    if(renderer){off();return;}
    try{
      renderer=createRenderer(canvas,()=>{if(renderer)off("WebGL context lost");});
      btn.textContent="2D";btn.title="Return to original 2D";btn.setAttribute("aria-label","Return to original 2D");btn.setAttribute("aria-pressed","true");
    }catch(e){off(e.message);btn.textContent="3D !";}
    btn.blur();
  });
  return {
    render(G,cam,api){if(!renderer)return false;try{return renderer.render(G,cam,api);}catch(e){off(e.message);return false;}},
    get active(){return renderer!==null;}
  };
}
