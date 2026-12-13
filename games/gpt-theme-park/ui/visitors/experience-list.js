'use strict';
const ParkVisitorExperienceList=(()=>{
 const Icons=typeof ParkVisitorIcons!=='undefined'?ParkVisitorIcons:require('./visitor-icons.js');
 function create(host,document){
  let lastGuest=null,lastEntries=null;
  function paint(guest){
   const entries=ParkVisitorMemories.recent(guest);
   if(guest===lastGuest&&entries===lastEntries)return;
   lastGuest=guest;lastEntries=entries;
   const rows=[];
   for(const entry of entries){
    const row=document.createElement('li');row.dataset.emotion=entry.emotion;
    const face=document.createElement('span');face.className='experience-face';face.setAttribute('aria-label',entry.emotion==='positive'?'Positive':'Negative');Icons.paint(face,Icons.experienceInfo(entry),document);
    const content=document.createElement('span');content.className='experience-content';content.textContent=entry.label;
    if(entry.detail){const detail=document.createElement('small');detail.textContent=entry.detail;content.append(detail)}
    row.append(face,content);
    if(entry.delta!==null){const points=document.createElement('span');points.className='experience-delta';const delta=Math.round(entry.delta*10)/10;points.textContent=(delta>0?'+':'')+delta;points.title='Actual immediate happiness change (points)';row.append(points)}
    rows.push(row);
   }
   if(!rows.length){const row=document.createElement('li');row.className='experience-empty';row.textContent='No memorable experiences yet.';rows.push(row)}
   host.replaceChildren(...rows);
  }
  return {paint};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorExperienceList;
