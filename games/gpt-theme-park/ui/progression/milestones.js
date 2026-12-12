'use strict';

const ParkMilestoneView=(()=>{
 function render(root,statistics,milestones,metrics){
  const doc=root.ownerDocument;
  function node(tag,text,className){
   const el=doc.createElement(tag);
   if(text)el.textContent=text;
   if(className)el.className=className;
   return el;
  }
  if(!statistics){
   root.replaceChildren(node('p','Open a park to see its milestones and statistics.'));
   return;
  }
  const stats=statistics.snapshot(),rows=milestones.progress();
  const titles=Object.fromEntries(rows.map(row=>['milestone:'+row.id,row.title]));
  const currency=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
  const number=(id,value)=>metrics[id].currency?currency.format(value).replace(/\.00$/,''):value.toLocaleString();
  function requirements(rule){
   if(typeof rule==='string')return titles[rule]??rule;
   const [[operator,children]]=Object.entries(rule);
   return '('+children.map(requirements).join(operator==='any'?' or ':' and ')+')';
  }
  function card(grid,title){
   const article=node('article',null,'guide-card'),body=node('div',null,'guide-card-body');
   body.append(node('strong',title));article.append(body);grid.append(article);
   return body;
  }
  const goals=node('div',null,'guide-grid'),summary=node('div',null,'guide-grid');
  for(const row of rows){
   const body=card(goals,row.title);
   body.parentElement.dataset.milestoneId=row.id;
   body.parentElement.tabIndex=-1;
   for(const {metric,current,best,target} of row.targets){
    body.append(node('p',metrics[metric].label+' · '+number(metric,current)+' / '+number(metric,target)+
     (best===undefined?'':' · Best '+number(metric,best))));
   }
   const status=row.completed?'Completed':row.future?'Future goal':
    row.unmetRequirements?'Requires '+requirements(row.unmetRequirements):'In progress';
   body.append(node('small',status+(row.funding?' · '+(row.completed?'Awarded ':'Reward ')+number('grossSales',row.funding):'')));
  }
  for(const [id,metric] of Object.entries(metrics)){
   if(!metric.description)continue;
   const body=card(summary,metric.label+' · '+number(id,stats[id]));
   if(stats.best[id]!==undefined)body.append(node('small','All-time best · '+number(id,stats.best[id])));
   body.append(node('p',metric.description));
  }
  root.replaceChildren(node('h3','Milestones'),goals,node('h3','Park statistics'),summary);
 }
 return {render};
})();

if(typeof module!=='undefined')module.exports=ParkMilestoneView;
