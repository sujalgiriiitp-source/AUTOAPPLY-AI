// AutoApply AI — Background Service Worker
// Handles API communication and storage

const API_URL = "http://localhost:3001";

chrome.runtime.onInstalled.addListener(() => {
  console.log("🤖 AutoApply AI Extension installed");
});

// Handle messages from popup or content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "callAgent") {
    fetch(`${API_URL}/agent/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message.data),
    })
      .then((r) => r.json())
      .then((data) => sendResponse({ success: true, data }))
      .catch((err) => sendResponse({ success: false, error: err.message }));

    return true; // Keep channel open for async
  }
});
