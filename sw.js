const APP='spd-app-v3',TILES='spd-tiles';
const CDN='https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>c.addAll(['./','manifest.webmanifest','icon.svg',CDN+'maplibre-gl.min.js',CDN+'maplibre-gl.min.css',
  'https://cdn.jsdelivr.net/npm/@mapbox/mapbox-gl-rtl-text@0.2.3/mapbox-gl-rtl-text.min.js','https://tiles.openfreemap.org/styles/liberty','https://tiles.openfreemap.org/planet'])))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
async function store(name,req,res){
  if(!res.ok&&res.type!=='opaque')return;
  const c=await caches.open(name);await c.put(req,res);
  if(name===TILES){const k=await c.keys();if(k.length>4000)await c.delete(k[0])}
}
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);
  if(req.method!=='GET')return;
  const map=u.hostname==='tiles.openfreemap.org'||u.hostname==='server.arcgisonline.com';
  const fresh=map&&(u.pathname==='/planet'||u.pathname.startsWith('/styles/'));
  const lib=/^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
  if(!map&&!lib&&u.origin!==location.origin)return;
  const net=()=>fetch(req).then(res=>{e.waitUntil(store(map&&!fresh?TILES:APP,req,res.clone()));return res});
  e.respondWith((map&&!fresh)||lib?caches.match(req).then(h=>h||net()):net().catch(()=>caches.match(req,{ignoreSearch:true})));
});
