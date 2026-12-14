'use strict';

const ParkInspectorResearch=(()=>{
 const phases={approach:'En route',waiting:'At entrance',enter:'Entering',work:'At post',exit:'Leaving'};
 function create({$,text,doc,actions,registerContext}){
  registerContext('research',({i,b,crew})=>i.researchPosts?crew.researchInfo(b):null);
  const rows=[];
  return [{
   id:'research-centre',root:'research-inspector',matches:({research})=>!!research,
   bind:on=>on('research-building-open','click',()=>actions.openResearch()),
   paint({research}){
    text('research-building-status',research.status);
    const occupied=research.posts.filter(post=>post.phase==='work').length;
    text('research-building-capacity',occupied+' / '+research.capacity+' posts occupied');
    const list=$('research-building-posts');
    for(const [index,post] of research.posts.entries()){
     const row=rows[index]??(rows[index]=list.appendChild(doc.createElement('li')));
     row.hidden=false;
     const worker=post.worker;
     const label='Post '+post.post+' · '+(worker?
      worker.name+' · '+worker.stars+' / 5 qualification · '+phases[post.phase]:'Unassigned');
     if(row.textContent!==label)row.textContent=label;
    }
    for(let i=research.posts.length;i<rows.length;i++)rows[i].hidden=true;
   }
  }];
 }
 return {create};
})();

if(typeof module!=='undefined')module.exports=ParkInspectorResearch;
