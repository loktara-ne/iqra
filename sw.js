// Iqra – service worker : l'application s'ouvre même sans connexion.
const CACHE = 'iqra-v14';
const CORE = [
  './', './index.html', './manifest.webmanifest',
  './data/quran.json', './data/meta.json', './data/translit.json', './data/fr.json', './data/ar.json', './data/cours.json', './vendor/supabase.js',
  './fonts/amiri-quran-arabic-400-normal.woff2', './fonts/amiri-arabic-400-normal.woff2', './fonts/amiri-arabic-700-normal.woff2',
  './fonts/scheherazade-new-arabic-400-normal.woff2', './fonts/scheherazade-new-arabic-700-normal.woff2',
  './fonts/sora-latin-400-normal.woff2', './fonts/sora-latin-600-normal.woff2', './fonts/sora-latin-700-normal.woff2', './fonts/sora-latin-ext-400-normal.woff2',
  './fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2', './fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2', './fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // l'audio des récitateurs passe directement par Internet
  if (e.request.mode === 'navigate') {
    // la page : d'abord le réseau (pour les mises à jour), sinon la copie enregistrée
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })));
});
