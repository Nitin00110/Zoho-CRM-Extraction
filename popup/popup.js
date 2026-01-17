const extractBtn = document.getElementById("extractBtn");
const exportJsonBtn = document.getElementById("exportJson");
const exportCsvBtn = document.getElementById("exportCsv");
const output = document.getElementById("output");

let lastExtractedModule = null;

/* EXTRACT CURRENT MODULE */
extractBtn.onclick = async () => {
  output.textContent = " Extraction triggered…";

  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  chrome.tabs.sendMessage(tab.id, { type: "EXTRACT_DATA" });
};

/*LISTEN FOR EXTRACTION RESULT */
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "EXTRACT_RESULT") {
    lastExtractedModule = msg.module;
    output.textContent =
      ` Extracted ${msg.count} records from ${msg.module}`;
  }
});

/*EXPORT JSON (ALL MODULES) */
exportJsonBtn.onclick = () => {
  chrome.storage.local.get("zoho_data", (res) => {
    if (!res.zoho_data) {
      output.textContent = " No data to export";
      return;
    }

    const blob = new Blob(
      [JSON.stringify(res.zoho_data, null, 2)],
      { type: "application/json" }
    );

    download(blob, "zoho_data.json");
  });
};

/* EXPORT CSV (LAST EXTRACTED MODULE) */
exportCsvBtn.onclick = () => {
  if (!lastExtractedModule) {
    output.textContent = " Extract a module first";
    return;
  }

  chrome.storage.local.get("zoho_data", (res) => {
    const records = res.zoho_data?.[lastExtractedModule];

    if (!records || !records.length) {
      output.textContent = " No records to export";
      return;
    }

    const headers = Object.keys(records[0]);

    const csvRows = [
      headers.join(","),
      ...records.map(record =>
        headers.map(h =>
          `"${(record[h] ?? "").toString().replace(/"/g, '""')}"`
        ).join(",")
      )
    ];

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv"
    });

    download(blob, `${lastExtractedModule}.csv`);
  });
};

/* DOWNLOAD HELPER */
function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
