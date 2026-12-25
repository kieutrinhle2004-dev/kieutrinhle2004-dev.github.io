/* Service worker: cho app chạy offline. Đổi VERSION mỗi lần cập nhật. */
const VERSION = 'tv-3.9.2';
const FILES = ['./', 'index.html', 'style.css', 'lang.js', 'zh/zh-seed.js', 'zh/zh-write.js', 'zh/zh-speak.js', 'extra.js', 'en/en-seed.js', 'en/en-write.js', 'en/en-speak.js', 'en/en-cefr.txt', 'ja/ja-kana.js', 'ja/ja-kanji100.js', 'ja/ja-strokes.js', 'ja/ja-seed.js', 'ja/ja-minna.js', 'ja/ja-fu.js', 'ja/ja-gram.js', 'ja/ja.js', 'ja/ja-kanji.txt', 'zh/zh-hsk.txt', 'zh/zh-hv.txt', 'firebase-config.js', 'topik-lex.js', 'seed.js', 'parser.js', 'xlsx.js', 'ko-pron.js', 'core.js', 'ui.js', 'games.js', 'lib.js', 'gram-lib.js', 'gram-ex.js', 'grammar.js', 'read-lib.js', 'reading.js', 'book.js', 'translate.js', 'kopack.js', 'vi-words.txt', 'sync.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'icons/spk.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k.startsWith('tv-')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin && !u.pathname.startsWith('/__/')) {
    // Mạng trước (để luôn có bản mới), mất mạng thì dùng bản đã lưu
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
  } else if (/openverse|wikimedia|upload\.wikimedia/.test(u.hostname) && e.request.destination === 'image') {
    // Lưu ảnh minh hoạ để xem offline
    e.respondWith(caches.open('tv-img').then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => { c.put(e.request, res.clone()); return res; }))));
  }
});
