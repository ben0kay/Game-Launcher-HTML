'use strict';
const ParkSettings=(function(){
 const ATLAS_BUDGET_OPTIONS_MIB=Object.freeze([64,96,128,192,256,512,1024]),DEFAULT_ATLAS_BUDGET_MIB=256;
 const atlasBudgetMiB=value=>ATLAS_BUDGET_OPTIONS_MIB.includes(value)?value:DEFAULT_ATLAS_BUDGET_MIB;
 // Trusted, data-driven control definitions. All current settings multiply
 // continuous staff and visitor needs; add future sections here rather than hardcoding UI.
 const developerFields=Object.freeze([
  {id:'staffStaminaDrain',group:'Staff',label:'Stamina consumption',description:'Energy used while walking or working'},
  {id:'staffStaminaRecovery',group:'Staff',label:'Stamina recovery',description:'Energy restored during rest and leisure'},
  {id:'staffHunger',group:'Staff',label:'Hunger accumulation',description:'How quickly employees become hungry'},
  {id:'staffThirst',group:'Staff',label:'Thirst accumulation',description:'How quickly employees become thirsty'},
  {id:'staffToilet',group:'Staff',label:'Toilet need accumulation',description:'How quickly employees need the toilet'},
  {id:'visitorStaminaDrain',group:'Visitors',label:'Stamina consumption',description:'Energy used while walking, waiting or riding'},
  {id:'visitorStaminaRecovery',group:'Visitors',label:'Stamina recovery',description:'Energy regained during rest and dining'},
  {id:'visitorHunger',group:'Visitors',label:'Hunger accumulation',description:'How quickly visitors become hungry'},
  {id:'visitorThirst',group:'Visitors',label:'Thirst accumulation',description:'How quickly visitors become thirsty'},
  {id:'visitorToilet',group:'Visitors',label:'Toilet need accumulation',description:'How quickly visitors need the toilet'}
 ].map(field=>Object.freeze({...field,min:0,max:3,step:.05,defaultValue:1})));
 function normalizeDeveloper(raw){
  return Object.fromEntries(developerFields.map(({id,min,max,step,defaultValue})=>{
   const value=Number.isFinite(raw?.[id])?Math.max(min,Math.min(max,raw[id])):defaultValue;
   return [id,Number((Math.round(value/step)*step).toFixed(2))];
  }));
 }
 function create(){
  const graphicsDefaults={quality:1,dynamicShadows:false,directionalSunlight:false,softDiffuse:true,sunIntensity:.75,ambientFill:1,sunBearing:0,reflections:0,reflectionStrength:.65,contactOcclusion:0,contactStrength:.75,groundDetail:0,modelDetail:1,smoothModels:true,immersiveDetail:1};
  const graphicsPresets={
   classic:{},performance:{quality:.75,modelDetail:0,immersiveDetail:0},balanced:{directionalSunlight:true},
   enhanced:{quality:1.5,dynamicShadows:true,directionalSunlight:true,reflections:1,contactOcclusion:2,groundDetail:2,modelDetail:2}
  };
  function graphicsPreset(name,phone=false){
   const preset=Object.hasOwn(graphicsPresets,name)?name:'classic';
   return {...graphicsDefaults,graphicsVersion:2,graphicsPresetId:preset,quality:preset==='classic'&&phone ? .75 : 1,...graphicsPresets[preset]};
  }
  function graphicsPrefs(raw){
   const saved=[1,2].includes(raw?.graphicsVersion)?raw:null;
   const bounded=(key,min,max)=>Number.isFinite(saved?.[key])?Math.max(min,Math.min(max,saved[key])):graphicsDefaults[key];
   return {
    graphicsVersion:2,graphicsPresetId:Object.hasOwn(graphicsPresets,saved?.graphicsPresetId)?saved.graphicsPresetId:'classic',
    quality:[.75,1,1.5].includes(raw?.quality)?raw.quality:1,
    dynamicShadows:raw?.dynamicShadows===true,directionalSunlight:saved?.directionalSunlight===true,
    softDiffuse:saved?.softDiffuse!==false,sunIntensity:bounded('sunIntensity',0,1.25),
    ambientFill:bounded('ambientFill',.55,1.25),sunBearing:bounded('sunBearing',-180,180),
    reflections:[1,2].includes(saved?.reflections)?saved.reflections:0,reflectionStrength:bounded('reflectionStrength',0,1),
    contactOcclusion:[1,2].includes(saved?.contactOcclusion)?saved.contactOcclusion:0,contactStrength:bounded('contactStrength',0,1),
    groundDetail:[1,2].includes(saved?.groundDetail)?saved.groundDetail:0,
    modelDetail:[0,1,2].includes(saved?.modelDetail)?saved.modelDetail:graphicsDefaults.modelDetail,
    immersiveDetail:[0,1,2,3].includes(saved?.immersiveDetail)?saved.immersiveDetail:graphicsDefaults.immersiveDetail,
    smoothModels:saved?.smoothModels!==false
   };
  }
  function prefs(raw,reduced=false){return {...graphicsPrefs(raw),developerTuning:normalizeDeveloper(raw?.developerTuning),gpuAtlasBudgetMiB:atlasBudgetMiB(raw?.gpuAtlasBudgetMiB),motion:typeof raw?.motion==='boolean'?raw.motion:!reduced,menuMotion:typeof raw?.menuMotion==='boolean'?raw.menuMotion:!reduced,pathMotion:typeof raw?.pathMotion==='boolean'?raw.pathMotion:!reduced,povHeadBob:typeof raw?.povHeadBob==='boolean'?raw.povHeadBob:!reduced,staffStatusIcons:typeof raw?.staffStatusIcons==='boolean'?raw.staffStatusIcons:true,thoughtDisplay:['always','change','hidden'].includes(raw?.thoughtDisplay)?raw.thoughtDisplay:'change'}}
  return {graphicsPreset,prefs};
 }
 return {create,ATLAS_BUDGET_OPTIONS_MIB,DEFAULT_ATLAS_BUDGET_MIB,atlasBudgetMiB,developerFields,normalizeDeveloper};
})();
if(typeof module!=='undefined')module.exports=ParkSettings;
