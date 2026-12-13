'use strict';
(function(root){
 const D=root.EntertainmentCalendarData,U=root.NexusUI,C=root.EntertainmentCard;
 function create(doc,onChange){
  const $=id=>doc.getElementById(id),n=(tag,text,cls)=>U.element(tag,text,cls,doc),button=(text,fn,label)=>{const b=U.button(text,fn,label,doc);b.className='ent-button';return b};
  const state={view:root.matchMedia?.('(max-width: 640px)').matches?'list':'month',date:D.today(),region:'all',provider:'all',genre:'all',types:D.types.map(x=>x.id),limit:48,showUnknown:false};
  const panel=$('ent-calendar-controls'),typeHolder=$('ent-calendar-types'),genre=$('ent-calendar-genre'),dateInput=$('ent-calendar-date');
  const change=(fn)=>{fn();state.limit=48;onChange()};
  const views=['month','week','list'].map(v=>{const b=button(({month:'Month',week:'Week',list:'Upcoming'})[v],()=>change(()=>state.view=v));$('ent-calendar-views').append(b);return b});
  const types=D.types.map(t=>{const b=button(t.label,()=>change(()=>{state.types=state.types.includes(t.id)?state.types.filter(x=>x!==t.id):[...state.types,t.id]}));b.dataset.type=t.id;typeHolder.append(b);return b});
  function jump(d){if(D.day(d))change(()=>state.date=d)}
  $('ent-calendar-prev').onclick=()=>jump(state.view==='month'?D.shiftMonth(state.date,-1):D.add(state.date,state.view==='week'?-7:-30));
  $('ent-calendar-next').onclick=()=>jump(state.view==='month'?D.shiftMonth(state.date,1):D.add(state.date,state.view==='week'?7:30));
  $('ent-calendar-today').onclick=()=>jump(D.today());$('ent-calendar-tomorrow').onclick=()=>jump(D.add(D.today(),1));
  $('ent-calendar-thisweek').onclick=()=>change(()=>{state.view='week';state.date=D.today()});$('ent-calendar-nextmonth').onclick=()=>change(()=>{state.view='month';state.date=D.shiftMonth(D.today(),1)});
  dateInput.onchange=()=>jump(dateInput.value);
  $('ent-calendar-region').onchange=()=>change(()=>state.region=$('ent-calendar-region').value);
  $('ent-calendar-provider').onchange=()=>change(()=>state.provider=$('ent-calendar-provider').value);
  genre.onchange=()=>change(()=>state.genre=genre.value);
  $('ent-calendar-reset').onclick=()=>change(()=>{state.region=state.provider=state.genre='all';state.types=D.types.map(x=>x.id)});
  const option=(label,value)=>{const el=n('option',label);el.value=value;return el};
  let cached=null,cacheSnapshot;
  function data(s){if(cached===null||cacheSnapshot!==s){cacheSnapshot=s;cached=D.events(s)}return cached}
  function sync(s,mode){panel.hidden=mode!=='calendar';if(panel.hidden)return;
   U.setPressed(views,views[['month','week','list'].indexOf(state.view)]);
   types.forEach((b,i)=>b.setAttribute('aria-pressed',String(state.types.includes(D.types[i].id))));
   dateInput.value=state.date;$('ent-calendar-region').value=state.region;$('ent-calendar-provider').value=state.provider;
   const d=data(s),gs=[...new Set([...d.dated,...d.unknown].flatMap(x=>x.item.genres))].sort((a,b)=>a.localeCompare(b));if(state.genre!=='all'&&!gs.includes(state.genre))state.genre='all';
   genre.replaceChildren(option('All genres','all'),...gs.map(g=>option(g,g)));genre.value=state.genre;
  }
  const label=(d,opts)=>new Date(d+'T12:00:00Z').toLocaleDateString(undefined,{...opts,timeZone:'UTC'});
  const full=d=>label(d,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  function render(s,now){
   const all=data(s),dated=D.filter(all.dated,state),unknown=D.filter(all.unknown,state),r=D.range(state.date,state.view),today=D.today(now),section=n('section',undefined,'ent-shelf ent-calendar');
   section.append(n('h2',state.view==='month'?label(state.date,{month:'long',year:'numeric'}):label(r.start,{month:'short',day:'numeric',year:'numeric'})+' – '+label(r.end,{month:'short',day:'numeric',year:'numeric'})));
   section.append(n('p','Collected dates only · Toronto calendar days · Canadian network schedule covers up to 14 days; selected Canadian movie details and global TV premieres/next episodes are not exhaustive.','ent-meta'));
   const byDay=new Map();for(const ev of dated){if(!byDay.has(ev.date))byDay.set(ev.date,[]);byDay.get(ev.date).push(ev)}
   if(state.view!=='list'){
    const grid=n('div',undefined,'ent-calendar-grid');
    for(const name of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'])grid.append(n('span',name,'ent-calendar-weekday'));
    for(const d of D.cells(state.date,state.view)){const rows=byDay.get(d)||[],b=button(String(Number(d.slice(-2))),()=>jump(d),full(d)+' · '+rows.length+' releases');b.className='ent-calendar-day';b.dataset.outside=String(d<r.start||d>r.end);b.setAttribute('aria-pressed',String(d===state.date));if(d===today)b.setAttribute('aria-current','date');
     const dots=n('span',undefined,'ent-calendar-dots');for(const type of D.types)if(rows.some(x=>x.type===type.id)){const dot=n('span',undefined,'ent-calendar-dot');dot.dataset.type=type.id;dot.setAttribute('aria-hidden','true');dots.append(dot)}
     b.append(dots,n('span',rows.length?String(rows.length):'','ent-calendar-count'));grid.append(b)
    }section.append(grid)
   }
   const list=state.view==='list'?dated.filter(x=>x.date>=r.start&&x.date<=r.end):byDay.get(state.date)||[];
   section.append(n('h2',state.view==='list'?'Upcoming in selected range':full(state.date)));
   section.append(n('p',list.length+' dated release entries','ent-meta'));
   function card(ev){const wrap=n('div',undefined,'ent-calendar-event'),meta=n('span',D.types.find(x=>x.id===ev.type).label+' · '+(ev.region==='CA'?'Canada':'Global')+' · '+(ev.provider==='tmdb'?'TMDB':'TVmaze')+(ev.stale?' · Last known':''),'ent-calendar-event-type');meta.dataset.type=ev.type;wrap.append(meta);
    const item={...ev.item,date:ev.date,tvInfo:undefined};wrap.append(C.card(item,{dates:true,ranked:false}));if(ev.extra)wrap.append(n('span',ev.extra,'ent-meta'));return wrap}
   let day=null,holder;for(const ev of list.slice(0,state.limit)){if(day!==ev.date){day=ev.date;if(state.view==='list')section.append(n('h3',full(day),'ent-calendar-dateheading'));holder=n('div',undefined,'ent-posters ent-list');section.append(holder)}holder.append(card(ev))}
   if(!list.length)section.append(n('p','No collected dated releases match this selection. Other releases may exist outside our coverage.','ent-empty'));
   if(list.length>state.limit)section.append(button('Show more ('+(list.length-state.limit)+')',()=>{state.limit+=48;onChange()}));
   const unknownBox=n('details',undefined,'ent-diagnostics');unknownBox.open=state.showUnknown;unknownBox.ontoggle=()=>state.showUnknown=unknownBox.open;unknownBox.append(n('summary','Unscheduled / unverified dates ('+unknown.length+')'));
   if(unknown.length){const g=n('div',undefined,'ent-posters ent-list');for(const ev of unknown.slice(0,48))g.append(card(ev));unknownBox.append(g);if(unknown.length>48)unknownBox.append(n('p','Showing first 48 undated matches; narrow filters to browse others.','ent-meta'))}else unknownBox.append(n('p','No undated matches.','ent-meta'));section.append(unknownBox);
   return section;
  }
  return {state,sync,render};
 }
 root.EntertainmentCalendar=Object.freeze({create});
})(window);
