'use strict';
const ParkStaffCatalogue=(function(){
 const entertainment=Object.freeze({
  grades:Object.freeze([
   {wage:25,radius:3,happiness:2,boredom:5},
   {wage:35,radius:4,happiness:3,boredom:8},
   {wage:45,radius:5,happiness:4,boredom:12},
   {wage:60,radius:6,happiness:5,boredom:16},
   {wage:80,radius:7,happiness:6,boredom:20}
  ].map(Object.freeze)),
  ages:Object.freeze({Child:1.5,Teen:.8,Adult:1,'Older adult':1.1}),
  cooldownMinutes:45,checkSpreadMinutes:5,checkSpreadSlots:50,welcomeMinutes:15,queueMinutes:8,queueEntryTiles:1.5,maxQueueRelief:.6,outcomeLimit:64,
  falloff:(distance,radius)=>1-distance/(radius+1)
 });
 // Stable cosmetic identity, independent of gameplay RNG and qualification.
 const costumes=Object.freeze([
  {costume:'performer',label:'Festival performer',gesture:'cheer',shirt:'#e84c75',trousers:'#38376d',hat:'#f6be46',hatStyle:'cap',accent:'#ffe088'},
  {costume:'jester',label:'Jester',gesture:'juggle',shirt:'#7148b8',trousers:'#2f887f',hat:'#7148b8',hatStyle:'jester',accent:'#f6cd57'},
  {costume:'magician',label:'Magician',gesture:'flourish',shirt:'#35415d',trousers:'#242a3e',hat:'#272c42',hatStyle:'topHat',accent:'#dd4f79'},
  {costume:'mascot',label:'Bear mascot',gesture:'wave',shirt:'#df7b35',trousers:'#a86034',hat:'#b77d48',hatStyle:'mascot',accent:'#ffe7a3'}
 ].map(Object.freeze));
 function costumeFor(id,base){
  let hash=2166136261;
  for(const ch of id)hash=Math.imul(hash^ch.charCodeAt(0),16777619);
  const seed=hash>>>0,variant=costumes[seed%costumes.length];
  return {uniform:Object.freeze({...base,...variant}),gestureOffset:(seed>>>8)%140/10};
 }
 function create(){
  // Role metadata is the single source for recruitment, job eligibility and staff appearance.
  const staffRoles=Object.freeze({
   mechanic:{id:'mechanic',patrolColor:'#61a9f1',name:'Mechanic',icon:'⚙',description:'Repair broken rides and install paid retrofits.',qualification:'All qualifications; higher skill reduces repair time.',wages:Object.freeze([30,40,50,65,80]),recruitable:true,uniform:{hair:'#392d2a',shirt:'#f5f2e9',bib:'#346da3',hat:'#f7d34e',hatStyle:'helmet',trousers:'#405474',portrait:'#397f89'}},
   janitor:{id:'janitor',management:{panel:'cleanliness',label:'Cleanliness'},patrolColor:'#57c77e',name:'Janitor',icon:'✦',description:'Patrol connected paths, collect ground rubbish and bin waste, and clean dirty toilets.',qualification:'All qualifications; higher skill improves cleaning speed and toilet cleaning quality.',wages:Object.freeze([20,25,35,45,55]),recruitable:true,uniform:{shirt:'#f0e8cf',bib:'#34865b',hat:'#34865b',hatStyle:'cap',trousers:'#315b48',portrait:'#34865b',tool:'mop',pouch:'#bda875'}},
   security:{id:'security',management:{panel:'security',label:'Security'},patrolColor:'#a59af0',name:'Security',icon:'⬟',description:'Patrol paths and respond to visitor misconduct.',qualification:'All qualifications. Higher skill shortens interventions.',wages:Object.freeze([25,35,45,60,75]),recruitable:true,uniform:{shirt:'#293e60',trousers:'#23334e',portrait:'#394f75',hat:'#253653',hatStyle:'cap',badge:'#edc66c',epaulettes:'#748bad',belt:'#28313d',radio:true,shortSleeves:true}},
   medic:{id:'medic',patrolColor:'#f27979',name:'Medic',icon:'✚',description:'Respond to visitor injuries, provide first aid and transport major or critical cases to a Trauma Centre.',qualification:'All qualifications. Higher skill reduces treatment time.',wages:Object.freeze([30,40,50,65,80]),recruitable:true,uniform:{shirt:'#f7f7f4',trousers:'#9d3042',hat:'#b5354a',hatStyle:'cap',badge:'#d6374f',epaulettes:'#b8c9cb',belt:'#704452',portrait:'#9d3042',shortSleeves:true,tool:'medicalKit'}},
   scientist:{id:'scientist',patrolColor:'#b8d4ed',name:'Scientist',icon:'⚗',description:'Work in connected Research Centres to discover new attractions and improvements.',qualification:'All qualifications; higher skill produces more research.',wages:Object.freeze([40,50,65,85,110]),recruitable:true,uniform:{shirt:'#f5f6ef',trousers:'#34435b',portrait:'#d9e6e9',tool:'clipboard'}},
   ride_attendant:{id:'ride_attendant',patrolColor:'#f0c45e',name:'Ride attendant',icon:'🎟',description:'Staff optional ride posts and remain at the station while on duty.',qualification:'All qualifications; higher skill increases queue patience (up to 20%) and unloading speed (up to 100%) while stationed.',wages:Object.freeze([20,25,35,45,55]),recruitable:true,uniform:{shirt:'#e4b456',trousers:'#263d52',hat:'#263d52',hatStyle:'cap',portrait:'#ba8b42'}},
   entertainer:{id:'entertainer',patrolColor:'#e88cc9',name:'Entertainer',icon:'★',description:'Lift visitor spirits while roaming or patrolling public paths.',qualification:'Higher skill increases range, happiness and boredom relief.',wages:Object.freeze(entertainment.grades.map(grade=>grade.wage)),entertainment,recruitable:true,costumeFor(id){return costumeFor(id,this.uniform)},uniform:{shirt:'#be368c',trousers:'#37254e',hat:'#48316a',hatStyle:'cap',portrait:'#943171',shortSleeves:true}}
  });
  const staffCandidates=Object.freeze({
   maya:{roleId:'mechanic',name:'Maya Patel',age:29,stars:4,pace:2.2,hunger:18,cost:350,skin:'#b9815d',portrait:{hair:'#302337',light:'#d99e77',shirt:'#397f89',bg:'#345d72',style:'long'}},
   lucas:{roleId:'mechanic',name:'Lucas Chen',age:42,stars:5,pace:1.95,hunger:24,cost:450,skin:'#d7a07b',portrait:{hair:'#252d39',light:'#edbb98',shirt:'#436d9d',bg:'#3c587c',style:'short',glasses:true}},
   sam:{roleId:'mechanic',name:'Sam Brooks',age:24,stars:3,pace:2.45,hunger:15,cost:250,skin:'#a06b4c',portrait:{hair:'#3b2a25',light:'#c18c68',shirt:'#437f79',bg:'#315f60',style:'curl'}},
   security_ava:{roleId:'security',name:'Ava Wilson',age:24,stars:1,pace:2.35,hunger:18,cost:150,skin:'#b9815d',portrait:{hair:'#392d2a',light:'#d99e77',bg:'#465875',style:'long'}},
   security_malik:{roleId:'security',name:'Malik James',age:28,stars:2,pace:2.25,hunger:18,cost:225,skin:'#875a43',portrait:{hair:'#252d39',light:'#ab7858',bg:'#465875',style:'short'}},
   security_sofia:{roleId:'security',name:'Sofia Reyes',age:33,stars:3,pace:2.15,hunger:18,cost:325,skin:'#c69170',portrait:{hair:'#49332c',light:'#e1ad87',bg:'#465875',style:'curl'}},
   security_nolan:{roleId:'security',name:'Nolan Price',age:38,stars:4,pace:2.05,hunger:18,cost:450,skin:'#e0aa82',portrait:{hair:'#623d2e',light:'#f2c29f',bg:'#465875',style:'short'}},
   security_mei:{roleId:'security',name:'Mei Lin',age:45,stars:5,pace:2,hunger:18,cost:600,skin:'#d7a07b',portrait:{hair:'#29323b',light:'#edbb98',bg:'#465875',style:'long'}},
   medic_amelia:{roleId:'medic',name:'Amelia Ross',age:24,stars:1,pace:2.35,hunger:18,cost:175,skin:'#b9815d',portrait:{hair:'#392d2a',light:'#d99e77',bg:'#813c4a',style:'long'}},
   medic_daniel:{roleId:'medic',name:'Daniel Bell',age:28,stars:2,pace:2.25,hunger:18,cost:250,skin:'#875a43',portrait:{hair:'#252d39',light:'#ab7858',bg:'#813c4a',style:'short'}},
   medic_mina:{roleId:'medic',name:'Mina Rahman',age:32,stars:3,pace:2.15,hunger:18,cost:350,skin:'#c69170',portrait:{hair:'#49332c',light:'#e1ad87',bg:'#813c4a',style:'curl'}},
   medic_jonas:{roleId:'medic',name:'Jonas Lee',age:39,stars:4,pace:2.05,hunger:18,cost:500,skin:'#e0aa82',portrait:{hair:'#623d2e',light:'#f2c29f',bg:'#813c4a',style:'short'}},
   medic_nadia:{roleId:'medic',name:'Nadia Martin',age:45,stars:5,pace:2,hunger:18,cost:650,skin:'#d7a07b',portrait:{hair:'#29323b',light:'#ba8764',bg:'#813c4a',style:'long'}},
   janitor_ella:{roleId:'janitor',name:'Ella Morgan',age:32,stars:4,pace:2.2,hunger:18,cost:300,skin:'#d5a17d',portrait:{hair:'#623b2e',light:'#eac19f',bg:'#365f51',style:'long'}},
   janitor_noah:{roleId:'janitor',name:'Noah Rivera',age:46,stars:5,pace:1.95,hunger:22,cost:400,skin:'#ad7656',portrait:{hair:'#352b26',light:'#ca946f',bg:'#385e51',style:'short',glasses:true}},
   janitor_amina:{roleId:'janitor',name:'Amina Okafor',age:25,stars:3,pace:2.45,hunger:15,cost:200,skin:'#875a43',portrait:{hair:'#2e2523',light:'#ab7858',bg:'#345b54',style:'curl'}},
   scientist_alex:{roleId:'scientist',name:"Alex Murphy",age:23,stars:1,pace:2.35,hunger:16,cost:200,skin:'#e0aa82',portrait:{hair:'#704b32',light:'#f2c29f',bg:'#435b75',style:'short'}},
   scientist_leila:{roleId:'scientist',name:"Leila Hassan",age:27,stars:2,pace:2.25,hunger:18,cost:300,skin:'#ae795a',portrait:{hair:'#302636',light:'#cc9575',bg:'#4a6275',style:'long',glasses:true}},
   scientist_ines:{roleId:'scientist',name:"Ines Santos",age:34,stars:3,pace:2.15,hunger:19,cost:450,skin:'#c69170',portrait:{hair:'#402b27',light:'#e1ad87',bg:'#455f73',style:'curl'}},
   scientist_adrian:{roleId:'scientist',name:"Adrian Park",age:40,stars:4,pace:2.05,hunger:21,cost:650,skin:'#d7a482',portrait:{hair:'#29323b',light:'#edbb98',bg:'#4d617c',style:'short',glasses:true}},
   attendant_mila:{roleId:'ride_attendant',name:'Mila Evans',age:22,stars:1,pace:2.35,hunger:16,cost:150,skin:'#e2b18b',portrait:{hair:'#623d2e',light:'#f0c49f',bg:'#655c43',style:'long'}},
   attendant_omar:{roleId:'ride_attendant',name:'Omar Ali',age:26,stars:2,pace:2.25,hunger:18,cost:220,skin:'#a77650',portrait:{hair:'#302a28',light:'#c29269',bg:'#575746',style:'short'}},
   attendant_nina:{roleId:'ride_attendant',name:'Nina Costa',age:31,stars:3,pace:2.2,hunger:19,cost:320,skin:'#bf885f',portrait:{hair:'#45302b',light:'#e3aa7e',bg:'#6b604a',style:'curl'}},
   attendant_eli:{roleId:'ride_attendant',name:'Eli Brown',age:37,stars:4,pace:2.1,hunger:20,cost:450,skin:'#b47854',portrait:{hair:'#382e29',light:'#cf976f',bg:'#555746',style:'short',glasses:true}},
   attendant_rose:{roleId:'ride_attendant',name:'Rose Kim',age:44,stars:5,pace:2,hunger:22,cost:600,skin:'#d9a67e',portrait:{hair:'#292733',light:'#edbd96',bg:'#625b49',style:'long'}},
   entertainer_ruby:{roleId:'entertainer',name:'Ruby Bell',age:22,stars:1,pace:2.35,hunger:16,cost:150,skin:'#e2b18b',portrait:{hair:'#623d2e',light:'#f0c49f',bg:'#724164',style:'long'}},
   entertainer_isaac:{roleId:'entertainer',name:'Isaac Cole',age:26,stars:2,pace:2.25,hunger:18,cost:220,skin:'#a77650',portrait:{hair:'#302a28',light:'#c29269',bg:'#724164',style:'short'}},
   entertainer_amara:{roleId:'entertainer',name:'Amara Okoye',age:31,stars:3,pace:2.2,hunger:19,cost:320,skin:'#875a43',portrait:{hair:'#45302b',light:'#ab7858',bg:'#724164',style:'curl'}},
   entertainer_jules:{roleId:'entertainer',name:'Jules Martin',age:37,stars:4,pace:2.1,hunger:20,cost:450,skin:'#cf976c',portrait:{hair:'#382e29',light:'#ecc39d',bg:'#724164',style:'short'}},
   entertainer_ren:{roleId:'entertainer',name:'Ren Sato',age:44,stars:5,pace:2,hunger:22,cost:600,skin:'#d9a67e',portrait:{hair:'#292733',light:'#edbd96',bg:'#724164',style:'long'}},
   scientist_priya:{roleId:'scientist',name:"Priya Raman",age:47,stars:5,pace:1.95,hunger:22,cost:900,skin:'#996647',portrait:{hair:'#30242d',light:'#ba8764',bg:'#45596e',style:'long',glasses:true}}
  });
  const staffRoleFor=id=>staffRoles[staffCandidates[id]?.roleId]??null;
  const staffApplicants=roleId=>Object.entries(staffCandidates).filter(([,candidate])=>candidate.roleId===roleId);
  return {staffRoles,staffCandidates,staffRoleFor,staffApplicants};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkStaffCatalogue;
