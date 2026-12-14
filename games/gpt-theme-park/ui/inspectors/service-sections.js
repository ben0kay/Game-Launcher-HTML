'use strict';

const ParkInspectorServices=(()=>{
 function create({$,text,M,paint,constructionETA,registerContext}){
  registerContext('shop',({i,key,visitors})=>i.service?visitors.shops.shops.get(key):undefined);
  registerContext('facility',({i,key,visitors})=>i.service||i.amenity?visitors.facilities.get(key):null);
  let tableDefinition,capacityByTable,occupancyByTable;
  function paintTables(shop){
   const tables=$('shop-tables');
   tables.hidden=!shop.def.tables?.length;
   if(tables.hidden)return;
   if(tableDefinition!==shop.def){
    tableDefinition=shop.def;
    capacityByTable=new Uint16Array(shop.def.tables.length);
    occupancyByTable=new Uint16Array(shop.def.tables.length);
    for(const slot of shop.def.slots)capacityByTable[slot.table]++;
   }
   occupancyByTable.fill(0);
   for(const guest of shop.indoorGuests){
    if(guest.shopSeat!=null)occupancyByTable[shop.def.slots[guest.shopSeat].table]++;
   }
   let summary='';
   for(let i=0;i<capacityByTable.length;i++){
    summary+=(i?' · ':'')+'Table '+(i+1)+' '+occupancyByTable[i]+'/'+capacityByTable[i];
   }
   text('shop-tables',summary);
  }
  const indoor={id:'indoor-service',root:'shop-visit-controls',matches:({i,shop})=>!!i.service?.indoor&&!!shop,
   paint({shop,visitors}){
    const {capacity,queueCapacity}=visitors.shops;
    const occupied=shop.indoorGuests.length,waiting=queueCapacity(shop);
    const queue=waiting?' · '+shop.line.length+' / '+waiting+' waiting':shop.def.tables?.length?' · No queue':'';
    const session=shop.def.pairedPlay?' · '+visitors.shops.pairedStatus(shop):'';
    text('shop-occupancy',occupied+' / '+capacity(shop)+' occupied'+session+queue+' · '+shop.served+(shop.def.recreation?' visits · $':' served · $')+shop.revenue.toLocaleString('en-US')+' revenue');
    paintTables(shop);
   },
   summary({shop,visitors,construction,operational}){
    if(construction)return 'Under construction · '+constructionETA(construction);
    if(!shop.access)return 'Face the entrance toward a path connected to the park gate';
    if(operational.down)return 'Closed';
    if(shop.def.pairedPlay)return visitors.shops.pairedStatus(shop)+' · 2 players per session';
    if(shop.indoorGuests.length>=visitors.shops.capacity(shop))
     return shop.line.length<visitors.shops.queueCapacity(shop)?'Full · Waiting area available':'Full · Visitors will choose another activity';
    return shop.def.recreation?'Open for visits':Object.keys(shop.def.effects||{}).length?'Open for service':'Open for browsing';
   }};
  const counter={id:'counter-service',matches:({i})=>!!i.service,paint(){},
   summary({b,shop,facility,construction}){
    if(construction)return 'Under construction · '+constructionETA(construction);
    if(!shop?.access)return 'Face the counter toward a path connected to the park gate';
    return '$'+M.guestPrice(b)+' per '+shop.def.unit+' · '+facility.occupied+' / '+facility.capacity+' in line · '+shop.served+' served · $'+shop.revenue+' revenue';
   }};
  const seating={id:'amenity-seating',matches:({i})=>!!i.amenity,paint(){},
   summary:({facility})=>facility?.available?facility.occupied+' / '+facility.capacity+' seated · '+facility.reserved+' on their way':'Connect the bench front to a public path'};
  const waste={id:'waste-disposal',root:'bin-waste-controls',matches:({i})=>!!i.wasteDisposal,
   paint({b,visitors}){
    const info=visitors.bins?.inspect(b),meter=$('bin-fill-meter'),label=info?info.fill+' / '+info.capacity+' units':'—';
    text('bin-fill',label);text('bin-remaining',info?info.remaining+' units remaining · '+(info.full?'Full — requires emptying':info.available?'Available for disposal':'Not accessible'):'Awaiting waste service');
    const percent=info&&info.capacity>0?Math.max(0,Math.min(100,100*info.fill/info.capacity)):0,width=percent+'%';
     const level=info?.full||percent>=100?'full':percent>=75?'warning':'normal';
     if(meter.dataset.level!==level)meter.dataset.level=level;
    if(meter.style.width!==width)meter.style.width=width;
    meter.parentElement.setAttribute('aria-valuenow',String(percent));
    meter.parentElement.setAttribute('aria-valuetext',label);
   }};
  return [seating,indoor,counter,waste];
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkInspectorServices;
