'use strict';
// Owned bounds are independent from the visible world; future expansion changes owned bounds, not asset coordinates.
const HospitalLand=(function landFactory(){
 const owned=Object.freeze({x:0,y:0,w:24,h:18}),margin=24;
 const world=Object.freeze({x:-margin,y:-margin,w:owned.w+margin*2,h:owned.h+margin*2});
 const contains=(b,x,y)=>x>=b.x&&y>=b.y&&x<b.x+b.w&&y<b.y+b.h;
 const road=Object.freeze({x:10,y:18,w:4,h:24});
 const hash=(x,y,s=0)=>{let n=Math.imul(x+901,374761393)^Math.imul(y+701,668265263)^Math.imul(s+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
 const smooth=t=>t*t*(3-2*t);
 function noise(x,y,k){const a=Math.floor(x/k),b=Math.floor(y/k),u=smooth(x/k-a),v=smooth(y/k-b),n0=hash(a,b),n1=hash(a+1,b),n2=hash(a,b+1),n3=hash(a+1,b+1);return (n0+(n1-n0)*u)*(1-v)+(n2+(n3-n2)*u)*v}
 const grass=(x,y)=>.68*noise(x,y,7)+.32*noise(x+100,y-70,2.5);
 return Object.freeze({owned,world,road,contains,hash,grass});
})();
if(typeof module!=='undefined')module.exports=HospitalLand;
