'use strict';
// Shared category catalogue; preserve existing animal IDs.
(function(root){
 const animals=typeof module==='object'&&module.exports?require('./animals.js'):root.AnimalFriends;
 const car={"id":"car","name":"Car","call":"Vroom!","color":"#dceeff","recording":{"ogg":"https://upload.wikimedia.org/wikipedia/commons/3/38/Open_Corsa_E_model_2014_engine_startup_sound.ogg","mp3":"https://upload.wikimedia.org/wikipedia/commons/transcoded/3/38/Open_Corsa_E_model_2014_engine_startup_sound.ogg/Open_Corsa_E_model_2014_engine_startup_sound.ogg/Open_Corsa_E_model_2014_engine_startup_sound.ogg.mp3","source":"https://commons.wikimedia.org/wiki/File:Open_Corsa_E_model_2014_engine_startup_sound.ogg","author":"MKFI","license":"https://en.wikipedia.org/wiki/Public_domain"},"art":"<svg viewBox=\"0 0 160 120\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><ellipse cx=\"80\" cy=\"103\" rx=\"67\" ry=\"6\" fill=\"#375b72\" opacity=\".16\"/><g stroke=\"#30495c\" stroke-width=\"2.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M14 70q0-9 13-13l20-4 15-23q5-5 12-5h24q7 0 12 6l17 24 15 7q7 4 7 13v15H13Z\" fill=\"#e57858\"/><path d=\"M53 53l14-21h16v22Zm36-21h9q5 0 9 6l11 16H89Z\" fill=\"#d9f3ff\"/><path d=\"M16 70h13v9H14M132 67h16v9h-16\" fill=\"#fff4b8\"/><path d=\"M83 57v27m10-22h11\" fill=\"none\"/><circle cx=\"44\" cy=\"89\" r=\"15\" fill=\"#344751\"/><circle cx=\"119\" cy=\"89\" r=\"15\" fill=\"#344751\"/><circle cx=\"44\" cy=\"89\" r=\"6.5\" fill=\"#dce6e8\"/><circle cx=\"119\" cy=\"89\" r=\"6.5\" fill=\"#dce6e8\"/></g></svg>"};
 const categories=[
  {id:'animals',name:'Animals',prompt:'Tap an animal!',color:'#e2f4d2',art:animals.find(x=>x.id==='dog').art,items:animals},
  {id:'machinery',name:'Machinery',prompt:'Tap a machine!',color:'#dceeff',art:car.art,items:[car]}
 ];
 if(typeof module==='object'&&module.exports)module.exports=categories;else root.SoundFriendsCategories=categories;
})(typeof globalThis==='object'?globalThis:this);
