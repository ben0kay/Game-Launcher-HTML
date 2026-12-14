'use strict';
// Read-only view of the public build catalogue. No second asset database.
const ParkAssetCodex=(()=>{
 function content(M){
  const seen=new Set();
  function entries(ids){
   const result=[];
   for(const id of ids??[]){
    const asset=M.items[id];
    if(!asset||seen.has(id))continue;
    seen.add(id);
    result.push({id,name:asset.name,w:asset.w,h:asset.h,cost:asset.cost,art:asset.capabilities?.catalogueArt,
     description:asset.description??'',height:asset.height,tags:M.buildingTags?.(id)??[]});
   }
   return result;
  }
  const categories=Object.entries(M.catalogue).map(([id,c])=>{
   const groups=c.groups?c.groups.map(g=>({id:g.key,title:g.title,assets:entries(g.ids)})):
    [{id:null,title:null,assets:entries(c.ids)}];
   return {id,title:c.title,icon:c.icon,groups,count:groups.reduce((n,g)=>n+g.assets.length,0)};
  });
  return {categories,total:seen.size};
 }
 const sortOptions=[['categories','Categories (default)'],['name','Name A–Z'],['triangles-desc','Triangles: high to low'],['triangles-asc','Triangles: low to high'],['size-desc','Tile area: large to small'],['size-asc','Tile area: small to large']];
 const compareName=(a,b)=>a.name.localeCompare(b.name,'en',{sensitivity:'base'})||a.id.localeCompare(b.id,'en');
 function sortedAssets(assets,mode,count=()=>null){
  const rows=assets.map(asset=>({asset,n:mode.startsWith('triangles-')?count(asset.id):mode.startsWith('size-')?asset.w*asset.h:null}));
  const direction=mode.endsWith('-desc')?-1:1;
  rows.sort((a,b)=>{
   if(mode!=='name'&&mode!=='categories'){
    const av=Number.isFinite(a.n),bv=Number.isFinite(b.n);
    if(av!==bv)return av?-1:1;
    if(av&&a.n!==b.n)return direction*(a.n-b.n);
   }
   return compareName(a.asset,b.asset);
  });
  return rows.map(r=>r.asset);
 }
 function render(root,M,doc=root.ownerDocument,thumbnails=null,visibility=null,openPreview=null){
  const {categories,total}=content(M);
  const el=(tag,cls,value)=>{
   const node=doc.createElement(tag);
   if(cls)node.className=cls;
   if(value!==undefined)node.textContent=value;
   return node;
  };
  function icon(symbol){
   const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('class','icon guide-building-icon');
   svg.setAttribute('aria-hidden','true');
   const use=doc.createElementNS('http://www.w3.org/2000/svg','use');
   use.setAttribute('href','#'+symbol);svg.append(use);return svg;
  }
  const pending=[],records=[],sections=[];
  root.replaceChildren();
  const toolbar=el('div','codex-toolbar'),label=el('label','codex-sort-label','Organize: '),select=el('select','codex-sort');
  select.setAttribute('aria-label','Organize assets');
  for(const [value,text] of sortOptions){const option=el('option','',text);option.value=value;select.append(option);}
  select.value='categories';label.append(select);
  toolbar.append(el('p','codex-total',total+' registered build items · '+categories.length+' categories'),label);root.append(toolbar);
  for(const category of categories){
   const section=el('details','codex-category'),summary=el('summary','codex-category-summary');
   summary.append(icon('i-'+category.icon),el('strong','',category.title),el('small','codex-count',category.count+' items'));
   section.append(summary);
   for(const group of category.groups){
    const block=el('section','codex-group');
    if(group.title)block.append(el('h3','codex-group-title',group.title+' · '+group.assets.length));
    if(!group.assets.length)block.append(el('p','codex-empty','No registered assets yet.'));
    else{
     const cards=el('div','guide-grid');
     for(const asset of group.assets){
      const card=el('article','guide-card codex-card'),body=el('div','guide-card-body');
      if(visibility?.hidden(asset.id)){
       card.className='guide-card codex-card research-secret';
       const emblem=el('span','asset-secret-emblem');emblem.setAttribute('aria-hidden','true');emblem.append(el('span','asset-lock-padlock'));
       card.setAttribute('aria-label','Locked · Discover through research');card.append(emblem);cards.append(card);records.push({asset,card,parent:cards,secret:true});continue;
      }
      card.dataset.assetId=asset.id;
      const interactive=typeof openPreview==='function'&&M.items[asset.id].capabilities?.placement!=='landPurchase';
      const fallback=icon(asset.art||'i-'+category.icon),art=el(interactive?'button':'div','codex-art');
      if(interactive){
       art.type='button';art.classList.add('codex-art-interactive');
       art.setAttribute('aria-label','View '+asset.name+' in 3D');art.title='View in 3D';
       art.addEventListener('click',()=>{if(!visibility?.hidden(asset.id))openPreview(asset.id,art);});
      }
      art.append(fallback);card.append(art,body);
      const nonvisual=M.items[asset.id].capabilities?.placement==='landPurchase';
      const triangleLine=el('small','codex-triangles',nonvisual?'Triangles: 0':'Triangles: —');
      triangleLine.title=nonvisual?'No physical model':'Normal-detail rest-pose preview mesh; excludes guests, construction, upgrades, custom track and extra render passes.';
      const applyTriangles=n=>{triangleLine.textContent='Triangles: '+(Number.isSafeInteger(n)&&n>=0?n.toLocaleString('en-US'):'Unavailable');};
      if(thumbnails&&!nonvisual)pending.push({id:asset.id,target:art,applyTriangles,apply:src=>{
       const img=el('img','codex-thumbnail');img.alt='';img.draggable=false;img.decoding='async';img.src=src;
       img.addEventListener('error',()=>art.replaceChildren(fallback),{once:true});art.replaceChildren(img);
      }});
      body.append(el('strong','',asset.name),el('small','',asset.w+' × '+asset.h+' tiles · $'+asset.cost.toLocaleString('en-US')));
      const prestige=M.assetPrestige?.(asset.id,true);
      if(prestige){
       const badge=el('span','codex-prestige-emblem',M.assetPrestige(asset.id).slice('Prestige '.length));
       badge.dataset.prestige=String(M.assetTier(asset.id).tier);
       badge.title=prestige;
       badge.setAttribute('role','img');badge.setAttribute('aria-label',prestige);
       card.className+=' has-prestige';card.append(badge);
      }
      if(M.items[asset.id].unlockRequirements!==undefined){
       const requirements=el('small','codex-requirements');
       requirements.hidden=true;body.append(requirements);
      }
      if(asset.description)body.append(el('p','codex-description',asset.description));
      if(asset.height!==undefined)body.append(el('small','codex-height','Height: '+asset.height+' world units'));
      body.append(triangleLine);
      if(asset.tags.length){
       const tags=el('ul','structure-tags codex-tags');tags.setAttribute('aria-label','Asset tags');
       for(const label of asset.tags)tags.append(el('li','',label));
       body.append(tags);
      }
      cards.append(card);records.push({asset,card,parent:cards,secret:false,nonvisual,applyTriangles});
     }
     block.append(cards);
    }
    section.append(block);
   }
   root.append(section);sections.push(section);
  }
  // Native expandable categories keep even a large catalogue compact on phones.
  const first=root.querySelector('.codex-category');
  if(first)first.open=true;
  const flat=el('div','guide-grid codex-flat'),byId=new Map(records.map(r=>[r.asset.id,r]));
  let mode='categories';
  function setSort(next){
   if(!sortOptions.some(([key])=>key===next)||next===mode)return;
   mode=next;select.value=next;
   if(next==='categories'){
    // Restore original groups and their expanded state; move cards rather than rebuild.
    for(const record of records)record.parent.append(record.card);
    root.replaceChildren(toolbar,...sections);
    return;
   }
   const disclosed=records.filter(r=>!r.secret);
   const count=id=>{
    const record=byId.get(id),n=record.nonvisual?0:thumbnails?.triangleCount?.(id)??null;
    record.applyTriangles(n);return n;
   };
   const ordered=sortedAssets(disclosed.map(r=>r.asset),next,count);
   flat.replaceChildren(...ordered.map(a=>byId.get(a.id).card),...records.filter(r=>r.secret).map(r=>r.card));
   root.replaceChildren(toolbar,flat);
  }
  select.onchange=()=>setSort(select.value);
  thumbnails?.observe(root,pending);
  return {total,categories:categories.length,setSort};
 }
 function updateRequirements(root,model,describe,park){
  for(const card of root.querySelectorAll('[data-asset-id]')){
   const line=card.querySelector('.codex-requirements');
   if(!line)continue;
   const id=card.dataset.assetId,staticRule=model.items[id].unlockRequirements;
   const state=park?model.assetAvailability(park,id):null;
   const text=describe(state?state.unmetRequirements:staticRule);
   line.textContent=text?'Requires '+text:state?.available&&describe(staticRule)?'Available in this park':'';
   line.hidden=!line.textContent;
  }
 }
 return {content,render,updateRequirements,sortedAssets};
})();
if(typeof module!=='undefined')module.exports=ParkAssetCodex;
