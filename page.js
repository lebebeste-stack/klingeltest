import './store.js';
const $ = (id) => document.getElementById(id), hint = (t) => { $('hint').textContent = t; };
const b64 = (x) => btoa(String.fromCharCode(...new Uint8Array(x))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const iphone = /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const time = (t) => new Date(t).toLocaleTimeString('de-CH');
// Wo diese Seite läuft und die letzten Zeichen der Adresse: So sieht man, ob es dieselbe Anmeldung ist und welches Fenster schrieb.
const where = installed ? 'App' : 'Browser', tail = (e) => e ? e.slice(-4) : 'keine', note = (text) => box('readwrite', (b) => b.add({ kind: 'note', got: Date.now(), text: `${text} [${where}]` }));
const draw = async () => { const all = await box('readonly', (s) => s.getAll()); if (!all.length) return; $('log').replaceChildren(...all.map((x) => { const li = document.createElement('li');
  li.textContent = x.kind === 'note' ? `${time(x.got)}: ${x.text}` : x.kind === 'tap' ? `${time(x.got)}: auf «${x.what}» getippt (Nachricht ${x.n})` : `${time(x.got)}: Nachricht ${x.n}` + (x.sent ? `, unterwegs ${((x.got - x.sent) / 1000).toFixed(1)} s` : '') + (x.bad ? `, Anzeige ging nicht: ${x.bad}` : ''); return li; })); };
const ready = () => { $('line').value = localStorage.getItem('klingeltest'); $('on').hidden = true; $('done').hidden = $('off').hidden = false; hint('Angemeldet. Du kannst die Seite nachher schliessen.'); };
$('on').onclick = async () => { try {
  // Zuerst fragen: Safari erlaubt die Frage nur direkt beim Antippen.
  const may = await Notification.requestPermission(); if (may !== 'granted') return hint('Mitteilungen sind nicht erlaubt (' + may + ').');
  hint('Melde an … Das kann bis zu einer Minute dauern.'); const reg = await navigator.serviceWorker.ready;
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), pub = await crypto.subtle.exportKey('raw', k.publicKey), key = await crypto.subtle.exportKey('jwk', k.privateKey);
  const before = await reg.pushManager.getSubscription(); await before?.unsubscribe();
  const s = (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pub })).toJSON();
  const about = [iphone ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Android' : 'Computer', navigator.userAgent.match(/(OS [\d_]+|Edg\/\d+|SamsungBrowser\/\d+|Firefox\/\d+|Chrome\/\d+)/g)?.pop() || '', installed ? 'installiert' : 'im Browser'].join(', ');
  localStorage.setItem('klingeltest', JSON.stringify({ about, endpoint: s.endpoint, p256dh: s.keys.p256dh, auth: s.keys.auth, priv: key.d, pub: b64(pub) })); await note(`Knopf getippt, Adresse vorher ${tail(before?.endpoint)}, jetzt ${tail(s.endpoint)}`); ready(); await draw();
} catch (e) { hint('Es ging nicht: ' + e); } };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('line').value); $('copy').textContent = 'Kopiert'; } catch { $('line').select(); } };
$('off').onclick = async () => { const reg = await navigator.serviceWorker.getRegistration('./'); await (await reg?.pushManager.getSubscription())?.unsubscribe(); await reg?.unregister(); localStorage.removeItem('klingeltest'); indexedDB.deleteDatabase('klingeltest'); $('done').hidden = $('off').hidden = true; $('log').replaceChildren(); hint('Abgemeldet. Du kannst die Seite schliessen und das Symbol löschen.'); };
if (iphone && !installed) hint('Auf dem iPhone zuerst: Teilen, «Zum Home-Bildschirm», dann das neue Symbol öffnen.');
else if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) hint('Dieser Browser kann keine Mitteilungen empfangen.');
else { await navigator.serviceWorker.register('sw.js'); navigator.serviceWorker.onmessage = draw;
  // Jedes Öffnen und Zurückkehren festhalten, damit man sieht, ab wann die Anmeldung fehlt. Android lädt eine Seite, die im Hintergrund offen blieb, nicht neu.
  const look = async (how) => { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(), was = localStorage.getItem('klingeltest'), same = was && s && JSON.parse(was).endpoint === s.endpoint;
    await note(`${how}, Erlaubnis ${Notification.permission}, Adresse ${tail(s?.endpoint)}, gemerkt ${tail(was && JSON.parse(was).endpoint)}`);
    if (same && Notification.permission === 'granted') ready(); else { $('on').hidden = false; $('done').hidden = $('off').hidden = true;
      if (was) { localStorage.removeItem('klingeltest'); hint(`Die Anmeldung ist verschwunden (Erlaubnis: ${Notification.permission}, Adresse: ${s ? 'neu' : 'keine'}). Bitte zuerst ein Bild machen, dann auf den Knopf tippen.`); } else if (how === 'geöffnet') hint('Tippe auf den Knopf und erlaube Mitteilungen.'); }
    await draw(); };
  await look('geöffnet'); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') look('zurückgekehrt'); }); }
