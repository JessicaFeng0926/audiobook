/* 有声书 PWA Service Worker
 * 目标：离线可打开应用外壳；有网时自动更新；不干扰音频下载缓存(由页面自己用 Cache API 管理)。
 * 更新应用版本时，改 CACHE_VERSION 即可让手机重新缓存外壳。
 */
const CACHE_VERSION = 'v1';
const SHELL_CACHE = 'ab-shell-' + CACHE_VERSION;

const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(SHELL_CACHE)
      .then((c) => c.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('ab-shell-') && k !== SHELL_CACHE)
            .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // 只处理本应用同源的外壳资源；跨域(音频、目录)一概不拦截，交给浏览器/页面逻辑。
  if (url.origin !== self.location.origin) return;

  // 页面导航：网络优先(拿到最新 html)，断网时回退缓存。
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put('./index.html', copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // 其它同源静态资源：缓存优先，没有则网络并顺手缓存。
  if (/\.(png|webmanifest|ico|svg|css|js)$/.test(url.pathname) ||
      url.pathname.endsWith('/manifest.webmanifest')) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(SHELL_CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => hit))
    );
  }
});
