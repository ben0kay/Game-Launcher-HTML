'use strict';

const ParkInspectorStaff=(()=>{
 function create({$,text,M,doc,paint,actions,focusClose,constructionETA,registerContext}){
  registerContext('lounge',({i,b,crew})=>i.staffRest?crew.loungeInfo(b):null);
  registerContext('welfare',({i,b,crew})=>i.staffWelfare&&!i.staffRest?crew.welfareInfo(b):null);
  const rows=new Map();
  const roster={id:'staff-roster',root:'staff-building-open',matches:({i})=>!!(i.recruitment||i.staffWelfare),
   bind:on=>on('staff-building-open','click',({b,i})=>actions.openStaffRoster(i.staffWelfare?b:null)),
   paint:({i})=>text('staff-building-open',i.staffRest?'View resting staff':i.staffWelfare?'View staff visits':'Manage staff')};
  const recruitment={id:'recruitment',root:'recruitment-open',matches:({b,i})=>!!i.recruitment&&!M.constructing(b),
   bind:on=>on('recruitment-open','click',()=>actions.openRecruitment()),paint(){}};
  const recruitmentConstruction={id:'recruitment-construction',matches:({i,construction})=>!!i.recruitment&&!!construction,
   paint(){},summary:({construction})=>'Building Recruitment Centre · '+constructionETA(construction)};
  const lounge={id:'lounge',root:'lounge-inspector',matches:({lounge})=>!!lounge,
   paint({lounge,crew}){
    const list=$('lounge-occupants'),workers=lounge.occupants;
    text('lounge-capacity',workers.length+' / '+lounge.capacity+' inside');
    $('lounge-empty').hidden=!!workers.length;
    for(const [worker,row] of rows){
     if(!workers.includes(worker)){row.item.remove();rows.delete(worker);}
    }
    for(const worker of workers){
     let row=rows.get(worker);
     if(!row){
      const item=doc.createElement('li'),name=doc.createElement('strong'),info=doc.createElement('span');
      const button=doc.createElement('button');
      name.textContent=worker.name;button.type='button';button.textContent='Send back';
      button.setAttribute('aria-label','Send '+worker.name+' back to work');
      button.onclick=()=>{
       if(crew.eject(worker)){
        paint();actions.paintStaff();actions.invalidate();focusClose();
       }
      };
      item.append(name,info,button);list.append(item);
      row={item,info};rows.set(worker,row);
     }
     const status='Stamina '+Math.round(worker.stamina)+'% · Happiness '+Math.round(worker.mood)+'%';
     if(row.info.textContent!==status)row.info.textContent=status;
    }
   },
   summary:({lounge,construction})=>construction?'Under construction · '+constructionETA(construction):
    lounge.connected?'Staff rest area':'Connect the lounge entrance to a public path',
   deactivate(){
    for(const row of rows.values())row.item.remove();
    rows.clear();
   }};
  const welfare={id:'welfare',matches:({welfare})=>!!welfare,paint(){},
   summary:({welfare,construction})=>{
    const state=construction?'Under construction':!welfare.connected?'Connect the entrance to a public path':
     !welfare.available?'Closed':'Accessible · Free for employees';
    return welfare.occupants.length+' / '+welfare.capacity+' inside · '+welfare.reserved+' reserved · '+state;
   }};
  return [roster,recruitment,recruitmentConstruction,lounge,welfare];
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkInspectorStaff;
