'use strict';

const ParkVisitorPlay=(()=>{
 const startingMoney=50;
 function create({providers,paint}){
  const registry=new Map();
  for(const provider of providers){
   if(registry.has(provider.id))throw new Error('Duplicate immersive interaction provider: '+provider.id);
   registry.set(provider.id,provider);
  }
  let money,tickets,active=null,enabled=false,message='',previousView=null;
  const wallet={get money(){return money},spend(cost){
   if(!Number.isFinite(cost)||cost<0||cost>money)return false;
   money=Math.round((money-cost)*100)/100;
   return true;
  }};
  function reset(){
   stop();money=startingMoney;tickets=0;
  }
  function stop(){
   cancel();enabled=false;message='';previousView=null;paint(null);
  }
  function cancel(){
   if(!active)return false;
   if(!settle()){active.cancel();active=null;message='Round cancelled';}
   return true;
  }
  function offer(pose){
   let closest=null,score=.86;
   const dx=Math.sin(pose.heading)*Math.cos(pose.pitch),dz=Math.cos(pose.heading)*Math.cos(pose.pitch),dy=Math.sin(pose.pitch);
   for(const provider of registry.values()){
    for(const candidate of provider.nearby(pose)){
     const x=candidate.point.x-pose.x,z=candidate.point.z-pose.z,y=candidate.point.y-pose.y-pose.eyeHeight;
     const distance=Math.hypot(x,y,z);
     if(distance<.1||distance>4)continue;
     const angle=(dx*x+dy*y+dz*z)/distance;
     if(angle<=score)continue;
     closest={provider,candidate};score=angle;
    }
   }
   return closest;
  }
  function interact(pose){
   if(!enabled||active)return false;
   const target=offer(pose);
   if(!target)return false;
   const {provider,candidate}=target;
   const quote=provider.quote(candidate,wallet);
   if(quote.reason)return false;
   active=provider.start(candidate,wallet);
   if(active)message='';
   return !!active;
  }
  function settle(){
   const result=active?.result();
   if(!result)return false;
   tickets+=result.tickets??0;
   message=result.message;active=null;
   return true;
  }
  function update(pose){
   if(!enabled)return;
   settle();
   const target=active?null:offer(pose);
   const details=active?.view()??target?.provider.quote(target.candidate,wallet);
   const view={money,tickets,message,name:details?.name??'',price:details?.price??null,
    instructions:details?.reason??details?.instructions??'WASD to walk · Look toward a playable attraction',progress:details?.progress??null};
   if(!previousView||Object.keys(view).some(key=>view[key]!==previousView[key])){
    previousView=view;paint(view);
   }
  }
  reset();
  return {enter(){enabled=true},stop,reset,cancel,interact,update,input(action){return active?.input(action)??false},
   get position(){return active?.position??null}};
 }
 function hud({root,wallet,tickets,name,instructions,result,progress}){
  const money=new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'});
  const setText=(element,value)=>{if(element.textContent!==value)element.textContent=value};
  return view=>{
   root.hidden=!view;
   if(!view)return;
   setText(wallet,money.format(view.money));
   setText(tickets,String(view.tickets));
   setText(name,view.price===null?view.name:view.name+' · '+money.format(view.price));
   setText(instructions,view.instructions);
   setText(result,view.message);
   progress.hidden=view.progress===null;
   if(!progress.hidden&&progress.value!==view.progress)progress.value=view.progress;
  };
 }
 return {create,hud};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorPlay;
