/// <reference lib="webworker" />
/* Service worker Ploong: simpan aplikasi untuk offline + tampilkan notifikasi colekan dari server. */
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching'
import { clientsClaim } from 'workbox-core'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: Array<{ url: string; revision: string | null }> }

self.skipWaiting()
clientsClaim()
cleanupOutdatedCaches()
precacheAndRoute(self.__WB_MANIFEST)

self.addEventListener('push', event => {
  let d: { title?: string; body?: string; tag?: string; url?: string } = {}
  try {
    d = event.data?.json() ?? {}
  } catch {
    d = { body: event.data?.text() }
  }
  event.waitUntil(
    self.registration.showNotification(d.title ?? 'Ploong', {
      body: d.body ?? 'Cici mencolek Kakak~',
      icon: 'pwa-192x192.png',
      badge: 'pwa-64x64.png',
      tag: d.tag ?? 'ploong',
      data: { url: d.url ?? './' },
    }),
  )
})

self.addEventListener('notificationclick', event => {
  event.notification.close()
  const url = (event.notification.data as { url?: string })?.url ?? './'
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) if ('focus' in c) return (c as WindowClient).focus()
      return self.clients.openWindow(url)
    }),
  )
})
