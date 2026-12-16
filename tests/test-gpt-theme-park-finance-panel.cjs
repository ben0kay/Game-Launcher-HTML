'use strict';
const assert=require('node:assert/strict');
const Calendar=require('../games/gpt-theme-park/simulation/time-climate/calendar.js');
const Finance=require('../games/gpt-theme-park/simulation/finance/ledger.js');
const View=require('../games/gpt-theme-park/ui/finance/finance-view.js');
const Panel=require('../games/gpt-theme-park/ui/finance/finance-panel.js');
const Gate=require('../games/gpt-theme-park/ui/inspectors/gate-inspector.js');
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/index.html'),'utf8');
const p={minutes:540,cash:1000};
Finance.enable(p);const day=Calendar.MINUTES_PER_DAY;
Finance.change(p,'rides',30.25);Finance.change(p,'construction',-20);Finance.change(p,'refunds',-1.25);
p.minutes+=day*2;Finance.change(p,'food_drink',10);Finance.change(p,'wages',-5);Finance.change(p,'grants',50);
let report=View.report(p,'week');
assert.equal(report.cash,1064);assert.equal(report.income,90.25);assert.equal(report.expenses,26.25);
assert.equal(report.net,64);assert.equal(report.operatingProfit,34);assert.equal(report.capitalSpend,20);
assert.equal(report.history.length,3);assert.equal(report.history[1].income,0);assert.equal(report.history[1].expenses,0);
assert.equal(report.history[0].income,30.25);assert.equal(report.history[2].income,60);
assert.equal(View.report(p,'day').history.length,1);assert.equal(View.report(p,'day').income,60);
assert.equal(report.incomeRows.find(r=>r.id==='grants').group,'financing');
assert.equal(report.expenseRows.find(r=>r.id==='construction').group,'capital');
const key=View.revisionKey(p,'week');Finance.change(p,'rides',2);Finance.change(p,'wages',-2);
assert.notEqual(View.revisionKey(p,'week'),key,'net-zero cash changes still refresh');
assert.equal(p.cash,1064);
assert.equal(View.utilityRows(report,null,null)[0].rate,null);assert.equal(View.utilityRows(report,null,null)[0].owed,null);
const before=JSON.stringify(p);
report=View.report(p,'week');const utilities=View.utilityRows(report,{electricityKw:18,waterLitresPerHour:500},null);
assert.equal(utilities[0].rate,18);assert.equal(utilities[1].rate,500);assert.equal(utilities[0].paid,0);assert.equal(utilities[0].consumed,null);assert.equal(JSON.stringify(p),before);
const historyPark={minutes:540,cash:1000};Finance.enable(historyPark);
for(let i=0;i<400;i++){historyPark.minutes=540+i*day;Finance.change(historyPark,'rides',1);Finance.change(historyPark,'electricity',-.1);}
const year=View.report(historyPark,'year'),month=View.report(historyPark,'month');
assert.equal(year.daily.length,365);assert.equal(year.income,365);assert.equal(year.expenses,36.5);assert.equal(year.history.reduce((n,r)=>n+r.income,0),365);
assert(year.history.length>=12&&year.history.length<=13);assert.equal(month.history.length,6);assert.equal(month.income,30);assert.equal(View.utilityRows(year,null,{resources:{electricity:{outstanding:7.25,consumed:100}}})[0].paid,36.5);
assert.equal(View.utilityRows(year,null,{resources:{electricity:{outstanding:7.25,consumed:100}}})[0].owed,7.25);assert.equal(View.axisMax(81),100);assert.equal(View.axisMax(0),1);
assert.equal(View.report({cash:100,minutes:0},'week'),null);
class Node{
 constructor(){this.children=[];this.dataset={};this.attrs={};this.style={setProperty(){}};this.classList={toggle(){}};this.textContent='';this.hidden=false;this.listeners={};this.rebuilds=0;}
 append(...n){this.children.push(...n)} replaceChildren(...n){this.children=n;this.rebuilds++}
 setAttribute(k,v){this.attrs[k]=v} querySelectorAll(){return this.children}
 addEventListener(k,fn){this.listeners[k]=fn} focus(){this.focused=true}
}
const nodes=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Node()]));
const $=id=>{assert(nodes.has(id),'missing DOM node '+id);return nodes.get(id)};
$('finance-tabs').children=['overview','income','expenses','utilities'].map(x=>Object.assign(new Node(),{dataset:{financeTab:x}}));
$('finance-periods').children=['day','week','month','year'].map(x=>Object.assign(new Node(),{dataset:{financePeriod:x}}));
$('finance-chart-mode').children=['all','operating','profit'].map(x=>Object.assign(new Node(),{dataset:{financeMode:x}}));
let active=p,reads=0,demandReads=0;
const panel=Panel.create({$,doc:{createElement:()=>new Node()},getPark:()=>{reads++;return active},getDemand:()=>{demandReads++;return {electricityKw:18,waterLitresPerHour:500,activeConsumers:2,consumers:3}}});
$('finance-window').hidden=true;panel.paint();assert.equal(reads,0);
$('finance-window').hidden=false;panel.paint();assert.equal($('finance-cash').textContent,'$1,064');assert.equal($('finance-bars').children.length,3);assert.equal(demandReads,0);
const rebuild=$('finance-bars').rebuilds;panel.paint();assert.equal($('finance-bars').rebuilds,rebuild);
panel.setScope('operating');assert.equal($('finance-chart-title').textContent,'Operating cash flow');assert.equal($('finance-bars').children[0].children[0].children[1].style.height,'2.5%');
panel.setScope('profit');assert.equal($('finance-chart-title').textContent,'Operating profit trend');assert.equal($('finance-bars').children[0].children[0].children[0].style.bottom,'50%');assert(!$('finance-legend-profit').hidden);panel.setScope('all');
panel.select('income');assert.equal($('finance-bars').children[0].children[0].children.length,1);assert($('finance-legend-expenses').hidden);
panel.setPeriod('day');assert.equal($('finance-bars').children.length,1);
panel.select('utilities');assert($('finance-main').hidden);assert(!$('finance-utility-section').hidden);assert.equal(demandReads,1);assert($('finance-billing-status').textContent.includes('not active'));
assert.equal($('finance-utility-rows').children.length,2);assert.equal($('finance-utility-total').textContent,'$0');assert.equal($('finance-forecast-total').textContent,'$44.4/day');
$('finance-forecast-hours').value='24';$('finance-forecast-hours').onchange();assert.equal($('finance-forecast-total').textContent,'$88.8/day');$('finance-forecast-hours').value='-1';$('finance-forecast-hours').onchange();assert.equal($('finance-forecast-hours').value,'24');
active={minutes:540,cash:20};Finance.enable(active);panel.reset();panel.paint();assert.equal($('finance-cash').textContent,'$20');assert.equal(panel.period,'week');
const comparePark={cash:10000,minutes:540};Finance.enable(comparePark);
for(let i=1;i<=15;i++){comparePark.minutes=i*day;Finance.change(comparePark,'rides',i*10);Finance.change(comparePark,'wages',-20);Finance.change(comparePark,'construction',-100)}
const cmp=View.report(comparePark,'week').comparison;assert(cmp.available);assert.equal(cmp.income,490);assert.equal(cmp.expenses,0);assert.equal(cmp.operatingProfit,490);assert.equal(cmp.recentEnd,15);assert.equal(cmp.previousEnd,8);assert(!View.report(comparePark,'year').comparison.available);assert(!View.report(p,'week').comparison.available);
const lossPark={minutes:0,cash:100};Finance.enable(lossPark);Finance.change(lossPark,'wages',-10);Finance.change(lossPark,'grants',50);active=lossPark;panel.reset();panel.paint();panel.setScope('profit');assert.equal($('finance-bars').children[0].children[0].children[0].style.top,'50%');assert.equal($('finance-bars').children[0].children[0].children[0].style.height,'50%');assert.equal(View.report(lossPark,'day').operatingProfit,-10);assert.equal(View.forecast(null),null);assert.equal(View.forecast({electricityKw:72.5,waterLitresPerHour:1550}).total,167.7);
let opened=0;const gate=Gate.create({$,getContext:()=>null,onClose:()=>{},onPrice:()=>false,onOperatingChange:()=>{},onFinance:()=>{opened++;gate.close()}});
gate.open();$('gate-tab-finances').listeners.click();assert.equal(opened,1);assert(!gate.active);
gate.open('finances');assert.equal(opened,2);assert(!gate.active);
console.log('OPS-08C: actual cash/report categories, calendar bins, optional utility data, cache, tabs, exact chart values, park reset and gate shortcut passed.');

// UTIL-02B: historical gaps are unknown, costs are actual accrued versus ledger paid, and visible-only ranking.
const Utility=require('../games/gpt-theme-park/simulation/utilities/manager.js');
const uPark={minutes:0,cash:100};Finance.enable(uPark);uPark.minutes=1380;
const building={id:'r',x:2,z:3},u=Utility.create({items:{r:{cat:'rides',name:'Test ride',utilities:{electricityKw:60,waterLitresPerHour:1000}}},available:()=>true});
u.bind(uPark);u.sync([building]);uPark.minutes=1440;u.tick();
const utilityReport=View.report(uPark,'week'),utilityHistory=View.utilityHistory(uPark,utilityReport);
assert.equal(utilityHistory[0].electricity,60);assert.equal(utilityHistory[0].water,1000);assert.equal(utilityHistory[0].accrued,11);assert.equal(utilityHistory[0].paid,0);assert.equal(utilityHistory[1].paid,11);assert(utilityHistory[0].partial);assert(utilityHistory[1].partial);
const missing=View.utilityHistory(p,View.report(p,'week'));assert(missing.every(row=>row.electricity===null&&row.accrued===null));
let breakdownReads=0;const utilityPanel=Panel.create({$,doc:{createElement:()=>new Node()},getPark:()=>uPark,getDemand:()=>u.snapshot(),getBilling:()=>u.billingSnapshot(),getBreakdown:()=>{breakdownReads++;return u.demandBreakdown()}});
// Restore tab listeners through the production panel factory; direct select mirrors navigation.
utilityPanel.paint();assert.equal(breakdownReads,0);utilityPanel.select('utilities');assert.equal(breakdownReads,1);
assert.equal($('finance-utility-history').children.length,3);assert.equal($('finance-utility-breakdown').children.length,2);assert.equal($('finance-utility-total').textContent,'$11');assert.equal($('finance-utility-owed').textContent,'$0');assert.equal($('finance-utility-current-estimate').textContent,'$264/day');
const charts=$('finance-utility-history').rebuilds;utilityPanel.paint();assert.equal($('finance-utility-history').rebuilds,charts);
$('finance-window').hidden=true;const previousReads=breakdownReads;utilityPanel.paint();assert.equal(breakdownReads,previousReads);
console.log('UTIL-02B: actual utility charts, partial tracking, exact paid/accrued values, estimates and visible-only dashboard passed.');
