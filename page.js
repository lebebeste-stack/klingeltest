// Räumt nur auf, was die Testseite selbst angelegt hat. Andere Seiten dieser Adresse bleiben unberührt.
const reg = await navigator.serviceWorker?.getRegistration('./');
if (reg?.scope === new URL('./', location.href).href) { await (await reg.pushManager?.getSubscription())?.unsubscribe(); await reg.unregister(); }
localStorage.removeItem('klingeltest'); indexedDB.deleteDatabase('klingeltest');
document.getElementById('hint').textContent = 'Dieses Gerät ist abgemeldet. Du kannst «Klingeltest» jetzt entfernen.';
