// Copia la app en el dispositivo para que abra sin internet.
// Una versión nueva se descarga entera y espera: se activa con el botón "Actualizar"
// o cuando se cierran todas las ventanas de la app.
const VERSION='1.4.0+3a023985',CACHE='planv-'+VERSION,FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const old=await caches.keys(),c=await caches.open(CACHE);
 try{
  await c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})));
  // index.html debe ser de esta misma versión; si no, los archivos están a medio subir
  for(const f of['./','index.html'])if(!(await(await c.match(f)).text()).includes('content="'+VERSION+'"'))throw new Error('Actualización incompleta');
 }catch(x){await caches.delete(CACHE);throw x}
 // las versiones anteriores al botón "Actualizar" no saben activarla: se cambia directamente
 if(old.some(k=>k.startsWith('plan-')))await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^planv?-/.test(x)&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='activar')self.skipWaiting();if(e.data==='version')e.ports[0]?.postMessage(VERSION)});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true});return hit||fetch(r)})());
});
