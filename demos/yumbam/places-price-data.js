/* Seven manually verified, bounded advertised price references. No delivery, live prices, feed, scraping or stock claims. */
(function(root){
'use strict';
const checkedOn='2027-01-01';
const groups=Object.freeze({
 'whole-tilapia':Object.freeze({label:'Whole tilapia (preparation may differ)',caveat:'Broadly comparable whole-fish weight basis only. Kamundia describes cleaned fish; DannyKam preparation, grade and actual weight are unverified. Check each seller before buying.'}),
 'whole-capon':Object.freeze({label:'Whole capon / Capoon (indicative only)',caveat:'Broadly similar listed chicken category, not a verified identical preparation, cut or grade. Seller labels differ; compare cautiously.'}),
 'beef-fillet':Object.freeze({label:'Beef fillet',caveat:'Fillet is a distinct cut; do not equate it to beef mince or other beef products.'}),
 'boneless-chicken':Object.freeze({label:'Chicken boneless',caveat:'Boneless chicken is a distinct product; do not equate it to whole capon.'}),
 'beef-mince-10':Object.freeze({label:'Beef mince (10% fat)',caveat:'10% fat mince is a distinct product specification, not equivalent to fillet.'})
});
const kamundia={merchantId:'kamundia-butchery-city-market',channel:'Retailer describes counter and online sale; final actual weight may differ.',delivery:'Delivery excluded from the reference price.',basis:'per-kg',quantityGrams:1000,currency:'KES',checkedOn};
const dannykam={merchantId:'dannykam-butchery-city-market',channel:'Nairobi online advertised listing; walk-in rate, preparation and grade are not confirmed.',delivery:'Delivery cost not included or independently checked.',basis:'package',quantityGrams:1000,currency:'KES',checkedOn,source:'https://dannykambutchery.co.ke/'};
const records=Object.freeze([
 {...kamundia,id:'kamundia-whole-tilapia',group:'whole-tilapia',itemLabel:'Whole tilapia (cleaned)',cents:65000,priceType:'regular',source:'https://kamundiabutchery.co.ke/whole-tilapia'},
 {...kamundia,id:'kamundia-whole-capon',group:'whole-capon',itemLabel:'Whole chicken capon',cents:55000,priceType:'regular',source:'https://kamundiabutchery.co.ke/whole-chicken-capon'},
 {...kamundia,id:'kamundia-beef-fillet',group:'beef-fillet',itemLabel:'Beef fillet',cents:180000,priceType:'regular',source:'https://kamundiabutchery.co.ke/beef-fillet'},
 {...dannykam,id:'dannykam-whole-tilapia',group:'whole-tilapia',itemLabel:'Tilapia Whole Fish 1kg',cents:75000,priceType:'sale',previousCents:80000,productSource:'https://dannykambutchery.co.ke/tilapia-whole-fish-1kg'},
 {...dannykam,id:'dannykam-whole-capoon',group:'whole-capon',itemLabel:'Capoon 1kg',cents:50000,priceType:'regular'},
 {...dannykam,id:'dannykam-chicken-boneless',group:'boneless-chicken',itemLabel:'Chicken boneless 1kg',cents:70000,priceType:'regular'},
 {...dannykam,id:'dannykam-beef-mince',group:'beef-mince-10',itemLabel:'Beef minced 10% fat 1kg',cents:85000,priceType:'sale',previousCents:90000}
].map(x=>Object.freeze(x)));
const retailerOffers=Object.freeze([{placeId:'ref-nairobi-city-carrefour-two-rivers',url:'https://www.carrefour.ke/mafken/en/c/ken-offers-grocery',label:'Carrefour official grocery offers',note:'External retailer link only; no Carrefour prices were imported, no automated lookup.'}].map(Object.freeze));
const api={checkedOn,groups,records,retailerOffers};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.YumBamPublishedPriceData=api;
})(typeof window!=='undefined'?window:globalThis);
