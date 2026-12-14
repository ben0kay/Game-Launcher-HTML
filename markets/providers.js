'use strict';
// Display-only adapter: no extraction, scraping or caching of third-party quotes.
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./instruments.js'):root.NexusMarketInstruments);if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusMarketProviders=api})(typeof globalThis!=='undefined'?globalThis:this,function(instruments){
 const source=Object.freeze({id:'tradingview',name:'TradingView',mode:'display-only',cost:'Free branded embed',delay:'Delayed or unavailable depending on instrument and exchange',rawAccess:false,documentation:'https://www.tradingview.com/widget-docs/faq/data/'});
 function requireInstrument(id){const i=instruments.get(id);if(!i)throw Error('Unknown instrument');return i}
 function symbolUrl(id){const i=requireInstrument(id);return 'https://www.tradingview.com/symbols/'+encodeURIComponent(i.symbol.replace(':','-'))+'/'}
 function config(id,theme='dark'){const i=requireInstrument(id);return {symbols:[[i.name,i.symbol+'|12M']],chartOnly:false,width:'100%',height:'100%',locale:'en',colorTheme:theme==='light'?'light':'dark',autosize:true,showVolume:i.kind!=='index',showMA:false,hideDateRanges:false,hideMarketStatus:false,hideSymbolLogo:false,scalePosition:'right',scaleMode:'Normal',noTimeScale:false,valuesTracking:'3',changeMode:'price-and-percent',chartType:'area',dateRanges:['1w|60','1m|1D','6m|120','12m|1D','60m|1W']}}
 const overviewUrl='https://www.tradingview.com/markets/indices/quotes-americas/';
 function overviewConfig(theme='dark'){return {colorTheme:theme==='light'?'light':'dark',dateRange:'12M',locale:'en',width:'100%',height:'100%',showSymbolLogo:true,showChart:true,showFloatingTooltip:true,isTransparent:false,hideMarketStatus:false,tabs:[{title:'Canada & US',originalTitle:'Indices',symbols:instruments.benchmarks.map(i=>({s:i.symbol,d:i.name}))}]}}
 // Use the hosted iframe produced by the legacy embed, not an opaque srcdoc wrapper.
 function widgetUrl(id,theme='dark'){
  const overview=id==='overview',widget=overview?'market-overview':'symbol-overview';
  const settings=overview?overviewConfig(theme):config(id,theme);
  return 'https://www.tradingview-widget.com/embed-widget/'+widget+'/?locale=en#'+encodeURIComponent(JSON.stringify(settings));
 }
 return Object.freeze({source,config,symbolUrl,overviewConfig,widgetUrl,overviewUrl});
});
