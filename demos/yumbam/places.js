/* Place discovery UI uses only its local draft state and the read-only ingredient catalog. */
(function(root){
'use strict';
const P=root.YumBamPlacesModel,M=root.YumBamDemoModel;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const metric={g:'Grams (g)',kg:'Kilograms (kg)',ml:'Millilitres (ml)',l:'Litres (L)',each:'Pieces'};
const typeOptions=(chosen='')=>Object.entries(P.types).map(([k,v])=>'<option value="'+k+'"'+(k===chosen?' selected':'')+'>'+v+'</option>').join('');
const money=new Intl.NumberFormat('en-KE',{style:'currency',currency:'KES',minimumFractionDigits:2});
let drafts=[],reports=[],photos=new Map(),tokens=new Map(),seq=0,sessionEpoch=0,filter='',term='',countyFilter='',townFilter='',offerFilter='',visibleLimit=12,compareId='',publishedGroup='',publishedMerchant='',publishedTerm='',catalog={};
const all=()=>[...P.directory,...drafts];
const today=()=>{const d=new Date(),pad=x=>String(x).padStart(2,'0');return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());};
const groceryPlaces=()=>all().filter(p=>p.type==='store'||p.type==='market');
const placeName=id=>{const p=all().find(x=>x.id===id);return p?p.name+' · '+p.town+', '+p.county:'Local example';};
const countyOptions=(selected='',placeholder='All Kenya')=>'<option value="">'+esc(placeholder)+'</option>'+P.counties.map(([name])=>'<option value="'+esc(name)+'"'+(name===selected?' selected':'')+'>'+esc(name)+'</option>').join('');
const townOptions=county=>P.starterTowns(county,drafts).map(t=>'<option value="'+esc(t)+'"></option>').join('');
const offerChoices=['Groceries','Fresh produce','Vegetables','Fruit','Cereals','Meat','Dairy','Bakery','Fish','Pizza','Coffee','Breakfast'];
const placeOptions=chosen=>'<option value="">Choose a place</option>'+groceryPlaces().slice().sort((a,b)=>a.name.localeCompare(b.name,'en')||a.town.localeCompare(b.town,'en')).map(p=>'<option value="'+esc(p.id)+'"'+(p.id===chosen?' selected':'')+'>'+esc(p.name+' · '+p.town+', '+p.county)+'</option>').join('');
const external=(text,url,cls='text-link')=>'<a class="'+cls+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">'+esc(text)+' <span aria-hidden="true">↗</span></a>';
function options(obj,selected='',placeholder='Choose an ingredient'){
 return '<option value="">'+placeholder+'</option>'+Object.entries(obj).sort((a,b)=>a[1].name.localeCompare(b[1].name,'en')).map(([id,item])=>'<option value="'+esc(id)+'"'+(id===selected?' selected':'')+'>'+esc(item.name)+'</option>').join('');
}
function controls(){
 const covered=new Set(P.directory.map(p=>p.county)).size;
 return '<section class="panel stack"><div class="section-head"><div><div class="eyebrow">SOURCING ACROSS KENYA</div><h2>Search places</h2></div><span class="pill">No live prices</span></div><p class="helper">All 47 counties are searchable. '+covered+' counties have source-backed reference entries; a county or starter town is not a guarantee of listed businesses, current stock or prices. '+external('County directory',P.countySources[0])+' · '+external('Starter-town reference',P.countySources[1])+'</p><form id="places-filter" class="place-filter"><label class="place-search">Search directory<input name="term" maxlength="80" value="'+esc(term)+'" placeholder="e.g. fruit, café, Naivas, Nyeri"></label><label>County<span class="place-select-control"><select name="county">'+countyOptions(countyFilter)+'</select></span></label><label>Town<input name="town" list="place-filter-towns" maxlength="80" value="'+esc(townFilter)+'" placeholder="Search or type town"><datalist id="place-filter-towns">'+townOptions(countyFilter)+'</datalist></label><label>Place type<span class="place-select-control"><select name="type"><option value="">All places</option>'+typeOptions(filter)+'</select></span></label><label class="place-offers">What they offer<input name="offer" list="place-offer-choices" maxlength="80" value="'+esc(offerFilter)+'" placeholder="e.g. tomatoes, groceries"><datalist id="place-offer-choices">'+offerChoices.map(x=>'<option value="'+esc(x)+'"></option>').join('')+'</datalist></label><div class="actions place-filter-actions"><button class="button button-primary">Apply filters</button><button type="button" class="button button-secondary" data-place-act="clear-filter">Clear filters</button></div></form><p class="helper">Choose a county, type a town or search listed offerings. Starter towns are non-exhaustive. Source descriptions may be historical; verify specific products, prices and trading conditions yourself.</p></section>';
}
function tile(p,detail=false){
 const photo=photos.get(p.id),apple=P.appleMaps(p);
 return '<article class="panel place-card stack" data-place-card="'+esc(p.id)+'" aria-labelledby="place-title-'+esc(p.id)+'"><div class="section-head"><span class="pill">'+esc(P.types[p.type])+'</span><span class="pill '+(p.local?'warning':'good')+'">'+(p.local?'Local draft':'Source reference')+'</span></div><h2 id="place-title-'+esc(p.id)+'">'+(detail?esc(p.name):'<a href="#place/'+esc(p.id)+'">'+esc(p.name)+'</a>')+'</h2><p class="place-area">'+esc(p.town+', '+p.county)+(p.area?' · '+esc(p.area):'')+'</p><div class="place-offer-list"><strong>'+(p.local?'Your reported offerings':'Offerings described by source')+'</strong>'+(p.offers.length?'<div class="actions">'+p.offers.map(x=>'<span class="pill">'+esc(x)+'</span>').join('')+'</div>':'<p class="helper">Specific offerings not verified.</p>')+'</div><p>'+esc(p.detail)+'</p><p class="helper">Current price, stock, rating and opening hours: not verified.</p><div class="actions">'+(detail?'':'<a class="button button-primary" href="#place/'+esc(p.id)+'">View offerings &amp; prices</a>')+external(P.googleMapLabel(p),p.maps,'button button-primary')+(apple?external('Open in Apple Maps',apple,'button button-secondary'):'')+(p.source?external('Source · checked '+p.checked,p.source):'')+(!detail&&P.publishedRecords.some(x=>x.merchantId===p.id)?'<button type="button" class="button button-secondary" data-place-act="view-published" data-id="'+esc(p.id)+'">View advertised prices</button>':'')+P.retailerOffers.filter(x=>x.placeId===p.id).map(x=>external(x.label,x.url,'button button-secondary')).join('')+'</div><details '+(photo?'open':'')+'><summary>Local photo preview</summary><div class="place-photo-area">'+(photo?'<img src="'+esc(photo)+'" alt="Your local preview for '+esc(p.name)+'" class="place-image"><button type="button" class="button button-secondary" data-place-act="remove-photo" data-id="'+esc(p.id)+'">Remove photo</button>':'<p class="helper">No place photo provided. No photo is invented or fetched.</p>')+'<label>Choose local photo for '+esc(p.name)+'<input type="file" accept="image/jpeg,image/png,image/webp" data-place-photo="'+esc(p.id)+'" aria-describedby="place-photo-help-'+esc(p.id)+'"></label><p class="helper" id="place-photo-help-'+esc(p.id)+'">JPEG, PNG or WebP; 2 MB max, 4096 px edge and 12 megapixels max. Use only your own or authorized photos, without faces, addresses, plates or personal details. Preview stays in this tab; no upload.</p><p class="helper place-photo-message" aria-live="polite"></p></div></details>'+(p.local&&!detail?'<button type="button" class="button button-secondary" data-place-act="remove-draft" data-id="'+esc(p.id)+'">Remove local draft</button>':'')+'</article>';
}
function cards(){
 const matches=P.listPlaces(drafts,filter,term,countyFilter,townFilter,offerFilter),ordered=[...matches.filter(p=>p.local),...matches.filter(p=>!p.local)],shown=ordered.slice(0,visibleLimit);
 return '<div class="section-head"><h2>Places to check'+(countyFilter?' · '+esc(countyFilter):'')+'</h2><span class="helper">'+matches.length+' result'+(matches.length===1?'':'s')+' · '+shown.length+' shown</span></div>'+(shown.length?'<div class="place-grid">'+shown.map(p=>tile(p)).join('')+'</div>'+(shown.length<matches.length?'<button type="button" class="button button-secondary" data-place-act="show-more">Show more places</button>':''):'<div class="empty-state"><h2>No matching places</h2><p>'+(countyFilter&&!P.directory.some(p=>p.county===countyFilter)?'No source-backed places are listed in this county yet. You can add your own local place draft.':'Try another search or clear the filters.')+'</p><button type="button" class="button button-primary" data-place-act="clear-filter">Show all places</button></div>');
}
function locationForm(){
 return '<section class="panel stack"><div class="eyebrow">YOUR LOCAL NOTES</div><h2>Add a place draft</h2><p class="helper">Do not enter a home address, live location, private details or personal information. Nothing is posted publicly; reload or Reset demo clears these drafts.</p><form id="place-draft" class="stack"><label>Place name<input name="name" maxlength="80" required placeholder="Sample place"></label><div class="two-col compact"><label>County<span class="place-select-control"><select name="county" required>'+countyOptions(countyFilter,'Choose county')+'</select></span></label><label>Town<input name="town" list="place-draft-towns" maxlength="80" required placeholder="Select or type town"><datalist id="place-draft-towns">'+townOptions(countyFilter)+'</datalist></label></div><div class="two-col compact"><label>Place type<span class="place-select-control"><select name="type" required>'+typeOptions()+'</select></span></label><label>Area or landmark (optional)<input name="area" maxlength="120" placeholder="Public landmark"></label></div><label>What they offer (optional)<input name="offers" maxlength="180" placeholder="e.g. tomatoes, fruit, spices"></label><p class="helper">Up to six comma-separated offerings, each at most 40 characters. Your entries remain unverified notes.</p><label>Location input<span class="place-select-control"><select name="mode"><option value="paste">Paste a Maps link or coordinates</option><option value="coords">Enter coordinates separately</option><option value="link">Enter Google Maps link</option></select></span></label><div id="place-paste-entry"><label>Paste Google Maps link or latitude, longitude<input name="location" maxlength="1500" required placeholder="https://maps.app.goo.gl/… or -0.42, 36.95"></label></div><div id="place-coordinates" class="two-col compact" hidden><label>Latitude<input name="latitude" inputmode="decimal" maxlength="13" disabled placeholder="-0.42"></label><label>Longitude<input name="longitude" inputmode="decimal" maxlength="14" disabled placeholder="36.95"></label></div><div id="place-link-entry" hidden><label>HTTPS Google Maps share link<input name="link" type="url" maxlength="1500" disabled placeholder="https://maps.app.goo.gl/..."></label></div><p class="helper">Accepted HTTPS Maps links or latitude −90 to 90, longitude −180 to 180, up to eight decimals. No map embed or auto-fetch; short links and coordinates remain user-entered, not confirmed pins.</p><button class="button button-primary">Add local draft</button><p class="form-error" id="place-draft-error" role="status"></p></form></section>';
}
const kes=cents=>'KES '+(cents/100).toFixed(2);
const selectedHint=value=>'<span class="place-selected-text" aria-hidden="true"'+(String(value).length>24?'':' hidden')+'>'+esc(value)+'</span>';
function syncSelectedHint(el){const hint=el?.closest('label')?.querySelector('.place-selected-text');if(!hint)return;const value=el.selectedOptions[0]?.textContent||'';hint.textContent=value;hint.hidden=value.length<=24;}
function publishedGroupOptions(){return '<option value="">All product groups</option>'+Object.entries(P.publishedGroups).map(([id,g])=>'<option value="'+esc(id)+'"'+(id===publishedGroup?' selected':'')+'>'+esc(g.label)+'</option>').join('');}
function publishedMerchantOptions(){const ids=[...new Set(P.publishedRecords.map(x=>x.merchantId))];return '<option value="">Both sellers</option>'+ids.map(id=>'<option value="'+esc(id)+'"'+(id===publishedMerchant?' selected':'')+'>'+esc(placeName(id))+'</option>').join('');}
function advertisedCard(p){
 const seller=P.directory.find(x=>x.id===p.merchantId),group=P.publishedGroups[p.group],unit=P.sourcePricePerKg(p);
 return '<article class="published-price-card panel stack" data-published-price="'+esc(p.id)+'"><div class="section-head"><span class="pill good">Advertised source reference</span><span class="pill">'+(p.priceType==='sale'?'Advertised sale':'Advertised regular price')+'</span></div><h3>'+esc(p.itemLabel)+'</h3><div><strong>'+esc(seller.name)+'</strong><p class="helper">'+esc(seller.area)+' · '+esc(seller.town+', '+seller.county)+'</p></div><p class="published-price-amount">'+esc(kes(p.cents))+(p.basis==='per-kg'?' / kg':' / 1 kg package')+'</p><p class="helper">'+(p.basis==='per-kg'?'1 kg reference basis; actual final weight may differ.':'Listed 1 kg package; '+esc('KES '+unit.toFixed(2))+' / kg.')+'</p>'+(p.previousCents!==undefined?'<p><span class="helper">Previously advertised '+esc(kes(p.previousCents))+' · promotion expiry not provided.</span></p>':'')+'<p>'+esc(p.channel)+'</p><p class="helper">'+esc(p.delivery)+'</p><p class="helper">Checked '+esc(p.checkedOn)+' · '+esc(P.referenceStatus(p.checkedOn,today()))+'</p><p class="helper">'+esc(group.caveat)+'</p><div class="actions">'+external('View seller price source',p.source,'button button-secondary')+(p.productSource?external('View product details',p.productSource):'')+'</div></article>';
}
function advertisedResults(){
 const rows=P.publishedPrices({group:publishedGroup,merchant:publishedMerchant,term:publishedTerm});
 return '<div class="section-head"><h3>'+rows.length+' advertised reference'+(rows.length===1?'':'s')+'</h3><span class="helper">Not ranked by price</span></div>'+(publishedGroup?'<p class="helper">'+esc(P.publishedGroups[publishedGroup].caveat)+'</p>':'')+(rows.length?'<div class="published-price-grid">'+rows.map(advertisedCard).join('')+'</div>':'<div class="empty-state"><h3>No advertised price references match</h3><p>Try another product or reveal all seven checked examples. The directory still has location and offering references, not live prices.</p><button type="button" class="button button-secondary" data-place-act="clear-published">Show all advertised references</button></div>');
}
function publishedSection(){
 return '<section id="published-prices" class="panel stack" tabindex="-1"><div class="section-head"><div><div class="eyebrow">SOURCE-BACKED PRICE REFERENCES</div><h2>Advertised prices · Nairobi City sample</h2></div><span class="pill">7 checked listings</span></div><div class="callout"><strong>Published seller examples, not live quotes.</strong><p>Manually checked January 1, 2027 from two Nairobi City Market sellers. Other branches and counties do not inherit these prices. These are separate from your private price notes below; no automatic import, refresh, current stock, price guarantee or ranking. Compare only like products and check the seller before buying.</p></div><form id="published-price-filter" class="place-filter"><label>Product group<span class="place-select-control"><select name="group">'+publishedGroupOptions()+'</select></span>'+selectedHint(P.publishedGroups[publishedGroup]?.label||'')+'</label><label>Advertised seller<span class="place-select-control"><select name="merchant">'+publishedMerchantOptions()+'</select></span>'+selectedHint(publishedMerchant?placeName(publishedMerchant):'')+'</label><label>Search advertised item<input name="term" maxlength="80" value="'+esc(publishedTerm)+'" placeholder="e.g. tilapia, fillet"></label><div class="actions"><button class="button button-primary">Filter advertised prices</button><button type="button" class="button button-secondary" data-place-act="clear-published">Clear advertised filters</button></div></form><div id="published-price-results" class="stack">'+advertisedResults()+'</div><div class="callout"><strong>Retailer offers link · Carrefour Two Rivers</strong><p>'+esc(P.retailerOffers[0].note)+' The retailer controls location, availability and current offers.</p>'+external(P.retailerOffers[0].label,P.retailerOffers[0].url,'button button-secondary')+'</div></section>';
}
function paintPublished(){const el=widget()?.querySelector('#published-price-results');if(el)el.innerHTML=advertisedResults();}
function clearPublished(merchant=''){
 publishedGroup='';publishedMerchant=merchant;publishedTerm='';
 const f=widget()?.querySelector('#published-price-filter');if(f){f.elements.group.value='';f.elements.merchant.value=merchant;f.elements.term.value='';syncSelectedHint(f.elements.group);syncSelectedHint(f.elements.merchant);paintPublished();}
}
function priceForm(){
 return '<section class="panel stack"><div class="eyebrow">PLAN YOUR BUDGET</div><h2>Compare your own price notes</h2><div class="callout"><strong>No current retailer prices or stock have been verified.</strong><p>Enter a fictional or independently observed KES grocery package price for the same exact ingredient. These private notes are not mixed with source-backed advertised prices. This is not a live cheapest-store ranking, checkout price or availability guarantee.</p></div><form id="place-price" class="stack"><label>Ingredient<span class="place-select-control"><select name="ingredient" required>'+options(catalog)+'</select></span></label><label>Place<span class="place-select-control"><select name="place" required>'+placeOptions('')+'</select></span>'+selectedHint('')+'</label><div class="two-col compact"><label>Package amount<input name="amount" type="number" step="any" min="0.001" max="1000000" required placeholder="1"></label><label>Package unit<span class="place-select-control"><select name="unit" required><option value="">Choose ingredient first</option></select></span></label></div><div class="two-col compact"><label>Total package price (KES)<input name="price" type="number" min="0.01" max="999999.99" step="0.01" required placeholder="120"></label><label>Observation date<input name="date" type="date" min="2000-01-01" max="'+today()+'" value="'+today()+'" required></label></div><button class="button button-primary">Add local price note</button><p class="form-error" id="place-price-error" role="status"></p></form><div id="place-comparison">'+comparison()+'</div></section>';
}
function comparison(){
 const ids=Object.fromEntries(reports.map(r=>[r.ingredient,{name:r.ingredientName}]));
 if(!reports.length)return '<div class="callout"><strong>No comparable price notes yet</strong><p>Add your own package-price observations to compare like with like. No prices are generated automatically.</p></div>';
 if(!compareId||!ids[compareId])compareId=Object.keys(ids)[0];
 const first=reports.find(r=>r.ingredient===compareId),rows=P.comparisons(reports,compareId,first.base);
 return '<div class="stack"><h3>Unverified price notes</h3><label>Compare same ingredient<span class="place-select-control"><select id="place-compare-ingredient">'+options(ids,compareId,'Choose ingredient')+'</select></span></label><p class="helper">Normalized to the same unit, in ascending observed unit-price order. Date, product quality, package size, travel cost and availability may differ. These are your notes, not verified retailer prices.</p><div class="price-list">'+rows.map(r=>{const per=P.unitPrice(r);return '<article class="price-note"><div><strong>'+esc(placeName(r.place))+'</strong><small>'+esc(r.date)+' · local, unverified</small><small>'+esc(M.formatMeasured(r.amount,r.unit))+' '+esc(M.measurementLabel(r.unit,r.amount))+' · '+esc(money.format(r.cents/100))+' package total</small></div><div><strong>'+esc(money.format(per.amount))+' / '+per.label+'</strong><button type="button" class="text-button" data-place-act="remove-price" data-id="'+esc(r.id)+'" aria-label="Remove local price note for '+esc(placeName(r.place))+' from '+esc(r.date)+'">Remove</button></div></article>';}).join('')+'</div></div>';
}
function render(state){
 catalog=M.itemCatalog(state);
 return '<div id="place-widget" class="stack"><div class="page-heading"><div><div class="eyebrow">SHOPPING · FIND PLACES</div><h1>Find places</h1><p>Explore a source-backed Kenya starter directory, search across all 47 counties, open maps for a destination or add a local draft.</p></div><a class="button button-secondary" href="#shopping">Back to shopping</a></div><div class="callout"><strong>Reference directory, not a location service.</strong><p>Kenya · a reference directory, not an exhaustive listing. No GPS, location tracking, live maps, API requests, live prices or verified current stock. Choose Google Maps or Apple Maps where a source-described location or coordinates are available. Map results are not verified pins; confirm the location in your chosen app. For pasted Google share links, we keep the original destination without guessing an Apple Maps match. Opening a map or source leaves YumBam.</p></div>'+controls()+'<section class="stack" id="place-results" tabindex="-1">'+cards()+'</section>'+publishedSection()+'<div class="place-forms">'+locationForm()+priceForm()+'</div></div>';
}
function detailContent(p){
 const prices=P.publishedPrices({merchant:p.id}),notes=reports.filter(r=>r.place===p.id);
 return '<div class="place-detail-summary">'+tile(p,true)+'</div><section class="panel stack" aria-labelledby="market-prices-heading"><div class="section-head"><h2 id="market-prices-heading">Advertised prices at this place</h2><span class="pill">'+prices.length+' checked references</span></div><p class="helper">Only published prices for this exact seller and branch appear here. They are dated references, not current quotes or stock guarantees.</p>'+(prices.length?'<div class="published-price-grid">'+prices.map(advertisedCard).join('')+'</div>':'<div class="callout"><strong>No checked product prices for this place yet.</strong><p>See the source or retailer offers link, or confirm prices directly with the seller. No prices have been estimated.</p></div>')+'</section><section class="panel stack"><h2>Your local price notes</h2><p class="helper">These observations are unverified and stay in this tab; they are never presented as official seller prices.</p>'+(notes.length?'<div class="price-list">'+notes.map(r=>'<article class="price-note"><div><strong>'+esc(r.ingredientName)+'</strong><small>'+esc(r.date)+' · '+esc(M.formatMeasured(r.amount,r.unit))+' '+esc(M.measurementLabel(r.unit,r.amount))+'</small></div><strong>'+esc(money.format(r.cents/100))+'</strong></article>').join('')+'</div>':'<p class="helper">No local notes for this place yet.</p>')+'<a class="button button-secondary" href="#places">Back to directory to add price notes</a></section>';
}
function renderDetail(state,id){
 catalog=M.itemCatalog(state);
 const p=all().find(x=>x.id===id);
 if(!p)return '<div class="empty-state"><h1>Place not found</h1><p>This reference may be unavailable or the local draft may have been cleared.</p><a class="button button-primary" href="#places">Back to Find Places</a></div>';
 return '<div id="place-widget" class="stack" data-detail-id="'+esc(p.id)+'"><div class="page-heading"><div><div class="eyebrow">SHOPPING · PLACE DETAILS</div><h1>'+esc(p.name)+'</h1><p>'+esc(p.town+', '+p.county)+' · '+esc(P.types[p.type])+'</p></div><a class="button button-secondary" href="#places">Back to Find Places</a></div><div class="stack" id="place-detail-content">'+detailContent(p)+'</div></div>';
}
const widget=()=>document.getElementById('place-widget');
function resultMessage(id,txt){const el=document.getElementById(id);if(el)el.textContent=txt;}
function paint(){
 const w=widget();if(!w)return;if(w.dataset.detailId){const p=all().find(x=>x.id===w.dataset.detailId);if(p)w.querySelector('#place-detail-content').innerHTML=detailContent(p);return;}w.querySelector('#place-results').innerHTML=cards();
 const p=w.querySelector('#place-price [name=place]'),choice=p.value;p.innerHTML=placeOptions(choice);syncSelectedHint(p);
 w.querySelector('#place-comparison').innerHTML=comparison();
}
function changeUnit(form){
 const key=form.elements.ingredient.value,item=Object.prototype.hasOwnProperty.call(catalog,key)?catalog[key]:null,units=item?M.unitOptions(item.unit):[];
 form.elements.unit.innerHTML=units.length?units.map(u=>'<option value="'+u+'">'+metric[u]+'</option>').join(''):'<option value="">Choose ingredient first</option>';
}
function selectMode(form){
 const mode=form.elements.mode.value;
 for(const [section,names,active] of [['#place-paste-entry',['location'],mode==='paste'],['#place-coordinates',['latitude','longitude'],mode==='coords'],['#place-link-entry',['link'],mode==='link']]){
  form.querySelector(section).hidden=!active;
  for(const name of names){const el=form.elements[name];el.disabled=!active;el.required=active;if(!active)el.value='';}
 }
}
function changeCounty(f){
 const list=f.querySelector('datalist[id$="-towns"]');if(list)list.innerHTML=townOptions(f.elements.county.value);f.elements.town.value='';
}
function clearFilters(keepCounty=''){
 filter='';term='';countyFilter=keepCounty;townFilter='';offerFilter='';visibleLimit=12;
 const f=widget()?.querySelector('#places-filter');if(f){f.elements.term.value='';f.elements.type.value='';f.elements.county.value=keepCounty;changeCounty(f);f.elements.offer.value='';paint();f.elements.term.focus();}
}
function formData(form){return Object.fromEntries(new FormData(form));}
document.addEventListener('submit',event=>{
 const f=event.target;if(!f?.closest?.('#place-widget'))return;event.preventDefault();
 const d=formData(f);
 if(f.id==='published-price-filter'){publishedGroup=Object.prototype.hasOwnProperty.call(P.publishedGroups,d.group)?d.group:'';publishedMerchant=P.publishedRecords.some(x=>x.merchantId===d.merchant)?d.merchant:'';publishedTerm=d.term||'';paintPublished();return;}
 if(f.id==='places-filter'){term=d.term||'';filter=Object.prototype.hasOwnProperty.call(P.types,d.type)?d.type:'';countyFilter=P.knownCounty(d.county)?d.county:'';townFilter=d.town||'';offerFilter=d.offer||'';visibleLimit=12;paint();return;}
 if(f.id==='place-draft'){
  if(drafts.length>=10){resultMessage('place-draft-error','At most ten local place drafts. Remove one first.');return;}
  const p=P.newPlace(d,'draft-'+(seq+1));if(!p){resultMessage('place-draft-error','Check the public place name, county, town, offering limits and enter valid bounded coordinates or an accepted HTTPS Google Maps link.');return;}
  seq++;drafts.push(p);f.reset();f.elements.county.value=p.county;changeCounty(f);f.elements.town.value=p.town;selectMode(f);resultMessage('place-draft-error','Local draft added. Nothing posted or saved outside this tab.');clearFilters(p.county);return;
 }
 if(f.id==='place-price'){
  if(reports.length>=20){resultMessage('place-price-error','At most twenty local price notes. Remove one first.');return;}
  const r=P.priceObservation(d,'price-'+(seq+1),{places:all(),item:Object.prototype.hasOwnProperty.call(catalog,d.ingredient)?catalog[d.ingredient]:null,today:today(),M});
  if(!r){resultMessage('place-price-error','Choose a known ingredient, compatible unit, valid exact amount, positive KES price and date not in the future.');return;}
  seq++;reports.push(r);compareId=r.ingredient;resultMessage('place-price-error','Local price note added; pantry and shopping amounts unchanged.');f.elements.amount.value='';f.elements.price.value='';paint();
 }
});
document.addEventListener('change',event=>{
 const el=event.target;if(!el?.closest?.('#place-widget'))return;
 const f=el.closest('form');
 if(el.matches('select'))syncSelectedHint(el);
 if(f?.id==='place-draft'&&el.name==='mode')selectMode(f);
 if((f?.id==='places-filter'||f?.id==='place-draft')&&el.name==='county')changeCounty(f);
 if(f?.id==='place-price'&&el.name==='ingredient')changeUnit(f);
 if(el.id==='place-compare-ingredient'){if(reports.some(r=>r.ingredient===el.value)){compareId=el.value;widget().querySelector('#place-comparison').innerHTML=comparison();widget().querySelector('#place-compare-ingredient')?.focus();}else el.value=compareId;}
 if(el.matches('[data-place-photo]'))preview(el);
});
document.addEventListener('click',event=>{
 const b=event.target.closest('[data-place-act]');if(!b||!b.closest('#place-widget'))return;
 const id=b.dataset.id,act=b.dataset.placeAct;
 if(act==='clear-filter'){clearFilters();return;}
 if(act==='clear-published'){clearPublished();widget()?.querySelector('#published-price-filter [name=group]')?.focus();return;}
 if(act==='view-published'&&P.publishedRecords.some(x=>x.merchantId===id)){clearPublished(id);const section=widget()?.querySelector('#published-prices');section?.focus({preventScroll:true});section?.scrollIntoView({block:'start'});return;}
 if(act==='show-more'){visibleLimit+=12;paint();(widget()?.querySelector('[data-place-act=show-more]')||widget()?.querySelector('#place-results'))?.focus();return;}
 if(act==='remove-draft'){drafts=drafts.filter(p=>p.id!==id);reports=reports.filter(p=>p.place!==id);photos.delete(id);tokens.delete(id);paint();widget()?.querySelector('#places-filter input')?.focus();return;}
 if(act==='remove-price'){reports=reports.filter(p=>p.id!==id);paint();(widget()?.querySelector('#place-compare-ingredient')||widget()?.querySelector('#place-price select'))?.focus();return;}
 if(act==='remove-photo'){photos.delete(id);tokens.delete(id);paint();widget()?.querySelector('[data-place-card="'+id+'"] summary')?.focus();}
});
function fileUrl(file){
 return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(Error('Could not read photo'));r.readAsDataURL(file);});
}
async function preview(input){
 const id=input.dataset.placePhoto,file=input.files?.[0],card=input.closest('[data-place-card]'),note=card.querySelector('.place-photo-message'),epoch=sessionEpoch,token={};
 tokens.set(id,token);
 const live=()=>epoch===sessionEpoch&&tokens.get(id)===token&&input.isConnected&&all().some(p=>p.id===id);
 if(!file)return;
 note.textContent='Checking photo locally…';
 try{
  if(file.size<24||file.size>P.LIMIT||(!photos.has(id)&&photos.size>=6))throw Error('Use a JPEG, PNG or WebP up to 2 MB. Maximum six place photos in this tab.');
  const bytes=new Uint8Array(await file.arrayBuffer()),header=P.photoHeader(bytes,file.type);
  if(!header)throw Error('Photo format or dimensions are invalid or exceed the limit.');
  const url=await fileUrl(file);if(!live())return;
  const im=new Image();await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=()=>reject(Error('The browser could not decode this photo.'));im.src=url;});
  if(!live())return;
  const w=im.naturalWidth,h=im.naturalHeight;if(!w||!h||w>4096||h>4096||w*h>12000000)throw Error('Decoded photo is too large.');
  // Rotated EXIF orientation can swap width and height. It must still agree with bounded header dimensions.
  if(!((w===header.width&&h===header.height)||(w===header.height&&h===header.width)))throw Error('Decoded photo dimensions disagree with its header.');
  const scale=Math.min(1,900/Math.max(w,h)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('Photo preview is unavailable.');
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(im,0,0,canvas.width,canvas.height);
  const clean=canvas.toDataURL('image/jpeg',0.78);if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(clean)||clean.length>1000000)throw Error('Could not make a bounded preview.');
  if(!live()||(!photos.has(id)&&photos.size>=6))return;photos.set(id,clean);
  paint();const tile=widget()?.querySelector('[data-place-card="'+id+'"]');if(tile){tile.querySelector('.place-photo-message').textContent='Local preview ready. Original metadata is not retained; no upload.';tile.querySelector('[data-place-act=remove-photo]')?.focus({preventScroll:true});}
 }catch(error){if(live())note.textContent=error.message||'Photo could not be previewed.';}
 finally{if(live())input.value='';}
}
function reset(){sessionEpoch++;drafts=[];reports=[];photos.clear();tokens.clear();seq=0;filter='';term='';countyFilter='';townFilter='';offerFilter='';visibleLimit=12;compareId='';publishedGroup='';publishedMerchant='';publishedTerm='';catalog={};}
root.YumBamPlaces={render,renderDetail,reset};
})(window);
