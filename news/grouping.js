'use strict';
function groupStories(articles){
  const stop=new Set("a an the to of in on at for and or but as by is are was were be been being has have had it its he she they their his her with from that this these those over after before amid says said say will would could can may how why what who where when about into out up down more than new latest live update updates news report reports first two three one not no".split(" "));
  const words=t=>new Set((t.normalize("NFKD").toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>w.length>2&&!stop.has(w)).map(w=>w.length>4&&w.endsWith("s")?w.slice(0,-1):w));
  const dated=a=>Date.parse(a.publishedAt||"");
  const items=articles.map(a=>({a,w:words(a.title),t:dated(a)})).sort((a,b)=>(Number.isFinite(b.t)?b.t:0)-(Number.isFinite(a.t)?a.t:0)||a.a.url.localeCompare(b.a.url));
  const freq=new Map();for(const x of items)for(const w of x.w)freq.set(w,(freq.get(w)||0)+1);
  const weight=w=>1+Math.log((items.length+1)/((freq.get(w)||0)+1));
  function similar(x,y){
    if(!Number.isFinite(x.t)||!Number.isFinite(y.t)||Math.abs(x.t-y.t)>72*3600000)return false;
    const shared=[...x.w].filter(w=>y.w.has(w));
    if(shared.length<3)return false;
    const total=s=>[...s].reduce((n,w)=>n+weight(w),0);
    const intersection=total(shared),small=Math.min(total(x.w),total(y.w)),union=total(x.w)+total(y.w)-intersection;
    return intersection/union>=.43&&intersection/small>=.65;
  }
  const groups=[], index=new Map();
  for(const x of items){
    const candidates=new Map();
    for(const w of x.w)for(const id of index.get(w)||[])candidates.set(id,(candidates.get(id)||0)+1);
    const match=[...candidates].filter(([id,count])=>count>=3).map(([id])=>id).sort((a,b)=>a-b).find(id=>groups[id].length<15&&groups[id].every(y=>similar(x,y)));
    if(match!==undefined)groups[match].push(x);else{
      const id=groups.length;groups.push([x]);
      for(const w of x.w){if(!index.has(w))index.set(w,[]);index.get(w).push(id)}
    }
  }
  return groups.map(g=>({id:g.map(x=>x.a.url).sort()[0],articles:g.map(x=>x.a)}));
}
if(typeof module!=='undefined'&&module.exports)module.exports=groupStories;
