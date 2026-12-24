/**
 * ApnaSuhil Chat v3.0 — Offline-First IndexedDB Storage Engine
 * Stores: kv, users, groups, messages, outbox, calls, statuses
 */
(function (global) {
  "use strict";

  const DB_NAME = "apnasuhil_chat_db_v3";
  const DB_VERSION = 1;
  const STORES = ["kv", "users", "groups", "messages", "outbox", "calls", "statuses"];

  let dbPromise = null;
  const memFallback = { kv: {}, users: {}, groups: {}, messages: {}, outbox: {}, calls: {}, statuses: {} };
  let usingFallback = false;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (!global.indexedDB) { usingFallback = true; resolve(null); return; }
      let finished = false;
      const done = (val) => { if (!finished) { finished = true; clearTimeout(timer); resolve(val); } };
      const timer = setTimeout(() => { usingFallback = true; done(null); }, 2500);
      try {
        const req = global.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains("kv")) db.createObjectStore("kv", { keyPath: "key" });
          if (!db.objectStoreNames.contains("users")) db.createObjectStore("users", { keyPath: "userId" });
          if (!db.objectStoreNames.contains("groups")) db.createObjectStore("groups", { keyPath: "groupId" });
          if (!db.objectStoreNames.contains("messages")) {
            const ms = db.createObjectStore("messages", { keyPath: "msgId" });
            ms.createIndex("chatKey", "chatKey", { unique: false });
          }
          if (!db.objectStoreNames.contains("outbox")) db.createObjectStore("outbox", { keyPath: "clientMsgId" });
          if (!db.objectStoreNames.contains("calls")) db.createObjectStore("calls", { keyPath: "callId" });
          if (!db.objectStoreNames.contains("statuses")) db.createObjectStore("statuses", { keyPath: "statusId" });
        };
        req.onsuccess = (ev) => done(ev.target.result);
        req.onerror = () => { usingFallback = true; done(null); };
        req.onblocked = () => { usingFallback = true; done(null); };
      } catch (_) {
        usingFallback = true;
        done(null);
      }
    });
    return dbPromise;
  }

  function keyField(store) {
    return {
      kv: "key", users: "userId", groups: "groupId",
      messages: "msgId", outbox: "clientMsgId", calls: "callId", statuses: "statusId"
    }[store] || "id";
  }

  function runTx(storeName, mode, fn) {
    return openDB().then((db) => {
      if (!db || usingFallback) return fn(null);
      return new Promise((resolve, reject) => {
        try {
          const tx = db.transaction(storeName, mode);
          const store = tx.objectStore(storeName);
          const res = fn(store);
          tx.oncomplete = () => resolve(res);
          tx.onerror = () => reject(tx.error || new Error("IDB tx error"));
          tx.onabort = () => reject(tx.error || new Error("IDB tx aborted"));
        } catch (err) { reject(err); }
      });
    });
  }

  async function getAll(storeName) {
    return runTx(storeName, "readonly", (store) => {
      if (!store) return Object.values(memFallback[storeName] || {});
      return new Promise((resolve) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
    }).catch(() => Object.values(memFallback[storeName] || {}));
  }

  async function putMany(storeName, items) {
    if (!Array.isArray(items) || !items.length) return;
    const kf = keyField(storeName);
    return runTx(storeName, "readwrite", (store) => {
      if (!store) {
        items.forEach((it) => { if (it && it[kf] !== undefined) memFallback[storeName][it[kf]] = it; });
        return;
      }
      items.forEach((it) => { if (it && it[kf] !== undefined) store.put(it); });
    }).catch(() => {
      items.forEach((it) => { if (it && it[kf] !== undefined) memFallback[storeName][it[kf]] = it; });
    });
  }

  async function putOne(storeName, item) { return putMany(storeName, [item]); }

  async function removeOne(storeName, key) {
    return runTx(storeName, "readwrite", (store) => {
      if (!store) { delete memFallback[storeName][key]; return; }
      store.delete(key);
    }).catch(() => { delete memFallback[storeName][key]; });
  }

  async function clearStore(storeName) {
    return runTx(storeName, "readwrite", (store) => {
      if (!store) { memFallback[storeName] = {}; return; }
      store.clear();
    }).catch(() => { memFallback[storeName] = {}; });
  }

  async function kvGet(key, fallback = null) {
    return runTx("kv", "readonly", (store) => {
      if (!store) {
        if (key in memFallback.kv) return memFallback.kv[key].value;
        try { const r = localStorage.getItem("asc3_kv_" + key); return r ? JSON.parse(r) : fallback; } catch (_) { return fallback; }
      }
      return new Promise((resolve) => {
        const req = store.get(key);
        req.onsuccess = () => resolve(req.result ? req.result.value : fallback);
        req.onerror = () => resolve(fallback);
      });
    }).catch(() => fallback);
  }

  async function kvSet(key, value) {
    return runTx("kv", "readwrite", (store) => {
      if (!store) {
        memFallback.kv[key] = { key, value };
        try {
          if (typeof value === "string" && value.length > 200000) return;
          localStorage.setItem("asc3_kv_" + key, JSON.stringify(value));
        } catch (_) {}
        return;
      }
      store.put({ key, value });
    }).catch(() => { memFallback.kv[key] = { key, value }; });
  }

  async function kvDel(key) {
    return runTx("kv", "readwrite", (store) => {
      if (!store) {
        delete memFallback.kv[key];
        try { localStorage.removeItem("asc3_kv_" + key); } catch (_) {}
        return;
      }
      store.delete(key);
    }).catch(() => {});
  }

  async function clearUserData() {
    for (const s of STORES) {
      if (s === "kv") continue;
      await clearStore(s);
    }
    await kvDel("lastSyncTime");
    await kvDel("drafts");
    await kvDel("chatMeta");
    await kvDel("deletedLocal");
  }

  global.ChatDB = {
    openDB, getAll, putMany, putOne, removeOne, clearStore,
    kvGet, kvSet, kvDel, clearUserData
  };
})(window);
