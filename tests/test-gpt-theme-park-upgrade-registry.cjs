'use strict';
const Registry=require('../games/gpt-theme-park/simulation/progression/upgrade-registry.js');
const AssetRegistry=require('../games/gpt-theme-park/assets/registry.js');
const assets=require('../games/gpt-theme-park/assets/definitions.js');
const research=require('../games/gpt-theme-park/assets/progression/research.js');
const milestones=require('../games/gpt-theme-park/assets/progression/milestones.js');
const live=require('../games/gpt-theme-park/assets/progression/upgrades.js');

function verify(Registry,AssetRegistry,assets,research,milestones,live){
 let count=0;
 function check(value,label){if(!value)throw Error(label);count++;}
 function rejects(fn,pattern){let error;try{fn();}catch(e){error=e;}check(error&&pattern.test(error.message),'Expected rejection '+pattern+', got '+error);}
 const {items}=AssetRegistry.create(assets);
 const progression={research:{...research.technologies,upgrade_test:{acquisitionFee:1200},discovery_only:{}},milestone:milestones};
 const original=JSON.stringify(items);
 const base=()=>({name:'Test reinforcement',description:'Test only',blueprint:'upgrade_test',compatibility:{traits:{'capabilities.maintenance':'condition'}},
  installation:{cost:800,duration:60},effects:{stats:{conditionDecayMultiplier:.8},visuals:['reinforced_supports']}});
 const make=defs=>Registry.create(items,progression,defs);
 const park={completedResearch:['upgrade_test'],acquiredBlueprints:['upgrade_test'],achievedMilestones:['peak_visitors_10']};
 const defs={first:{...base(),family:'wear',level:1},second:{...base(),family:'wear',level:2,requiresInstalled:['first']},
  option_a:{...base(),exclusiveGroup:'drive'},option_b:{...base(),exclusiveGroup:'drive'},
  track:{...base(),compatibility:{traits:{track:true}},effects:{visuals:['perimeter_lighting']}},
  milestone:{...base(),requirements:'milestone:peak_visitors_10'},
  specific:{...base(),compatibility:{assets:['coaster']}}};
 const reg=make(defs);
 check(Registry.create(items,{research:research.technologies,milestone:milestones},live).get('rapid_loading')?.effects.stats.boardingSpeedMultiplier===1.2,'First live loading upgrade is registered');
 check(reg.forAsset('coaster').length>=6,'Multiple compatible upgrades');
 check(reg.forAsset('splash').some(e=>e.id==='track'),'Track trait');
 check(!reg.forAsset('coaster').some(e=>e.id==='track'),'Preset track not custom track');
 check(!reg.forAsset('garden').length,'Unrelated paths excluded');
 check(reg.get('specific').compatibleAssets.length===1,'Explicit asset');
 check(reg.status('coaster','first',{},[]).reason==='undiscovered','Discovery gate');
 check(reg.status('coaster','first',{completedResearch:['upgrade_test']},[]).reason==='blueprint','Acquisition gate');
 check(reg.status('coaster','first',park,[]).available,'Available after purchase');
 check(reg.status('coaster','first',park,['first']).reason==='installed','Duplicate installation gate');
 check(reg.status('coaster','second',park,[]).reason==='prerequisites','Level prerequisite');
 check(reg.status('coaster','second',park,['first']).available,'Level available');
 check(reg.status('coaster','option_b',park,['option_a']).reason==='exclusive','Exclusive alternatives');
 check(reg.status('coaster','milestone',{...park,achievedMilestones:[]},[]).reason==='requirements','Milestone gate');
 check(reg.status('coaster','milestone',park,[]).available,'Milestone satisfied');
 check(reg.status('garden','first',park,[]).reason==='incompatible','Compatibility gate');
 check(reg.status('coaster','first',park,[]).available,'Separate building state');
 check(Object.isFrozen(reg.all)&&Object.isFrozen(reg.get('first').effects.stats)&&Object.isFrozen(reg.forAsset('coaster')),'Immutable registry');
 defs.first.effects.stats.conditionDecayMultiplier=2;
 check(reg.get('first').effects.stats.conditionDecayMultiplier===.8,'Definition detached from input');
 check(JSON.stringify(items)===original,'Assets unchanged');
 rejects(()=>make({bad:{...base(),blueprint:'discovery_only'}}),/purchasable/);
 rejects(()=>make({bad:{...base(),blueprint:'missing'}}),/purchasable/);
 rejects(()=>make({bad:{...base(),compatibility:{assets:['unknown']}}}),/Unknown compatible/);
 rejects(()=>make({bad:{...base(),compatibility:{traits:{unknown:true}}}}),/unmatched/);
 rejects(()=>make({bad:{...base(),compatibility:{}}}),/Empty compatibility/);
 rejects(()=>make({bad:{...base(),installation:{cost:-1,duration:60}}}),/installation/);
 rejects(()=>make({bad:{...base(),effects:{stats:{x:NaN}}}}),/stat effect/);
 rejects(()=>make({bad:{...base(),effects:{visuals:['same','same']}}}),/duplicate/);
 rejects(()=>make({bad:{...base(),effects:{}}}),/Empty effects/);
 rejects(()=>make({bad:{...base(),requirements:'milestone:unknown'}}),/Unknown progression/);
 rejects(()=>make({bad:{...base(),requirements:'blueprint:discovery_only'}}),/non-purchasable/);
 rejects(()=>make({bad:{...base(),requiresInstalled:['missing']}}),/Unknown installed/);
 rejects(()=>make({a:{...base(),requiresInstalled:['b']},b:{...base(),requiresInstalled:['a']}}),/Circular/);
 rejects(()=>make({a:{...base(),family:'f',level:2}}),/Previous family/);
 rejects(()=>make({a:{...base(),family:'f',level:1},b:{...base(),family:'f',level:1}}),/Duplicate family/);
 rejects(()=>make({a:{...base(),exclusiveGroup:'x'},b:{...base(),exclusiveGroup:'x',requiresInstalled:['a']}}),/Conflicting/);
 rejects(()=>make({a:{...base(),compatibility:{assets:['coaster']}},b:{...base(),requiresInstalled:['a']}}),/incompatible/);
 return count;
}
console.log('RES-07A: '+verify(Registry,AssetRegistry,assets,research,milestones,live)+' assertions passed.');
