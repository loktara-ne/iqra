// Iqra – service worker : l'application s'ouvre vite, même sans connexion.
const CACHE = 'iqra-v105';            // la page et les petits fichiers qui changent à chaque version
const DATA = 'iqra-data-1';          // les gros fichiers qui ne changent pas : gardés d'une version à l'autre
const VER = CACHE.replace('iqra-v', '');
const CORE = ['./manifest.webmanifest', './data/meta.json', './data/ar.json', './data/cours.json'];
const STABLE = [
  './vendor/supabase.js',
  './fonts/amiri-quran-arabic-400-normal.woff2', './fonts/amiri-arabic-400-normal.woff2', './fonts/amiri-arabic-700-normal.woff2',
  './fonts/scheherazade-new-arabic-400-normal.woff2', './fonts/scheherazade-new-arabic-700-normal.woff2',
  './fonts/sora-latin-400-normal.woff2', './fonts/sora-latin-600-normal.woff2', './fonts/sora-latin-700-normal.woff2', './fonts/sora-latin-ext-400-normal.woff2', './fonts/iqra-emoji2.woff2', './fonts/iqra-symboles2.woff2',
  './fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2', './fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2', './fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'
];
const BIG = ['./data/quran.json', './data/fr.json', './data/translit.json', './data/mushaf.json', './data/mutashabihat.json', './data/hadith/v1/index.json', './data/hadith/he2/daily.json', './data/hadith/he2/friday.json', './data/hadith/he2/ramadan.json', './data/hadith/doua1.json', './screens/accueil.png', './screens/coran.png', './screens/lecture.png'];
const isStable = p => /\/(fonts|vendor|icons|screens)\//.test(p) || /\/data\/(quran|fr|translit|mushaf|mutashabihat)\.json$/.test(p) || /\/data\/(hadith|tafsir)\//.test(p);
// remplit le cache des gros fichiers seulement pour ce qui manque (rien n'est retéléchargé à chaque mise à jour)
const fill = (list) => caches.open(DATA).then(c => Promise.all(list.map(u => c.match(u).then(hit => hit || caches.match(u).then(old => old ? c.put(u, old) : fetch(u).then(r => r.ok && c.put(u, r))).catch(() => {})))));
self.addEventListener('install', e => {
  // la page est demandée avec ?v=… pour avoir la nouvelle version tout de suite, même si le serveur garde encore l'ancienne en mémoire
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).then(() => fetch('./index.html?v=' + VER + '&t=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('page'); return Promise.all([c.put('./index.html', r.clone()), c.put('./', r)]); }))).then(() => fill(STABLE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('iqra-') && k !== CACHE && k !== DATA && k !== 'iqra-audio').map(k => caches.delete(k)))).then(() => self.clients.claim()).then(() => { fill(BIG); }));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // audio des récitateurs : la copie téléchargée d'abord (écoute hors ligne), sinon Internet
  if (e.request.method === 'GET' && (url.pathname.startsWith('/iqra-audio/') || /(^|\.)(everyayah\.com|quranicaudio\.com|qurancdn\.com|mp3quran\.net)$/.test(url.hostname))) {
    // les téléchargements lancés par l'application (fetch) passent directement par Internet : le service worker
    // ne les retient pas, sinon une mise à jour attendait la fin de tous les téléchargements et la page se bloquait
    if (e.request.destination === '') return;
    e.respondWith(caches.open('iqra-audio').then(c => c.match(e.request.url)).then(hit => {
      if (!hit) return fetch(e.request);
      const range = e.request.headers.get('range');
      if (!range || hit.type === 'opaque') return hit;
      return hit.arrayBuffer().then(buf => {
        const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
        const start = m[1] ? +m[1] : 0, end = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
        return new Response(buf.slice(start, end + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
      });
    }).catch(() => fetch(e.request)));
    return;
  }
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // vérification de version : toujours Internet, jamais la copie gardée
  if (/[?&]t=\d/.test(url.search) || /version\.json$/.test(url.pathname)) return;
  if (e.request.mode === 'navigate') {
    // la page s'ouvre tout de suite depuis le téléphone ; la nouvelle version est vérifiée en arrière-plan
    // ne jamais remplacer la page gardée par une version plus ancienne (le serveur peut renvoyer l'ancienne quelques minutes)
    const verOf = t => +((/APP_V='(\d+)'/.exec(t) || [])[1] || 0);
    const net = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(async c => { try { const nt = await copy.clone().text(); const old = await c.match('./index.html'); const ot = old ? await old.text() : ''; if (verOf(nt) >= verOf(ot)) { await c.put('./index.html', copy); } } catch (x) {} }); } return r; });
    e.waitUntil(net.catch(() => {}));
    e.respondWith(caches.open(CACHE).then(c => c.match('./index.html')).then(hit => hit || net).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(isStable(url.pathname) ? DATA : CACHE).then(c => c.put(e.request, copy)); } return r; })));
});

// ---- Notifications envoyées par le serveur (même application fermée) ----
self.addEventListener('push', e => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch (x) { m = { body: e.data && e.data.text() }; }
  const title = m.title || 'Iqra';
  e.waitUntil(self.registration.showNotification(title, {
    body: m.body || '', tag: m.tag || undefined, renotify: !!m.tag,
    icon: './icons/icon-192.png', badge: './icons/icon-192.png', lang: 'fr',
    data: { url: m.url || './index.html' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './index.html', self.location.href).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if (c.url.split('#')[0] === url.split('#')[0] && 'focus' in c) { c.navigate ? c.navigate(url).catch(() => {}) : 0; return c.focus(); } }
    return clients.openWindow(url);
  }));
});

// ---- Téléchargement en arrière-plan (Chrome Android) : Chrome télécharge même application fermée,
// puis on range chaque fichier dans la mémoire audio de l'application ----
const bgStore = async reg => {
  const c = await caches.open('iqra-audio'); let n = 0;
  const recs = await reg.matchAll();
  for (const rec of recs) { try { const r = await rec.responseReady; if (r && (r.ok || r.type === 'opaque')) { await c.put(rec.request.url, r); n++; } } catch (x) {} }
  return n;
};
const bgTell = id => clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.forEach(c => c.postMessage({ type: 'bgdone', id }))).catch(() => {});
self.addEventListener('backgroundfetchsuccess', e => {
  e.waitUntil(bgStore(e.registration).then(() => e.updateUI({ title: 'Iqra : téléchargement terminé ✓' }).catch(() => {})).then(() => bgTell(e.registration.id)));
});
self.addEventListener('backgroundfetchfail', e => {
  // une partie a pu échouer (coupure, serveur) : on garde ce qui est arrivé, le reste sera repris dans l'application
  e.waitUntil(bgStore(e.registration).then(() => bgTell(e.registration.id)));
});
self.addEventListener('backgroundfetchclick', e => {
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { for (const c of l) if ('focus' in c) return c.focus(); return clients.openWindow('./index.html#mp3'); }));
});
