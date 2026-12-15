'use strict';
const ParkPersonVisitorSections=(()=>{
 function identity(guest){
  return {
   name:guest.name+' · '+guest.age+' years',
   profile:guest.ageGroup+' · '+(guest.gender==='male'?'Male':'Female')+' · '+guest.accessibility
  };
 }
 function register(inspector,{document,getVisitors}){
  const {$,text}=inspector;
  const experiences=ParkVisitorExperienceList.create($('visitor-experience-list'),document);
  const visitor=()=>true;
  inspector.register({id:'visitor-status',kind:'guest',root:'visitor-status',matches:visitor,paint({person:guest}){
   const visitors=getVisitors();
   const thought=visitors.thoughtInfo(guest.thought)??ParkVisitors.thoughts.curious;
   ParkVisitorIcons.thoughtLabel($('visitor-thought'),thought,document);
   text('visitor-destination',visitors.destinationRoute(guest).label+
    (guest.stage==='arriving'&&guest.entranceQuote!==undefined?' · Entry $'+guest.entranceQuote:''));
  }});
  inspector.register({id:'visitor-experiences',kind:'guest',root:'visitor-experiences',matches:visitor,
   paint:({person})=>experiences.paint(person)});
 }
 return {identity,register};
})();
