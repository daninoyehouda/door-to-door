const V='d2d-10',F=['/','/index.html','/app.css','/app.js','/work.js','/plans.js','/remind.js','/pay.js','/vendor/supabase.js','/vendor/maplibre-gl.js','/vendor/maplibre-gl.css','/vendor/rtl.js','/icon.svg','/vendor/font/hebrew-400.woff2','/vendor/font/hebrew-500.woff2','/vendor/font/hebrew-600.woff2','/vendor/font/latin-400.woff2','/vendor/font/latin-500.woff2','/vendor/font/latin-600.woff2'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(F)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!r.redirected){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('/'))))});
