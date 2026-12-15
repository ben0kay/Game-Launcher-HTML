'use strict';
(function(){
 const byId=id=>document.getElementById(id),menu=byId('menu'),play=byId('play'),grid=byId('animals'),message=byId('message'),categoryGrid=byId('categories'),home=byId('home'),sound=byId('sound'),audio=window.AnimalFriendsAudio,categories=window.SoundFriendsCategories;
 let selected=null,lastCategoryButton=null;
 function makeTile(item,action,category=false){
  const button=document.createElement('button');button.type='button';button.className=category?'animal category-tile':'animal';button.dataset[category?'category':'item']=item.id;button.style.setProperty('--tile',item.color);button.innerHTML=item.art;
  const label=document.createElement('span');label.textContent=item.name;button.append(label);button.addEventListener('click',()=>action(item,button));return button;
 }
 function select(item,button){if(selected)selected.classList.remove('active');selected=button;button.classList.remove('active');void button.offsetWidth;button.classList.add('active');message.textContent=item.name+' — '+item.call;audio.play(item,()=>{if(selected===button)message.textContent=item.name+' — sound unavailable';});}
 function openCategory(category,button){audio.stop();selected=null;lastCategoryButton=button;grid.replaceChildren(...category.items.map(item=>makeTile(item,select)));byId('play-title').textContent=category.name;message.textContent=category.prompt;audio.prepare(category.items);menu.hidden=true;play.hidden=false;home.focus({preventScroll:true});}
 categoryGrid.replaceChildren(...categories.map(category=>makeTile(category,openCategory,true)));
 home.addEventListener('click',()=>{audio.stop();selected=null;grid.replaceChildren();play.hidden=true;menu.hidden=false;lastCategoryButton?.focus({preventScroll:true});});
 sound.addEventListener('click',()=>{audio.setMuted(!audio.muted);sound.textContent=audio.muted?'♪ Sound off':'♪ Sound on';sound.setAttribute('aria-pressed',String(audio.muted));sound.setAttribute('aria-label',audio.muted?'Unmute sound':'Mute sound');});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stop();});window.addEventListener('pagehide',()=>audio.stop());
})();
