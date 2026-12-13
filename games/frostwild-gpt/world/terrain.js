'use strict';
(function(F){
 const {clamp,config}=F;
 function hash(x,z){
  let n=Math.imul(x,374761393)+Math.imul(z,668265263);
  n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/4294967295;
 }
 function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z);
  let u=x-i,v=z-j;
  u=u*u*(3-2*u);v=v*v*(3-2*v);
  return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;
 }
 function trail(z){return 4*Math.sin(z*.043)+2*Math.sin(z*.085);}
 function smooth(a,b,v){const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);}
 // Rare regional peaks, blended into the original rolling terrain; preserve the spawn valley.
 function mountain(x,z){
  const fade=smooth(145,290,Math.hypot(x-config.spawn.x,z-config.spawn.z));
  const region=smooth(.60,.88,noise(x*.0036+41,z*.0036-17));
  if(fade===0||region===0)return 0;
  const ridge=1-Math.abs(2*noise(x*.0105-8,z*.0105+32)-1);
  return fade*region*(38+102*ridge*ridge+22*noise(x*.027+12,z*.027-28));
 }
 function height(x,z){
  const n=(noise(x*.025,z*.025)-.5)*9+(noise(x*.095,z*.095)-.5)*2.1+(noise(x*.23,z*.23)-.5)*.45;
  const edge=clamp((Math.max(Math.abs(x),Math.abs(z))-config.size*.40)/(config.size*.10),0,1);
  const regional=clamp((Math.hypot(x,z)-110)/180,0,1)*(noise(x*.004+8,z*.004)-.5)*30;
  return n+regional+edge*edge*(9+noise(x*.04+20,z*.04)*16)+mountain(x,z);
 }
 function slope(x,z){return Math.hypot(height(x-1,z)-height(x+1,z),height(x,z-1)-height(x,z+1))/2;}
 function biome(x,z,h=height(x,z),grade=slope(x,z)){
  const variation=noise(x*.08+6,z*.08-9);
  return {rock:smooth(.36,.98,grade+(variation-.5)*.14),snow:smooth(28,76,h+(variation-.5)*12)*(1-.72*smooth(.78,1.55,grade))};
 }
 function surface(x,z,h=height(x,z),grade=slope(x,z)){
  const p=Math.abs(x-trail(z)),snow=clamp((noise(x*.13+3,z*.13)-.34)*2.4,0,1)*(1-.86*Math.exp(-p*p/7));
  const m=noise(x*.6,z*.6);
  const base=[.23+.48*snow+.06*m,.26+.49*snow+.045*m,.21+.57*snow+.04*m],alpine=biome(x,z,h,grade);
  const stone=[.34+.12*m,.35+.11*m,.36+.10*m],ice=[.79+.08*m,.85+.06*m,.89+.05*m];
  return base.map((v,i)=>{const r=v+(stone[i]-v)*alpine.rock;return r+(ice[i]-r)*alpine.snow;});
 }
 // Same two triangles used by the terrain mesh: contact height cannot diverge from the drawn ground.
 function ground(x,z){
  const s=config.step,ix=Math.floor(x/s)*s,iz=Math.floor(z/s)*s,u=(x-ix)/s,v=(z-iz)/s;
  const a=height(ix,iz),b=height(ix+s,iz),c=height(ix,iz+s),d=height(ix+s,iz+s);
  return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
 }
 F.terrain={hash,noise,trail,height,surface,ground,mountain,slope,biome};
})(globalThis.Frost);
