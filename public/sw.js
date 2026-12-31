// The app opens without a connection. A motion does too, once it was opened or its day was.
const SHELL = 'shell-v1'
const DATA = 'data-v1'

self.addEventListener('install', (event) => event.waitUntil(shell().then(() => self.skipWaiting())))

/** The page and the scripts and styles it names. */
async function shell() {
  const cache = await caches.open(SHELL)
  const page = await fetch('./', { cache: 'reload' })
  const names = (await page.clone().text()).match(/\.\/assets\/[\w.-]+/g) ?? []
  await cache.put('./', page)
  await cache.addAll([...new Set(names)])
}

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  const fixed = /\/(data|assets)\//.test(url.pathname)
  event.respondWith(fixed ? cacheFirst(request, url.pathname.includes('/data/') ? DATA : SHELL) : networkFirst(request))
})

async function cacheFirst(request, name) {
  const cache = await caches.open(name)
  const hit = await cache.match(request, { ignoreVary: true })
  if (hit) return hit
  const response = await fetch(request)
  if (response.status === 200) await cache.put(request, response.clone()).catch(() => undefined)
  return response
}

async function networkFirst(request) {
  const cache = await caches.open(SHELL)
  try {
    const response = await fetch(request)
    if (response.status === 200) await cache.put(request, response.clone()).catch(() => undefined)
    return response
  } catch (error) {
    const hit = await cache.match(request, { ignoreSearch: true, ignoreVary: true })
    if (hit) return hit
    throw error
  }
}
