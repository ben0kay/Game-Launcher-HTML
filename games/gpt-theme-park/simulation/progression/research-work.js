'use strict';

const ParkResearchWork=(()=>{
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js');
 const config=typeof ParkResearchDefinitions!=='undefined'?ParkResearchDefinitions:require('../../assets/progression/research.js');
 const DAY=1440,EPS=1e-8;
 const {funding,skills,outcomes}=config;
 const CHECKPOINT=outcomes.checkpointMinutes;
 const own=(object,key)=>typeof key==='string'&&Object.hasOwn(object,key);
 const bound=(value,min,max)=>Number.isFinite(value)?Math.max(min,Math.min(max,value)):min;
 const chance=fraction=>fraction<.2?0:Math.min(.6,.6*((fraction-.2)/.8)**2);
 const outcomeKinds=new Set(['breakthrough','progress','setback','completion']);
 // Weight the active qualification counts by their share of research output.
 function odds(team,fraction,setbacks=0,tuning=null){
  let total=0,boost=0,risk=0;
  for(let i=0;i<skills.length;i++){
   const contribution=skills[i]*(team[i]??0);
   total+=contribution;boost+=contribution*outcomes.breakthroughMultiplier[i];
   risk+=contribution*outcomes.setbackChance[i];
  }
  if(!(total>0))return null;
  const breakthrough=Math.min(outcomes.maxBreakthrough,chance(fraction)*boost/total*(tuning?.researchBreakthrough??1));
  const setback=setbacks>=outcomes.maxSetbacks?0:Math.min(1-breakthrough,risk/total*(tuning?.researchSetback??1));
  return {breakthrough,setback,progress:1-breakthrough-setback};
 }
 const outcomeLabel=Object.freeze({breakthrough:'Breakthrough — discovery made',progress:'Ordinary progress',setback:'Setback — '+(outcomes.setbackLoss*100)+'% of accumulated progress lost',completion:'Research completed — discovery made'});
 const pct=value=>(value*100).toFixed(1)+'%';

 function normalize(raw,definitions,completed){
  if(!raw||typeof raw!=='object')return;
  const seed=Number.isInteger(raw.seed)&&raw.seed>0&&raw.seed<=0xffffffff?raw.seed:0;
  const out={funding:own(funding,raw.funding)?raw.funding:'off',seed,carry:bound(raw.carry,0,1-EPS),fields:{}};
  if(outcomeKinds.has(raw.lastOutcome?.kind))out.lastOutcome={kind:raw.lastOutcome.kind};
  for(const [field,entry] of Object.entries(raw.fields??{})){
   const id=entry?.id;
   if(!own(definitions,id)||completed.includes(id))continue;
   const node=definitions[id];
   if(node.field!==field||!(node.work>0)||!Number.isFinite(node.work))continue;
   const time=bound(entry.time,0,1e9);
   const setbacks=Math.floor(bound(entry.setbacks,0,outcomes.maxSetbacks));
   out.fields[field]={id,points:bound(entry.points,0,node.work),time,checkpoint:Math.floor((time+EPS)/CHECKPOINT)};
   if(setbacks)out.fields[field].setbacks=setbacks;
  }
  if(own(out.fields,raw.autoField))out.autoField=raw.autoField;
  return out;
 }

 function create(park,model,definitions=config.technologies,seed=()=>Math.random()){
  const fundedRate=tier=>tier.daily*100/DAY;
  const getWork=()=>park.progression.researchWork;
  const choices=new Map();
  for(const [id,node] of Object.entries(definitions)){
   if(!(Number.isFinite(node.work)&&node.work>0&&Number.isFinite(node.weight)&&node.weight>0))
    throw new Error('Invalid research work definition: '+id);
   if(!choices.has(node.field))choices.set(node.field,[]);
   choices.get(node.field).push({id,weight:node.weight});
  }
  function setFunding(id){
   if(!own(funding,id))return false;
   const work=getWork()??(park.progression.researchWork=normalize({},definitions,[]));
   work.funding=id;
   return true;
  }
  function roll(work){
   let next=work.seed||((seed()*0x100000000)>>>0)||1;
   next^=next<<13;next^=next>>>17;next^=next<<5;
   work.seed=next>>>0;
   return work.seed/0x100000000;
  }
  const allChoices=[...choices.values()].flat();
  function candidates(field){
   const remaining=(field==='all'?allChoices:choices.get(field)??[]).filter(({id})=>!park.progression.completedResearch.includes(id));
   return {remaining,eligible:remaining.filter(({id})=>model.progressionPrerequisites(park,'research',id).available)};
  }
  function pick(eligible,work){
   let remainder=roll(work)*eligible.reduce((sum,item)=>sum+item.weight,0);
   return eligible.find(item=>(remainder-=item.weight)<0)??eligible.at(-1);
  }
  // One active project globally; manual and random modes share each field's saved work.
  function activeField(work,mode){
   if(mode!=='all')return mode;
   const field=work?.autoField,entry=work?.fields[field];
   return entry&&model.progressionPrerequisites(park,'research',entry.id).available?field:undefined;
  }
  function randomPool(work,eligible){return eligible.filter(({id})=>{const entry=work?.fields[definitions[id].field];return !entry||entry.id===id;});}
  function selectRandomField(work){
   const pool=randomPool(work,candidates('all').eligible);
   if(!pool.length)return;
   const chosen=pick(pool,work),field=definitions[chosen.id].field;
   if(!work.fields[field])work.fields[field]={id:chosen.id,points:0,time:0,checkpoint:0};
   work.autoField=field;return field;
  }
  const rate=(team,tier)=>skills.reduce((sum,multiplier,i)=>sum+multiplier*(team[i]??0),0)*tier.multiplier;
  function waiting(field,work,team,capacity){
   if(!field)return 'Choose a research field.';
   if(!(work&&funding[work.funding].daily))return 'Research funding is off.';
   if(park.cash<.01||park.cash*100<=work.carry)return 'Insufficient research funds.';
   if(!capacity)return 'Build and connect a Research Centre.';
   if(!team.some(Boolean))return 'Waiting for scientists to occupy lab posts.';
   return '';
  }
  function advance(minutes,team,tuning=null){
   let work=getWork();
   const mode=park.progression.researchField;
   if(!Number.isFinite(minutes)||minutes<=0||waiting(mode,work,team,1))return [];
   const tier=funding[work.funding],speed=rate(team,tier)*(tuning?.researchSpeed??1),cost=fundedRate(tier),discoveries=[];
   if(!(speed>0))return discoveries;
   let remaining=minutes;
   while(remaining>EPS){
    const cash=Math.floor(park.cash*100+EPS);
    if(cash<1||cash<=work.carry)break;
    const field=activeField(work,mode)??(mode==='all'?selectRandomField(work):undefined);
    if(!field)break;
    let entry=work.fields[field];
    if(!entry){
     const {eligible}=candidates(field);
     if(!eligible.length)break;
     entry=work.fields[field]={id:pick(eligible,work).id,points:0,time:0,checkpoint:0};
    }
    if(!model.progressionPrerequisites(park,'research',entry.id).available)break;
    const node=definitions[entry.id],next=(entry.checkpoint+1)*CHECKPOINT;
    const elapsed=Math.min(remaining,(cash-work.carry)/cost,(node.work-entry.points)/speed,next-entry.time);
    if(elapsed<0)break;
    const due=work.carry+elapsed*cost,charge=Math.min(cash,Math.floor(due+EPS));
    work.carry=Math.max(0,due-charge);
    if(charge)Finance.change(park,'research',-Math.min(park.cash,charge/100));
    entry.points+=elapsed*speed;entry.time+=elapsed;remaining-=elapsed;
    let finished=entry.points>=node.work-EPS;
    if(finished)work.lastOutcome={kind:'completion'};
    else if(entry.time>=next-EPS){
     entry.checkpoint++;
     const probabilities=odds(team,entry.points/node.work,entry.setbacks??0,tuning);
     const result=roll(work);
     if(result<probabilities.breakthrough){
      finished=true;work.lastOutcome={kind:'breakthrough'};
     }else if(result>=1-probabilities.setback){
      entry.points*=1-outcomes.setbackLoss;
      entry.setbacks=(entry.setbacks??0)+1;
      work.lastOutcome={kind:'setback'};
     }else work.lastOutcome={kind:'progress'};
    }
    if(finished){
     delete work.fields[field];
     if(work.autoField===field)delete work.autoField;
     if(!model.recordProgression(park,'research',entry.id))break;
     discoveries.push(entry.id);
     work=getWork();
     continue;
    }
    if(elapsed<=EPS)break;
   }
   return discoveries;
  }

  function snapshot(team,capacity,paused=false,tuning=null){
   const work=getWork(),mode=park.progression.researchField,id=work?.funding??'off',tier=funding[id];
   const field=activeField(work,mode),entry=work?.fields[field],node=entry&&definitions[entry.id];
   const progress=node?Math.min(1,entry.points/node.work):0;
   const probabilities=node?odds(team,progress,entry.setbacks??0,tuning):null;
   const estimate=value=>probabilities?pct(probabilities[value])+' at current progress':'—';
   const {remaining,eligible}=mode?candidates(mode):{remaining:[],eligible:[]};
   const blocked=entry?!model.progressionPrerequisites(park,'research',entry.id).available:!(mode==='all'?randomPool(work,eligible):eligible).length;
   const reason=mode&&blocked?remaining.length?'No eligible designs. Check prerequisites.':mode==='all'?'All research designs are discovered.':'All designs in this field are discovered.':
    waiting(mode,work,team,capacity)||((tuning?.researchSpeed??1)===0?'Developer research output is paused.':paused?'Park clock is paused.':'Funded research runs while the park is playing.');
   return {fundingId:id,funding:tier.label+' · $'+tier.daily+'/working day',
    capacity:team.reduce((sum,count)=>sum+count,0)+' / '+capacity+' operational posts',
    output:(rate(team,tier)*(tuning?.researchSpeed??1)).toFixed(2)+' points / park minute',progress:Math.floor(progress*100)+'%',
    breakthroughChance:estimate('breakthrough'),ordinaryChance:estimate('progress'),setbackChance:estimate('setback'),
    latestOutcome:work?.lastOutcome?outcomeLabel[work.lastOutcome.kind]:'No checkpoint outcome yet',
    setbacks:node?(entry.setbacks??0)+' / '+outcomes.maxSetbacks:'—',
    activeId:entry?.id,waitingReason:reason,
    teamCounts:team.slice(0,skills.length),postCapacity:capacity,probabilities,
    latestOutcomeKind:work?.lastOutcome?.kind,running:!!entry&&!paused&&!blocked&&(tuning?.researchSpeed??1)>0&&!waiting(mode,work,team,capacity)};
  }

  return {advance,setFunding,snapshot};
 }
 return {create,normalize,funding,odds};
})();

if(typeof module!=='undefined')module.exports=ParkResearchWork;
