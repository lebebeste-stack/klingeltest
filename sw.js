importScripts('store.js');
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));
const tell = async () => { for (const c of await clients.matchAll({ includeUncontrolled: true })) c.postMessage('new'); };
self.addEventListener('push', (e) => e.waitUntil((async () => {
  const got = Date.now(); let d = {}; try { d = e.data.json(); } catch { d = {}; }
  const n = String(d.n || '?').slice(0, 20); let bad = '';
  try { await self.registration.showNotification('Klingeltest', { body: `Testnachricht ${n}`, tag: 'test' + n, icon: 'icon.png', data: { n }, actions: [{ action: 'yes', title: 'Ja' }, { action: 'no', title: 'Nein' }] }); } catch (x) { bad = String(x); }
  await box('readwrite', (s) => s.add({ kind: 'push', n, got, sent: Number(d.sent) || 0, bad })); await tell(); })()));
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil((async () => {
  await box('readwrite', (s) => s.add({ kind: 'tap', n: e.notification.data?.n, got: Date.now(), what: { yes: 'Ja', no: 'Nein' }[e.action] || 'Mitteilung' })); await tell();
  if (!e.action) { const c = (await clients.matchAll({ type: 'window' }))[0]; await (c ? c.focus() : clients.openWindow('./')); } })()); });
self.addEventListener('pushsubscriptionchange', (e) => e.waitUntil((async () => { await box('readwrite', (b) => b.add({ kind: 'note', got: Date.now(), text: `Chrome meldet: Anmeldung geändert, Erlaubnis ${self.Notification?.permission}` })); await tell(); })()));
