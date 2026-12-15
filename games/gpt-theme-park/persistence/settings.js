'use strict';
const ParkSettings=(function(){
 const ATLAS_BUDGET_OPTIONS_MIB=Object.freeze([64,96,128,192,256,512,1024]),DEFAULT_ATLAS_BUDGET_MIB=256;
 const atlasBudgetMiB=value=>ATLAS_BUDGET_OPTIONS_MIB.includes(value)?value:DEFAULT_ATLAS_BUDGET_MIB;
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
  function prefs(raw,reduced=false){return {...graphicsPrefs(raw),gpuAtlasBudgetMiB:atlasBudgetMiB(raw?.gpuAtlasBudgetMiB),motion:typeof raw?.motion==='boolean'?raw.motion:!reduced,menuMotion:typeof raw?.menuMotion==='boolean'?raw.menuMotion:!reduced,pathMotion:typeof raw?.pathMotion==='boolean'?raw.pathMotion:!reduced,povHeadBob:typeof raw?.povHeadBob==='boolean'?raw.povHeadBob:!reduced,staffStatusIcons:typeof raw?.staffStatusIcons==='boolean'?raw.staffStatusIcons:true,thoughtDisplay:['always','change','hidden'].includes(raw?.thoughtDisplay)?raw.thoughtDisplay:'change'}}
  return {graphicsPreset,prefs};
 }
 return {create,ATLAS_BUDGET_OPTIONS_MIB,DEFAULT_ATLAS_BUDGET_MIB,atlasBudgetMiB};
})();
if(typeof module!=='undefined')module.exports=ParkSettings;
