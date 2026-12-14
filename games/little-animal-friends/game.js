'use strict';
(function(){
 const byId=id=>document.getElementById(id),menu=byId('menu'),play=byId('play'),grid=byId('animals'),message=byId('message'),start=byId('start'),home=byId('home'),sound=byId('sound'),audio=window.AnimalFriendsAudio,animals=window.AnimalFriends;
 let selected=null;
 byId('menu-art').innerHTML=[animals[0],animals[4],animals[2]].map(a=>a.art).join('');
 function select(animal,button){if(selected)selected.classList.remove('active');selected=button;button.classList.remove('active');void button.offsetWidth;button.classList.add('active');message.textContent=animal.name+' — '+animal.call;audio.play(animal,()=>{if(selected===button)message.textContent=animal.name+' — sound unavailable';});}
 for(const animal of animals){const button=document.createElement('button');button.type='button';button.className='animal';button.dataset.animal=animal.id;button.style.setProperty('--tile',animal.color);button.innerHTML=animal.art;const label=document.createElement('span');label.textContent=animal.name;button.append(label);button.addEventListener('click',()=>select(animal,button));grid.append(button);}
 start.addEventListener('click',()=>{audio.prepare(animals);menu.hidden=true;play.hidden=false;message.textContent='Tap an animal!';home.focus({preventScroll:true});});
 home.addEventListener('click',()=>{audio.stop();if(selected)selected.classList.remove('active');selected=null;play.hidden=true;menu.hidden=false;start.focus({preventScroll:true});});
 sound.addEventListener('click',()=>{audio.setMuted(!audio.muted);sound.textContent=audio.muted?'♪ Sound off':'♪ Sound on';sound.setAttribute('aria-pressed',String(audio.muted));sound.setAttribute('aria-label',audio.muted?'Unmute sound':'Mute sound');});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stop();});window.addEventListener('pagehide',()=>audio.stop());
})();
