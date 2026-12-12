'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park'),app=fs.readFileSync(path.join(dir,'app.js'),'utf8'),html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const source=app.slice(app.indexOf(' function setGraphicsDependency('),app.indexOf(' const settingsTabs='));
const rows={},fields={};
for(const id of ['shadow-setting','ground-detail-setting','reflections-setting','reflection-strength-setting','contact-setting','contact-strength-setting','sunlight-setting','sunlight-controls','sun-bearing-setting','reflection-strength-value','contact-strength-value','sun-intensity-value','ambient-fill-value','sun-bearing-value']){
 const controls=[{disabled:false,value:'.75'}];rows[id]={hidden:false,dim:false,controls,classList:{toggle(k,v){rows[id].dim=v}},querySelectorAll:()=>controls};
}
const settings={directionalSunlight:false,dynamicShadows:false,reflections:0,contactOcclusion:0,sunIntensity:.75,ambientFill:.75,sunBearing:0,reflectionStrength:.65,contactStrength:.75};
const S={graphicsSupport:{sunlight:true,shadows:true,reflections:true,contact:true,ground:true}},graphicsPreset={options:[]},M={graphicsPreset:()=>({})},phone={matches:false};
const sync=new Function('$','S','settings','graphicsFields','graphicsPreset','M','phone',source+';return syncGraphicsControls') (id=>rows[id],S,settings,fields,graphicsPreset,M,phone);
const deps=['sunlight-controls','sun-bearing-setting','reflection-strength-setting','contact-strength-setting'];
sync();for(const id of deps){assert(!rows[id].hidden,id);assert(rows[id].dim);assert(rows[id].controls[0].disabled);assert.equal(rows[id].controls[0].value,'.75');assert(!html.includes('id="'+id+'" hidden'))}
settings.dynamicShadows=true;sync();assert(!rows['sun-bearing-setting'].controls[0].disabled);assert(rows['sunlight-controls'].controls[0].disabled);
settings.directionalSunlight=true;settings.reflections=2;settings.contactOcclusion=2;sync();for(const id of deps){assert(!rows[id].hidden);assert(!rows[id].dim);assert(!rows[id].controls[0].disabled)}
settings.directionalSunlight=false;settings.dynamicShadows=false;sync();assert(!rows['sunlight-controls'].hidden);assert(rows['sunlight-controls'].controls[0].disabled);
S.graphicsSupport.sunlight=false;S.graphicsSupport.shadows=false;sync();assert(rows['sunlight-controls'].hidden);assert(rows['sun-bearing-setting'].hidden);
console.log('Graphics dependencies retain layout and values, disable correctly and preserve capability checks.');
