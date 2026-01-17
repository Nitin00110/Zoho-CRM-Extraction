chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type !== "SAVE_DATA") return;

  chrome.storage.local.get(["zoho_data"], (res) => {
    const db = res.zoho_data || {
      leads: [],
      contacts: [],
      accounts: [],
      deals: [],
      tasks: [],
      lastSync: 0
    };

    const incoming = message.records || [];
    const module = message.module;
    const map = new Map(db[module].map(r => [r.id, r]));
    incoming.forEach(r => map.set(r.id, r));

    db[module] = Array.from(map.values());
    db.lastSync = Date.now();

    chrome.storage.local.set({ zoho_data: db }, () => {
      sendResponse({ status: "ok" });
    });
  });

  return true;
});
