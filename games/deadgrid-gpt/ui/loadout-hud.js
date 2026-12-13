"use strict";
// Mode-specific loadout selector; keyboard/wheel and touch use one action.
const DeadgridLoadoutHud=(()=>{
  function create(root,registry,onSelect){
    const buttons=new Map();
    for(const w of registry.list){
      const b=document.createElement("button");b.type="button";b.textContent=w.short;b.title=w.name;b.setAttribute("aria-label",w.name);
      b.addEventListener("click",()=>onSelect(w.id));root.append(b);buttons.set(w.id,b);
    }
    let last;
    return {update(id){if(id===last)return;last=id;root.hidden=!id;for(const [key,b] of buttons)b.setAttribute("aria-pressed",String(key===id));}};
  }
  return {create};
})();
