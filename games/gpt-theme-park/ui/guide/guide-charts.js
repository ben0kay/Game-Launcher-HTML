'use strict';
// Lightweight, reusable, static SVG charts. No canvas, network or chart dependency.
const ParkGuideCharts=(()=>{
 const palette=['#8ed2f4','#ffbd85','#a7dfa8','#d4b6f6','#f1db83','#ef9ba8'];
 const ns='http://www.w3.org/2000/svg';
 function render(doc,spec){
  const el=(tag,cls,value)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n};
  const svgEl=(tag,attrs={},value)=>{const n=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=value;return n};
  const fig=el('figure','guide-chart');fig.append(el('h3','',spec.title),el('p','guide-chart-description',spec.description));
  const legend=el('div','guide-chart-legend');for(const [i,s] of spec.series.entries()){const item=el('span'),mark=el('i');mark.style.backgroundColor=palette[i%palette.length];mark.setAttribute('aria-hidden','true');item.append(mark,el('span','',s.label));legend.append(item)}fig.append(legend);
  const width=560,height=246,l=52,r=16,t=12,b=47,w=width-l-r,h=height-t-b;
  const svg=svgEl('svg',{viewBox:'0 0 '+width+' '+height,role:'img','aria-label':spec.title+'. Exact values are in the data table below.',class:'guide-chart-svg'});
  const ymin=spec.yMin??0,y=n=>t+h-(n-ymin)/(spec.yMax-ymin)*h,bar=spec.type==='bar',xmin=bar?0:spec.x[0],xmax=bar?spec.x.length:spec.x.at(-1),x=n=>l+(n-xmin)/(xmax-xmin)*w;
  for(let i=0;i<=4;i++){const value=ymin+(spec.yMax-ymin)*i/4,py=y(value);svg.append(svgEl('line',{x1:l,y1:py,x2:width-r,y2:py,class:'guide-chart-gridline'}),svgEl('text',{x:l-7,y:py+4,'text-anchor':'end',class:'guide-chart-tick'},String(Math.round(value*10)/10)))}
  svg.append(svgEl('line',{x1:l,y1:t,x2:l,y2:t+h,class:'guide-chart-axis'}),svgEl('line',{x1:l,y1:y(0),x2:width-r,y2:y(0),class:'guide-chart-axis'}));
  const ticks=bar?spec.x:(spec.xTicks??spec.x);
  for(const [i,label] of ticks.entries()){const px=bar?x(i+.5):x(label);svg.append(svgEl('text',{x:px,y:t+h+17,'text-anchor':'middle',class:'guide-chart-tick'},String(label)))}
  svg.append(svgEl('text',{x:l+w/2,y:height-4,'text-anchor':'middle',class:'guide-chart-label'},spec.xLabel),svgEl('text',{transform:'translate(13 '+(t+h/2)+') rotate(-90)','text-anchor':'middle',class:'guide-chart-label'},spec.yLabel));
  for(const [i,s] of spec.series.entries()){
   const color=palette[i%palette.length];
   if(bar){const group=w/spec.x.length,bw=group*.78/spec.series.length;
    for(const [j,n] of s.values.entries()){const rect=svgEl('rect',{x:x(j+.5)-group*.39+i*bw,y:Math.min(y(n),y(0)),width:Math.max(1,bw-2),height:Math.abs(y(n)-y(0)),rx:2,fill:color});rect.append(svgEl('title',{},spec.x[j]+': '+s.label+' '+n+spec.unit));svg.append(rect)}
   }else{
    svg.append(svgEl('polyline',{points:s.values.map((n,j)=>x(spec.x[j])+','+y(n)).join(' '),fill:'none',stroke:color,'stroke-width':2.8,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':['none','8 4','3 3','12 4 2 4','5 2'][i%5]}));
    for(const [j,n] of s.values.entries()){const dot=svgEl('circle',{cx:x(spec.x[j]),cy:y(n),r:2.7,fill:color});dot.append(svgEl('title',{},spec.x[j]+': '+s.label+' '+n+spec.unit));svg.append(dot)}
   }
  }
  fig.append(svg);
  const details=el('details','guide-chart-data'),summary=el('summary','','Show exact default values'),scroll=el('div','guide-chart-table-wrap'),table=el('table','guide-chart-table'),thead=el('thead'),head=el('tr');
  for(const label of [spec.xLabel,...spec.series.map(s=>s.label)]){const th=el('th','',label);th.scope='col';head.append(th)}thead.append(head);table.append(thead);
  const body=el('tbody');for(const [i,n] of spec.x.entries()){const tr=el('tr'),th=el('th','',String(n));th.scope='row';tr.append(th);for(const s of spec.series)tr.append(el('td','',s.values[i]+spec.unit));body.append(tr)}table.append(body);scroll.append(table);details.append(summary,scroll);fig.append(details);
  return fig;
 }
 return {render};
})();
if(typeof module!=='undefined')module.exports=ParkGuideCharts;
