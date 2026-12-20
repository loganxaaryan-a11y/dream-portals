// Cache only this app. GitHub Pages projects share origin storage.
const SHELL = 'dream-portals-shell-v16';
const AUDIO = 'dream-portals-audio-v5';
const assets = [
  './','./index.html','./styles.css','./night.css','./privacy.html','./icon.svg',
  './icon-180.png','./icon-192.png','./icon-512.png','./manifest.webmanifest',
  './audio/library/manifest.json',
  ...['app','membership','audio-engine','library','portals','sleep-log','visuals'].map(n=>'./js/'+n+'.js'),
  ...['midnight_tokyo','norwegian_cabin','underwater_hotel','moon_bus','airship','attic_library','desert_caravan','rainforest','sailboat',
    'nebula_cruiser','lighthouse_watch','lantern','snowpiercer'].map(n=>'./covers/'+n+'.webp')
];

self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache = await caches.open(SHELL);
  await cache.addAll(assets.map(path=>new Request(path,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for (const key of await caches.keys()) {
    if(key.startsWith('dream-portals-shell-') && key!==SHELL) await caches.delete(key);
  }
  await self.clients.claim();
})()));

async function audioResponse(request) {
  const cache = await caches.open(AUDIO);
  const saved = await cache.match(request.url);
  if (!saved) return fetch(request);
  const range = request.headers.get('range');
  if (!range) return saved;
  const body = await saved.blob();
  const parts = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!parts || (!parts[1] && !parts[2])) return saved;
  const start = parts[1] ? Number(parts[1]) : Math.max(0, body.size - Number(parts[2]));
  const last = parts[1] && parts[2] ? Math.min(body.size-1,Number(parts[2])) : body.size-1;
  if(start > last) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+body.size}});
  return new Response(body.slice(start,last+1),{status:206,headers:{
    'Content-Type':'audio/mpeg','Accept-Ranges':'bytes',
    'Content-Length':String(last-start+1),'Content-Range':'bytes '+start+'-'+last+'/'+body.size,
  }});
}
self.addEventListener('fetch',event=>{
  const req = event.request;
  if(req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  if(new URL(req.url).pathname.endsWith('.mp3')){
    event.respondWith(audioResponse(req).catch(()=>fetch(req)));
    return;
  }
  event.respondWith((async()=>{
    const cache=await caches.open(SHELL);
    return await cache.match(req,{ignoreSearch:true}) || fetch(req);
  })());
});
