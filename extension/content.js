// AutoApply AI — Content Script
// Runs on every page to detect and fill form fields

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === "detectFields") {
    const fields = detectFormFields();
    getStoredProfileAsync().then((profile) => {
      const fillable = countFillable(fields, profile);
      sendResponse({
        fieldCount: fields.length,
        fillableCount: fillable,
        fields: fields.slice(0, 20),
      });
    });
    return true; // Keep channel open for async
  }

  if (message.action === "fillForm") {
    fillFormFields().then((result) => sendResponse(result));
    return true; // Keep channel open for async response
  }

  return true; // Keep message channel open for async
});

function detectFormFields() {
  const inputs = document.querySelectorAll(
    'input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]), select, textarea'
  );

  return Array.from(inputs).map((el, idx) => {
    let label = "";
    if (el.id) {
      const lbl = document.querySelector(`label[for="${el.id}"]`);
      if (lbl) label = lbl.innerText.trim();
    }
    if (!label && el.closest("label")) {
      label = el.closest("label").innerText.trim();
    }
    if (!label) label = el.getAttribute("aria-label") || el.placeholder || el.name || el.id || `Field_${idx}`;

    return {
      index: idx,
      tag: el.tagName.toLowerCase(),
      type: el.type || "text",
      name: el.name || "",
      id: el.id || "",
      label: label,
      required: el.required || false,
      value: el.value || "",
    };
  }).filter((el) => {
    const domEl = document.querySelectorAll(
      'input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]), select, textarea'
    )[el.index];
    if (!domEl) return false;
    const rect = domEl.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

function getStoredProfile() {
  try {
    // Try localStorage first (same-origin)
    const data = localStorage.getItem("autoapply_profile") || localStorage.getItem("userProfile");
    if (data) return JSON.parse(data);
  } catch {}
  return {};
}

// Async version that also checks chrome.storage.local
function getStoredProfileAsync() {
  return new Promise((resolve) => {
    const local = getStoredProfile();
    if (local && Object.keys(local).length > 0) {
      resolve(local);
      return;
    }
    // Fallback: chrome.storage.local (shared across all origins)
    chrome.storage.local.get("userProfile", (result) => {
      resolve(result.userProfile || {});
    });
  });
}

// Simple field variant matching
const VARIANTS = {
  full_name: ["name", "full name", "applicant name", "student name", "candidate name", "नाम"],
  email: ["email", "e-mail", "ईमेल"],
  phone: ["phone", "mobile", "contact", "मोबाइल"],
  dob: ["date of birth", "dob", "birth date", "जन्म"],
  gender: ["gender", "sex", "लिंग"],
  father_name: ["father", "पिता"],
  state: ["state", "राज्य"],
  district: ["district", "जिला"],
  pincode: ["pin", "pincode", "postal", "पिन"],
  address: ["address", "पता"],
  category: ["category", "caste", "वर्ग"],
};

function matchField(label) {
  const lower = label.toLowerCase();
  for (const [key, variants] of Object.entries(VARIANTS)) {
    if (variants.some((v) => lower.includes(v))) return key;
  }
  return null;
}

function countFillable(fields, profile) {
  let count = 0;
  for (const field of fields) {
    const key = matchField(field.label);
    if (key && profile[key]) count++;
  }
  return count;
}

async function fillFormFields() {
  const profile = await getStoredProfileAsync();
  if (!profile || Object.keys(profile).length === 0) {
    return { success: false, error: "No profile data. Set up profile in AutoApply AI web app." };
  }

  const fields = detectFormFields();
  let filledCount = 0;

  for (const field of fields) {
    const key = matchField(field.label);
    if (!key || !profile[key]) continue;

    const selector = field.id ? `#${field.id}` : field.name ? `[name="${field.name}"]` : null;
    if (!selector) continue;

    const el = document.querySelector(selector);
    if (!el) continue;

    try {
      if (field.tag === "select") {
        const value = profile[key];
        const options = Array.from(el.options);
        const match = options.find((o) => o.text.toLowerCase().includes(value.toLowerCase()));
        if (match) {
          el.value = match.value;
          el.dispatchEvent(new Event("change", { bubbles: true }));
          filledCount++;
        }
      } else {
        el.value = profile[key];
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        filledCount++;
      }

      // Visual highlight
      el.style.border = "2px solid #00E5A0";
      el.style.backgroundColor = "rgba(0, 229, 160, 0.05)";
    } catch (e) {
      console.warn(`AutoApply: Could not fill ${field.label}:`, e);
    }
  }

  return { success: filledCount > 0, filled: filledCount, total: fields.length };
}
