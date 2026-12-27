const APP='spd-app-v2',TILES='spd-tiles';
const LIB='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>c.addAll(['./','manifest.webmanifest','icon.svg','https://cdn.jsdelivr.net/npm/leaflet-rotate@0.2.8/dist/leaflet-rotate.js',LIB+'leaflet.min.js',LIB+'leaflet.min.css'])))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
async function store(name,req,res){
  if(!res.ok&&res.type!=='opaque')return;
  const c=await caches.open(name);await c.put(req,res);
  if(name===TILES){const k=await c.keys();if(k.length>3000)await c.delete(k[0])}
}
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);
  if(req.method!=='GET')return;
  const tile=/(^|\.)tile\.openstreetmap\.org$|cartocdn\.com$|arcgisonline\.com$/.test(u.hostname);
  const lib=/cdnjs\.cloudflare\.com$|cdn\.jsdelivr\.net$|fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!tile&&!lib&&u.origin!==location.origin)return;
  const net=()=>fetch(req).then(res=>{e.waitUntil(store(tile?TILES:APP,req,res.clone()));return res});
  e.respondWith(tile||lib?caches.match(req).then(h=>h||net()):net().catch(()=>caches.match(req,{ignoreSearch:true})));
});
