/* Service worker — funciona offline.
   Ao mudar qualquer arquivo do app, aumente a VERSAO para os celulares baixarem a nova versão. */
const VERSAO = 'secar90-v1';
const IMG_CACHE = 'secar90-imagens';
const ARQUIVOS = [
  './', './index.html', './styles.css', './app.js', './data.js', './manifest.webmanifest',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSAO)
      .then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSAO && k !== IMG_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Imagens dos exercícios: cache primeiro (ficam offline depois de vistas uma vez)
  if (url.hostname === 'raw.githubusercontent.com') {
    e.respondWith(
      caches.open(IMG_CACHE).then(async cache => {
        const hit = await cache.match(req);
        if (hit) return hit;
        try {
          const res = await fetch(req);
          if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
          return res;
        } catch (err) {
          return Response.error();
        }
      })
    );
    return;
  }

  // Arquivos do app: responde do cache e atualiza em segundo plano
  if (url.origin === self.location.origin) {
    e.respondWith(
      caches.open(VERSAO).then(async cache => {
        const hit = await cache.match(req, { ignoreSearch: true });
        const rede = fetch(req, { cache: 'no-cache' }).then(res => {
          if (res.ok) cache.put(req, res.clone());
          return res;
        }).catch(() => null);
        if (hit) { e.waitUntil(rede); return hit; }
        const res = await rede;
        if (res) return res;
        if (req.mode === 'navigate') return cache.match('./index.html');
        return Response.error();
      })
    );
  }
});
