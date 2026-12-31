(function stubBrowser() {
  const store = {
    enabled: true,
    legacyCredentialsPurged: true,
  };
  globalThis.browser = {
    storage: {
      local: {
        async get(keys) {
          if (keys == null) return { ...store };
          const list = Array.isArray(keys) ? keys : [keys];
          const result = {};
          for (const key of list) {
            if (Object.prototype.hasOwnProperty.call(store, key)) result[key] = store[key];
          }
          return result;
        },
        async set(values) {
          Object.assign(store, values);
        },
        async remove(keys) {
          for (const key of Array.isArray(keys) ? keys : [keys]) {
            delete store[key];
          }
        },
      },
    },
    runtime: {
      async sendMessage(message) {
        if (message?.type === "campus-sso:purge-legacy-credentials") {
          store.legacyCredentialsPurged = true;
          return { ok: true, purged: true, removedLocal: false, removedKeychain: false };
        }
        return { ok: true };
      },
    },
    tabs: {
      async create() {
        return {};
      },
    },
  };
})();
