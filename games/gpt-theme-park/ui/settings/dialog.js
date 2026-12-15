'use strict';
const ParkSettingsDialog=(()=>{
 const Developer=typeof ParkSettings!=='undefined'?ParkSettings:require('../../persistence/settings.js');
 function create({$,M,S,store,phone,reduced,getSettings,setSettings,getAudioSettings,applyAudioSettings,soundtrack,clearThoughts,toast,invalidate}){
  const graphicsFields={
   quality:$('quality'),immersiveDetail:$('immersive-detail'),modelDetail:$('model-detail'),smoothModels:$('smooth-models'),dynamicShadows:$('dynamic-shadows'),directionalSunlight:$('directional-sunlight'),
   softDiffuse:$('soft-diffuse'),sunIntensity:$('sun-intensity'),ambientFill:$('ambient-fill'),sunBearing:$('sun-bearing'),
   reflections:$('material-reflections'),reflectionStrength:$('reflection-strength'),
   contactOcclusion:$('contact-occlusion'),contactStrength:$('contact-strength'),groundDetail:$('ground-detail')
  };
  const graphicsPreset=$('graphics-preset'),atlasBudget=$('gpu-atlas-budget');
  const motion=$('motion'),menuMotion=$('menu-motion'),pathMotion=$('path-motion'),headBob=$('pov-head-bob'),dynamicShadows=$('dynamic-shadows'),thoughtDisplay=$('thought-display'),staffStatusIcons=$('staff-status-icons'),settingsDialog=$('settings');
  let audioEnabled,audioVolume;
  const developerRoot=$('developer-tuning-fields');
  // Render only when the Developer panel exists. The trusted static registry
  // owns labels, bounds and defaults; no additional per-frame UI work.
  const developerInputs=[];
  const developerGroups=[...new Set(Developer.developerFields.map(field=>field.group))];
  let developerGroup=developerGroups[0];
  function selectDeveloperGroup(group){
   if(!developerGroups.includes(group))return;
   developerGroup=group;
   for(const name of developerGroups){
    const button=$('developer-group-'+name),panel=$('developer-fields-'+name),selected=name===group;
    if(button){button.classList.toggle('primary',selected);button.setAttribute?.('aria-pressed',String(selected));}
    if(panel)panel.hidden=!selected;
   }
  }
  function bindDeveloper(){
   if(!developerRoot)return;
   let markup='<div class="park-dialog-tabs" role="group" aria-label="Developer categories">';
   for(const group of developerGroups)markup+='<button type="button" id="developer-group-'+group+'" aria-pressed="'+(group===developerGroup)+'" aria-controls="developer-fields-'+group+'">'+group+'</button>';
   markup+='</div>';
   for(const group of developerGroups){
    markup+='<div id="developer-fields-'+group+'" role="group" aria-label="'+group+' statistics"'+(group===developerGroup?'':' hidden')+'>';
    for(const field of Developer.developerFields.filter(field=>field.group===group)){
     markup+='<label class="setting"><span>'+field.label+'<small>'+field.description+' · <b id="developer-value-'+field.id+'">1.00×</b></small></span><input type="range" id="developer-'+field.id+'" min="'+field.min+'" max="'+field.max+'" step="'+field.step+'" value="'+field.defaultValue+'" aria-label="'+field.label+'" style="width:110px"></label>';
    }
    markup+='</div>';
   }
   developerRoot.innerHTML=markup;
   for(const group of developerGroups)$('developer-group-'+group)?.addEventListener('click',()=>selectDeveloperGroup(group));
   selectDeveloperGroup(developerGroup);
   for(const field of Developer.developerFields){
    const input=$('developer-'+field.id),value=$('developer-value-'+field.id);
    if(!input||!value)continue;
    developerInputs.push({field,input,value});
    input.addEventListener('input',()=>applySettings({developerTuning:{...getSettings().developerTuning,[field.id]:Number(input.value)}}));
   }
   $('reset-developer-group')?.addEventListener('click',()=>{
    const next={...getSettings().developerTuning};
    for(const field of Developer.developerFields)if(field.group===developerGroup)next[field.id]=field.defaultValue;
    applySettings({developerTuning:next});
   });
   $('reset-developer-tuning')?.addEventListener('click',()=>applySettings({developerTuning:Developer.normalizeDeveloper(null)}));
  }
  function syncDeveloperControls(){
   const values=getSettings().developerTuning;
   for(const {field,input,value} of developerInputs){
    const current=values?.[field.id]??field.defaultValue;
    input.value=String(current);value.textContent=current.toFixed(2)+'×';
   }
  }
  function setGraphicsDependency(id,supported,enabled){
   const row=$(id);
   row.hidden=!supported;
   row.classList.toggle('setting-inactive',!enabled);
   for(const control of row.querySelectorAll('input,select,button'))control.disabled=!supported||!enabled;
  }
  function syncGraphicsControls(){
   const settings=getSettings(),support=S.graphicsSupport;
   atlasBudget.value=String(settings.gpuAtlasBudgetMiB);
   $('shadow-setting').hidden=!support.shadows;
   $('ground-detail-setting').hidden=!support.ground;
   $('reflections-setting').hidden=!support.reflections;
   setGraphicsDependency('reflection-strength-setting',support.reflections,!!settings.reflections);
   $('contact-setting').hidden=!support.contact;
   setGraphicsDependency('contact-strength-setting',support.contact,!!settings.contactOcclusion);
   $('reflection-strength-value').textContent=Math.round(settings.reflectionStrength*100)+'%';
   $('contact-strength-value').textContent=Math.round(settings.contactStrength*100)+'%';
   $('sunlight-setting').hidden=!support.sunlight;
   setGraphicsDependency('sunlight-controls',support.sunlight,settings.directionalSunlight);
   setGraphicsDependency('sun-bearing-setting',support.sunlight||support.shadows,!!(support.sunlight&&settings.directionalSunlight||support.shadows&&settings.dynamicShadows));
   for(const [name,field] of Object.entries(graphicsFields)){
    if(field.type==='checkbox')field.checked=settings[name];
    else field.value=String(settings[name]);
   }
   $('sun-intensity-value').textContent=Math.round(settings.sunIntensity*100)+'%';
   $('ambient-fill-value').textContent=Math.round(settings.ambientFill*100)+'%';
   $('sun-bearing-value').textContent=settings.sunBearing+'°';
   const usable=name=>{
    const preset=M.graphicsPreset(name,phone.matches);
    return (!preset.directionalSunlight||support.sunlight)&&(!preset.dynamicShadows||support.shadows)&&
     (!preset.reflections||support.reflections)&&(!preset.contactOcclusion||support.contact)&&(!preset.groundDetail||support.ground);
   };
   for(const option of graphicsPreset.options)if(option.value!=='custom')option.hidden=!usable(option.value);
   graphicsPreset.value=[...new Set([settings.graphicsPresetId,'classic','performance','balanced','enhanced'])].find(name=>{
    const preset=M.graphicsPreset(name,phone.matches);
    return usable(name)&&Object.keys(graphicsFields).every(key=>settings[key]===preset[key]);
   })??'custom';
  }
  function openSettings(){
   const settings=getSettings();
   soundtrack().sync();const audioSettings=getAudioSettings();audioEnabled.checked=audioSettings.enabled;audioVolume.value=String(Math.round(audioSettings.volume*100));
   $('audio-volume-value').textContent=audioVolume.value+'%';motion.checked=settings.motion;menuMotion.checked=settings.menuMotion;
   pathMotion.checked=settings.pathMotion;headBob.checked=settings.povHeadBob;thoughtDisplay.value=settings.thoughtDisplay;if(staffStatusIcons)staffStatusIcons.checked=settings.staffStatusIcons;
   syncGraphicsControls();syncDeveloperControls();settingsDialog.showModal();invalidate();
  }
  function applySettings(overrides={}){
   const settings=getSettings(),before=settings.thoughtDisplay,beforeStaff=settings.staffStatusIcons;
   const next=M.prefs({...settings,motion:motion.checked,menuMotion:menuMotion.checked,pathMotion:pathMotion.checked,povHeadBob:headBob.checked,thoughtDisplay:thoughtDisplay.value,staffStatusIcons:staffStatusIcons?.checked??settings.staffStatusIcons,...overrides},reduced);
   setSettings(next);
   if(before!==next.thoughtDisplay)clearThoughts('visitor');
   if(beforeStaff!==next.staffStatusIcons)clearThoughts('staff');
   if(!M.write(store,M.PREF,next))toast('Settings applied for this session only');
   syncGraphicsControls();syncDeveloperControls();invalidate();
  }
  function bind(enabled,volume){
   audioEnabled=enabled;audioVolume=volume;bindDeveloper();
   for(const id of ['title-settings','park-settings'])$(id).addEventListener('click',openSettings);
   audioEnabled.addEventListener('change',applyAudioSettings);audioVolume.addEventListener('input',applyAudioSettings);
   for(const [name,field] of Object.entries(graphicsFields)){
    field.addEventListener('input',()=>applySettings({[name]:field.type==='checkbox'?field.checked:+field.value}));
   }
   graphicsPreset.addEventListener('change',()=>applySettings(M.graphicsPreset(graphicsPreset.value,phone.matches)));
   atlasBudget.addEventListener('change',()=>applySettings({gpuAtlasBudgetMiB:Number(atlasBudget.value)}));
   for(const input of [motion,menuMotion,pathMotion,headBob,thoughtDisplay,staffStatusIcons].filter(Boolean))input.addEventListener('change',()=>applySettings());
   $('done-settings').addEventListener('click',()=>{settingsDialog.close();invalidate()});
   $('reset-settings').addEventListener('click',()=>{
    audioEnabled.checked=true;audioVolume.value='55';applyAudioSettings();soundtrack().reset();
    motion.checked=!reduced;menuMotion.checked=!reduced;pathMotion.checked=!reduced;headBob.checked=!reduced;thoughtDisplay.value=M.prefs(null,reduced).thoughtDisplay;if(staffStatusIcons)staffStatusIcons.checked=M.prefs(null,reduced).staffStatusIcons;
    applySettings({...M.graphicsPreset('classic',phone.matches),gpuAtlasBudgetMiB:M.prefs(null,reduced).gpuAtlasBudgetMiB,developerTuning:Developer.normalizeDeveloper(null)});
   });
  }
  return {dialog:settingsDialog,openSettings,syncGraphicsControls,bind};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkSettingsDialog;
