/* 제이플스코어 오프라인 — 앱 파일만 저장. 악보는 다루지 않음 */
const V='jplescore-14b87762af4d';
const FILES=["app.css", "fonts/PretendardVariable.woff2", "fonts/bravura.woff2", "fonts/tinos-latin-700-normal.woff2", "icon.png", "icon512.png", "index.html", "js/app.js", "js/chords.js", "js/hand.js", "js/library.js", "js/notation.js", "js/pages.js", "js/scores.js", "js/sets.js", "js/store.js", "js/tools.js", "js/viewer.js", "lib/cmaps.json", "lib/fflate.js", "lib/pdf-lib.min.js", "lib/pdf.min.mjs", "lib/pdf.worker.min.mjs", "logo.png", "manifest.webmanifest", "score-cut.png", "score-ink.png", "score.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(async f=>{const r=await fetch(f,{cache:'reload'});if(!r.ok)throw Error(f);await c.put(f,r)}))).then(()=>{})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('jplescore-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='SKIP')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method==='POST'&&u.origin===location.origin&&u.pathname.endsWith('/share')){e.respondWith((async()=>{try{const f=(await e.request.formData()).getAll('files'),c=await caches.open('jplesc-share');let i=0;for(const x of f)if(x&&x.name)await c.put('shared-'+Date.now()+'-'+i++,new Response(x,{headers:{'content-type':x.type||'application/octet-stream','x-name':encodeURIComponent(x.name)}}))}catch(z){}return Response.redirect('./?shared=1',303)})());return}
 if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
