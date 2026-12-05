(() => {
  'use strict';
  const key = 'kr2melo.hidrometro.v1';
  const database = 'kr2melo-offline-v5332';
  const stores = ['readingOps', 'snapshots'];
  function open(name, version, upgrade) {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(name, version);
      let blocked = false;
      req.onupgradeneeded = () => upgrade(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => { blocked = true; reject(new Error('Feche as outras abas do KR2MELO e tente novamente.')); };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => db.close();
        if (blocked) db.close(); else resolve(db);
      };
    });
  }
  function openOffline() {
    return open(database, 2, db => {
      if (!db.objectStoreNames.contains('readingOps')) {
        const ops = db.createObjectStore('readingOps', { keyPath: 'id' });
        ops.createIndex('status', 'status');
        ops.createIndex('blockMonth', ['blockId','month']);
      }
      if (!db.objectStoreNames.contains('snapshots')) db.createObjectStore('snapshots', { keyPath: 'id' });
    });
  }
  function transaction(db, names, mode, body) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(names, mode);
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error || new Error('Operação de armazenamento interrompida.'));
      try { body(tx); } catch (e) { tx.abort(); reject(e); }
    }).finally(() => db.close());
  }
  async function checkpoint(raw) {
    if (raw === null) return;
    try {
      const db = await open('kr2melo-restore', 1, db => db.createObjectStore('copies'));
      await transaction(db, ['copies'], 'readwrite', tx => tx.objectStore('copies').put(raw, 'previous'));
    } catch (e) { throw new Error('Falha ao preservar a base anterior. Exporte o BKP atual e confira o espaço disponível. ' + e.message); }
    if (localStorage.getItem(key) !== raw) throw new Error('A base mudou durante a importação. Confira os dados e tente novamente.');
  }
  async function previous() {
    const db = await open('kr2melo-restore', 1, db => db.createObjectStore('copies'));
    let req;
    await transaction(db, ['copies'], 'readonly', tx => { req = tx.objectStore('copies').get('previous'); });
    if (!req.result) throw new Error('Ainda não existe cópia anterior neste navegador.');
    return req.result;
  }
  async function exportOffline() {
    const db = await openOffline(), requests = {};
    await transaction(db, stores, 'readonly', tx => {
      for (const name of stores) requests[name] = tx.objectStore(name).getAll();
    });
    return { database, stores: Object.fromEntries(stores.map(name => [name, requests[name].result])) };
  }
  // Full recovery is restricted to a fresh operational profile. Never merge live queues.
  async function restoreTotal(file, assertCurrent) {
    const archive = file.offlineIndexedDB;
    if (file.schema !== 2 || archive?.database !== database || !archive.stores ||
        !file.localStorage || typeof file.localStorage !== 'object' || Array.isArray(file.localStorage))
      throw new Error('Arquivo total incompleto. Para recuperar apenas o cadastro, use um BKP comum.');
    const data = new Map();
    for (const [k, v] of Object.entries(file.localStorage)) {
      if (k !== key && !k.startsWith(key + '.')) throw new Error('Chave externa ao KR2MELO no arquivo.');
      if (typeof v !== 'string') throw new Error('Valor local inválido no arquivo.');
      data.set(k, v);
    }
    data.set(key, JSON.stringify(window.KR2Backup.validate(file)));
    const rows = stores.map(name => archive.stores[name] ?? []);
    if (Object.keys(archive.stores).some(name => !stores.includes(name)) ||
        rows.some(items => !Array.isArray(items) || items.some(item => !item || typeof item.id !== 'string' || !item.id)))
      throw new Error('Fila offline inválida.');
    const empty = () => {
      assertCurrent();
      for (let i=0; i<localStorage.length; i++) {
        const k=localStorage.key(i);
        if (k === key || k?.startsWith(key+'.')) throw new Error('Para recuperar o BKP total, abra um perfil novo do navegador, sem base nem fila local.');
      }
    };
    empty();
    const db = await openOffline(), written = [];
    let failure;
    try {
      await transaction(db, stores, 'readwrite', tx => {
        let pending = stores.length;
        for (const name of stores) {
          const count = tx.objectStore(name).count();
          count.onsuccess = () => {
            try {
              if (count.result) throw new Error('Este perfil contém registros offline. Use um perfil novo.');
              if (--pending) return;
              empty();
              stores.forEach((store, i) => { for (const row of rows[i]) tx.objectStore(store).add(row); });
              for (const [k,v] of data) { localStorage.setItem(k,v); written.push(k); }
            } catch (e) { failure=e; tx.abort(); }
          };
        }
      });
    } catch (e) {
      for (const k of written) if (localStorage.getItem(k) === data.get(k)) localStorage.removeItem(k);
      throw failure || e;
    }
  }
  window.KR2Storage = { checkpoint, previous, openOffline, exportOffline, restoreTotal };
})();
