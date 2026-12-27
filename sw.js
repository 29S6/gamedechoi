/* Chơi offline: có mạng thì luôn lấy bản mới rồi cất một bản vào máy, mất mạng thì mở bản đã cất. */
var KHO = 'gamedechoi-1', SAN = ['index.html', 'chung.js', 'quan-an/index.html', 'manifest.webmanifest', 'logo.png'];
function khoa(u) { var p = u.pathname; return u.origin + (p.charAt(p.length - 1) === '/' ? p + 'index.html' : p); }
function cat(k, r) { if (r && r.status === 200 && !r.redirected) { var b = r.clone(); return caches.open(KHO).then(function (c) { return c.put(k, b); }).catch(function () {}); } }
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(Promise.all(SAN.map(function (f) { var u = new URL(f, self.registration.scope); return fetch(u.href, { cache: 'reload' }).then(function (r) { return cat(khoa(u), r); }).catch(function () {}); })));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (K) { return Promise.all(K.filter(function (k) { return k.indexOf('gamedechoi-') === 0 && k !== KHO; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  /* chỉ lo file của web này. Đăng nhập, Firestore đi thẳng ra mạng */
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || u.pathname.indexOf('/__/') === 0) return;
  var k = khoa(u), mang = fetch(e.request).then(function (r) { var xong = cat(k, r); return { r: r, xong: xong }; });
  e.waitUntil(mang.then(function (m) { return m.xong; }, function () {}));
  e.respondWith(caches.match(k).then(function (cu) {
    var moi = mang.then(function (m) { return m.r; });
    if (!cu) return moi;
    /* mạng hỏng hoặc quá 8 giây chưa trả lời thì dùng bản đã cất */
    return Promise.race([moi.then(function (r) { return r.status >= 500 ? cu : r; }, function () { return cu; }), new Promise(function (ok) { setTimeout(function () { ok(cu); }, 8000); })]);
  }));
});
