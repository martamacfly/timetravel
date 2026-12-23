// Generado al compilar (vite.config.ts): deja la app guardada para abrirla sin conexión.
// Solo guarda la propia web; los viajes y las fotos ya viven en el navegador y en la nube.
const PREFIX = 'timetravel-app-'
const CACHE = PREFIX + 'f4c47d03f304'
const FONTS = 'timetravel-fonts'
const FILES = ["./apple-touch-icon.png","./assets/app-7b7853c17f.bin","./assets/countries-50m-BphFPm15.json","./assets/index-Dejh2ih7.css","./favicon.svg","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./index.html","./manifest.webmanifest"]

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

const SHELL = new URL('./index.html', self.registration.scope).href

/** La versión más nueva si hay red; si no la hay o tarda, la guardada */
async function page(request) {
  const saved = await caches.match(SHELL, { ignoreVary: true })
  if (!saved) return fetch(request)
  const slow = new Promise((ok) => setTimeout(ok, 4000, saved))
  const net = fetch(request).then((r) => (r.ok ? r : saved), () => saved)
  return Promise.race([net, slow])
}

/** Otra web de la misma dirección (github.io) puede vaciar todo lo guardado: se repone lo que falte */
async function refill() {
  const c = await caches.open(CACHE)
  const have = new Set((await c.keys()).map((r) => r.url))
  const missing = FILES.filter((f) => !have.has(new URL(f, self.registration.scope).href))
  if (missing.length) await c.addAll(missing.map((f) => new Request(f, { cache: 'reload' })))
}

async function cached(request) {
  // ignoreVary: los scripts se piden con cabecera Origin y al guardarlos no la llevaban
  return (await caches.match(request, { ignoreVary: true })) ?? fetch(request)
}

async function font(request) {
  const hit = await caches.match(request, { ignoreVary: true })
  if (hit) return hit
  const r = await fetch(request)
  if (r.ok || r.type === 'opaque') (await caches.open(FONTS)).put(request, r.clone())
  return r
}

self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (request.mode === 'navigate') {
    e.respondWith(page(request))
    e.waitUntil(refill().catch(() => {})) // sin conexión se reintenta la próxima vez
    return
  }
  if (url.origin === location.origin) return e.respondWith(cached(request))
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') e.respondWith(font(request))
})
