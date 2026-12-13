'use strict';
(function(root){
 const D=root.EntertainmentChartData,U=root.NexusUI,C=root.EntertainmentCard,O=root.EntertainmentOverview;
 function create(doc,onChange){
  const $=id=>doc.getElementById(id),n=(tag,text,cls)=>U.element(tag,text,cls,doc),state={kind:'movie',metric:'daily'},panel=$('ent-chart-controls');
  const buttons=D.metrics.map(m=>{const b=U.button(m.label,()=>{state.metric=m.id;onChange()},m.label,doc);b.className='ent-button';$('ent-chart-metrics').append(b);return b});
  const media=D.kinds.map(kind=>{const b=U.button(kind==='movie'?'Movies':'TV Shows',()=>{state.kind=kind;onChange()},undefined,doc);b.className='ent-button';$('ent-chart-kinds').append(b);return b});
  function sync(mode){panel.hidden=mode!=='charts';if(!panel.hidden){U.setPressed(buttons,buttons[D.metrics.findIndex(m=>m.id===state.metric)]);U.setPressed(media,media[D.kinds.indexOf(state.kind)])}}
  const stamp=s=>new Date(s).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
  const week=s=>{const end=new Date(s+'T12:00:00Z'),start=new Date(+end-6*86400000);return start.toISOString().slice(0,10)+' – '+s};
  function render(snapshot,now){
   const box=n('section',undefined,'ent-shelf ent-chart'),netflix=state.metric==='netflix',metric=D.metrics.find(m=>m.id===state.metric),id=D.feedId(state.kind,state.metric),feed=snapshot?.feeds?.[id],data=D.validNetflix(snapshot?.netflix)?snapshot.netflix:null,chart=data?.charts[state.kind],history=D.validHistory(snapshot?.chartHistory)?snapshot.chartHistory[id]:null;
   const prior=netflix?chart?.previous?.rows:history?.currentAt===feed?.updatedAt?history?.rows:null,rows=netflix?chart?.current?.rows||[]:(feed?.items||[]).filter(x=>x.rank>=1&&x.rank<=10).sort((a,b)=>a.rank-b.rank);
   const title=(state.kind==='movie'?'Movies':'TV shows')+' · '+metric.label;
   box.append(n('h2',title),n('p',netflix?'Netflix · Canada · weekly viewing rank (no country view totals published)':'TMDB · Global · '+metric.metric+' · not streaming viewership','ent-meta'));
   const source=n('a',netflix?'Official Netflix Top 10 ↗':'TMDB source ↗','ent-link');source.href=netflix?'https://www.netflix.com/tudum/top10/canada'+(state.kind==='tv'?'/tv':''):'https://www.themoviedb.org/'+state.kind;source.target='_blank';source.rel='noopener noreferrer';box.append(source);
   const status=netflix?data?.status||'waiting':O.health(snapshot,[id],now);
   const report=netflix?(chart?'Reporting week: '+week(chart.current.week):'No published Canadian chart collected'):(feed?.updatedAt?'Collected: '+stamp(feed.updatedAt):'Awaiting collection');
   box.append(n('p',report+' · '+status,'ent-meta'));
   box.append(n('p',prior?(netflix?'Movement vs week '+week(chart.previous.week):'Movement vs previous collection '+stamp(history.previousAt)):'No comparable previous ranking yet.','ent-meta'));
   if(!rows.length){box.append(n('p',netflix?'Official source unavailable or not yet collected. Use the source link above.':'No collected ranking yet.','ent-empty'));return box}
   const list=n('ol',undefined,'ent-chart-list');
   for(const x of rows){const li=n('li',undefined,'ent-chart-row');li.value=x.rank;li.append(n('strong','#'+x.rank,'ent-chart-rank'));
    if(netflix){const label=n('div',undefined,'ent-chart-title');label.append(n('strong',x.title));if(x.season)label.append(n('span',x.season,'ent-meta'));li.append(label)}
    else {const card=C.card(x,{ranked:false,dates:false});li.append(card)}
    const mv=D.movement(x.id,x.rank,prior),label=!mv?'—':mv.outside?'Outside prior 10':mv.delta>0?'↑ '+mv.delta:mv.delta<0?'↓ '+(-mv.delta):'— Same';
    const change=n('span',label,'ent-chart-move');change.dataset.direction=!mv||mv.outside||!mv.delta?'flat':mv.delta>0?'up':'down';li.append(change);list.append(li)
   }box.append(list);return box
  }
  return {state,sync,render};
 }
 root.EntertainmentCharts=Object.freeze({create});
})(window);
