'use strict';
(function(root){
 const U=root.NexusUI;
 const n=(tag,cls,text)=>U.element(tag,text,cls);
 function dateLabel(s){if(!s)return '';const d=new Date(s+'T12:00:00Z');return Number.isFinite(+d)?d.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}):s;}
 function card(item,options={}){
  const a=n('a','ent-poster-card');a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';
  a.setAttribute('aria-label',item.title+(item.episode?' — '+item.episode:'')+' (opens source in new tab)');
  const art=n('div','ent-art');
  if(item.poster){const img=n('img');img.alt='';img.loading='lazy';img.decoding='async';img.width=342;img.height=513;img.addEventListener('error',()=>{img.remove();art.classList.add('ent-no-art')},{once:true});img.src=item.poster;art.append(img)}else art.classList.add('ent-no-art');
  if(options.ranked&&item.rank!==null)art.append(n('span','ent-rank','#'+item.rank));
  const copy=n('div','ent-card-copy');copy.append(n('strong','ent-title',item.title));
  if(item.episode)copy.append(n('span','ent-episode',item.episode));
  const meta=item.provider==='tvmaze'?[dateLabel(item.date),item.network]:[options.dates?dateLabel(item.date):item.date?.slice(0,4),item.rating===null?'':'★ '+item.rating.toFixed(1)];
  if(meta.filter(Boolean).length)copy.append(n('span','ent-meta',meta.filter(Boolean).join(' · ')));
  if(item.genres.length)copy.append(n('span','ent-card-genres',item.genres.slice(0,2).join(' · ')));
  a.append(art,copy);return a;
 }
 root.EntertainmentCard=Object.freeze({card,dateLabel});
})(window);
