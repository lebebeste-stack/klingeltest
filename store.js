// Eigener Speicher «klingeltest», damit nichts anderes auf dieser Adresse berührt wird.
self.box = (mode, f) => new Promise((yes, no) => { const o = indexedDB.open('klingeltest', 1); o.onupgradeneeded = () => o.result.createObjectStore('log', { autoIncrement: true }); o.onerror = () => no(o.error);
  o.onsuccess = () => { const t = o.result.transaction('log', mode), r = f(t.objectStore('log')); t.oncomplete = () => { o.result.close(); yes(r.result); }; t.onerror = () => no(t.error); }; });
