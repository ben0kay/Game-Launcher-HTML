'use strict';
(function(B){
// Stable slot IDs are also the atlas layout. Color is a multiplier on existing mesh tint.
const list=[
 ['concrete',.91,0,.65,1],['floor',.79,0,.42,1],['steel',.48,.64,.28,1],['rust',.88,.18,.6,1],
 ['wood',.83,0,.66,1],['light',.48,0,0,1],['stripe',.7,.08,.3,1],['grip',.85,0,.45,3],
 ['gunmetal',.36,.85,.22,4],['polymer',.72,0,.4,4],['cloth',.95,0,.55,4],['paint',.61,.25,.4,1],
 ['label',.8,0,.08,1]
].map(([name,roughness,metalness,normal,scale],id)=>Object.freeze({name,id,roughness,metalness,normal,scale}));
const ids=Object.freeze(Object.fromEntries(list.map(m=>[m.name,m.id])));
B.materialContent={list:Object.freeze(list),ids,tile:128,gutter:8,columns:4};
})(Blacksite);
