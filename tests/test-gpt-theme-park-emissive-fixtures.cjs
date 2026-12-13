'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.resolve(__dirname,'../games/gpt-theme-park');
const requirePark=file=>require(path.join(root,file));
const Geometry=requirePark('assets/models/geometry.js');
const Lighting=requirePark('rendering/lighting.js');
const Model=requirePark('model.js');
const values=new Map();
const gl={uniform1f:(key,value)=>values.set(key,value),uniform3f(){},uniform4f(){},clearColor(){}};
const lighting=Lighting.create(gl,{uFixtureGlow:'fixtureGlow'},{ground:false});
for(const [menu,time,expected] of [[false,720,0],[false,1170,.48],[false,1260,1],[true,1260,0]]){
 lighting.apply(menu,time,{},true,800,45);
 assert.equal(values.get('fixtureGlow'),expected);
}
values.clear();
lighting.apply(false,1260,{},false,800,45);
assert(!values.has('fixtureGlow'));

const context=vm.createContext({ParkSceneryTools:requirePark('assets/models/scenery-tools.js')});
for(const file of ['decor.js','simulation/facilities/shops.js']){
 vm.runInContext(fs.readFileSync(path.join(root,'assets/models',file),'utf8'),context);
}
let vertices=[];
const geometry=Geometry.create(()=>vertices);
const fixtures=vm.runInContext('({decor:ParkDecorModels.create,shops:ParkShopModels.create})',context);
const decor=fixtures.decor(geometry,context.ParkSceneryTools);
const shops=fixtures.shops(geometry,Model);
for(const build of [()=>decor.lamp(0,0),()=>decor.variants.lantern('lantern',0,0),()=>decor.variants.tall_lamp('tall_lamp',0,0),()=>shops.models.lemonadeKiosk.build({x:0,z:0})]){
 vertices=[];
 build();
 const ids=new Set();
 for(let i=9;i<vertices.length;i+=10)ids.add(Math.floor(vertices[i]/2));
 assert(ids.has(Geometry.materials.emissive.id));
 assert(ids.size>1,'only the fixture surface should emit');
}
console.log('Lamp and lemonade fixture materials, day/dusk/night glow and shader fallback verified.');
