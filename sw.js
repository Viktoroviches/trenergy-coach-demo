const VERSION="5d21dca340e3868e", ASSETS=["player-169c8f348b0e6bc1.js","player-c759950332bdfe90.css","apple-touch-icon.png","icon-192.png","icon-512.png","icon-maskable.png","manifest.webmanifest","boot.js","THIRD-PARTY-NOTICES.txt","NOTICE-metal-fx.txt","Apache-2.0.txt","./"];
// The builder prefixes this worker with a content version and a list of
// static shell files. Neither photos nor any other client data are cached.
const base=self.registration.scope
const root=new URL(base).pathname
const cachePrefix='trenergy-shell:'+root
const name=cachePrefix+VERSION
const urls=ASSETS.map(file=>new URL(file,base).href)
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(name).then(cache=>cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))))
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const id of await caches.keys())if(id.startsWith(cachePrefix)&&id!==name)await caches.delete(id)
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET')return
  const url=new URL(req.url)
  if(url.origin!==self.location.origin||!url.pathname.startsWith(root))return
  const nav=req.mode==='navigate'&&(url.pathname===root||url.pathname===root+'index.html')
  if(!nav&&!urls.includes(url.href))return
  const key=nav?base:url.href
  event.respondWith((async()=>{
    const cached=await (await caches.open(name)).match(key)
    if(nav){
      try{
        const response=await fetch(req)
        if(response.ok)return response
      }catch{}
    }
    return cached||fetch(req)
  })())
})
