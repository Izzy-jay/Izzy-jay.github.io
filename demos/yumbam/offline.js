/* Shopping-only local storage and offline shell status; no account/API/network data. */
(function(root){
  'use strict';
  const KEY='izzy-jay:yumbam-demo:shopping:v1',LOCK=KEY+':write',MAX_BYTES=160000,MAX_ROWS=870;
  const canonicalName=x=>x.normalize('NFKC').trim().replace(/\s+/gu,' ').toLowerCase();
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const isUnit=u=>['g','ml','each'].includes(u);
  const isName=n=>typeof n==='string'&&n.length<=60&&n===n.normalize('NFKC').trim().replace(/\s+/gu,' ')&&/[\p{L}\p{N}]/u.test(n)&&!/[^\p{L}\p{M}\p{N} '\u2019.\p{Pd}()&]/u.test(n);
  const exactKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join('|')===keys.sort().join('|');
  function serializeShopping(state,M,revision){
    const items=Object.entries(state.shopping).map(([id,row])=>{
      const item=M.getItem(state,id);
      if(!item)throw new Error('Unknown shopping item');
      const optionalDisplay=row.displayUnit===undefined?{}:{displayUnit:row.displayUnit};
      return own(M.items,id)?{kind:'catalog',id,amount:row.amount,checked:row.checked,...optionalDisplay}:{kind:'custom',name:item.name,unit:item.unit,amount:row.amount,checked:row.checked,...optionalDisplay};
    });
    const raw=JSON.stringify({version:1,revision,items});if(!parseShopping(raw,M))throw new Error('Invalid shopping data');return raw;
  }
  function parseShopping(raw,M){
    if(typeof raw!=='string'||raw.length>MAX_BYTES)return null;
    let v;try{v=JSON.parse(raw);}catch{return null;}
    if(!exactKeys(v,['version','revision','items'])||v.version!==1||!Number.isSafeInteger(v.revision)||v.revision<1||!Array.isArray(v.items)||v.items.length>MAX_ROWS)return null;
    const keys=new Set(),custom=new Set();
    for(const row of v.items){
      if(!row||typeof row!=='object'||!Number.isSafeInteger(row.amount)||row.amount<1||row.amount>1000000||typeof row.checked!=='boolean')return null;
      let key,base;const displayKeys=own(row,'displayUnit')?['displayUnit']:[];
      if(row.kind==='catalog'){
        if(!exactKeys(row,['kind','id','amount','checked',...displayKeys])||typeof row.id!=='string'||!own(M.items,row.id))return null;
        key='catalog:'+row.id;base=M.items[row.id].unit;
      }else if(row.kind==='custom'){
        if(!exactKeys(row,['kind','name','unit','amount','checked',...displayKeys])||!isName(row.name)||!isUnit(row.unit))return null;
        base=row.unit;key='custom:'+canonicalName(row.name);if(custom.has(key)||custom.size>=50)return null;custom.add(key);
      }else return null;
      if(displayKeys.length&&(!M.validDisplayUnit(base,row.displayUnit)||base===row.displayUnit))return null;
      if(keys.has(key))return null;keys.add(key);
    }
    return v;
  }
  function restoreShopping(state,M,record){
    // Work on a copy. Existing pantry/recipe custom references retain their IDs.
    const next={...state,customItems:{...state.customItems},shopping:{}};
    if(!record){state.shopping=M.initialState().shopping;return true;}
    for(const row of record.items){
      let id=row.id;
      if(row.kind==='custom'){
        const found=Object.entries(next.customItems).find(([,x])=>canonicalName(x.name)===canonicalName(row.name));
        if(found){if(found[1].unit!==row.unit)return false;id=found[0];}
        else{
          const result=M.registerIngredient(next,row.name,row.unit);
          // Never silently merge a formerly custom label into a canonical ID.
          if(!result.ok||own(M.items,result.id))return false;
          id=result.id;
        }
      }
      if(own(next.shopping,id))return false;
      next.shopping[id]={amount:row.amount,checked:row.checked,...(row.displayUnit!==undefined?{displayUnit:row.displayUnit}:{})};
    }
    state.customItems=next.customItems;state.nextIngredient=next.nextIngredient;state.shopping=next.shopping;return true;
  }
  function createShoppingStore({M,getState,getStorage,onStatus}){
    let snapshot=null,revision=0,usable=true,blocked=false,changed=false,saved=false;
    const status=(code,detail)=>onStatus({code,detail});
    const volatile=(message)=>{usable=false;saved=false;status('volatile',message);};
    function apply(raw){
      const record=raw===null?null:parseShopping(raw,M);
      if(raw!==null&&!record)return false;
      if(!restoreShopping(getState(),M,record))return false;
      snapshot=raw;revision=record?.revision||0;saved=raw!==null;changed=false;return true;
    }
    function init(){
      try{const raw=getStorage().getItem(KEY);if(!apply(raw)){blocked=true;status('blocked','Saved list could not be read safely. It remains untouched; reset to clear it. Changes are temporary.');return;}
        status(saved?'saved':'ready',saved?'Shopping list restored on this device.':'Shopping changes will be saved on this device when storage is available.');
      }catch{volatile('On-device storage is unavailable. Shopping changes last only in this tab.');}
    }
    function before(){
      if(!usable||blocked)return {ok:true,persist:false};
      try{
        const raw=getStorage().getItem(KEY);
        if(raw===snapshot&&!changed)return {ok:true,persist:true};
        if(raw===snapshot){changed=false;return {ok:true,persist:true};}
        if(!apply(raw)){blocked=true;status('blocked','A saved list from another tab could not be read safely. It was left untouched.');return {ok:false,reason:'Shopping list changed outside this tab. Review the list or reset it before retrying.'};}
        status('review','Shopping list changed in another tab. Review the current list, then retry.');
        return {ok:false,reason:'Shopping list changed in another tab. Review the current list, then retry.'};
      }catch{volatile('On-device storage is unavailable. Shopping changes last only in this tab.');return {ok:true,persist:false};}
    }
    function after(permit){
      if(!permit?.persist||!usable||blocked)return false;
      try{
        const storage=getStorage();
        if(storage.getItem(KEY)!==snapshot){changed=true;status('review','The saved list changed in another tab. This edit was not saved; review before editing again.');return false;}
        const raw=serializeShopping(getState(),M,revision+1);storage.setItem(KEY,raw);
        if(storage.getItem(KEY)!==raw){changed=true;status('review','The saved list changed in another tab. This edit was not confirmed saved.');return false;}
        snapshot=raw;revision++;saved=true;changed=false;status('saved','Shopping list saved on this device. No account sync.');return true;
      }catch{volatile('This shopping change could not be saved. It lasts only in this tab.');return false;}
    }
    function noticeExternal(){if(usable&&!blocked){changed=true;status('review','Shopping list changed in another tab. Your next edit will first check the saved list.');}}
    function clear(){
      try{
        const storage=getStorage();storage.removeItem(KEY);
        if(storage.getItem(KEY)!==null)throw new Error('Clear not confirmed');
        snapshot=null;revision=0;blocked=false;usable=true;changed=false;saved=false;status('ready','Saved shopping list cleared from this device.');return true;
      }catch{volatile('Could not clear previously saved shopping data. Browser storage may still retain it.');return false;}
    }
    return {init,before,after,noticeExternal,clear};
  }
  function browserOfflineStatus(){
    const el=document.getElementById('offline-shell-status');
    if(!el)return;
    const support='serviceWorker' in navigator&&window.isSecureContext&&location.pathname.startsWith('/demos/yumbam/');
    const say=text=>{el.textContent=text;};
    if(!support){say('Offline reopening is not available in this browser or preview. Shopping can still work in this open tab.');return;}
    let ready=false;
    const notice=document.getElementById('demo-update-notice'),dismiss=document.getElementById('dismiss-demo-update');
    let dismissed=null,registration=null;
    function checkWaiting(){
      if(!notice||!registration)return;
      const waiting=registration.waiting;
      notice.hidden=!(waiting&&waiting.state==='installed'&&navigator.serviceWorker.controller&&waiting!==dismissed);
    }
    dismiss?.addEventListener('click',()=>{dismissed=registration?.waiting||null;checkWaiting();});
    function observeInstall(worker){
      if(!worker)return;
      worker.addEventListener('statechange',()=>{
        if(worker.state==='redundant'&&!navigator.serviceWorker.controller)say('Offline preparation could not be completed. Keep connected and reload to try again.');
        checkWaiting();
      });
    }
    function render(){say(ready?'Offline access prepared. '+(navigator.onLine?'You can reopen this demo offline.':'Offline mode: using the saved demo shell.')+' Browser storage may be cleared by your device.':navigator.onLine?'Preparing offline access. Keep this first visit connected until ready.':'Offline access is not confirmed. Connect on the first visit to prepare it.');}
    function verify(){
      const control=navigator.serviceWorker.controller;
      if(!control||!control.scriptURL.endsWith('/demos/yumbam/service-worker.js')){ready=false;render();return;}
      const channel=new MessageChannel();let settled=false;
      const timer=setTimeout(()=>{if(!settled){settled=true;channel.port1.close();ready=false;render();}},4000);
      channel.port1.onmessage=e=>{if(settled)return;settled=true;clearTimeout(timer);channel.port1.close();ready=e.data?.type==='YUMBAM_DEMO_READY'&&e.data.ready===true;render();};
      control.postMessage({type:'YUMBAM_DEMO_CHECK'},[channel.port2]);
    }
    render();
    navigator.serviceWorker.addEventListener('controllerchange',()=>{verify();checkWaiting();});
    window.addEventListener('online',verify);window.addEventListener('offline',verify);
    window.addEventListener('pageshow',()=>{verify();checkWaiting();});
    navigator.serviceWorker.register('./service-worker.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
      registration=reg;
      reg.addEventListener('updatefound',()=>{observeInstall(reg.installing);checkWaiting();});
      observeInstall(reg.installing);
      checkWaiting();verify();
    }).catch(()=>{if(navigator.serviceWorker.controller)verify();else say('Offline preparation could not be completed. Keep the demo open or reconnect and reload.');});
    setTimeout(()=>{if(!ready)say('Offline access is not ready yet. Keep connected and reload before relying on it.');},12000);
    verify();
  }
  const api={KEY,LOCK,serializeShopping,parseShopping,restoreShopping,createShoppingStore,browserOfflineStatus};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.YumBamDemoOffline=api;
})(typeof window!=='undefined'?window:globalThis);
