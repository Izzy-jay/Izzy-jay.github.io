(function(root){
"use strict";
const statusSet=new Set(["draft","published","archived"]);
const text=(x,n=80)=>typeof x==="string"?x.trim().slice(0,n):"";
const integer=(x,min,max)=>(typeof x==="number"||typeof x==="string"&&/^\d+$/.test(x.trim()))&&Number.isSafeInteger(Number(x))&&Number(x)>=min&&Number(x)<=max?Number(x):null;
const fail=m=>{throw new Error(m)};
const get=(s,id)=>s.products.find(p=>p.id===id);
const clone=x=>JSON.parse(JSON.stringify(x));
const colourEq=(a,b)=>String(a).toLowerCase()===String(b).toLowerCase();
const photo=(photos,id)=>photos.find(r=>r.id===id);
const sku=(p,v)=>p.id+" / "+v.color+" / EU "+v.size;
const stamp=()=>new Date().toISOString().slice(0,19).replace("T"," ");
function log(s,msg){s.history.unshift({at:stamp(),message:msg});s.history=s.history.slice(0,120)}
function uniqueId(s,prefix){return prefix+String(++s.serial)}
function seeded(photos){
 const s={version:1,serial:100,products:[],bag:[],orders:[],history:[]};
 const refs=["adidas-nmd-r1","diadora-camaro-dutch-blue","nike-air-force-1","penny-loafer","plain-black-derby","nike-gray-running","photo-alohas-black-heeled-mules","photo-vivobarefoot-kids-cream-navy-lime","steel-toe-style-boots"];
 refs.forEach((id,i)=>{
  const r=photo(photos,id),p={id:"P"+(i+1),ref:id,imageRef:id,name:r.name,brand:r.brand,category:r.category,audience:r.audience,description:"Sample product created for this interactive demo. The real photograph is a reference, not the owner's inventory.",price:[5500,6200,4800,3900,4600,5100,3700,2800,6500][i],sale:i===3?3200:null,status:"published",created:i+1,variants:[]};
  const sizes=r.audience==="Kids"?["29","30","31","32"]:r.audience==="Women"?["36","37","38","39"]:["39","40","41","42","43"];
  sizes.forEach((size,j)=>p.variants.push({id:"V"+(i+1)+"-"+j,color:r.color,size,qty:i===8?0:(i+j)%4===0?0:2+(i+j)%4,alert:2}));
  if(id==="plain-black-derby")["40","42"].forEach((size,j)=>p.variants.push({id:"V5-X"+j,color:"Brown (demo)",size,qty:j===0?3:0,alert:2}));
  s.products.push(p);
 });log(s,"Created fictional sample catalogue. No real inventory.");return s;
}
function matches(p,f){
 if(p.status!=="published")return false;
 const q=text(f.q,80).toLowerCase(); if(q&&![p.name,p.brand,p.category,p.audience,...p.variants.map(v=>v.color)].join(" ").toLowerCase().includes(q))return false;
 if(f.brand&&p.brand!==f.brand||f.category&&p.category!==f.category||f.audience&&p.audience!==f.audience)return false;
 if(f.mode==="sale"&&!p.sale||f.mode==="new"&&p.created<6)return false;
 const relevant=p.variants.filter(v=>(!f.color||colourEq(v.color,f.color))&&(!f.size||v.size===f.size));
 if(!relevant.length)return false;
 const mode=f.availability||((f.size||f.color)?"in":"any");
 return mode==="any"||mode==="in"&&relevant.some(v=>v.qty>0)||mode==="out"&&relevant.every(v=>v.qty===0);
}
const price=p=>p.sale||p.price;
function list(s,f={}){
 const r=s.products.filter(p=>matches(p,f));return r.sort((a,b)=>f.sort==="low"?price(a)-price(b)||b.created-a.created:f.sort==="high"?price(b)-price(a)||b.created-a.created:b.created-a.created);
}
function variant(s,pid,vid){const p=get(s,pid),v=p?.variants.find(v=>v.id===vid);if(!p||!v)fail("Product or size/colour not found.");return {p,v}}
function add(s,pid,vid,qty=1){
 const {p,v}=variant(s,pid,vid),n=integer(qty,1,4);if(!n||p.status!=="published")fail("This size/colour is unavailable.");
 const row=s.bag.find(x=>x.vid===vid); if((row?.qty||0)+n>Math.min(v.qty,4)||s.bag.reduce((a,x)=>a+x.qty,0)+n>8)fail("Not enough demo stock. Maximum four pairs per size/colour, eight per bag.");
 if(row&&row.price!==price(p))fail("Review the changed price in the bag first.");
 if(row)row.qty+=n;else s.bag.push({pid,vid,qty:n,price:price(p)});
}
function bag(s){return s.bag.map(x=>{const p=get(s,x.pid),v=p?.variants.find(v=>v.id===x.vid);return {...x,p,v,available:!!p&&p.status==="published"&&!!v&&v.qty>=x.qty,priceChanged:!!p&&price(p)!==x.price,currentPrice:p?price(p):null}})}
function changeBag(s,vid,delta){const r=s.bag.find(x=>x.vid===vid);if(!r)fail("Bag row not found.");if(delta===-1&&r.qty===1){s.bag=s.bag.filter(x=>x.vid!==vid);return}if(delta===1)add(s,r.pid,vid,1);else if(delta===-1)r.qty--;else fail("Invalid quantity change.");}
function removeBag(s,vid){s.bag=s.bag.filter(x=>x.vid!==vid)}
function acceptPrice(s,vid){const r=bag(s).find(x=>x.vid===vid);if(!r?.available)fail("Item unavailable.");s.bag.find(x=>x.vid===vid).price=r.currentPrice;}
function checkout(s){
 if(s.orders.length>=200)fail("Demo order limit reached. Reset the demo.");
 const rows=bag(s);if(!rows.length||rows.some(r=>!r.available||r.priceChanged))fail("Review stock and changed prices before creating a demo order.");
 if(rows.reduce((a,x)=>a+x.qty,0)>8)fail("Demo bag limit exceeded.");
 const o={id:uniqueId(s,"DEMO-"),at:stamp(),status:"Pending",items:rows.map(x=>({pid:x.pid,vid:x.vid,name:x.p.name,color:x.v.color,size:x.v.size,qty:x.qty,price:x.price})),total:rows.reduce((a,x)=>a+x.qty*x.price,0)};
 for(const r of rows)r.v.qty-=r.qty;
 s.orders.unshift(o);s.bag=[];log(s,o.id+" reserved synthetic stock; no payment initiated.");return o;
}
function orderAction(s,id,action){
 const o=s.orders.find(x=>x.id===id);if(!o)fail("Demo order not found.");
 const allowed={Pending:["paid","review","cancel"],Review:["paid","cancel"],Paid:["fulfil"],Cancelled:[],Fulfilled:[]};
 if(!allowed[o.status].includes(action))fail("This simulated transition is not allowed.");
 if(action==="cancel"){
  for(const i of o.items){const {v}=variant(s,i.pid,i.vid);v.qty+=i.qty;}
  o.status="Cancelled";
 }else o.status={paid:"Paid",review:"Review",fulfil:"Fulfilled"}[action];
 log(s,o.id+" → "+o.status+" (simulation).");return o;
}
function prepare(s,photos,ref){
 const r=photo(photos,ref);if(!r)fail("Reference photo not found.");
 const existing=s.products.find(p=>p.ref===ref&&p.status!=="archived");if(existing)return existing;
 if(s.products.length>=200)fail("Demo product limit reached. Reset the demo.");
 const p={id:uniqueId(s,"P"),ref:r.id,imageRef:r.id,name:r.name,brand:r.brand,category:r.category,audience:r.audience,description:"Reference image; exact match and stock are not independently verified in this employer sandbox.",price:null,sale:null,status:"draft",created:s.serial,variants:[]};s.products.push(p);log(s,"Prepared private demo draft "+p.name);return p;
}
function create(s){if(s.products.length>=200)fail("Demo product limit reached. Reset the demo.");const p={id:uniqueId(s,"P"),ref:null,imageRef:null,name:"New demo shoe",brand:"Unbranded style",category:"Sneakers",audience:"Unisex",description:"",price:null,sale:null,status:"draft",created:s.serial,variants:[]};s.products.push(p);log(s,"Created blank demo draft.");return p}
function saveProduct(s,id,patch){
 const p=get(s,id);if(!p)fail("Product not found.");
 const n=integer(patch.price,1,1000000),sale=patch.sale===""||patch.sale===null?null:integer(patch.sale,1,1000000);
 const name=text(patch.name,90),brand=text(patch.brand,60),category=text(patch.category,45),audience=text(patch.audience,25);
 if(!name||!brand||!category||!audience||!n||(patch.sale!==""&&patch.sale!==null&&!sale)||sale!==null&&sale>=n)fail("Enter a name, category and whole KES price; sale price must be lower.");
 if(p.ref&&(name!==p.name||brand!==p.brand))fail("Photo reference identity is fixed. Create a blank draft for another shoe.");
 if(s.orders.some(o=>o.items.some(i=>i.pid===p.id))&&(name!==p.name||brand!==p.brand||category!==p.category))fail("Identity cannot change after a demo order. Use a new product.");
 Object.assign(p,{name,brand,category,audience,description:text(patch.description,400),price:n,sale,imageRef:patch.showPhoto&&p.ref?p.ref:null});log(s,"Saved synthetic product details and price for "+p.name);
}
function addVariant(s,id,{color,size,qty,alert}){
 const p=get(s,id);if(!p)fail("Product not found.");color=text(color,55);size=String(size).trim();const n=integer(qty,0,999),a=integer(alert,0,999);
 if(!color||!/^\d{1,2}(?:\.5)?$/.test(size)||Number(size)<15||Number(size)>52||n===null||a===null)fail("Enter valid colour, EU size 15–52 and nonnegative whole quantities.");
 if(p.variants.length>=60||p.variants.some(v=>colourEq(v.color,color)&&v.size===size))fail("That size/colour already exists, or variant limit reached.");
 const v={id:uniqueId(s,"V"),color,size,qty:n,alert:a};p.variants.push(v);log(s,"Added "+sku(p,v)+" ("+n+" pairs).");return v;
}
function stock(s,id,vid,qty,alert){
 const {p,v}=variant(s,id,vid),n=integer(qty,0,999),a=integer(alert,0,999);if(n===null||a===null)fail("Enter nonnegative whole stock and threshold.");
 const held=s.orders.filter(o=>["Pending","Review"].includes(o.status)).flatMap(o=>o.items).filter(i=>i.vid===vid).reduce((total,i)=>total+i.qty,0);if(n+held>999)fail("Available plus held demo pairs cannot exceed 999.");
 v.qty=n;v.alert=a;log(s,"Set "+sku(p,v)+" to "+n+" available pairs.");
}
function zero(s,id){const p=get(s,id);if(!p)fail("Product not found.");p.variants.forEach(v=>v.qty=0);log(s,"Marked "+p.name+" sold out")}
function publication(s,id,status){
 const p=get(s,id);if(!p||!statusSet.has(status))fail("Invalid publication status.");
 if(status==="published"&&(!integer(p.price,1,1000000)||!p.variants.length||!p.name||!p.brand||!p.category))fail("Save a valid synthetic price and at least one size/colour first.");
 if(p.status==="archived"&&status==="published")fail("Restore as draft before publishing.");
 p.status=status;log(s,p.name+" → "+status);
}
function stats(s){
 const published=s.products.filter(p=>p.status==="published");
 return {products:published.length,stock:published.reduce((n,p)=>n+p.variants.reduce((a,v)=>a+v.qty,0),0),soldOut:published.filter(p=>p.variants.every(v=>v.qty===0)).length,low:published.reduce((n,p)=>n+p.variants.filter(v=>v.qty<=v.alert).length,0),orders:s.orders.length,sales:s.orders.filter(o=>["Paid","Fulfilled"].includes(o.status)).reduce((n,o)=>n+o.total,0)};
}
function valid(s){
 const str=(x,n=400)=>typeof x==="string"&&x.length<=n, num=(x,min=0,max=1000000)=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=min&&x<=max;
 if(!s||s.version!==1||!num(s.serial,100)||!Array.isArray(s.products)||s.products.length>200||!Array.isArray(s.bag)||s.bag.length>8||!Array.isArray(s.orders)||s.orders.length>200||!Array.isArray(s.history)||s.history.length>120)return false;
 return s.products.every(p=>p&&str(p.id,50)&&str(p.name,90)&&str(p.brand,60)&&str(p.category,45)&&str(p.audience,25)&&str(p.description)&&statusSet.has(p.status)&&num(p.created)&&[null,"string"].includes(p.ref===null?null:typeof p.ref)&&[null,"string"].includes(p.imageRef===null?null:typeof p.imageRef)&&(p.price===null||num(p.price,1))&&(p.sale===null||num(p.sale,1))&&Array.isArray(p.variants)&&p.variants.length<=60&&p.variants.every(v=>v&&str(v.id,50)&&str(v.color,55)&&str(v.size,4)&&num(v.qty,0,1007)&&num(v.alert,0,999)))&&s.bag.every(r=>r&&str(r.pid,50)&&str(r.vid,50)&&num(r.qty,1,4)&&num(r.price,1))&&s.orders.every(o=>o&&str(o.id,50)&&str(o.at,30)&&["Pending","Review","Paid","Cancelled","Fulfilled"].includes(o.status)&&num(o.total,0,8000000)&&Array.isArray(o.items)&&o.items.length<=8&&o.items.every(i=>i&&str(i.pid,50)&&str(i.vid,50)&&str(i.name,90)&&str(i.color,55)&&str(i.size,4)&&num(i.qty,1,4)&&num(i.price,1)))&&s.history.every(h=>h&&str(h.at,30)&&str(h.message,400));
}
function run(s,fn){const draft=clone(s),result=fn(draft);return {state:draft,result}}
root.SonnDemo={seeded,price,list,bag,add,changeBag,removeBag,acceptPrice,checkout,orderAction,prepare,create,saveProduct,addVariant,stock,zero,publication,stats,valid,run,get,colourEq,photo};
})(globalThis);
