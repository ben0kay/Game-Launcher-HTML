'use strict';

const ParkInspectorServices=(()=>{
 function create({$,text,M,paint,constructionETA}){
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
   bind(on){
    for(const [key,[min,max]] of Object.entries(M.visitLimits)){
     const input=$(key);
     input.min=min;input.max=max;
     on(key,'change',({b,shop,visitors},control)=>{
      M.setVisitSetting(b,key,control.valueAsNumber);
      control.value=key==='visitCapacity'?visitors.shops.capacity(shop):visitors.shops.duration(shop);
      paint();
     });
    }
   },
   paint({shop,visitors},force){
    const {capacity,duration,queueCapacity}=visitors.shops;
    const occupied=shop.indoorGuests.length,waiting=queueCapacity(shop);
    const queue=waiting?' · '+shop.line.length+' / '+waiting+' waiting':shop.def.tables?.length?' · No queue':'';
    text('shop-occupancy',occupied+' / '+capacity(shop)+' occupied'+queue+' · '+shop.served+' served · $'+shop.revenue.toLocaleString('en-US')+' revenue');
    paintTables(shop);
    if(force){
     $('visitCapacity').max=shop.def.maxCapacity??M.visitLimits.visitCapacity[1];
     $('visitSeconds').title=shop.def.durationRange?'Default baseline '+shop.def.durationRange.map(v=>v*2).join('–')+' park minutes before guest preferences. Editing sets the baseline.':'Baseline in simulation seconds before guest preferences';
     $('visitCapacity').value=capacity(shop);
     $('visitSeconds').value=duration(shop);
    }
   },
   summary({shop,visitors,construction,operational}){
    if(construction)return 'Under construction · '+constructionETA(construction);
    if(!shop.access)return 'Face the entrance toward a path connected to the park gate';
    if(operational.down)return 'Closed';
    if(shop.indoorGuests.length>=visitors.shops.capacity(shop))
     return shop.line.length<visitors.shops.queueCapacity(shop)?'Full · Waiting area available':'Full · Visitors will choose another activity';
    return Object.keys(shop.def.effects||{}).length?'Open for service':'Open for browsing';
   }};
  const counter={id:'counter-service',matches:({i})=>!!i.service,paint(){},
   summary({b,shop,facility,construction}){
    if(construction)return 'Under construction · '+constructionETA(construction);
    if(!shop?.access)return 'Face the counter toward a path connected to the park gate';
    return '$'+M.guestPrice(b)+' per '+shop.def.unit+' · '+facility.occupied+' / '+facility.capacity+' in line · '+shop.served+' served · $'+shop.revenue+' revenue';
   }};
  const seating={id:'amenity-seating',matches:({i})=>!!i.amenity,paint(){},
   summary:({facility})=>facility?.available?facility.occupied+' / '+facility.capacity+' seated · '+facility.reserved+' on their way':'Connect the bench front to a public path'};
  return [seating,indoor,counter];
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkInspectorServices;
