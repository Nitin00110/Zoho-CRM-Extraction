/* SHADOW DOM STATUS INDICATOR */

let extractorUI = null;

function createStatusUI() {
  if (extractorUI) return extractorUI;

  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.bottom = "20px";
  host.style.right = "20px";
  host.style.zIndex = "999999";

  const shadow = host.attachShadow({ mode: "open" });

  shadow.innerHTML = `
    <style>
      .box {
        font-family: system-ui, sans-serif;
        background: #111;
        color: #fff;
        padding: 12px 14px;
        border-radius: 8px;
        min-width: 220px;
        box-shadow: 0 4px 14px rgba(0,0,0,0.3);
      }
      .title {
        font-weight: 600;
        margin-bottom: 6px;
      }
      .status {
        font-size: 13px;
        margin-top: 4px;
      }
      .success { color: #4ade80; }
      .error { color: #f87171; }
      .progress { color: #facc15; }
    </style>

    <div class="box">
      <div class="title">Zoho CRM Extractor</div>
      <div class="status progress">Initializing…</div>
    </div>
  `;

  document.body.appendChild(host);
  extractorUI = { host, shadow };
  return extractorUI;
}

function updateStatus(text, type = "progress") {
  const ui = createStatusUI();
  const statusEl = ui.shadow.querySelector(".status");
  statusEl.textContent = text;
  statusEl.className = `status ${type}`;
}

function removeStatusUI(delay = 2000) {
  if (!extractorUI) return;
  setTimeout(() => {
    extractorUI.host.remove();
    extractorUI = null;
  }, delay);
}

(() => {
  if (window.top !== window.self) return;

  console.log(" Zoho content script active");

  /* ---------------- Module Detection ---------------- */
  function detectModule() {
    const u = location.href.toLowerCase();
    if (u.includes("/tab/leads")) return "leads";
    if (u.includes("/tab/contacts")) return "contacts";
    if (u.includes("/tab/accounts")) return "accounts";
    if (u.includes("/tab/deals")) return "deals";
    if (u.includes("/tab/tasks")) return "tasks";
    return null;
  }

  function extractContacts() {
  const contacts = [];

  const links = document.querySelectorAll(
    'a[href*="/crm/org"][href*="/Contacts/"]'
  );

  links.forEach((link, i) => {
    const text = link.closest('[role="row"]')?.innerText;
    if (!text) return;

    const lines = text
      .split("\n")
      .map(l => l.trim())
      .filter(Boolean);

    const contact = {
      id: Date.now() + "_" + i,
      name: lines[0] || "",
      account: lines[1] || "",
      email: lines.find(l => l.includes("@")) || "",
      phone: lines.find(l => /\d{3}-\d{3}-\d{4}/.test(l)) || "",
      owner: lines[lines.length - 1] || ""
    };

    if (contact.name) contacts.push(contact);
  });

  return contacts;
}

function extractAccounts() {
  const accounts = [];

  const links = document.querySelectorAll(
    'a[href*="/crm/org"][href*="/Accounts/"]'
  );

  links.forEach((link, i) => {
    const text = link.closest('[role="row"]')?.innerText;
    if (!text) return;

    const lines = text
      .split("\n")
      .map(l => l.trim())
      .filter(Boolean);

    const account = {
      id: Date.now() + "_" + i,
      name: lines[0] || "",
      website: lines.find(l => l.includes("http")) || "",
      phone: lines.find(l => /\d{3}-\d{3}-\d{4}/.test(l)) || "",
      owner: lines[lines.length - 1] || ""
    };

    if (account.name) accounts.push(account);
  });

  return accounts;
}

function extractDeals() {
  const deals = [];

  const links = document.querySelectorAll(
    'a[href*="/crm/org"][href*="/Deals/"]'
  );

  links.forEach((link, i) => {
    const text = link.closest('[role="row"]')?.innerText;
    if (!text) return;

    const lines = text
      .split("\n")
      .map(l => l.trim())
      .filter(Boolean);

    const deal = {
      id: Date.now() + "_" + i,
      name: lines[0] || "",
      amount: lines.find(l => l.includes("₹") || l.includes("$")) || "",
      stage: lines.find(l =>
        ["Qualification", "Negotiation", "Proposal", "Closed Won", "Closed Lost"]
          .includes(l)
      ) || "",
      pipeline: "Default",
      owner: lines[lines.length - 1] || ""
    };

    if (deal.name) deals.push(deal);
  });

  return deals;
}

function extractTasks() {
  const tasks = [];

  const rows = document.querySelectorAll('[role="row"]');

  rows.forEach((row, i) => {
    const text = row.innerText;
    if (!text) return;

    const lines = text
      .split("\n")
      .map(l => l.trim())
      .filter(Boolean);

    if (!lines.length) return;

    const task = {
      id: Date.now() + "_" + i,
      subject: lines[0] || "",
      due: lines.find(l => /\d{2}\/\d{2}\/\d{4}/.test(l)) || "",
      status: lines.find(l =>
        ["Open", "Completed", "Deferred"].includes(l)
      ) || "",
      assignee: lines[lines.length - 1] || ""
    };

    if (task.subject) tasks.push(task);
  });

  return tasks;
}


  /* ---------------- Lead Extraction (Virtual DOM Safe) ---------------- */
function extractLeads() {
  const leads = [];

  const nameLinks = document.querySelectorAll(
    'a[href*="/crm/org"][href*="/Leads/"]'
  );

  nameLinks.forEach((link, i) => {
    const text = link.closest('[role="row"]')?.innerText;
    if (!text) return;

    if (
      text.includes("Mass") ||
      text.includes("Drafts") ||
      text.includes("Approve") ||
      text.includes("Edit") ||
      text.includes("Custom View")
    ) return;

    const lines = text
      .split("\n")
      .map(l => l.trim())
      .filter(Boolean);

    const lead = {
      id: Date.now() + "_" + i,
      name: lines[0] || "",
      company: lines[1] || "",
      email: lines.find(l => l.includes("@")) || "",
      phone: lines.find(l => l.match(/\d{3}-\d{3}-\d{4}/)) || "",
      source: lines.find(l =>
        ["Cold Call", "Advertisement", "Online Store", "Partner", "Web Download"].includes(l)
      ) || "",
      owner: lines[lines.length - 1] || ""
    };

    if (lead.name) leads.push(lead);
  });

  return leads;
}



  /* ---------------- Message Listener ---------------- */
  chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type !== "EXTRACT_DATA") return;

  const module = detectModule();

  if (!module) {
    updateStatus("Unsupported module ", "error");
    removeStatusUI();
    return;
  }

  updateStatus(`Module: ${module} — Extracting… `, "progress");

  let records = [];

  try {
    switch (module) {
  case "leads":
    records = extractLeads();
    break;
  case "contacts":
    records = extractContacts();
    break;
  case "accounts":
    records = extractAccounts();
    break;
  case "deals":
    records = extractDeals();
    break;
  case "tasks":
    records = extractTasks();
    break;
  default:
    updateStatus("Unsupported module ", "error");
    removeStatusUI();
    return;
  }
  


    chrome.runtime.sendMessage({
      type: "SAVE_DATA",
      module,
      records
    });

    chrome.runtime.sendMessage({
      type: "EXTRACT_RESULT",
      module,
      count: records.length
    });



    updateStatus(`Completed  (${records.length} records)`, "success");
    removeStatusUI();

  } catch (err) {
    console.error(err);
    updateStatus("Extraction failed ", "error");
    removeStatusUI();
  }
});

})();
