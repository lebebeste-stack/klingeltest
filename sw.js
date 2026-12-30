// Der Test ist beendet: Diese Fassung meldet sich selbst ab.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => { await (await self.registration.pushManager.getSubscription())?.unsubscribe(); await self.registration.unregister(); })()));
