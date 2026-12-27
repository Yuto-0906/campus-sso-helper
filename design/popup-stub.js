// 描画確認用。Safari機能拡張のAPIを，保存済みの架空データで置き換える。
{
  const stored = { userId: 'sample@example.com', enabled: true, hasPassword: true };
  const reply = async () => ({ ok: true, success: true, ...stored });
  const area = { get: async () => stored, set: async () => {}, remove: async () => {} };
  globalThis.browser = globalThis.chrome = {
    storage: { local: area, sync: area, onChanged: { addListener() {} } },
    runtime: { sendMessage: reply, sendNativeMessage: reply, onMessage: { addListener() {} } },
    tabs: { create: async () => {}, query: async () => [] },
  };
}
