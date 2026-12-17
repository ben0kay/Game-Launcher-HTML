// Renderer-independent, continuous world-space habitat values. Share these
// between terrain colour, grass scatter and future vegetation consumers.
const hash=(x,z,seed)=>{let n=Math.imul(x,374761393)+Math.imul(z,668265263)+Math.imul(seed,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
export function field(x,z,seed=817){
 const i=Math.floor(x),j=Math.floor(z);let a=x-i,b=z-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
 return (hash(i,j,seed)*(1-a)+hash(i+1,j,seed)*a)*(1-b)+(hash(i,j+1,seed)*(1-a)+hash(i+1,j+1,seed)*a)*b;
}
export function meadowHabitat(x,z){
 const broad=field(x*.036,z*.036,817),patch=field(x*.18,z*.18,819),small=field(x*.52,z*.52,821);
 const moisture=broad*.54+patch*.32+small*.14;
 const t=Math.max(0,Math.min(1,(moisture-.22)/.53));
 const density=.23+.77*t*t*(3-2*t);
 const dryness=Math.max(0,Math.min(1,1-moisture));
 return {density,dryness};
}
