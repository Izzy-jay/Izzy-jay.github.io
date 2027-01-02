'use strict';
// Only the exact standalone public YumBam demo shell. Never intercept the
// portfolio, Sonn, account/API data, requests with queries or other origins.
const SCOPE='/demos/yumbam/';
const CACHE_PREFIX='izzy-jay:yumbam-demo:static:';
// BEGIN GENERATED STATIC MANIFEST
const CACHE=CACHE_PREFIX+"v12-799d5a7816f62100641c1111";
const STATIC_ASSET_HASHES={
  "ASSET-CREDITS.txt": "bd7830815ffa893ff4c416932e5b2d8c8c0ad570dd19d5a9ca2e752feaace7f2",
  "README.txt": "0f293251013131149f7b69610dbd31cf85be4f0a28324bb3d0cd64da37123f2a",
  "app.js": "2f83f0f53fd0f992874bf1c6700465df7ed4b68830a9026acbf92d55774b3660",
  "assets/flatbread.webp": "bf43f6957aef344e94abeba043fdd75dd5fa3cfe7e0243b88d928e51bd5de24a",
  "assets/jollof.webp": "1d200bf3f87c1e7a32f73bddaf790efa2fe821b476a1fef66d649d89018dbfe2",
  "assets/oats.webp": "639d887211d68b2655bd1a0741b62567cdcb0e7d19a49d0abd3fff3eb083930a",
  "assets/pilau.webp": "243007eae1c740b80d8bb619746311519e275497114518b78580d2999cfca0aa",
  "assets/yumbam-icon.png": "74768b9873437e911a52f7d555e3ecac000fa1a098608b4cd0b303f8a7fcbdb8",
  "index.html": "7549c87597bc4814b674a78580f8507e32d60123117ef7d84a3acdbc4f97bd54",
  "ingredient-catalog.js": "788b3435858f179637e38757aac585815590af73b35e80baef98013361692ebe",
  "model.js": "08f3134fef04223824aec847fd8eed34fbd167e46f9987d765139e0a61a4272d",
  "offline.js": "4fa3124b8c8a3b07e34ce421fa4c83ab8970f8befb44feafa821b18a331d0552",
  "places-data.js": "be3e1b5f14190043a1c5e6a261c6af3eb48a6f199a938fdc3cd00ad63ef97d9d",
  "places-model.js": "c84a43ff3d4cb8ea7f177aea33861c1c295576ebec91c9a698b596c83bdfa8c3",
  "places-price-data.js": "d9ac6bbf195685f3d10e1d0a9645bf7824a9221685a40d17c909d238f610882e",
  "places.js": "c3a484f71b4ccc6e0bf00f287e0d1ca01fbe86e6231a40756efaf5c7e882aa8f",
  "styles.css": "5e6e0097c7885f71ee1de954dc86526a61a8c9fa62956ca09a0b15e25dc6f2cb"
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
