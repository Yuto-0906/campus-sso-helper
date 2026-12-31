(function stubBrowser() {
  const store = {
    enabled: true,
    userId: "",
  };
  let hasPassword = false;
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
        if (message?.type === "campus-sso:credentials") {
          if (message.action === "status") {
            return { ok: true, hasPassword, userId: store.userId, enabled: store.enabled };
          }
          if (message.action === "save") {
            store.enabled = Boolean(message.enabled);
            store.userId = (message.userId || "").trim();
            if (message.password) hasPassword = true;
            if (!store.userId && !message.password) hasPassword = false;
            return { ok: true, hasPassword, userId: store.userId, enabled: store.enabled };
          }
          if (message.action === "clear") {
            store.userId = "";
            hasPassword = false;
            return { ok: true, hasPassword: false, userId: "" };
          }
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
