'use strict';
// Country mentions only: neither publisher location nor event coordinates.
const GEO_ALIASES={"USA":["United States","U.S.","U.S.A.","US","USA","American","Americans","Washington DC","White House","New York City","New York","Los Angeles","California","Texas","Florida","Chicago","Seattle","San Francisco","Pentagon","Boston","Philadelphia","Minneapolis","Detroit","Atlanta","Arizona","Nevada","Colorado","Ohio","Oregon","Michigan","Wisconsin","Georgia state","North Carolina","South Carolina","Virginia","Pennsylvania","Hawaii","Alaska"],"CAN":["Canada","Canadian","Canadians","Toronto","Ottawa","Montreal","Montréal","Vancouver","Calgary","Edmonton","Winnipeg","Ontario","Quebec","Québec","British Columbia","Alberta","Saskatchewan","Manitoba","Nova Scotia","New Brunswick","Newfoundland","Nunavut","Yukon","Halifax"],"GBR":["United Kingdom","U.K.","UK","Britain","British","England","English","Scotland","Scottish","Wales","Welsh","Northern Ireland","London","Manchester","Birmingham","Glasgow","Edinburgh","Liverpool","Westminster","Downing Street","Belfast"],"IRL":["Ireland","Irish","Dublin"],"FRA":["France","French","Paris","Marseille"],"DEU":["Germany","German","Berlin","Munich","Hamburg"],"ITA":["Italy","Italian","Rome","Milan","Venice"],"ESP":["Spain","Spanish","Madrid","Barcelona"],"PRT":["Portugal","Portuguese","Lisbon"],"NLD":["Netherlands","Dutch","Amsterdam","The Hague"],"BEL":["Belgium","Belgian","Brussels"],"CHE":["Switzerland","Swiss","Geneva","Zurich"],"AUT":["Austria","Austrian","Vienna"],"POL":["Poland","Polish","Warsaw"],"CZE":["Czechia","Czech Republic","Czech","Prague"],"SVK":["Slovakia","Slovak","Bratislava"],"HUN":["Hungary","Hungarian","Budapest"],"ROU":["Romania","Romanian","Bucharest"],"BGR":["Bulgaria","Bulgarian","Sofia"],"GRC":["Greece","Greek","Athens"],"NOR":["Norway","Norwegian","Oslo"],"SWE":["Sweden","Swedish","Stockholm"],"FIN":["Finland","Finnish","Helsinki"],"DNK":["Denmark","Danish","Copenhagen"],"ISL":["Iceland","Icelandic","Reykjavik"],"EST":["Estonia","Estonian","Tallinn"],"LVA":["Latvia","Latvian","Riga"],"LTU":["Lithuania","Lithuanian","Vilnius"],"UKR":["Ukraine","Ukrainian","Ukrainians","Kyiv","Kiev","Kharkiv","Odesa","Odessa","Donetsk","Luhansk","Zaporizhzhia","Crimea"],"RUS":["Russia","Russian","Russians","Moscow","Kremlin","St Petersburg","Saint Petersburg","Siberia"],"BLR":["Belarus","Belarusian","Minsk"],"MDA":["Moldova","Moldovan","Chisinau"],"SRB":["Serbia","Serbian","Belgrade"],"HRV":["Croatia","Croatian","Zagreb"],"BIH":["Bosnia and Herzegovina","Bosnia","Bosnian","Sarajevo"],"ALB":["Albania","Albanian","Tirana"],"MKD":["North Macedonia","Macedonian","Skopje"],"MNE":["Montenegro","Montenegrin","Podgorica"],"SVN":["Slovenia","Slovenian","Ljubljana"],"KOS":["Kosovo","Kosovar","Pristina"],"CHN":["China","Chinese","Beijing","Shanghai","Shenzhen","Guangzhou","Xinjiang","Tibet"],"TWN":["Taiwan","Taiwanese","Taipei"],"HKG":["Hong Kong"],"JPN":["Japan","Japanese","Tokyo","Osaka","Kyoto"],"KOR":["South Korea","South Korean","Seoul"],"PRK":["North Korea","North Korean","Pyongyang"],"IND":["India","Indian","Indians","New Delhi","Delhi","Mumbai","Bengaluru","Bangalore","Kolkata","Chennai"],"PAK":["Pakistan","Pakistani","Islamabad","Karachi","Lahore"],"BGD":["Bangladesh","Bangladeshi","Dhaka"],"LKA":["Sri Lanka","Sri Lankan","Colombo"],"NPL":["Nepal","Nepali","Kathmandu"],"AFG":["Afghanistan","Afghan","Kabul"],"MMR":["Myanmar","Burmese","Burma","Yangon"],"THA":["Thailand","Thai","Bangkok"],"VNM":["Vietnam","Vietnamese","Hanoi","Ho Chi Minh City"],"KHM":["Cambodia","Cambodian","Phnom Penh"],"LAO":["Laos","Laotian","Vientiane"],"MYS":["Malaysia","Malaysian","Kuala Lumpur"],"SGP":["Singapore","Singaporean"],"IDN":["Indonesia","Indonesian","Jakarta","Bali"],"PHL":["Philippines","Philippine","Filipino","Manila"],"MNG":["Mongolia","Mongolian","Ulaanbaatar"],"KAZ":["Kazakhstan","Kazakh","Astana"],"UZB":["Uzbekistan","Uzbek","Tashkent"],"ISR":["Israel","Israeli","Israelis","Tel Aviv","Jerusalem","Haifa"],"PSX":["Palestine","Palestinian","Palestinians","Gaza","Gaza Strip","West Bank","Ramallah"],"IRN":["Iran","Iranian","Tehran"],"IRQ":["Iraq","Iraqi","Baghdad"],"SYR":["Syria","Syrian","Damascus","Aleppo"],"LBN":["Lebanon","Lebanese","Beirut"],"JOR":["Jordanian","Amman"],"SAU":["Saudi Arabia","Saudi","Riyadh","Jeddah"],"ARE":["United Arab Emirates","UAE","U.A.E.","Dubai","Abu Dhabi"],"QAT":["Qatar","Qatari","Doha"],"KWT":["Kuwait","Kuwaiti"],"OMN":["Oman","Omani","Muscat"],"YEM":["Yemen","Yemeni","Sanaa","Aden"],"TUR":["Türkiye","Turkish","Ankara","Istanbul"],"ARM":["Armenia","Armenian","Yerevan"],"AZE":["Azerbaijan","Azerbaijani","Baku"],"GEO":["Georgian capital","Tbilisi"],"CYP":["Cyprus","Cypriot","Nicosia"],"AUS":["Australia","Australian","Sydney","Melbourne","Canberra","Brisbane","Perth"],"NZL":["New Zealand","New Zealander","Auckland","Wellington"],"PNG":["Papua New Guinea","Port Moresby"],"FJI":["Fiji","Fijian","Suva"],"MEX":["Mexico","Mexican","Mexico City","Guadalajara"],"BRA":["Brazil","Brazilian","Brasilia","São Paulo","Sao Paulo","Rio de Janeiro"],"ARG":["Argentina","Argentinian","Argentine","Buenos Aires"],"CHL":["Chile","Chilean","Santiago de Chile"],"COL":["Colombia","Colombian","Bogotá","Bogota"],"PER":["Peru","Peruvian","Lima"],"VEN":["Venezuela","Venezuelan","Caracas"],"ECU":["Ecuador","Ecuadorian","Quito"],"BOL":["Bolivia","Bolivian","La Paz"],"URY":["Uruguay","Uruguayan","Montevideo"],"PRY":["Paraguay","Paraguayan","Asunción"],"CUB":["Cuba","Cuban","Havana"],"HTI":["Haiti","Haitian","Port-au-Prince"],"DOM":["Dominican Republic","Dominican"],"GTM":["Guatemala","Guatemalan"],"SLV":["El Salvador","Salvadoran"],"HND":["Honduras","Honduran"],"NIC":["Nicaragua","Nicaraguan"],"CRI":["Costa Rica","Costa Rican"],"PAN":["Panama","Panamanian","Panama City"],"JAM":["Jamaica","Jamaican"],"GUY":["Guyana","Guyanese"],"EGY":["Egypt","Egyptian","Cairo"],"LBY":["Libya","Libyan","Tripoli"],"TUN":["Tunisia","Tunisian","Tunis"],"DZA":["Algeria","Algerian","Algiers"],"MAR":["Morocco","Moroccan","Rabat","Casablanca"],"SDN":["Sudan","Sudanese","Khartoum","Darfur"],"ETH":["Ethiopia","Ethiopian","Addis Ababa"],"SOM":["Somalia","Somali","Mogadishu"],"KEN":["Kenya","Kenyan","Nairobi"],"UGA":["Uganda","Ugandan","Kampala"],"TZA":["Tanzania","Tanzanian","Dar es Salaam"],"RWA":["Rwanda","Rwandan","Kigali"],"COD":["Democratic Republic of the Congo","DR Congo","DRC","Kinshasa"],"COG":["Republic of the Congo","Brazzaville"],"NGA":["Nigeria","Nigerian","Abuja","Lagos"],"GHA":["Ghana","Ghanaian","Accra"],"SEN":["Senegal","Senegalese","Dakar"],"MLI":["Mali","Malian","Bamako"],"BFA":["Burkina Faso","Ouagadougou"],"NER":["Nigerien","Niamey"],"TCD":["Chadian","N'Djamena"],"ZAF":["South Africa","South African","Johannesburg","Cape Town","Pretoria"],"ZWE":["Zimbabwe","Zimbabwean","Harare"],"ZMB":["Zambia","Zambian","Lusaka"],"MOZ":["Mozambique","Mozambican","Maputo"],"AGO":["Angola","Angolan","Luanda"],"MDG":["Madagascar","Malagasy","Antananarivo"],"NAM":["Namibia","Namibian","Windhoek"],"BWA":["Botswana","Gaborone"],"MRT":["Mauritania","Mauritanian"],"GIN":["Guinea","Guinean"],"SLE":["Sierra Leone","Sierra Leonean"],"LBR":["Liberia","Liberian"],"CIV":["Ivory Coast","Côte d'Ivoire","Ivorian"]};
GEO_ALIASES.SDS=["South Sudan","South Sudanese","Juba"];
const GEO_AMBIGUOUS=new Set(['turkey','jordan','georgia','chad','niger','congo','guinea','georgia state','english','polish','french','dutch','thai','lima','victoria','santiago','mobile','reading']);
function geoNormalize(s){return String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').replace(/[’‘]/g,"'").toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function geoIndex(countries){
 const entries=[], seen=new Set();
 for(const c of countries){
  for(const raw of [c.name,...(GEO_ALIASES[c.id]||[])]){
   const alias=geoNormalize(raw);
   if(alias.length<3||GEO_AMBIGUOUS.has(alias)||alias==='u s'||alias==='u k')continue;
   const key=c.id+'|'+alias;if(seen.has(key))continue;seen.add(key);
   entries.push({id:c.id,alias,parts:alias.split(' ').length});
  }
 }
 return entries.sort((a,b)=>b.parts-a.parts||b.alias.length-a.alias.length);
}
function geoMentions(title,index){
 const raw=String(title||''), norm=' '+geoNormalize(raw)+' ', ids=new Set(), used=[];
 for(const e of index){
  let start=norm.indexOf(' '+e.alias+' ');
  while(start!==-1){
   const end=start+e.alias.length+1;
   if(!used.some(r=>start<r[1]&&end>r[0])){ids.add(e.id);used.push([start,end]);break}
   start=norm.indexOf(' '+e.alias+' ',start+1);
  }
 }
 if(/(?:^|[^\p{L}\p{N}])(?:US|U\.S\.|USA|U\.S\.A\.)(?=$|[^\p{L}\p{N}])/u.test(raw))ids.add('USA');
 if(/(?:^|[^\p{L}\p{N}])(?:UK|U\.K\.)(?=$|[^\p{L}\p{N}])/u.test(raw))ids.add('GBR');
 // Common city/state names can be ambiguous. Never turn "us" into United States.
 return [...ids];
}
function geoCoverage(articles,index,hours,now=Date.now()){
 const byCountry=new Map(), mapped=new Set(), eligible=[];
 for(const a of articles){
  const t=Date.parse(a.publishedAt||'');
  if(!Number.isFinite(t)||t<now-hours*3600000||t>now+3600000)continue;
  eligible.push(a);
  for(const id of geoMentions(a.title,index)){
   if(!byCountry.has(id))byCountry.set(id,[]);
   byCountry.get(id).push(a);mapped.add(a.url);
  }
 }
 for(const v of byCountry.values())v.sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt));
 return {byCountry,mapped,eligible};
}
if(typeof module!=='undefined'&&module.exports)module.exports={geoIndex,geoMentions,geoCoverage};
