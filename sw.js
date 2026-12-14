const cacheName='gojp-shell-1',root=new URL('./',self.location).href,main=root+'index.html'
async function fresh(){
 const r=await fetch(main+'?build='+Date.now(),{cache:'no-store'})
 if(!r.ok)throw Error()
 let body=await r.clone().text()
 if(!body.includes('window.GO_VERSION=')||!body.includes('</html>'))throw Error()
 await (await caches.open(cacheName)).put(main,r)
 return body.match(/window.GO_VERSION='([^']+)'/)[1]
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 let c=await caches.open(cacheName)
 await c.addAll(['./manifest.webmanifest','./icon192.png','./icon512.png','./apple.png'])
 await fresh();await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin)return
 if(e.request.mode==='navigate'&&[root,main].includes(u.origin+u.pathname)){
 e.respondWith(caches.open(cacheName).then(async c=>(await c.match(main))||fetch(e.request)))
 }else if(!u.search)e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))
})
self.addEventListener('message',e=>{if(e.data==='update')e.waitUntil(fresh().then(v=>e.ports[0].postMessage(v)).catch(()=>e.ports[0].postMessage(null)))})
