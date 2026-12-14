'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusDealsModel=api})(globalThis,function(){
 const str=(v,n=200)=>typeof v==='string'?v.trim().slice(0,n):'';
 function https(v){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}}
 function money(v){if(typeof v!=='number'&&typeof v!=='string'||typeof v==='string'&&!/^\d+(?:\.\d+)?$/.test(v))return null;const n=Number(v);return Number.isFinite(n)&&n>=0&&n<=1000000?Math.round(n*100)/100:null}
 function normalize(raw){if(!raw||typeof raw!=='object')return null;const provider=str(raw.provider,60),sourceId=str(raw.sourceId,300),title=str(raw.title),url=https(raw.url),currency=str(raw.currency,3),region=str(raw.region,10),price=money(raw.price),regular=money(raw.regular),fetchedAt=raw.fetchedAt;
 if(!provider||!sourceId||!title||!url||!/^[A-Z]{3}$/.test(currency)||!/^[A-Z]{2}$/.test(region)||price===null||regular===null||price>regular||!Number.isFinite(fetchedAt)||fetchedAt<0||fetchedAt>8640000000000000)return null;
 const expiresAt=raw.expiresAt==null?null:raw.expiresAt;if(expiresAt!==null&&(!Number.isFinite(expiresAt)||expiresAt<0||expiresAt>8640000000000000))return null;
 return {id:provider+':'+sourceId,provider,sourceId,title,url,currency,region,price,regular,savings:regular?Math.round((regular-price)*100/regular):0,fetchedAt,expiresAt,category:str(raw.category,60),retailer:str(raw.retailer,100)};
 }
 function active(rows,now=Date.now()){const map=new Map();for(const row of rows){const d=normalize(row);if(d&&(!map.has(d.id)||map.get(d.id).fetchedAt<=d.fetchedAt))map.set(d.id,d)}return [...map.values()].filter(d=>d.expiresAt===null||d.expiresAt>now)}
 function search(rows,q,sort='savings'){q=str(q).toLowerCase();return rows.filter(d=>[d.title,d.retailer,d.category].join(' ').toLowerCase().includes(q)).sort((a,b)=>sort==='price'?a.price-b.price:sort==='title'?a.title.localeCompare(b.title):b.savings-a.savings)}
 function coupon(raw){const retailer=str(raw?.retailer,100),code=str(raw?.code,100),expiry=str(raw?.expiry,10);if(!retailer||!code)return null;if(expiry){if(!/^\d{4}-\d{2}-\d{2}$/.test(expiry))return null;const date=new Date(expiry+'T00:00:00Z');if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==expiry)return null;}return {id:JSON.stringify([retailer.toLowerCase(),code]),retailer,code,expiry}}
 function expired(c,today){return !!c.expiry&&c.expiry<today}
 return Object.freeze({normalize,active,search,coupon,expired,https})
});
