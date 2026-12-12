'use strict';
const ParkAssetRegistry=(()=>{
 const categories={
  paths:{title:'Paths',icon:'path'},
  rides:{title:'Rides',icon:'wheel',defaultGroup:'gentle',groups:[
   {key:'scenic',title:'Scenic',symbol:'ride-scenic'},
   {key:'thrill',title:'Thrill',symbol:'ride-thrill'},
   {key:'gentle',title:'Gentle',symbol:'i-wheel'},
   {key:'children',title:'Children',symbol:'i-play-area'}
  ]},
  attractions:{title:'Attractions',icon:'attractions',defaultGroup:'carnival',groups:[
   {key:'carnival',title:'Carnival',symbol:'i-carnival'},
   {key:'shows',title:'Shows',symbol:'attraction-shows',future:['Theatre','Magic show','Musical']},
   {key:'exhibitions',title:'Exhibitions',symbol:'attraction-exhibitions',future:['Museum','Science centre','Aquarium']},
   {key:'experiences',title:'Experiences',symbol:'attraction-experiences',future:['Hedge maze','Gardens']},
   {key:'events',title:'Events',symbol:'attraction-events',future:['Parade','Fireworks']},
   {key:'sports',title:'Sports',symbol:'attraction-sports',future:['Crazy golf','Rock climbing','Bowling']}
  ]},
  shops:{title:'Shops',icon:'shop',defaultGroup:'food',groups:[
   {key:'food',title:'Food',symbol:'shop-food'},
   {key:'drink',title:'Drink',symbol:'shop-drink'},
   {key:'sweet',title:'Sweets',symbol:'shop-sweet'},
   {key:'clothing',title:'Clothing',symbol:'shop-clothing'},
   {key:'gifts',title:'Gifts',symbol:'shop-gifts'},
   {key:'photoshops',title:'Photo Shops',symbol:'shop-photo'},
   {key:'premium_luxury',title:'Premium Luxury',symbol:'shop-premium'}
  ]},
  scenery:{title:'Scenery',icon:'tree',defaultGroup:'trees',groups:[
   {key:'trees',title:'Trees',icon:'tree'},
   {key:'flowers',title:'Flowers',icon:'flower'},
   {key:'shrubs',title:'Shrubs',icon:'shrubs'},
   {key:'furniture',title:'Furniture',icon:'bench'},
   {key:'lighting',title:'Lighting',icon:'lighting',future:['Ground lights','String lights']},
   {key:'water',title:'Water',icon:'water',future:['Waterfall','Reflecting pool']},
   {key:'fences',title:'Fences & Walls',icon:'fences',future:['Wooden fence','Iron railing','Stone wall']},
   {key:'structures',title:'Structures',icon:'structures',future:['Pergola','Archway','Pavilion']},
   {key:'decor',title:'Decor',icon:'decor',future:['Decorative rocks','Flagpole']},
   {key:'theming',title:'Theming',icon:'theming',future:['Pirate props','Medieval props','Sci-fi props']}
  ]},
  facilities:{title:'Facilities',icon:'facility',defaultGroup:'staff',groups:[
   {key:'staff',title:'Staff',symbol:'i-staff',future:['Information booth']},
   {key:'hygiene',title:'Hygiene',symbol:'facility-hygiene',future:['Showers']},
   {key:'medical',title:'Medical',symbol:'facility-medical',future:['First aid stall','Medical building']},
   {key:'waste',title:'Waste',symbol:'facility-waste',future:['Recycling building']},
   {key:'utilities',title:'Utilities',symbol:'facility-utilities',future:['Power','Water']},
   {key:'security',title:'Security',symbol:'facility-security',future:['CCTV station','Security cameras']}
  ]},
  manage:{title:'Park management',icon:'chart',future:['Finances','Guest thoughts','Park rating']}
 };
 const assetCategories=new Set([...Object.keys(categories).filter(key=>key!=='facilities'),'staff','play','carnival']);
 const capabilityValidators={
  placement:value=>['publicPath','queuePath','landPurchase','scenery'].includes(value),
  paving:value=>value==='plaza',
  access:value=>['publicFrontage','plazaFrontage'].includes(value),
  maintenance:value=>value==='condition',
  model:value=>['parkBench','shadeTree','flowerBed','lemonadeKiosk','universalToilet'].includes(value),
  catalogueArt:value=>typeof value==='string'&&/^art-[a-z][a-z0-9_]*$/.test(value)
 };
 // Resolve once at registration. Explicit overrides win; rule order is priority.
 const placementDefaults=Object.freeze({tags:Object.freeze({nature:'grow'}),categories:Object.freeze({})});
 function resolvePlacementEffect(item){
  if(item.placementEffect!==undefined){
   if(!['none','grow'].includes(item.placementEffect)||item.placementEffect==='grow'&&item.cat!=='scenery')
    throw new Error('Invalid placement effect for '+item.id);
   return item.placementEffect;
  }
  // Only lightweight scenery participates; operational construction remains separate.
  if(item.cat!=='scenery')return undefined;
  for(const [tag,effect] of Object.entries(placementDefaults.tags))if(item.tags?.includes(tag))return effect;
  return placementDefaults.categories[item.cat];
 }
 function create(definitions){
  const items=Object.create(null),members=new Map();
  for(const item of definitions){
   const {id,cat,w,h,catalogueOrder,catalogueGroup,catalogueCategory=cat,capabilities={}}=item;
   if(typeof id!=='string'||!/^[a-z][a-z0-9_]*$/.test(id))throw new Error('Invalid asset ID: '+id);
   if(Object.hasOwn(items,id))throw new Error('Duplicate asset ID: '+id);
   if(![w,h].every(n=>Number.isSafeInteger(n)&&n>0))throw new Error('Invalid footprint for '+id);
   if(item.description!==undefined&&(typeof item.description!=='string'||!item.description.trim()||item.description.length>240))throw new Error('Invalid description for '+id);
   if(item.height!==undefined&&(!Number.isFinite(item.height)||item.height<=0))throw new Error('Invalid height for '+id);
   if(!assetCategories.has(cat))throw new Error('Unknown category for '+id+': '+cat);
   for(const [name,value] of Object.entries(capabilities)){
    if(!Object.hasOwn(capabilityValidators,name))throw new Error('Unknown capability for '+id+': '+name);
    if(!capabilityValidators[name](value))throw new Error('Invalid capability for '+id+': '+name);
   }
   if(item.researchPosts!==undefined&&(!Number.isInteger(item.researchPosts)||item.researchPosts<1||item.researchPosts>8||capabilities.access!=='publicFrontage'))throw new Error('Invalid research posts for '+id);
   const placementEffect=resolvePlacementEffect(item);
   items[id]=placementEffect===undefined||placementEffect===item.placementEffect?item:{...item,placementEffect};
   if(catalogueOrder===undefined&&catalogueGroup===undefined)continue; // Save-only asset.
   if(!Number.isSafeInteger(catalogueOrder)||catalogueOrder<0)throw new Error('Invalid catalogue order for '+id);
   if(!Object.hasOwn(categories,catalogueCategory))throw new Error('Unknown catalogue category for '+id+': '+catalogueCategory);
   const groups=categories[catalogueCategory].groups;
   if(groups?!groups.some(group=>group.key===catalogueGroup):catalogueGroup!==undefined)
    throw new Error('Unknown catalogue group for '+id+': '+catalogueGroup);
   if(!members.has(catalogueCategory))members.set(catalogueCategory,[]);
   members.get(catalogueCategory).push(item);
  }

  const catalogue={};
  for(const [key,{groups,...category}] of Object.entries(categories)){
   const ordered=(members.get(key)??[]).sort((a,b)=>a.catalogueOrder-b.catalogueOrder);
   if(groups){
    const groupEntries=groups.map(group=>({...group,ids:ordered.filter(item=>item.catalogueGroup===group.key).map(item=>item.id)}));
    const {defaultGroup,...label}=category;
    catalogue[key]={...label,ids:groupEntries.flatMap(group=>group.ids),groups:groupEntries};
    if(defaultGroup)catalogue[key].defaultGroup=defaultGroup;
   }else{
    catalogue[key]={...category,ids:ordered.map(item=>item.id)};
   }
  }
  return {items,catalogue};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkAssetRegistry;
