'use strict';
// Feature definitions are trusted local code. Serialized instances contain data only.
// Height and surface hooks are shared by every preview; no feature types are enabled yet.
const TerrainFeatures=(()=>{
 const definitions=new Map(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function register(type,definition){if(!/^[a-z][a-z0-9-]{0,47}$/.test(type)||definitions.has(type)||!definition||typeof definition!=='object')throw Error('Invalid or duplicate terrain feature type');for(const k of ['heightDelta','paint'])if(definition[k]!=null&&typeof definition[k]!=='function')throw Error('Invalid feature hook');definitions.set(type,Object.freeze({...definition}))}
 function sanitize(list){if(!Array.isArray(list))return [];const result=[],ids=new Set();for(const x of list.slice(0,64)){if(!x||!definitions.has(x.type)||typeof x.id!=='string'||!x.id||ids.has(x.id)||![x.u,x.v,x.radius,x.strength].every(Number.isFinite))continue;ids.add(x.id);result.push({id:x.id.slice(0,100),type:x.type,u:clamp(x.u,0,1),v:clamp(x.v,0,1),radius:clamp(x.radius,.005,.5),strength:clamp(x.strength,0,1)})}return result}
 function context(instance,u,v){const dx=u-instance.u,dz=v-instance.v,d=Math.hypot(dx,dz)/instance.radius;if(d>=1)return null;const a=1-d;return {instance,u,v,dx,dz,distance:d,weight:a*a*(3-2*a)*instance.strength}}
 function height(list,u,v,h){for(const instance of list){const hook=definitions.get(instance.type)?.heightDelta,c=hook&&context(instance,u,v);if(!c)continue;const delta=hook({...c,height:h});if(Number.isFinite(delta))h=Math.max(0,h+delta*c.weight)}return h}
 function paint(list,u,v,h,slope,color){let out=color;for(const instance of list){const hook=definitions.get(instance.type)?.paint,c=hook&&context(instance,u,v);if(!c)continue;const next=hook({...c,height:h,slope,color:out.slice()});if(Array.isArray(next)&&next.length===3&&next.every(Number.isFinite))out=out.map((x,i)=>clamp(x+(next[i]-x)*c.weight,0,255))}return out}
 return {register,sanitize,height,paint,types:()=>[...definitions.keys()]};
})();
if(typeof module!=='undefined')module.exports=TerrainFeatures;
