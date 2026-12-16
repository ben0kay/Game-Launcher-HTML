'use strict';
// One global panel, using the existing insight rail and HUD refresh cadence.
const ParkFinancePanel=(()=>{
 const View=typeof ParkFinanceView!=='undefined'?ParkFinanceView:require('./finance-view.js');
 const tabs=['overview','income','expenses','utilities'];
 function create({$,doc,getPark,getDemand=()=>null,getBilling=()=>null,getBreakdown=()=>null}){
  const root=$('finance-window'),tabButtons=[...$('finance-tabs').querySelectorAll('button')],periodButtons=[...$('finance-periods').querySelectorAll('button')];
  const scopeButtons=[...$('finance-chart-mode').querySelectorAll('button')];
  let tab='overview',period='week',scope='all',owner=null,lastKey='',lastRender='',report=null,assumptions={...View.forecastDefaults};
  const el=(tag,cls,text)=>{const node=doc.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
  function set(id,value){const node=$(id),str=String(value);if(node.textContent!==str)node.textContent=str}
  function metric(id,value,net=false){set(id,net?View.signed(value):View.money(value));const node=$(id);node.dataset.sign=net?(value<0?'negative':value>0?'positive':'neutral'):'neutral'}
  function syncControls(){
   for(const b of tabButtons)b.setAttribute('aria-pressed',String(b.dataset.financeTab===tab));
   for(const b of periodButtons)b.setAttribute('aria-pressed',String(b.dataset.financePeriod===period));
   for(const b of scopeButtons)b.setAttribute('aria-pressed',String(b.dataset.financeMode===scope));
   $('finance-main').hidden=tab==='utilities';$('finance-utility-section').hidden=tab!=='utilities';
  }
  function select(next){if(!tabs.includes(next))return;tab=next;lastRender='';syncControls();paint()}
  function setPeriod(next){if(!Object.hasOwn(View.periods,next))return;period=next;lastRender='';syncControls();paint()}
  for(const b of tabButtons)b.onclick=()=>select(b.dataset.financeTab);
  for(const b of periodButtons)b.onclick=()=>setPeriod(b.dataset.financePeriod);
  function setScope(next){if(!['all','operating','profit'].includes(next))return;scope=next;lastRender='';syncControls();paint()}
  for(const b of scopeButtons)b.onclick=()=>setScope(b.dataset.financeMode);
  const forecastInputs={hours:'finance-forecast-hours',electricityTariff:'finance-forecast-power',waterTariff:'finance-forecast-water'};
  for(const [key,id] of Object.entries(forecastInputs))$(id).onchange=()=>{const raw=$(id).value;const n=Number(raw);if(raw.trim()!==''&&Number.isFinite(n)&&n>=0&&n<=(key==='hours'?24:100))assumptions[key]=n;$(id).value=String(assumptions[key]);lastRender='';paint()};
  function reset(){owner=null;lastKey=lastRender='';report=null;tab='overview';period='week';scope='all';assumptions={...View.forecastDefaults};for(const [key,id] of Object.entries(forecastInputs))$(id).value=String(assumptions[key]);syncControls()}
  function drawChart(data){
   const profit=scope==='profit',operating=scope==='operating';
   const income=operating?'operatingIncome':'income',expenses=operating?'operatingExpenses':'expenses';
   const series=profit?['operatingProfit']:tab==='income'?[income]:tab==='expenses'?[expenses]:[income,expenses];
   const labels={income:'Income',expenses:'Expenses',operatingIncome:'Operating income',operatingExpenses:'Operating expenses',operatingProfit:'Operating profit'};
   const rows=data.history,max=Math.max(0,...rows.flatMap(r=>series.map(s=>Math.abs(r[s])))),axis=View.axisMax(max);
   const axisLabels=$('finance-axis'),plot=$('finance-bars'),table=$('finance-chart-data');
   axisLabels.replaceChildren(...(profit?[axis,0,-axis]:[axis,axis/2,0]).map(n=>el('span','',View.money(n))));
   plot.style.setProperty('--finance-columns',String(Math.max(1,rows.length)));
   plot.classList.toggle('finance-many-bars',rows.length>8);
   const columns=rows.map(row=>{
    const col=el('div','finance-bar-column'),pair=el('div','finance-bar-pair'+(profit?' finance-profit-pair':''));
    col.title=row.range+' · '+series.map(key=>labels[key]+' '+(profit?View.signed(row[key]):View.money(row[key]))).join(' · ');
    for(const key of series){
     const value=row[key],bar=el('span','finance-bar finance-'+(profit?(value<0?'expenses':'income'):key===income?'income':'expenses'));
     bar.style.height=(100*Math.abs(value)/axis/(profit?2:1))+'%';
     if(profit){bar.style[value<0?'top':'bottom']='50%';bar.className+=' finance-signed-bar'}
     bar.title=col.title;pair.append(bar);
    }
    col.append(pair,el('span','finance-x-label',row.label));return col;
   });
   plot.replaceChildren(...columns);
   const header=el('tr','');for(const label of ['Period',...series.map(s=>labels[s])]){const th=el('th','',label);th.scope='col';header.append(th)}
   const body=rows.map(row=>{const tr=el('tr','');tr.append(el('td','',row.range),...series.map(key=>el('td','',profit?View.signed(row[key]):View.money(row[key]))));return tr});
   table.replaceChildren(header,...body);
   $('finance-legend-income').hidden=profit||!series.includes(income);$('finance-legend-expenses').hidden=profit||!series.includes(expenses);
   $('finance-legend-profit').hidden=!profit;
   set('finance-legend-income',labels[income]);set('finance-legend-expenses',labels[expenses]);
   set('finance-chart-title',profit?'Operating profit trend':operating?'Operating cash flow':'Financial history');
   const interval=period==='day'?'Today’s recorded total (daily ledger).':period==='month'?'Grouped in five-day intervals.':period==='year'?'Grouped by park calendar month.':'Recorded daily totals.';
   set('finance-chart-note',(!max?(profit?'No recorded operating profit or loss in this period.':'No transactions recorded in this view.') :interval)+(scope==='all'?'':' Excludes capital and one-time funding.'));
  }
  function drawCategories(data){
   const fields=tab==='income'?['income']:tab==='expenses'?['expenses']:['expenses'];
   const root=$('finance-category-rows'),nodes=[];
   for(const field of fields){
    const rows=(field==='income'?data.incomeRows:data.expenseRows).filter(r=>scope==='all'||r.group==='operating'),max=Math.max(1,...rows.map(r=>r.value));let group='';
    for(const row of rows){
     if(row.group!==group){group=row.group;nodes.push(el('h4','finance-category-group',row.groupLabel))}
     const card=el('div','finance-category'),line=el('div','finance-line'),track=el('div','finance-category-track'),bar=el('span','finance-'+field);
     line.append(el('span','',row.label),el('strong','',View.money(row.value)));bar.style.width=(100*row.value/max)+'%';track.append(bar);card.append(line,track);nodes.push(card);
    }
    if(!rows.length)nodes.push(el('p','',field==='income'?'No income recorded.':'No expenses recorded.'));
   }
   set('finance-category-heading',(scope==='all'?'':'Operating ')+(tab==='income'?'income breakdown':'expenditure breakdown'));root.replaceChildren(...nodes);
  }
  const quantity=(value,unit)=>value===null?'—':value.toLocaleString('en-US',{maximumFractionDigits:3})+' '+unit;
  const groupLabels={rides:'Rides',shops:'Shops',facilities:'Facilities',attractions:'Attractions',scenery:'Scenery',staff:'Staff facilities',play:'Play',carnival:'Carnival',other:'Other'};
  function drawUtilityHistory(data,park){
   const rows=View.utilityHistory(park,data),root=$('finance-utility-history');
   const metrics=[{title:'Electricity consumed',keys:['electricity'],unit:'kWh'},{title:'Water consumed',keys:['water'],unit:'L'},{title:'Utility charges vs payments',keys:['accrued','paid'],unit:'$'}];
   const labels={electricity:'Electricity',water:'Water',accrued:'Accrued charges',paid:'Paid expenses'};
   const cards=metrics.map(({title,keys,unit})=>{
    const card=el('div','finance-utility-card'),plot=el('div','finance-utility-history-bars'),scroll=el('div','finance-utility-history-scroll');
    const axis=View.axisMax(Math.max(0,...rows.flatMap(r=>keys.map(k=>r[k]??0))));
    const format=v=>v===null?'Not tracked':unit==='$'?View.money(v):quantity(v,unit);
    const scale=el('div','finance-line');scale.append(el('small','','Scale: '+format(axis)),el('small','','Total: '+keys.map(k=>labels[k]+' '+(rows.some(r=>r[k]!==null)?format(rows.reduce((n,r)=>n+(r[k]??0),0)):'Not tracked')).join(' · ')));
    plot.style.setProperty('--finance-columns',String(Math.max(1,rows.length)));
    plot.classList.toggle('finance-many-bars',rows.length>8);
    for(const row of rows){
     const column=el('div','finance-bar-column'),pair=el('div','finance-bar-pair');
     column.title=row.range+(row.partial?' · Partial meter coverage':'')+' · '+keys.map(k=>labels[k]+': '+format(row[k])).join(' · ');
     for(const key of keys){
      const v=row[key],bar=el('span','finance-bar finance-utility-'+key+(v===null?' finance-utility-missing':''));
      bar.style.height=v===null?'100%':(100*v/axis)+'%';bar.title=column.title;pair.append(bar);
     }
     column.append(pair,el('span','finance-x-label',row.label+(row.partial?'*':'')));plot.append(column);
    }
    scroll.append(plot);const legend=el('div','finance-legend');for(const key of keys)legend.append(el('span','finance-utility-key-'+key,labels[key]));
    const detail=el('details','finance-utility-data'),table=el('table','finance-utility-table'),head=el('tr','');
    for(const label of ['Period',...keys.map(k=>labels[k])]){const th=el('th','',label);th.scope='col';head.append(th)}table.append(head);
    for(const row of rows){const tr=el('tr','');tr.append(el('td','',row.range+(row.partial?' *':'')),...keys.map(k=>el('td','',format(row[k]))));table.append(tr)}
    detail.append(el('summary','','Exact values'),table);card.append(el('h3','',title),scale,scroll,legend,detail);return card;
   });
   const opened=[...root.children].map(n=>n.querySelector?.('details')?.open===true);
   cards.forEach((n,i)=>{const detail=n.querySelector?.('details');if(detail)detail.open=opened[i]??false});
   root.replaceChildren(...cards);
   set('finance-utility-history-note',park.utilityMeter?.history?'Meter tracking began '+View.date(Math.floor(park.utilityMeter.history.since/1440)+1)+'. * Partial coverage (including today); hatched bars mean not tracked. Charges accrue at the tariff in force; paid expenses follow the finance ledger and can include arrears.':'Historical meter usage is not available yet. Paid expenses are from the existing ledger.');
  }
  function drawUtilityBreakdown(breakdown,demand,billing){
   const root=$('finance-utility-breakdown'),nodes=[];
   if(breakdown)for(const [id,key,unit] of [['electricity','electricityKw','kW'],['water','waterLitresPerHour','L/h']]){
    const card=el('div','finance-utility-card'),total=demand?.[key]??0,rate=billing?.resources?.[id]?.tariff;
    const groups=breakdown.categories.filter(g=>g[key]>0).sort((a,b)=>b[key]-a[key]||a.id.localeCompare(b.id));
    const line=(name,value)=>{const r=el('div','finance-line');r.append(el('span','',name),el('b','',value));return r};
    card.append(el('h3','',id==='electricity'?'Electricity by category':'Water by category'));
    for(const g of groups){
     const row=el('div','finance-category'),track=el('div','finance-category-track'),bar=el('span','finance-utility-'+id);
     const share=total>0?Math.min(100,100*g[key]/total):0;
     row.append(line(groupLabels[g.id]??g.id,quantity(g[key],unit)+' · '+share.toFixed(1)+'%'));
     if(Number.isFinite(rate))row.append(el('small','',View.money(g[key]*rate/(id==='water'?1000:1))+'/h at current tariff'));
     bar.style.width=share+'%';track.append(bar);row.append(track);card.append(row);
    }
    if(!groups.length)card.append(el('p','','No current continuous draw.'));
    card.append(el('h4','finance-category-group','Top 5 current consumers'));
    for(const b of breakdown.top[id])card.append(line(b.name+(Number.isFinite(b.x)&&Number.isFinite(b.z)?' ('+b.x+', '+b.z+')':''),quantity(b.rate,unit)));
    if(!breakdown.top[id].length)card.append(el('p','','None at present.'));
    nodes.push(card);
   }
   root.replaceChildren(...nodes);
   $('finance-utility-breakdown-section').hidden=!breakdown;
  }
  function drawUtilities(data,demand,billing,park,breakdown){
   const rows=View.utilityRows(data,demand,billing),nodes=rows.map(row=>{
    const card=el('div','finance-utility-card'),header=el('h3','',row.label),rate=el('strong','finance-utility-rate',row.rate===null?'—':row.rate.toLocaleString('en-US',{maximumFractionDigits:2})+' '+row.unit);
    const line=(label,value)=>{const r=el('div','finance-line');r.append(el('span','',label),el('b','',value));return r};
    card.append(header,el('small','','Current continuous draw'),rate,line('Paid in selected period',View.money(row.paid)),line('Lifetime paid',View.money(row.lifetimePaid)),
     line('Outstanding bill',row.owed===null?'Not available':View.money(row.owed)),
     line('Consumed today',row.today===null?'Not available':row.today.toLocaleString('en-US',{maximumFractionDigits:2})+' '+row.consumedUnit),
     line('Actual tariff',row.tariff===null?'Not available':View.money(row.tariff)+(row.id==='water'?' / 1,000 L':' / kWh')),
     line('Metered consumption (lifetime)',row.consumed===null?'Not available':row.consumed.toLocaleString('en-US',{maximumFractionDigits:2})+' '+row.consumedUnit));
    return card;
   });
   $('finance-utility-rows').replaceChildren(...nodes);
   set('finance-utility-status',demand?demand.activeConsumers+' drawing utilities / '+demand.consumers+' profiled buildings': 'Utility demand is not available in this park.');
   set('finance-billing-status',billing?'Daily settlement at midnight. Unpaid balances carry forward; outstanding amounts are separate from paid expenses.':'Metering and billing are not active yet. No new bills are created by this dashboard.');
   set('finance-utility-total',View.money(rows.reduce((n,r)=>n+Math.round(r.paid*100),0)/100));
   set('finance-utility-owed',rows.every(r=>r.owed!==null)?View.money(rows.reduce((n,r)=>n+r.owed,0)):'Not available');
   const actual=rows.every(r=>r.tariff!==null)?View.forecast(demand,{hours:24,electricityTariff:rows[0].tariff,waterTariff:rows[1].tariff}):null;
   set('finance-utility-current-estimate',actual?View.money(actual.total)+'/day':'Not available');
   drawUtilityHistory(data,park);drawUtilityBreakdown(breakdown,demand,billing);
   const estimate=View.forecast(demand,assumptions);
   set('finance-forecast-total',estimate?View.money(estimate.total)+'/day':'Not available');
   set('finance-forecast-split',estimate?assumptions.hours+' h/day · Electricity '+View.money(estimate.electricity)+' · Water '+View.money(estimate.water):'Demand data is needed for an estimate.');
  }
  function paint(){
   if(root.hidden)return;
   const park=getPark();if(!park)return;
   if(owner!==park){owner=park;lastKey=lastRender='';report=null}
   const key=View.revisionKey(park,period);
   if(key!==lastKey||!report){report=View.report(park,period);lastKey=key;lastRender=''}
   $('finance-no-history').hidden=!!report;
   $('finance-content').hidden=!report;if(!report)return;
   const demand=tab==='utilities'?getDemand():null,billing=tab==='utilities'?getBilling():null;
   const breakdown=tab==='utilities'?getBreakdown():null;
   const renderKey=tab+'|'+scope+'|'+key+'|'+JSON.stringify([demand,billing,breakdown,assumptions]);
   if(renderKey===lastRender)return;lastRender=renderKey;
   metric('finance-cash',report.cash);metric('finance-net',report.net,true);metric('finance-income',report.income);metric('finance-expenses',report.expenses);
   metric('finance-profit',report.operatingProfit,true);metric('finance-capital',report.capitalSpend);
   set('finance-range',View.date(report.startDay)+' – '+View.date(report.endDay)+' · park days '+report.startDay+'–'+report.endDay+' (today partial)');
   set('finance-lifetime','Tracked since '+View.date(Math.floor(report.since/1440)+1)+' · lifetime net '+View.signed(report.lifetime.net)+' · opening cash '+View.money(report.openingCash));
   const cmp=report.comparison;
   $('finance-comparison-values').hidden=!cmp.available;
   set('finance-comparison-note',cmp.available?'Last '+cmp.count+' complete day(s) ('+View.date(cmp.recentStart)+' – '+View.date(cmp.recentEnd)+') vs previous '+cmp.count+' ('+View.date(cmp.previousStart)+' – '+View.date(cmp.previousEnd)+'). Excludes today.':cmp.reason);
   if(cmp.available){metric('finance-compare-income',cmp.income,true);metric('finance-compare-expenses',cmp.expenses,true);$('finance-compare-expenses').dataset.sign=cmp.expenses>0?'negative':cmp.expenses<0?'positive':'neutral';metric('finance-compare-profit',cmp.operatingProfit,true)}
   if(tab==='utilities')drawUtilities(report,demand,billing,park,breakdown);
   else{drawChart(report);drawCategories(report)}
  }
  reset();
  return {paint,reset,select,setPeriod,setScope,get tab(){return tab},get period(){return period},get scope(){return scope}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkFinancePanel;
