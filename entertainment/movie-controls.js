'use strict';
(function(root){
 const U=root.NexusUI;
 function create(doc,onChange,{kind='movie',model=root.EntertainmentMovies}={}){
  const D=model,prefix='ent-'+kind+'-';
  const $=id=>doc.getElementById(id),state=D.defaults(),holder=$(prefix+'controls'),categories=$(prefix+'categories'),search=$(prefix+'search'),year=$(prefix+'year'),rating=$(prefix+'rating'),sort=$(prefix+'sort'),external=$(prefix+'external');
  const option=(label,value)=>{const el=U.element('option',label);el.value=value;return el};
  for(const f of D.sorts)sort.append(option(f.label,f.id));
  const buttons=D.categories.map(c=>{const b=U.button(c.label,()=>{state.category=c.id;state.year='';onChange(true)},c.label);b.className='ent-button';categories.append(b);return b});
  function sync(snapshot,mode,now){
   holder.hidden=mode!==kind;if(holder.hidden)return;
   U.setPressed(buttons,buttons[D.categories.findIndex(c=>c.id===state.category)]);
   const years=D.years(snapshot,state.category,now);if(state.year&&!years.includes(state.year))state.year='';
   year.replaceChildren(option('All years',''),...years.map(y=>option(y,y)));year.value=state.year;rating.value=state.rating;sort.value=state.sort;
   const q=state.query.trim();external.hidden=!q;external.href='https://www.themoviedb.org/search/'+kind+'?query='+encodeURIComponent(q);
  }
  search.oninput=()=>{state.query=search.value.slice(0,160);onChange(false)};
  year.onchange=()=>{state.year=year.value;onChange(false)};
  rating.onchange=()=>{state.rating=rating.value;onChange(false)};
  sort.onchange=()=>{state.sort=sort.value;onChange(false)};
  $(prefix+'reset').onclick=()=>{Object.assign(state,D.defaults());search.value='';onChange(true)};
  return {state,sync};
 }
 root.EntertainmentDiscoveryControls=Object.freeze({create});
 root.EntertainmentMovieControls=root.EntertainmentDiscoveryControls;
})(window);
