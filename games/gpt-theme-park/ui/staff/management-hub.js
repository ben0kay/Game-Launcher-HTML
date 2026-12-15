'use strict';
// UI-only staff category ownership. Role IDs and presentation metadata come
// from the same catalogue as recruitment; existing insight panels stay mounted.
const ParkStaffManagementHub=(()=>{
 function categories(roles){
  return [{id:'all',name:'All',label:'All staff',icon:'',color:'#d7ebff',panel:'staff'},...Object.values(roles).filter(r=>r.recruitable).map(r=>({
   id:r.id,name:r.name,label:r.management?.label??r.name,icon:r.icon,color:r.patrolColor??'#d7ebff',panel:r.management?.panel??'staff'
  }))];
 }
 function selection(cats,view,role='all'){
  if(view==='staff')return cats.find(c=>c.id!=='all'&&c.name===role)?.id??'all';
  return cats.find(c=>c.panel!=='staff'&&c.panel===view)?.id??null;
 }
 function matches(role,worker){return role!==null&&!!worker?.roleId&&(role==='all'||worker.roleId===role);}
 function create({doc,root,toggle,roles,onChoose}){
  const cats=categories(roles),buttons=new Map();let current=null,suppressed=false;
  for(const category of cats){
   const existing=category.panel==='staff'?null:doc.getElementById(category.panel+'-toggle');
   const button=existing??doc.createElement('button');
   button.type='button';button.className='square staff-hub-role';button.dataset.staffCategory=category.id;
   button.style.setProperty('--staff-role-color',category.color);
   button.title=category.label;button.setAttribute('aria-label',category.label);button.setAttribute('aria-controls',category.panel+'-window');
   if(!existing){
    if(category.id==='all'){
     const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg'),use=doc.createElementNS(ns,'use');
     svg.setAttribute('class','icon');svg.setAttribute('aria-hidden','true');use.setAttribute('href','#i-staff');svg.append(use);button.append(svg);
    }else{const icon=doc.createElement('span');icon.className='staff-hub-glyph';icon.setAttribute('aria-hidden','true');icon.textContent=category.icon??category.label[0];button.append(icon);}
   }
   button.onclick=()=>{if(!suppressed)onChoose(category);};
   root.append(button);buttons.set(category.id,button);
  }
  function paint(){
   root.hidden=current===null||suppressed;
   toggle.setAttribute('aria-expanded',String(current!==null));
   toggle.setAttribute('aria-label',current===null?'Open Staff Management':'Close Staff Management');
   for(const [id,b] of buttons)b.setAttribute('aria-pressed',String(id===current));
  }
  function sync(view,role='all'){current=selection(cats,view,role);paint();}
  function setSuppressed(value){suppressed=!!value;paint();}
  paint();
  return {categories:cats,sync,setSuppressed,isStaffPanel:view=>view==='staff'||cats.some(c=>c.panel===view),
   matches:worker=>matches(suppressed?null:current,worker),get open(){return current!==null},get highlightRole(){return suppressed?null:current}};
 }
 return {create,categories,selection,matches};
})();
if(typeof module!=='undefined')module.exports=ParkStaffManagementHub;
