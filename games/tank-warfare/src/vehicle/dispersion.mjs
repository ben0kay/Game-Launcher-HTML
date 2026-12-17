// Fictional arcade accuracy indicator. One normalized state drives HUD and
// visual shot spread; no real-world weapon parameters.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createDispersion(){
 let value=0,kick=0;
 return {update(speed,dt){dt=clamp(dt,0,.1);kick*=Math.exp(-dt*2.8);const target=clamp(Math.abs(speed)/13.5+kick,0,1);value+=(target-value)*(1-Math.exp(-dt*(target>value?8:2.6)));return value;},
 fired(){kick=.32;},reset(){value=kick=0;},value:()=>value, radius:()=>12+40*value};
}
export function arcadeSpread(radius,viewHeight,fov){return Math.max(0,radius)/Math.max(1,viewHeight*.5)*Math.tan(fov*Math.PI/360);}
