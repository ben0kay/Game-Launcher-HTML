'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.StarfallRandom=factory();})(globalThis,function randomFactory(){
 function hash(seed){let h=2166136261;for(const c of String(seed)){h=Math.imul(h^c.charCodeAt(0),16777619);}return h>>>0;}
 function random(seed){let a=hash(seed);return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296;};}
 function noise(seed,x,y){const s=hash(seed);const v=(a,b)=>{let h=Math.imul(a,374761393)+Math.imul(b,668265263)+s;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295;};const i=Math.floor(x),j=Math.floor(y);let u=x-i,w=y-j;u=u*u*(3-2*u);w=w*w*(3-2*w);const a=v(i,j)*(1-u)+v(i+1,j)*u,b=v(i,j+1)*(1-u)+v(i+1,j+1)*u;return a*(1-w)+b*w;}
 return {hash,random,noise};
});
