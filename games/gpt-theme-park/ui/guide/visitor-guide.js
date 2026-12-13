'use strict';
// Visitor-specific player documentation, sourced from the same balance and
// policy modules as gameplay. Graphs describe default tuning, not live telemetry.
const ParkVisitorGuide=(()=>{
 const B=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('../../simulation/visitors/behaviour-settings.js');
 const U=typeof ParkVisitorUrgency!=='undefined'?ParkVisitorUrgency:require('../../simulation/visitors/urgency.js');
 const Q=typeof ParkQueuePatience!=='undefined'?ParkQueuePatience:require('../../simulation/visitors/queue-patience.js');
 const Memories=typeof ParkVisitorMemories!=='undefined'?ParkVisitorMemories:require('../../simulation/visitors/memories.js');
 const card=(title,description)=>({title,description});
 const round=n=>Math.round(n*10)/10;
 const pct=n=>round(n*100)+'%';
 const ageLabels=B.ageProfiles.map(p=>p.label==='Older adult'?'65+':p.label);
 function graphs(){
  const severity=[0,...B.urgencyKnots],names={hunger:'Hunger',thirst:'Thirst',toilet:'Toilet',stamina:'Fatigue'};
  const urgency={id:'urgency',title:'How needs change the next decision',description:'Chance of seeking a service if that is the only active, available need. Other eligible activities share the remaining probability.',xLabel:'Need severity (%)',yLabel:'Service chance (%)',x:severity,xTicks:[0,20,40,60,80,100],yMax:100,unit:'%',series:Object.keys(B.urgency).map(key=>({label:names[key]??key,values:severity.map(n=>round(100*U.chance({[key]:key==='stamina'?100-n:n},key,B.urgency)))}))};
  const preferences={id:'preferences',type:'bar',title:'Typical preferences by age',description:'Source profile values before individual variation. Interest is not the probability of choosing an activity; eligibility and competing activities still matter.',xLabel:'Age group',yLabel:'Preference (%)',x:ageLabels,yMax:100,unit:'%',series:[['thrill','Thrill'],['gentle','Gentle'],['family','Family'],['shopping','Shopping'],['carnival','Carnival']].map(([key,label])=>({label,values:B.ageProfiles.map(p=>round(p[key]*100))}))};
  const ratios=[0,.5,.99,...B.queueChances.map(([ratio])=>ratio)];
  const queue={id:'queue',title:'Chance of abandoning a long queue',description:'Chance per check, not cumulative. A guest can leave at a check after reaching their individual tolerance; boarding or closure can end the wait earlier.',xLabel:'Elapsed wait ÷ individual tolerance',yLabel:'Leave chance (%)',x:ratios,xTicks:[0,1,2,3],yMax:100,unit:'%',series:[{label:'Leave queue',values:ratios.map(r=>round(100*Q.probability(r,1)))}]};
  const mood=[0,20,B.visit.unhappyMood,60,80,100].filter((n,i,a)=>a.indexOf(n)===i).sort((a,b)=>a-b);
  const duration={id:'duration',title:'Happiness and planned stay',description:'Typical planned duration by age plus the current mood extension. Budget, needs, closure and the maximum visit limit can override this. Actual departures occur at periodic checks.',xLabel:'Happiness (%)',yLabel:'Planned stay (sim s)',x:mood,xTicks:[0,20,40,60,80,100],yMax:Math.ceil((Math.max(...B.ageProfiles.map(p=>p.outing))+B.visit.plannedExtension)/20)*20,unit:'s',series:B.ageProfiles.map(p=>({label:p.label,values:mood.map(n=>round(p.outing+B.visit.plannedExtension*Math.max(0,(n-B.visit.unhappyMood)/(100-B.visit.unhappyMood))))}))};
  return {urgency,preferences,queue,duration};
 }
 function sections(M){
  const G=graphs(),q=B.queue,d=B.decisions,visit=B.visit,n=B.needs,p=B.paceProfiles.visitor,base=B.arrival.patience,spread=B.personality.variation.outing;
  const peak=B.urgencyKnots.at(-1),onset=B.urgencyKnots[0],hungerAt60=U.chance({hunger:60},'hunger');
  const ageRanges=B.ageProfiles.map((a,i)=>(i===0?'Children':a.label)+': '+(i===0?'under '+a.before:Number.isFinite(a.before)?B.ageProfiles[i-1].before+'–'+(a.before-1):B.ageProfiles[i-1].before+'+')+' years').join('; ');
  return [
   {id:'behaviour',label:'Behaviour & decisions',intro:'Visitors make probabilistic choices, not fixed scripts. These graphs show default balance; temporary Visitor Lab tuning can change the curves.',charts:[G.urgency],entries:[
    card('Gradual need urgency','Hunger, thirst, toilet need and fatigue compete with rides, shopping, carnival games and exploring. A need starts gaining priority above '+onset+'% severity. At 60% hunger, food has a '+pct(hungerAt60)+' chance if it is the only active available need. At '+peak+'% severity, a small recreation chance remains. Multiple needs share priority according to their urgency.'),
    card('Choosing a destination','Only reachable, available, affordable and eligible services enter the choice. Ride age limits and preferences, gift shop reservations, queue access and activity cooldowns still apply. An early selected service can admit a guest before its former need threshold. An unavailable service cannot receive a visit; unmet needs may still lower mood.'),
    card('Recreation','Rides, recreational shopping, carnival games and exploring are weighted by interest and available offers. Repeated rides have reduced weight; individuals may still choose favourites. A fresh built-in decision normally uses a '+d.recreationRetry+' simulation-second retry interval, not a new roll every frame.'),
    card('Visitor Lab','On desktop, the debug Visitor Lab forecasts the next activity at the connected gate using the same policy. Test visitor sliders are hypothetical; Needs, Age profile, Channels and Queues edit a draft. Apply changes the current park session, not saved parks or the source defaults. Population forecasts are not observed attendance.')
   ]},
   {id:'needs',label:'Needs & happiness',intro:'Select a visitor to inspect their current destination, thought, needs and mood.',entries:[
    card('Guest happiness',"Mood is a 0–100 measure; park happiness averages guests currently inside the park. Food, drinks, rest and enjoyable attractions help; unmet needs, boredom and long waits can reduce mood. The happiness window also reports departing guest ratings."),
    card('Needs & preferences','Hunger, thirst, toilet need and boredom are better when low; stamina and happiness are better when high. Fatigue is 100 minus stamina. Food, drink and toilets relieve their corresponding needs; benches and meals can recover stamina. Walking slows below '+p.fullSpeedAt+'% stamina, up to '+pct(p.maxPenalty)+' at zero.'),
    card('Comfort and boredom','Comfortable guests can gradually recover mood. Discomfort above '+n.uncomfortable+'%, boredom above '+n.boredomThreshold+'% and waits beyond '+n.waitGrace+' simulation seconds can lower happiness. Enjoyable rides reset boredom. The displayed need meters are not activity probabilities.'),
    card('Walking & scenery',"Visitors take varied equally short routes and spread naturally along public paths, without crowd collisions. Nearby scenery reduces the mood penalty from boredom while walking, especially for adults and older visitors; it does not reduce boredom itself or restore needs. Queues and service entrances keep precise positions."),
    card('Planning services','Check Facility Demand for unmet needs and available capacity. Provide connected food, drink, toilet and seating facilities near activity areas. A full or unavailable service may be recorded as a negative experience.')
   ]},
   {id:'age',label:'Age & personality',intro:ageRanges+'. Every visitor is an individual: the graphs are group defaults, not rigid rules.',charts:[G.preferences],entries:[
    card('Individual preferences','Age profiles influence thrill, gentle and family ride interests, shopping, carnival games, activity level, pace, appetite, stamina consumption, recovery, patience and planned visit length. Random personality variation means two visitors of the same age can behave differently.'),
    card('Age and access','A guest must satisfy the attraction’s age limits and accessibility rules before they can choose or board. Preferences never override eligibility. Mobility aids can affect walking speed and access to seating.'),
    card('Scenery appreciation',B.ageProfiles.map(a=>a.label+' '+pct(a.sceneryAppreciation)).join(' · ')+'. These are maximum reductions to the walking boredom-related mood penalty at full scenery influence, not direct happiness bonuses.')
   ]},
   {id:'queues',label:'Queues & patience',intro:'All queue timings below are simulation seconds. At 1× speed, one simulation second is approximately one real-time second.',charts:[G.queue],entries:[
    card('Queues & patience','Each ride has a maximum of '+M.limits.maximum('rideQueueTiles')+' queue tiles in total, including its entrance tile. Existing longer queues can operate but cannot be extended beyond the cap. Guests count actual time spent in a ride queue in simulation seconds. Patience varies by age and personality; a favourite ride increases tolerance.'),
    card('Individual tolerance','Base patience is drawn from '+base[0]+'–'+base[1]+' seconds and adjusted by personality. The queue threshold uses that value (bounded '+q.minPatience+'–'+q.maxPatience+'), multiplied by 0.5 plus ride appeal, and by the default '+q.toleranceMultiplier+' tolerance multiplier. The threshold is the first possible abandonment check, not a guaranteed exit.'),
    card('Abandonment','After the first threshold, guests reconsider every '+q.checkSeconds+' simulation seconds by default. A disappointed guest displays the existing sad face, leaves the boarding line safely, loses '+Math.abs(B.events.rideQueueAbandoned.moodBonus)+' happiness points before clamping, pays nothing and avoids that ride for '+q.retrySeconds+' simulation seconds after exiting. Others can still board.'),
    card('Temporarily full queues','Before joining, a full queue has a separate '+d.fullQueueWait+' simulation-second baseline retry window adjusted by personality, with '+d.queueRetry+'-second retry steps. There is no estimated future wait prediction. A free seat or queue slot is not guaranteed.')
   ]},
   {id:'memories',label:'Memorable experiences',intro:'The visitor inspector displays the last '+Memories.LIMIT+' significant outcomes, newest first.',entries:[
    card('Positive experiences','Completed rides, food and drink services, gift shop visits, toilet visits, completed rests and carnival sessions can be recorded as positive experiences. Winning a game can award extra happiness.'),
    card('Negative experiences','Abandoned queues, full queues, unsuccessful service trips and recorded unmet needs can appear in the history. Facility-demand reports distinguish causes such as no facility, no access, closure, expense and full capacity. Repeated unmet-need reports are deduplicated.'),
    card('Reading the history','Distinct green or red artwork indicates the type and outcome of the experience. Where shown, the signed number is the actual immediate happiness change after clamping to 0–100. Some outcomes have no separate immediate mood adjustment and show no number. The oldest memory is discarded when the next one exceeds the limit.'),
    card('Memories and behaviour','The history is informational only. It does not repeatedly award happiness, create lingering mood effects or directly extend the visit. Existing happiness already influences departure decisions. Casual scenery appreciation is not a separate memory event.')
   ]},
   {id:'visits',label:'Arrivals & departures',intro:'Visit length and departure checks use simulation seconds, not the park calendar clock.',charts:[G.duration],entries:[
    card('Arrivals & departures','Families arrive by car and groups by bus. Visitors have individual budgets, needs, preferences and baseline visit lengths. They may leave after a satisfying visit, when funds run low, when persistent unmet needs or unhappiness make staying unattractive, or when the park closes.'),
    card('Planned outing',B.ageProfiles.map(a=>a.label+': '+a.outing+' s ('+(a.outing-spread)+'–'+(a.outing+spread)+' s)').join(' · ')+'. Happiness above '+visit.unhappyMood+'% adds up to '+visit.plannedExtension+' seconds at full happiness; this is calculated from current mood, not added per memory.'),
    card('Early departures','After the normal '+visit.arrivalGrace+'-second arrival grace period, mood below '+visit.unhappyMood+'% can trigger a departure; at '+visit.urgentMood+'% or less it is chosen at the next applicable check. A critical need of '+visit.criticalThreshold+'% sustained for '+visit.criticalSeconds+' seconds can also trigger departure, subject to service grace. Running out of money, closure and the '+visit.maxVisit+'-second visit limit are additional reasons. Guests exit safely rather than disappearing mid-ride.'),
    card('Checking intentions','Normal departure checks are '+visit.checkSeconds+' seconds apart. Mood at least '+visit.happyMood+'% uses '+visit.happyCheckSeconds+' seconds; at least '+visit.veryHappyMood+'% uses '+visit.veryHappyCheckSeconds+' seconds. Critical needs, empty budgets, closure and the maximum visit limit restore the normal check interval.')
   ]},
   {id:'icons',label:'Visitor icons',intro:'Green icons indicate positive outcomes, amber icons indicate needs, and red icons indicate negative feedback. Ordinary activities remain text in the inspector. History-only icons are marked below.',mountId:'guide-thoughts',entries:[card('Thought bubbles',"Always show displays eligible positive, need and negative thoughts; On change (the default) briefly shows them for about three real-time seconds, and Hidden removes overhead bubbles. Routine activities such as riding and queuing do not display overhead icons. Only a limited number are shown at once. The visitor inspector still shows the current thought. Bubble settings are visual only and do not change guest behaviour.")]}
  ];
 }
 return {sections,graphs};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorGuide;
