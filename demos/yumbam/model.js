/* Standalone fictional demo domain. No persistence, credentials, network or private source. */
(function (root) {
  'use strict';
  const MAX_Q = 1000000;
  const legacyItems = {
    rice: { name: 'Rice', unit: 'g' },
    beef: { name: 'Beef', unit: 'g' },
    tomato: { name: 'Tomato', unit: 'g' },
    onion: { name: 'Onion', unit: 'each' },
    flour: { name: 'Flour', unit: 'g' },
    chickpea: { name: 'Chickpeas', unit: 'g' },
    water: { name: 'Water', unit: 'ml' },
    oats: { name: 'Rolled oats', unit: 'g' },
    banana: { name: 'Banana', unit: 'each' },
    berries: { name: 'Blueberries', unit: 'g' },
    pepper: { name: 'Bell pepper', unit: 'each' },
    oil: { name: 'Cooking oil', unit: 'ml' },
    herbs: { name: 'Herbs', unit: 'g' },
  };
  const sourceCatalog = typeof module!=='undefined'&&module.exports ? require('./ingredient-catalog.js') : root.YumBamIngredientCatalog;
  if(!Array.isArray(sourceCatalog))throw new Error('Ingredient catalog is unavailable');
  const items=Object.fromEntries(sourceCatalog.map(({id,name,unit,group,aliases})=>[id,{name,unit,group,aliases}]));
  for(const [id,legacy] of Object.entries(legacyItems)){
    if(!items[id]||items[id].name!==legacy.name||items[id].unit!==legacy.unit)throw new Error('Legacy ingredient identity changed: '+id);
  }
  const images = {
    pilau: { src: 'assets/pilau.webp', alt: 'Reference photograph: Kenyan pilau rice topped with beef strips and garnish' },
    jollof: { src: 'assets/jollof.webp', alt: 'Reference photograph: cooked Nigerian jollof rice' },
    flatbread: { src: 'assets/flatbread.webp', alt: 'Reference photograph: pita flatbread with chickpea hummus, pickles and milk drink' },
    oats: { src: 'assets/oats.webp', alt: 'Reference photograph: banana and blueberry oatmeal with walnuts' },
  };
  const creators = {
    'chef-bam': { name: 'Chef Bam', handle: '@chef_bam_demo', initials: 'CB', bio: 'Fictional editorial cook exploring regional flavors.' },
    'kitchen-studio': { name: 'Kitchen Studio', handle: '@kitchen_studio_demo', initials: 'KS', bio: 'Fictional home-cooking studio with simple everyday ideas.' },
    'demo-cook': { name: 'Demo Cook', handle: '@demo_cook', initials: 'DC', bio: 'Your local, fictional cooking profile. Not a real account.' },
  };
  const categories = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert'];
  const cuisines = ['East African', 'West African', 'Mediterranean-inspired', 'Everyday'];
  const recipes = [
    { id:'pilau', title:'Spiced beef pilau', subtitle:'Warm rice, toasted spices and a bright tomato finish.', creator:'chef-bam', category:'Dinner', cuisine:'East African', origin:'Kenya-inspired', minutes:40, difficulty:'Medium', servings:4, image:'pilau', style:'Meat dishes',
      ingredients:[['rice',400],['beef',350],['onion',1],['tomato',150],['water',650],['oil',30]], steps:['Prepare the rice, onion and tomatoes.','Simulate browning the beef and cooking the onion with spices.','Add rice and measured water, then simulate a covered simmer.','Fluff the sample rice and finish with tomatoes.'], likedBy:['sample-a','sample-b','sample-c'], sampleComments:[{author:'Sample visitor',text:'I like the idea of serving this with a tomato salad.'}] },
    { id:'jollof', title:'Tomato jollof rice', subtitle:'A comforting pot of bright tomato rice and peppers.', creator:'chef-bam', category:'Lunch', cuisine:'West African', origin:'West Africa-inspired', minutes:35, difficulty:'Medium', servings:4, image:'jollof', style:'Plant-forward dishes',
      ingredients:[['rice',350],['tomato',260],['pepper',2],['onion',1],['water',500],['oil',25]], steps:['Prepare the vegetables and rinse the rice.','Simulate softening the vegetables and tomato base.','Add measured rice and water; simulate cooking until the liquid is absorbed.','Rest, fluff and serve in the sample bowl.'], likedBy:['sample-a','sample-d'], sampleComments:[{author:'Sample visitor',text:'The colors make this look wonderful.'}] },
    { id:'flatbread', title:'Herb chickpea flatbread', subtitle:'Golden wedges with a bright chickpea spread.', creator:'kitchen-studio', category:'Snack', cuisine:'Mediterranean-inspired', origin:'Mediterranean-inspired', minutes:25, difficulty:'Easy', servings:2, image:'flatbread', style:'Plant-forward dishes',
      ingredients:[['flour',600],['chickpea',200],['water',220],['oil',20],['herbs',10]], steps:['Measure the sample flour, water and herbs.','Simulate making a dough and dividing it into wedges.','Simulate cooking the flatbread until lightly toasted.','Serve with the sample chickpea spread.'], likedBy:['sample-b','sample-e'], sampleComments:[] },
    { id:'oats', title:'Banana & blueberry oats', subtitle:'Soft oats with fruit and a little morning comfort.', creator:'kitchen-studio', category:'Breakfast', cuisine:'Everyday', origin:'Everyday inspiration', minutes:15, difficulty:'Easy', servings:2, image:'oats', style:'Sweet treats',
      ingredients:[['oats',120],['banana',2],['berries',80],['water',300]], steps:['Measure the oats and water.','Simulate stirring the oats over a gentle heat.','Slice the sample fruit.','Finish the sample bowl with the fruit.'], likedBy:['sample-c'], sampleComments:[] },
  ];
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const has = (obj,k) => Object.prototype.hasOwnProperty.call(obj,k);
  function initialState() {
    return { recipes:clone(recipes), likes:[], saves:[], follows:[], comments:{},
      customItems:{}, nextIngredient:1, pantryDisplayUnits:{}, pantry:{flour:500,chickpea:200,rice:300,water:1000}, shopping:{tomato:{amount:200,checked:false},onion:{amount:2,checked:false}}, cooks:{}, taste:{cuisines:[],styles:[],dishes:[]}, nextRecipe:1, nextComment:1, theme:'dark', identity:{name:'Demo Cook',bio:'Local fictional cooking profile.',avatar:'none'}, hiddenCreators:[],reports:[] };
  }
  const itemCatalog=s=>({...items,...s?.customItems});
  const getItem=(s,id)=>has(items,id)?items[id]:s?.customItems&&has(s.customItems,id)?s.customItems[id]:null;
  const normalizedName=x=>x.normalize('NFKC').trim().replace(/\s+/gu,' ').toLowerCase();
  const searchKey=x=>String(x??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/gu,' ');
  const startsWords=(text,query)=>query.split(' ').every(term=>text.split(/[^\p{L}\p{N}]+/u).some(word=>word.startsWith(term)));
  const ingredientLimit=8;
  function searchIngredients(s,query){
    const q=searchKey(query).slice(0,60);
    const rows=Object.entries(itemCatalog(s)).map(([id,v])=>{
      const name=searchKey(v.name),aliases=(v.aliases||[]).map(searchKey),group=searchKey(v.group||'Custom');
      const score=!q?(has(legacyItems,id)?0:100):name===q?0:aliases.includes(q)?1:name.startsWith(q)?2:startsWords(name,q)?3:aliases.some(a=>a.startsWith(q)||startsWords(a,q))?4:name.includes(q)?5:aliases.some(a=>a.includes(q))?6:group.startsWith(q)||startsWords(group,q)?7:100;
      return {id,name:v.name,unit:v.unit,group:v.group||'Custom',score};
    }).filter(x=>x.score<100).sort((a,b)=>a.score-b.score||a.name.localeCompare(b.name,'en')||a.id.localeCompare(b.id,'en'));
    return {matches:rows.slice(0,ingredientLimit).map(({score,...item})=>item),total:rows.length};
  }
  const baseUnit=unit=>unit==='kg'?'g':unit==='l'?'ml':['g','ml','each'].includes(unit)?unit:null;
  const unitOptions=base=>base==='g'?['g','kg']:base==='ml'?['ml','l']:base==='each'?['each']:[];
  const validDisplayUnit=(base,unit)=>unitOptions(base).includes(unit);
  function parseMeasured(value,unit,base=baseUnit(unit)){
    if(!validDisplayUnit(base,unit))return null;
    if(unit!=='kg'&&unit!=='l')return intQty(value);
    if(typeof value!=='number'&&typeof value!=='string')return null;
    const match=String(value).trim().replace(/^\./,'0.').match(/^(\d{1,4})(?:\.(\d{1,3}))?$/);
    if(!match)return null;
    const canonical=Number(match[1])*1000+Number((match[2]||'').padEnd(3,'0'));
    return intQty(canonical);
  }
  function formatMeasured(amount,unit){
    if(unit!=='kg'&&unit!=='l')return String(amount);
    const fraction=String(amount%1000).padStart(3,'0').replace(/0+$/,'');
    return String(Math.floor(amount/1000))+(fraction?'.'+fraction:'');
  }
  function measurementLabel(unit,amount){
    return unit==='each'?(Number(amount)===1?'piece':'pieces'):unit==='l'?'L':unit;
  }
  const measureText=(amount,unit)=>formatMeasured(amount,unit)+' '+measurementLabel(unit,amount);
  function displayUnit(s,id,scope){
    const base=getItem(s,id)?.unit;
    const choice=scope==='shopping'?s.shopping[id]?.displayUnit:s.pantryDisplayUnits?.[id];
    return validDisplayUnit(base,choice)?choice:base;
  }
  function setPantryUnit(s,id,unit){
    if(!has(s.pantry,id)||!validDisplayUnit(getItem(s,id)?.unit,unit))return false;
    s.pantryDisplayUnits[id]=unit;return true;
  }
  function adjustPantryMeasured(s,id,value,unit,direction){
    const n=parseMeasured(value,unit,getItem(s,id)?.unit);
    if(n===null)return {ok:false,reason:'Enter a positive compatible amount: whole g/ml/pieces, or kg/L to 3 decimal places.'};
    const result=adjustPantry(s,id,n,direction);
    if(result.ok&&result.value>0)setPantryUnit(s,id,unit);
    return result;
  }
  function changeShopMeasured(s,id,value,unit,mode='set'){
    const n=parseMeasured(value,unit,getItem(s,id)?.unit);
    if(n===null)return {ok:false,reason:'Enter a positive compatible amount: whole g/ml/pieces, or kg/L to 3 decimal places.'};
    return changeShop(s,id,n,mode,unit);
  }
  function addCustomMeasured(s,name,unit,value,scope){
    const base=baseUnit(unit),amount=parseMeasured(value,unit,base);
    if(amount===null||!['pantry','shopping'].includes(scope))return {ok:false,reason:'Enter a positive compatible amount: kg/L may have 3 decimal places.'};
    const result=registerIngredient(s,name,base);
    if(!result.ok)return result;
    return scope==='shopping'?changeShop(s,result.id,amount,'add',unit):adjustPantryMeasured(s,result.id,value,unit,'add');
  }
  function registerIngredient(s,name,unit){
    if(typeof name!=='string'||name.length>120||!['g','ml','each'].includes(unit))return {ok:false,reason:'Enter a valid ingredient name and unit.'};
    const clean=name.normalize('NFKC').trim().replace(/\s+/gu,' ');
    if(!clean||clean.length>60||!/[\p{L}\p{N}]/u.test(clean)||/[^\p{L}\p{M}\p{N} '\u2019.\p{Pd}()&]/u.test(clean))return {ok:false,reason:'Use 1–60 letters, numbers, spaces or common name punctuation.'};
    const existing=Object.entries(itemCatalog(s)).find(([,v])=>normalizedName(v.name)===normalizedName(clean));
    if(existing){if(existing[1].unit!==unit)return {ok:false,reason:'This ingredient already uses '+measurementLabel(existing[1].unit,2)+'. Pieces, weight and volume cannot convert without a known measure. Use a distinct name, such as Tomato (pieces), for a separate item.'};return {ok:true,id:existing[0]};}
    if(Object.keys(s.customItems).length>=50)return {ok:false,reason:'This demo supports 50 custom ingredient names per session.'};
    const id='custom-'+s.nextIngredient++;s.customItems[id]={name:clean,unit};
    return {ok:true,id};
  }
  function addCustomPantry(s,name,unit,quantity){
    if(intQty(quantity)===null)return {ok:false,reason:'Use a positive whole quantity.'};
    const result=registerIngredient(s,name,unit);
    return result.ok?adjustPantry(s,result.id,quantity,'add'):result;
  }
  function addCustomShop(s,name,unit,quantity){
    if(intQty(quantity)===null)return {ok:false,reason:'Use a positive whole quantity.'};
    const result=registerIngredient(s,name,unit);
    return result.ok?changeShop(s,result.id,quantity,'add'):result;
  }
  function findRecipe(s,id) { return s.recipes.find(r=>r.id===id) || null; }
  function safeId(id) { return typeof id==='string' && /^[a-z0-9-]{1,60}$/.test(id); }
  function intQty(value) {
    if(typeof value!=='number' && (typeof value!=='string'||!/^\d{1,7}$/.test(value.trim()))) return null;
    const n=Number(value);
    return Number.isSafeInteger(n)&&n>0&&n<=MAX_Q?n:null;
  }
  function toggle(list,id,allowed) {
    if(!safeId(id)||!allowed(id))return false;
    const i=list.indexOf(id);if(i>=0)list.splice(i,1);else list.push(id);return true;
  }
  function toggleLike(s,id){return toggle(s.likes,id,v=>!!findRecipe(s,v));}
  function toggleSave(s,id){return toggle(s.saves,id,v=>!!findRecipe(s,v));}
  function toggleFollow(s,id){return toggle(s.follows,id,v=>has(creators,v)&&v!=='demo-cook'&&!s.hiddenCreators.includes(v));}
  function likeCount(s,r){return r.likedBy.length+(s.likes.includes(r.id)?1:0);}
  function addComment(s,id,text){
    const r=findRecipe(s,id); if(!r||typeof text!=='string')return false;
    const clean=text.trim(); if(!clean||clean.length>240)return false;
    const list=s.comments[id]||(s.comments[id]=[]);if(list.length>=10)return false;
    list.push({id:'comment-'+s.nextComment++,author:s.identity.name,text:clean});return true;
  }
  function removeComment(s,id,commentId){
    const list=s.comments[id];if(!list)return false;
    const i=list.findIndex(c=>c.id===commentId);if(i<0)return false;list.splice(i,1);return true;
  }
  function discovery(s,query={}){
    const term=String(query.term||'').trim().toLowerCase().slice(0,100);
    const list=s.recipes.filter(r=>
      !s.hiddenCreators.includes(r.creator)&&(!query.category||r.category===query.category)&&(!query.cuisine||r.cuisine===query.cuisine)&&
      (!query.limit||r.minutes<=Number(query.limit))&&(!query.difficulty||r.difficulty===query.difficulty)&&
      (!query.following||s.follows.includes(r.creator))&&(!query.saved||s.saves.includes(r.id))&&
      (!term||[r.title,r.subtitle,r.cuisine,r.origin,...r.ingredients.map(([k])=>getItem(s,k)?.name||'')].join(' ').toLowerCase().includes(term)));
    if(query.taste){
      return list.map((r,index)=>({r,index,score:Number(s.taste.dishes.includes(r.id))+Number(s.taste.cuisines.includes(r.cuisine))+Number(s.taste.styles.includes(r.style))}))
        .sort((a,b)=>b.score-a.score||a.index-b.index).map(x=>x.r);
    }
    return list;
  }
  function scaleIngredients(recipe,servings,s){
    const n=Number(servings);if(!Number.isInteger(n)||n<1||n>12)return [];
    return recipe.ingredients.map(([id,amount])=>({id,amount:amount*n/recipe.servings,unit:getItem(s,id)?.unit||'unknown',name:getItem(s,id)?.name||id}));
  }
  function formatAmount(n){return Number.isInteger(n)?String(n):String(Math.round(n*100)/100);}
  function adjustPantry(s,id,quantity,direction){
    const n=intQty(quantity);if(!getItem(s,id)||n===null||!['add','subtract','set'].includes(direction))return {ok:false,reason:'Use a listed ingredient and a positive whole quantity.'};
    const previous=s.pantry[id]||0;
    const value=direction==='add'?previous+n:direction==='subtract'?previous-n:n;
    if(!Number.isSafeInteger(value)||value<0||value>MAX_Q)return {ok:false,reason:value<0?'You cannot use more than you own.':'Demo quantity limit exceeded.'};
    if(value===0){delete s.pantry[id];delete s.pantryDisplayUnits[id];}else s.pantry[id]=value;
    return {ok:true,value};
  }
  function removePantry(s,id){if(!getItem(s,id)||!has(s.pantry,id))return false;delete s.pantry[id];delete s.pantryDisplayUnits[id];return true;}
  function matchRecipe(s,r){
    const lines=r.ingredients.map(([id,needed])=>{
      const item=getItem(s,id);const owned=has(s.pantry,id)?s.pantry[id]:0;
      if(!item||!Number.isFinite(needed)||needed<=0)return {id,name:item?.name||'Unknown ingredient',unit:item?.unit||'unknown',status:'unknown',needed,owned,missing:null};
      const missing=Math.max(0,needed-owned);const status=missing===0?'covered':owned>0?'partial':'missing';
      return {id,name:item.name,unit:item.unit,status,needed,owned,missing};
    });
    const counts={covered:0,partial:0,missing:0,unknown:0};lines.forEach(l=>counts[l.status]++);
    const score=lines.length?lines.reduce((a,l)=>a+(l.status==='unknown'?0:Math.min(1,l.owned/l.needed)),0)/lines.length:0;
    return {recipe:r,lines,counts,score};
  }
  function rankedMatches(s){
    return s.recipes.filter(r=>!s.hiddenCreators.includes(r.creator)).map(r=>matchRecipe(s,r)).filter(m=>m.lines.some(l=>l.status==='covered'||l.status==='partial'))
      .sort((a,b)=>b.score-a.score||b.counts.covered-a.counts.covered||a.recipe.title.localeCompare(b.recipe.title));
  }
  function changeShop(s,id,quantity,mode='set',preferredUnit){
    const n=intQty(quantity);if(!getItem(s,id)||n===null||!['set','add','ensure'].includes(mode))return {ok:false,reason:'Use a valid whole quantity.'};
    const base=getItem(s,id).unit;
    if(preferredUnit!==undefined&&!validDisplayUnit(base,preferredUnit))return {ok:false,reason:'Choose a compatible unit for this ingredient.'};
    const prev=s.shopping[id];const old=prev?.amount||0;
    const amount=mode==='add'?old+n:mode==='ensure'?Math.max(old,n):n;
    if(amount>MAX_Q)return {ok:false,reason:'Demo quantity limit exceeded.'};
    const choice=preferredUnit??prev?.displayUnit??base;
    s.shopping[id]={amount,checked:prev&&prev.amount===amount?prev.checked:false,...(choice!==base?{displayUnit:choice}:{})};return {ok:true,amount};
  }
  // The list uses whole grams/millilitres/counts, not unit conversions.
  function shoppingStep(s,id){
    const item=getItem(s,id);
    return item?(item.unit==='each'?1:50):null;
  }
  function adjustShopQuantity(s,id,direction,preferredUnit){
    const step=shoppingStep(s,id);
    if(step===null||!has(s.shopping,id)||!['increase','decrease'].includes(direction))return {ok:false,reason:'Select a shopping item and adjustment.'};
    const old=s.shopping[id].amount;
    if(!Number.isInteger(old)||old<1||old>MAX_Q)return {ok:false,reason:'Enter a valid whole quantity.'};
    const amount=direction==='increase'?Math.min(MAX_Q,old+step):Math.max(1,old-step);
    return changeShop(s,id,amount,'set',preferredUnit);
  }
  function addMissing(s,id){
    const recipe=findRecipe(s,id); if(!recipe||s.hiddenCreators.includes(recipe.creator))return false;
    for(const l of matchRecipe(s,recipe).lines){
      if(l.missing>0&&l.status!=='unknown')changeShop(s,l.id,Math.ceil(l.missing),'ensure');
    }
    return true;
  }
  function setBought(s,id,checked){if(!has(s.shopping,id)||typeof checked!=='boolean')return false;s.shopping[id].checked=checked;return true;}
  function toggleBought(s,id){if(!has(s.shopping,id))return false;return setBought(s,id,!s.shopping[id].checked);}
  function removeShop(s,id){if(!has(s.shopping,id))return false;delete s.shopping[id];return true;}
  function cooking(s,id){
    const r=findRecipe(s,id);if(!r)return null;
    if(!s.cooks[id])s.cooks[id]={servings:r.servings,checked:[],steps:[],finished:false,timer:{remaining:30000,deadline:null}};
    return s.cooks[id];
  }
  function setServings(s,id,n){
    const cook=cooking(s,id);if(!cook||!Number.isInteger(n)||n<1||n>12)return false;
    if(cook.servings!==n){cook.servings=n;cook.finished=false;}return true;
  }
  function togglePrep(s,id,key){
    const cook=cooking(s,id),r=findRecipe(s,id);if(!cook||!r||!r.ingredients.some(([k])=>k===key))return false;
    return toggle(cook.checked,key,k=>r.ingredients.some(([v])=>v===k));
  }
  function toggleStep(s,id,index){
    const cook=cooking(s,id),r=findRecipe(s,id);if(!cook||!r||!Number.isInteger(index)||index<0||index>=r.steps.length)return false;
    const i=cook.steps.indexOf(index);if(i>=0){cook.steps.splice(i,1);cook.finished=false;}else cook.steps.push(index);return true;
  }
  function timerRemaining(t,now=Date.now()){return t.deadline===null?t.remaining:Math.max(0,t.deadline-now);}
  function timerStart(t,now=Date.now()){if(t.deadline!==null&&timerRemaining(t,now)>0)return false;if(t.remaining<=0)t.remaining=30000;t.deadline=now+t.remaining;return true;}
  function timerPause(t,now=Date.now()){if(t.deadline===null)return false;t.remaining=timerRemaining(t,now);t.deadline=null;return true;}
  function timerReset(t,seconds=30){if(!Number.isInteger(seconds)||seconds<10||seconds>600)return false;t.remaining=seconds*1000;t.deadline=null;return true;}
  function timerTick(t,now=Date.now()){if(t.deadline!==null&&timerRemaining(t,now)===0){t.remaining=0;t.deadline=null;return true;}return false;}
  function finishCook(s,id){
    const c=cooking(s,id),r=findRecipe(s,id);if(!c||!r||c.steps.length!==r.steps.length)return false;c.finished=true;timerPause(c.timer);return true;
  }
  function createRecipe(s,input){
    if(!input||typeof input.title!=='string'||typeof input.steps!=='string')return {ok:false,reason:'Enter a sample title and step.'};
    const title=input.title.trim(),step=input.steps.trim();if(!title||title.length>60||!step||step.length>300)return {ok:false,reason:'Use a title of 1–60 and a step of 1–300 characters.'};
    if(!has(images,input.image)||!categories.includes(input.category)||!cuisines.includes(input.cuisine))return {ok:false,reason:'Select a sample image, category and cuisine.'};
    const minutes=intQty(input.minutes),servings=intQty(input.servings);
    if(minutes===null||minutes>180||servings===null||servings>12)return {ok:false,reason:'Use 1–180 minutes and 1–12 servings.'};
    if(!Array.isArray(input.ingredients)||input.ingredients.length<1||input.ingredients.length>3)return {ok:false,reason:'Choose 1–3 ingredient rows.'};
    const seen=new Set(),ingredients=[];
    for(const [id,qty] of input.ingredients){const amount=intQty(qty);if(!getItem(s,id)||amount===null||seen.has(id))return {ok:false,reason:'Use distinct ingredients and positive whole amounts.'};seen.add(id);ingredients.push([id,amount]);}
    if(s.recipes.length>=12)return {ok:false,reason:'This session supports up to eight sample recipes.'};
    const id='created-'+s.nextRecipe++;
    s.recipes.push({id,title,subtitle:'Created locally in this fictional sandbox.',creator:'demo-cook',category:input.category,cuisine:input.cuisine,origin:'Demo recipe',minutes,difficulty:'Easy',servings,image:input.image,style:'',ingredients,steps:[step],likedBy:[],sampleComments:[]});
    return {ok:true,id};
  }
  function removeOwnRecipe(s,id){
    const r=findRecipe(s,id);if(!r||r.creator!=='demo-cook')return false;
    s.recipes=s.recipes.filter(x=>x.id!==id);s.likes=s.likes.filter(x=>x!==id);s.saves=s.saves.filter(x=>x!==id);s.reports=s.reports.filter(x=>x!==id);s.taste.dishes=s.taste.dishes.filter(x=>x!==id);delete s.comments[id];delete s.cooks[id];return true;
  }
  function setTaste(s,selection){
    const styles=['Plant-forward dishes','Meat dishes','Sweet treats','Comfort food'];
    if(!selection||!Array.isArray(selection.cuisines)||!Array.isArray(selection.styles)||!Array.isArray(selection.dishes))return false;
    if(selection.cuisines.length>4||selection.styles.length>4||selection.dishes.length>5||
       new Set(selection.cuisines).size!==selection.cuisines.length||new Set(selection.styles).size!==selection.styles.length||new Set(selection.dishes).size!==selection.dishes.length||
       !selection.cuisines.every(x=>cuisines.includes(x))||!selection.styles.every(x=>styles.includes(x))||!selection.dishes.every(id=>!!findRecipe(s,id)))return false;
    s.taste=clone(selection);return true;
  }
  function insights(s,creator){
    const list=s.recipes.filter(r=>r.creator===creator);
    const rows=list.map(r=>({recipe:r,likes:likeCount(s,r)})).sort((a,b)=>b.likes-a.likes||a.recipe.title.localeCompare(b.recipe.title));
    const byCuisine={};for(const row of rows)byCuisine[row.recipe.cuisine]=(byCuisine[row.recipe.cuisine]||0)+row.likes;
    return {totalLikes:rows.reduce((a,r)=>a+r.likes,0),recipes:list.length,likedRecipes:rows.filter(r=>r.likes>0).length,rows,byCuisine,followers:s.follows.includes(creator)?1:0};
  }
  function setIdentity(s,input){
    const names=['Demo Cook','Demo Kitchen','Sample Chef'],bios=['Local fictional cooking profile.','Exploring sample comfort foods.','Discovering fictional dishes.'],avatars=['none','sun','leaf','bowl'];
    if(!input||!names.includes(input.name)||!bios.includes(input.bio)||!avatars.includes(input.avatar))return false;
    s.identity={name:input.name,bio:input.bio,avatar:input.avatar};return true;
  }
  function toggleHide(s,id){
    if(!has(creators,id)||id==='demo-cook')return false;
    const old=s.hiddenCreators.includes(id);toggle(s.hiddenCreators,id,k=>has(creators,k)&&k!=='demo-cook');
    if(!old)s.follows=s.follows.filter(v=>v!==id);return true;
  }
  function toggleReport(s,id){
    if(!findRecipe(s,id))return false;return toggle(s.reports,id,k=>!!findRecipe(s,k));
  }
  const api={items,itemCatalog,getItem,searchIngredients,baseUnit,unitOptions,validDisplayUnit,parseMeasured,formatMeasured,measurementLabel,measureText,displayUnit,setPantryUnit,adjustPantryMeasured,changeShopMeasured,addCustomMeasured,registerIngredient,addCustomPantry,addCustomShop,images,creators,categories,cuisines,initialState,findRecipe,intQty,toggleLike,toggleSave,toggleFollow,likeCount,addComment,removeComment,discovery,scaleIngredients,formatAmount,adjustPantry,removePantry,matchRecipe,rankedMatches,changeShop,shoppingStep,adjustShopQuantity,addMissing,setBought,toggleBought,removeShop,cooking,setServings,togglePrep,toggleStep,timerRemaining,timerStart,timerPause,timerReset,timerTick,finishCook,createRecipe,removeOwnRecipe,setTaste,insights,setIdentity,toggleHide,toggleReport};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.YumBamDemoModel=api;
})(typeof window!=='undefined'?window:globalThis);
