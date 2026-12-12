'use strict';
// One viewport-clamped tooltip for all catalogue cards, including favorites.
const ParkLockedCards=(()=>{
 function requirementTree(rule,label,progress={}){
  if(typeof rule==='string'){
   const [kind,id]=rule.split(':');
   const discovered=progress.completedResearch?.includes(id);
   const type=kind==='milestone'?'Milestone required':kind==='blueprint'?(discovered?'Blueprint purchase required':'Research & blueprint required'):'Research required';
   return {type,label:label(rule)};
  }
  if(!rule)return null;
  const [operator,children]=Array.isArray(rule)?['all',rule]:Object.entries(rule)[0];
  const nodes=children.map(child=>requirementTree(child,label,progress)).filter(Boolean);
  return nodes.length===1?nodes[0]:{type:operator==='any'?'Any one of these':'All of these',children:nodes};
 }
 function create(doc){
  let tip=null,owner=null;
  const node=(tag,cls,value)=>{const el=doc.createElement(tag);el.className=cls;if(value!==undefined)el.textContent=value;return el};
  function hide(){
   if(owner)owner.removeAttribute('aria-describedby');
   owner=null;if(tip)tip.hidden=true;
  }
  function ensure(){
   if(tip)return tip;
   tip=node('div','asset-lock-tooltip');tip.id='asset-lock-tooltip';tip.hidden=true;tip.setAttribute('role','tooltip');doc.body.append(tip);
   doc.addEventListener('scroll',hide,true);
   doc.addEventListener('keydown',e=>{if(e.key==='Escape')hide()},true);
   doc.defaultView?.addEventListener('resize',hide);
   doc.defaultView?.addEventListener('blur',hide);
   return tip;
  }
  function renderTree(tree){
   const block=node('div',tree.children?'asset-lock-group':'asset-lock-reason');
   block.append(node('strong','asset-lock-type',tree.type));
   if(tree.children){for(const child of tree.children)block.append(renderTree(child))}
   else block.append(node('span','asset-lock-detail',tree.label));
   return block;
  }
  function show(row,name,tree){
   if(!tree||!row.isConnected)return;
   hide();const el=ensure();owner=row;
   el.replaceChildren(node('strong','asset-lock-heading',name+' — locked'),renderTree(tree),node('span','asset-lock-footer','Select to view unlock requirements'));
   el.hidden=false;row.setAttribute('aria-describedby',el.id);
   const r=row.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;
   const viewport=doc.documentElement;
   const maxX=viewport.clientWidth,maxY=viewport.clientHeight;
   el.style.left=Math.max(8,Math.min(r.left+(r.width-w)/2,maxX-w-8))+'px';
   el.style.top=Math.max(8,Math.min(r.top-h-8>=8?r.top-h-8:r.bottom+8,maxY-h-8))+'px';
  }
  function decorate(row,art,text,{name,subtitle,labels,rule,view,progress}){
   const wrapper=node('span','asset-lock-art'),lock=node('span','asset-lock-padlock');
   lock.setAttribute('aria-hidden','true');wrapper.append(art,lock);
   row.classList.add('research-locked');row.removeAttribute('title');
   const tree=requirementTree(rule,view.label,progress);
   row.setAttribute('aria-label',name+' · '+subtitle+' · '+labels+' · Locked · '+view.describe(rule));
   text.append(node('small','asset-lock-label','LOCKED'));
   row.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')show(row,name,tree)});
   row.addEventListener('pointerleave',()=>{if(owner===row)hide()});
   row.addEventListener('focus',()=>{if(row.matches(':focus-visible'))show(row,name,tree)});
   row.addEventListener('blur',()=>{if(owner===row)hide()});
   row.addEventListener('click',hide);
   return wrapper;
  }
  function secret(action){
   const row=node('button','item research-locked research-secret');row.type='button';
   row.setAttribute('aria-label','Locked · Discover through research');
   row.title='Discover through research';
   const emblem=node('span','asset-secret-emblem'),lock=node('span','asset-lock-padlock');
   emblem.setAttribute('aria-hidden','true');emblem.append(lock);row.append(emblem);
   row.addEventListener('click',action);return row;
  }
  return {decorate,secret,hide};
 }
 return {create,requirementTree};
})();
if(typeof module!=='undefined')module.exports=ParkLockedCards;
