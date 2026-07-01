// AutoApply AI — Chrome Extension Popup Script

document.addEventListener("DOMContentLoaded", () => {
  const urlEl = document.getElementById("current-url");
  const fieldInfoEl = document.getElementById("field-info");
  const fieldCountEl = document.getElementById("field-count");
  const fillableCountEl = document.getElementById("fillable-count");
  const progressBar = document.getElementById("progress-bar");
  const fillBtn = document.getElementById("fill-btn");
  const openAppBtn = document.getElementById("open-app-btn");

  // Get current tab URL
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (tab && tab.url) {
      const url = new URL(tab.url);
      urlEl.textContent = url.hostname + url.pathname.slice(0, 30);

      // Send message to content script to detect fields
      chrome.tabs.sendMessage(tab.id, { action: "detectFields" }, (response) => {
        if (chrome.runtime.lastError || !response) {
          urlEl.textContent = "No form detected on this page";
          return;
        }

        const { fieldCount, fillableCount } = response;

        if (fieldCount > 0) {
          fieldInfoEl.style.display = "block";
          fieldCountEl.textContent = fieldCount;
          fillableCountEl.textContent = fillableCount;
          progressBar.style.width = `${Math.round((fillableCount / fieldCount) * 100)}%`;
          fillBtn.disabled = false;
        } else {
          urlEl.textContent = "No form fields found";
        }
      });
    }
  });

  // Fill button
  fillBtn.addEventListener("click", () => {
    fillBtn.disabled = true;
    fillBtn.innerHTML = '<span style="display:inline-block;width:16px;height:16px;border:2px solid #1A3A5C;border-top-color:#00C2FF;border-radius:50%;animation:spin 0.8s linear infinite"></span> Filling...';

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, { action: "fillForm" }, (response) => {
        if (response && response.success) {
          fillBtn.innerHTML = "✅ Form Filled!";
          fillBtn.style.background = "rgba(0, 229, 160, 0.2)";
          fillBtn.style.color = "#00E5A0";
          fillBtn.style.border = "1px solid rgba(0, 229, 160, 0.3)";
        } else {
          fillBtn.innerHTML = "❌ Fill Failed — Try Web App";
          fillBtn.disabled = false;
        }
      });
    });
  });

  // Open app button
  openAppBtn.addEventListener("click", () => {
    chrome.tabs.create({ url: "http://localhost:3000/agent" });
  });
});
