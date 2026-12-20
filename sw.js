// Service worker: lets the installed app open offline. Built by vite.config.js,
// which fills in the file list and a version.
// - Pages: network first (always fresh when online), but after 0.4 s the cached copy is shown and the
//   fresh one only saved (a slow network made the app sit on a black screen after Android had
//   unloaded it in the background); cache as fallback when offline.
// - Hashed assets (assets/*): cache first, their content never changes.
// - Fonts and piano sounds from CDNs: cache first.
const CACHE = 'ppt-4b5beb0546';
const CORE = ["./","index.html","play.html","practice.html","midi-test.html","piece.html","log.html","settings.html","drill.html","theory.html","records.html","drill-log.html","metronome.html","timer.html","classes.html","recap.html","assets/classes-DCoFXG9Z.js","assets/drill-cRk8X6z6.js","assets/drill-log-DGp0mDdX.js","assets/index-y-1t7sKj.js","assets/log-BkoV29ty.js","assets/metronome-CWNKXTTM.js","assets/midi-test-CWiafIK5.js","assets/piece-BvZXyFSO.js","assets/play-DiVap9BB.js","assets/practice-Cbjm4o2g.js","assets/recap-B719qoQz.js","assets/records-BPqr30NS.js","assets/settings-C_9fExhz.js","assets/theory-rgno8rpU.js","assets/timer-v_nrb_Pf.js","assets/activity-BkWRV93T.js","assets/charts-COXKm5za.js","assets/classes-B7mPh6kk.js","assets/common-Eok1tM4y.js","assets/data-D9yXLQOk.js","assets/goal-picker-BHY5_Q24.js","assets/lesson-CRBzaYnv.js","assets/metro-B61vbkoS.js","assets/mic-TMz8WXOs.js","assets/recap-Dk_Hw4LI.js","assets/sound-CaiQSh46.js","assets/stats-Bk17ObXM.js","assets/swipe-Dm6hRykM.js","assets/today-sight-BAPhAOOO.js","assets/today-sight-card-CsCxNGUf.js","assets/tone-1D1I8Aab.js","assets/touch-43cc0Z8x.js","assets/yearview-D-tIiH1Q.js","assets/common-mY6aAsEw.css","assets/lesson-CWir0SCy.css","assets/pdf.worker.min-yatZIOMy.mjs","assets/touch-CiiSCDel.css","assets/yearview-D9GqUTcf.css","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/icon.svg","manifest.webmanifest","recap/recap-01.webp","recap/recap-02-1.webp","recap/recap-02-2.webp","recap/recap-02-3.webp","recap/recap-02-4.webp","recap/recap-02.webp","recap/recap-03-1.webp","recap/recap-03.webp","recap/recap-04-1.webp","recap/recap-04-2.webp","recap/recap-04-3.webp","recap/recap-04-4.webp","recap/recap-04.webp","recap/recap-05-1.webp","recap/recap-05-2.webp","recap/recap-05-3.webp","recap/recap-05-4.webp","recap/recap-05-5.webp","recap/recap-05.webp","recap/recap-06-1.webp","recap/recap-06-2.webp","recap/recap-06-3.webp","recap/recap-06.webp","recap/recap-07-1.webp","recap/recap-07-2.webp","recap/recap-07-3.webp","recap/recap-07-4.webp","recap/recap-07-5.webp","recap/recap-07.webp","recap/recap-08-1.webp","recap/recap-08.webp","recap/recap-09-1.webp","recap/recap-09-2.webp","recap/recap-09-3.webp","recap/recap-09-4.webp","recap/recap-09-5.webp","recap/recap-09.webp","recap/recap-10-1.webp","recap/recap-10-2.webp","recap/recap-10-3.webp","recap/recap-10.webp","recap/recap-11-1.webp","recap/recap-11-10.webp","recap/recap-11-11.webp","recap/recap-11-12.webp","recap/recap-11-13.webp","recap/recap-11-14.webp","recap/recap-11-15.webp","recap/recap-11-16.webp","recap/recap-11-17.webp","recap/recap-11-2.webp","recap/recap-11-3.webp","recap/recap-11-4.webp","recap/recap-11-5.webp","recap/recap-11-6.webp","recap/recap-11-7.webp","recap/recap-11-8.webp","recap/recap-11-9.webp","recap/recap-11.webp","recap/recap-12.webp","room/room-1.webp","room/room-2.webp","room/room-3.webp","room/room-4.webp","room/room-5.webp","room/room-6.webp","room/room-7.webp","samples/fur-elise.pdf","samples/minuet-g.pdf"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const fromCacheFirst = req => caches.match(req).then(hit => hit || fetch(req).then(res => {
  if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return res;
}));

function page(e, req) {
  // bypass the HTTP cache (GitHub Pages sends max-age=600) so updates show up right away
  const net = fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  const cached = () => caches.match(req, { ignoreSearch: true });
  return new Promise(resolve => {
    let done = false;
    const give = r => { if (r && !done) { done = true; resolve(r); } };
    const timer = setTimeout(() => cached().then(give), 400);
    net.then(res => { clearTimeout(timer); give(res); })
      .catch(() => { clearTimeout(timer); cached().then(r => give(r || caches.match('index.html'))); });
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (url.pathname.includes('/assets/')) { e.respondWith(fromCacheFirst(req)); return; }
    e.respondWith(page(e, req));
  } else if (/fonts\.(googleapis|gstatic)\.com|paulrosen\.github\.io/.test(url.host)) {
    e.respondWith(fromCacheFirst(req));
  }
});
