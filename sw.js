const CACHE_NAME = "sanmei-app-shell-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-512.png"
];

// インストール時にアプリ本体をキャッシュ
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// 古いキャッシュを削除
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// 通信リクエストの制御
self.addEventListener("fetch", (event) => {
  const url = event.request.url;

  // GoogleスプレッドシートのCSVは常にネットワーク優先（最新データを取得）
  if (url.includes("docs.google.com")) {
    event.respondWith(fetch(event.request));
    return;
  }

  // アプリ本体（HTML/アイコン等）はキャッシュ優先で高速起動
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});