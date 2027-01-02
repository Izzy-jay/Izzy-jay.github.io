(function () {
  'use strict';
  const M=window.YumBamDemoModel;
  let state=M.initialState();
  const Offline=window.YumBamDemoOffline,storageEl=document.getElementById('shopping-storage-status');
  const shoppingStore=Offline.createShoppingStore({M,getState:()=>state,getStorage:()=>window.localStorage,onStatus:({code,detail})=>{storageEl.dataset.status=code;storageEl.textContent=detail;}});
  shoppingStore.init();
  Offline.browserOfflineStatus();
  window.addEventListener('storage',ev=>{if(ev.key===Offline.KEY||ev.key===null)shoppingStore.noticeExternal();});
  let view='home', photoId=null, noticeTimer=null, currentTransition=null, navigationEpoch=0;
  let filters={term:'',category:'',cuisine:'',limit:'',difficulty:'',taste:false};
  let feedMode='latest';
  let pantryCompare='flatbread';
  let rankPantry=false;
  let profileCreator='demo-cook';
  const scrollPositions=new Map();
  const main=document.getElementById('main-content');
  const nav=document.getElementById('primary-nav');
  const announcement=document.getElementById('announcement');
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const iconPaths={
    home:'<path d="M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z"/>',
    explore:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    create:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
    saved:'<path d="M6 4h12v16l-6-4-6 4z"/>',
    profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.8-7 8-7s8 2.5 8 7"/>',
    pantry:'<path d="M4 8h16l-1 12H5zM8 8V6a4 4 0 0 1 8 0v2"/>',
    shopping:'<path d="M4 7h16M4 12h16M4 17h16"/><path d="m2 7 .2 0m-.2 5 .2 0m-.2 5 .2 0"/>',
    heart:'<path d="M20.8 8.7c0 4.7-8.8 9.8-8.8 9.8S3.2 13.4 3.2 8.7C3.2 4.3 8.4 3 12 7c3.6-4 8.8-2.7 8.8 1.7z"/>',
    arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2c0-3 3-5 6-5s6 2 6 5v2m3-13c3 0 3 6 0 6m-1 2c3 0 4 2 4 5"/>',
    search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    back:'<path d="M19 12H5m6-6-6 6 6 6"/>',
    comment:'<path d="M20 11a8 8 0 0 1-8 8l-4-.8-4 2 1-4A8 8 0 1 1 20 11z"/>',
    settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>'
  };
  const ico=(name,cl='')=>`<svg class="icon ${cl}" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name]||iconPaths.arrow}</svg>`;
  const moneyNone='No purchases or marketplace connection in this sandbox.';
  const makeButton=(label,act,id='',cls='button button-secondary',attrs='')=>`<button class="${cls}" type="button" data-act="${act}" data-id="${esc(id)}" data-key="${act}-${esc(id)}" ${attrs}>${label}</button>`;
  const pill=(label,style='')=>`<span class="pill ${style}">${esc(label)}</span>`;
  const link=(label,route,cls='button button-secondary',attrs='')=>`<a href="#${esc(route)}" class="${cls}" ${attrs}>${label}</a>`;
  const opts=(values,chosen,empty)=> (empty!==undefined?`<option value="">${esc(empty)}</option>`:'')+values.map(x=>`<option value="${esc(x)}"${chosen===x?' selected':''}>${esc(x)}</option>`).join('');
  const metricNames={g:'Grams (g)',kg:'Kilograms (kg)',ml:'Millilitres (ml)',l:'Litres (L)',each:'Pieces'};
  const metricShort={g:'g',kg:'kg',ml:'ml',l:'L',each:'Pieces'};
  const metricOptions=(units,chosen)=>units.map(unit=>`<option value="${unit}" aria-label="${metricNames[unit]}"${unit===chosen?' selected':''}>${metricShort[unit]}</option>`).join('');
  function metricAttributes(unit){
    return unit==='kg'||unit==='l'?'inputmode="decimal" min="0.001" max="1000" step="0.001"':'inputmode="numeric" min="1" max="1000000" step="1"';
  }
  function metricSelect(units,unit,context,name='metric',label='Unit',key=''){
    return `<label class="measurement-select">${label.startsWith('Unit for ')?'Unit':esc(label)}<select aria-label="${esc(label)}" name="${name}" data-measure="${context}" data-previous="${unit}" ${key?`data-key="${esc(key)}"`:''} required>${metricOptions(units,unit)}</select></label>`;
  }
  function metricEntry(context,amount=100,custom=false){
    return `<div class="measure-entry"><label>${custom?'Amount':'Amount (listed unit)'}<input name="amount" type="number" ${metricAttributes('g')} required value="${amount}"></label>${metricSelect(custom?['g','kg','ml','l','each']:['g'],'g',context,custom?'unit':'metric')}</div>`;
  }
  function setMetricInput(form,unit,value){
    const input=form.elements.namedItem('amount'),decimal=unit==='kg'||unit==='l';
    if(!input)return;input.min=decimal?'0.001':'1';input.max=decimal?'1000':'1000000';input.step=decimal?'0.001':'1';input.inputMode=decimal?'decimal':'numeric';
    if(value!==undefined)input.value=value;
  }
  function chooseIngredientMeasure(c,item){
    const f=c.closest('form');
    if(f.id!=='shopping-add'&&f.id!=='pantry-add')return;
    const select=f.elements.namedItem('metric');
    c.dataset.lastSelectedBase=item.unit;
    const current=select.dataset.previous;
    const next=M.validDisplayUnit(item.unit,current)?current:item.unit;
    select.innerHTML=metricOptions(M.unitOptions(item.unit),next);select.dataset.previous=next;
    // A newly selected item gets a sensible starting quantity in its own units.
    setMetricInput(f,next,M.formatMeasured(item.unit==='each'?1:100,next));
  }
  function changeMeasure(el){
    const f=el.closest('form'),context=el.dataset.measure,old=el.dataset.previous,newUnit=el.value;
    const input=f.elements.namedItem('amount');
    if(!input||old===newUnit)return;
    const same=M.baseUnit(old)===M.baseUnit(newUnit);
    const parsed=same?M.parseMeasured(input.value,old):null;
    if(same&&parsed===null){el.value=old;announce('Enter a valid amount before switching units.');return;}
    const formatted=same?M.formatMeasured(parsed,newUnit):input.value;
    if(context==='shopping-row'){
      const id=f.dataset.shopping,saved=state.shopping[id]?.amount;
      if(parsed===saved){shoppingOp(()=>M.changeShop(state,id,state.shopping[id]?.amount,'set',newUnit),'Shopping display unit updated; quantity and check unchanged.');return;}
      announce('Unit converted for this draft. Choose Update to save.');
    }else if(context==='pantry-row'){
      const id=f.dataset.stock;
      if(M.setPantryUnit(state,id,newUnit)){const summary=f.closest('.stock-row').querySelector('.owned-amount');summary.textContent=M.measureText(state.pantry[id],newUnit)+' owned';announce('Owned display unit updated; quantity unchanged.');}
    }
    el.dataset.previous=newUnit;setMetricInput(f,newUnit,formatted);
  }
  let pendingCustomRecipeCombo=null;
  function ingredientCombo(name,label,chosen='',optional=false){
    const item=M.getItem(state,chosen), id='ingredient-'+name;
    return `<div class="ingredient-combo" data-ingredient-combo="${name}" data-optional="${optional}"><label for="${id}">${label}</label><div class="ingredient-combo-control"><input id="${id}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-list" aria-describedby="${id}-hint ${id}-unit" autocomplete="off" spellcheck="false" maxlength="60" placeholder="Type to find ingredient" value="${esc(item?.name||'')}"><input type="hidden" name="${name}" value="${esc(chosen)}"><div class="ingredient-combo-popup" hidden><div class="ingredient-combo-matches" id="${id}-list" role="listbox" aria-label="${label} suggestions"></div><p class="helper ingredient-combo-status" aria-live="polite"></p><button type="button" class="button button-quiet ingredient-custom-action" hidden>Add custom ingredient</button></div></div><p id="${id}-hint" class="helper ingredient-hint">Type a name, alias or group such as meat or spice.${optional?' Leave blank for none.':''}</p><p id="${id}-unit" class="helper ingredient-unit">${item?'Selected unit: '+esc(M.measurementLabel(item.unit,2)):'No ingredient selected'}</p></div>`;
  }
  const comboInput=c=>c.querySelector('[role="combobox"]');
  const comboValue=c=>c.querySelector('input[type="hidden"]');
  function closeCombo(c){
    c.querySelector('.ingredient-combo-popup').hidden=true;comboInput(c).setAttribute('aria-expanded','false');comboInput(c).removeAttribute('aria-activedescendant');
  }
  function showCombo(c){
    document.querySelectorAll('[data-ingredient-combo]').forEach(other=>{if(other!==c)closeCombo(other);});
    const input=comboInput(c),query=comboValue(c).value?'':input.value,{matches,total}=M.searchIngredients(state,query);
    const list=c.querySelector('[role="listbox"]');list.innerHTML=matches.map((item,i)=>`<div role="option" tabindex="-1" id="${input.id}-option-${i}" aria-selected="false" data-ingredient-choice="${esc(item.id)}"><strong>${esc(item.name)}</strong><small>${esc(item.group)} · ${esc(M.measurementLabel(item.unit,2))}</small></div>`).join('');
    c.querySelector('.ingredient-combo-status').textContent=total===0?'No matching ingredients. Add a custom ingredient below.':total>matches.length?`Showing ${matches.length} of ${total} matches. Type more to narrow.`:`${total} matching ingredient${total===1?'':'s'}.`;
    c.querySelector('.ingredient-custom-action').hidden=!query.trim();
    c.querySelector('.ingredient-combo-popup').hidden=false;input.setAttribute('aria-expanded','true');input.removeAttribute('aria-activedescendant');
  }
  function selectIngredient(c,id,{focus=true}={}){
    const item=M.getItem(state,id);if(!item)return false;
    // Touch input can commit the prior editor value on WebKit blur. Finish
    // that native edit before writing the canonical value, and do not reopen
    // the soft keyboard on tap. Keyboard choices retain input focus.
    const input=comboInput(c);
    if(!focus&&document.activeElement===input)input.blur();
    comboValue(c).value=id;input.value=item.name;input.removeAttribute('aria-invalid');
    if(focus)input.focus({preventScroll:true});
    c.querySelector('.ingredient-unit').textContent='Selected unit: '+M.measurementLabel(item.unit,2);chooseIngredientMeasure(c,item);closeCombo(c);return true;
  }
  function activateComboCustom(c){
    const query=comboInput(c).value.trim(),name=c.dataset.ingredientCombo;
    const form=document.getElementById(name.startsWith('item')?'create-ingredient':view==='pantry'?'pantry-custom-add':'shopping-custom-add');
    if(!form)return;
    if(name.startsWith('item'))pendingCustomRecipeCombo=name;
    const field=form.elements.namedItem('name');field.value=query;
    // Create only registers a catalog option; preserve the recipe draft.
    if(!name.startsWith('item')){
      const source=c.closest('form'),sourceAmount=source.elements.namedItem('amount'),sourceUnit=source.elements.namedItem('metric');
      const targetUnit=form.elements.namedItem('unit'),unit=sourceUnit?.value,base=c.dataset.lastSelectedBase;
      const valid=sourceAmount?.validity.valid&&sourceUnit?.dataset.previous===unit&&M.validDisplayUnit(base,unit)&&M.parseMeasured(sourceAmount.value,unit,base)!==null;
      // Copy the displayed pair, not a raw number interpreted as default grams.
      // Unknown provenance or invalid drafts require a new explicit pair.
      targetUnit.querySelector('option[value=""]')?.remove();
      if(valid){
        targetUnit.value=unit;targetUnit.dataset.previous=unit;
        setMetricInput(form,unit,sourceAmount.value);
        announce('Review the copied amount and unit before adding.');
      }else{
        targetUnit.insertAdjacentHTML('afterbegin','<option value="" disabled>Choose</option>');
        targetUnit.value='';targetUnit.dataset.previous='';
        setMetricInput(form,'g','');
        announce('Choose a unit and enter a valid amount before adding.');
      }
    }
    closeCombo(c);field.focus();
  }
  function validateCombos(form){
    for(const c of form.querySelectorAll('[data-ingredient-combo]')){
      const row=c.dataset.ingredientCombo,quantity=row.startsWith('item')?form.elements.namedItem('qty'+row.slice(4)):null;
      if(!comboValue(c).value&&(c.dataset.optional!=='true'||comboInput(c).value.trim()||quantity?.value.trim())){
        comboInput(c).setAttribute('aria-invalid','true');comboInput(c).focus();showCombo(c);announce('Choose an ingredient from the suggestions or add a custom ingredient.');return false;
      }
    }
    return true;
  }
  document.addEventListener('focusin',ev=>{const c=ev.target.closest('[data-ingredient-combo]');if(c&&ev.target===comboInput(c))showCombo(c);});
  document.addEventListener('focusout',ev=>{const c=ev.target.closest('[data-ingredient-combo]');if(c&&ev.relatedTarget&&!c.contains(ev.relatedTarget))closeCombo(c);});
  document.addEventListener('input',ev=>{const c=ev.target.closest('[data-ingredient-combo]');if(c&&ev.target===comboInput(c)){comboValue(c).value='';ev.target.removeAttribute('aria-invalid');c.querySelector('.ingredient-unit').textContent='No ingredient selected';showCombo(c);}});
  document.addEventListener('pointerdown',ev=>{
    const option=ev.target.closest('[data-ingredient-choice]');
    if(option){option.dataset.touchChoice=String(ev.pointerType==='touch');if(ev.pointerType!=='touch')ev.preventDefault();}
    if(!ev.target.closest('[data-ingredient-combo]'))document.querySelectorAll('[data-ingredient-combo]').forEach(closeCombo);
  });
  document.addEventListener('click',ev=>{const option=ev.target.closest('[data-ingredient-choice]'),custom=ev.target.closest('.ingredient-custom-action');if(option)selectIngredient(option.closest('[data-ingredient-combo]'),option.dataset.ingredientChoice,{focus:option.dataset.touchChoice!=='true'&&ev.pointerType!=='touch'});else if(custom)activateComboCustom(custom.closest('[data-ingredient-combo]'));else if(ev.target.matches('[data-ingredient-combo] [role=combobox]')&&ev.target.getAttribute('aria-expanded')==='false')showCombo(ev.target.closest('[data-ingredient-combo]'));});
  document.addEventListener('keydown',ev=>{
    const c=ev.target.closest('[data-ingredient-combo]');if(!c)return;const input=comboInput(c);
    if(ev.key==='Escape'){ev.preventDefault();closeCombo(c);if(ev.target!==input)input.focus();closeCombo(c);return;}
    if(ev.target!==input||!['ArrowDown','ArrowUp','Enter'].includes(ev.key))return;
    if(ev.key==='Enter'&&input.getAttribute('aria-expanded')!=='true'&&comboValue(c).value)return;
    ev.preventDefault();
    if(input.getAttribute('aria-expanded')!=='true')showCombo(c);
    const choices=Array.from(c.querySelectorAll('[role="option"]')),active=choices.findIndex(x=>x.id===input.getAttribute('aria-activedescendant'));
    if(ev.key==='Enter'){if(active>=0)selectIngredient(c,choices[active].dataset.ingredientChoice);else announce('Use the arrow keys or tap to select an ingredient.');return;}
    if(!choices.length)return;const next=active<0?(ev.key==='ArrowDown'?0:choices.length-1):Math.max(0,Math.min(choices.length-1,active+(ev.key==='ArrowDown'?1:-1)));
    choices.forEach((x,i)=>x.setAttribute('aria-selected',String(i===next)));input.setAttribute('aria-activedescendant',choices[next].id);choices[next].scrollIntoView({block:'nearest'});
  });

  const creatorName=id=>id==='demo-cook'?state.identity.name:M.creators[id]?.name||'Sample cook';
  const avatarSymbol=id=>id==='demo-cook'?({none:'DC',sun:'☀',leaf:'❧',bowl:'◕'}[state.identity.avatar]||'DC'):M.creators[id]?.initials||'DC';
  function announce(text){
    clearTimeout(noticeTimer);announcement.textContent=text;announcement.classList.toggle('visible',!!text);
    if(text)noticeTimer=setTimeout(()=>{announcement.textContent='';announcement.classList.remove('visible');},4500);
  }
  function route(){
    const hash=location.hash.slice(1);
    if(!hash||hash==='main-content')return 'home';
    return /^(home|explore|create|saved|profile|pantry|shopping|places|place\/[a-z0-9-]{1,160}|preferences|about|recipe\/[a-z0-9-]+|cook\/[a-z0-9-]+|creator\/[a-z0-9-]+)$/.test(hash)?hash:'home';
  }
  function menuActive(id){
    if(id==='explore')return view==='explore'||view.startsWith('recipe/')||view.startsWith('cook/');
    if(id==='profile')return view==='profile'||view==='preferences'||view.startsWith('creator/');
    if(id==='shopping')return view==='shopping'||view==='places'||view.startsWith('place/');
    return id===view;
  }
  function renderNav(){
    const entries=[['home','Home'],['explore','Explore'],['create','Create'],['saved','Saved'],['profile','Profile'],['pantry','My Pantry'],['shopping','Shopping']];
    nav.innerHTML=entries.map(([id,label])=>`<a href="#${id}" class="nav-item${menuActive(id)?' active':''}"${menuActive(id)?' aria-current="page"':''}>${ico(id)}<span>${label}</span></a>`).join('');
  }
  function heading(kicker,title,description,actions=''){
    return `<div class="page-heading"><div><div class="eyebrow">${esc(kicker)}</div><h1>${esc(title)}</h1><p>${esc(description)}</p></div>${actions?'<div class="heading-actions">'+actions+'</div>':''}</div>`;
  }
  function card(r){
    const liked=state.likes.includes(r.id),saved=state.saves.includes(r.id);
    return `<article class="recipe-card" aria-labelledby="title-${r.id}">
      <div class="card-photo-wrap"><a href="#recipe/${r.id}" class="card-photo-link" aria-label="Open ${esc(r.title)}"><img src="${M.images[r.image].src}" alt="${esc(M.images[r.image].alt)}" class="card-photo ${photoId===r.id?'shared-photo':''}" data-photo-id="${r.id}" loading="eager"></a>
      <div class="overlay-label">${esc(r.origin)}</div>
      <button type="button" class="reaction ${liked?'selected':''}" aria-pressed="${liked}" aria-label="${liked?'Unlike':'Like'} ${esc(r.title)}" data-act="like" data-id="${r.id}" data-key="like-${r.id}">${ico('heart')} <span>${M.likeCount(state,r)}</span></button></div>
      <div class="card-body"><div class="card-meta">${pill(r.category)} <span>${esc(r.cuisine)}</span></div><div class="card-title-row"><h2 id="title-${r.id}"><a href="#recipe/${r.id}">${esc(r.title)}</a></h2><a class="round-go" href="#recipe/${r.id}" aria-label="View ${esc(r.title)}">${ico('arrow')}</a></div><p>${esc(r.subtitle)}</p>${r.creator==="demo-cook"?'<p class="helper">Reference photo · may not match this sample recipe</p>':""}
      <div class="meta-row"><span>${ico('clock')} ${r.minutes} min</span><span>${ico('users')} ${r.servings} servings</span><span>${esc(r.difficulty)}</span></div>
      <div class="card-bottom"><a href="#creator/${esc(r.creator)}">${esc(creatorName(r.creator))}</a><button class="icon-button save ${saved?'selected':''}" aria-label="${saved?'Unsave':'Save'} ${esc(r.title)}" aria-pressed="${saved}" data-act="save" data-id="${r.id}" data-key="save-${r.id}">${ico('saved')}</button></div></div></article>`;
  }
  function cards(list,empty='No matching sample recipes. Change the filters or reset them.',emptyAction='Explore sample recipes',emptyRoute='explore',emptyAct=''){
    return list.length?`<div class="recipe-grid">${list.map(card).join('')}</div>`:`<div class="empty-state"><h2>Nothing here yet</h2><p>${esc(empty)}</p>${emptyAct?makeButton(esc(emptyAction),emptyAct,'','button button-primary'):link(esc(emptyAction),emptyRoute,'button button-primary')}</div>`;
  }
  function home(){
    const featured=M.findRecipe(state,'pilau')||state.recipes[0];
    const list=M.discovery(state,{following:feedMode==='following',taste:feedMode==='taste'});
    return `<section class="hero"><img class="hero-image" src="${M.images[featured.image].src}" alt="${esc(M.images[featured.image].alt)}"><div class="hero-shade"></div><div class="hero-content"><div class="eyebrow">✦ &nbsp; FROM KITCHENS AROUND THE WORLD</div><h1>Find your<br><em>next favorite.</em></h1><p>A photo-first food discovery experience. Explore dishes, cook along and make the most of what you already own.</p><div class="actions">${link('Explore recipes '+ico('arrow'),'explore','button button-primary')}${link('My Pantry','pantry','button button-glass')}</div><div class="hero-note">Real reference photo · fictional sample recipe</div></div></section>
    <div class="quick-strip">${link(ico('create')+' Create a recipe','create','quick-card')}${link(ico('pantry')+' Owned ingredients','pantry','quick-card')}${link(ico('shopping')+' Shopping list','shopping','quick-card')}${link(ico('profile')+' Taste preview','preferences','quick-card')}</div>
    <section class="section"><div class="section-head"><div><div class="eyebrow">YOUR FOOD COMMUNITY</div><h2>Fresh from the feed</h2></div><div class="segmented" aria-label="Feed mode">${['latest','following','taste'].map(mode=>makeButton(mode==='latest'?'Latest':mode==='following'?'Following':'Taste preview','feed-mode',mode,'chip '+(feedMode===mode?'active':''),`aria-pressed="${feedMode===mode}"`)).join('')}</div></div>
    ${feedMode==='taste'?'<p class="helper">Optional unshipped taste concept: locally ranks the sample feed by positive selections only. Not dietary or allergy filtering.</p>':''}
    ${cards(list,feedMode==='following'?'Follow one of the fictional chefs from their recipe to populate this feed.':'No examples yet.')}</section>`;
  }
  function explore(){
    const list=M.discovery(state,filters);
    return `${heading('DISCOVER SOMETHING DELICIOUS','Our recipes','Search and combine meal, cuisine, time and difficulty filters across the sample collection.')}
    <section class="filters panel"><form id="filter-form" class="filter-form"><label class="search-field"><span>${ico('search')} Search recipes</span><input name="term" aria-label="Search recipes" maxlength="100" value="${esc(filters.term)}" placeholder="Try rice or flatbread"></label><details class="filter-details" ${matchMedia('(max-width: 850px)').matches?'':'open'}><summary>Filter recipes${[filters.category,filters.cuisine,filters.limit,filters.difficulty].filter(Boolean).length?' · '+[filters.category,filters.cuisine,filters.limit,filters.difficulty].filter(Boolean).length+' active':''}</summary><div class="filter-grid"><label>Meal<select name="category" aria-label="Meal">${opts(M.categories,filters.category,'All meals')}</select></label><label>Cuisine<select name="cuisine" aria-label="Cuisine">${opts(M.cuisines,filters.cuisine,'All cuisines')}</select></label><label>Cooking time<select name="limit" aria-label="Cooking time">${opts(['15','30','45'],filters.limit,'Any time (min)')}</select></label><label>Difficulty<select name="difficulty" aria-label="Difficulty">${opts(['Easy','Medium'],filters.difficulty,'Any difficulty')}</select></label></div></details><div class="actions filter-actions"><button class="button button-primary" type="submit">Apply filters</button>${makeButton('Clear filters','clear-filters')}</div></form></section>
    <div class="section-head"><h2>Discover meals</h2><span class="helper">${list.length} of ${state.recipes.length} sample recipes shown</span></div>${Object.values(filters).some(Boolean)?cards(list,'No matching sample recipes. Change the filters or reset them.','Show all sample recipes','explore','clear-filters'):cards(list)}`;
  }
  function recipe(id){
    const r=M.findRecipe(state,id);if(!r||state.hiddenCreators.includes(r.creator))return notFound();
    const c=M.cooking(state,id), liked=state.likes.includes(id),saved=state.saves.includes(id);
    const entries=M.scaleIngredients(r,c.servings,state);
    const comments=[...r.sampleComments,...(state.comments[id]||[])];
    const following=state.follows.includes(r.creator);
    return `<div class="back-row">${link(ico('back')+' Explore','explore','text-link')}${pill('Fictional recipe · not kitchen-tested')}</div>
    <div class="detail-hero"><img src="${M.images[r.image].src}" alt="${esc(M.images[r.image].alt)}" class="detail-photo ${photoId===id?'shared-photo':''}" data-photo-id="${id}"><div class="detail-gradient"></div><div class="detail-heading"><div class="eyebrow">${esc(r.origin)} · ${esc(r.category)}</div><h1>${esc(r.title)}</h1><p>${esc(r.subtitle)}</p></div></div>
    <p class="helper">${r.creator==="demo-cook"?"Preloaded reference photo · may not match this sample recipe.":"Reference food photo · toppings and accompaniments may differ from this sample recipe."} ${r.creator!=="demo-cook"&&r.image==="oats"?"Walnuts appear in the photograph but are not listed in this sample.":""}${r.creator!=="demo-cook"&&r.image==="flatbread"?"Pickles and a milk drink appear in the photograph but are not listed in this sample.":""} <a href="ASSET-CREDITS.txt">Photo credits</a>.</p><div class="detail-actions panel"><div class="creator-line"><span class="avatar" aria-hidden="true">${esc(avatarSymbol(r.creator))}</span><div><a href="#creator/${r.creator}"><strong>${esc(creatorName(r.creator))}</strong></a><small>Fictional demo creator</small></div></div><div class="actions">${r.creator!=='demo-cook'?makeButton(following?'Following':'Follow','follow',r.creator,'button button-secondary',`aria-pressed="${following}"`):''}${makeButton(ico('heart')+' '+M.likeCount(state,r),'like',r.id,'button button-secondary '+(liked?'selected':''),`aria-pressed="${liked}" aria-label="${liked?'Unlike':'Like'} ${esc(r.title)}"`)}${makeButton(ico('saved')+' '+(saved?'Saved':'Save'),'save',r.id,'button button-secondary '+(saved?'selected':''),`aria-pressed="${saved}"`)}</div></div>
    <div class="detail-grid">
    <section class="panel stack"><div class="section-head"><h2>Ingredients</h2><div class="servings" aria-label="Servings"><button class="icon-button" data-act="serving-minus" data-id="${id}" data-key="serving-minus-${id}" aria-label="Decrease servings" ${c.servings<=1?'disabled':''}>−</button><span aria-live="polite">${c.servings} servings</span><button class="icon-button" data-act="serving-plus" data-id="${id}" data-key="serving-plus-${id}" aria-label="Increase servings" ${c.servings>=12?'disabled':''}>+</button></div></div><p class="helper">Scaled for the chosen servings. Sample quantities only; not cooking or safety instructions.</p><ul class="ingredient-list">${entries.map(l=>`<li><span>${esc(l.name)}</span><strong>${M.formatAmount(l.amount)} ${esc(M.measurementLabel(l.unit,l.amount))}</strong></li>`).join('')}</ul>
    ${makeButton('Add base-recipe missing amounts to shopping','missing-shop',id,'button button-secondary')}<p class="helper">Original recipe amounts only. Shopping list is not owned stock.</p></section>
    <section class="panel stack"><div class="section-head"><h2>Cooking preview</h2>${pill(r.minutes+' min')}</div><ol class="step-list">${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="helper">Interactive demonstration only. Not verified culinary instructions.</p>${link('Start / resume cooking '+ico('arrow'),'cook/'+id,'button button-primary')}${link('Compare with My Pantry','pantry','button button-secondary','data-pantry-recipe="'+id+'"')}</section></div>
    <section class="panel stack"><div class="section-head"><h2>Ingredient information</h2>${pill('Unverified','warning')}</div><div class="callout"><strong>Generic ingredient evidence only</strong><p>The displayed names are limited to this fictional recipe. Composition, product labels, optional additions and cross-contact are unknown. This cannot establish dietary suitability and does not collect personal health information.</p></div><details><summary>Review listed ingredients and unknowns</summary><p>${esc(entries.map(x=>x.name).join(', '))}. These are explicit sample labels, not a complete review. No absence or safety claim is made.</p></details></section>
    <section class="panel stack"><div class="section-head"><h2>Recipe discussion</h2>${pill(comments.length+' sample comments')}</div><p class="helper">Fictional comments stay in this tab. No message is sent to a person.</p><ul class="comments">${comments.length?comments.map(x=>`<li><div class="comment-top"><strong>${esc(x.author)}</strong>${x.id?makeButton('Remove','comment-remove',x.id,'text-button',`data-recipe="${id}" aria-label="Remove your sample comment"`):pill('Sample')}</div><p>${esc(x.text)}</p></li>`).join(''):'<li>No sample discussion yet.</li>'}</ul><form id="comment-form" data-recipe="${id}" class="stack"><label>Write a sample cooking tip or question<textarea required name="comment" maxlength="240" rows="3" placeholder="Test with fictional text. Do not enter personal information."></textarea></label><button class="button button-primary">Add local sample comment</button></form></section>
    <section class="panel stack"><h2>Sample post controls</h2><p class="helper">These local-only controls simulate a review flag or hiding a fictional creator. Nothing is sent to moderators or users.</p><div class="actions">${makeButton(state.reports.includes(id)?'Remove sample review flag':'Flag sample post for review','report',id,'button button-secondary',`aria-pressed="${state.reports.includes(id)}"`)}${r.creator!=='demo-cook'?makeButton('Hide fictional creator','hide',r.creator,'button button-secondary'):''}${makeButton('Show sample link','share',id,'button button-secondary')}</div><div id="sample-link-box" hidden><label>Demo recipe address<input type="text" id="sample-link" readonly></label><p class="helper">Only existing sample recipes are available in a different tab. Newly created examples are session-only.</p></div></section>`;
  }
  function cookView(id){
    const r=M.findRecipe(state,id);if(!r||state.hiddenCreators.includes(r.creator))return notFound();const c=M.cooking(state,id);
    const entries=M.scaleIngredients(r,c.servings,state);
    const rem=M.timerRemaining(c.timer),active=c.timer.deadline!==null&&rem>0;
    return `${heading('PRIVATE COOKING SIMULATION','Cook along',r.title,link(ico('back')+' Recipe','recipe/'+id,'button button-secondary'))}
      <div class="cooking-layout"><section class="panel stack"><h2>Preparation checklist</h2><p class="helper">Tick readiness only. This never removes anything from My Pantry.</p><div class="servings" aria-label="Servings">${makeButton('−','serving-minus',id,'icon-button','aria-label="Decrease servings" '+(c.servings<=1?'disabled':''))}<span>${c.servings} servings</span>${makeButton('+','serving-plus',id,'icon-button','aria-label="Increase servings" '+(c.servings>=12?'disabled':''))}</div>
      <ul class="check-list">${entries.map(l=>`<li><label class="check-row"><input type="checkbox" data-change="prep" data-recipe="${id}" data-id="${l.id}" data-key="prep-${l.id}" ${c.checked.includes(l.id)?'checked':''}><span>${esc(l.name)}</span><strong>${M.formatAmount(l.amount)} ${M.measurementLabel(l.unit,l.amount)}</strong></label></li>`).join('')}</ul></section>
      <section class="panel stack"><h2>Demo timer</h2><p class="helper">Wall-clock countdown; it continues while navigating this tab. Not a real cooking safety timer.</p><div id="timer-display" data-timer="${id}" class="timer-number" aria-label="Time remaining">${formatTime(rem)}</div><div class="actions">${makeButton(active?'Pause':rem===0?'Start again':'Start / resume','timer-toggle',id,'button button-primary')}${makeButton('Reset 30 seconds','timer-reset',id)}</div><div class="actions">${makeButton('1 minute','timer-preset',id,'chip','data-seconds="60"')}${makeButton('2 minutes','timer-preset',id,'chip','data-seconds="120"')}${makeButton('5 minutes','timer-preset',id,'chip','data-seconds="300"')}</div></section></div>
      <section class="panel stack"><h2>Steps</h2><ul class="check-list">${r.steps.map((step,i)=>`<li><label class="check-row"><input type="checkbox" data-change="step" data-recipe="${id}" data-id="${i}" data-key="step-${i}" ${c.steps.includes(i)?'checked':''}><span><b>Step ${i+1}</b> · ${esc(step)}</span></label></li>`).join('')}</ul><p>${c.steps.length} / ${r.steps.length} sample steps marked</p>${c.finished?'<div class="callout"><strong>Demo cook finished.</strong><p>Preparation marks and completion did not debit pantry inventory.</p></div>':makeButton('Finish demo cook','finish-cook',id,'button button-primary',c.steps.length===r.steps.length?'':'disabled')}</section>`;
  }
  function formatTime(ms){const s=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
  function pantry(){
    const owned=Object.entries(state.pantry).filter(([id,q])=>M.getItem(state,id)&&q>0);
    const visible=state.recipes.filter(x=>!state.hiddenCreators.includes(x.creator));const r=visible.find(x=>x.id===pantryCompare)||visible[0];pantryCompare=r?.id||'';
    const match=r?M.matchRecipe(state,r):null;
    const ranked=rankPantry?M.rankedMatches(state):[];
    const matchRows=m=>`<div class="match-counts">${pill(m.counts.covered+' covered','good')} ${pill(m.counts.partial+' partial','warning')} ${pill(m.counts.missing+' missing','danger')} ${m.counts.unknown?pill(m.counts.unknown+' check amount','warning'):''}</div><ul class="ingredient-list">${m.lines.map(l=>`<li><span><b>${esc(l.name)}</b><small>Own ${esc(l.owned??'unknown')} ${esc(M.measurementLabel(l.unit,l.owned))} · need ${esc(l.needed??'unknown')} ${esc(M.measurementLabel(l.unit,l.needed))}</small></span><span class="status-${l.status}">${l.status==='covered'?'Covered':l.status==='unknown'?'Check amount':l.missing+' '+M.measurementLabel(l.unit,l.missing)+' short'}</span></li>`).join('')}</ul>`;
    return `${heading('YOUR KITCHEN','My Pantry','Track only ingredients you actually own in this fictional session.',link('Shopping list '+ico('arrow'),'shopping','button button-secondary'))}
    <div class="two-col pantry-layout"><section class="panel stack"><h2>Add owned ingredient</h2><form id="pantry-add" class="stack">${ingredientCombo('ingredient','Ingredient')}${metricEntry('ingredient-add')}<p class="helper">Use g/kg, ml/L or pieces for the selected ingredient. Pieces, weight and volume cannot be converted without a known measure. For another measure, enter a separately named custom ingredient.</p><button class="button button-primary">Add to pantry</button></form><h3>Need an ingredient not listed?</h3><form id="pantry-custom-add" class="stack"><label>Ingredient name<input name="name" maxlength="60" required placeholder="e.g. Avocado" aria-describedby="custom-name-help"></label><p class="helper" id="custom-name-help">Use any fictional ingredient name, or the exact name of an existing item. No personal details.</p>${metricEntry('custom-add',1,true)}<button class="button button-primary">Add ingredient</button></form></section>
    <section class="panel stack"><div class="section-head"><h2>Owned ingredients</h2>${pill(owned.length+' items')}</div><p class="helper">Initial values are fictional. Choose a compatible display unit, then use + and − with the specified adjustment to change owned stock only. Display choice is temporary in Pantry.</p><div class="stock-list">${owned.length?owned.map(([id,amount])=>`<div class="stock-row"><div><strong>${esc(M.getItem(state,id).name)}</strong><small><span class="owned-amount">${M.measureText(amount,M.displayUnit(state,id,'pantry'))} owned</span></small></div><form class="stock-edit" data-stock="${id}"><label class="sr-only" for="stock-${id}">Adjustment amount for ${esc(M.getItem(state,id).name)}</label><input id="stock-${id}" type="number" ${metricAttributes(M.displayUnit(state,id,'pantry'))} name="amount" value="${M.formatMeasured(M.getItem(state,id).unit==='each'?1:100,M.displayUnit(state,id,'pantry'))}" required>${metricSelect(M.unitOptions(M.getItem(state,id).unit),M.displayUnit(state,id,'pantry'),'pantry-row','metric','Unit for '+M.getItem(state,id).name,'pantry-unit-'+id)}<button type="submit" class="icon-button" value="add" aria-label="Add amount for ${esc(M.getItem(state,id).name)}">+</button><button type="submit" class="icon-button" value="subtract" aria-label="Use amount for ${esc(M.getItem(state,id).name)}">−</button></form>${makeButton('Remove','pantry-remove',id,'text-button',`aria-label="Remove ${esc(M.getItem(state,id).name)} from pantry"`)}</div>`).join(''):'<p>No owned sample ingredients yet.</p>'}</div></section></div>
    <section class="panel stack"><div class="section-head"><h2>Compare with a recipe</h2>${pill('Inventory only')}</div><div class="callout">This compares the original sample quantities against owned stock. It does not establish eligibility or safety, and never changes any personal dietary preferences.</div><form id="compare-form" class="inline-form"><label>Sample recipe<select name="recipe" aria-label="Sample recipe">${visible.map(x=>`<option value="${x.id}" ${x.id===pantryCompare?'selected':''}>${esc(x.title)}</option>`).join('')}</select></label><button class="button button-primary">Compare amounts</button></form>${match?`<h3>${esc(match.recipe.title)} · ${match.recipe.servings} original servings</h3>${matchRows(match)}${makeButton('Add known missing amounts to shopping','missing-shop',match.recipe.id,'button button-secondary')}${link('Find places','places','button button-secondary')}${link('Open sample recipe','recipe/'+match.recipe.id,'text-link')}`:''}</section>
    <section class="panel stack"><div class="section-head"><div><h2>Recipe amount matches</h2><p class="helper">Ranked by comparable owned quantities, not dietary suitability.</p></div>${makeButton(rankPantry?'Refresh matches':'Compare all sample recipes','rank-pantry','','button button-primary')}</div>
    ${rankPantry?ranked.length?`<div class="match-grid">${ranked.map(m=>`<article class="mini-match"><img src="${M.images[m.recipe.image].src}" alt="${esc(M.images[m.recipe.image].alt)}"><div><h3>${esc(m.recipe.title)}</h3>${matchRows(m)}${link('View recipe','recipe/'+m.recipe.id,'button button-secondary')}</div></article>`).join('')}</div>`:'<p>No sample recipe has a known covered or partial amount yet.</p>':'<p>Compare your current owned stock to see partial recipe ideas.</p>'}</section>`;
  }
  function shopping(){
    const rows=Object.entries(state.shopping),checked=rows.filter(([,x])=>x.checked).length;
    const shoppingRow=([id,row])=>{
      const item=M.getItem(state,id),name=esc(item.name),unit=M.displayUnit(state,id,'shopping'),step=M.shoppingStep(state,id);
      return `<div class="shopping-row${row.checked?' shopping-row-checked':''}">
        <label class="check-row"><input type="checkbox" data-change="bought" data-id="${id}" data-key="bought-${id}" ${row.checked?'checked':''}><span class="${row.checked?'crossed':''}"><b>${name}</b><small>${M.measureText(row.amount,unit)}</small></span></label>
        <div class="shopping-actions"><form class="shopping-edit" data-shopping="${id}">${metricSelect(M.unitOptions(item.unit),unit,'shopping-row','metric','Unit for '+item.name,'shop-unit-'+id)}
          ${makeButton('−','shop-decrease',id,'icon-button',`aria-label="Decrease quantity for ${name}" title="Decrease by up to ${M.measureText(step,unit)}" ${row.amount<=1?'disabled':''}`)}
          <label class="sr-only" for="shop-${id}">Quantity for ${name}</label><input id="shop-${id}" data-key="shop-amount-${id}" type="number" ${metricAttributes(unit)} name="amount" value="${M.formatMeasured(row.amount,unit)}" required>
          ${makeButton('+','shop-increase',id,'icon-button',`aria-label="Increase quantity for ${name}" title="Increase by up to ${M.measureText(step,unit)}" ${row.amount>=1000000?'disabled':''}`)}
          <button class="button button-quiet" type="submit" data-key="shop-update-${id}">Update</button>
        </form>${makeButton('Remove','shop-remove',id,'text-button',`aria-label="Remove ${name} from shopping list"`)}</div>
      </div>`;
    };
    return `${heading('PLAN YOUR NEXT COOK','Shopping list','Build a list of what you need, independent of your owned pantry. Prepare offline access on your first connected visit. Only shopping items are saved on this device.',link('My Pantry '+ico('arrow'),'pantry','button button-secondary')+link('Find places '+ico('arrow'),'places','button button-primary'))}
    <div class="two-col shopping-layout">
      <section class="panel stack shopping-list-panel"><div class="section-head"><h2>Items</h2>${pill(checked+' of '+rows.length+' checked')}</div>
        <p class="helper">Tap an item to check it off. Choose a compatible unit; g/kg and ml/L are exact conversions. Use + or − to adjust by 1 piece or up to 50 g/ml (0.05 kg/L), or type an exact amount and Update. Changing a quantity unchecks that item; remove it to delete it.</p>
        <div class="stock-list">${rows.length?rows.map(shoppingRow).join(''):'<p>Your sample shopping list is empty. Add an ingredient to get started.</p>'}</div>
      </section>
    <section class="panel stack shopping-add-panel"><h2>Add or update an item</h2><form id="shopping-add" class="stack">${ingredientCombo('ingredient','Ingredient')}${metricEntry('ingredient-add')}<button class="button button-primary">Add to shopping list</button></form><h3>Need an ingredient not listed?</h3><form id="shopping-custom-add" class="stack"><label>Ingredient name<input name="name" maxlength="60" required placeholder="e.g. Sukuma wiki"></label>${metricEntry('custom-add',1,true)}<button class="button button-primary">Add custom shopping ingredient</button></form><p class="helper">A different count, weight or volume needs a separately named custom ingredient; there is no automatic conversion between those measures. Checking an item does not transfer it into pantry stock. ${moneyNone}</p></section></div>`;
  }
  function create(){
    return `${heading('CREATE A SAMPLE POST','Share a recipe concept','Choose one real reference photograph and complete a fictional recipe. This is a local preview, not a user upload or public post.')}
    <form id="create-form" class="create-grid"><section class="panel stack"><h2>Recipe cover</h2><img class="create-preview" id="create-preview" src="${M.images.pilau.src}" alt="${esc(M.images.pilau.alt)}"><label>Sample photograph<select name="image" id="create-image" aria-label="Sample photograph">${Object.keys(M.images).map(k=>`<option value="${k}">${esc(k==='oats'?'Banana oats':k==='pilau'?'Spiced rice':k==='jollof'?'Tomato rice':'Herb flatbread')}</option>`).join('')}</select></label><p class="helper">Real, preloaded reference photograph; it may not match your sample title or ingredients. No uploads, device files or camera access.</p></section><section class="panel stack"><h2>Recipe basics</h2><label>Fictional title<input name="title" maxlength="60" required placeholder="Example: My sample rice bowl"></label><div class="two-col compact"><label>Meal<select name="category" aria-label="Meal">${opts(M.categories,'Lunch')}</select></label><label>Cuisine<select name="cuisine" aria-label="Cuisine">${opts(M.cuisines,'Everyday')}</select></label></div><div class="two-col compact"><label>Minutes<input name="minutes" type="number" min="1" max="180" value="20" required></label><label>Servings<input name="servings" type="number" min="1" max="12" value="2" required></label></div><h3>Ingredients (up to three)</h3>${[0,1,2].map(i=>`<div class="ingredient-fields">${ingredientCombo('item'+i,'Ingredient '+(i+1),'',i>0)}<label>Amount<input name="qty${i}" type="number" min="1" max="1000000" step="1" ${i===0?'required value="100"':''} placeholder="Listed unit"></label></div>`).join('')}<label>One sample preparation step<textarea name="steps" maxlength="300" rows="4" required placeholder="Illustrative text only. Do not enter real personal information."></textarea></label><button class="button button-primary">Create local sample recipe</button></section></form><section class="panel stack"><h2>Need an ingredient not listed?</h2><form id="create-ingredient" class="inline-form"><label>Ingredient name<input name="name" maxlength="60" required placeholder="e.g. Sukuma wiki"></label><label>Unit<select name="unit" required><option value="g">Grams (g)</option><option value="ml">Millilitres (ml)</option><option value="each">Pieces</option></select></label><button class="button button-secondary">Add ingredient option</button></form><p class="helper">This adds a recipe ingredient option only. It does not add owned stock or a shopping item.</p></section>`;
  }
  function creator(id){
    const c=M.creators[id];if(!c||state.hiddenCreators.includes(id))return notFound();const stats=M.insights(state,id);const following=state.follows.includes(id);
    return `${heading('FICTIONAL CREATOR PROFILE',creatorName(id),id==='demo-cook'?state.identity.bio:c.bio, id!=='demo-cook'?makeButton(following?'Following':'Follow sample creator','follow',id,'button button-primary',`aria-pressed="${following}"`):link('My profile','profile'))}
    <section class="panel creator-profile"><span class="avatar avatar-large" aria-hidden="true">${esc(avatarSymbol(id))}</span><div><h2>${esc(creatorName(id))}</h2><p>${esc(c.handle)}</p><p>${esc(id==='demo-cook'?state.identity.bio:c.bio)}</p></div><dl class="metrics"><div><dt>Sample recipes</dt><dd>${stats.recipes}</dd></div><div><dt>Local follows</dt><dd>${stats.followers}</dd></div><div><dt>Sample likes</dt><dd>${stats.totalLikes}</dd></div></dl></section>
    <section class="section"><div class="section-head"><h2>Recipe gallery</h2>${pill('Synthetic activity')}</div>${cards(state.recipes.filter(r=>r.creator===id),'This fictional creator has not added a recipe yet.')}</section>`;
  }
  function profile(){
    const c=M.creators['demo-cook'],stats=M.insights(state,profileCreator), selected=M.creators[profileCreator]||c;
    const max=Math.max(1,...Object.values(stats.byCuisine));
    return `${heading('YOUR SAMPLE ACCOUNT','Your profile','A fictional profile and a calculated sample creator dashboard. No real account exists.',link('Create a recipe','create','button button-primary'))}
    <div class="two-col"><section class="panel stack"><div class="creator-line"><span class="avatar avatar-large">${esc(avatarSymbol('demo-cook'))}</span><div><h2>${esc(state.identity.name)}</h2><p>${esc(c.handle)}</p><p class="helper">${esc(state.identity.bio)}</p></div></div><div class="metrics"><div><span>Recipes created</span><strong>${M.insights(state,'demo-cook').recipes}</strong></div><div><span>Saved sample recipes</span><strong>${state.saves.length}</strong></div><div><span>Following</span><strong>${state.follows.length}</strong></div></div><div class="actions">${link('Saved recipes','saved','button button-secondary')}${link('Optional taste prototype','preferences','button button-secondary')}${link('My Pantry','pantry','button button-secondary')}</div></section>
    <section class="panel stack"><div class="section-head"><h2>Creator insights</h2>${pill('SAMPLE METRICS')}</div><label>Choose fictional creator<select id="insights-creator" aria-label="Choose fictional creator">${Object.entries(M.creators).map(([id,x])=>`<option value="${id}" ${profileCreator===id?'selected':''}>${esc(creatorName(id))}</option>`).join('')}</select></label><p class="helper">Calculated from fictional recipe records and your local likes. No tracking, page views or real audience data.</p><div class="metrics"><div><span>Current sample likes</span><strong>${stats.totalLikes}</strong></div><div><span>Photo recipe count</span><strong>${stats.recipes}</strong></div><div><span>Recipes liked</span><strong>${stats.likedRecipes}</strong></div></div><h3>${esc(creatorName(profileCreator))} · cuisine likes</h3>${Object.keys(stats.byCuisine).length?Object.entries(stats.byCuisine).map(([k,n])=>`<div class="bar-row"><label>${esc(k)} · ${n}</label><progress max="${max}" value="${n}">${n}</progress></div>`).join(''):'<p>No sample likes yet.</p>'}<h3>Most liked sample recipes</h3>${stats.rows.length?`<ol class="ranking">${stats.rows.map(x=>`<li><a href="#recipe/${x.recipe.id}">${esc(x.recipe.title)}</a><span>${x.likes} likes</span></li>`).join('')}</ol>`:'<p>Nothing to rank yet.</p>'}</section></div>
    <section class="section"><div class="section-head"><h2>Your local sample recipes</h2>${pill(M.insights(state,'demo-cook').recipes+' created')}</div>${cards(state.recipes.filter(r=>r.creator==='demo-cook'),'Create a sample post to see it here.','Create a sample recipe','create')}
    ${state.recipes.filter(r=>r.creator==='demo-cook').map(r=>`<div class="actions own-actions">${makeButton('Remove local recipe: '+esc(r.title),'remove-recipe',r.id,'button button-quiet')}</div>`).join('')}</section>
    <section class="panel stack"><h2>Edit sample identity</h2><p class="helper">Presets only. This demonstrates profile changes without personal data or actual photo uploads.</p><form id="identity-form" class="stack"><div class="two-col compact"><label>Sample display name<select name="name" aria-label="Sample display name">${opts(['Demo Cook','Demo Kitchen','Sample Chef'],state.identity.name)}</select></label><label>Sample avatar<select name="avatar" aria-label="Sample avatar"><option value="none" ${state.identity.avatar==='none'?'selected':''}>Initials / remove sample avatar</option><option value="sun" ${state.identity.avatar==='sun'?'selected':''}>Sun</option><option value="leaf" ${state.identity.avatar==='leaf'?'selected':''}>Leaf</option><option value="bowl" ${state.identity.avatar==='bowl'?'selected':''}>Bowl</option></select></label></div><label>Sample bio<select name="bio" aria-label="Sample bio">${opts(['Local fictional cooking profile.','Exploring sample comfort foods.','Discovering fictional dishes.'],state.identity.bio)}</select></label><button class="button button-primary">Apply local profile changes</button></form></section>
    <section class="panel stack"><h2>Local demo controls</h2><p class="helper">Hiding creators and sample review flags affect this tab only. They are not submissions or moderation decisions.</p><h3>Hidden fictional creators</h3>${state.hiddenCreators.length?state.hiddenCreators.map(id=>`<div class="follow-row"><span>${esc(creatorName(id))}</span>${makeButton('Show again','unhide',id)}</div>`).join(''):'<p>None hidden.</p>'}<h3>Sample review flags</h3>${state.reports.length?state.reports.map(id=>`<div class="follow-row"><span>${esc(M.findRecipe(state,id)?.title||'Sample recipe')}</span>${makeButton('Remove flag','report',id)}</div>`).join(''):'<p>No sample review flags.</p>'}</section>
    <section class="panel stack"><h2>Following</h2>${state.follows.length?state.follows.map(id=>`<div class="follow-row"><a href="#creator/${id}">${esc(creatorName(id))}</a>${makeButton('Unfollow','follow',id)}</div>`).join(''):'<p>No fictional creators followed. Explore a recipe to try following.</p>'}</section>`;
  }
  function saved(){
    return `${heading('PRIVATE IN-TAB COLLECTION','Saved recipes','Sample bookmarks live only in this tab.')}${cards(M.discovery(state,{saved:true}),'Save a sample recipe to build your collection.')}`;
  }
  function preferences(){
    function group(name,title,values,chosen){return `<fieldset class="taste-group"><legend>${esc(title)}</legend><div class="option-grid${values.length===4?' option-grid-four':''}">${values.map(([v,l])=>`<label class="taste-option"><input type="checkbox" name="${name}" value="${esc(v)}" ${chosen.includes(v)?'checked':''}><span>${esc(l)}</span></label>`).join('')}</div></fieldset>`;}
    return `${heading('OPTIONAL · UNSHIPPED PROTOTYPE','What do you love to eat?','Try illustrative positive food likes. Skip or clear at any time. This is a separate demo concept, not part of the approved release.')}
    <section class="panel stack"><div class="callout"><strong>Ordinary tastes only.</strong> No health, medical, religious or exclusion data is requested. The preview is temporary; it ranks only the fictional sample feed and never establishes food suitability.</div>
    <form id="taste-form" class="stack">${group('cuisines','Cuisines you enjoy',M.cuisines.map(x=>[x,x]),state.taste.cuisines)}${group('dishes','Favorite sample dishes',state.recipes.slice(0,5).map(r=>[r.id,r.title]),state.taste.dishes)}${group('styles','Food styles you enjoy',['Plant-forward dishes','Meat dishes','Sweet treats','Comfort food'].map(x=>[x,x]),state.taste.styles)}
    <div class="actions"><button class="button button-primary">Apply taste preview</button>${makeButton('Skip for now','taste-skip')}${makeButton('Clear sample choices','taste-clear','','button button-quiet')}</div></form></section>`;
  }
  function about(){
    return `${heading('EMPLOYER PRESENTATION','About this sandbox','This is a newly authored public demonstration, not source code or a live deployment of the private YumBam application.')}
    <section class="panel stack"><h2>What you can try</h2><ul class="feature-list"><li>Photo-first discovery, combined filters, opening recipes and creator galleries.</li><li>Local likes, bookmarks, following and sample discussions.</li><li>Ingredient/step checklists, serving adjustment and a running demo timer.</li><li>Local sample recipe creation with a preloaded reference photograph.</li><li>Search an 820-item offline culinary catalog or add a local custom ingredient; manual pantry stock, inventory-only match and shopping list edits.</li><li>Find places through a source-backed Kenya starter directory, separately labeled advertised seller price references, local drafts, user-entered price notes and local photo previews. No embedded maps or live price feed.</li><li>Calculated fictional creator metrics and optional unshipped taste concept.</li></ul><h2>What is not connected</h2><p>No real accounts, backend, admissions, actual uploads, messaging, notifications, payments, merchant inventory, marketplace, actual moderation, health screening, automatic stock deductions, real shopping transfer, or public recipe publication. No claims of privacy or security certification, actual users, physical device testing or production readiness. Sample content is not culinary advice.</p><p><b>Reset Demo</b> clears temporary changes and requests removal of this demo’s stored shopping list. Shopping items and their referenced custom ingredients can persist on this device; refreshing resets other in-memory state. Place drafts, price notes and photo previews stay in memory and are cleared by reload or reset. No account or personal information is collected or sent by YumBam. External source and Maps links open only when chosen. Offline access requires one successful connected visit; your device may clear stored assets.</p><h2>Food photographs</h2><p>Four real, licensed camera photographs show the named dishes as reference servings; accompaniments and toppings may differ from the fictional recipes. Photos do not prove ingredients, allergy status or cooking results. Created sample recipes use a preloaded reference photograph, not an image of your own dish. <a href="ASSET-CREDITS.txt">Photo credits, sources and licenses</a>.</p>${link('Return to home','home','button button-primary')}</section>`;
  }
  function notFound(){return `<div class="empty-state"><h1>Sample not found</h1><p>This fictional item is not available in the current session.</p>${link('Explore sample recipes','explore','button button-primary')}</div>`;}
  function render(){
    renderNav();const [path,id]=view.split('/');document.getElementById('offline-notice').hidden=path!=='shopping'&&path!=='places'&&path!=='place';
    const pages={home,explore,create,saved,profile,pantry,shopping,places:()=>window.YumBamPlaces.render(state),place:()=>window.YumBamPlaces.renderDetail(state,id),preferences,about,recipe:()=>recipe(id),cook:()=>cookView(id),creator:()=>creator(id)};
    main.innerHTML=(pages[path]||home)();
    if(shoppingBusy)applyShoppingBusy();
    document.documentElement.dataset.theme=state.theme;
    const theme=document.getElementById('theme-toggle');theme.textContent=state.theme==='dark'?'☀':'☾';theme.setAttribute('aria-label',state.theme==='dark'?'Switch to light theme':'Switch to dark theme');
    document.title='YumBam | '+ (path==='recipe'?M.findRecipe(state,id)?.title||'Recipe':path[0].toUpperCase()+path.slice(1))+' · Employer demo';
  }
  function refresh(focusOverride=null){
    const previously=document.activeElement;
    const key=focusOverride?.key??previously?.getAttribute?.('data-key');const anchor=focusOverride?.anchor??previously?.getAttribute?.('href');const current=window.scrollY;
    render();window.scrollTo(0,current);
    if(key){const el=Array.from(document.querySelectorAll('[data-key]')).find(x=>x.getAttribute('data-key')===key);(el?.disabled&&el.closest('.shopping-row')?el.closest('.shopping-row').querySelector('input[name=amount]'):el)?.focus({preventScroll:true});}
    else if(anchor){const el=Array.from(document.querySelectorAll('a[href]')).find(x=>x.getAttribute('href')===anchor);el?.focus({preventScroll:true});}
  }
  function clearTransition(){
    if(currentTransition){try{currentTransition.skipTransition();}catch{}currentTransition=null;}
    photoId=null;document.querySelectorAll('.shared-photo').forEach(x=>x.classList.remove('shared-photo'));
  }
  function switchView(next,{fromHistory=false,animate=true}={}){
    const epoch=++navigationEpoch;
    // A normal browser back/forward or fast second click can cancel the
    // compositor animation. The content update remains authoritative.
    clearTransition();
    if(next===view)return;
    scrollPositions.set(view,window.scrollY);
    const previous=view;const prevId=previous.startsWith('recipe/')?previous.slice(7):null;
    const destId=next.startsWith('recipe/')?next.slice(7):null;
    const match=destId||prevId;
    const oldPhoto=match?Array.from(document.querySelectorAll('[data-photo-id]')).find(x=>x.dataset.photoId===match):null;
    const canTransition=animate&&oldPhoto&&typeof document.startViewTransition==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    let changed=false;
    function change(){
      if(epoch!==navigationEpoch||changed)return;
      changed=true;pendingCustomRecipeCombo=null;view=next;
      if(!fromHistory)history.pushState(null,'','#'+next);
      render();window.scrollTo(0,scrollPositions.get(next)||0);main.focus({preventScroll:true});
    }
    if(canTransition){
      photoId=match;oldPhoto.classList.add('shared-photo');
      try{
        const tr=document.startViewTransition(change);
        currentTransition=tr;
        // ready rejects when the browser skips/cancels the transition. This
        // is an animation outcome, not a failed navigation.
        tr.ready.catch(()=>{});
        tr.updateCallbackDone.catch(error=>{
          if(epoch===navigationEpoch){
            if(!changed) change();
            else setTimeout(()=>{throw error;},0);
          }
        });
        const cleanup=()=>{
          if(currentTransition!==tr)return;
          currentTransition=null;photoId=null;
          document.querySelectorAll('.shared-photo').forEach(x=>x.classList.remove('shared-photo'));
        };
        tr.finished.then(cleanup,cleanup);
      }catch{photoId=null;change();}
    }else change();
  }
  const go=next=>switchView(next);
  function op(result,success){if(result===true||result?.ok){announce(success);refresh();return true;}announce(result?.reason||'That sample action could not be completed.');return false;}
  let shoppingBusy=false,shoppingLockedControls=null;
  const shoppingLockSelector='[data-act="missing-shop"]:not(:disabled),#reset-demo:not(:disabled),#shopping-add input:not(:disabled),#shopping-add select:not(:disabled),#shopping-add button:not(:disabled),#shopping-custom-add input:not(:disabled),#shopping-custom-add select:not(:disabled),#shopping-custom-add button:not(:disabled),.shopping-list-panel input:not(:disabled),.shopping-list-panel select:not(:disabled),.shopping-list-panel button:not(:disabled)';
  function applyShoppingBusy(){
    if(!shoppingBusy||!shoppingLockedControls)return;
    if(view==='shopping')main.setAttribute('aria-busy','true');else main.removeAttribute('aria-busy');
    // A view can be replaced by navigation while a browser lock is queued.
    // Every newly-rendered shopping control inherits the same short lock.
    document.querySelectorAll(shoppingLockSelector).forEach(control=>{shoppingLockedControls.add(control);control.disabled=true;});
  }
  function withShoppingLock(operation){
    if(shoppingBusy){announce('A shopping update is already in progress.');return;}
    shoppingBusy=true;shoppingLockedControls=new Set();
    const controls=shoppingLockedControls,originalFocus=document.activeElement,originView=view,originEpoch=navigationEpoch;
    const focus={key:originalFocus?.getAttribute?.('data-key'),anchor:originalFocus?.getAttribute?.('href')};
    const previousStatus={code:storageEl.dataset.status,text:storageEl.textContent};
    storageEl.dataset.status='pending';storageEl.textContent='Updating shopping list…';
    applyShoppingBusy();
    let unlocked=false;
    function unlock(){
      if(unlocked)return;unlocked=true;
      controls.forEach(control=>{control.disabled=false;});
      main.removeAttribute('aria-busy');shoppingBusy=false;shoppingLockedControls=null;
      if(storageEl.dataset.status==='pending'){storageEl.dataset.status=previousStatus.code||'ready';storageEl.textContent=previousStatus.text;}
      if(navigationEpoch===originEpoch&&view===originView&&originalFocus?.isConnected&&document.activeElement===document.body)originalFocus.focus({preventScroll:true});
    }
    function run(){let finish;try{finish=operation({focus,originView,originEpoch});}finally{unlock();}finish?.();}
    if(navigator.locks?.request){
      navigator.locks.request(Offline.LOCK,run).catch(()=>{unlock();announce('Shopping action could not be completed. Please try again.');});
      return;
    }
    try{run();}catch{announce('Shopping action could not be completed. Please try again.');}
  }
  function shoppingOp(operation,success){
    withShoppingLock(({focus,originView,originEpoch})=>{
      const finished=message=>()=>{
        // Only Shopping displays shopping rows. Do not replace an unrelated
        // recipe draft if the user navigated while a write was waiting.
        if(view==='shopping')refresh(view===originView&&navigationEpoch===originEpoch?focus:null);
        announce(message);
      };
      const permit=shoppingStore.before();
      if(!permit.ok)return finished(permit.reason);
      const result=operation();
      if(result===true||result?.ok){
        const saved=shoppingStore.after(permit);
        return finished(success+(saved?'':' Not confirmed saved on this device.'));
      }
      return finished(result?.reason||'That shopping action could not be completed.');
    });
  }
  document.addEventListener('click',ev=>{
    const a=ev.target.closest('a[href^="#"]');if(a){
      const href=a.getAttribute('href').slice(1);if(href==='main-content'){ev.preventDefault();main.focus({preventScroll:true});main.scrollIntoView({block:'start'});return;}
      if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
      ev.preventDefault();if(a.dataset.pantryRecipe)pantryCompare=a.dataset.pantryRecipe;go(href);return;
    }
    const b=ev.target.closest('button[data-act]');if(!b||b.disabled)return;
    const {act,id}=b.dataset;const r=M.findRecipe(state,id);
    switch(act){
      case 'feed-mode':if(['latest','following','taste'].includes(id)){feedMode=id;refresh();}break;
      case 'like':op(M.toggleLike(state,id),state.likes.includes(id)?'Liked in this demo.':'Like removed.');break;
      case 'save':op(M.toggleSave(state,id),state.saves.includes(id)?'Saved in this tab.':'Removed from saved.');break;
      case 'follow':op(M.toggleFollow(state,id),state.follows.includes(id)?'Following fictional creator.':'Unfollowed.');break;
      case 'report':op(M.toggleReport(state,id),state.reports.includes(id)?'Sample review flag stored in this tab.':'Sample review flag removed.');break;
      case 'hide':if(confirm('Hide this fictional creator from your local demo feed?')){if(M.toggleHide(state,id)){go('home');announce('Fictional creator hidden. Manage it under Profile.');}}break;
      case 'unhide':op(M.toggleHide(state,id),'Fictional creator shown again.');break;
      case 'share':{const box=document.getElementById('sample-link-box'),input=document.getElementById('sample-link');if(box&&input&&r){box.hidden=false;const sampleUrl=new URL('#recipe/'+r.id,location.href);sampleUrl.search='';input.value=sampleUrl.href;input.focus();input.select();announce('Sample address shown. No link was sent.');}break;}
      case 'comment-remove':op(M.removeComment(state,b.dataset.recipe,id),'Local sample comment removed.');break;
      case 'serving-minus':case 'serving-plus':{const c=M.cooking(state,id);if(c)op(M.setServings(state,id,c.servings+(act==='serving-plus'?1:-1)),'Sample quantities updated.');break;}
      case 'clear-filters':filters={term:'',category:'',cuisine:'',limit:'',difficulty:'',taste:false};refresh();announce('Filters cleared.');break;
      case 'pantry-remove':op(M.removePantry(state,id),'Owned sample ingredient removed.');break;
      case 'missing-shop':shoppingOp(()=>M.addMissing(state,id),'List updated to cover known missing amounts; owned stock unchanged.');break;
      case 'rank-pantry':rankPantry=true;refresh();announce('Sample recipes compared to current owned quantities.');break;
      case 'shop-increase':case 'shop-decrease':{const metric=b.closest('form').elements.namedItem('metric').value;shoppingOp(()=>M.adjustShopQuantity(state,id,act==='shop-increase'?'increase':'decrease',metric),'Shopping quantity updated; owned stock unchanged.');}break;
      case 'shop-remove':shoppingOp(()=>M.removeShop(state,id),'Shopping entry removed.');break;
      case 'finish-cook':op(M.finishCook(state,id),'Demo cook finished. Pantry unchanged.');break;
      case 'timer-toggle':{const c=M.cooking(state,id);if(c){if(c.timer.deadline!==null)M.timerPause(c.timer);else M.timerStart(c.timer);refresh();}break;}
      case 'timer-reset':case 'timer-preset':{const c=M.cooking(state,id);if(c){M.timerReset(c.timer,act==='timer-preset'?Number(b.dataset.seconds):30);refresh();announce('Demo timer reset.');}break;}
      case 'remove-recipe':if(confirm('Remove this locally created fictional recipe?'))op(M.removeOwnRecipe(state,id),'Local recipe removed.');break;
      case 'taste-skip':feedMode='latest';go('home');announce('Skipped; sample choices unchanged.');break;
      case 'taste-clear':M.setTaste(state,{cuisines:[],styles:[],dishes:[]});refresh();announce('Example choices cleared.');break;
    }
  });
  document.addEventListener('change',ev=>{
    const el=ev.target;if(!(el instanceof HTMLInputElement||el instanceof HTMLSelectElement))return;
    if(el instanceof HTMLSelectElement&&el.dataset.measure){changeMeasure(el);return;}
    switch(el.dataset.change){
      case 'prep':M.togglePrep(state,el.dataset.recipe,el.dataset.id);refresh();break;
      case 'step':M.toggleStep(state,el.dataset.recipe,Number(el.dataset.id));refresh();break;
      case 'bought':{const id=el.dataset.id,checked=el.checked;shoppingOp(()=>M.setBought(state,id,checked),'Shopping check changed; pantry unchanged.');}break;
    }
    if(el.id==='create-image'){
      const im=M.images[el.value],target=document.getElementById('create-preview');if(im&&target){target.src=im.src;target.alt=im.alt;}
    }
    if(el.id==='insights-creator'&&M.creators[el.value]){profileCreator=el.value;refresh();document.getElementById('insights-creator')?.focus({preventScroll:true});}
  });
  document.addEventListener('submit',ev=>{
    const f=ev.target;if(!(f instanceof HTMLFormElement))return;ev.preventDefault();
    if(!validateCombos(f))return;
    const fd=new FormData(f);
    switch(f.id){
      case 'filter-form':filters={term:String(fd.get('term')||''),category:String(fd.get('category')||''),cuisine:String(fd.get('cuisine')||''),limit:String(fd.get('limit')||''),difficulty:String(fd.get('difficulty')||'')};refresh();announce('Filters applied.');return;
      case 'comment-form':if(M.addComment(state,f.dataset.recipe,fd.get('comment'))){refresh();announce('Local sample comment added.');}else announce('Use 1–240 fictional characters; up to ten local comments per recipe.');return;
      case 'pantry-custom-add':op(M.addCustomMeasured(state,fd.get('name'),fd.get('unit'),fd.get('amount'),'pantry'),'Owned ingredient added.');return;
      case 'pantry-add':op(M.adjustPantryMeasured(state,fd.get('ingredient'),fd.get('amount'),fd.get('metric'),'add'),'Owned amount added.');return;
      case 'shopping-custom-add':shoppingOp(()=>M.addCustomMeasured(state,fd.get('name'),fd.get('unit'),fd.get('amount'),'shopping'),'Shopping entry updated; pantry unchanged.');return;
      case 'create-ingredient':{const result=M.registerIngredient(state,fd.get('name'),fd.get('unit'));if(!result.ok){announce(result.reason);return;}const target=pendingCustomRecipeCombo&&Array.from(document.querySelectorAll('[data-ingredient-combo]')).find(c=>c.dataset.ingredientCombo===pendingCustomRecipeCombo);if(target)selectIngredient(target,result.id,{focus:false});pendingCustomRecipeCombo=null;f.reset();announce('Ingredient option added; pantry and shopping unchanged.');return;}
      case 'shopping-add':shoppingOp(()=>M.changeShopMeasured(state,fd.get('ingredient'),fd.get('amount'),fd.get('metric'),'add'),'Shopping entry updated; pantry unchanged.');return;
      case 'compare-form':if(M.findRecipe(state,fd.get('recipe'))&&!state.hiddenCreators.includes(M.findRecipe(state,fd.get('recipe')).creator)){pantryCompare=fd.get('recipe');refresh();announce('Original recipe quantities compared.');}return;
      case 'create-form':{
        const ingredients=[];for(let i=0;i<3;i++){const k=fd.get('item'+i);if(k)ingredients.push([k,fd.get('qty'+i)]);}
        const result=M.createRecipe(state,{title:fd.get('title'),steps:fd.get('steps'),image:fd.get('image'),category:fd.get('category'),cuisine:fd.get('cuisine'),minutes:fd.get('minutes'),servings:fd.get('servings'),ingredients});
        if(result.ok){go('recipe/'+result.id);announce('Fictional recipe created locally. Nothing published.');}else announce(result.reason);return;
      }
      case 'identity-form':op(M.setIdentity(state,{name:fd.get('name'),bio:fd.get('bio'),avatar:fd.get('avatar')}),'Sample profile changed locally.');return;
      case 'taste-form':if(M.setTaste(state,{cuisines:fd.getAll('cuisines'),styles:fd.getAll('styles'),dishes:fd.getAll('dishes')})){feedMode='taste';go('home');announce('Temporary taste preview applied. Nothing saved to a real account.');}else announce('Choose up to five sample dishes and valid tastes.');return;
    }
    if(f.dataset.stock){const direction=ev.submitter?.value||'add';op(M.adjustPantryMeasured(state,f.dataset.stock,fd.get('amount'),fd.get('metric'),direction),direction==='subtract'?'Owned amount reduced.':'Owned amount added.');}
    else if(f.dataset.shopping){shoppingOp(()=>M.changeShopMeasured(state,f.dataset.shopping,fd.get('amount'),fd.get('metric'),'set'),'Shopping quantity updated; owned stock unchanged.');}
  });
  document.getElementById('theme-toggle').addEventListener('click',()=>{state.theme=state.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=state.theme;const b=document.getElementById('theme-toggle');b.textContent=state.theme==='dark'?'☀':'☾';b.setAttribute('aria-label',state.theme==='dark'?'Switch to light theme':'Switch to dark theme');});
  document.getElementById('reset-demo').addEventListener('click',()=>{
    if(!confirm('Reset temporary demo changes and clear saved shopping data on this device?'))return;
    withShoppingLock(()=>{
      const cleared=shoppingStore.clear();
      state=M.initialState();window.YumBamPlaces.reset();filters={term:'',category:'',cuisine:'',limit:'',difficulty:'',taste:false};feedMode='latest';pantryCompare='flatbread';rankPantry=false;profileCreator='demo-cook';scrollPositions.clear();
      return ()=>{if(view==='home')refresh();else switchView('home',{animate:false});announce(cleared?'Sample demo reset and saved shopping data cleared. No account or cloud data affected.':'Sample demo reset in this tab. Saved shopping data could not be confirmed cleared.');};
    });
  });
  window.addEventListener('popstate',()=>switchView(route(),{fromHistory:true}));
  window.addEventListener('hashchange',()=>switchView(route(),{fromHistory:true}));
  setInterval(()=>{
    for(const [id,session] of Object.entries(state.cooks)){
      const finished=M.timerTick(session.timer);const el=document.getElementById('timer-display');
      if(el?.dataset.timer===id){el.textContent=formatTime(M.timerRemaining(session.timer));if(finished){refresh();announce('Demo timer finished.');}}
    }
  },200);
  view=route();render();
})();
