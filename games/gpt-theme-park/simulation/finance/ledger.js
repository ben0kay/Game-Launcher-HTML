'use strict';
// OPS-08A: cash transactions and bounded park-day summaries. Amounts in the ledger are cents.
const ParkFinance=(()=>{
 const HISTORY_DAYS=365;
 const categories=Object.freeze(Object.fromEntries(Object.entries({
  entrance:['Entrance tickets','operating'],rides:['Ride tickets','operating'],
  food_drink:['Food and drinks','operating'],merchandise:['Merchandise','operating'],
  attractions:['Other attractions','operating'],services:['Other guest services','operating'],
  refunds:['Guest refunds','operating'],wages:['Staff wages','operating'],
  maintenance:['Maintenance and repairs','operating'],research:['Research funding','operating'],
  training:['Staff training','operating'],hiring:['Staff hiring','operating'],
  electricity:['Electricity','operating'],water:['Water','operating'],
  operating_budgets:['Operating budgets','operating'],
  construction:['Construction','capital'],land:['Land purchases','capital'],
  blueprints:['Blueprint purchases','capital'],retrofits:['Paid upgrades','capital'],
  grants:['Milestone grants','financing'],debug:['Debug cash','financing']
 }).map(([id,[label,group]])=>[id,Object.freeze({id,label,group})])));
 const cents=n=>Math.round(n*100),valid=n=>Number.isSafeInteger(n)&&n>=0;
 const dayAt=m=>Math.floor(m/(typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js')).MINUTES_PER_DAY);
 const sum=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
 function copyAmounts(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const out={};
  for(const [id,pair] of Object.entries(raw)){
   if(!Object.hasOwn(categories,id)||!Array.isArray(pair)||pair.length!==2||!pair.every(valid))return null;
   if(pair[0]||pair[1])out[id]=pair.slice();
  }
  return out;
 }
 function normalize(raw,minutes){
  if(raw===undefined)return undefined;
  if(!raw||raw.version!==1||!valid(raw.openingCash)||!Number.isFinite(raw.since)||raw.since<0||raw.since>minutes||!Array.isArray(raw.days)||raw.days.length>HISTORY_DAYS)return null;
  const totals=copyAmounts(raw.totals);if(!totals)return null;
  const days=[];let previous=dayAt(raw.since)-1;
  const sums={};
  for(const row of raw.days){
   if(!row||!valid(row.day)||row.day<=previous||row.day>dayAt(minutes))return null;
   const amounts=copyAmounts(row.amounts);if(!amounts)return null;
   for(const [id,pair] of Object.entries(amounts)){const a=sums[id]??=[0,0];a[0]=sum(a[0],pair[0]);a[1]=sum(a[1],pair[1]);}
   previous=row.day;days.push({day:row.day,amounts});
  }
  for(const [id,pair] of Object.entries(sums))if(!totals[id]||pair[0]>totals[id][0]||pair[1]>totals[id][1])return null;
  return {version:1,since:raw.since,openingCash:raw.openingCash,totals,days:days.filter(r=>r.day>dayAt(minutes)-HISTORY_DAYS)};
 }
 function enable(park){
  if(!park.finance)park.finance={version:1,since:park.minutes,openingCash:cents(park.cash),totals:{},days:[]};
  return park.finance;
 }
 function add(amounts,id,index,amount){const pair=amounts[id]??=[0,0];pair[index]=sum(pair[index],amount);}
 // Call only at an existing, successful transaction boundary. The owning system
 // validates eligibility, reservations, refunds and idempotence. Never call for a quote.
 // Legacy/test state without finance retains its original cash behavior.
 function change(park,id,delta,atMinutes=park.minutes){
  if(!Object.hasOwn(categories,id)||!Number.isFinite(delta)||!Number.isSafeInteger(cents(delta)))throw new TypeError('Invalid finance transaction: '+id);
  if(!delta)return park.cash;
  const ledger=park.finance,amount=Math.abs(cents(delta));
  if(ledger&&amount){
   if(!Number.isFinite(atMinutes)||atMinutes<ledger.since||atMinutes>park.minutes)throw new RangeError('Invalid finance transaction time');
   const day=dayAt(atMinutes),index=delta>0?0:1;
   let row=ledger.days.at(-1);
   if(row&&day<row.day)throw new RangeError('Finance clock moved backwards');
   if(!row||row.day!==day){
    while(ledger.days.length&&ledger.days[0].day<=day-HISTORY_DAYS)ledger.days.shift();
    row={day,amounts:{}};ledger.days.push(row);
   }
   add(ledger.totals,id,index,amount);add(row.amounts,id,index,amount);
  }
  park.cash=(cents(park.cash)+cents(delta))/100;return park.cash;
 }
 // Optional future utility/budget consumers can use this after their own
 // authoritative billing-period/idempotency check. No supplier is created here.
 function tryExpense(park,id,amount,atMinutes=park.minutes){
  if(!Object.hasOwn(categories,id)||categories[id].group==='financing'||!Number.isFinite(amount)||amount<0||!Number.isSafeInteger(cents(amount))||Math.abs(cents(amount)/100-amount)>1e-8||park.cash<amount)return false;
  change(park,id,-amount,atMinutes);return true;
 }
 const guestCategory=(amount,kind)=>amount<0?'refunds':({ticket:'entrance',ride:'rides',food_drink:'food_drink',merchandise:'merchandise',attraction:'attractions',service:'services'}[kind]??'services');
 function serviceCategory(item){
  if(item?.catalogueCategory==='attractions'||item?.cat==='attractions')return 'attraction';
  if(['food','drink','sweets'].includes(item?.catalogueGroup))return 'food_drink';
  if(item?.service?.merchandise||['gifts','clothing','photos','premium'].includes(item?.catalogueGroup))return 'merchandise';
  return 'service';
 }
 function summarize(amounts){
  let income=0,expenses=0,operatingIncome=0,operatingExpenses=0;
  const breakdown=[];
  for(const [id,def] of Object.entries(categories)){
   const [credit,debit]=amounts[id]??[0,0];
   income+=credit;expenses+=debit;
   if(def.group==='operating'){operatingIncome+=credit;operatingExpenses+=debit;}
   if(credit||debit)breakdown.push({...def,income:credit/100,expenses:debit/100,net:(credit-debit)/100});
  }
  return {income:income/100,expenses:expenses/100,net:(income-expenses)/100,operatingIncome:operatingIncome/100,operatingExpenses:operatingExpenses/100,operatingProfit:(operatingIncome-operatingExpenses)/100,breakdown};
 }
 function snapshot(park,days=7,offset=0){
  const ledger=park.finance; if(!ledger)return null;
  if(!Number.isInteger(days)||days<1||!Number.isInteger(offset)||offset<0||days+offset>HISTORY_DAYS)throw new RangeError('Invalid finance history range');
  const today=dayAt(park.minutes)-offset,start=Math.max(dayAt(ledger.since),today-days+1),amounts={},daily=[];
  if(start>today)return null;
  let i=0;
  for(let day=start;day<=today;day++){
   while(i<ledger.days.length&&ledger.days[i].day<day)i++;
   const row=ledger.days[i]?.day===day?ledger.days[i++].amounts:{};
   for(const [id,pair] of Object.entries(row)){add(amounts,id,0,pair[0]);add(amounts,id,1,pair[1]);}
   const {income,expenses,net,operatingIncome,operatingExpenses,operatingProfit}=summarize(row);
   daily.push({day:day+1,income,expenses,net,operatingIncome,operatingExpenses,operatingProfit});
  }
  return {since:ledger.since,openingCash:ledger.openingCash/100,cash:park.cash,startDay:start+1,endDay:today+1,...summarize(amounts),daily,lifetime:summarize(ledger.totals)};
 }
 // Pull only when a dashboard requests it; existing systems own their metrics.
 function createMetrics(){
  const providers=new Map();
  function register(id,read){if(typeof id!=='string'||!/^[a-z][a-z0-9_-]*$/.test(id)||providers.has(id)||typeof read!=='function')throw new TypeError('Invalid operations metric provider');providers.set(id,read);}
  function snapshot(){return Object.fromEntries([...providers].map(([id,read])=>[id,read()]));}
  return {register,snapshot};
 }
 return {categories,HISTORY_DAYS,normalize,enable,change,tryExpense,guestCategory,serviceCategory,snapshot,createMetrics};
})();
if(typeof module!=='undefined')module.exports=ParkFinance;
