// Elisa MVZT — service worker (mod offline)
// Naikkan nombor VERSION bila fail HTML dikemas kini supaya simpanan lama dibuang.
const VERSION = 'v3';
const CACHE = 'elisa-mvzt-' + VERSION;
const FILES = [
  './', 'index.html', 'nspfmd.html', 'eia.html', 'ahs.html',
  'qfever.html', 'ppr.html', 'asf.html',
  'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'icon-maskable-512.png'
];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate', e=>{
  e.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(k=>k.startsWith('elisa-mvzt-') && k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

// Network-first: bila ada internet, ambil versi terkini (dan simpan); bila tiada, guna simpanan.
self.addEventListener('fetch', e=>{
  const req = e.request;
  if(req.method!=='GET' || new URL(req.url).origin!==self.location.origin) return;
  e.respondWith(
    fetch(req, {cache:'no-cache'}).then(res=>{   // no-cache: sentiasa semak versi terbaru di pelayan
      if(res && res.ok){
        const copy = res.clone();
        caches.open(CACHE).then(c=>c.put(req, copy));
      }
      return res;
    }).catch(()=>
      caches.match(req, {ignoreSearch:true}).then(r=> r || (req.mode==='navigate' ? caches.match('index.html') : undefined))
    )
  );
});
