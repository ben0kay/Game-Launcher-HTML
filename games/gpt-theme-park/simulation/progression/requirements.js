'use strict';

const ParkRequirements=(()=>{
 const reference=/^(research|milestone|blueprint):([a-z][a-z0-9_]*)$/;

 function compile(rule,known,label,ancestors=new Set()){
  if(typeof rule==='string'){
   const match=reference.exec(rule);
   const kind=match?.[1],ids=known[kind==='blueprint'?'research':kind];
   if(!ids?.has(match[2]))throw new Error('Unknown progression requirement for '+label+': '+rule);
   return {reference:rule,kind:match[1],id:match[2]};
  }
  if(!rule||typeof rule!=='object'||ancestors.has(rule))throw new Error('Invalid progression requirement for '+label);
  const keys=Object.keys(rule),operator=Array.isArray(rule)?'all':keys[0];
  const children=Array.isArray(rule)?rule:rule[operator];
  if(!['all','any'].includes(operator)||(!Array.isArray(rule)&&keys.length!==1)||
     !Array.isArray(children)||(!children.length&&(operator==='any'||ancestors.size)))
   throw new Error('Invalid progression group for '+label);
  ancestors.add(rule);
  const compiled=Array.from(children,child=>compile(child,known,label,ancestors));
  ancestors.delete(rule);
  return {operator,children:compiled};
 }

 function references(rule){
  if(!rule)return [];
  return rule.reference?[rule.reference]:rule.children.flatMap(references);
 }

 // Preserve alternatives so callers can describe exactly what can satisfy a group.
 function unmet(rule,progress){
  if(!rule)return null;
  if(rule.reference)return progress?.[rule.kind==='research'?'completedResearch':rule.kind==='blueprint'?'acquiredBlueprints':'achievedMilestones']?.includes(rule.id)?null:rule.reference;
  const pending=rule.children.map(child=>unmet(child,progress));
  if(rule.operator==='any'&&pending.includes(null))return null;
  const remaining=pending.filter(child=>child!==null);
  return remaining.length?{[rule.operator]:remaining}:null;
 }

 return {compile,references,unmet};
})();

if(typeof module!=='undefined')module.exports=ParkRequirements;
