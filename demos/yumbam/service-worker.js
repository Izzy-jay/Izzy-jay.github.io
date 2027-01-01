'use strict';
// Only the exact standalone public YumBam demo shell. Never intercept the
// portfolio, Sonn, account/API data, requests with queries or other origins.
const SCOPE='/demos/yumbam/';
const CACHE_PREFIX='izzy-jay:yumbam-demo:static:';
// BEGIN GENERATED STATIC MANIFEST
const CACHE=CACHE_PREFIX+"v11.2-4ce8a369ab8379d7ef39d4d6";
const STATIC_ASSET_HASHES={
  "ASSET-CREDITS.txt": "bd7830815ffa893ff4c416932e5b2d8c8c0ad570dd19d5a9ca2e752feaace7f2",
  "README.txt": "f5df96c1e006a886de7f0d88488cf6ddee219e609e078a49909d389d64223cbe",
  "app.js": "7e13dfbbf31bf3cf240ddd02331604994323a6cfc67fefe863f0cbb43ae12a59",
  "assets/flatbread.webp": "bf43f6957aef344e94abeba043fdd75dd5fa3cfe7e0243b88d928e51bd5de24a",
  "assets/jollof.webp": "1d200bf3f87c1e7a32f73bddaf790efa2fe821b476a1fef66d649d89018dbfe2",
  "assets/oats.webp": "639d887211d68b2655bd1a0741b62567cdcb0e7d19a49d0abd3fff3eb083930a",
  "assets/pilau.webp": "243007eae1c740b80d8bb619746311519e275497114518b78580d2999cfca0aa",
  "assets/yumbam-icon.png": "74768b9873437e911a52f7d555e3ecac000fa1a098608b4cd0b303f8a7fcbdb8",
  "index.html": "4cb3abff25b8b457b8e6ab9e0ee91c3c0cbaa12d0b2710d0e3c59883bb8af1b5",
  "ingredient-catalog.js": "788b3435858f179637e38757aac585815590af73b35e80baef98013361692ebe",
  "model.js": "08f3134fef04223824aec847fd8eed34fbd167e46f9987d765139e0a61a4272d",
  "offline.js": "38cf05b19adaaf61c52dc955c18e6d60394b49b5efd88f1b1ec04c2e86c0cf84",
  "places-data.js": "be3e1b5f14190043a1c5e6a261c6af3eb48a6f199a938fdc3cd00ad63ef97d9d",
  "places-model.js": "c5f349a7d68a6300787b9ca69b412c9b2765793a84bc6526b5d19062611fdf6c",
  "places-price-data.js": "d9ac6bbf195685f3d10e1d0a9645bf7824a9221685a40d17c909d238f610882e",
  "places.js": "4926dd3bf4520e3e63628e5ff52ca0c3b12236728cd7504ea7ba34ea17160d34",
  "styles.css": "3a4a3777cda359e52401523ea86100cccc20ddc0f0429d1f7053413be43c505b"
};
// END GENERATED STATIC MANIFEST
const FILES=Object.keys(STATIC_ASSET_HASHES);
const allowed=new Set(FILES.map(path=>SCOPE+path));
const validScope=()=>new URL(self.registration.scope).pathname===SCOPE;
const absolute=path=>new URL(path,self.location.origin).href;
let preparing=null;
async function prepare(){
  if(!validScope())throw new Error('Unexpected registration scope');
  if(preparing)return preparing;
  preparing=(async()=>{
    const cache=await caches.open(CACHE);
    const missing=[];
    for(const path of allowed)if(!await cache.match(absolute(path)))missing.push(path);
    // Fetch only the exact first-party assets. Reject redirects, non-200 and
    // error responses; never cache an error or partial shell as "ready".
    const downloaded=await Promise.all(missing.map(async path=>{
      const url=absolute(path);
      const response=await fetch(url,{cache:'reload',credentials:'omit',redirect:'error'});
      if(response.status!==200||response.url!==url||response.type!=='basic')throw new Error('Static asset unavailable');
      const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
      if(digest!==STATIC_ASSET_HASHES[path.slice(SCOPE.length)])throw new Error('Static asset version mismatch');
      return [url,response];
    }));
    for(const [url,response] of downloaded)await cache.put(url,response);
    return true;
  })().finally(()=>{preparing=null;});
  return preparing;
}
self.addEventListener('install',event=>{
  event.waitUntil(prepare().catch(async error=>{await caches.delete(CACHE);throw error;}));
  // Updates wait for prior tabs to close. Never activate a mixed-version shell.
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    if(!validScope())return;
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(!validScope()||event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin||url.search||!allowed.has(url.pathname)&&url.pathname!==SCOPE)return;
  const target=url.pathname===SCOPE?absolute(SCOPE+'index.html'):url.href;
  event.respondWith((async()=>{try{
    const cache=await caches.open(CACHE);
    const response=await cache.match(target);
    if(response)return response;
    await prepare();
    const repaired=await cache.match(target);
    if(repaired)return repaired;
  }catch{/* Cache denial, eviction or different deployment: do not mix versions. */}
    return Response.error();
  })());
});
self.addEventListener('message',event=>{
  if(!validScope()||event.data?.type!=='YUMBAM_DEMO_CHECK'||event.ports.length!==1||!event.source?.url)return;
  const sourceUrl=new URL(event.source.url);
  if(sourceUrl.origin!==self.location.origin||sourceUrl.search||![SCOPE,SCOPE+'index.html'].includes(sourceUrl.pathname))return;
  event.waitUntil((async()=>{
    let ready=false;
    try{await prepare();const cache=await caches.open(CACHE);ready=(await Promise.all([...allowed].map(path=>cache.match(absolute(path))))).every(Boolean);}catch{/* Honest unprepared state */}
    event.ports[0].postMessage({type:'YUMBAM_DEMO_READY',ready});
  })());
});
