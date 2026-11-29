// Adagio Piano School service worker
// Сүлжээнээс эхлээд шинэ хувилбарыг авна, интернэт байхгүй бол хадгалсан хувилбарыг ашиглана.
const CACHE = "adagio-v3";

self.addEventListener("install", (e) => {
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Firebase болон бусад гадаад хүсэлтийг хөндөхгүй
  if (url.origin !== self.location.origin) return;
  // Хөгжмийн mp3 (том файл, Range хүсэлт) -ийг хөндөхгүй
  if (url.pathname.indexOf("/music/") !== -1) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req))
  );
});
