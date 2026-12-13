'use strict';
const ParkFacilityAudience=(()=>{
 const staffOnly=item=>item?.tags?.includes('staff-only')===true;
 const allows=(item,audience)=>staffOnly(item)===(audience==='staff');
 return {allows};
})();
if(typeof module!=='undefined')module.exports=ParkFacilityAudience;
