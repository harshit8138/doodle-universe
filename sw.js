'use strict';

const root = new URL(self.registration.scope);
const prefix = 'doodle-universe:'+root.pathname+':';
const current = prefix+'7';
const asset = path => new URL(path,root).href;
const entry = asset('index.html');
const shell = ['index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const editable = ['style.css','reel-library.css','language.js','language-content.js','physics.js','art.js','expeditions.js','drop-bench.js','quiz-cases.js','science-hinglish.js','field-quiz.js',
  'recovery.js','motion.js','moon.js','ink-physics.js','ink-art.js','ink.js','show-science.js','show-art.js','show-notes.js','show.js','reel-experiments.js',
  'reel-language.js','reel-diagrams.js','reel-double-take.js','reel-library.js','notebook.js','app.js'];
const allowed = new Set([...shell,...editable].map(asset));

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache = await caches.open(current);
    await cache.addAll(shell.map(path=>new Request(asset(path),{cache:'reload'})));
    const html = await (await cache.match(entry)).text();
    const split = editable.filter(path=>html.includes('src="'+path+'"') || html.includes('href="'+path+'"'));
    await cache.addAll(split.map(path=>new Request(asset(path),{cache:'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key!==current) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  if (event.request.method!=='GET') return;
  const url = new URL(event.request.url);
  if (url.origin!==root.origin) return;
  const page = event.request.mode==='navigate' && (url.pathname===root.pathname || url.pathname===new URL(entry).pathname);
  url.search = '';
  if (!page && !allowed.has(url.href)) return;
  event.respondWith((async()=>{
    const cache = await caches.open(current);
    const key = page?entry:url.href;
    try {
      const response = await fetch(event.request);
      if (!response.ok) return (await cache.match(key)) ?? response;
      try { await cache.put(key,response.clone()); } catch { /* A full cache must never block the online app. */ }
      return response;
    } catch {
      return (await cache.match(key)) ?? new Response('Open Doodle Universe online once to save it for offline use.',{
        status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}
      });
    }
  })());
});
