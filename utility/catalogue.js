'use strict';
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();
 else root.NexusUtilityCatalogue=factory();
})(globalThis,function catalogueFactory(){
 const categories=[
 ['calculators','Calculators','±','03'],['converters','Converters','⇄','04'],['time-date','Time & date','◷','05'],['text-developer','Text & developer','⌘','06'],['colour-design','Colour & design','◉','07'],['images','Image tools','▧','08'],['file-data','File & data','▤','09'],['currency-reference','Currency & reference','$','10']
 ].map(([id,name,icon,phase])=>Object.freeze({id,name,icon,phase}));
 const rows=[
 ['everyday-calculator','calculators','Everyday calculator','Basic arithmetic and memory.','math arithmetic'],
 ['scientific-calculator','calculators','Scientific calculator','Functions, powers and expressions.','math trigonometry'],
 ['percentage-calculator','calculators','Percentage calculator','Percent changes and proportions.','math percent'],
 ['unit-converter','converters','Unit converter','Metric, imperial, temperature and digital units.','length mass volume speed area weight bytes'],
 ['stopwatch','time-date','Stopwatch','Elapsed time and laps.','timer clock'],
 ['countdown','time-date','Countdown timer','Countdowns and presets.','alarm clock'],
 ['world-clock','time-date','World clock','Compare time zones.','timezone cities'],
 ['date-calculator','time-date','Date calculator','Calculate dates and intervals.','calendar days'],
 ['text-tools','text-developer','Text tools','Count, transform and replace text.','word character case'],
 ['json-formatter','text-developer','JSON formatter','Format and validate JSON.','developer pretty print'],
 ['encoding-tools','text-developer','Encoding tools','URL and Base64 encoding.','decode encode'],
 ['uuid-generator','text-developer','UUID generator','Generate unique identifiers.','guid random'],
 ['colour-picker','colour-design','Colour picker','HEX, RGB and HSL colours.','color hex rgb hsl'],
 ['palette-builder','colour-design','Palette builder','Create and reuse colour palettes.','color swatches'],
 ['gradient-builder','colour-design','Gradient builder','Preview and copy CSS gradients.','color css'],
 ['contrast-checker','colour-design','Contrast checker','Check foreground and background contrast.','accessibility wcag color'],
 ['image-resizer','images','Image resizer','Change image dimensions.','photo resize'],
 ['image-cropper','images','Image cropper','Crop images locally.','photo crop'],
 ['image-compressor','images','Image compressor','Adjust image size and quality.','photo compress'],
 ['image-converter','images','Image converter','Convert supported image formats.','png jpeg webp'],
 ['csv-inspector','file-data','CSV inspector','Inspect local tabular files.','spreadsheet table'],
 ['csv-json-converter','file-data','CSV / JSON converter','Convert tabular data formats.','spreadsheet data'],
 ['checksum-tool','file-data','Checksum tool','Calculate file checksums.','hash sha'],
 ['currency-converter','currency-reference','Currency converter','Exchange rates with freshness information.','fx money exchange'],
 ['discount-calculator','currency-reference','Discount calculator','Calculate discounts and sale prices.','shopping percent'],
 ['tip-calculator','currency-reference','Tip calculator','Calculate tips and split bills.','restaurant gratuity'],
 ['tax-calculator','currency-reference','Tax calculator','Apply a user-entered tax rate.','sales tax percent']
 ];
 const categoryMap=new Map(categories.map(c=>[c.id,c]));
 const tools=rows.map(([id,category,name,description,keywords])=>Object.freeze({id,category,name,description,keywords,phase:categoryMap.get(category).phase,status:'planned',module:null}));
 const byId=new Map(tools.map(t=>[t.id,t]));
 const get=id=>byId.get(id);
 function select({query='',category='all',view='all',favourites=[],recent=[]}={}){
  const terms=String(query).trim().toLowerCase().split(/\s+/).filter(Boolean);
  const source=view==='recent'?recent.map(get).filter(Boolean):tools;
  return source.filter(t=>{
   const c=categoryMap.get(t.category);
   return (category==='all'||t.category===category)&&(view!=='favourites'||favourites.includes(t.id))&&terms.every(term=>(t.name+' '+t.description+' '+t.keywords+' '+c.name).toLowerCase().includes(term));
  });
 }
 return Object.freeze({categories:Object.freeze(categories),tools:Object.freeze(tools),get,category:id=>categoryMap.get(id),select});
});
