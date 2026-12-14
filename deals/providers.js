'use strict';
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./model.js'):root.NexusDealsModel);if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusDealsProviders=api})(globalThis,function(M){
 const sources=Object.freeze([
 {id:'canadian-tire',title:'Canadian Tire',category:'Home & hardware',url:'https://www.canadiantire.ca/en/promotions/weekly-deals.html',description:'Official weekly deals'},
 {id:'best-buy-ca',title:'Best Buy Canada',category:'Electronics',url:'https://www.bestbuy.ca/en-ca/collection/shop-all-deals/16074',description:'Official top deals'},
 {id:'walmart-ca',title:'Walmart Canada',category:'Groceries & home',url:'https://www.walmart.ca/en/shop/weekly-flyer-features/6000196190101',description:'Official weekly flyer',grocery:true},
 {id:'flipp-ca',title:'Flipp',category:'Groceries & flyers',url:'https://flipp.com/en-ca/',description:'Browse local flyers',grocery:true}
 ].map(Object.freeze));
 function encodedId(id){try{return encodeURIComponent(decodeURIComponent(id))}catch{return encodeURIComponent(id)}}
 const cheapshark=Object.freeze({id:'cheapshark',region:'US',currency:'USD',documentation:'https://apidocs.cheapshark.com/',mode:'browser',async load(fetcher=fetch,now=Date.now()){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
 try{const response=await fetcher('https://www.cheapshark.com/api/1.0/deals?onSale=1&pageSize=40&sortBy=Savings',{signal:controller.signal,credentials:'omit'});if(!response.ok)throw Error('Provider HTTP '+response.status);const rows=await response.json();if(!Array.isArray(rows))throw Error('Invalid provider response');return M.active(rows.slice(0,40).filter(r=>r&&r.isOnSale==='1'&&typeof r.dealID==='string'&&r.dealID.length<=300).map(r=>({provider:'cheapshark',sourceId:r.dealID,title:r.title,url:'https://www.cheapshark.com/redirect?dealID='+encodedId(r.dealID),region:'US',currency:'USD',price:r.salePrice,regular:r.normalPrice,fetchedAt:now,category:'Gaming',retailer:'CheapShark'})),now)}finally{clearTimeout(timeout)}
 }});
 const providers=Object.freeze([cheapshark]);
 return Object.freeze({sources,providers,byId:id=>providers.find(p=>p.id===id)})
});
