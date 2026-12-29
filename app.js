(() => {
  const STORAGE_KEY = "fuellog_india_entries_v1";
  const CITY_KEY = "fuellog_india_city_v1";
  const GEMINI_KEY_STORAGE = "fuellog_gemini_api_key_v1";

  // Known short GNO -> full Indian registration number mapping
  const VEHICLE_NO_MAP = {
    "6342": "CG06HD6342",
    "0714": "CG07CB0714",
    "0906": "CG09B0906",
    "9729": "CG07C9729",
    "1816": "CG06HA1816",
    "2621": "CG06HA2621",
    "1933": "CG06GY1933",
    "5039": "CG06HA5039",
    "8246": "CG04JC8246",
    "0129": "CG04JE0129",
    "2856": "CG08L2856",
    "0127": "CG04JE0127",
    "0681": "CG08L0681",
    "2657": "CG08B2657",
    "9665": "CG04HT9665",
    "9707": "CG04JC9707",
  };

  // Indicative Indian city reference rates (₹/L). Chhattisgarh (CG) set as default.
  const INDIAN_CITY_RATES = {
    "Raipur (CG)": { petrol: 108.50, diesel: 101.45 },
    "Bilaspur (CG)": { petrol: 108.40, diesel: 101.85 },
    "Durg / Bhilai (CG)": { petrol: 108.45, diesel: 101.50 },
    "Korba (CG)": { petrol: 108.70, diesel: 101.75 },
    "Raigarh (CG)": { petrol: 108.65, diesel: 101.65 },
    "Jagdalpur (CG)": { petrol: 109.10, diesel: 102.10 },
    "Ambikapur (CG)": { petrol: 108.90, diesel: 101.95 },
    "New Delhi": { petrol: 94.77, diesel: 87.67 },
    "Mumbai": { petrol: 103.50, diesel: 90.03 },
    "Bengaluru": { petrol: 102.92, diesel: 88.99 },
    "Chennai": { petrol: 100.80, diesel: 92.39 },
    "Kolkata": { petrol: 105.01, diesel: 91.82 },
    "Hyderabad": { petrol: 107.46, diesel: 95.70 },
    "Pune": { petrol: 104.06, diesel: 90.59 },
    "Ahmedabad": { petrol: 94.49, diesel: 90.17 },
    "Jaipur": { petrol: 104.72, diesel: 90.21 },
    "Lucknow": { petrol: 94.69, diesel: 87.81 },
  };

  // DOM Elements
  const syncPill = document.getElementById("syncPill");
  const citySelect = document.getElementById("citySelect");
  const aiSettingsBtn = document.getElementById("aiSettingsBtn");
  const openPrintBtn = document.getElementById("openPrintBtn");
  const exportCsvBtn = document.getElementById("exportCsvBtn");

  // Petrol pump pages & navigation
  const pumpTabs = document.getElementById("pumpTabs");
  const addPumpBtn = document.getElementById("addPumpBtn");
  const activePumpBanner = document.getElementById("activePumpBanner");
  const activePumpTitle = document.getElementById("activePumpTitle");
  const activePumpMeta = document.getElementById("activePumpMeta");
  const activePumpUrl = document.getElementById("activePumpUrl");
  const activePumpLitres = document.getElementById("activePumpLitres");
  const activePumpAmount = document.getElementById("activePumpAmount");
  const activePumpPaid = document.getElementById("activePumpPaid");
  const activePumpBalance = document.getElementById("activePumpBalance");
  const activePumpRate = document.getElementById("activePumpRate");
  const pumpSummarySection = document.getElementById("pumpSummarySection");
  const pumpCountBadge = document.getElementById("pumpCountBadge");
  const pumpSummaryBody = document.getElementById("pumpSummaryBody");
  const pumpSummaryFoot = document.getElementById("pumpSummaryFoot");
  const pumpSummaryEmpty = document.getElementById("pumpSummaryEmpty");

  // Handwritten register scanner
  const registerInput = document.getElementById("registerInput");
  const registerStatus = document.getElementById("registerStatus");
  const registerStatusText = document.getElementById("registerStatusText");
  const registerReviewWrap = document.getElementById("registerReviewWrap");
  const registerStationInput = document.getElementById("registerStationInput");
  const registerRowSummary = document.getElementById("registerRowSummary");
  const registerReviewBody = document.getElementById("registerReviewBody");
  const toggleAllRowsBtn = document.getElementById("toggleAllRowsBtn");
  const importRowsBtn = document.getElementById("importRowsBtn");
  const cancelReviewBtn = document.getElementById("cancelReviewBtn");

  // Single receipt scanner
  const dropZone = document.getElementById("dropZone");
  const receiptInput = document.getElementById("receiptInput");
  const dropPrompt = document.getElementById("dropPrompt");
  const previewWrap = document.getElementById("previewWrap");
  const receiptPreview = document.getElementById("receiptPreview");
  const clearImageBtn = document.getElementById("clearImageBtn");
  const ocrStatus = document.getElementById("ocrStatus");
  const ocrStatusText = document.getElementById("ocrStatusText");
  const ocrPercent = document.getElementById("ocrPercent");
  const ocrProgressFill = document.getElementById("ocrProgressFill");
  const rawOcrText = document.getElementById("rawOcrText");
  const rawOcrBox = document.getElementById("rawOcrBox");

  // Form
  const fuelForm = document.getElementById("fuelForm");
  const purchaseDate = document.getElementById("purchaseDate");
  const rateInput = document.getElementById("rateInput");
  const litresInput = document.getElementById("litresInput");
  const amountInput = document.getElementById("amountInput");
  const rateAlert = document.getElementById("rateAlert");
  const vehicleFields = document.getElementById("vehicleFields");
  const vehicleNumberInput = document.getElementById("vehicleNumberInput");
  const vehicleSuggestions = document.getElementById("vehicleSuggestions");
  const odometerInput = document.getElementById("odometerInput");
  const mileagePreview = document.getElementById("mileagePreview");
  const boxFields = document.getElementById("boxFields");
  const boxCountInput = document.getElementById("boxCountInput");
  const boxLabelInput = document.getElementById("boxLabelInput");
  const stationInput = document.getElementById("stationInput");
  const notesInput = document.getElementById("notesInput");
  const useCityRateBtn = document.getElementById("useCityRateBtn");
  const resetFormBtn = document.getElementById("resetFormBtn");

  // KPIs
  const kpiTotalSpend = document.getElementById("kpiTotalSpend");
  const kpiEntryCount = document.getElementById("kpiEntryCount");
  const kpiTotalLitres = document.getElementById("kpiTotalLitres");
  const kpiAvgRateMeta = document.getElementById("kpiAvgRateMeta");
  const kpiPetrolSpend = document.getElementById("kpiPetrolSpend");
  const kpiPetrolLitres = document.getElementById("kpiPetrolLitres");
  const kpiDieselSpend = document.getElementById("kpiDieselSpend");
  const kpiDieselLitres = document.getElementById("kpiDieselLitres");
  const kpiFleetAvg = document.getElementById("kpiFleetAvg");
  const kpiRefHint = document.getElementById("kpiRefHint");
  const kpiBoxLitres = document.getElementById("kpiBoxLitres");
  const kpiBoxSpend = document.getElementById("kpiBoxSpend");

  // Tables
  const vehicleCountBadge = document.getElementById("vehicleCountBadge");
  const mileageTableBody = document.getElementById("mileageTableBody");
  const mileageEmptyState = document.getElementById("mileageEmptyState");

  const boxSummaryCount = document.getElementById("boxSummaryCount");
  const boxSummaryDiesel = document.getElementById("boxSummaryDiesel");
  const boxSummaryPetrol = document.getElementById("boxSummaryPetrol");
  const boxTableBody = document.getElementById("boxTableBody");
  const boxTableFoot = document.getElementById("boxTableFoot");
  const boxEmptyState = document.getElementById("boxEmptyState");

  const searchInput = document.getElementById("searchInput");
  const filterVehicle = document.getElementById("filterVehicle");
  const filterCategory = document.getElementById("filterCategory");
  const filterFuel = document.getElementById("filterFuel");
  const clearAllBtn = document.getElementById("clearAllBtn");
  const logTableBody = document.getElementById("logTableBody");
  const logTableFoot = document.getElementById("logTableFoot");
  const emptyState = document.getElementById("emptyState");

  // Modals
  const receiptModal = document.getElementById("receiptModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalImage = document.getElementById("modalImage");
  const modalTitle = document.getElementById("modalTitle");
  const closeModalBtn = document.getElementById("closeModalBtn");

  const aiModal = document.getElementById("aiModal");
  const aiModalBackdrop = document.getElementById("aiModalBackdrop");
  const closeAiModalBtn = document.getElementById("closeAiModalBtn");
  const geminiKeyInput = document.getElementById("geminiKeyInput");
  const aiEnvStatus = document.getElementById("aiEnvStatus");
  const saveAiKeyBtn = document.getElementById("saveAiKeyBtn");
  const clearAiKeyBtn = document.getElementById("clearAiKeyBtn");

  // Payments to petrol pumps
  const paymentForm = document.getElementById("paymentForm");
  const payPumpInput = document.getElementById("payPumpInput");
  const payDateInput = document.getElementById("payDateInput");
  const payAmountInput = document.getElementById("payAmountInput");
  const payModeInput = document.getElementById("payModeInput");
  const payNotesInput = document.getElementById("payNotesInput");
  const paySummaryBilled = document.getElementById("paySummaryBilled");
  const paySummaryPaid = document.getElementById("paySummaryPaid");
  const paySummaryBalance = document.getElementById("paySummaryBalance");
  const paymentTableBody = document.getElementById("paymentTableBody");
  const paymentTableFoot = document.getElementById("paymentTableFoot");
  const paymentEmptyState = document.getElementById("paymentEmptyState");

  // Print by date modal & printable area
  const printModal = document.getElementById("printModal");
  const printModalBackdrop = document.getElementById("printModalBackdrop");
  const closePrintModalBtn = document.getElementById("closePrintModalBtn");
  const cancelPrintBtn = document.getElementById("cancelPrintBtn");
  const printFromDate = document.getElementById("printFromDate");
  const printToDate = document.getElementById("printToDate");
  const printPumpSelect = document.getElementById("printPumpSelect");
  const printIncludeFuel = document.getElementById("printIncludeFuel");
  const printIncludePayments = document.getElementById("printIncludePayments");
  const printPreviewSummary = document.getElementById("printPreviewSummary");
  const runPrintBtn = document.getElementById("runPrintBtn");
  const printArea = document.getElementById("printArea");

  const toast = document.getElementById("toast");

  const CUSTOM_PUMPS_KEY = "fuellog_custom_pumps_v1";
  const PAYMENTS_STORAGE_KEY = "fuellog_india_payments_v1";
  let entries = loadLocalEntries();
  let payments = loadLocalPayments();
  let customPumps = loadCustomPumps();
  let activePump = parsePumpFromHash();
  let currentReceiptThumb = null;
  let scannedRegisterThumb = null;
  let pendingRegisterRows = [];
  let serverOnline = false;
  let serverHasEnvKey = false;
  let toastTimer = null;

  function loadCustomPumps() {
    try {
      const raw = localStorage.getItem(CUSTOM_PUMPS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveCustomPumps() {
    try {
      localStorage.setItem(CUSTOM_PUMPS_KEY, JSON.stringify(customPumps));
    } catch {}
  }

  function normalizePumpName(name) {
    return String(name || "").trim().replace(/\s+/g, " ") || "Unknown Pump";
  }

  function parsePumpFromHash() {
    const h = window.location.hash || "";
    if (h.startsWith("#pump/")) {
      return decodeURIComponent(h.slice(6)).trim() || null;
    }
    return null;
  }

  function navigateToPump(pumpName) {
    if (!pumpName) {
      window.location.hash = "#all";
    } else {
      window.location.hash = "#pump/" + encodeURIComponent(pumpName);
    }
  }

  window.addEventListener("hashchange", () => {
    activePump = parsePumpFromHash();
    syncPumpDefaults();
    render();
  });

  function syncPumpDefaults() {
    if (activePump) {
      stationInput.value = activePump;
      registerStationInput.value = activePump;
      payPumpInput.value = activePump;
    }
  }

  addPumpBtn.addEventListener("click", () => {
    const name = prompt("Enter new Petrol Pump name (e.g. Naman PP, Raipur IOCL, Highway HP):");
    const clean = name ? name.trim().replace(/\s+/g, " ") : "";
    if (!clean) return;
    if (!customPumps.some((p) => p.toLowerCase() === clean.toLowerCase())) {
      customPumps.push(clean);
      saveCustomPumps();
    }
    navigateToPump(clean);
    showToast(`Opened page for ${clean}`);
  });

  // --- Initialization ---
  initCityPicker();
  purchaseDate.value = todayISO();
  payDateInput.value = todayISO();
  syncCategoryUI();
  syncPumpDefaults();
  render();
  detectBackendAndSync();

  async function detectBackendAndSync() {
    try {
      const statusRes = await fetch("/api/status", { cache: "no-store" });
      if (!statusRes.ok) return;
      const status = await statusRes.json();
      if (status?.sharedStorage) {
        serverOnline = true;
        serverHasEnvKey = Boolean(status.hasEnvKey);
        syncPill.textContent = "Wi-Fi Shared";
        syncPill.classList.add("online");
        syncPill.title = "Synced to server.py (data.json) across all devices on Wi-Fi";

        const dataRes = await fetch("/api/entries", { cache: "no-store" });
        if (dataRes.ok) {
          const data = await dataRes.json();
          if (Array.isArray(data.entries)) {
            entries = data.entries;
            saveLocalEntries(entries);
          }
          if (Array.isArray(data.payments)) {
            payments = data.payments;
            saveLocalPayments(payments);
          }
          render();
        }
      }
    } catch {
      // Static file / http.server mode — localStorage only
      serverOnline = false;
    }
  }

  function initCityPicker() {
    Object.keys(INDIAN_CITY_RATES).forEach((city) => {
      const opt = document.createElement("option");
      opt.value = city;
      opt.textContent = city;
      citySelect.appendChild(opt);
    });
    const savedCity = localStorage.getItem(CITY_KEY);
    citySelect.value = savedCity && INDIAN_CITY_RATES[savedCity] ? savedCity : "Raipur (CG)";
    updateRefHint();
  }

  function getEntryCategory() {
    const checked = document.querySelector('input[name="entryCategory"]:checked');
    return checked ? checked.value : "vehicle";
  }

  function setEntryCategory(cat) {
    const radio = document.querySelector(`input[name="entryCategory"][value="${cat}"]`);
    if (radio) radio.checked = true;
    syncCategoryUI();
  }

  function syncCategoryUI() {
    const isBox = getEntryCategory() === "box";
    vehicleFields.classList.toggle("hidden", isBox);
    boxFields.classList.toggle("hidden", !isBox);
    updateMileagePreview();
  }

  function getSelectedFuelType() {
    const checked = document.querySelector('input[name="fuelType"]:checked');
    return checked ? checked.value : "Diesel";
  }

  function setSelectedFuelType(fuel) {
    const radio = document.querySelector(`input[name="fuelType"][value="${fuel}"]`);
    if (radio) radio.checked = true;
    checkRateDeviation();
  }

  function normalizeVehicleNo(str) {
    const clean = String(str || "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, " ");
    if (!clean) return "";
    // Direct 4-digit code match (e.g. "6342" -> "CG06HD6342")
    if (VEHICLE_NO_MAP[clean]) return VEHICLE_NO_MAP[clean];
    // Zero-padded 3-digit match (e.g. "714" -> "0714" -> "CG07CB0714")
    if (/^\d{3,4}$/.test(clean)) {
      const padded = clean.padStart(4, "0");
      if (VEHICLE_NO_MAP[padded]) return VEHICLE_NO_MAP[padded];
    }
    return clean;
  }

  function getCityRates() {
    return INDIAN_CITY_RATES[citySelect.value] || INDIAN_CITY_RATES["Raipur (CG)"];
  }

  function updateRefHint() {
    const r = getCityRates();
    kpiRefHint.textContent = `${citySelect.value}: ₹${r.petrol.toFixed(2)} / ₹${r.diesel.toFixed(2)}`;
  }

  function todayISO() {
    const d = new Date();
    const tzOffset = d.getTimezoneOffset() * 60000;
    return new Date(d - tzOffset).toISOString().slice(0, 10);
  }

  function formatINR(num) {
    return "₹" + Number(num || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function formatNumber(num, decimals = 1) {
    return Number(num || 0).toLocaleString("en-IN", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
  }

  // --- AI Settings Modal ---
  aiSettingsBtn.addEventListener("click", () => {
    geminiKeyInput.value = localStorage.getItem(GEMINI_KEY_STORAGE) || "";
    if (!serverOnline) {
      aiEnvStatus.textContent = "Note: Run `python3 server.py` (instead of `http.server`) to enable handwritten AI scanning & shared Wi-Fi storage.";
    } else if (serverHasEnvKey) {
      aiEnvStatus.textContent = "Server already has GEMINI_API_KEY configured via environment variable.";
    } else {
      aiEnvStatus.textContent = "Server connected. Save your key here to scan handwritten register pages.";
    }
    aiModal.classList.remove("hidden");
  });

  closeAiModalBtn.addEventListener("click", () => aiModal.classList.add("hidden"));
  aiModalBackdrop.addEventListener("click", () => aiModal.classList.add("hidden"));

  saveAiKeyBtn.addEventListener("click", () => {
    const k = geminiKeyInput.value.trim();
    if (!k) {
      showToast("Please paste a valid Gemini API key.");
      return;
    }
    localStorage.setItem(GEMINI_KEY_STORAGE, k);
    aiModal.classList.add("hidden");
    showToast("Gemini API key saved in this browser.");
  });

  clearAiKeyBtn.addEventListener("click", () => {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
    geminiKeyInput.value = "";
    showToast("Saved key cleared.");
  });

  // --- Handwritten Register Page Scanner ---
  registerInput.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    registerReviewWrap.classList.add("hidden");
    registerStatus.classList.remove("hidden", "error");
    registerStatusText.textContent = `Preparing "${file.name}"...`;

    try {
      // Retry backend check once in case the user clicked upload right after page load
      if (!serverOnline) {
        await detectBackendAndSync();
      }
      const apiKey = (localStorage.getItem(GEMINI_KEY_STORAGE) || "").trim();
      if (!serverOnline) {
        throw new Error("Server not detected. Run `python3 server.py` and refresh the page.");
      }
      if (!apiKey && !serverHasEnvKey) {
        aiSettingsBtn.click();
        throw new Error("Add your Gemini API key first to read handwriting.");
      }

      const dataUrl = await readFileAsDataURL(file);
      const resizedForApi = await compressImage(dataUrl, 1600, 0.85);
      scannedRegisterThumb = await compressImage(dataUrl, 720, 0.72);

      const imagePayload = resizedForApi || dataUrl;
      if (!imagePayload || !imagePayload.includes(",")) {
        throw new Error("Could not read this image format. Try JPG, PNG, or WEBP.");
      }

      registerStatusText.textContent = "Reading handwritten logbook page with Gemini AI (takes ~5–10s)...";

      const res = await fetch("/api/scan-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imagePayload, apiKey }),
      });

      const rawText = await res.text();
      let result = {};
      try {
        result = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(`Server returned unexpected response (${res.status}). Check Terminal.`);
      }
      if (!res.ok) {
        throw new Error(result.error || `Failed to scan page (${res.status})`);
      }

      const rows = Array.isArray(result.rows) ? result.rows : [];
      registerStationInput.value = activePump || result.station || "Naman PP";
      pendingRegisterRows = rows.map((r, idx) => {
        const amt = Number(r.amount) || 0;
        const ltr = Number(r.litres) || 0;
        const rawGno = String(r.vehicleNo || "").trim();
        const rawBox = String(r.boxLabel || "").trim();
        const isBox = r.category === "box" || /^(petl|petrol|diesel|dsl|box|can)\b/i.test(rawGno);
        const fuelType = /petr|petl/i.test(`${r.fuelType} ${rawGno} ${rawBox}`) ? "Petrol" : "Diesel";
        return {
          _idx: idx,
          include: amt > 0 && ltr > 0,
          date: r.date || todayISO(),
          category: isBox ? "box" : "vehicle",
          fuelType,
          vehicleNo: isBox ? "" : normalizeVehicleNo(rawGno),
          boxLabel: isBox ? (rawBox || rawGno || `${fuelType} Box`) : "",
          boxCount: Number(r.boxCount) > 0 ? Number(r.boxCount) : 1,
          amount: amt,
          litres: ltr,
          odometer: !isBox && Number(r.odometer) > 0 ? Number(r.odometer) : null,
          writtenAvg: Number(r.writtenAvg) > 0 ? Number(r.writtenAvg) : null,
          notes: String(r.notes || "").trim(),
        };
      });

      registerStatus.classList.add("hidden");
      if (!pendingRegisterRows.length) {
        registerStatus.classList.remove("hidden");
        registerStatus.classList.add("error");
        registerStatusText.textContent = "No valid rows detected. Try a clearer, well-lit photo.";
        return;
      }
      renderRegisterReview();
      registerReviewWrap.classList.remove("hidden");
      showToast(`Extracted ${pendingRegisterRows.length} rows — review & save below.`);
    } catch (err) {
      console.error(err);
      registerStatus.classList.remove("hidden");
      registerStatus.classList.add("error");
      registerStatusText.textContent = "Scan failed: " + (err.message || "Unknown error");
      showToast("Scan failed: " + (err.message || "Unknown error"));
    } finally {
      registerInput.value = "";
    }
  });

  function renderRegisterReview() {
    registerReviewBody.innerHTML = "";
    pendingRegisterRows.forEach((row, i) => {
      const rateNum = row.litres > 0 ? row.amount / row.litres : 0;
      const rate = rateNum > 0 ? rateNum.toFixed(2) : "—";
      const rateSuspicious = rateNum > 0 && (rateNum < 75 || rateNum > 130);
      const labelVal = row.category === "box" ? row.boxLabel : row.vehicleNo;
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="center"><input type="checkbox" data-ridx="${i}" data-field="include" ${row.include ? "checked" : ""} /></td>
        <td><input type="date" data-ridx="${i}" data-field="date" value="${escapeHtml(row.date)}" /></td>
        <td>
          <select data-ridx="${i}" data-field="category">
            <option value="vehicle" ${row.category === "vehicle" ? "selected" : ""}>Truck</option>
            <option value="box" ${row.category === "box" ? "selected" : ""}>Box</option>
          </select>
        </td>
        <td>
          <select data-ridx="${i}" data-field="fuelType">
            <option value="Diesel" ${row.fuelType === "Diesel" ? "selected" : ""}>Diesel</option>
            <option value="Petrol" ${row.fuelType === "Petrol" ? "selected" : ""}>Petrol</option>
          </select>
        </td>
        <td><input type="text" class="gno-input" data-ridx="${i}" data-field="label" value="${escapeHtml(labelVal)}" placeholder="${row.category === "box" ? "Box label" : "GNO"}" /></td>
        <td class="num"><input type="number" step="0.01" data-ridx="${i}" data-field="amount" value="${row.amount || ""}" /></td>
        <td class="num"><input type="number" step="0.01" data-ridx="${i}" data-field="litres" value="${row.litres || ""}" /></td>
        <td class="num ${rateSuspicious ? "rate-warn" : "muted"}" data-rate-cell="${i}" title="${rateSuspicious ? "Check Amt/Ltr — unusual Indian fuel rate" : ""}">₹${rate}${rateSuspicious ? " ⚠" : ""}</td>
        <td class="num"><input type="number" step="0.1" data-ridx="${i}" data-field="odometer" value="${row.odometer ?? ""}" ${row.category === "box" ? "disabled" : ""} /></td>
        <td class="num muted">${row.writtenAvg !== null ? row.writtenAvg.toFixed(2) : "—"}</td>
        <td><input type="text" class="notes-input" data-ridx="${i}" data-field="notes" value="${escapeHtml(row.notes)}" /></td>
      `;
      registerReviewBody.appendChild(tr);
    });
    updateReviewSummary();

    registerReviewBody.querySelectorAll("[data-ridx]").forEach((el) => {
      const ev = el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(ev, () => {
        const i = Number(el.dataset.ridx);
        const field = el.dataset.field;
        const row = pendingRegisterRows[i];
        if (!row) return;

        if (field === "include") {
          row.include = el.checked;
        } else if (field === "category") {
          row.category = el.value;
          if (row.category === "box") {
            row.boxLabel = row.boxLabel || row.vehicleNo || `${row.fuelType} Box`;
            row.vehicleNo = "";
            row.odometer = null;
          } else {
            row.vehicleNo = row.vehicleNo || row.boxLabel || "";
            row.boxLabel = "";
          }
          renderRegisterReview();
          return;
        } else if (field === "label") {
          if (row.category === "box") row.boxLabel = el.value;
          else row.vehicleNo = normalizeVehicleNo(el.value);
        } else if (field === "amount" || field === "litres" || field === "odometer") {
          row[field] = el.value === "" ? null : parseFloat(el.value);
          const rateCell = registerReviewBody.querySelector(`[data-rate-cell="${i}"]`);
          if (rateCell) {
            const rn = row.litres > 0 && row.amount > 0 ? row.amount / row.litres : 0;
            const bad = rn > 0 && (rn < 75 || rn > 130);
            rateCell.textContent = rn > 0 ? `₹${rn.toFixed(2)}${bad ? " ⚠" : ""}` : "—";
            rateCell.className = bad ? "num rate-warn" : "num muted";
          }
        } else {
          row[field] = el.value;
        }
        updateReviewSummary();
      });
    });
  }

  function updateReviewSummary() {
    const selected = pendingRegisterRows.filter((r) => r.include);
    const totalAmt = selected.reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const totalLtr = selected.reduce((s, r) => s + (Number(r.litres) || 0), 0);
    registerRowSummary.textContent = `${selected.length}/${pendingRegisterRows.length} selected · ${totalLtr.toFixed(2)} L · ${formatINR(totalAmt)}`;
    toggleAllRowsBtn.textContent = selected.length === pendingRegisterRows.length ? "Uncheck All" : "Check All";
  }

  toggleAllRowsBtn.addEventListener("click", () => {
    const allChecked = pendingRegisterRows.every((r) => r.include);
    pendingRegisterRows.forEach((r) => { r.include = !allChecked; });
    renderRegisterReview();
  });

  cancelReviewBtn.addEventListener("click", () => {
    pendingRegisterRows = [];
    scannedRegisterThumb = null;
    registerReviewWrap.classList.add("hidden");
  });

  importRowsBtn.addEventListener("click", () => {
    const selected = pendingRegisterRows.filter((r) => r.include && r.amount > 0 && r.litres > 0);
    if (!selected.length) {
      showToast("No valid rows selected to save.");
      return;
    }
    const station = normalizePumpName(registerStationInput.value || activePump || "Naman PP");
    const batch = selected.map((r) => {
      const rate = r.litres > 0 ? Number((r.amount / r.litres).toFixed(2)) : 0;
      const entry = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        category: r.category,
        date: r.date || todayISO(),
        fuelType: r.fuelType || "Diesel",
        rate,
        litres: Number(r.litres.toFixed(2)),
        amount: Number(r.amount.toFixed(2)),
        station,
        notes: r.notes || "",
        city: citySelect.value,
        receipt: scannedRegisterThumb,
      };
      if (r.category === "box") {
        entry.boxCount = r.boxCount || 1;
        entry.boxLabel = r.boxLabel || `${entry.fuelType} Box`;
      } else {
        entry.vehicleNo = normalizeVehicleNo(r.vehicleNo) || "UNASSIGNED";
        entry.odometer = r.odometer > 0 ? Number(r.odometer.toFixed(1)) : null;
        if (r.writtenAvg > 0) entry.writtenAvg = r.writtenAvg;
      }
      return entry;
    });

    entries = [...batch.reverse(), ...entries];
    saveEntries();
    render();
    pendingRegisterRows = [];
    scannedRegisterThumb = null;
    registerReviewWrap.classList.add("hidden");
    showToast(`Imported ${batch.length} entries from ${station}!`);
  });

  // --- Standard Events ---
  citySelect.addEventListener("change", () => {
    localStorage.setItem(CITY_KEY, citySelect.value);
    updateRefHint();
    checkRateDeviation();
  });

  useCityRateBtn.addEventListener("click", () => {
    const rates = getCityRates();
    const fuel = getSelectedFuelType();
    rateInput.value = (fuel === "Diesel" ? rates.diesel : rates.petrol).toFixed(2);
    autoCalculate("rate");
    showToast(`Applied ${citySelect.value} ${fuel} rate: ₹${rateInput.value}/L`);
  });

  document.querySelectorAll('input[name="entryCategory"]').forEach((el) => {
    el.addEventListener("change", syncCategoryUI);
  });

  document.querySelectorAll('input[name="fuelType"]').forEach((el) => {
    el.addEventListener("change", checkRateDeviation);
  });

  rateInput.addEventListener("input", () => autoCalculate("rate"));
  litresInput.addEventListener("input", () => autoCalculate("litres"));
  amountInput.addEventListener("input", () => autoCalculate("amount"));
  vehicleNumberInput.addEventListener("input", updateMileagePreview);
  odometerInput.addEventListener("input", updateMileagePreview);

  function autoCalculate(changed) {
    const rate = parseFloat(rateInput.value);
    const litres = parseFloat(litresInput.value);
    const amount = parseFloat(amountInput.value);

    if (changed === "rate" && rate > 0) {
      if (litres > 0) amountInput.value = (rate * litres).toFixed(2);
      else if (amount > 0) litresInput.value = (amount / rate).toFixed(2);
    } else if (changed === "litres" && litres > 0) {
      if (rate > 0) amountInput.value = (rate * litres).toFixed(2);
      else if (amount > 0) rateInput.value = (amount / litres).toFixed(2);
    } else if (changed === "amount" && amount > 0) {
      if (rate > 0) litresInput.value = (amount / rate).toFixed(2);
      else if (litres > 0) rateInput.value = (amount / litres).toFixed(2);
    }
    checkRateDeviation();
    updateMileagePreview();
  }

  function checkRateDeviation() {
    const rate = parseFloat(rateInput.value);
    if (!rate || rate <= 0) {
      rateAlert.textContent = "Enter any two values (Rate, Volume, Total) and the third auto-calculates.";
      rateAlert.classList.remove("warn");
      return;
    }
    const fuel = getSelectedFuelType();
    const ref = fuel === "Diesel" ? getCityRates().diesel : getCityRates().petrol;
    const diff = rate - ref;
    if (Math.abs(diff) > 3) {
      const dir = diff > 0 ? "above" : "below";
      rateAlert.textContent = `Heads up: ₹${rate.toFixed(2)}/L is ₹${Math.abs(diff).toFixed(2)} ${dir} ${citySelect.value}'s ref ${fuel} rate (₹${ref.toFixed(2)}/L).`;
      rateAlert.classList.add("warn");
    } else {
      rateAlert.textContent = `Matches ${citySelect.value} ref ${fuel} rate (₹${ref.toFixed(2)}/L).`;
      rateAlert.classList.remove("warn");
    }
  }

  function updateMileagePreview() {
    if (getEntryCategory() !== "vehicle") {
      mileagePreview.classList.add("hidden");
      return;
    }
    const veh = normalizeVehicleNo(vehicleNumberInput.value);
    const odo = parseFloat(odometerInput.value);
    const litres = parseFloat(litresInput.value);

    if (!veh) {
      mileagePreview.classList.add("hidden");
      return;
    }

    const prevWithOdo = entries
      .filter((e) => (e.category || "vehicle") === "vehicle" && normalizeVehicleNo(e.vehicleNo) === veh && e.odometer > 0)
      .sort((a, b) => b.odometer - a.odometer)[0];

    if (!prevWithOdo) {
      mileagePreview.classList.remove("hidden");
      mileagePreview.textContent = `First odometer log for ${veh}. Next fill with odometer will show km/L average.`;
      return;
    }

    if (!odo || odo <= 0) {
      mileagePreview.classList.remove("hidden");
      mileagePreview.textContent = `Previous odometer for ${veh}: ${formatNumber(prevWithOdo.odometer, 0)} km (${prevWithOdo.date})`;
      return;
    }

    const dist = odo - prevWithOdo.odometer;
    if (dist <= 0) {
      mileagePreview.classList.remove("hidden");
      mileagePreview.textContent = `Odometer is ≤ previous reading (${formatNumber(prevWithOdo.odometer, 0)} km). Check reading if this is a new trip.`;
      return;
    }

    if (litres > 0) {
      const avg = dist / litres;
      mileagePreview.classList.remove("hidden");
      mileagePreview.textContent = `Trip preview: ${formatNumber(dist, 1)} km ÷ ${litres.toFixed(2)} L = ${avg.toFixed(2)} km/L (prev: ${formatNumber(prevWithOdo.odometer, 0)} km)`;
    } else {
      mileagePreview.classList.remove("hidden");
      mileagePreview.textContent = `Distance since last fill: ${formatNumber(dist, 1)} km (prev: ${formatNumber(prevWithOdo.odometer, 0)} km)`;
    }
  }

  // --- Single Receipt Image Upload & Drag/Drop ---
  receiptInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
  });

  ["dragenter", "dragover"].forEach((ev) => {
    dropZone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropZone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach((ev) => {
    dropZone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragover");
    });
  });

  dropZone.addEventListener("drop", (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith("image/")) {
      handleImageFile(file);
    } else if (file) {
      showToast("Please upload an image file (JPG, PNG, WEBP).");
    }
  });

  clearImageBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    clearImage();
  });

  function clearImage() {
    receiptInput.value = "";
    currentReceiptThumb = null;
    receiptPreview.src = "";
    previewWrap.classList.add("hidden");
    dropPrompt.classList.remove("hidden");
    ocrStatus.classList.add("hidden");
    rawOcrText.textContent = "No image scanned yet.";
  }

  async function handleImageFile(file) {
    const dataUrl = await readFileAsDataURL(file);
    receiptPreview.src = dataUrl;
    dropPrompt.classList.add("hidden");
    previewWrap.classList.remove("hidden");
    currentReceiptThumb = await compressImage(dataUrl, 640, 0.72);
    await runOCR(dataUrl);
  }

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function compressImage(dataUrl, maxWidth, quality) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    });
  }

  async function runOCR(imageSrc) {
    ocrStatus.classList.remove("hidden");
    ocrStatusText.textContent = "Initializing OCR engine...";
    ocrPercent.textContent = "0%";
    ocrProgressFill.style.width = "0%";

    if (!window.Tesseract) {
      ocrStatusText.textContent = "OCR library unavailable offline. Please enter details manually.";
      return;
    }

    try {
      const result = await window.Tesseract.recognize(imageSrc, "eng", {
        logger: (m) => {
          if (m.status === "recognizing text") {
            const pct = Math.round((m.progress || 0) * 100);
            ocrStatusText.textContent = "Scanning receipt text...";
            ocrPercent.textContent = pct + "%";
            ocrProgressFill.style.width = pct + "%";
          } else if (m.status) {
            ocrStatusText.textContent = m.status.charAt(0).toUpperCase() + m.status.slice(1) + "...";
          }
        },
      });

      const text = (result?.data?.text || "").trim();
      rawOcrText.textContent = text || "No readable text detected.";
      rawOcrBox.open = !text;

      const parsed = parseIndianFuelReceipt(text);
      let foundCount = 0;

      if (parsed.fuelType) { setSelectedFuelType(parsed.fuelType); foundCount++; }
      if (parsed.date) { purchaseDate.value = parsed.date; foundCount++; }
      if (parsed.station) { stationInput.value = parsed.station; foundCount++; }
      if (parsed.vehicleNo && getEntryCategory() === "vehicle") { vehicleNumberInput.value = parsed.vehicleNo; foundCount++; }
      if (parsed.rate) { rateInput.value = parsed.rate.toFixed(2); foundCount++; }
      if (parsed.litres) { litresInput.value = parsed.litres.toFixed(2); foundCount++; }
      if (parsed.amount) { amountInput.value = parsed.amount.toFixed(2); foundCount++; }

      if (parsed.rate && parsed.litres && !parsed.amount) {
        amountInput.value = (parsed.rate * parsed.litres).toFixed(2);
      } else if (parsed.amount && parsed.rate && !parsed.litres) {
        litresInput.value = (parsed.amount / parsed.rate).toFixed(2);
      } else if (parsed.amount && parsed.litres && !parsed.rate) {
        rateInput.value = (parsed.amount / parsed.litres).toFixed(2);
      }

      checkRateDeviation();
      updateMileagePreview();
      ocrProgressFill.style.width = "100%";
      ocrPercent.textContent = "100%";
      ocrStatusText.textContent = foundCount > 0
        ? `Scan complete! Auto-filled ${foundCount} field${foundCount > 1 ? "s" : ""} — please verify before saving.`
        : "Scan complete, but numbers weren't clear. Enter details manually.";
    } catch (err) {
      console.error(err);
      ocrStatusText.textContent = "Could not scan image. Please enter the bill manually.";
    }
  }

  function parseIndianFuelReceipt(rawText) {
    const text = rawText.replace(/,/g, "").replace(/\r/g, "\n");
    const upper = text.toUpperCase();
    const out = {};

    if (/\b(DIESEL|HSD|HIGH\s*SPEED\s*DIESEL|XTRAMILE|TURBOJET)\b/.test(upper)) out.fuelType = "Diesel";
    else if (/\b(PETROL|MOTOR\s*SPIRIT|MS\b|XP\s*95|XP\s*100|POWER|SPEED|E20)\b/.test(upper)) out.fuelType = "Petrol";

    if (/INDIAN\s*OIL|IOCL/.test(upper)) out.station = "IndianOil (IOCL)";
    else if (/BHARAT\s*PETROLEUM|BPCL/.test(upper)) out.station = "Bharat Petroleum (BPCL)";
    else if (/HINDUSTAN\s*PETROLEUM|HPCL|\bHP\s*PETROL/.test(upper)) out.station = "Hindustan Petroleum (HPCL)";
    else if (/JIO[\s-]*BP/.test(upper)) out.station = "Jio-bp";
    else if (/NAYARA|ESSAR/.test(upper)) out.station = "Nayara Energy";
    else if (/SHELL/.test(upper)) out.station = "Shell";

    const vehMatch = upper.match(/\b([A-Z]{2})[\s-]?(\d{2})[\s-]?([A-Z]{1,3})[\s-]?(\d{4})\b/);
    if (vehMatch) out.vehicleNo = `${vehMatch[1]} ${vehMatch[2]} ${vehMatch[3]} ${vehMatch[4]}`;

    const dateMatch = text.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](20\d{2}|\d{2})\b/);
    if (dateMatch) {
      const dd = dateMatch[1].padStart(2, "0");
      const mm = dateMatch[2].padStart(2, "0");
      const yyyy = dateMatch[3].length === 2 ? "20" + dateMatch[3] : dateMatch[3];
      if (+mm >= 1 && +mm <= 12 && +dd >= 1 && +dd <= 31) out.date = `${yyyy}-${mm}-${dd}`;
    }

    const rateMatch = text.match(/(?:RATE|PRICE|R\/L|RS\.?\/L|₹\/L)[^0-9]{0,12}(\d{2,3}\.\d{1,2})/i);
    if (rateMatch) {
      const val = parseFloat(rateMatch[1]);
      if (val >= 60 && val <= 160) out.rate = val;
    }

    const volMatch = text.match(/(?:VOL(?:UME)?|QTY|QUANTITY|LTR|LITRE[S]?)[^0-9]{0,12}(\d{1,4}\.\d{1,2})/i);
    if (volMatch) {
      const val = parseFloat(volMatch[1]);
      if (val > 0 && val <= 5000) out.litres = val;
    }

    const amtMatch = text.match(/(?:AMOUNT|AMT|TOTAL|SALE|NET\s*AMT|RS\.?|₹|INR)[^0-9]{0,12}(\d{2,6}(?:\.\d{1,2})?)/i);
    if (amtMatch) {
      const val = parseFloat(amtMatch[1]);
      if (val >= 10 && val <= 500000) out.amount = val;
    }

    if (!out.rate) {
      const decimals = [...text.matchAll(/\b(\d{2,3}\.\d{2})\b/g)].map((m) => parseFloat(m[1]));
      const likelyRate = decimals.find((n) => n >= 75 && n <= 125 && n !== out.amount);
      if (likelyRate) out.rate = likelyRate;
    }
    return out;
  }

  // --- Save Single Entry ---
  fuelForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const rate = parseFloat(rateInput.value);
    const litres = parseFloat(litresInput.value);
    const amount = parseFloat(amountInput.value);
    const category = getEntryCategory();

    if (!(rate > 0 && litres > 0 && amount > 0)) {
      showToast("Please enter valid Rate, Volume, and Total values.");
      return;
    }

    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      category,
      date: purchaseDate.value || todayISO(),
      fuelType: getSelectedFuelType(),
      rate: Number(rate.toFixed(2)),
      litres: Number(litres.toFixed(2)),
      amount: Number(amount.toFixed(2)),
      station: stationInput.value.trim() || "Unknown Pump",
      notes: notesInput.value.trim(),
      city: citySelect.value,
      receipt: currentReceiptThumb,
    };

    if (category === "vehicle") {
      entry.vehicleNo = normalizeVehicleNo(vehicleNumberInput.value) || "UNASSIGNED";
      const odo = parseFloat(odometerInput.value);
      entry.odometer = odo > 0 ? Number(odo.toFixed(1)) : null;
    } else {
      const count = parseInt(boxCountInput.value, 10);
      entry.boxCount = count > 0 ? count : 1;
      entry.boxLabel = boxLabelInput.value.trim() || "Spare / Reserve Box";
    }

    entries.unshift(entry);
    saveEntries();
    render();
    resetForm(category);
    showToast(
      category === "box"
        ? `Box fuel (${entry.boxCount} box, ${entry.litres.toFixed(2)} L) logged!`
        : `${entry.vehicleNo} ${entry.fuelType} purchase of ${formatINR(entry.amount)} logged!`
    );
  });

  resetFormBtn.addEventListener("click", () => resetForm(getEntryCategory()));

  function resetForm(keepCategory = "vehicle") {
    fuelForm.reset();
    purchaseDate.value = todayISO();
    setEntryCategory(keepCategory);
    setSelectedFuelType("Diesel");
    boxCountInput.value = "1";
    clearImage();
    checkRateDeviation();
    updateMileagePreview();
  }

  // --- Mileage Calculation Engine ---
  function computeMileageStats(scopedEntries = entries) {
    const tripAvgById = new Map();
    const groups = new Map();

    scopedEntries.forEach((e) => {
      if ((e.category || "vehicle") !== "vehicle") return;
      const veh = normalizeVehicleNo(e.vehicleNo || e.notes || "UNASSIGNED");
      if (!groups.has(veh)) groups.set(veh, []);
      groups.get(veh).push(e);
    });

    const statsByVehicle = [];
    let fleetDistance = 0;
    let fleetFuelForDist = 0;

    groups.forEach((list, veh) => {
      const totalLitres = list.reduce((s, e) => s + e.litres, 0);
      const totalSpend = list.reduce((s, e) => s + e.amount, 0);
      const fuels = [...new Set(list.map((e) => e.fuelType))];

      const withOdo = list
        .filter((e) => e.odometer && e.odometer > 0)
        .sort((a, b) => a.odometer - b.odometer || a.date.localeCompare(b.date));

      let distance = 0;
      let fuelForDist = 0;
      const lastOdo = withOdo.length ? withOdo[withOdo.length - 1].odometer : null;

      if (withOdo.length >= 2) {
        for (let i = 1; i < withOdo.length; i++) {
          const d = withOdo[i].odometer - withOdo[i - 1].odometer;
          if (d > 0 && withOdo[i].litres > 0) {
            distance += d;
            fuelForDist += withOdo[i].litres;
            tripAvgById.set(withOdo[i].id, d / withOdo[i].litres);
          }
        }
      }

      // Fallback to handwritten avg on single entries if no pair exists
      let avgMileage = fuelForDist > 0 ? distance / fuelForDist : null;
      if (avgMileage === null) {
        const written = list.filter((e) => e.writtenAvg > 0).map((e) => e.writtenAvg);
        if (written.length) {
          avgMileage = written.reduce((a, b) => a + b, 0) / written.length;
        }
      } else {
        fleetDistance += distance;
        fleetFuelForDist += fuelForDist;
      }

      statsByVehicle.push({
        vehicleNo: veh,
        fuelLabel: fuels.join(" / "),
        fills: list.length,
        lastOdo,
        distance,
        totalLitres,
        totalSpend,
        avgMileage,
        fromWritten: fuelForDist === 0 && avgMileage !== null,
      });
    });

    statsByVehicle.sort((a, b) => b.totalSpend - a.totalSpend);

    return {
      statsByVehicle,
      fleetAvg: fleetFuelForDist > 0 ? fleetDistance / fleetFuelForDist : null,
      tripAvgById,
    };
  }

  // --- Filters & Export ---
  searchInput.addEventListener("input", render);
  filterVehicle.addEventListener("change", render);
  filterCategory.addEventListener("change", render);
  filterFuel.addEventListener("change", render);

  clearAllBtn.addEventListener("click", () => {
    if (!entries.length) return;
    if (confirm("Delete all logged fuel purchases? This cannot be undone.")) {
      entries = [];
      saveEntries();
      render();
      showToast("All entries cleared.");
    }
  });

  exportCsvBtn.addEventListener("click", () => {
    if (!entries.length) {
      showToast("No entries to export yet.");
      return;
    }
    const { tripAvgById } = computeMileageStats();
    const headers = [
      "Date",
      "Category",
      "Fuel Type",
      "Truck / Vehicle No.",
      "Odometer (km)",
      "Trip Avg (km/L)",
      "Written Avg (km/L)",
      "Box Count",
      "Box Label / Taken By",
      "Station",
      "City",
      "Notes",
      "Rate (INR/L)",
      "Volume (L)",
      "Total (INR)",
    ];
    const rows = entries.map((e) => {
      const cat = e.category || "vehicle";
      const tripAvg = tripAvgById.get(e.id);
      return [
        e.date,
        cat === "box" ? "Box" : "Vehicle",
        e.fuelType,
        csvEscape(e.vehicleNo || ""),
        e.odometer ? e.odometer.toFixed(1) : "",
        tripAvg ? tripAvg.toFixed(2) : "",
        e.writtenAvg ? e.writtenAvg.toFixed(2) : "",
        cat === "box" ? (e.boxCount || 1) : "",
        csvEscape(e.boxLabel || ""),
        csvEscape(e.station),
        csvEscape(e.city || ""),
        csvEscape(e.notes || ""),
        e.rate.toFixed(2),
        e.litres.toFixed(2),
        e.amount.toFixed(2),
      ];
    });
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fuellog-india-${todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported CSV file.");
  });

  function csvEscape(str) {
    const s = String(str);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  // --- Receipt Modal ---
  closeModalBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", closeModal);
  function closeModal() {
    receiptModal.classList.add("hidden");
    modalImage.src = "";
  }

  // --- Persistence ---
  function loadLocalEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveLocalEntries(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore quota errors if server storage is active
    }
  }

  function loadLocalPayments() {
    try {
      const raw = localStorage.getItem(PAYMENTS_STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveLocalPayments(list) {
    try {
      localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(list));
    } catch {}
  }

  function savePayments() {
    saveLocalPayments(payments);
    if (serverOnline) {
      fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payments }),
      }).catch(() => {
        showToast("Payment saved locally — Wi-Fi server sync failed.");
      });
    }
  }

  function saveEntries() {
    saveLocalEntries(entries);
    if (serverOnline) {
      fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries }),
      }).catch(() => {
        showToast("Saved locally — Wi-Fi server sync failed.");
      });
    }
  }

  // --- Payments to Petrol Pumps ---
  paymentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const pump = normalizePumpName(payPumpInput.value || activePump || "");
    const amount = parseFloat(payAmountInput.value);
    if (!pump || pump === "Unknown Pump") {
      showToast("Please enter the petrol pump name.");
      return;
    }
    if (!(amount > 0)) {
      showToast("Please enter a valid payment amount.");
      return;
    }
    const payment = {
      id: "pay_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      date: payDateInput.value || todayISO(),
      pump,
      amount: Number(amount.toFixed(2)),
      mode: payModeInput.value || "Bank / NEFT",
      notes: payNotesInput.value.trim(),
    };
    payments.unshift(payment);
    savePayments();
    render();
    payAmountInput.value = "";
    payNotesInput.value = "";
    payDateInput.value = todayISO();
    if (activePump) payPumpInput.value = activePump;
    showToast(`Recorded payment of ${formatINR(payment.amount)} to ${payment.pump}`);
  });

  // --- Print Report by Date ---
  function getPrintFiltered() {
    const from = printFromDate.value || "";
    const to = printToDate.value || "";
    const pumpSel = printPumpSelect.value || "All";
    const pumpKey = pumpSel === "All" ? null : pumpSel.toLowerCase();

    const pEntries = entries
      .filter((e) => {
        if (pumpKey && normalizePumpName(e.station).toLowerCase() !== pumpKey) return false;
        if (from && e.date < from) return false;
        if (to && e.date > to) return false;
        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date));

    const pPayments = payments
      .filter((p) => {
        if (pumpKey && normalizePumpName(p.pump).toLowerCase() !== pumpKey) return false;
        if (from && p.date < from) return false;
        if (to && p.date > to) return false;
        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date));

    return { from, to, pumpSel, pEntries, pPayments };
  }

  function updatePrintPreviewSummary() {
    const { pEntries, pPayments } = getPrintFiltered();
    const totalL = pEntries.reduce((s, e) => s + e.litres, 0);
    const totalBilled = pEntries.reduce((s, e) => s + e.amount, 0);
    const totalPaid = pPayments.reduce((s, p) => s + p.amount, 0);
    const balance = totalBilled - totalPaid;
    printPreviewSummary.innerHTML =
      `<strong>${pEntries.length}</strong> fuel entr${pEntries.length === 1 ? "y" : "ies"} (<strong>${totalL.toFixed(2)} L</strong> · <strong>${formatINR(totalBilled)}</strong>)<br>` +
      `<strong>${pPayments.length}</strong> payment${pPayments.length === 1 ? "" : "s"} (<strong>${formatINR(totalPaid)}</strong>)<br>` +
      `Period Balance (Billed − Paid): <strong>${formatINR(balance)}</strong>`;
  }

  function openPrintModal() {
    const pumpStats = getPumpStats();
    printPumpSelect.innerHTML = `<option value="All">All Pumps</option>`;
    pumpStats.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.name;
      opt.textContent = p.name;
      printPumpSelect.appendChild(opt);
    });
    if (activePump) {
      const match = [...printPumpSelect.options].find((o) => o.value.toLowerCase() === activePump.toLowerCase());
      if (match) printPumpSelect.value = match.value;
    }

    // Default date range to min/max across logged entries & payments (or today)
    const allDates = [...entries.map((e) => e.date), ...payments.map((p) => p.date)].filter(Boolean).sort();
    if (!printFromDate.value) printFromDate.value = allDates[0] || todayISO();
    if (!printToDate.value) printToDate.value = allDates[allDates.length - 1] || todayISO();

    updatePrintPreviewSummary();
    printModal.classList.remove("hidden");
  }

  function closePrintModal() {
    printModal.classList.add("hidden");
  }

  openPrintBtn.addEventListener("click", openPrintModal);
  closePrintModalBtn.addEventListener("click", closePrintModal);
  cancelPrintBtn.addEventListener("click", closePrintModal);
  printModalBackdrop.addEventListener("click", closePrintModal);
  [printFromDate, printToDate, printPumpSelect, printIncludeFuel, printIncludePayments].forEach((el) => {
    el.addEventListener("change", updatePrintPreviewSummary);
  });

  runPrintBtn.addEventListener("click", () => {
    const { from, to, pumpSel, pEntries, pPayments } = getPrintFiltered();
    const totalL = pEntries.reduce((s, e) => s + e.litres, 0);
    const totalBilled = pEntries.reduce((s, e) => s + e.amount, 0);
    const totalPaid = pPayments.reduce((s, p) => s + p.amount, 0);
    const balance = totalBilled - totalPaid;
    const rangeLabel = (from || "Start") + " to " + (to || "Today");

    let html = `
      <div class="print-header">
        <div>
          <h1>FuelLog India — ${pumpSel === "All" ? "All Petrol Pumps Statement" : escapeHtml(pumpSel)}</h1>
          <p>Date Range: <strong>${escapeHtml(rangeLabel)}</strong></p>
        </div>
        <div style="text-align:right">
          <p>Printed: ${escapeHtml(todayISO())}</p>
          <p>State: Chhattisgarh (CG)</p>
        </div>
      </div>
      <div class="print-kpis">
        <div class="print-kpi"><span>Total Litres</span><strong>${totalL.toFixed(2)} L</strong></div>
        <div class="print-kpi"><span>Total Billed</span><strong>${formatINR(totalBilled)}</strong></div>
        <div class="print-kpi"><span>Total Paid</span><strong>${formatINR(totalPaid)}</strong></div>
        <div class="print-kpi"><span>Balance Due</span><strong>${formatINR(balance)}</strong></div>
      </div>
    `;

    if (printIncludeFuel.checked) {
      html += `<h2>Fuel Purchases (${pEntries.length})</h2>`;
      if (pEntries.length === 0) {
        html += `<p class="print-empty">No fuel entries in this date range.</p>`;
      } else {
        html += `<table><thead><tr>
          <th>Date</th><th>Pump</th><th>Type</th><th>Fuel</th><th>Vehicle / Box</th>
          <th class="num">Odo / Boxes</th><th class="num">Rate (₹)</th><th class="num">Litres (L)</th><th class="num">Amount (₹)</th><th>Notes</th>
        </tr></thead><tbody>`;
        pEntries.forEach((e) => {
          const isBox = (e.category || "vehicle") === "box";
          const label = isBox ? (e.boxLabel || "Box Fuel") : (e.vehicleNo || "UNASSIGNED");
          const odoBox = isBox ? `${e.boxCount || 1} box` : (e.odometer ? formatNumber(e.odometer, 0) : "—");
          html += `<tr>
            <td>${escapeHtml(e.date)}</td>
            <td>${escapeHtml(e.station)}</td>
            <td>${isBox ? "Box" : "Truck"}</td>
            <td>${escapeHtml(e.fuelType)}</td>
            <td>${escapeHtml(label)}</td>
            <td class="num">${odoBox}</td>
            <td class="num">₹${e.rate.toFixed(2)}</td>
            <td class="num">${e.litres.toFixed(2)}</td>
            <td class="num">${formatINR(e.amount)}</td>
            <td>${escapeHtml(e.notes || "")}</td>
          </tr>`;
        });
        const avgRate = totalL > 0 ? totalBilled / totalL : 0;
        html += `</tbody><tfoot><tr>
          <td colspan="6">Complete Total (${pEntries.length} entries)</td>
          <td class="num">₹${avgRate.toFixed(2)}</td>
          <td class="num">${totalL.toFixed(2)} L</td>
          <td class="num">${formatINR(totalBilled)}</td>
          <td></td>
        </tr></tfoot></table>`;
      }
    }

    if (printIncludePayments.checked) {
      html += `<h2>Payments Made (${pPayments.length})</h2>`;
      if (pPayments.length === 0) {
        html += `<p class="print-empty">No payments recorded in this date range.</p>`;
      } else {
        html += `<table><thead><tr>
          <th>Date</th><th>Petrol Pump</th><th>Mode</th><th>Ref / Notes</th><th class="num">Amount (₹)</th>
        </tr></thead><tbody>`;
        pPayments.forEach((p) => {
          html += `<tr>
            <td>${escapeHtml(p.date)}</td>
            <td>${escapeHtml(p.pump)}</td>
            <td>${escapeHtml(p.mode)}</td>
            <td>${escapeHtml(p.notes || "—")}</td>
            <td class="num">${formatINR(p.amount)}</td>
          </tr>`;
        });
        html += `</tbody><tfoot><tr>
          <td colspan="4">Total Paid (${pPayments.length} payment${pPayments.length === 1 ? "" : "s"})</td>
          <td class="num">${formatINR(totalPaid)}</td>
        </tr></tfoot></table>`;
      }
    }

    printArea.innerHTML = html;
    closePrintModal();
    setTimeout(() => window.print(), 120);
  });

  // --- Render ---
  function getPumpStats() {
    const map = new Map();
    const ensure = (rawName) => {
      const name = normalizePumpName(rawName);
      const key = name.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          name,
          entries: 0,
          dieselLitres: 0,
          dieselAmount: 0,
          petrolLitres: 0,
          petrolAmount: 0,
          boxLitres: 0,
          totalLitres: 0,
          totalAmount: 0,
          totalPaid: 0,
          balance: 0,
        });
      }
      return map.get(key);
    };

    customPumps.forEach((p) => ensure(p));

    entries.forEach((e) => {
      const s = ensure(e.station);
      s.entries += 1;
      s.totalLitres += e.litres;
      s.totalAmount += e.amount;
      if (e.fuelType === "Diesel") {
        s.dieselLitres += e.litres;
        s.dieselAmount += e.amount;
      } else {
        s.petrolLitres += e.litres;
        s.petrolAmount += e.amount;
      }
      if ((e.category || "vehicle") === "box") {
        s.boxLitres += e.litres;
      }
    });

    payments.forEach((p) => {
      const s = ensure(p.pump);
      s.totalPaid += Number(p.amount) || 0;
    });

    map.forEach((s) => {
      s.balance = s.totalAmount - s.totalPaid;
    });

    return [...map.values()].sort((a, b) => b.totalAmount - a.totalAmount || b.totalPaid - a.totalPaid || a.name.localeCompare(b.name));
  }

  function render() {
    const pumpStats = getPumpStats();
    const activePumpKey = activePump ? activePump.toLowerCase() : null;
    const scopedEntries = activePumpKey
      ? entries.filter((e) => normalizePumpName(e.station).toLowerCase() === activePumpKey)
      : entries;
    const scopedPayments = activePumpKey
      ? payments.filter((p) => normalizePumpName(p.pump).toLowerCase() === activePumpKey)
      : payments;

    // Render top Petrol Pump page tabs
    pumpTabs.innerHTML = "";
    const allTab = document.createElement("a");
    allTab.href = "#all";
    allTab.className = "pump-tab" + (!activePump ? " active" : "");
    allTab.innerHTML = `All Pumps <span class="pump-tab-count">${entries.length}</span>`;
    pumpTabs.appendChild(allTab);

    pumpStats.forEach((p) => {
      const a = document.createElement("a");
      a.href = "#pump/" + encodeURIComponent(p.name);
      a.className = "pump-tab" + (activePumpKey === p.name.toLowerCase() ? " active" : "");
      a.innerHTML = `⛽ ${escapeHtml(p.name)} <span class="pump-tab-count">${p.entries}</span>`;
      pumpTabs.appendChild(a);
    });

    // Update station suggestions datalist with existing pumps
    const stationDl = document.getElementById("stationSuggestions");
    if (stationDl) {
      const defaults = ["Naman PP", "IndianOil (IOCL)", "Bharat Petroleum (BPCL)", "Hindustan Petroleum (HPCL)", "Jio-bp", "Nayara Energy", "Shell"];
      const uniquePumps = new Set([...pumpStats.map((p) => p.name), ...defaults]);
      stationDl.innerHTML = "";
      uniquePumps.forEach((name) => {
        const opt = document.createElement("option");
        opt.value = name;
        stationDl.appendChild(opt);
      });
    }

    // Active pump banner vs All Pumps summary table
    const showBanner = Boolean(activePump);
    activePumpBanner.classList.toggle("hidden", !showBanner);
    pumpSummarySection.classList.toggle("hidden", showBanner);

    if (showBanner) {
      const pLitres = scopedEntries.reduce((s, e) => s + e.litres, 0);
      const pAmount = scopedEntries.reduce((s, e) => s + e.amount, 0);
      const pPaid = scopedPayments.reduce((s, p) => s + p.amount, 0);
      const pBal = pAmount - pPaid;
      const pAvg = pLitres > 0 ? pAmount / pLitres : 0;
      activePumpTitle.textContent = `⛽ ${activePump}`;
      activePumpMeta.innerHTML = `${scopedEntries.length} entr${scopedEntries.length === 1 ? "y" : "ies"} · Direct page URL: <code>${escapeHtml(window.location.href)}</code>`;
      activePumpLitres.textContent = `${pLitres.toFixed(2)} L`;
      activePumpAmount.textContent = formatINR(pAmount);
      activePumpPaid.textContent = formatINR(pPaid);
      activePumpBalance.textContent = formatINR(pBal);
      activePumpRate.textContent = `₹${pAvg.toFixed(2)}/L`;
    } else {
      pumpCountBadge.textContent = `${pumpStats.length} pump${pumpStats.length === 1 ? "" : "s"}`;
      pumpSummaryBody.innerHTML = "";
      pumpSummaryFoot.innerHTML = "";
      pumpSummaryEmpty.classList.toggle("hidden", pumpStats.length > 0);

      let gtEntries = 0, gtDL = 0, gtDA = 0, gtPL = 0, gtPA = 0, gtBox = 0, gtL = 0, gtA = 0, gtPaid = 0, gtBal = 0;
      pumpStats.forEach((p) => {
        gtEntries += p.entries;
        gtDL += p.dieselLitres;
        gtDA += p.dieselAmount;
        gtPL += p.petrolLitres;
        gtPA += p.petrolAmount;
        gtBox += p.boxLitres;
        gtL += p.totalLitres;
        gtA += p.totalAmount;
        gtPaid += p.totalPaid;
        gtBal += p.balance;
        const avgR = p.totalLitres > 0 ? p.totalAmount / p.totalLitres : 0;
        const balClass = p.balance > 0.01 ? "bal-due" : "bal-settled";
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><a class="pump-link" href="#pump/${encodeURIComponent(p.name)}">⛽ ${escapeHtml(p.name)}</a></td>
          <td class="num">${p.entries}</td>
          <td class="num">${p.dieselLitres.toFixed(2)}</td>
          <td class="num">${formatINR(p.dieselAmount)}</td>
          <td class="num">${p.petrolLitres.toFixed(2)}</td>
          <td class="num">${formatINR(p.petrolAmount)}</td>
          <td class="num">${p.boxLitres.toFixed(2)}</td>
          <td class="num"><strong>${p.totalLitres.toFixed(2)}</strong></td>
          <td class="num"><strong>${formatINR(p.totalAmount)}</strong></td>
          <td class="num">${formatINR(p.totalPaid)}</td>
          <td class="num ${balClass}">${formatINR(p.balance)}</td>
          <td class="num">₹${avgR.toFixed(2)}</td>
          <td class="center"><a class="btn btn-secondary btn-sm" href="#pump/${encodeURIComponent(p.name)}">Open →</a></td>
        `;
        pumpSummaryBody.appendChild(tr);
      });

      if (pumpStats.length > 0) {
        const gtAvg = gtL > 0 ? gtA / gtL : 0;
        const gtBalClass = gtBal > 0.01 ? "bal-due" : "bal-settled";
        pumpSummaryFoot.innerHTML = `
          <tr>
            <td>Grand Total (All Pumps)</td>
            <td class="num">${gtEntries}</td>
            <td class="num">${gtDL.toFixed(2)}</td>
            <td class="num">${formatINR(gtDA)}</td>
            <td class="num">${gtPL.toFixed(2)}</td>
            <td class="num">${formatINR(gtPA)}</td>
            <td class="num">${gtBox.toFixed(2)}</td>
            <td class="num">${gtL.toFixed(2)} L</td>
            <td class="num">${formatINR(gtA)}</td>
            <td class="num">${formatINR(gtPaid)}</td>
            <td class="num ${gtBalClass}">${formatINR(gtBal)}</td>
            <td class="num">₹${gtAvg.toFixed(2)}</td>
            <td class="center">—</td>
          </tr>
        `;
      }
    }

    const { statsByVehicle, fleetAvg, tripAvgById } = computeMileageStats(scopedEntries);

    // Populate vehicle autocomplete & Purchase History vehicle filter dropdown
    const allVehs = new Set(Object.values(VEHICLE_NO_MAP));
    statsByVehicle.forEach((v) => {
      if (v.vehicleNo && v.vehicleNo !== "UNASSIGNED") allVehs.add(v.vehicleNo);
    });
    const sortedVehs = [...allVehs].sort((a, b) => a.localeCompare(b));
    vehicleSuggestions.innerHTML = "";
    sortedVehs.forEach((veh) => {
      const opt = document.createElement("option");
      opt.value = veh;
      vehicleSuggestions.appendChild(opt);
    });

    const prevVehFilter = filterVehicle.value || "All";
    filterVehicle.innerHTML = `<option value="All">All Vehicles</option>`;
    sortedVehs.forEach((veh) => {
      const opt = document.createElement("option");
      opt.value = veh;
      opt.textContent = veh;
      filterVehicle.appendChild(opt);
    });
    filterVehicle.value = [...filterVehicle.options].some((o) => o.value === prevVehFilter) ? prevVehFilter : "All";

    let totalSpend = 0;
    let totalLitres = 0;
    let petrolSpend = 0;
    let petrolLitres = 0;
    let dieselSpend = 0;
    let dieselLitres = 0;
    let boxTotalLitres = 0;
    let boxTotalSpend = 0;
    let boxTotalCount = 0;
    let boxDieselLitres = 0;
    let boxPetrolLitres = 0;

    scopedEntries.forEach((e) => {
      totalSpend += e.amount;
      totalLitres += e.litres;
      if (e.fuelType === "Diesel") {
        dieselSpend += e.amount;
        dieselLitres += e.litres;
      } else {
        petrolSpend += e.amount;
        petrolLitres += e.litres;
      }
      if ((e.category || "vehicle") === "box") {
        boxTotalLitres += e.litres;
        boxTotalSpend += e.amount;
        boxTotalCount += e.boxCount || 1;
        if (e.fuelType === "Diesel") boxDieselLitres += e.litres;
        else boxPetrolLitres += e.litres;
      }
    });

    kpiTotalSpend.textContent = formatINR(totalSpend);
    kpiEntryCount.textContent = `${totalLitres.toFixed(2)} L · ${scopedEntries.length} purchase${scopedEntries.length === 1 ? "" : "s"}`;
    kpiTotalLitres.textContent = `${totalLitres.toFixed(2)} L`;
    kpiAvgRateMeta.textContent = totalLitres > 0 ? `Avg ₹${(totalSpend / totalLitres).toFixed(2)}/L` : "Avg ₹0.00/L";
    kpiPetrolSpend.textContent = formatINR(petrolSpend);
    kpiPetrolLitres.textContent = `${petrolLitres.toFixed(2)} L`;
    kpiDieselSpend.textContent = formatINR(dieselSpend);
    kpiDieselLitres.textContent = `${dieselLitres.toFixed(2)} L`;
    kpiFleetAvg.textContent = fleetAvg !== null ? `${fleetAvg.toFixed(2)} km/L` : "—";
    kpiBoxLitres.textContent = `${boxTotalLitres.toFixed(2)} L`;
    kpiBoxSpend.textContent = `${formatINR(boxTotalSpend)} · ${boxTotalCount} box${boxTotalCount === 1 ? "" : "es"}`;

    // Vehicle mileage table
    vehicleCountBadge.textContent = `${statsByVehicle.length} vehicle${statsByVehicle.length === 1 ? "" : "s"} tracked`;
    mileageTableBody.innerHTML = "";
    mileageEmptyState.classList.toggle("hidden", statsByVehicle.length > 0);

    statsByVehicle.forEach((v) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${escapeHtml(v.vehicleNo)}</strong></td>
        <td>${escapeHtml(v.fuelLabel)}</td>
        <td class="num">${v.fills}</td>
        <td class="num">${v.lastOdo !== null ? formatNumber(v.lastOdo, 0) : "—"}</td>
        <td class="num">${v.distance > 0 ? formatNumber(v.distance, 1) : "—"}</td>
        <td class="num">${v.totalLitres.toFixed(2)}</td>
        <td class="num">${formatINR(v.totalSpend)}</td>
        <td class="num">${
          v.avgMileage !== null
            ? `<span class="avg-badge" title="${v.fromWritten ? "From handwritten log avg" : "Calculated from odometer"}">${v.avgMileage.toFixed(2)} km/L${v.fromWritten ? "*" : ""}</span>`
            : `<span class="muted">Need 2+ odo</span>`
        }</td>
      `;
      mileageTableBody.appendChild(tr);
    });

    // Box fuel table
    const boxEntries = scopedEntries.filter((e) => (e.category || "vehicle") === "box");
    boxSummaryCount.textContent = `${boxTotalCount} box${boxTotalCount === 1 ? "" : "es"}`;
    boxSummaryDiesel.textContent = `Diesel: ${boxDieselLitres.toFixed(2)} L`;
    boxSummaryPetrol.textContent = `Petrol: ${boxPetrolLitres.toFixed(2)} L`;
    boxTableBody.innerHTML = "";
    boxTableFoot.innerHTML = "";
    boxEmptyState.classList.toggle("hidden", boxEntries.length > 0);

    boxEntries.forEach((e) => {
      const tr = document.createElement("tr");
      const pillClass = e.fuelType === "Diesel" ? "diesel" : "petrol";
      tr.innerHTML = `
        <td>${escapeHtml(e.date)}</td>
        <td><span class="fuel-pill ${pillClass}">${escapeHtml(e.fuelType)}</span></td>
        <td class="num"><strong>${e.boxCount || 1}</strong></td>
        <td>${escapeHtml(e.boxLabel || "Spare / Reserve Box")}</td>
        <td>${escapeHtml(e.station)}</td>
        <td class="muted">${escapeHtml(e.notes || "—")}</td>
        <td class="num">₹${e.rate.toFixed(2)}</td>
        <td class="num">${e.litres.toFixed(2)}</td>
        <td class="num"><strong>${formatINR(e.amount)}</strong></td>
        <td class="center">
          ${e.receipt ? `<button class="icon-btn" data-view="${e.id}" title="View receipt photo">🧾</button>` : `<span class="muted">—</span>`}
        </td>
        <td class="center">
          <button class="icon-btn" data-del="${e.id}" title="Delete entry">🗑️</button>
        </td>
      `;
      boxTableBody.appendChild(tr);
    });

    if (boxEntries.length > 0) {
      boxTableFoot.innerHTML = `
        <tr>
          <td colspan="2">Total Box Fuel</td>
          <td class="num">${boxTotalCount}</td>
          <td colspan="4"></td>
          <td class="num">${boxTotalLitres.toFixed(2)} L</td>
          <td class="num">${formatINR(boxTotalSpend)}</td>
          <td colspan="2"></td>
        </tr>
      `;
    }

    // Payments table
    const scopedPaidTotal = scopedPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const scopedBalance = totalSpend - scopedPaidTotal;
    paySummaryBilled.textContent = `Billed: ${formatINR(totalSpend)}`;
    paySummaryPaid.textContent = `Paid: ${formatINR(scopedPaidTotal)}`;
    paySummaryBalance.textContent = `Balance: ${formatINR(scopedBalance)}`;
    paySummaryBalance.classList.toggle("settled", scopedBalance <= 0.01);

    paymentTableBody.innerHTML = "";
    paymentTableFoot.innerHTML = "";
    paymentEmptyState.classList.toggle("hidden", scopedPayments.length > 0);

    scopedPayments.forEach((p) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${escapeHtml(p.date)}</td>
        <td><a class="pump-link" href="#pump/${encodeURIComponent(normalizePumpName(p.pump))}">${escapeHtml(p.pump)}</a></td>
        <td><span class="mode-pill">${escapeHtml(p.mode || "Bank / NEFT")}</span></td>
        <td class="muted">${escapeHtml(p.notes || "—")}</td>
        <td class="num"><strong>${formatINR(p.amount)}</strong></td>
        <td class="center"><button class="icon-btn" data-del-pay="${p.id}" title="Delete payment">🗑️</button></td>
      `;
      paymentTableBody.appendChild(tr);
    });

    if (scopedPayments.length > 0) {
      paymentTableFoot.innerHTML = `
        <tr>
          <td colspan="4">Total Paid (${scopedPayments.length} payment${scopedPayments.length === 1 ? "" : "s"})</td>
          <td class="num">${formatINR(scopedPaidTotal)}</td>
          <td></td>
        </tr>
      `;
    }

    paymentTableBody.querySelectorAll("[data-del-pay]").forEach((btn) => {
      btn.addEventListener("click", () => {
        payments = payments.filter((x) => x.id !== btn.dataset.delPay);
        savePayments();
        render();
        showToast("Payment deleted.");
      });
    });

    // All Purchase History Table
    const q = searchInput.value.trim().toLowerCase();
    const expandedQ = normalizeVehicleNo(searchInput.value).toLowerCase();
    const vehFilter = filterVehicle.value;
    const catFilter = filterCategory.value;
    const fuelFilter = filterFuel.value;

    const filtered = scopedEntries.filter((e) => {
      const cat = e.category || "vehicle";
      if (vehFilter !== "All") {
        if (cat !== "vehicle") return false;
        if (normalizeVehicleNo(e.vehicleNo) !== vehFilter) return false;
      }
      if (catFilter !== "All" && cat !== catFilter) return false;
      if (fuelFilter !== "All" && e.fuelType !== fuelFilter) return false;
      if (q) {
        const hay = `${e.station} ${e.vehicleNo || ""} ${e.boxLabel || ""} ${e.notes || ""} ${e.fuelType} ${e.date}`.toLowerCase();
        if (!hay.includes(q) && (!expandedQ || !hay.includes(expandedQ))) return false;
      }
      return true;
    });

    logTableBody.innerHTML = "";
    logTableFoot.innerHTML = "";
    emptyState.classList.toggle("hidden", filtered.length > 0);

    let filtL = 0, filtA = 0;
    filtered.forEach((e) => {
      filtL += e.litres;
      filtA += e.amount;
      const tr = document.createElement("tr");
      const cat = e.category || "vehicle";
      const pillClass = e.fuelType === "Diesel" ? "diesel" : "petrol";
      const catLabel = cat === "box" ? "Box" : "Truck";
      const subject = cat === "box" ? (e.boxLabel || "Spare Box") : (e.vehicleNo || "UNASSIGNED");
      const odoOrBox = cat === "box"
        ? `${e.boxCount || 1} box${(e.boxCount || 1) === 1 ? "" : "es"}`
        : (e.odometer ? `${formatNumber(e.odometer, 0)} km` : "—");
      const tripAvg = tripAvgById.get(e.id);
      const avgCell = tripAvg
        ? `<span class="avg-badge">${tripAvg.toFixed(2)} km/L</span>`
        : (e.writtenAvg ? `<span class="muted" title="Handwritten log avg">${e.writtenAvg.toFixed(2)}*</span>` : `<span class="muted">—</span>`);

      tr.innerHTML = `
        <td>${escapeHtml(e.date)}</td>
        <td><span class="cat-pill ${cat}">${catLabel}</span></td>
        <td><span class="fuel-pill ${pillClass}">${escapeHtml(e.fuelType)}</span></td>
        <td><strong>${escapeHtml(subject)}</strong></td>
        <td><a class="pump-link" href="#pump/${encodeURIComponent(normalizePumpName(e.station))}">${escapeHtml(e.station)}</a></td>
        <td class="num">${odoOrBox}</td>
        <td class="num">₹${e.rate.toFixed(2)}</td>
        <td class="num">${e.litres.toFixed(2)}</td>
        <td class="num"><strong>${formatINR(e.amount)}</strong></td>
        <td class="num">${avgCell}</td>
        <td class="center">
          ${e.receipt ? `<button class="icon-btn" data-view="${e.id}" title="View receipt photo">🧾</button>` : `<span class="muted">—</span>`}
        </td>
        <td class="center">
          <button class="icon-btn" data-del="${e.id}" title="Delete entry">🗑️</button>
        </td>
      `;
      logTableBody.appendChild(tr);
    });

    if (filtered.length > 0) {
      const filtAvg = filtL > 0 ? filtA / filtL : 0;
      logTableFoot.innerHTML = `
        <tr>
          <td colspan="6">Complete Total (${filtered.length} entr${filtered.length === 1 ? "y" : "ies"})</td>
          <td class="num">₹${filtAvg.toFixed(2)}</td>
          <td class="num">${filtL.toFixed(2)} L</td>
          <td class="num">${formatINR(filtA)}</td>
          <td colspan="3"></td>
        </tr>
      `;
    }

    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = entries.find((x) => x.id === btn.dataset.view);
        if (item?.receipt) {
          const titleLabel = (item.category || "vehicle") === "box" ? `Box Fuel` : (item.vehicleNo || "Truck");
          modalTitle.textContent = `${titleLabel} · ${item.fuelType} — ${formatINR(item.amount)} (${item.date})`;
          modalImage.src = item.receipt;
          receiptModal.classList.remove("hidden");
        }
      });
    });

    document.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        entries = entries.filter((x) => x.id !== btn.dataset.del);
        saveEntries();
        render();
        showToast("Entry deleted.");
      });
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));
  }
})();
