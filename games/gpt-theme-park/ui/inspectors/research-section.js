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
    const assigned=research.posts.filter(post=>!!post.worker).length;
    text('research-building-capacity',occupied+' / '+research.capacity+' at post · '+assigned+' assigned');
    const list=$('research-building-posts');
    for(const [index,post] of research.posts.entries()){
     const row=rows[index]??(rows[index]=list.appendChild(doc.createElement('li')));
     row.hidden=false;
     const worker=post.worker;
     const state=worker?(phases[post.phase]??'Assigned'):'Unassigned';
     const name=worker?worker.name:'Vacant post';
     const label='Post '+post.post+' · '+name+' · '+(worker?worker.stars+'/5 qualification · ':'')+state;
     if(row.dataset.label!==label){
      row.dataset.label=label;row.dataset.state=worker?(post.phase??'assigned'):'vacant';
      const marker=doc.createElement('span'),person=doc.createElement('strong'),qualification=doc.createElement('small'),status=doc.createElement('span');
      marker.className='research-post-number';marker.textContent=String(post.post);
      person.className='research-post-name';person.textContent=name;
      qualification.className='research-post-stars';qualification.textContent=worker?'★ '+worker.stars+'/5':'—';qualification.title=worker?worker.stars+' of 5 qualification':'No scientist assigned';
      status.className='research-post-status';status.textContent=state;
      row.replaceChildren(marker,person,qualification,status);row.setAttribute('aria-label',label);
     }
    }
    for(let i=research.posts.length;i<rows.length;i++)rows[i].hidden=true;
   }
  }];
 }
 return {create};
})();

if(typeof module!=='undefined')module.exports=ParkInspectorResearch;
