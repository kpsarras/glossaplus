/* GlossaPlus Android · service worker (το build.py συμπληρώνει VERSION και FILES).
   Κρατά όλα τα αρχεία της εφαρμογής (και την Python) στο κινητό, ώστε να δουλεύει χωρίς internet.
   Κάθε νέα κατασκευή έχει νέα VERSION: το κινητό παίρνει τη νέα έκδοση την επόμενη φορά που ανοίγει με internet. */
const VERSION = 'e3139bc33ac8';
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-192.png", "icons/maskable-512.png", "pyodide/pyodide.js", "pyodide/pyodide.asm.mjs", "pyodide/pyodide.asm.wasm", "pyodide/python_stdlib.zip", "pyodide/pyodide-lock.json", "pyodide/package.json"];
const CACHE = 'glossaplus-' + VERSION;
const FONTS = 'glossaplus-fonts';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('glossaplus-') && k !== CACHE && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin === location.origin) {
    e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request)));
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    // γραμματοσειρές: από το internet την πρώτη φορά, μετά από το κινητό
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      try { const r = await fetch(e.request); c.put(e.request, r.clone()); return r; }
      catch (err) { return new Response('', {status: 504}); }
    }));
  }
});
