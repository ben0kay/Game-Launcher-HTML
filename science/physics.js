'use strict';
const LabPhysics=(()=>{
 const planets=[['Mercury',.387,87.97,2439.7,3.7,'#c8b8a4'],['Venus',.723,224.7,6051.8,8.87,'#e6c487'],['Earth',1,365.256,6371,9.81,'#65b8e9'],['Mars',1.524,686.98,3389.5,3.71,'#e88c65'],['Jupiter',5.203,4332.59,69911,24.79,'#d6b395'],['Saturn',9.537,10759.2,58232,10.44,'#e5d29b'],['Uranus',19.191,30688.5,25362,8.69,'#91d9dc'],['Neptune',30.069,60182,24622,11.15,'#7f95e7']].map(([name,au,days,radius,g,color])=>({name,au,days,radius,g,color}));
 const G=6.67430e-11,EARTH_MASS=5.9722e24,EARTH_RADIUS=6371000;
 function orbitParameters(altKm,speedFactor){const r=EARTH_RADIUS+altKm*1000,mu=G*EARTH_MASS,vCirc=Math.sqrt(mu/r),v=vCirc*speedFactor,energy=v*v/2-mu/r,a=energy<0?-mu/(2*energy):Infinity,e=Math.abs(speedFactor*speedFactor-1),period=Number.isFinite(a)?2*Math.PI*Math.sqrt(a*a*a/mu):Infinity;return {r,mu,v,vCirc,escape:Math.sqrt(2)*vCirc,a,e,period,peri:Number.isFinite(a)?a*(1-e):r,apo:Number.isFinite(a)?a*(1+e):Infinity}}
 function stepOrbit(s,mu,dt){const r=Math.hypot(s.x,s.y),k=-mu/(r*r*r),ax=s.x*k,ay=s.y*k,x=s.x+s.vx*dt+.5*ax*dt*dt,y=s.y+s.vy*dt+.5*ay*dt*dt,r2=Math.hypot(x,y),k2=-mu/(r2*r2*r2);return {x,y,vx:s.vx+.5*(ax+x*k2)*dt,vy:s.vy+.5*(ay+y*k2)*dt}}
 function fall(g,h,t){const impact=Math.sqrt(2*h/g),elapsed=Math.min(Math.max(t,0),impact);return {time:elapsed,height:Math.max(0,h-.5*g*elapsed*elapsed),speed:g*elapsed,impact,done:t>=impact}}
 return {planets,G,EARTH_MASS,EARTH_RADIUS,orbitParameters,stepOrbit,fall};
})();
if(typeof module!=='undefined')module.exports=LabPhysics;
