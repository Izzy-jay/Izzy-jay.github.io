/* Standalone, local-only place discovery contract. No network, storage or geolocation. */
(function(root){
'use strict';
const types=Object.freeze({store:'Store',market:'Market',restaurant:'Restaurant'});
const data=typeof module!=='undefined'&&module.exports?require('./places-data.js'):root.YumBamPlacesData;
if(!data||data.counties.length!==47)throw Error('County directory unavailable');
const counties=data.counties,countySources=data.countySources;
const sourcePrices=typeof module!=='undefined'&&module.exports?require('./places-price-data.js'):root.YumBamPublishedPriceData;
if(!sourcePrices||sourcePrices.records.length!==7)throw Error('Published price references unavailable');
const direction=destination=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(destination);
const directory=Object.freeze([
 Object.freeze({id:'naivas-nyeri',county:'Nyeri',town:'Nyeri',offers:Object.freeze(['Fruit','Vegetables','Dairy','Bakery','Pantry goods','Meat','Poultry']),name:'Naivas Supermarket Nyeri',type:'store',area:'Nyeri town, next to the main bus terminus',detail:'Retailer lists fruit, vegetables, dairy, bakery, pantry goods, meat and poultry. Branch-specific availability is unknown.',tags:'groceries produce fruit vegetables dairy bakery pantry meat poultry supermarket',source:'https://naivas.info/locations/naivas-nyeri/',checked:'2027-01-01',maps:direction('Naivas Supermarket Nyeri, Nyeri town, Kenya')}),
 Object.freeze({id:'mudavadi-market',county:'Nyeri',town:'Nyeri',offers:Object.freeze(['Fruit','Cereals']),name:'Mudavadi Market',type:'market',area:'Nyeri Town',detail:'A historical county notice documents fruit and cereal traders at the market. Present vendors, stock and hours are unknown.',tags:'market fruit cereals grains produce traders',source:'https://www.nyeri.go.ke/traders-settle-in-new-mudavadi-market-in-nyeri-town/',checked:'2027-01-01',maps:direction('Mudavadi Market, Nyeri Town, Kenya')}),
 Object.freeze({id:'wendo-nyeri',county:'Nyeri',town:'Nyeri',offers:Object.freeze(['Coffee','Bistro food']),name:'Wendo Coffee & Bistro',type:'restaurant',area:'Kimathi Way, Nyeri',detail:'Coffee and bistro food; menu, prices and hours not verified here.',tags:'coffee cafe bistro restaurant meals',source:'https://www.wendoz.co.ke/locations',checked:'2027-01-01',maps:direction('Wendo Coffee & Bistro, Kimathi Way, Nyeri, Kenya')}),
 Object.freeze({id:'mpeta-nyeri',county:'Nyeri',town:'Nyeri',offers:Object.freeze(['Kenyan dishes','International dishes']),name:'Mpeta House Restaurant',type:'restaurant',area:'Garden Estate, opposite GK Prison King’ong’o, Nyeri–Nanyuki Highway',detail:'Restaurant describes Kenyan and international dishes. Menu, prices and hours not verified here.',tags:'restaurant Kenyan international dishes meals',source:'https://www.mpetahouse.com/restaurant.html',checked:'2027-01-01',maps:direction('Mpeta House Restaurant, Nyeri, Kenya')}),
 ...data.records
]);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
// Static source references are isolated from session-only user observations.
// A source price is never a persisted shopping value or a live retailer quote.
const publishedGroups=sourcePrices.groups,publishedRecords=sourcePrices.records,retailerOffers=sourcePrices.retailerOffers;
function publishedPrices({group='',merchant='',term=''}={}){
 const q=searchKey(term).slice(0,80);
 return publishedRecords.filter(p=>(!group||p.group===group)&&(!merchant||p.merchantId===merchant)&&(!q||searchKey(p.itemLabel+' '+publishedGroups[p.group].label+' '+(directory.find(x=>x.id===p.merchantId)?.name||'')).includes(q)));
}
function sourcePricePerKg(p){
 return Number.isSafeInteger(p?.cents)&&p.cents>0&&Number.isSafeInteger(p.quantityGrams)&&p.quantityGrams>0?p.cents*1000/p.quantityGrams/100:null;
}
function referenceStatus(checkedDate,today){
 if(!validDate(today,'9999-12-31')||!validDate(checkedDate,'9999-12-31')||today<checkedDate)return 'Check the source date; live price unverified.';
 if(today>checkedDate)return 'Older advertised reference — recheck seller for today’s price.';
 return 'Source checked today — live price and stock unverified.';
}

const normalize=x=>typeof x==='string'?x.normalize('NFKC').trim().replace(/\s+/g,' '):'';
const searchKey=x=>normalize(x).normalize('NFKD').replace(/\p{M}/gu,'').replace(/[’‘]/g,"'").toLowerCase();
const knownCounty=name=>counties.some(([c])=>c===name);
const starterTowns=(county='',drafts=[])=>Array.from(new Set([...counties.filter(([c])=>!county||c===county).flatMap(([,towns])=>towns),...[...directory,...drafts].filter(p=>!county||p.county===county).map(p=>p.town)])).sort((a,b)=>a.localeCompare(b,'en'));
function coords(lat,lng){
 const xs=[lat,lng];if(!xs.every(x=>typeof x==='string'&&/^[+-]?\d{1,3}(?:\.\d{1,8})?$/.test(x.trim())))return null;
 const [a,b]=xs.map(Number);if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a)>90||Math.abs(b)>180)return null;
 return direction(a+','+b);
}
function mapsLink(input){
 if(typeof input!=='string')return null;
 input=input.trim();if(!input||input.length>1500||/\/\.{1,2}(?:\/|[?#]|$)/.test(input)||/[\s\\\u0000-\u001f\u007f]/.test(input)||/%(?:0[0-9a-f]|1[0-9a-f]|7f|5c|25)/i.test(input)||/%(?:2f|2e)/i.test(input.split('?')[0]))return null;
 try{
  const u=new URL(input); if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||!/^https:\/\//.test(input)||/^https:\/\/[^/?#]*:\d/i.test(input))return null;
  const {hostname:h,pathname:p}=u;
  if((h==='maps.app.goo.gl'&&/^\/[A-Za-z0-9_-]{5,120}\/?$/.test(p))||(h==='goo.gl'&&/^\/maps\/[A-Za-z0-9_-]{5,120}\/?$/.test(p))){
   if(u.search&&!(u.searchParams.size===1&&/^[A-Za-z0-9_-]{1,20}$/.test(u.searchParams.get('g_st')||'')))return null;
   u.search='';return u.href;
  }
  if(!['www.google.com','google.com','maps.google.com'].includes(h))return null;
  if(!/^\/maps(?:\/?$|\/(?:place|search|dir)(?:\/|$)|\/@[^/]+(?:\/|$))/.test(p)||/\/\.{1,2}(?:\/|$)/.test(p))return null;
  const allowed=new Set(['api','query','query_place_id','destination','destination_place_id','q','ll','z','entry','g_ep','g_st','hl','ved','sa','source','travelmode','dir_action']);
  let count=0;for(const [key,value] of u.searchParams){if(!allowed.has(key)||++count>16||u.searchParams.getAll(key).length!==1||value.length>700||/[\u0000-\u001f\u007f]/.test(value)||/^(?:https?:|javascript:|data:|\/\/)/i.test(value.trim()))return null;}
  // Destination-only for /dir; do not accept an origin or remote redirect parameter.
  if(/^\/maps\/dir(?:\/|$)/.test(p)&&!(p==='/maps/dir/'&&Boolean(u.searchParams.get('destination')?.trim())))return null;
  if((p==='/maps/place'||p==='/maps/place/')&&!u.searchParams.get('q')?.trim())return null;
  if((p==='/maps'||p==='/maps/'||p==='/maps/search'||p==='/maps/search/')&&!['query','q','ll','query_place_id'].some(k=>u.searchParams.get(k)?.trim()))return null;
  return u.href;
 }catch{return null;}
}
function parseLocation(value){
 if(typeof value!=='string'||value.length>1500)return null;
 const raw=value.trim();if(raw.startsWith('https://'))return mapsLink(raw);
 const pair=raw.split(',');return pair.length===2?coords(pair[0],pair[1]):null;
}
// Do not interpret Google short links or guess their coordinates. For published
// references use the source-described name/address as a search, not a verified pin.
function appleMaps(p){
 if(!p||typeof p!=='object')return null;
 let query;
 if(p.local){
  if(!p.coordinateDestination)return null;
  const pair=p.coordinateDestination.split(',');
  const validated=pair.length===2?coords(pair[0],pair[1]):null;
  if(!validated)return null;
  query=new URL(validated).searchParams.get('destination');
 }else{
  if(!directory.includes(p))return null;
  query=[p.name,p.area,p.town,p.county,'Kenya'].filter(Boolean).join(', ');
 }
 return 'https://maps.apple.com/search?query='+encodeURIComponent(query);
}
function googleMapLabel(p){
 // User-supplied links can lead to a place card rather than directions.
 return p.local&&!p.coordinateDestination||!p.local&&!p.maps.startsWith('https://www.google.com/maps/dir/?api=1&destination=')
  ?'Open in Google Maps':'Open directions in Google Maps';
}
function newPlace(data,id){
 const name=normalize(data?.name),area=normalize(data?.area),town=normalize(data?.town),county=data?.county,type=data?.type,mode=data?.mode;
 const offerText=normalize(data?.offers),offers=offerText?offerText.split(',').map(normalize):[];
 if(!/^[a-z0-9-]{1,40}$/.test(id)||!own(types,type)||!knownCounty(county)||name.length<2||name.length>80||town.length<2||town.length>80||area.length>120||offerText.length>180||offers.length>6||offers.some(x=>!x||x.length>40)||!/[\p{L}\p{N}]/u.test(name)||!/[\p{L}\p{N}]/u.test(town)||/[<>\u0000-\u001f\u007f]/.test(name+area+town+offerText))return null;
 let maps=null;
 const blank=x=>!String(x??'').trim();
 if(mode==='paste'&&[data?.link,data?.latitude,data?.longitude].every(blank))maps=parseLocation(data?.location);
 if(mode==='coords'&&blank(data?.location)&&blank(data?.link))maps=coords(data?.latitude,data?.longitude);
 if(mode==='link'&&[data?.location,data?.latitude,data?.longitude].every(blank))maps=mapsLink(data?.link);
 if(!maps)return null;
 const coordinateMode=mode==='coords'||(mode==='paste'&&!String(data?.location??'').trim().startsWith('https://'));
 const coordinateDestination=coordinateMode?new URL(maps).searchParams.get('destination'):null;
 return {id,name,area,county,town,type,offers,maps,coordinateDestination,detail:'Your local unverified example. No business details, stock or prices are confirmed.',tags:'',local:true};
}
function listPlaces(drafts=[],filter='',term='',county='',town='',offer=''){
 const q=searchKey(term).slice(0,80),t=searchKey(town).slice(0,80),o=searchKey(offer).slice(0,80);
 return [...directory,...drafts].filter(p=>(!filter||p.type===filter)&&(!county||p.county===county)&&(!t||searchKey(p.town).includes(t))&&(!o||searchKey(p.offers.join(' ')).includes(o))&&(!q||searchKey([p.name,p.county,p.town,p.area,p.detail,p.tags,p.offers.join(' '),types[p.type],p.id==='ref-nairobi-city-carrefour-two-rivers'?'2 Rivers Carrefour 2 Rivers Mall':''].join(' ')).includes(q)));
}
function parseCents(value){
 if(typeof value!=='string'||!/^\d{1,6}(?:\.\d{1,2})?$/.test(value.trim()))return null;
 const [a,b='']=value.trim().split('.'),c=Number(a)*100+Number(b.padEnd(2,'0'));
 return Number.isSafeInteger(c)&&c>0&&c<=99999999?c:null;
}
function validDate(value,today){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value< '2000-01-01'||value>today)return false;
 const d=new Date(value+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;
}
function priceObservation(data,id,{places,item,today,M}){
 if(!/^[a-z0-9-]{1,40}$/.test(id)||!places.some(p=>p.id===data?.place&&(p.type==='store'||p.type==='market'))||!item||typeof item.name!=='string'||!['g','ml','each'].includes(item.unit)||!M||!validDate(data?.date,today))return null;
 const unit=data?.unit,amount=M.parseMeasured(data?.amount,unit,item.unit),cents=parseCents(data?.price);
 if(amount===null||cents===null)return null;
 return {id,place:data.place,ingredient:data.ingredient,ingredientName:item.name,base:item.unit,amount,unit,cents,date:data.date};
}
function comparisons(rows,ingredient,base){
 return rows.filter(x=>x.ingredient===ingredient&&x.base===base).sort((a,b)=>a.cents*b.amount-b.cents*a.amount||b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
}
function unitPrice(row){
 return {amount:row.cents*(row.base==='each'?1:1000)/row.amount/100,label:row.base==='each'?'piece':row.base==='ml'?'L':'kg'};
}
const LIMIT=2*1024*1024;
function photoHeader(input,type){
 if(!(input instanceof Uint8Array)||input.length<24||input.length>LIMIT)return null;
 const b=input,n=b.length,view=new DataView(b.buffer,b.byteOffset,n);
 const ascii=(off,s)=>off+s.length<=n&&[...s].every((c,i)=>b[off+i]===c.charCodeAt(0));
 let w=0,h=0;
 if(type==='image/png'){
  if(![137,80,78,71,13,10,26,10].every((x,i)=>b[i]===x)||view.getUint32(8)!==13||!ascii(12,'IHDR'))return null;
  w=view.getUint32(16);h=view.getUint32(20);
 }else if(type==='image/jpeg'){
  if(b[0]!==255||b[1]!==216||b[2]!==255)return null;
  let pos=2;
  while(pos+4<=n){
   if(b[pos++]!==255)return null;while(pos<n&&b[pos]===255)pos++;
   if(pos>=n)return null;const marker=b[pos++];if(marker===0xd9||marker===0xda)return null;
   if(marker===0x01||(marker>=0xd0&&marker<=0xd7))continue;
   if(pos+2>n)return null;const len=view.getUint16(pos);if(len<2||pos+len>n)return null;
   if([0xc0,0xc1,0xc2].includes(marker)){if(len<8)return null;h=view.getUint16(pos+3);w=view.getUint16(pos+5);break;}
   pos+=len;
  }
 }else if(type==='image/webp'){
  if(!ascii(0,'RIFF')||!ascii(8,'WEBP')||view.getUint32(4,true)!==n-8)return null;
  if(ascii(12,'VP8X')&&n>=30){if(b[20]&2)return null;w=1+b[24]+(b[25]<<8)+(b[26]<<16);h=1+b[27]+(b[28]<<8)+(b[29]<<16);}
  else if(ascii(12,'VP8L')&&n>=25&&b[20]===0x2f){w=1+b[21]+((b[22]&63)<<8);h=1+(b[22]>>6)+(b[23]<<2)+((b[24]&15)<<10);}
  else if(ascii(12,'VP8 ')&&n>=30&&b[23]===0x9d&&b[24]===0x01&&b[25]===0x2a){w=view.getUint16(26,true)&0x3fff;h=view.getUint16(28,true)&0x3fff;}
  else return null;
 }else return null;
 return w>0&&h>0&&w<=4096&&h<=4096&&w*h<=12000000?{width:w,height:h}:null;
}
const api={types,directory,counties,countySources,knownCounty,starterTowns,publishedGroups,publishedRecords,publishedPrices,sourcePricePerKg,referenceStatus,retailerOffers,coords,mapsLink,parseLocation,appleMaps,googleMapLabel,newPlace,listPlaces,parseCents,validDate,priceObservation,comparisons,unitPrice,photoHeader,LIMIT};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.YumBamPlacesModel=api;
})(typeof window!=='undefined'?window:globalThis);
