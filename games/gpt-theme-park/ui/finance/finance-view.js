'use strict';
// Read-only presentation of the existing ParkFinance daily ledger.
const ParkFinanceView=(()=>{
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../../simulation/time-climate/calendar.js');
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../../simulation/finance/ledger.js');
 const periods=Object.freeze({day:1,week:7,month:30,year:365});
 const groups=Object.freeze({operating:'Operating',capital:'Capital',financing:'One-time funding / adjustments'});
 const format=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2});
 const money=n=>format.format(n);
 const signed=n=>n>0?'+'+money(n):money(n);
 const date=day=>Calendar.clock((day-1)*Calendar.MINUTES_PER_DAY).date;
 const toCents=n=>Math.round(n*100);
 const total=(rows,field)=>rows.reduce((n,r)=>n+toCents(r[field]),0)/100;
 function history(snapshot,period){
  if(!snapshot||!Object.hasOwn(periods,period))return [];
  const bins=[];
  for(const row of snapshot.daily){
   const month=Calendar.clock((row.day-1)*Calendar.MINUTES_PER_DAY).month;
   let last=bins.at(-1);
   if(!last||period==='year'&&last.month!==month||period==='month'&&last.days.length>=5||period==='week'||period==='day'){
    last={month,days:[]};bins.push(last);
   }
   last.days.push(row);
  }
  return bins.map(b=>{
   const first=b.days[0].day,end=b.days.at(-1).day;
   const label=period==='year'?date(first).split(' ')[0]:date(first);
   return {first,end,label,range:first===end?date(first)+' (day '+first+')':date(first)+' – '+date(end)+' (days '+first+'–'+end+')',
    income:total(b.days,'income'),expenses:total(b.days,'expenses'),net:total(b.days,'net'),operatingIncome:total(b.days,'operatingIncome'),operatingExpenses:total(b.days,'operatingExpenses'),operatingProfit:total(b.days,'operatingProfit')};
  });
 }
 function categoryRows(snapshot,field){
  if(!snapshot||!['income','expenses'].includes(field))return [];
  return Object.keys(groups).flatMap(group=>snapshot.breakdown.filter(r=>r.group===group&&r[field]>0)
   .sort((a,b)=>b[field]-a[field]||a.label.localeCompare(b.label)).map(r=>({id:r.id,label:r.label,group,groupLabel:groups[group],value:r[field]})));
 }
 function axisMax(value){
  if(!(value>0))return 1;
  const magnitude=10**Math.floor(Math.log10(value)),ratio=value/magnitude;
  return ([1,2,5,10].find(n=>n>=ratio)??10)*magnitude;
 }
 function report(park,period){
  if(!park||!Object.hasOwn(periods,period))return null;
  const data=Finance.snapshot(park,periods[period]);if(!data)return null;
  const capital=data.breakdown.filter(row=>row.group==='capital');
  return {...data,period,history:history(data,period),capitalSpend:total(capital,'expenses')-total(capital,'income'),
   incomeRows:categoryRows(data,'income'),expenseRows:categoryRows(data,'expenses'),comparison:comparison(park,period,data)};
 }
 // Compare equal completed-day windows. Today's incomplete trading day is never
 // compared against a full day; first partial tracking day is also excluded.
 function comparison(park,period,data){
  const count=periods[period],needed=count*2+1;
  if(needed>Finance.HISTORY_DAYS)return {available:false,reason:'Previous year unavailable with 365 days of retained history.'};
  const today=Math.floor(park.minutes/Calendar.MINUTES_PER_DAY),first=today-2*count;
  if(first*Calendar.MINUTES_PER_DAY<data.since)return {available:false,reason:'Not enough complete tracked days for a previous-period comparison.'};
  const recent=Finance.snapshot(park,count,1),previous=Finance.snapshot(park,count,count+1);
  if(!recent||!previous||recent.daily.length!==count||previous.daily.length!==count)return {available:false,reason:'Not enough complete tracked days.'};
  const delta=field=>(toCents(recent[field])-toCents(previous[field]))/100;
  return {available:true,count,recentStart:recent.startDay,recentEnd:recent.endDay,previousStart:previous.startDay,previousEnd:previous.endDay,
   income:delta('income'),expenses:delta('expenses'),operatingProfit:delta('operatingProfit')};
 }
 const forecastDefaults=Object.freeze({hours:12,electricityTariff:.15,waterTariff:2});
 function forecast(demand,assumptions=forecastDefaults){
  const {hours,electricityTariff,waterTariff}=assumptions;
  if(![hours,electricityTariff,waterTariff].every(Number.isFinite)||hours<0||hours>24||electricityTariff<0||waterTariff<0||
   !Number.isFinite(demand?.electricityKw)||demand.electricityKw<0||!Number.isFinite(demand?.waterLitresPerHour)||demand.waterLitresPerHour<0)return null;
  const electricity=toCents(demand.electricityKw*hours*electricityTariff)/100,water=toCents(demand.waterLitresPerHour*hours/1000*waterTariff)/100;
  return {electricity,water,total:(toCents(electricity)+toCents(water))/100};
 }
 // Cumulative pairs are monotonic. This cheap key detects both sides even when
 // cash is unchanged; do not aggregate history until a visible panel needs it.
 function revisionKey(park,period){
  if(!park?.finance)return '';
  return JSON.stringify([period,Math.floor(park.minutes/Calendar.MINUTES_PER_DAY),park.cash,park.finance.since,park.finance.totals]);
 }
 const utilityDefs=Object.freeze([
  Object.freeze({id:'electricity',label:'Electricity',rateKey:'electricityKw',unit:'kW',consumedUnit:'kWh'}),
  Object.freeze({id:'water',label:'Water',rateKey:'waterLitresPerHour',unit:'L/h',consumedUnit:'L'})
 ]);
 const nonnegative=value=>Number.isFinite(value)&&value>=0?value:null;
 // Daily quantities and actual accrued charges have their own tracking boundary.
 // Ledger payments remain independently observable, including older tracked days.
 function utilityHistory(park,report){
  if(!report)return [];
  const h=park.utilityMeter?.history,known=new Map();
  if(h){for(const row of h.days)known.set(row[0],row.slice(1));known.set(Math.floor(park.minutes/Calendar.MINUTES_PER_DAY)+1,h.today);}
  const paid=new Map((park.finance?.days??[]).map(r=>[r.day+1,((r.amounts.electricity?.[1]??0)+(r.amounts.water?.[1]??0))/100]));
  return report.history.map(bin=>{
   const sums=[0,0,0,0];let tracked=0,paidTotal=0,partial=false;
   for(let d=bin.first;d<=bin.end;d++){
    paidTotal+=toCents(paid.get(d)??0);const values=known.get(d);
    if(!values)continue;tracked++;for(let i=0;i<4;i++)sums[i]+=values[i];
    if(d===Math.floor(park.minutes/Calendar.MINUTES_PER_DAY)+1||h.since>(d-1)*Calendar.MINUTES_PER_DAY)partial=true;
   }
   return {...bin,electricity:tracked?sums[0]:null,water:tracked?sums[1]:null,accrued:tracked?sums[2]+sums[3]:null,paid:paidTotal/100,tracked,partial:partial||tracked<bin.end-bin.first+1};
  });
 }
 function utilityRows(report,demand,billing){
  return utilityDefs.map(def=>{
   const paid=report?.breakdown.find(r=>r.id===def.id)?.expenses??0;
   // Optional billing owner supplies explicit current liability and cumulative
   // metered usage. Missing data stays null rather than becoming a fictional zero.
   const bill=billing?.resources?.[def.id];
   return {...def,rate:nonnegative(demand?.[def.rateKey]),paid,lifetimePaid:report?.lifetime.breakdown.find(r=>r.id===def.id)?.expenses??0,owed:nonnegative(bill?.outstanding),consumed:nonnegative(bill?.consumed),today:nonnegative(bill?.today),tariff:nonnegative(bill?.tariff)};
  });
 }
 return {periods,groups,money,signed,date,history,categoryRows,axisMax,report,revisionKey,utilityRows,utilityHistory,forecastDefaults,forecast};
})();
if(typeof module!=='undefined')module.exports=ParkFinanceView;
