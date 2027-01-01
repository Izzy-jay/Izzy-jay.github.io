/* Public source-backed Kenya starter directory; no scraped images or current price/stock claims. */
(function(root){
'use strict';
const countySources=Object.freeze([
 'https://kdsp.devolution.go.ke/counties',
 'https://www.knbs.or.ke/wp-content/uploads/2026/02/2024-Statistical-Abstract-Garissa-County.pdf#page=197'
]);
const counties=Object.freeze([
 ['Mombasa',['Mombasa']],['Kwale',['Kwale']],['Kilifi',['Kilifi']],['Tana River',['Hola']],['Lamu',['Lamu','Mokowe']],['Taita Taveta',['Wundanyi']],['Garissa',['Garissa']],['Wajir',['Wajir']],['Mandera',['Mandera']],['Marsabit',['Marsabit']],['Isiolo',['Isiolo']],['Meru',['Meru']],['Tharaka Nithi',['Kathwana']],['Embu',['Embu']],['Kitui',['Kitui']],['Machakos',['Machakos']],['Makueni',['Wote']],['Nyandarua',['Ol Kalou']],['Nyeri',['Nyeri']],['Kirinyaga',['Kerugoya','Kutus']],['Murang’a',['Murang’a']],['Kiambu',['Kiambu']],['Turkana',['Lodwar']],['West Pokot',['Kapenguria']],['Samburu',['Maralal']],['Trans Nzoia',['Kitale']],['Uasin Gishu',['Eldoret']],['Elgeyo Marakwet',['Iten']],['Nandi',['Kapsabet']],['Baringo',['Kabarnet']],['Laikipia',['Nanyuki','Rumuruti','Nyahururu']],['Nakuru',['Nakuru']],['Narok',['Narok']],['Kajiado',['Kajiado']],['Kericho',['Kericho']],['Bomet',['Bomet']],['Kakamega',['Kakamega']],['Vihiga',['Mbale']],['Bungoma',['Bungoma']],['Busia',['Busia']],['Siaya',['Siaya']],['Kisumu',['Kisumu']],['Homa Bay',['Homa Bay']],['Migori',['Migori']],['Kisii',['Kisii']],['Nyamira',['Nyamira']],['Nairobi City',['Nairobi']]
].map(([name,towns])=>Object.freeze([name,Object.freeze(towns)])));
const direction=q=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(q);
const checked='2027-01-01';
const naivas=[
 ['Mombasa','Mombasa','Bombolulu','Bombolulu, Mombasa','bombolulu','FQYFSBrit6JJitgs7'],
 ['Narok','Narok','Narok','Narok town','narok','tppnLAFsovjVm5Hv7'],
 ['Kilifi','Malindi','Malindi','Oasis Mall','malindi','PgM5LtueJ3Yjn42AA'],
 ['Kilifi','Kilifi','Kilifi','Kilifi town','kilifi','iqrYuWWZ4FQHbz757'],
 ['Kwale','Ukunda','Ukunda','Ukunda','ukunda','NjNLt7ZpV9zY3kr26'],
 ['Kitui','Kitui','Kitui','Kitui town','kitui','BG1w5d2rxNr19Beq5'],
 ['Kisii','Kisii','Kisii','Kisii town','kisii','mVdUqxQVyJsjd6aG9'],
 ['Kericho','Kericho','Kericho','Kericho','kericho','Km5PApvmKMzCZuug6'],
 ['Nandi','Kapsabet','Kapsabet','Kapsabet town, next to Equity Bank','kapsabet','dqngxmLVXPTUcLVXA'],
 ['Kajiado','Kitengela','Kitengela','Kitengela Mall','kitengela','1pu86DRYeWj7XbBb8'],
 ['Embu','Embu','Embu','Embu town','embu','128J3GxEfF1Z6tf49'],
 ['Machakos','Machakos','Supercentre Machakos','Machakos town','supercentre-machakos','VYf4Qo8BSHkxN9eq9'],
 ['Kisumu','Kisumu','Mega City','Mega City Mall','mega-city','AUFaTANKE4NchUZg9'],
 ['Uasin Gishu','Eldoret','Eldoret Zion','Zion Mall','eldoret-zion','o1XidRbWq8rhSLWPA'],
 ['Kiambu','Kiambu','Kiambu Town','Kiambu Mall','kiambu-town','AorQJu5U8kCQhYwV8'],
 ['Nakuru','Nakuru','Nakuru Midtown','Kenyatta Avenue','nakuru-midtown','NFj28amjLDD3b6zEA'],
 ['Nairobi City','Nairobi','Capital Centre','Capital Centre, Mombasa Road','capital-centre','6GGDYJ39WNwA7bmw5']
].map(([county,town,branch,area,suffix,token])=>({id:'naivas-'+suffix,county,town,name:'Naivas '+branch,type:'store',area,detail:'Official retailer branch page lists this location. Broad supermarket category only; individual items and branch inventory are not confirmed.',offers:['Groceries',...(['ukunda','kilifi','embu'].includes(suffix)?['Fruit','Vegetables','Bakery','Dairy','Frozen foods','Deli','Pantry goods','Café']:[])],tags:'supermarket groceries food shop retail',source:'https://naivas.info/locations/naivas-'+suffix+'/',checked,maps:'https://goo.gl/maps/'+token}));
const quickmart=[
 ['Laikipia','Nanyuki','Quickmart Nanyuki','Nanyuki town','https://corporate.quickmart.co.ke/county/laikipia/','quickmart-nanyuki'],
 ['Trans Nzoia','Kitale','Quickmart Kitale','Mega Centre Mall, Makasembo Road, Saboti','https://corporate.quickmart.co.ke/store/quickmart-kitale/','quickmart-kitale'],
 ['Kakamega','Kakamega','Quickmart Kakamega','Kisumu–Kakamega Road','https://corporate.quickmart.co.ke/store/quickmart-kakamega/','quickmart-kakamega']
].map(([county,town,name,area,source,id])=>({id,county,town,name,type:'store',area,detail:'Official retailer branch listing. Supermarket category only; specific products and availability are unknown.',offers:['Groceries'],tags:'supermarket groceries food shop retail',source,checked,maps:direction(name+', '+town+', Kenya')}));
const other=[
 {id:'kamundia-butchery-city-market',county:'Nairobi City',town:'Nairobi',name:'Kamundia Butchery',type:'store',area:'Stall 55, City Market, Muindi Mbingu Street, Nairobi',detail:'Official seller website lists a City Market butchery and product categories. Advertised prices are separate source references; branch stock and current price are unknown.',offers:['Beef','Poultry','Goat','Fish'],tags:'butchery beef chicken poultry goat fish meat grocery',source:'https://kamundiabutchery.co.ke/',checked,maps:direction('Kamundia Butchery, Stall 55, City Market, Nairobi, Kenya')},
 {id:'dannykam-butchery-city-market',county:'Nairobi City',town:'Nairobi',name:'DannyKam Butchery',type:'store',area:'Stall 56, City Market, Nairobi',detail:'Official seller website lists online grocery meat and fish products. Advertised online prices are separate source references; walk-in rate, branch stock and current price are unknown.',offers:['Beef','Chicken','Goat','Lamb','Seafood'],tags:'butchery beef chicken goat lamb seafood meat grocery',source:'https://dannykambutchery.co.ke/',checked,maps:direction('DannyKam Butchery, Stall 56, City Market, Nairobi, Kenya')},
 {id:'khetias-bungoma',county:'Bungoma',town:'Bungoma',name:'Khetia’s Crossroads Supermarket',type:'store',area:'Moi Avenue / Crossroad',detail:'Municipal business enterprise register identifies a supermarket. General grocery category only; no current inventory is verified.',offers:['Groceries'],tags:'supermarket groceries food shop retail',source:'https://www.bungoma.go.ke/wp-content/uploads/2026/03/BUNGOMA-MUNICIPALITY-BUSINESS-ENTERPRISE-REGISTER-2026.pdf#page=13',checked,maps:direction('Khetia’s Crossroads Supermarket, Bungoma, Kenya')}
];
const references=[
 ['Mombasa','Mombasa','Carrefour Nyali','store','City Mall, Malindi Road, Nyali',['Groceries'],'https://cherubetfoods.com/find-a-store/mombasa','Supplier locator lists this supermarket; historical opening at City Mall independently reported.'],
 ['Tana River','Garsen','Garsen Market','market','Garsen town',['Agricultural produce'],'https://www.businessdailyafrica.com/bd/news/counties/garsen-sh260m-market-to-boost-business-6518782','2021 commissioning and historical produce description; current stalls unknown.'],
 ['Lamu','Lamu','Lamu Market','market','Lamu town',['Fruit','Vegetables'],'https://www.lonelyplanet.com/points-of-interest/lamu-market/1500693','Travel guide identifies these offerings; municipal plan corroborates market, not current sellers.'],
 ['Taita Taveta','Mwatate','Mwatate Modern Market','market','Mwatate town',[],'https://www.kenyanews.go.ke/state-projects-spur-economic-rebirth-in-taita-taveta/','2026 KNA identifies existing retail market; specific offerings and current pin unconfirmed.'],
 ['Garissa','Garissa','Hallmark Supermarket','store','Garissa town',['Groceries'],'https://www.goafricaonline.com/ke/1129793-hallmark-supermarket','Third-party directory and mapped listing corroborate name and town; road inconsistent, specific items unknown.'],
 ['Wajir','Wajir','Soko Mjinga Market','market','Wajir town',['Vegetables'],'https://www.the-star.co.ke/counties/north-eastern/2026-05-01-traders-in-wajir-raise-concerns-over-soko-mjinga-garbage-crisis','May 2026 reports vegetable traders and sanitation concerns; current conditions unknown.'],
 ['Marsabit','Marsabit','Saku Modern Market','market','Marsabit town',[],'https://marsabitmunicipality.go.ke/wp-content/uploads/2025/02/IDEP-MARSABIT-FINAL-2024-25-FINAL.pdf','Municipal plan and 2024 audit identify market; specific offerings and map pin unverified.'],
 ['Isiolo','Isiolo','Isiolo Fresh Produce Westgate Market','market','Town centre',['Cereals','Fresh produce'],'https://acdivoca.org/2024/02/usaid-support-isiolo-food-traders/','2024 development partner documents food trade; no present stock verified.'],
 ['Meru','Meru','Quickmart Greenwood','store','Greenwood City Mall',['Groceries'],'https://cherubetfoods.com/find-a-store/meru','Supplier locator lists branch; mall operator corroborates mall, not tenant. Road details conflict.'],
 ['Tharaka Nithi','Chuka','Chuka Open Air Market','market','Chuka town',['Fresh produce','Tomatoes'],'https://www.kenyanews.go.ke/chuka-traders-welcome-relocation-to-modern-market-anticipate-improved-business-prospects/','December 2026 KNA reports tomato trader and partial relocation. Destination may resolve to old market; check with traders.'],
 ['Kitui','Kitui','Kalundu Market','market','Kitui town',['Vegetables','Cereals','Spinach','Kale','Tomatoes','Onions','Cabbage'],'https://www.kenyanews.go.ke/commodity-prices-surge-as-fuel-prices-increase/','2026 reporting observed traders; not current prices or stock.'],
 ['Machakos','Machakos','Marikiti Market','market','Machakos town',['Fresh produce'],'https://www.kenyanews.go.ke/machakos-installs-cool-rooms-in-marikiti/','2025 reporting describes cooling for produce; stock unknown.'],
 ['Makueni','Mukuyuni','Mukuyuni Vegetable Market','market','Wote–Machakos Road',['Vegetables'],'https://makueni.go.ke/sandbox/site/files/2026/01/County-Dev-Profile-2025.pdf','County profile describes renovated vegetable market, exact pin not confirmed.'],
 ['Nyandarua','Ol Kalou','Ol-Kalou Modern Market','market','Ol Kalou',['Fresh produce','Vegetables','Wholesale produce'],'https://www.kenyanews.go.ke/new-ol-kalou-modern-market-opened/','KNA late 2026 handover to traders; current availability unknown.'],
 ['Kirinyaga','Kagio','Kagio Fresh Produce Market','market','Kagio',['Fresh produce'],'https://kirinyaga.go.ke/market-projects/','County identifies market; today’s offerings not confirmed.'],
 ['Murang’a','Murang’a','Mukuyu Market','market','Murang’a',['Vegetables','Tomatoes'],'https://www.kenyanews.go.ke/food-prices-slightly-fall-in-muranga/','2026 reports produce trade; not current prices.'],
 ['Kiambu','Kiambu','Kangangi Market','market','Kiambu',['Fresh farm produce'],'https://www.kenyanews.go.ke/the-fresh-produce-hub-thats-kangangi-market/','KNA historical farmer and trader interviews; current stock unknown.'],
 ['Turkana','Lodwar','Lodwar Fresh Produce Market','market','Lodwar',['Fresh produce'],'https://turkana.go.ke/ministry-of-trade-gender-and-youth-affairs/','County describes retail and fresh produce market; a mapped listing corroborates general location.'],
 ['West Pokot','Kapenguria','Bendera Open Air Market','market','Kapenguria',['Fruit','Vegetables','Mangoes','Tomatoes'],'https://www.kenyanews.go.ke/oversupply-of-mangoes-and-tomatoes-brings-price-relief-in-pokot/','February 2026 trading report and government annual report identify market; today’s prices and stock unknown.'],
 ['Samburu','Maralal','Umbrella Hotel Maralal Restaurant','restaurant','Central Business District, Maralal',['Breakfast','Lunch','Dinner','Chicken','Pasta'],'https://umbrellahotelmaralal.com/the-restaurant/','Official menu and hotel map corroborate reference; check current menu and hours.'],
 ['Uasin Gishu','Eldoret','Kimumu/Bahati Fresh Produce Wholesale Market','market','Bahati area, Eldoret',['Vegetables','Wholesale produce'],'https://uasingishu.go.ke/index.php/county-hand-in-hand-to-collaborate-provide-market-access-for-poultry-vegetables','County and 2026 partner on-site report, exact pin uncertain.'],
 ['Elgeyo Marakwet','Iten','Iten ESP Market','market','Iten',['Vegetables','Fresh produce'],'https://elgeyomarakwet.go.ke/president-ruto-commissions-iten-esp-market/','County 2026 commissioning and vegetable traders; current sellers unknown.'],
 ['Baringo','Kabarnet','SOKO Supermarket Kabarnet','store','C51, Kabarnet',['Groceries','Bread','Eggs','Milk','Tea','Sugar','Maize flour','Rice'],'https://sokosupermarket.com/','Official chain branch and listed retailer range; branch inventory unknown.'],
 ['Laikipia','Rumuruti','Rumuruti Fresh Produce Market','market','Rumuruti',['Fresh produce'],'https://maarifa.cog.go.ke/sites/default/files/2025-08/Laikipia%20County%20Spatial%20Plan%20%282023-2033%29.pdf#page=249','County spatial plan identifies active market at time of plan.'],
 ['Nakuru','Nakuru','Wakulima Market','market','Nakuru',['Fruit','Fresh produce','Wholesale produce'],'https://www.kenyanews.go.ke/tasty-seasons-exploring-nakurus-fruit-calendar/','KNA fruit-trade reporting, county corroboration; current stock unknown.'],
 ['Narok','Narok','Narok ODM Market','market','Narok',['Fresh produce','Dry produce'],'https://narok.go.ke/wp-content/uploads/2026/03/PS5_NAROK_Urban_Climate_Risk_Profile_scanned.pdf#page=19','County 2026 profile and mapped fresh food market.'],
 ['Kajiado','Ngong','Ngong Modern Market','market','Near Ngong bus terminus',['Fresh produce','Fruit','Chicken'],'https://www.kajiado.go.ke/allocation-of-the-ngong-market-stalls/','Historical stall allocation and 2025 trading report corroborate location; current vendors unknown.'],
 ['Mandera','Elwak','Elwak Regional Market','market','Elwak town',['Cereals'],'https://mandera.go.ke/ultra-modern-elwak-regional-market-starts-operations/','County 2020 facility operation, 2021 Commission on Revenue Allocation visit and mapped facility corroborate place; April 2026 district reports maize at Elwak market, exact stall and current trading unverified.'],
 ['Kericho','Kericho','Quickmart Kericho','store','Kericho town',['Groceries','Fresh produce'],'https://corporate.quickmart.co.ke/county/kericho/','Official branch and chain offerings; no branch stock information.'],
 ['Bomet','Bomet','Bomet Main Market','market','Bomet town',['Fresh produce','Tomatoes','Green peppers','Mangoes','Potatoes','Onions','Cucumbers'],'https://www.maarifa.cog.go.ke/sites/default/files/2025-08/Bomet%20County%20Spatial%20Plan%20%282022-2031%29_0.pdf#page=81','County spatial plan describes historical offerings; map corroborates market name.'],
 ['Vihiga','Luanda','Luanda Open-Air Market','market','Kisumu–Busia road, Luanda',['Maize','Beans','Bananas','Leafy vegetables','Poultry'],'https://vihiga.go.ke/explore/trade-investment/luanda-market','County directly describes these categories; current traders unknown.'],
 ['Bungoma','Chwele','Chwele Market','market','Chwele town, Kimilili–Kamukuywa Road',['Maize','Bananas','Vegetables','Onions','Potatoes','Tomatoes'],'https://the-star.co.ke/news/big-read/2022-01-24-chwele-second-biggest-open-market-without-a-bank','Historical trader evidence; county 2025/26 and map corroborate market; renovation status not asserted.'],
 ['Busia','Busia','Busia Fish Market Transhipment and Auction Center','market','Busia town',['Fresh fish','Smoked fish','Sun-dried fish'],'https://trademarkafrica.com/the-unsung-women-traders-fuelling-cross-border-nutrition-at-busia-kenya/','TradeMark Africa describes traders, map name corroborated.'],
 ['Siaya','Ngiya','Ngiya Modern Market','market','Siaya–Kisumu road, Ngiya',['Cereals','Foodstuffs'],'https://www.kenyanews.go.ke/siaya-county-transforms-through-major-government-projects/','KNA historical foodstuffs; 2026 report and map corroborate named market.'],
 ['Kisumu','Kisumu','Kibuye Market','market','Kisumu city',['Cereals','Beans','Groundnuts','Green grams','Maize'],'https://www.kenyanews.go.ke/kisumu-traders-struggles-with-business/','Historical KNA trader interviews; current goods unknown.'],
 ['Homa Bay','Homa Bay','Homa Bay Modern Fish Market (Koginga)','market','Koginga Beach/Pier, Homa Bay',['Fish'],'https://www.standardmedia.co.ke/nyanza/article/2001546891/sh345m-modern-homa-bay-market-puts-a-smile-on-faces-of-fishmongers','2026 interviews, county project and map identify market.'],
 ['Migori','Migori','Soko Mjinga Market','market','Migori town',['Fish'],'https://www.kenyanews.go.ke/migori-woman-transforms-fish-mongering-trade-into-professional-business/','KNA reports supplying fish mongers; current stock unknown.'],
 ['Kisii','Kisii','Daraja Mbili Market','market','Outskirts of Kisii town, Kitutu Central',['Cabbages','Bananas','Onions','Potatoes','Carrots','Tomatoes'],'https://www.kenyanews.go.ke/venders-decry-poor-prices-of-produce/','Historical observed produce; 2026 report corroborates market.'],
 ['Nyamira','Miruka','Miruka Market','market','Miruka, Nyamira South',['Vegetables','Cereals'],'https://municipality.nyamira.go.ke/storage/files/yCcMPMMsgi4g0EWg9QWoRj8UjUrMPMkcPX906L9j.pdf#page=120','County historical survey, 2026 municipality trader minutes and map corroborate market.'],
 ['Nairobi City','Nairobi','Carrefour Two Rivers','store','Two Rivers Mall, Limuru Road, near Ruaka',['Groceries','Fresh produce','Meat and poultry','Seafood'],'https://tworiversmall.com/portfolio/carrefour/','Official mall tenant page describes broad product categories; Nairobi location corroborated by regulatory records. No branch inventory or prices are verified.'],
 ['Nairobi City','Nairobi','Carnivore Restaurant','restaurant','Lang’ata, Nairobi',['Charcoal-roasted meats','Soups','Salads','Side dishes','Desserts','Vegetarian options'],'https://www.tamarind.co.ke/locations/carnivore/menu','Official menu; current availability and prices unverified.'],
 ['Kisumu','Kisumu','Dunga Hill Camp','restaurant','Dunga Road, Kisumu',['Fish','Meat dishes','Meals','Drinks'],'https://www.tripadvisor.com/Restaurant_Review-g317064-d10769731-Reviews-Dunga_Hill_Camp-Kisumu_Nyanza_Province.html','Public business description and mapped name; specific current menu dishes unverified.'],
 ['Busia','Bumala','Bumala Market','market','Bumala town',['Fresh vegetables','Roasted maize'],'https://www.kenyanews.go.ke/busia-legislator-donates-umbrellas-to-1000-vendors/','Historical on-site vendor evidence.'],
 ['Siaya','Usenge','Usenge Market','market','Near Usenge Beach landing site',['Fish'],'https://siaya.go.ke/siaya/siaya-upgrades-usenge-market-roads-to-boost-fisherfolk-incomes/','County fishery and market description.'],
 ['Nairobi City','Nairobi','Nairobi City Market','market','Muindi Mbingu Street, Nairobi CBD',['Meat','Fish','Seafood'],'https://kamundiabutchery.co.ke/about','City Market vendor allocation and separate seafood vendor categories corroborate general offerings; no item stock.'],
 ...[
  ['Uasin Gishu','Eldoret','Java House - Rupa’s Mall','Rupa’s Mall, Eldoret–Malaba Road'],
  ['Laikipia','Nanyuki','Java House - Cedar Mall','Cedar Mall, Laikipia Road'],
  ['Nakuru','Nakuru','Java House Westside Mall Nakuru','Westside Mall, Kenyatta Avenue']
 ].map(([county,town,name,area])=>[county,town,name,'restaurant',area,['Pizza','Margherita pizza','BBQ chicken pizza'],'https://javahouseafrica.com/wp-content/uploads/2026/05/Java-Master-MENU.pdf#page=14','Official 2026 location-specific menu; verify current menu and hours.'])
];
const slug=x=>x.normalize('NFKD').replace(/[’']/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const sourceRecords=references.map(([county,town,name,type,area,offers,source,detail])=>({id:'ref-'+slug(county)+'-'+slug(name),county,town,name,type,area,offers,source,detail,tags:offers.join(' '),checked,maps:direction(name+', '+town+', Kenya')}));
const records=Object.freeze([...naivas,...quickmart,...other,...sourceRecords].map(p=>Object.freeze({...p,offers:Object.freeze(p.offers)})));
const api={counties,countySources,records};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.YumBamPlacesData=api;
})(typeof window!=='undefined'?window:globalThis);
