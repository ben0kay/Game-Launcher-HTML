'use strict';
// One global panel, using the existing insight rail and HUD refresh cadence.
const ParkFinancePanel=(()=>{
 const View=typeof ParkFinanceView!=='undefined'?ParkFinanceView:require('./finance-view.js');
 const tabs=['overview','income','expenses','utilities'];
 function create({$,doc,getPark,getDemand=()=>null,getBilling=()=>null}){
  const root=$('finance-window'),tabButtons=[...$('finance-tabs').querySelectorAll('button')],periodButtons=[...$('finance-periods').querySelectorAll('button')];
  let tab='overview',period='week',owner=null,lastKey='',lastRender='',report=null;
  const el=(tag,cls,text)=>{const node=doc.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
  function set(id,value){const node=$(id),str=String(value);if(node.textContent!==str)node.textContent=str}
  function metric(id,value,net=false){set(id,net?View.signed(value):View.money(value));const node=$(id);node.dataset.sign=net?(value<0?'negative':value>0?'positive':'neutral'):'neutral'}
  function syncControls(){
   for(const b of tabButtons)b.setAttribute('aria-pressed',String(b.dataset.financeTab===tab));
   for(const b of periodButtons)b.setAttribute('aria-pressed',String(b.dataset.financePeriod===period));
   $('finance-main').hidden=tab==='utilities';$('finance-utility-section').hidden=tab!=='utilities';
  }
  function select(next){if(!tabs.includes(next))return;tab=next;lastRender='';syncControls();paint()}
  function setPeriod(next){if(!Object.hasOwn(View.periods,next))return;period=next;lastRender='';syncControls();paint()}
  for(const b of tabButtons)b.onclick=()=>select(b.dataset.financeTab);
  for(const b of periodButtons)b.onclick=()=>setPeriod(b.dataset.financePeriod);
  function reset(){owner=null;lastKey=lastRender='';report=null;tab='overview';period='week';syncControls()}
  function drawChart(data){
   const series=tab==='income'?['income']:tab==='expenses'?['expenses']:['income','expenses'];
   const rows=data.history,max=Math.max(0,...rows.flatMap(r=>series.map(s=>r[s]))),axis=View.axisMax(max);
   const axisLabels=$('finance-axis'),plot=$('finance-bars'),table=$('finance-chart-data');
   axisLabels.replaceChildren(...[axis,axis/2,0].map(n=>el('span','',View.money(n))));
   plot.style.setProperty('--finance-columns',String(Math.max(1,rows.length)));
   plot.classList.toggle('finance-many-bars',rows.length>8);
   const columns=rows.map(row=>{
    const col=el('div','finance-bar-column'),pair=el('div','finance-bar-pair');
    col.title=row.range+' · Income '+View.money(row.income)+' · Expenses '+View.money(row.expenses);
    for(const key of series){
     const bar=el('span','finance-bar finance-'+key);bar.style.height=(100*row[key]/axis)+'%';bar.title=col.title;pair.append(bar);
    }
    col.append(pair,el('span','finance-x-label',row.label));return col;
   });
   plot.replaceChildren(...columns);
   const header=el('tr','');for(const label of ['Period',...series.map(s=>s==='income'?'Income':'Expenses')]){const th=el('th','',label);th.scope='col';header.append(th)}
   const body=rows.map(row=>{const tr=el('tr','');tr.append(el('td','',row.range),...series.map(key=>el('td','',View.money(row[key]))));return tr});
   table.replaceChildren(header,...body);
   $('finance-legend-income').hidden=!series.includes('income');$('finance-legend-expenses').hidden=!series.includes('expenses');
   set('finance-chart-note',!max?'No transactions recorded in this period.':period==='day'?'Today’s recorded total (daily ledger).':period==='month'?'Grouped in five-day intervals.':period==='year'?'Grouped by park calendar month.':'Recorded daily totals.');
  }
  function drawCategories(data){
   const fields=tab==='income'?['income']:tab==='expenses'?['expenses']:['expenses'];
   const root=$('finance-category-rows'),nodes=[];
   for(const field of fields){
    const rows=field==='income'?data.incomeRows:data.expenseRows,max=Math.max(1,...rows.map(r=>r.value));let group='';
    for(const row of rows){
     if(row.group!==group){group=row.group;nodes.push(el('h4','finance-category-group',row.groupLabel))}
     const card=el('div','finance-category'),line=el('div','finance-line'),track=el('div','finance-category-track'),bar=el('span','finance-'+field);
     line.append(el('span','',row.label),el('strong','',View.money(row.value)));bar.style.width=(100*row.value/max)+'%';track.append(bar);card.append(line,track);nodes.push(card);
    }
    if(!rows.length)nodes.push(el('p','',field==='income'?'No income recorded.':'No expenses recorded.'));
   }
   set('finance-category-heading',tab==='income'?'Income breakdown':'Expenditure breakdown');root.replaceChildren(...nodes);
  }
  function drawUtilities(data,demand,billing){
   const rows=View.utilityRows(data,demand,billing),nodes=rows.map(row=>{
    const card=el('div','finance-utility-card'),header=el('h3','',row.label),rate=el('strong','finance-utility-rate',row.rate===null?'—':row.rate.toLocaleString('en-US',{maximumFractionDigits:2})+' '+row.unit);
    const line=(label,value)=>{const r=el('div','finance-line');r.append(el('span','',label),el('b','',value));return r};
    card.append(header,el('small','','Current baseline demand'),rate,line('Paid in selected period',View.money(row.paid)),
     line('Outstanding bill',row.owed===null?'Not available':View.money(row.owed)),
     line('Metered consumption (lifetime)',row.consumed===null?'Not available':row.consumed.toLocaleString('en-US',{maximumFractionDigits:2})+' '+row.consumedUnit));
    return card;
   });
   $('finance-utility-rows').replaceChildren(...nodes);
   set('finance-utility-status',demand?demand.activeConsumers+' active / '+demand.consumers+' profiled buildings · baseline demand only': 'Utility demand is not available in this park.');
   set('finance-billing-status',billing?'Outstanding amounts are separate from paid ledger expenses.':'Metering and billing are not active yet. No new bills are created by this dashboard.');
   set('finance-utility-total',View.money(rows.reduce((n,r)=>n+Math.round(r.paid*100),0)/100));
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
   const renderKey=tab+'|'+key+'|'+JSON.stringify([demand,billing]);
   if(renderKey===lastRender)return;lastRender=renderKey;
   metric('finance-cash',report.cash);metric('finance-net',report.net,true);metric('finance-income',report.income);metric('finance-expenses',report.expenses);
   metric('finance-profit',report.operatingProfit,true);metric('finance-capital',report.capitalSpend);
   set('finance-range',View.date(report.startDay)+' – '+View.date(report.endDay)+' · park days '+report.startDay+'–'+report.endDay+' (today partial)');
   set('finance-lifetime','Tracked since '+View.date(Math.floor(report.since/1440)+1)+' · lifetime net '+View.signed(report.lifetime.net)+' · opening cash '+View.money(report.openingCash));
   if(tab==='utilities')drawUtilities(report,demand,billing);
   else{drawChart(report);drawCategories(report)}
  }
  syncControls();
  return {paint,reset,select,setPeriod,get tab(){return tab},get period(){return period}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkFinancePanel;
