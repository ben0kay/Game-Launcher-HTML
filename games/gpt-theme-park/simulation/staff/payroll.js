'use strict';
// Single park-wide prepaid fractional wage ledger; cash charges are whole dollars.
const ParkPayroll=(()=>{
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js');
 const minutesPerDay=1440,max=Number.MAX_SAFE_INTEGER;
 function normalize(raw){
  if(raw===undefined)return undefined;
  if(!raw||!Number.isSafeInteger(raw.paid)||raw.paid<0||!Number.isFinite(raw.credit)||raw.credit<0||raw.credit>=1||raw.credit>raw.paid||typeof raw.suspended!=='boolean')return null;
  return {paid:raw.paid,credit:raw.credit,suspended:raw.suspended};
 }
 function daily(role,stars){
  const amount=role?.wages?.[stars-1];
  if(!Number.isSafeInteger(amount)||amount<=0)throw new TypeError('Missing staff wage for '+role?.id+' / '+stars);
  return amount;
 }
 function create(park){
  let rate=0;
  function setDaily(total){
   if(!Number.isSafeInteger(total)||total<0)throw new TypeError('Invalid payroll rate');
   rate=total;if(!rate&&park.payroll)park.payroll.suspended=false;
  }
  function advance(minutes){
   if(!Number.isFinite(minutes)||minutes<0)throw new TypeError('Invalid payroll time');
   if(!rate||!minutes)return !rate||!park.payroll?.suspended;
   const ledger=park.payroll??={paid:0,credit:0,suspended:false};
   const remaining=rate*minutes/minutesPerDay-ledger.credit,nearest=Math.round(remaining);
   const charge=Math.max(0,Math.ceil(Math.abs(remaining-nearest)<1e-10?nearest:remaining));
   if(!Number.isSafeInteger(charge)||charge>park.cash||ledger.paid+charge>max){ledger.suspended=true;return false;}
   Finance.change(park,'wages',-charge);ledger.paid+=charge;
   ledger.credit=Math.max(0,Math.min(1-Number.EPSILON,charge-remaining));
   ledger.suspended=false;return true;
  }
  function info(){return {daily:rate,paid:park.payroll?.paid??0,credit:park.payroll?.credit??0,suspended:!!rate&&!!park.payroll?.suspended};}
  return {setDaily,advance,info};
 }
 return {daily,normalize,create,minutesPerDay};
})();
if(typeof module!=='undefined')module.exports=ParkPayroll;
