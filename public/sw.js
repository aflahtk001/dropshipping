// Lets the shop open without internet. Online, pages and products always come fresh from the network;
// the saved copies are used only when that fails. Logins and changes are never saved here.
const APP = 'app-v1' // the page, its code and the last product list
const PHOTOS = 'photos-v1'
const ANY = { ignoreVary: true }

self.addEventListener('install', (event) => event.waitUntil(saveApp().then(() => self.skipWaiting())))
self.addEventListener('activate', (event) => event.waitUntil(removeOld().then(() => self.clients.claim())))

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (request.mode === 'navigate') event.respondWith(freshPage(request, url))
  else if (url.origin === location.origin && url.pathname.startsWith('/assets/')) event.respondWith(savedFirst(APP, request, 60))
  else if (url.pathname.includes('/object/public/product-images/')) event.respondWith(savedFirst(PHOTOS, request, 120))
  // The whole list only, not single products.
  else if (url.pathname.endsWith('/rest/v1/products') && !url.searchParams.has('id')) event.respondWith(freshFirst(request))
})

// Every address uses the same page, so one copy is enough. Product pages carry the product's name, so they are not used for it.
async function freshPage(request, url) {
  const cache = await caches.open(APP)
  try {
    const response = await fetch(request)
    if (response.ok && ['/', '/admin', '/sell'].includes(url.pathname)) await cache.put('/', response.clone())
    return response
  } catch {
    return (await cache.match('/', ANY)) ?? Response.error()
  }
}

async function saveApp() {
  const page = await fetch('/', { cache: 'no-cache' })
  if (!page.ok) throw new Error('The page could not be saved')
  const files = (await page.clone().text()).match(/\/assets\/[^"]+/g) ?? []
  const cache = await caches.open(APP)
  await cache.addAll(files)
  await cache.put('/', page)
}

async function removeOld() {
  const names = await caches.keys()
  await Promise.all(names.filter((name) => ![APP, PHOTOS].includes(name)).map((name) => caches.delete(name)))
}

// For files that never change: each new version has a new name.
async function savedFirst(name, request, limit) {
  const cache = await caches.open(name)
  const saved = await cache.match(request.url, ANY)
  if (saved) return saved
  const response = await fetch(request.url, { mode: 'cors', credentials: 'omit' })
  // A missing file is answered with the page itself, which must not be saved as code.
  if (response.ok && !response.headers.get('content-type')?.includes('text/html')) {
    await cache.put(request.url, response.clone())
    // Drop the oldest files, but never the page or the product list.
    const files = (await cache.keys()).filter((key) => /\/assets\/|\/product-images\//.test(key.url))
    await Promise.all(files.slice(0, Math.max(0, files.length - limit)).map((key) => cache.delete(key)))
  }
  return response
}

async function freshFirst(request) {
  const cache = await caches.open(APP)
  try {
    const response = await fetch(request)
    if (response.ok) await cache.put(request.url, response.clone())
    return response
  } catch (error) {
    const saved = await cache.match(request.url, ANY)
    if (saved) return saved
    throw error
  }
}
