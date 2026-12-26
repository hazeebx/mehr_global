const cachePrefix = 'mehr-ventures-images-';
const cacheName = cachePrefix + 'v1';
const assetRoot = new URL('assets/ventures/', self.registration.scope);

function isVentureImage(source) {
    const url = new URL(source, assetRoot);
    return url.origin === assetRoot.origin &&
        url.pathname.startsWith(assetRoot.pathname) &&
        /\.(webp|png|svg|jpe?g)$/i.test(url.pathname);
}

async function loadImage(request) {
    const cache = await caches.open(cacheName).catch(() => null);
    if (cache && request.cache !== 'reload' && request.cache !== 'no-cache') {
        const existing = await cache.match(request).catch(() => null);
        if (existing) return existing;
    }

    const response = await fetch(request);
    if (cache && response.ok && response.headers.get('Content-Type')?.startsWith('image/')) {
        await cache.put(request, response.clone()).catch(() => {});
    }
    return response;
}

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const names = await caches.keys().catch(() => []);
        await Promise.allSettled(names
            .filter(name => name.startsWith(cachePrefix) && name !== cacheName)
            .map(name => caches.delete(name)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method === 'GET' && request.destination === 'image' && isVentureImage(request.url)) {
        event.respondWith(loadImage(request));
    }
});

self.addEventListener('message', event => {
    if (event.data?.type !== 'cache-venture-images' || !Array.isArray(event.data.sources)) return;

    // Fill the persistent cache if the page began loading images before this worker took control.
    const sources = event.data.sources.filter(source => typeof source === 'string' && isVentureImage(source));
    event.waitUntil(Promise.allSettled(sources.map(source => loadImage(new Request(source)))));
});
