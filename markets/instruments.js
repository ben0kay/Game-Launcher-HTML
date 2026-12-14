'use strict';
// Stable listing identities; the provider symbol is separate from the canonical ID.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusMarketInstruments=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const entries=[
 ['XTSE:RY','Royal Bank of Canada','TSX','CAD','stock','TSX:RY'],
 ['XTSE:SHOP','Shopify','TSX','CAD','stock','TSX:SHOP'],
 ['XTSE:ENB','Enbridge','TSX','CAD','stock','TSX:ENB'],
 ['XTSE:XIU','iShares S&P/TSX 60 Index ETF','TSX','CAD','etf','TSX:XIU'],
 ['XTSE:XIC','iShares Core S&P/TSX Capped Composite Index ETF','TSX','CAD','etf','TSX:XIC'],
 ['XNAS:AAPL','Apple','Nasdaq','USD','stock','NASDAQ:AAPL'],
 ['XNAS:MSFT','Microsoft','Nasdaq','USD','stock','NASDAQ:MSFT'],
 ['XNAS:NVDA','NVIDIA','Nasdaq','USD','stock','NASDAQ:NVDA'],
 ['XNYS:KO','Coca-Cola','NYSE','USD','stock','NYSE:KO'],
 ['ARCX:SPY','SPDR S&P 500 ETF Trust','NYSE Arca','USD','etf','AMEX:SPY'],
 ['XNAS:QQQ','Invesco QQQ Trust','Nasdaq','USD','etf','NASDAQ:QQQ'],
 ['XTSE:TSX','S&P/TSX Composite','TSX','CAD','index','TSX:TSX'],
 ['INDX:SPX','S&P 500','S&P Dow Jones Indices','USD','index','SP:SPX'],
 ['XNAS:IXIC','Nasdaq Composite','Nasdaq','USD','index','NASDAQ:IXIC'],
 ['INDX:DJI','Dow Jones Industrial Average','S&P Dow Jones Indices','USD','index','DJ:DJI']
 ].map(([id,name,exchange,currency,kind,symbol])=>Object.freeze({id,name,exchange,currency,kind,symbol}));
 const byId=new Map(entries.map(i=>[i.id,i]));
 const benchmarks=Object.freeze(['XTSE:TSX','INDX:SPX','XNAS:IXIC','INDX:DJI'].map(id=>byId.get(id)));
 return Object.freeze({entries:Object.freeze(entries),benchmarks,get:id=>byId.get(id)||null});
});
