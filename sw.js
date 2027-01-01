const VERSION="35abc926ce44165f", ASSETS=["player-f860a42d0c66de2e.js","player-f575a40f0bde18d0.css","apple-touch-icon.png","icon-192.png","icon-512.png","icon-maskable.png","manifest.webmanifest","boot.js","THIRD-PARTY-NOTICES.txt","NOTICE-metal-fx.txt","Apache-2.0.txt","./"];
const TRAINER_TRIAL=true, ASSET_INTEGRITY=["sha256-+GCkLQxm3i67P4A2gMOVPsjsstc5a/OYkpHuZXOy62g=","sha256-9XWkDwveGNBjs4jH8g4OV2XKxwsN0y8mtiFfJwtYgN8=","sha256-XpPp4aJMzcfcGRQ9wiLXHizZB15Cdm9gTcQ5hlpPZDo=","sha256-jr+9WK3KzVhbyxeXFlIO1xtlNzScvjCRaDqVxhtfzn4=","sha256-/2yehwCSZzPEbEAvu5VL+DRkqKHv2P/Q7zt9ckGOtp8=","sha256-5WaSf8I/RHTgpNJXMHMrp6U6Ioq61veBkMKCy659W+Q=","sha256-uCDEtNVHzRjdsXUtPdBLEaHWGjJ7iPr9TUHTaFYZaEo=","sha256-yoo2pH6jXkGG275KHfyoQEjxb7HLzMcQU96qWvw4gOs=","sha256-mQKOmf3IqUvy4TbgKvBN8Gb++/0/6iNV46pc/EbMI/c=","sha256-zi3thfeqUa6v17ShFDZGPvsl4brDNSfhSi4/f96IUbQ=","sha256-xx0jnfkXJvxRnG63LTGOxlggYnIysveWIZ6H3PNdCrQ=","sha256-hiJT4eHbvpEfnbGfcVhOPwaw6znA6GEAiGbRlGrlSeE="];
// The builder prefixes this worker with a content version and a list of
// static shell files. Neither photos nor any other client data are cached.
const base=self.registration.scope
const root=new URL(base).pathname
const cachePrefix='trenergy-shell:'+root
const name=cachePrefix+VERSION
const urls=ASSETS.map(file=>new URL(file,base).href)
const trainer=typeof TRAINER_TRIAL!=='undefined'&&TRAINER_TRIAL
self.addEventListener('install',event=>{
  // addAll commits atomically. A partial deployment must never become waiting.
  const requests=urls.map((url,i)=>new Request(url,{cache:'reload',
    integrity:trainer&&typeof ASSET_INTEGRITY!=='undefined'?ASSET_INTEGRITY[i]:''}))
  event.waitUntil(caches.open(name).then(cache=>cache.addAll(requests)))
})
if(trainer)self.addEventListener('message',event=>{
  if(event.data?.type!=='trenergy:activate'||!event.source?.url)return
  const sender=new URL(event.source.url)
  if(sender.origin!==self.location.origin||![root,root+'index.html'].includes(sender.pathname))return
  event.waitUntil((async()=>{
    const shell=await caches.open(name)
    // The browser may have evicted the staged files since installation.
    for(const url of urls)if(!await shell.match(url))return
    await self.skipWaiting()
  })())
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const id of await caches.keys()){
      if(id.startsWith(cachePrefix)&&id!==name&&/^[a-f0-9]{16}$/.test(id.slice(cachePrefix.length)))await caches.delete(id)
    }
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
    // Keep the trainer HTML, player and boot file on the same release until
    // the user accepts the update. The legacy mobile app stays network-first.
    if(nav&&!trainer){
      try{
        const response=await fetch(req)
        if(response.ok)return response
      }catch{}
    }
    return cached||fetch(req)
  })())
})
