"use strict";
const $=id=>document.getElementById(id);
let category="All",active=null,lastFocus=null,developerMode=false,platformFilter="all";
const ARCADE_PLATFORMS=[{id:"all",label:"All"},{id:"gpt",label:"GPT"},{id:"perchance",label:"Perchance"}];
const platformLabel=g=>ARCADE_PLATFORMS.find(p=>p.id===g.platform)?.label||"Unclassified";
function matchesPlatform(g,filter=platformFilter){return filter==="all"||g.platform===filter;}
// Developer mode is deliberately page-local and always starts off on a fresh load.

// Development status is shared repository data, never browser-local.
// Assign one or more valid stage IDs to a stable GAMES id in DEVELOPMENT_TAGS.
// Example (illustrative only): "example-game-id": ["foundation", "visual-overhaul"]
const DEVELOPMENT_STAGES = [
 {id:"concept",label:"Concept & planning",description:"Ideas and unbuilt projects."},
 {id:"foundation",label:"Foundation",description:"Building core systems and reusable foundations."},
 {id:"major-development",label:"Major development",description:"Completing the main game experience."},
 {id:"expansion",label:"Expansions",description:"Adding new gameplay and content."},
 {id:"visual-overhaul",label:"Visual overhaul",description:"Improving graphics, assets and presentation."},
 {id:"polishing",label:"Polishing & balancing",description:"Refinement, optimization and bug fixes."},
 {id:"on-hold",label:"On hold",description:"Temporarily paused development."}
];
const DEVELOPMENT_TAGS = {
 "gpt-theme-park": ["foundation"],
 "stitch-happens": ["concept"],
 "wobble-park": ["foundation"],
 "neonstar": ["major-development"],
 "demonstar-rebuild": ["major-development"],
 "word-modo": ["major-development"],
 "nexus-command": ["major-development"],
 "castle-wars": ["major-development"],
 "dark-signal": ["major-development"],
 "neon-bastion": ["major-development"],
 "planetfall": ["major-development"],
 "stellar-bastion": ["major-development"],
 "embervale": ["major-development"],
 "fractured-horizons": ["major-development", "expansion"],
 "stellar-forge": ["major-development"],
 "rts-movement-lab": ["major-development"],
 "terra-ascendant": ["major-development"],
 "snooker-club": ["major-development"],
 "starfall-frontier": ["major-development", "expansion"],
 "castle-of-bricks": ["major-development"],
 "galactic-foundry": ["major-development"],
 "neon-requiem": ["major-development"],
 "snooker-3d": ["major-development"],
 "willowbrook": ["major-development"],
 "deep-earth": ["major-development"],
 "healing-hands": ["major-development"],
 "whispering-pines": ["major-development"],
 "terra-machine-war": ["major-development"],
 "blast-thru": ["major-development"],
 "pocket-parlour": ["major-development"],
 "voidworks": ["major-development"],
 "rural-driving-simulator": ["major-development"],
 "marble-ascension": ["major-development"],
 "sector-dominion": ["major-development"],
 "cottage-and-harvest": ["major-development"],
 "deadgrid": ["major-development"],
 "deadgrid-3d": ["major-development"],
 "coop-fantasy-rpg": ["major-development"],
 "imperium": ["major-development"],
 "kitchen-companion": ["concept"],
 "fieldline": ["foundation"]
};
let developmentFilter="all";
function developmentStagesFor(g){
 const raw=Object.prototype.hasOwnProperty.call(DEVELOPMENT_TAGS,g.id)?DEVELOPMENT_TAGS[g.id]:null;
 return Array.isArray(raw)?DEVELOPMENT_STAGES.filter(stage=>raw.includes(stage.id)):[];
}
function matchesDevelopmentStage(g,filter=developmentFilter){
 if(filter==="all")return true;
 const stages=developmentStagesFor(g);
 return filter==="untagged"?!stages.length:stages.some(stage=>stage.id===filter);
}
function makeStageTag(stage){
 const tag=el("span","dev-stage-tag stage-"+stage.id,stage.label);
 tag.title=stage.description;
 return tag;
}
function makeStageRow(g){
 const row=el("div","dev-tag-row");
 row.setAttribute("aria-label","Development status");
 for(const stage of developmentStagesFor(g))row.append(makeStageTag(stage));
 row.hidden=!row.childElementCount;
 return row;
}
function drawDevelopmentFilters(games){
 const bar=$("dev-tag-bar"),filters=$("dev-tag-filters");
 bar.hidden=false;
 const tagged=games.filter(g=>developmentStagesFor(g).length>0).length;
 $("dev-tag-summary").textContent=tagged+" of "+games.length+" tagged · Shared across devices";
 const options=[{id:"all",label:"All stages",count:games.length},{id:"untagged",label:"Untagged",count:games.length-tagged},...DEVELOPMENT_STAGES.map(stage=>({...stage,count:games.filter(g=>developmentStagesFor(g).some(x=>x.id===stage.id)).length}))];
 const scroll=filters.scrollLeft,focused=document.activeElement?.dataset?.developmentFilter;
 filters.replaceChildren(...options.map(option=>{
  const button=el("button",option.description?"dev-tag-filter":"chip");
  button.type="button";button.dataset.developmentFilter=option.id;button.setAttribute("aria-pressed",String(developmentFilter===option.id));button.setAttribute("aria-label",option.label+", "+option.count+" games");
  if(option.description){const tag=makeStageTag(option);tag.append(el("span","dev-tag-count",String(option.count)));button.append(tag);}else button.textContent=option.label+" ("+option.count+")";
  button.addEventListener("click",()=>{developmentFilter=option.id;render();});return button;
 }));
 if(focused){const replacement=[...filters.children].find(b=>b.dataset.developmentFilter===focused);if(replacement)replacement.focus({preventScroll:true});}
 filters.scrollLeft=scroll;
}

const key="bens-arcade-favourites-v1";
let favourites=new Set();
try { const saved=JSON.parse(localStorage.getItem(key)||"[]"); if(Array.isArray(saved)) favourites=new Set(saved.filter(x=>typeof x==="string")); } catch {}
const prefKey="bens-arcade-library-preferences-v1", historyKey="bens-arcade-last-played-v1";
const sortOptions=["default","az","za","updated","oldest","played"];
const phoneLayout=/* nexus-responsive:arcade-html-35:start */window.matchMedia("(max-width:700px)")/* nexus-responsive:arcade-html-35:end */;
let sortMode="default",desktopCompact=false,mobileCompact=true,compact=phoneLayout.matches,history={},infoGame=null,infoPlayed=false;
{const p=NexusSettings.read(window,"arcade-library");sortMode=p.sort;desktopCompact=p.compact;mobileCompact=p.mobileCompact;}
compact=phoneLayout.matches?mobileCompact:desktopCompact;
function readHistory(){try{const h=JSON.parse(localStorage.getItem(historyKey)||"{}");if(h&&typeof h==="object"&&!Array.isArray(h))for(const g of GAMES){if(Number.isFinite(h[g.id])&&h[g.id]>0)history[g.id]=Math.max(history[g.id]||0,h[g.id]);}}catch{}}
readHistory();
function savePrefs(){NexusSettings.save(window,"arcade-library",{sort:sortMode,compact:desktopCompact,mobileCompact});}
function isPlayable(g){return !!g&&!g.planned&&!g.editorAccess&&typeof g.file==="string"&&g.file.trim().length>0;}
function recordPlay(g){if(!isPlayable(g))return;readHistory();history[g.id]=Date.now();try{localStorage.setItem(historyKey,JSON.stringify(history));}catch{}}
function dateLabel(t){return new Intl.DateTimeFormat(undefined,{year:"numeric",month:"short",day:"numeric"}).format(t);}
function lastPlayed(g){return history[g.id]?"Last played: "+dateLabel(history[g.id]):"Last played: not yet tracked";}
function updateTime(g){return Date.parse(g.updatedAt)||0;}
function recent(g){const age=Date.now()-updateTime(g);return updateTime(g)>0&&age>=0&&age<7*86400000;}
function protectedGameButton(g){
 const link=el("a","btn play","Open Test ↗");
 link.textContent="Open "+g.title+" ↗";link.setAttribute("aria-label","Open "+g.title);
 if(developerMode&&g.planned&&/^games\/[a-z0-9-]+\/index\.html$/.test(g.protectedGamePath))link.href=g.protectedGamePath;
 link.target="_blank";link.rel="noopener noreferrer";return link;
}
function gameMeta(g,showDate=false){const row=el("div","meta-line");if(!isPlayable(g)){row.append(el("span","small",(g.editorAccess||g.protectedGamePath)?"In development":"Not yet playable"));return row;}if(recent(g))row.append(el("span","updated-badge","Recently updated"));if(showDate&&updateTime(g))row.append(el("span","small","Updated: "+dateLabel(updateTime(g))));row.append(el("span","last-played",lastPlayed(g)));return row;}
function compareGames(a,b){const title=a.title.localeCompare(b.title);switch(sortMode){case "az":return title;case "za":return -title;case "updated":return updateTime(b)-updateTime(a)||title;case "oldest":return (updateTime(a)||Infinity)-(updateTime(b)||Infinity)||title;case "played":return (history[b.id]||0)-(history[a.id]||0)||title;default:return 0;}}
function refreshPlayed(g){const node=document.querySelector('[data-played-id="'+g.id+'"]');if(node)node.textContent=lastPlayed(g);if(infoGame===g)$("info-meta").replaceChildren(gameMeta(g,true));}
function launchTracked(g){recordPlay(g);refreshPlayed(g);if($("game-info").open)infoPlayed=true;else if(sortMode==="played")requestAnimationFrame(render);}
// Use a fresh HTTP(S) URL on every launch, independent of catalogue update dates.
let lastGameRequest=0;
function gameLaunchUrl(g){
 if(!isPlayable(g))return null;
 if(location.protocol!=="http:"&&location.protocol!=="https:")return g.file;
 lastGameRequest=Math.max(Date.now(),lastGameRequest+1);
 const [path,...fragment]=g.file.split("#");
 return path+(path.includes("?")?"&":"?")+"arcadeFresh="+lastGameRequest+(fragment.length?"#"+fragment.join("#"):"");
}
function bindFreshLaunch(a,getGame,onLaunch){
 const refresh=()=>{const g=getGame();if(isPlayable(g)){a.href=gameLaunchUrl(g);return g;}a.removeAttribute("href");return null;};
 const launch=()=>{const g=refresh();if(g)onLaunch(g);};
 a.addEventListener("click",launch);
 a.addEventListener("auxclick",e=>{if(e.button===1)launch();});
 a.addEventListener("contextmenu",refresh);
 refresh();
}
function bindPlay(a,g){bindFreshLaunch(a,()=>g,launchTracked);}
// Both legacy flat bullet arrays and grouped {title,items} entries are supported.
function makeInfoBullet(item){
 const li=el("li");const split=item.indexOf(" — ");
 if(split>0){li.append(el("strong","",item.slice(0,split)),el("span","",item.slice(split+3)));}else li.textContent=item;
 return li;
}
function renderInfoContents(g){
 const stats=(Array.isArray(g.infoStats)?g.infoStats:[]).filter(x=>x&&typeof x.value==="string"&&typeof x.label==="string");
 $("info-stats").hidden=!stats.length;
 $("info-stats").replaceChildren(...stats.map(x=>{const tile=el("div","info-stat");tile.append(el("strong","",x.value),el("span","",x.label));return tile;}));
 const contents=Array.isArray(g.contents)?g.contents:[],groups=[];
 for(const item of contents){
  if(typeof item==="string"){const last=groups[groups.length-1];if(last&&!last.title)last.items.push(item);else groups.push({title:"",items:[item]});}
  else if(item&&Array.isArray(item.items)){const items=item.items.filter(x=>typeof x==="string"&&x.trim());if(items.length)groups.push({title:typeof item.title==="string"?item.title:"",items});}
 }
 $("info-contents").hidden=!groups.length;
 $("info-list").replaceChildren(...groups.map(group=>{
  const section=el("div","info-group");if(group.title)section.append(el("h4","",group.title));
  const list=el("ul");list.append(...group.items.map(makeInfoBullet));section.append(list);return section;
 }));
}
function openInfo(g){infoGame=g;infoPlayed=false;const art=$("info-art");art.className="cover "+(ART[g.theme]?g.theme:"generic");art.innerHTML=ART[g.theme]||"";if(g.cover){const img=el("img");img.alt="";img.decoding="async";img.addEventListener("error",()=>img.remove(),{once:true});img.src=g.cover;art.append(img);}
$("info-category").textContent=g.category+" · "+platformLabel(g)+((g.editorAccess||g.protectedGamePath)?" · In development":isPlayable(g)?"":" · Planned");$("info-title").textContent=g.title;$("info-summary").textContent=g.summary||g.description;$("info-meta").replaceChildren(gameMeta(g,true));
const infoTags=$("info-dev-tags");infoTags.replaceChildren();for(const stage of developmentStagesFor(g))infoTags.append(makeStageTag(stage));infoTags.hidden=!infoTags.childElementCount;
renderInfoContents(g);
const playable=isPlayable(g);$("info-play").hidden=!playable;if(playable)$("info-play").href=gameLaunchUrl(g);else $("info-play").removeAttribute("href");$("game-info").showModal();}
function visibleCatalogue(){return developerMode?GAMES:GAMES.filter(g=>!g.planned);}
function drawPlatformFilters(games){
 const filters=$("platform-filters"),focused=document.activeElement?.dataset?.platformFilter;
 filters.replaceChildren(...ARCADE_PLATFORMS.map(p=>{
  const count=games.filter(g=>matchesPlatform(g,p.id)).length,b=el("button","chip",p.label+" · "+count);
  b.type="button";b.dataset.platformFilter=p.id;b.setAttribute("aria-pressed",String(platformFilter===p.id));
  b.setAttribute("aria-label",p.label+", "+count+" entries");b.addEventListener("click",()=>{platformFilter=p.id;render();});return b;
 }));
 if(focused)[...filters.children].find(b=>b.dataset.platformFilter===focused)?.focus({preventScroll:true});
}
function visibleCategories(games){return ["All",...new Set(games.map(g=>g.category)),"Favourites"];}
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
function save(){try{localStorage.setItem(key,JSON.stringify([...favourites]));}catch{}}
function drawFilters(games){const categories=visibleCategories(games);if(!categories.includes(category))category="All"; $("filters").replaceChildren(...categories.map(c=>{const b=el("button","chip",c==="Favourites"?"★ Favourites":c);b.type="button";b.setAttribute("aria-pressed",String(c===category));b.addEventListener("click",()=>{category=c;render();});return b;}));}
function validIdeaPhase(p){return p&&typeof p.title==="string"&&Array.isArray(p.items)&&p.items.length&&p.items.every(x=>typeof x==="string"&&x.trim());}
function ideaChildren(phase){return Array.isArray(phase?.subphases)?phase.subphases.filter(validIdeaPhase):[];}
function ideaPhaseEntries(phases,parents=[]){return phases.flatMap(phase=>[{phase,parents},...ideaPhaseEntries(ideaChildren(phase),[...parents,phase])]);}
function ideaPaths(g){
 const raw=Array.isArray(g.ideas)?g.ideas:[], paths=[], legacy=raw.filter(validIdeaPhase);
 for(const p of raw){if(!p||typeof p.title!=="string"||!Array.isArray(p.phases))continue;const phases=p.phases.filter(validIdeaPhase);if(phases.length)paths.push({...p,phases});}
 if(legacy.length)paths.unshift({id:"legacy-main",title:"Main Expansion Plan",description:"Existing development roadmap.",phases:legacy});
 return paths;
}
let ideasGame=null,ideasView=0,ideasLastPath=-1,ideasActivePath=null,ideasRefreshProgress=null;
/* Per-tab history only. No changes to game data or saved phase checkmarks. */
const IDEAS_HISTORY_KEY="bens-arcade-recent-ideas-session-v1",IDEAS_HISTORY_LIMIT=12;
let recentIdeas=[];
try{const raw=JSON.parse(sessionStorage.getItem(IDEAS_HISTORY_KEY)||"[]");if(Array.isArray(raw)){const seen=new Set();for(const x of raw){if(!x||typeof x.id!=="string"||seen.has(x.id)||!GAMES.some(g=>g.id===x.id))continue;seen.add(x.id);recentIdeas.push({id:x.id,path:typeof x.path==="string"?x.path:null,scroll:Number.isFinite(x.scroll)?Math.max(0,x.scroll):0});if(recentIdeas.length>=IDEAS_HISTORY_LIMIT)break;}}}catch{}
function saveRecentIdeas(){try{sessionStorage.setItem(IDEAS_HISTORY_KEY,JSON.stringify(recentIdeas));}catch{}}
function rememberIdeasView(){if(!ideasGame||phoneLayout.matches)return;const entry=recentIdeas.find(x=>x.id===ideasGame.id);if(!entry)return;entry.path=ideasActivePath?(ideasActivePath.id||ideasActivePath.title):null;entry.scroll=Math.max(0,$("game-ideas").scrollTop);saveRecentIdeas();}
function renderRecentIdeas(){
 const dock=$("recent-ideas-dock");dock.hidden=!developerMode||!recentIdeas.length||phoneLayout.matches;if(dock.hidden)dock.open=false;
 $("recent-ideas-toggle").textContent="Recent Ideas ("+recentIdeas.length+")";
 for(const target of [$("ideas-history-list"),$("recent-ideas-list")]){
  const items=recentIdeas.map(entry=>{
   const game=GAMES.find(g=>g.id===entry.id);if(!game)return null;
   const current=$("game-ideas").open&&ideasGame?.id===entry.id;
   const path=ideaPaths(game).find(p=>(p.id||p.title)===entry.path);
   const b=el("button","ideas-history-item");b.type="button";if(current)b.setAttribute("aria-current","true");b.append(el("strong","",game.title),el("small","",current?"Currently viewing":path?path.title:"All expansions"));b.title=path?game.title+" — "+path.title:game.title+" — All expansions";
   b.addEventListener("click",()=>{dock.open=false;openIdeas(game,true);});return b;
  }).filter(Boolean);
  target.replaceChildren(...(items.length?items:[el("p","small","Open a game's Ideas to start your history.")]));
 }
 $("ideas-history-clear").disabled=recentIdeas.length<2;
}
function touchRecentIdeas(g){let entry=recentIdeas.find(x=>x.id===g.id)||{id:g.id,path:null,scroll:0};recentIdeas=[entry,...recentIdeas.filter(x=>x.id!==g.id)].slice(0,IDEAS_HISTORY_LIMIT);saveRecentIdeas();return entry;}
$("ideas-history-clear").addEventListener("click",()=>{rememberIdeasView();recentIdeas=ideasGame?recentIdeas.filter(x=>x.id===ideasGame.id):[];saveRecentIdeas();renderRecentIdeas();});
window.addEventListener("pagehide",rememberIdeasView);

const ideasProgressKey="bens-arcade-ideas-progress-v1";
let ideasDone=new Set();
function readIdeasProgress(){try{const raw=JSON.parse(localStorage.getItem(ideasProgressKey)||"[]");if(Array.isArray(raw))ideasDone=new Set(raw.filter(x=>typeof x==="string"));}catch{}}
readIdeasProgress();
function ideaPhaseKey(g,path,phase,parents=[]){return JSON.stringify([g.id,path.id||path.title,...parents.map(p=>p.id||p.title),phase.id||phase.title]);}
function phaseDone(g,path,phase,parents=[]){return ideasDone.has(ideaPhaseKey(g,path,phase,parents));}
function setIdeasDone(g,path,phases,done,parents=[],includeChildren=false){
 const entries=includeChildren?ideaPhaseEntries(phases,parents):phases.map(phase=>({phase,parents}));
 readIdeasProgress();for(const x of entries){const k=ideaPhaseKey(g,path,x.phase,x.parents);if(done)ideasDone.add(k);else ideasDone.delete(k);}
 try{localStorage.setItem(ideasProgressKey,JSON.stringify([...ideasDone]));}catch{$("ideas-status").textContent="Progress could not be saved; changes are available for this session only.";}
 if(ideasRefreshProgress)ideasRefreshProgress();
}
function ideaProgress(g,path){return ideaPhaseEntries(path.phases).filter(x=>phaseDone(g,path,x.phase,x.parents)).length;}
function ideaPreamble(path,g){
 const standard=typeof path?.preamble==="string"&&path.preamble.trim()?path.preamble:IDEAS_PREAMBLE;
 const prefix=typeof g?.ideasInstructionPrefix==="string"?g.ideasInstructionPrefix.trim():"";
 return prefix?prefix+"\n\n"+standard:standard;
}
function ideaPrompt(g,phase,path,parents=[]){return ideaPreamble(path,g)+"\n\nGame: "+g.title+(path?"\nExpansion: "+path.title:"")+(parents.length?"\nParent phase: "+parents.map(p=>p.title).join(" / "):"")+"\n\n"+phase.title+"\n\n"+phase.items.map(item=>"- "+item).join("\n");}
function clearIdeaCopy(){ideasView++;$("ideas-status").textContent="";$("ideas-fallback").hidden=true;$("ideas-fallback").value="";}
async function copyIdea(g,phase,button,path,parents=[]){
 const prompt=ideaPrompt(g,phase,path,parents),fallback=$("ideas-fallback"),status=$("ideas-status"),view=ideasView;
 fallback.hidden=true;status.textContent="";
 try{if(!navigator.clipboard||!navigator.clipboard.writeText)throw new Error("Clipboard unavailable");await navigator.clipboard.writeText(prompt);if(view!==ideasView)return;button.textContent="Copied ✓";status.textContent=phase.title+" copied, including the standard instruction.";}
 catch{if(view!==ideasView)return;fallback.value=prompt;fallback.hidden=false;fallback.focus();fallback.select();status.textContent="Clipboard unavailable. Select and copy the complete prompt below.";}
}
function renderIdeaPaths(g,restoreFocus=false){
 clearIdeaCopy();ideasActivePath=null;ideasRefreshProgress=null;$("ideas-navigation").hidden=true;$("ideas-intro").hidden=true;$("ideas-progress").hidden=true;$("ideas-index").hidden=true;
 $("ideas-description").textContent="Choose a major expansion path to see its proposed development phases and implementation progress.";
 const paths=ideaPaths(g);
 const buttons=paths.map((path,i)=>{
  const count=ideaProgress(g,path),total=ideaPhaseEntries(path.phases).length,complete=count===total;
  const btn=el("button","ideas-path"+(complete?" ideas-complete":""));btn.type="button";btn.setAttribute("aria-label",path.title+", "+count+" of "+total+" implemented");
  btn.append(el("strong","",path.title),el("span","ideas-path-count",complete?"✓ Implemented":count+"/"+total+" implemented →"));
  if(path.description)btn.append(el("span","small",path.description));
  btn.addEventListener("click",()=>{ideasLastPath=i;renderIdeaPhases(g,path);});return btn;
 });
 $("ideas-list").replaceChildren(...(buttons.length?buttons:[el("p","small","No expansion plans have been authored for this game yet.")]));
 $("game-ideas").scrollTop=0;if(restoreFocus&&buttons[ideasLastPath])buttons[ideasLastPath].focus();
}
function makeIdeaCheck(g,path,phase,where,parents=[]){
 const check=el("input","ideas-check");check.type="checkbox";check.checked=phaseDone(g,path,phase,parents);check.setAttribute("aria-label","Mark "+phase.title+" implemented ("+where+")");
 check.addEventListener("change",()=>setIdeasDone(g,path,[phase],check.checked,parents));return check;
}
// Shared recursive phase cards, with native keyboard-accessible disclosure.
function renderIdeaPhaseCard(g,path,phase,i,controls,parents=[],id="ideas-phase-"+i){
 const section=el("section","info-group ideas-phase"+(parents.length?" ideas-subphase":"")),head=el("div","ideas-phase-head"),title=el(parents.length?"h5":"h4","",phase.title),copy=el("button","btn","Copy phase prompt");
 section.id=id;title.tabIndex=-1;copy.type="button";copy.setAttribute("aria-label","Copy prompt for "+phase.title);copy.addEventListener("click",()=>copyIdea(g,phase,copy,path,parents));
 const tools=el("div","ideas-phase-tools"),label=el("label","ideas-check-label"),check=makeIdeaCheck(g,path,phase,"phase",parents),doneLabel=el("span","ideas-done-label"),top=el("button","btn ideas-top","↑ Index");
 top.type="button";top.addEventListener("click",()=>{$("ideas-index").scrollIntoView({block:"start",behavior:"instant"});$("ideas-index-list").children[i]?.querySelector("button")?.focus({preventScroll:true});});
 label.append(check,el("span","","Implemented"));tools.append(label,doneLabel,copy,top);head.append(title,tools);
 const ul=el("ul");ul.append(...phase.items.map(item=>el("li","",item)));section.append(head,ul);
 const control={phase,parents,section,check,doneLabel,row:null,indexCheck:null,subCount:null};controls.push(control);
 const children=ideaChildren(phase);
 if(children.length){
  const details=el("details","ideas-subphases"),summary=el("summary","ideas-subphase-toggle"),count=el("span","ideas-subphase-count"),body=el("div","ideas-subphase-list");
  summary.append(el("span","","Subphases"),count);details.append(summary,body);section.append(details);control.subCount=count;
  children.forEach((child,j)=>body.append(renderIdeaPhaseCard(g,path,child,i,controls,[...parents,phase],id+"-"+j).section));
 }else if(!parents.length){const empty=el("span","ideas-no-subphases","No subphases");section.append(empty);}
 return {section,title,control};
}
function renderIdeaPhases(g,path){
 clearIdeaCopy();ideasActivePath=path;$("ideas-navigation").hidden=false;$("ideas-intro").hidden=false;$("ideas-progress").hidden=false;$("ideas-index").hidden=false;$("ideas-path-title").textContent=path.title;
 $("ideas-description").textContent=(path.description?path.description+" ":"")+"Copy one phase at a time into your coding AI.";
 $("ideas-preamble").textContent=ideaPreamble(path,g);
 const sections=[],rows=[],controls=[];
 path.phases.forEach((phase,i)=>{
  const {section,title,control}=renderIdeaPhaseCard(g,path,phase,i,controls);sections.push(section);
  const row=el("div","ideas-index-row"),indexCheck=makeIdeaCheck(g,path,phase,"index"),link=el("button","ideas-index-link",phase.title);
  link.type="button";link.setAttribute("aria-controls",section.id);link.addEventListener("click",()=>{title.focus({preventScroll:true});section.scrollIntoView({block:"start",behavior:"instant"});});row.append(indexCheck,link);rows.push(row);
  Object.assign(control,{row,indexCheck});
 });
 $("ideas-list").replaceChildren(...sections);$("ideas-index-list").replaceChildren(...rows);
 ideasRefreshProgress=()=>{
  const count=ideaProgress(g,path),total=ideaPhaseEntries(path.phases).length,pct=Math.round(count/total*100),all=$("ideas-complete-all");
  all.checked=count===total;all.indeterminate=count>0&&count<total;$("ideas-progress-label").textContent=count+" of "+total+" phases implemented"+(count===total?" — Plan complete ✓":"");
  $("ideas-progress-fill").style.width=pct+"%";$("ideas-progress-track").setAttribute("aria-valuenow",String(pct));
  for(const x of controls){
    const done=phaseDone(g,path,x.phase,x.parents);x.check.checked=done;if(x.indexCheck)x.indexCheck.checked=done;x.section.classList.toggle("ideas-complete",done);x.row?.classList.toggle("ideas-complete",done);x.doneLabel.textContent=done?"✓ Done":"";
    if(x.subCount){const nested=ideaPhaseEntries(ideaChildren(x.phase),[...x.parents,x.phase]);const n=nested.filter(y=>phaseDone(g,path,y.phase,y.parents)).length;x.subCount.textContent=n+"/"+nested.length+" implemented";}
   }
 };
 ideasRefreshProgress();$("game-ideas").scrollTop=0;$("ideas-path-title").focus();
}
function openIdeas(g,resume=false){
 if(!developerMode)return;
 const dialog=$("game-ideas");if(dialog.open&&ideasGame?.id===g.id)return;
 if(dialog.open)rememberIdeasView();
 readIdeasProgress();ideasGame=g;ideasLastPath=-1;$("ideas-title").textContent=g.title+" — Expansion ideas";
 const entry=phoneLayout.matches?null:touchRecentIdeas(g);
 const paths=ideaPaths(g),idx=resume&&entry?.path?paths.findIndex(p=>(p.id||p.title)===entry.path):-1;
 renderIdeaPaths(g);
 if(!dialog.open)dialog.showModal();
 if(idx>=0){ideasLastPath=idx;renderIdeaPhases(g,paths[idx]);}
 else $("ideas-close").focus({preventScroll:true});
 const restore=resume&&entry?entry.scroll:0;
 if(entry&&!resume){entry.path=null;entry.scroll=0;saveRecentIdeas();}
 dialog.scrollTop=restore;const view=ideasView;
 requestAnimationFrame(()=>{if(dialog.open&&ideasGame?.id===g.id&&ideasView===view)dialog.scrollTop=restore;});
 renderRecentIdeas();
}
$("ideas-complete-all").addEventListener("change",()=>{if(ideasGame&&ideasActivePath)setIdeasDone(ideasGame,ideasActivePath,ideasActivePath.phases,$("ideas-complete-all").checked,[],true);});
$("ideas-back").addEventListener("click",()=>{if(ideasGame)renderIdeaPaths(ideasGame,true);});
$("ideas-close").addEventListener("click",()=>{rememberIdeasView();$("game-ideas").close();});
$("game-ideas").addEventListener("cancel",rememberIdeasView);
$("game-ideas").addEventListener("close",()=>{clearIdeaCopy();ideasGame=null;ideasLastPath=-1;ideasActivePath=null;ideasRefreshProgress=null;renderRecentIdeas();});
window.addEventListener("storage",e=>{if(e.key!==ideasProgressKey&&e.key!==null)return;readIdeasProgress();if(ideasRefreshProgress)ideasRefreshProgress();else if(ideasGame&&$("game-ideas").open)renderIdeaPaths(ideasGame);});
function makeDevelopment(g){
 const panel=el("div","dev-details");panel.append(el("span","tag","Developer tools"));const ideas=el("button","btn","Ideas");ideas.type="button";ideas.setAttribute("aria-label","Expansion ideas for "+g.title);ideas.addEventListener("click",()=>openIdeas(g));panel.append(ideas);
 if(g.platform==="gpt"){
  panel.append(el("span","tag","GPT development"));
  for(const [label,path,kind] of [["Source code on GitHub",g.sourcePath,"tree"],["Development roadmap",g.roadmapPath,"blob"],["Architecture / contributor guide",g.guidePath,"blob"]]){
   if(!path)continue;const link=el("a","btn",label+" ↗");link.href=kind==="tree"?NexusURLs.repositoryTree(path):NexusURLs.repositoryFile(path);link.target="_blank";link.rel="noopener noreferrer";panel.append(link);
  }
  return panel;
 }
 if(g.platform!=="perchance"){panel.append(el("span","small","Development platform not assigned"));return panel;}
 panel.append(el("span","tag","Perchance development"));
 const entries=DEVELOPMENT[g.id]||[];
 if(!entries.length&&!isPlayable(g))panel.append(el("span","small","No editor link yet — planned game"));
 entries.forEach(([path,password],i)=>{
  const entry=el("div","dev-entry");
  const link=el("a","btn",entries.length>1?"Edit in Perchance — Version "+(i+1)+" ↗":"Edit in Perchance ↗");
  link.href="https://perchance.org/"+path;link.target="_blank";link.rel="noopener noreferrer";entry.append(link);
  if(password){
   const row=el("div","dev-password"), value=el("code","",password),copy=el("button","btn","Copy password");
   copy.type="button";copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(password);copy.textContent="Copied";}catch{copy.textContent="Select and copy code";}});
   row.append(value,copy);entry.append(row);
  }else entry.append(el("span","small","No password recorded"));
  if(g.id==="nexus-command")entry.append(el("span","small","Official V2 · Existing development code not independently verified"));
  panel.append(entry);
 });
 if(["dark-signal","neon-bastion"].includes(g.id))panel.append(el("span","small","Project match unverified"));
 return panel;
}
// Only designated development entries use the extra gate. No unlocked state is persisted.
let editorAttempt=0,editorGame=null;
const editorDialog=$("editor-access"),editorForm=$("editor-access-form"),editorCode=$("editor-access-code"),editorStatus=$("editor-access-status"),editorSubmit=$("editor-access-submit");
function openEditorAccess(g){
 if(!developerMode||!g.editorAccess)return;
 editorAttempt++;editorGame=g;editorCode.value="";editorStatus.textContent="";editorSubmit.disabled=false;
 $("editor-access-title").textContent=g.title+" — Developer access";
 editorDialog.showModal();editorCode.focus();
}
function editorButton(g){
 const button=el("button","btn play","Open Editor ↗");button.type="button";
 button.setAttribute("aria-label","Open Editor for "+g.title);button.addEventListener("click",()=>openEditorAccess(g));return button;
}
editorForm.addEventListener("submit",async event=>{
 event.preventDefault();if(!developerMode||!editorGame||editorSubmit.disabled)return;
 const attempt=++editorAttempt,g=editorGame,code=editorCode.value;editorCode.value="";editorSubmit.disabled=true;editorStatus.textContent="Checking access…";
 try{
  if(!globalThis.NexusEditorAccess||!globalThis.crypto?.subtle)throw Error("Unavailable");
  const url=await NexusEditorAccess.unlock(g.editorAccess,code);
  if(attempt!==editorAttempt||!editorDialog.open||!developerMode)return;
  editorDialog.close();location.assign(url);
 }catch{
  if(attempt!==editorAttempt||!editorDialog.open)return;
  editorStatus.textContent=globalThis.crypto?.subtle?"Access code not accepted. Try again.":"Editor access requires a secure browser connection.";
  editorSubmit.disabled=false;editorCode.focus();
 }
});
$("editor-access-close").addEventListener("click",()=>editorDialog.close());
editorDialog.addEventListener("close",()=>{editorAttempt++;editorGame=null;editorCode.value="";editorStatus.textContent="";editorSubmit.disabled=false;});
function makeCard(g){
 const card=el("article","card"), cover=el("div","cover "+(ART[g.theme]?g.theme:"generic"));
 card.dataset.platform=g.platform;card.dataset.gameId=g.id;
 if(qolCards.art){if(ART[g.theme])cover.innerHTML=ART[g.theme];else cover.append(el("span","game-icon","✦"));
 if(g.cover){const img=el("img");img.alt="";img.loading="lazy";img.decoding="async";img.addEventListener("error",()=>img.remove(),{once:true});img.src=g.cover;cover.append(img);}}
 const fav=el("button","fav",favourites.has(g.id)?"★":"☆");fav.type="button";fav.setAttribute("aria-label","Favourite "+g.title);fav.setAttribute("aria-pressed",String(favourites.has(g.id)));fav.title="Toggle favourite";
 fav.addEventListener("click",()=>{if(favourites.has(g.id))favourites.delete(g.id);else favourites.add(g.id);save();if(category==="Favourites")render();else{fav.textContent=favourites.has(g.id)?"★":"☆";fav.setAttribute("aria-pressed",String(favourites.has(g.id)));}});
 cover.append(fav);const body=el("div","body"),actions=el("div","actions");
 const play=el("a","btn play",compact&&phoneLayout.matches?"▶ Play":"▶ Play game");play.setAttribute("aria-label","Play "+g.title);play.target="_blank";play.rel="noopener";bindPlay(play,g);
 const direct=el("button","btn","Embed");direct.type="button";direct.title="Play inside the launcher (optional)";direct.setAttribute("aria-label","Embed "+g.title);direct.addEventListener("click",()=>openGame(g,direct));
 const info=el("button","btn","Info");info.type="button";info.setAttribute("aria-label","Information about "+g.title);info.addEventListener("click",()=>openInfo(g));
 const meta=gameMeta(g),playedLabel=meta.querySelector(".last-played");if(playedLabel)playedLabel.dataset.playedId=g.id;
 if(g.editorAccess){if(developerMode)actions.append(editorButton(g),info);}else if(g.protectedGamePath){if(developerMode)actions.append(protectedGameButton(g),info);}else if(isPlayable(g))actions.append(play,info,direct);else actions.append(el("span","btn play planned-label","Coming soon"),info);body.append(el("span","tag",g.category+" · "+platformLabel(g)+((g.editorAccess||g.protectedGamePath)?" · In development":isPlayable(g)?"":" · Planned")),el("h3","",g.title));const stages=makeStageRow(g);if(!stages.hidden)body.append(stages);body.append(meta,el("p","",g.description),actions);if(developerMode&&!g.editorAccess&&!g.protectedGamePath){const dev=makeDevelopment(g);if((compact&&phoneLayout.matches)||qolMode()==="list"){const fold=el("details","dev-fold");fold.append(el("summary","","Developer tools"),dev);body.append(fold);}else body.append(dev);}qolDecorateCard(g,body,actions,fav);card.append(cover,body);return card;
}
function render(){$("sort").value=sortMode;$("library").classList.toggle("mobile-compact",compact&&phoneLayout.matches);$("grid").classList.toggle("compact",compact);$("view-toggle").setAttribute("aria-pressed",String(compact));$("view-toggle").textContent=compact?(phoneLayout.matches?"View: Compact · 2 columns":"View: Compact"):"View: Large";$("developer-toggle").setAttribute("aria-pressed",String(developerMode));$("developer-toggle").textContent="Developer mode: "+(developerMode?"On":"Off");$("developer-note").hidden=!developerMode;const available=visibleCatalogue();drawPlatformFilters(available);const catalogue=available.filter(g=>matchesPlatform(g));drawFilters(catalogue);drawDevelopmentFilters(catalogue);const q=$("search").value.trim().toLowerCase();const shown=catalogue.filter(g=>(category==="All"||category===g.category||(category==="Favourites"&&favourites.has(g.id)))&&matchesDevelopmentStage(g)&&[g.title,g.category,g.description,platformLabel(g),...developmentStagesFor(g).map(stage=>stage.label)].join(" ").toLowerCase().includes(q)).sort(compareGames);qolApplyLayout();$("grid").replaceChildren(...shown.map(makeCard));$("empty").hidden=shown.length>0;const playableCount=catalogue.filter(isPlayable).length,plannedCount=catalogue.filter(g=>g.planned).length;$("count").textContent=shown.length+" of "+catalogue.length+" entries";$("stats").textContent=playableCount+" games"+(plannedCount?" · "+plannedCount+" planned":"")+" · "+new Set(catalogue.map(g=>g.category)).size+" categories · No installation needed";renderRecentIdeas();}
function openGame(g,trigger){if(!isPlayable(g))return;recordPlay(g);refreshPlayed(g);active=g;lastFocus=trigger;$("playing").textContent=g.title;const url=gameLaunchUrl(g);$("direct").href=url;$("frame").title=g.title;$("library").hidden=true;$("player").hidden=false;$("frame").src=url;$("back").focus();}
function closeGame(){if(!active)return;if(document.fullscreenElement=== $("player")&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});$("frame").removeAttribute("src");$("player").hidden=true;$("library").hidden=false;active=null;if(sortMode==="played"){const focusId=lastFocus?.getAttribute("aria-label");render();const replacement=[...$("grid").querySelectorAll("button")].find(b=>b.getAttribute("aria-label")===focusId);if(replacement)replacement.focus();}else if(lastFocus&&lastFocus.isConnected)lastFocus.focus();}
$("sort").addEventListener("change",()=>{sortMode=$("sort").value;savePrefs();render();});
$("view-toggle").addEventListener("click",()=>{qolSetMode(QOL_MODES[(QOL_MODES.indexOf(qolMode())+1)%QOL_MODES.length]);render();});
function syncLayout(){compact=qolMode()!=="large";render();}
if(phoneLayout.addEventListener)phoneLayout.addEventListener("change",syncLayout);else phoneLayout.addListener(syncLayout);
$("info-close").addEventListener("click",()=>$("game-info").close());
$("game-info").addEventListener("close",()=>{infoGame=null;if(infoPlayed&&sortMode==="played")render();infoPlayed=false;});
bindFreshLaunch($("info-play"),()=>infoGame,launchTracked);
bindFreshLaunch($("direct"),()=>active,g=>{recordPlay(g);refreshPlayed(g);});
window.addEventListener("storage",e=>{if(e.key===historyKey){readHistory();if(!$("game-info").open&&!$("game-ideas").open&&!active)render();else if(infoGame)refreshPlayed(infoGame);}});
$("developer-toggle").addEventListener("click",()=>{developerMode=!developerMode;if(!developerMode&&editorDialog.open)editorDialog.close();render();});
$("search").addEventListener("input",render);$("reset").addEventListener("click",()=>{platformFilter="all";category="All";developmentFilter="all";$("search").value="";render();$("search").focus();});$("back").addEventListener("click",closeGame);

/* Card customization — device-local appearance only. */
const QOL_CARD_KEY="bens-arcade-card-customization-v1";
const QOL_MODES=["large","compact","list"];
let qolCards={desktop:null,mobile:null,description:"auto",art:true,metadata:true,secondary:"inline"};
function qolRead(k,f){return k===QOL_CARD_KEY?NexusSettings.read(window,"arcade-cards"):f;}
function qolLoad(){const v=qolRead(QOL_CARD_KEY,{});for(const k of ["desktop","mobile"])qolCards[k]=QOL_MODES.includes(v[k])?v[k]:null;for(const k of ["art","metadata"])qolCards[k]=typeof v[k]==="boolean"?v[k]:true;qolCards.description=["auto","show","hide"].includes(v.description)?v.description:"auto";qolCards.secondary=v.secondary==="menu"?"menu":"inline";}
function qolMessage(s){$("qol-message").textContent=s;}
function qolWrite(k,v){if(k===QOL_CARD_KEY&&NexusSettings.save(window,"arcade-cards",v).ok)return true;qolMessage("Browser storage unavailable. Changes may not persist.");return false;}
function qolBtn(t,fn,cls=""){const b=el("button","btn"+(cls?" "+cls:""),t);b.type="button";b.addEventListener("click",fn);return b;}
function qolField(t,n){const l=el("label","qol-field");l.append(el("span","",t),n);return l;}
function qolSelect(options,v){const s=el("select","qol-input");for(const x of options){const [value,t]=Array.isArray(x)?x:[x,x];const o=el("option","",t);o.value=String(value);s.append(o);}s.value=String(v);return s;}
function qolCheck(t,v,fn){const l=el("label","qol-check"),n=el("input");n.type="checkbox";n.checked=v;n.addEventListener("change",()=>fn(n.checked));l.append(n,el("span","",t));return l;}
function qolPanel(t){const n=el("section","qol-panel");if(t)n.append(el("h3","",t));return n;}
function qolOpen(t,eyebrow){qolMessage("");$("qol-title").textContent=t;$("qol-eyebrow").textContent=eyebrow;const d=$("qol-dialog");if(!d.open)d.showModal();d.scrollTop=0;}
function qolMode(){return qolCards[phoneLayout.matches?"mobile":"desktop"]||((phoneLayout.matches?mobileCompact:desktopCompact)?"compact":"large");}
function qolSetMode(v){qolCards[phoneLayout.matches?"mobile":"desktop"]=v;compact=v!=="large";if(phoneLayout.matches)mobileCompact=compact;else desktopCompact=compact;savePrefs();qolWrite(QOL_CARD_KEY,qolCards);}
function qolApplyLayout(){const mode=qolMode(),grid=$("grid");grid.classList.toggle("list-view",mode==="list"&&!phoneLayout.matches);grid.classList.toggle("ultra-compact",mode==="list"&&phoneLayout.matches);grid.classList.toggle("qol-hide-desc",qolCards.description==="hide");grid.classList.toggle("qol-show-desc",qolCards.description==="show");grid.classList.toggle("qol-hide-art",!qolCards.art);grid.classList.toggle("qol-hide-meta",!qolCards.metadata);grid.classList.toggle("qol-secondary-menu",qolCards.secondary==="menu");$("view-toggle").textContent="View: "+(mode==="list"?(phoneLayout.matches?"Ultra Compact":"List"):mode==="compact"?(phoneLayout.matches?"Compact · 2 columns":"Compact"):"Large");}
function qolDecorateCard(g,body,actions,fav){if(!qolCards.art){fav.className="btn qol-inline-fav";body.prepend(fav);}if(qolCards.secondary==="menu"){const m=el("details","qol-more");m.append(el("summary","","More actions"));for(const c of [...actions.children])if(!c.classList.contains("play"))m.append(c);actions.append(m);}}
qolLoad();
function qolSettings(){qolOpen("Card settings","Library · Appearance");const p=qolPanel("Layout and visible details"),fields=el("div","qol-fields"),mode=qolSelect([["large","Large cards"],["compact","Compact cards"],["list",phoneLayout.matches?"Ultra Compact (2 columns)":"Ultra-compact list"]],qolMode()),desc=qolSelect([["auto","Automatic"],["show","Always show"],["hide","Always hide"]],qolCards.description),secondary=qolSelect([["inline","Show buttons"],["menu","Move Info and Embed into More actions"]],qolCards.secondary);
 const persist=()=>{if(qolWrite(QOL_CARD_KEY,qolCards))qolMessage("Preferences saved.");render();};mode.addEventListener("change",()=>{qolSetMode(mode.value);render();});desc.addEventListener("change",()=>{qolCards.description=desc.value;persist();});secondary.addEventListener("change",()=>{qolCards.secondary=secondary.value;persist();});fields.append(qolField("Layout ("+(phoneLayout.matches?"phone":"desktop")+")",mode),qolField("Descriptions",desc),qolField("Secondary buttons",secondary));p.append(fields,qolCheck("Show cover artwork",qolCards.art,v=>{qolCards.art=v;persist();}),qolCheck("Show update and last-played metadata",qolCards.metadata,v=>{qolCards.metadata=v;persist();}),el("p","small","Layout is saved independently for phone and desktop. Other card preferences are shared within this browser."),qolBtn("Restore appearance defaults",()=>{qolCards={desktop:"large",mobile:"compact",description:"auto",art:true,metadata:true,secondary:"inline"};desktopCompact=false;mobileCompact=true;compact=phoneLayout.matches;savePrefs();persist();qolSettings();}));$("qol-content").replaceChildren(p);}

$("card-settings").addEventListener("click",qolSettings);
$("qol-close").addEventListener("click",()=>$("qol-dialog").close());
$("qol-dialog").addEventListener("close",()=>render());
window.addEventListener("storage",e=>{if(e.key===QOL_CARD_KEY){qolLoad();if(!$("qol-dialog").open&&!$("game-ideas").open&&!$("game-info").open&&!active){compact=qolMode()!=="large";render();}}});
compact=qolMode()!=="large";
const full=$("fullscreen");full.hidden=!$("player").requestFullscreen;
full.addEventListener("click",async()=>{try{if(document.fullscreenElement){await document.exitFullscreen();}else{await $("player").requestFullscreen();}}catch{$("hint").textContent="Fullscreen is not available here. Try opening the game separately.";}});document.addEventListener("fullscreenchange",()=>{full.textContent=document.fullscreenElement?"Exit fullscreen":"Fullscreen";});render();

// Reserve the actual dock height so the last card and footer remain reachable.
const launcherDock = document.getElementById("launcher-dock");
function reserveLauncherDock(){document.getElementById("library").style.setProperty("--dock-height",Math.ceil(launcherDock.getBoundingClientRect().height)+"px");}
if(typeof ResizeObserver==="function"){const dockObserver=new ResizeObserver(reserveLauncherDock);dockObserver.observe(launcherDock);}
window.addEventListener("resize",reserveLauncherDock);reserveLauncherDock();
