// Service worker: lets the installed app open offline. Built by vite.config.js,
// which fills in the file list and a version.
// - Pages: network first (always fresh when online), but after 0.4 s the cached copy is shown and the
//   fresh one only saved (a slow network made the app sit on a black screen after Android had
//   unloaded it in the background); cache as fallback when offline.
// - Hashed assets (assets/*): cache first, their content never changes.
// - Fonts and piano sounds from CDNs: cache first.
const CACHE = 'ppt-3f87af2c6a';
const CORE = ["./","index.html","play.html","practice.html","midi-test.html","piece.html","log.html","settings.html","drill.html","theory.html","records.html","drill-log.html","metronome.html","timer.html","classes.html","recap.html","assets/classes-D_3fpLwt.js","assets/drill-CWPEJPjg.js","assets/drill-log-x2oLsOhi.js","assets/index-6sRoTJgs.js","assets/log-BwlNKg7s.js","assets/metronome-DaJEZNvo.js","assets/midi-test-DiTBUjpV.js","assets/piece-CaMuwgpn.js","assets/play-Dm6q_Rrf.js","assets/practice-Pd9Ffpab.js","assets/recap-DK-BKpZZ.js","assets/records-0AS3AXty.js","assets/settings-8-9mp0RO.js","assets/theory-DX0X8pVI.js","assets/timer-DYqlBP6N.js","assets/activity-CorizC04.js","assets/charts-COXKm5za.js","assets/classes-C_xXIMtf.js","assets/common-DWQm4O96.js","assets/data-BSrjCaWZ.js","assets/goal-picker-BlMl3Yps.js","assets/lesson-HVX8NHHf.js","assets/metro-4D2quUSY.js","assets/mic-RdQH-9H_.js","assets/recap-Dk_Hw4LI.js","assets/sound-9evPvQNd.js","assets/sound-picker-rVx_yy7F.js","assets/stats-Bk17ObXM.js","assets/swipe-Dm6hRykM.js","assets/today-sight-BAPhAOOO.js","assets/today-sight-card-fJpHeflv.js","assets/tone-8QrkWAK7.js","assets/touch-DqNBa22z.js","assets/yearview-BcI2UHNF.js","assets/common-C1hxSy1J.css","assets/lesson-CWir0SCy.css","assets/pdf.worker.min-yatZIOMy.mjs","assets/touch-CiiSCDel.css","assets/yearview-D9GqUTcf.css","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/icon.svg","manifest.webmanifest","recap/recap-01.webp","recap/recap-02-1.webp","recap/recap-02-2.webp","recap/recap-02-3.webp","recap/recap-02-4.webp","recap/recap-02.webp","recap/recap-03-1.webp","recap/recap-03.webp","recap/recap-04-1.webp","recap/recap-04-2.webp","recap/recap-04-3.webp","recap/recap-04-4.webp","recap/recap-04.webp","recap/recap-05-1.webp","recap/recap-05-2.webp","recap/recap-05-3.webp","recap/recap-05-4.webp","recap/recap-05-5.webp","recap/recap-05.webp","recap/recap-06-1.webp","recap/recap-06-2.webp","recap/recap-06-3.webp","recap/recap-06.webp","recap/recap-07-1.webp","recap/recap-07-2.webp","recap/recap-07-3.webp","recap/recap-07-4.webp","recap/recap-07-5.webp","recap/recap-07.webp","recap/recap-08-1.webp","recap/recap-08.webp","recap/recap-09-1.webp","recap/recap-09-2.webp","recap/recap-09-3.webp","recap/recap-09-4.webp","recap/recap-09-5.webp","recap/recap-09.webp","recap/recap-10-1.webp","recap/recap-10-2.webp","recap/recap-10-3.webp","recap/recap-10.webp","recap/recap-11-1.webp","recap/recap-11-10.webp","recap/recap-11-11.webp","recap/recap-11-12.webp","recap/recap-11-13.webp","recap/recap-11-14.webp","recap/recap-11-15.webp","recap/recap-11-16.webp","recap/recap-11-17.webp","recap/recap-11-2.webp","recap/recap-11-3.webp","recap/recap-11-4.webp","recap/recap-11-5.webp","recap/recap-11-6.webp","recap/recap-11-7.webp","recap/recap-11-8.webp","recap/recap-11-9.webp","recap/recap-11.webp","recap/recap-12.webp","room/room-1.webp","room/room-2.webp","room/room-3.webp","room/room-4.webp","room/room-5.webp","room/room-6.webp","room/room-7.webp","samples/fur-elise.pdf","samples/minuet-g.pdf"];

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
