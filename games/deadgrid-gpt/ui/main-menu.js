"use strict";
// Menu presentation and release history. Gameplay lifecycle stays in app.js.
const DeadgridMainMenu = (() => {
  function create(root,releases,onStart){
    const latest=releases[0];
    const version="v"+latest.version+" · "+latest.title;
    root.querySelector("[data-release-version]").textContent=version;
    root.querySelector("[data-release-latest]").textContent=version;
    const list=root.querySelector("[data-release-history]");
    for(const entry of releases){
      const article=document.createElement("article"),heading=document.createElement("strong"),date=document.createElement("time"),note=document.createElement("p");
      heading.textContent="v"+entry.version+" · "+entry.title;
      date.dateTime=entry.date;date.textContent=entry.date;
      note.textContent=entry.notes;article.append(heading,date,note);list.append(article);
    }
    const play=root.querySelector("#start-combat"),error=root.querySelector("#deploy-error");
    play.addEventListener("click",()=>onStart());
    function setError(message){error.textContent=message;error.hidden=!message;}
    function setOpen(open){
      root.hidden=!open;
      document.body.classList.toggle("menu-open",open);
      for(const el of document.querySelectorAll("body > header, body > main, body > footer"))el.inert=open;
      if(open)play.focus({preventScroll:true});
    }
    return {setOpen,setError};
  }
  return {create};
})();
